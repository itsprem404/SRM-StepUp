const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { runExtraction, RESOURCE_ROOT } = require('./extractors/resourceScanner');
const { runCCode } = require('./runner/cRunner');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.resolve(__dirname, 'data');
const PROGRESS_PATH = path.join(DATA_DIR, 'progress.json');

app.use(cors());
app.use(express.json());

function readJson(filename, fallback = null) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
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

function readProgress() {
  if (!fs.existsSync(PROGRESS_PATH)) {
    const initial = getDefaultProgress();
    fs.writeFileSync(PROGRESS_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(PROGRESS_PATH, 'utf8'));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'dsa-prep-kit-backend', timestamp: new Date().toISOString() });
});

app.get('/api/subjects', (_req, res) => {
  const subjects = readJson('subjects.json', []);
  const kitRoot = path.resolve(__dirname, '..');
  const resources = readJson('extractedResources.json', { totalFiles: 0 });
  const topics = readJson('topics.json', []);
  const endgame = readJson('endgamePapers.json', []);

  const enriched = subjects.map((subj) => {
    const folderPath = path.join(kitRoot, subj.folderName);
    const folderExists = fs.existsSync(folderPath);
    if (subj.id === 'dsa') {
      return {
        ...subj,
        folderExists,
        stats: {
          files: resources.totalFiles || 0,
          topics: topics.length,
          noteTopics: 55,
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
    kitRoot,
    subjects: enriched,
  });
});

app.get('/api/kit/overview', (_req, res) => {
  const syllabus = readJson('syllabus.json', {});
  const topics = readJson('topics.json', []);
  const pyqs = readJson('pyqs.json', { mcqs: [], longQuestions: [] });
  const flashcards = readJson('flashcards.json', []);
  const endgame = readJson('endgamePapers.json', []);
  const resources = readJson('extractedResources.json', { totalFiles: 0, byCategory: {}, byStatus: {} });
  const progress = readProgress();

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
  let topics = readJson('topics.json', []);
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
  const notesDir = path.join(DATA_DIR, 'notes');
  let notes = [];
  if (fs.existsSync(notesDir)) {
    notes = [1, 2, 3, 4, 5]
      .map((u) => {
        const p = path.join(notesDir, `unit${u}.json`);
        return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
      })
      .filter(Boolean);
  } else {
    notes = readJson('notes.json', []);
  }
  if (req.query.unit) {
    const u = Number(req.query.unit);
    return res.json(notes.filter((n) => n.unit === u));
  }
  res.json(notes);
});

app.get('/api/pyqs', (req, res) => {
  const pyqs = readJson('pyqs.json', { mcqs: [], longQuestions: [] });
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
  const pyqs = readJson('pyqs.json', { mcqs: [] });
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
  let cards = readJson('flashcards.json', []);
  if (req.query.unit && req.query.unit !== 'all') {
    cards = cards.filter((c) => c.unit === Number(req.query.unit));
  }
  if (req.query.highPriority === 'true') {
    cards = cards.filter((c) => c.stars >= 4);
  }
  res.json(cards);
});

app.get('/api/cheatsheet', (_req, res) => {
  res.json(readJson('cheatsheet.json', {}));
});

app.get('/api/endgame', (_req, res) => {
  const endgameDir = path.join(DATA_DIR, 'endgame');
  if (fs.existsSync(endgameDir)) {
    const setsAB = readJson(path.join('endgame', 'setsAB.json'), []);
    const setsCDE = readJson(path.join('endgame', 'setsCDE.json'), []);
    return res.json([...setsAB, ...setsCDE]);
  }
  res.json(readJson('endgamePapers.json', []));
});

app.get('/api/code-labs', (_req, res) => {
  res.json(readJson('codeLabs.json', { challenges: {}, aliases: {} }));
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

app.get('/api/progress', (_req, res) => {
  res.json(readProgress());
});

app.put('/api/progress', (req, res) => {
  const current = readProgress();
  const next = {
    ...current,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(PROGRESS_PATH, JSON.stringify(next, null, 2));
  res.json(next);
});

app.get('/api/resources', (req, res) => {
  const summary = readJson('extractedResources.json', { files: [] });
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString().trim();

  let files = summary.files || [];
  if (category && category !== 'All') {
    files = files.filter((f) => f.category === category);
  }

  if (q) {
    const texts = readJson('extractedTexts.json', {});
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

app.post('/api/extract/rescan', async (_req, res) => {
  try {
    const summary = await runExtraction();
    res.json({ ok: true, summary: { totalFiles: summary.totalFiles, byCategory: summary.byCategory, byStatus: summary.byStatus } });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/resources/file', (req, res) => {
  const rel = (req.query.path || '').toString();
  const resolved = path.resolve(RESOURCE_ROOT, rel);
  if (!resolved.startsWith(RESOURCE_ROOT) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.sendFile(resolved);
});

app.listen(PORT, () => {
  console.log(`DSA Prep Kit backend listening on http://localhost:${PORT}`);
});
