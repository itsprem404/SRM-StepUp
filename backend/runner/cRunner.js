const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
// Remember OS antivirus/Smart App Control locks on freshly written %TEMP% binaries for this session
let localBinBlockedByOS = process.env.RUNNER_MODE === 'online';

function resolveGccPath() {
  const candidates = [
    process.env.GCC_PATH,
    'gcc',
    'C:\\mingw64\\bin\\gcc.exe',
    'C:\\msys64\\mingw64\\bin\\gcc.exe',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate === 'gcc') return 'gcc';
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'gcc';
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function execFileAsync(cmd, args, { input = '', timeout = 4000, cwd, retries = 2 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = await new Promise((resolve) => {
        const child = execFile(
          cmd,
          args,
          { cwd, timeout, maxBuffer: 512 * 1024, windowsHide: true },
          (err, stdout, stderr) => {
            resolve({
              ok: !err,
              code: err && typeof err.code === 'number' ? err.code : err ? 1 : 0,
              killed: Boolean(err && err.killed),
              stdout: (stdout || '').toString(),
              stderr: (stderr || '').toString(),
              message: err ? err.message : '',
              errnoCode: err && err.code ? String(err.code) : '',
            });
          }
        );
        child.on('error', (err) => {
          resolve({
            ok: false,
            code: 1,
            killed: false,
            stdout: '',
            stderr: '',
            message: err.message || '',
            errnoCode: String(err.code || ''),
          });
        });
        if (child.stdin) {
          child.stdin.write(input);
          child.stdin.end();
        }
      });

      const transientWinLock =
        !result.ok &&
        attempt < retries &&
        /UNKNOWN|EBUSY|EACCES|ETXTBSY/i.test(`${result.errnoCode} ${result.message}`);
      if (transientWinLock) {
        await sleep(250);
        continue;
      }
      return result;
    } catch (err) {
      const transientWinLock =
        attempt < retries &&
        /UNKNOWN|EBUSY|EACCES|ETXTBSY/i.test(`${err.code || ''} ${err.message || ''}`);
      if (transientWinLock) {
        await sleep(250);
        continue;
      }
      return {
        ok: false,
        code: 1,
        killed: false,
        stdout: '',
        stderr: '',
        message: err.message || 'Execution failed',
      };
    }
  }
}

async function runWithOnlineCompiler(code, stdin = '') {
  const res = await fetch(WANDBOX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      compiler: 'gcc-head-c',
      'compiler-option-raw': '-std=c11',
      code,
      stdin,
    }),
  });
  if (!res.ok) {
    throw new Error(`Online compiler API returned HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.compiler_error) {
    return {
      ok: false,
      engine: 'Wandbox Online GCC',
      compileError: data.compiler_error,
      stdout: '',
      stderr: '',
    };
  }
  return {
    ok: data.status === '0',
    engine: 'Wandbox Online GCC',
    compileError: null,
    stdout: data.program_output || '',
    stderr: data.program_error || '',
  };
}

function normalizeOut(str) {
  return str
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function isSpawnLockError(res) {
  return !res.ok && /UNKNOWN|EBUSY|EACCES|ETXTBSY/i.test(`${res.errnoCode || ''} ${res.message || ''}`);
}

async function runBatchOnline(code, testCases) {
  const results = [];
  for (const tc of testCases) {
    const r = await runWithOnlineCompiler(code, tc.input || '');
    if (r.compileError) {
      return { ok: false, engine: r.engine, compileError: r.compileError, results: [] };
    }
    const actual = normalizeOut(r.stdout);
    const expected = normalizeOut(tc.expectedOutput || '');
    results.push({
      label: tc.label,
      input: tc.input,
      expectedOutput: expected,
      actualOutput: actual,
      passed: actual === expected,
      stderr: r.stderr,
    });
  }
  return {
    ok: results.every((r) => r.passed),
    engine: 'Wandbox Online GCC',
    compileError: null,
    results,
  };
}

async function runOnline(code, stdin, testCases) {
  if (Array.isArray(testCases) && testCases.length > 0) {
    return await runBatchOnline(code, testCases);
  }
  return await runWithOnlineCompiler(code, stdin);
}

async function runCCode({ code, stdin = '', testCases = null }) {
  if (!code || typeof code !== 'string' || code.length > 64000) {
    return { ok: false, compileError: 'Invalid or oversized source code.' };
  }

  if (localBinBlockedByOS) {
    return await runOnline(code, stdin, testCases);
  }

  const gcc = resolveGccPath();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'srm-stepup-c-'));
  const srcPath = path.join(tempDir, 'main.c');
  const binPath = path.join(tempDir, process.platform === 'win32' ? 'main.exe' : 'main');

  try {
    fs.writeFileSync(srcPath, code, 'utf8');
    const compile = await execFileAsync(
      gcc,
      ['-std=c11', srcPath, '-o', binPath],
      { cwd: tempDir, timeout: 8000 }
    );

    const gccMissing =
      !compile.ok &&
      (/ENOENT/i.test(compile.message) || /not recognized/i.test(compile.stderr));

    if (gccMissing) {
      return await runOnline(code, stdin, testCases);
    }

    if (!compile.ok) {
      return {
        ok: false,
        engine: 'Local GCC',
        compileError: (compile.stderr || compile.message || 'Compilation failed').replaceAll(
          srcPath,
          'main.c'
        ),
        stdout: '',
        stderr: '',
        results: [],
      };
    }

    if (Array.isArray(testCases) && testCases.length > 0) {
      const results = [];
      for (const tc of testCases) {
        const t0 = Date.now();
        const run = await execFileAsync(binPath, [], {
          cwd: tempDir,
          input: tc.input || '',
          timeout: 3000,
        });
        if (isSpawnLockError(run)) {
          localBinBlockedByOS = true;
          try {
            return await runBatchOnline(code, testCases);
          } catch {
            // Fall through to report original local spawn error if offline
          }
        }
        const actual = normalizeOut(run.stdout);
        const expected = normalizeOut(tc.expectedOutput || '');
        results.push({
          label: tc.label,
          input: tc.input,
          expectedOutput: expected,
          actualOutput: actual,
          passed: run.ok && actual === expected,
          runtimeMs: Date.now() - t0,
          stderr: run.killed ? 'Time Limit Exceeded (3s)' : run.stderr || (!run.ok ? run.message : ''),
        });
      }
      return {
        ok: results.every((r) => r.passed),
        engine: 'Local GCC',
        compileError: null,
        results,
      };
    }

    const t0 = Date.now();
    const run = await execFileAsync(binPath, [], {
      cwd: tempDir,
      input: stdin,
      timeout: 3000,
    });
    if (isSpawnLockError(run)) {
      localBinBlockedByOS = true;
      try {
        return await runWithOnlineCompiler(code, stdin);
      } catch {
        // Fall through to report local error if offline
      }
    }
    return {
      ok: run.ok,
      engine: 'Local GCC',
      compileError: null,
      stdout: run.stdout,
      stderr: run.killed ? 'Time Limit Exceeded (3s)' : run.stderr || (!run.ok ? run.message : ''),
      runtimeMs: Date.now() - t0,
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

module.exports = { runCCode };
