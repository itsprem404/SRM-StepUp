const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { runExtraction, RESOURCE_ROOT } = require('./extractors/resourceScanner');
const { runCCode } = require('./runner/cRunner');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.resolve(__dirname, 'data');
const KIT_ROOT = path.resolve(__dirname, '..');
const OS_FALLBACK_ROOT = 'D:/COLLEGE/SRM sub/OS/Operating Systems';

app.use(cors());
app.use(express.json());

function resolveSubjectId(raw) {
  const id = (raw || 'dsa').toString().trim().toLowerCase();
  const subjects = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'subjects.json'), 'utf8'));
  const found = subjects.find((s) => s.id === id && s.ready);
  return found ? found.id : 'dsa';
}

function getDataDir(subjectId) {
  return subjectId === 'dsa' ? DATA_DIR : path.join(DATA_DIR, subjectId);
}

function getResourceRoot(subjectId) {
  if (subjectId === 'dsa') return RESOURCE_ROOT;
  const subjects = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'subjects.json'), 'utf8'));
  const subj = subjects.find((s) => s.id === subjectId);
  if (subj) {
    const localFolder = path.join(KIT_ROOT, subj.folderName);
    if (fs.existsSync(localFolder)) return localFolder;
  }
  if (subjectId === 'os' && fs.existsSync(OS_FALLBACK_ROOT)) return OS_FALLBACK_ROOT;
  return RESOURCE_ROOT;
}

function readJson(filename, fallback = null, subjectId = 'dsa') {
  const filePath = path.join(getDataDir(subjectId), filename);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function readNotesArray(subjectId = 'dsa') {
  const dir = getDataDir(subjectId);
  const notesDir = path.join(dir, 'notes');
  if (fs.existsSync(notesDir)) {
    return [1, 2, 3, 4, 5]
      .map((u) => {
        const p = path.join(notesDir, `unit${u}.json`);
        return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
      })
      .filter(Boolean);
  }
  return readJson('notes.json', [], subjectId);
}

function getDefaultProgress() {
  return {
    completedUnits: [],
    completedTopics: [],
    masteredFlashcards: [],
    mockHistory: [],
    endgameAttempts: {},
    updatedAt: new Date().toISOString(),
  };
}

function readProgress(subjectId = 'dsa') {
  const dir = getDataDir(subjectId);
  const progressPath = path.join(dir, 'progress.json');
  if (!fs.existsSync(progressPath)) {
    fs.mkdirSync(dir, { recursive: true });
    const initial = getDefaultProgress();
    fs.writeFileSync(progressPath, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(progressPath, 'utf8'));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'dsa-prep-kit-backend', timestamp: new Date().toISOString() });
});

app.get('/api/subjects', (_req, res) => {
  const subjects = readJson('subjects.json', []);

  const enriched = subjects.map((subj) => {
    const folderPath = path.join(KIT_ROOT, subj.folderName);
    const folderExists = fs.existsSync(folderPath) || (subj.id === 'os' && fs.existsSync(OS_FALLBACK_ROOT));
    if (subj.ready) {
      const resources = readJson('extractedResources.json', { totalFiles: 0 }, subj.id);
      const topics = readJson('topics.json', [], subj.id);
      const notes = readNotesArray(subj.id);
      const noteTopics = notes.reduce((acc, u) => acc + (u.sections ? u.sections.length : 0), 0);
      const endgameDir = path.join(getDataDir(subj.id), 'endgame');
      const endgame = fs.existsSync(endgameDir)
        ? [
            ...readJson(path.join('endgame', 'setsAB.json'), [], subj.id),
            ...readJson(path.join('endgame', 'setsCDE.json'), [], subj.id),
          ]
        : readJson('endgamePapers.json', [], subj.id);
      return {
        ...subj,
        folderExists,
        stats: {
          files: resources.totalFiles || 0,
          topics: topics.length,
          noteTopics,
          endgamePapers: endgame.length,
        },
      };
    }
    return {
      ...subj,
      folderExists,
      stats: null,
    };
  });

  res.json({
    kitRoot: KIT_ROOT,
    subjects: enriched,
  });
});

app.get('/api/kit/overview', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const syllabus = readJson('syllabus.json', {}, subjectId);
  const topics = readJson('topics.json', [], subjectId);
  const pyqs = readJson('pyqs.json', { mcqs: [], longQuestions: [] }, subjectId);
  const flashcards = readJson('flashcards.json', [], subjectId);
  const endgameDir = path.join(getDataDir(subjectId), 'endgame');
  const endgame = fs.existsSync(endgameDir)
    ? [
        ...readJson(path.join('endgame', 'setsAB.json'), [], subjectId),
        ...readJson(path.join('endgame', 'setsCDE.json'), [], subjectId),
      ]
    : readJson('endgamePapers.json', [], subjectId);
  const resources = readJson('extractedResources.json', { totalFiles: 0, byCategory: {}, byStatus: {} }, subjectId);
  const progress = readProgress(subjectId);

  res.json({
    syllabus,
    topics,
    counts: {
      topics: topics.length,
      highPriorityTopics: topics.filter((t) => t.stars >= 4).length,
      mcqs: pyqs.mcqs.length,
      longQuestions: pyqs.longQuestions.length,
      flashcards: flashcards.length,
      endgamePapers: endgame.length,
      totalResourceFiles: resources.totalFiles,
    },
    resourcesSummary: {
      totalFiles: resources.totalFiles,
      byCategory: resources.byCategory,
      byStatus: resources.byStatus,
      generatedAt: resources.generatedAt,
    },
    progress,
  });
});

app.get('/api/topics', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  let topics = readJson('topics.json', [], subjectId);
  if (req.query.unit) {
    const u = Number(req.query.unit);
    topics = topics.filter((t) => t.unit === u);
  }
  if (req.query.minStars) {
    const s = Number(req.query.minStars);
    topics = topics.filter((t) => t.stars >= s);
  }
  res.json(topics);
});

app.get('/api/notes', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const notes = readNotesArray(subjectId);
  if (req.query.unit) {
    const u = Number(req.query.unit);
    return res.json(notes.filter((n) => n.unit === u));
  }
  res.json(notes);
});

app.get('/api/pyqs', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const pyqs = readJson('pyqs.json', { mcqs: [], longQuestions: [] }, subjectId);
  const unit = req.query.unit ? Number(req.query.unit) : null;
  const topicId = req.query.topicId || null;

  const filterFn = (item) => {
    if (unit && item.unit !== unit) return false;
    if (topicId && item.topicId !== topicId) return false;
    return true;
  };

  res.json({
    mcqs: pyqs.mcqs.filter(filterFn),
    longQuestions: pyqs.longQuestions.filter(filterFn),
  });
});

app.get('/api/mock-test', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const pyqs = readJson('pyqs.json', { mcqs: [] }, subjectId);
  const unit = req.query.unit && req.query.unit !== 'all' ? Number(req.query.unit) : null;

  let pool = unit ? pyqs.mcqs.filter((q) => q.unit === unit) : [...pyqs.mcqs];

  // For full syllabus, select 4 MCQs per unit (20 total) matching SRM Part A structure
  let selected;
  if (!unit) {
    selected = [];
    for (let u = 1; u <= 5; u++) {
      const unitQs = pool.filter((q) => q.unit === u);
      const shuffled = [...unitQs].sort(() => Math.random() - 0.5);
      selected.push(...shuffled.slice(0, 4));
    }
  } else {
    selected = [...pool].sort(() => Math.random() - 0.5);
  }

  res.json({
    mode: unit ? `Unit ${unit}` : 'Full Syllabus (20 MCQs)',
    durationSeconds: unit ? 900 : 2400, // 15 min unit-wise, 40 min full SRM OMR
    questions: selected,
  });
});

app.get('/api/flashcards', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  let cards = readJson('flashcards.json', [], subjectId);
  if (req.query.unit && req.query.unit !== 'all') {
    cards = cards.filter((c) => c.unit === Number(req.query.unit));
  }
  if (req.query.highPriority === 'true') {
    cards = cards.filter((c) => c.stars >= 4);
  }
  res.json(cards);
});

app.get('/api/cheatsheet', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  res.json(readJson('cheatsheet.json', {}, subjectId));
});

app.get('/api/endgame', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const endgameDir = path.join(getDataDir(subjectId), 'endgame');
  if (fs.existsSync(endgameDir)) {
    const setsAB = readJson(path.join('endgame', 'setsAB.json'), [], subjectId);
    const setsCDE = readJson(path.join('endgame', 'setsCDE.json'), [], subjectId);
    return res.json([...setsAB, ...setsCDE]);
  }
  res.json(readJson('endgamePapers.json', [], subjectId));
});

app.get('/api/code-labs', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  res.json(readJson('codeLabs.json', { challenges: {}, aliases: {} }, subjectId));
});

app.post('/api/code/run', async (req, res) => {
  try {
    const { code, stdin, testCases } = req.body || {};
    const result = await runCCode({ code, stdin, testCases });
    res.json(result);
  } catch (err) {
    res.status(500).json({ ok: false, compileError: err.message });
  }
});

app.get('/api/progress', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  res.json(readProgress(subjectId));
});

app.put('/api/progress', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const current = readProgress(subjectId);
  const next = {
    ...current,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  const progressPath = path.join(getDataDir(subjectId), 'progress.json');
  fs.writeFileSync(progressPath, JSON.stringify(next, null, 2));
  res.json(next);
});

app.get('/api/resources', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const summary = readJson('extractedResources.json', { files: [] }, subjectId);
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString().trim();

  let files = summary.files || [];
  if (category && category !== 'All') {
    files = files.filter((f) => f.category === category);
  }

  if (q) {
    const texts = readJson('extractedTexts.json', {}, subjectId);
    files = files
      .map((f) => {
        const nameHit = f.name.toLowerCase().includes(q);
        const body = texts[f.id] || '';
        const idx = body.toLowerCase().indexOf(q);
        if (!nameHit && idx === -1) return null;
        let matchSnippet = f.excerpt;
        if (idx !== -1) {
          const start = Math.max(0, idx - 80);
          matchSnippet = body.slice(start, start + 260).replace(/\s+/g, ' ');
        }
        return { ...f, matchSnippet };
      })
      .filter(Boolean);
  }

  res.json({
    totalFiles: summary.totalFiles,
    byCategory: summary.byCategory,
    byStatus: summary.byStatus,
    generatedAt: summary.generatedAt,
    files,
  });
});

app.post('/api/extract/rescan', async (req, res) => {
  try {
    const subjectId = resolveSubjectId(req.query.subject);
    const summary = await runExtraction({
      resourceRoot: getResourceRoot(subjectId),
      outputDir: getDataDir(subjectId),
    });
    res.json({ ok: true, summary: { totalFiles: summary.totalFiles, byCategory: summary.byCategory, byStatus: summary.byStatus } });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/resources/file', (req, res) => {
  const subjectId = resolveSubjectId(req.query.subject);
  const root = path.resolve(getResourceRoot(subjectId));
  const rel = (req.query.path || '').toString();
  const resolved = path.resolve(root, rel);
  if (!resolved.startsWith(root) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.sendFile(resolved);
});

app.listen(PORT, () => {
  console.log(`DSA Prep Kit backend listening on http://localhost:${PORT}`);
});
