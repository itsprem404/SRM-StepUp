import { useEffect, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import type { CodeLabChallenge, CodeRunResponse, CodeRunTestResult } from '../types';

interface CodePlaygroundModalProps {
  challenge: CodeLabChallenge;
  onClose: () => void;
}

type LeftTab = 'problem' | 'solution' | 'quiz';
type ConsoleTab = 'tests' | 'custom';

export default function CodePlaygroundModal({
  challenge,
  onClose,
}: CodePlaygroundModalProps) {
  const [code, setCode] = useState(challenge.starterCode);
  const [leftTab, setLeftTab] = useState<LeftTab>('problem');
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('tests');
  const [customStdin, setCustomStdin] = useState(challenge.testCases[0]?.input ?? '');

  // Hidden-until-clicked states
  const [hintRevealed, setHintRevealed] = useState(false);
  const [pseudoRevealed, setPseudoRevealed] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [solutionView, setSolutionView] = useState<'c' | 'pseudo'>('c');

  // Interactive Knowledge-Lock MCQ answers
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  // Execution state
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunResponse | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    setCode(challenge.starterCode);
    setLeftTab('problem');
    setConsoleTab('tests');
    setCustomStdin(challenge.testCases[0]?.input ?? '');
    setHintRevealed(false);
    setPseudoRevealed(false);
    setSolutionRevealed(false);
    setSolutionView('c');
    setQuizAnswers({});
    setRunResult(null);
    setRunError(null);
  }, [challenge]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const executeCode = async (mode: 'custom' | 'tests') => {
    setRunning(true);
    setRunError(null);
    setConsoleTab(mode);
    try {
      const res = await api.runCode(
        mode === 'tests'
          ? { code, testCases: challenge.testCases }
          : { code, stdin: customStdin }
      );
      setRunResult(res);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Failed to execute code');
    } finally {
      setRunning(false);
    }
  };

  const lockQuestions = challenge.lockQuestions || [];
  const lockedCorrect = lockQuestions.filter(
    (q, idx) => quizAnswers[idx] === q.answer
  ).length;

  const diffStyle =
    challenge.difficulty === 'Easy'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : challenge.difficulty === 'Medium'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-rose-50 text-rose-800 border-rose-200';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white text-zinc-900"
      role="dialog"
      aria-modal="true"
      aria-label={challenge.title}
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-zinc-800 transition-colors hover:bg-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-extrabold text-zinc-950 sm:text-base">
                {challenge.title}
              </h2>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${diffStyle}`}
              >
                {challenge.difficulty}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCode(challenge.starterCode)}
            disabled={running}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => executeCode('custom')}
            disabled={running}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-900 bg-white px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:opacity-50"
          >
            {running && consoleTab === 'custom' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Terminal className="h-3.5 w-3.5" />
            )}
            Run Code
          </button>
          <button
            type="button"
            onClick={() => executeCode('tests')}
            disabled={running}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {running && consoleTab === 'tests' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            Run Test Cases
          </button>
        </div>
      </header>

      {/* Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Pane: Problem, Hidden Hint, Hidden Solution, Knowledge Lock Quiz */}
        <section className="flex min-h-0 flex-col border-b border-zinc-200 bg-white lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex border-b border-zinc-200 bg-zinc-50/70 px-3 pt-2">
            {(
              [
                { id: 'problem', label: 'Problem & Hint' },
                { id: 'solution', label: 'Solution (Hidden)' },
                {
                  id: 'quiz',
                  label: `Lock Knowledge (${lockedCorrect}/${lockQuestions.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id)}
                className={`cursor-pointer border-b-2 px-3 py-2 text-xs font-bold transition-colors ${
                  leftTab === tab.id
                    ? 'border-zinc-900 text-zinc-950'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {leftTab === 'problem' && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold tracking-wider text-zinc-500 uppercase">
                    Task Description
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-800">
                    {challenge.prompt}
                  </p>
                </div>

                {/* Sample Test Cases */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-extrabold tracking-wider text-zinc-500 uppercase">
                    Sample Test Cases
                  </div>
                  {challenge.testCases.slice(0, 2).map((tc, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs"
                    >
                      <div className="font-bold text-zinc-900">{tc.label}</div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div>
                          <div className="text-[10px] font-bold text-zinc-500 uppercase">
                            Input (stdin)
                          </div>
                          <pre className="mt-1 overflow-x-auto rounded-lg bg-white p-2 font-mono text-[11px] text-zinc-800 ring-1 ring-zinc-200">
                            {tc.input || '(none)'}
                          </pre>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-zinc-500 uppercase">
                            Expected Output
                          </div>
                          <pre className="mt-1 overflow-x-auto rounded-lg bg-white p-2 font-mono text-[11px] text-zinc-800 ring-1 ring-zinc-200">
                            {tc.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Hidden Hint */}
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                      <Lightbulb className="h-4 w-4 text-zinc-700" />
                      Hint (Hidden)
                    </div>
                    <button
                      type="button"
                      onClick={() => setHintRevealed((v) => !v)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100"
                    >
                      {hintRevealed ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Hide Hint
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          Reveal Hint
                        </>
                      )}
                    </button>
                  </div>
                  {hintRevealed ? (
                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-700">
                      {challenge.hint}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      Try thinking for 1 minute first, then click Reveal Hint if needed.
                    </p>
                  )}
                </div>

                {/* Pseudocode Helper for weak students */}
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                      <FileText className="h-4 w-4 text-zinc-700" />
                      Pseudocode (Can&apos;t memorize C?)
                    </div>
                    <button
                      type="button"
                      onClick={() => setPseudoRevealed((v) => !v)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100"
                    >
                      {pseudoRevealed ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Hide Pseudocode
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          Show Pseudocode
                        </>
                      )}
                    </button>
                  </div>
                  {pseudoRevealed ? (
                    <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-100">
                      <code>{challenge.pseudocode}</code>
                    </pre>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      Struggling with C pointers/syntax? Reveal plain-English pseudocode steps.
                    </p>
                  )}
                </div>
              </>
            )}

            {leftTab === 'solution' && (
              <div className="space-y-4">
                {!solutionRevealed ? (
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
                    <EyeOff className="mx-auto h-7 w-7 text-zinc-400" />
                    <h3 className="mt-3 text-sm font-extrabold text-zinc-900">
                      Solution is Hidden
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600">
                      Attempt the code in the editor first or check the Hint tab. Reveal the full
                      solution only when you want to verify or study it.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSolutionRevealed(true)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Click to Reveal Solution
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5">
                        <button
                          type="button"
                          onClick={() => setSolutionView('c')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold ${
                            solutionView === 'c'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          C Solution
                        </button>
                        <button
                          type="button"
                          onClick={() => setSolutionView('pseudo')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold ${
                            solutionView === 'pseudo'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          Pseudocode
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCode(challenge.solutionCode)}
                          className="cursor-pointer rounded-lg bg-zinc-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-zinc-800"
                        >
                          Load into Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => setSolutionRevealed(false)}
                          className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100"
                        >
                          Hide
                        </button>
                      </div>
                    </div>

                    <pre className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
                      <code>
                        {solutionView === 'pseudo'
                          ? challenge.pseudocode
                          : challenge.solutionCode}
                      </code>
                    </pre>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'quiz' && (
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-700" />
                  <span>
                    Answer these concept-lock questions linked directly to{' '}
                    <strong>{challenge.title}</strong> so exam variations never trip you up.
                  </span>
                </div>

                {lockQuestions.map((lq, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="space-y-2.5 rounded-2xl border border-zinc-200 bg-white p-4"
                    >
                      <div className="text-xs font-bold leading-relaxed text-zinc-900">
                        {qIdx + 1}. {lq.q}
                      </div>
                      <div className="space-y-1.5">
                        {lq.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isRight = lq.answer === optIdx;
                          let cls =
                            'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100';
                          if (answered) {
                            if (isRight) {
                              cls =
                                'border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold';
                            } else if (isSelected) {
                              cls = 'border-rose-300 bg-rose-50 text-rose-950';
                            } else {
                              cls = 'border-zinc-100 bg-zinc-50 text-zinc-400';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                              }
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isRight && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              {answered && isSelected && !isRight && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="rounded-xl bg-zinc-100 p-2.5 text-[11px] leading-relaxed text-zinc-700">
                          <strong className="text-zinc-900">Why: </strong>
                          {lq.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Pane: CodeMirror C Editor + Runner Console */}
        <section className="flex min-h-0 flex-col bg-zinc-950 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2 text-xs text-zinc-300">
            <span className="font-mono font-semibold">main.c • C11</span>
            <span className="text-[11px] text-zinc-400">
              {runResult?.engine ? `Engine: ${runResult.engine}` : 'GCC Compiler Ready'}
            </span>
          </div>

          <div className="min-h-[220px] flex-1 overflow-auto">
            <CodeMirror
              value={code}
              height="100%"
              theme={oneDark}
              extensions={[cpp()]}
              onChange={(val) => setCode(val)}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                foldGutter: true,
                autocompletion: true,
              }}
              className="h-full text-[13px]"
            />
          </div>

          {/* Output & Test Console */}
          <div className="flex h-60 flex-col border-t border-zinc-800 bg-zinc-900 text-zinc-100">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-1.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConsoleTab('tests')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    consoleTab === 'tests'
                      ? 'bg-zinc-200 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Test Cases ({challenge.testCases.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('custom')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    consoleTab === 'custom'
                      ? 'bg-zinc-200 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Custom Input &amp; Output
                </button>
              </div>

              {runResult && (
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  {runResult.compileError ? (
                    <span className="text-rose-400">Compile Error</span>
                  ) : runResult.results ? (
                    <span
                      className={
                        runResult.ok ? 'text-emerald-400' : 'text-rose-400'
                      }
                    >
                      {runResult.results.filter((r) => r.passed).length}/
                      {runResult.results.length} Passed
                    </span>
                  ) : (
                    <span
                      className={
                        runResult.ok ? 'text-emerald-400' : 'text-rose-400'
                      }
                    >
                      {runResult.ok ? 'Executed' : 'Runtime Error'}
                      {runResult.runtimeMs !== undefined
                        ? ` (${runResult.runtimeMs} ms)`
                        : ''}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
              {runError && (
                <div className="rounded-xl border border-rose-800 bg-rose-950/50 p-3 text-rose-200">
                  {runError}
                </div>
              )}

              {runResult?.compileError && (
                <div className="rounded-xl border border-rose-800 bg-rose-950/60 p-3 font-mono text-[11px] whitespace-pre-wrap text-rose-200">
                  {runResult.compileError}
                </div>
              )}

              {consoleTab === 'tests' && (
                <div className="space-y-2">
                  {(runResult?.results || challenge.testCases).map((item, idx) => {
                    const r: CodeRunTestResult | null =
                      runResult?.results && 'passed' in item
                        ? (item as CodeRunTestResult)
                        : null;
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-800 bg-zinc-950 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-zinc-200">
                            {item.label}
                          </span>
                          {r && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                r.passed
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : 'bg-rose-950 text-rose-300 border border-rose-800'
                              }`}
                            >
                              {r.passed ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  Passed
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3" />
                                  Failed
                                </>
                              )}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          <div>
                            <div className="text-[10px] text-zinc-500 uppercase">
                              Input
                            </div>
                            <pre className="mt-0.5 overflow-x-auto font-mono text-[11px] text-zinc-300">
                              {item.input || '(none)'}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[10px] text-zinc-500 uppercase">
                              Expected
                            </div>
                            <pre className="mt-0.5 overflow-x-auto font-mono text-[11px] text-zinc-300">
                              {item.expectedOutput}
                            </pre>
                          </div>
                          {r && (
                            <div>
                              <div className="text-[10px] text-zinc-500 uppercase">
                                Your Output
                              </div>
                              <pre
                                className={`mt-0.5 overflow-x-auto font-mono text-[11px] ${
                                  r.passed ? 'text-emerald-300' : 'text-rose-300'
                                }`}
                              >
                                {r.actualOutput || r.stderr || '(empty)'}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {consoleTab === 'custom' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase">
                      Custom Input (stdin)
                    </label>
                    <textarea
                      value={customStdin}
                      onChange={(e) => setCustomStdin(e.target.value)}
                      rows={5}
                      placeholder="Type test input lines here..."
                      className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 font-mono text-[11px] text-zinc-100 focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-zinc-400 uppercase">
                      Program Output (stdout / stderr)
                    </div>
                    <pre className="mt-1 min-h-[104px] overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-zinc-100">
                      {running
                        ? 'Compiling & running...'
                        : runResult && !runResult.results && !runResult.compileError
                          ? [runResult.stdout, runResult.stderr].filter(Boolean).join('\n') ||
                            '(no output)'
                          : 'Click "Run Code" to run with your custom stdin.'}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
