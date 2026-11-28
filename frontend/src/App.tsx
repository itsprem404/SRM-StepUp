import { useEffect, useState } from 'react';
import { api } from './api';
import CheatsheetView from './components/CheatsheetView';
import CodePlaygroundModal from './components/CodePlaygroundModal';
import EndgameView from './components/EndgameView';
import FlashcardsView from './components/FlashcardsView';
import Header from './components/Header';
import KitHubView from './components/KitHubView';
import MockTestView from './components/MockTestView';
import NotesView from './components/NotesView';
import PriorityView from './components/PriorityView';
import PyqsView from './components/PyqsView';
import RescueView from './components/RescueView';
import ResourcesView from './components/ResourcesView';
import SubjectsHomeView from './components/SubjectsHomeView';
import type {
  CodeLabChallenge,
  CodeLabsResponse,
  KitOverviewResponse,
  ProgressState,
  StudyView,
} from './types';

export default function App() {
  const [subjectId, setSubjectId] = useState<string>('dsa');
  const [overview, setOverview] = useState<KitOverviewResponse | null>(null);
  const [codeLabs, setCodeLabs] = useState<CodeLabsResponse | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<CodeLabChallenge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<StudyView>('subjects');
  const [selectedUnit, setSelectedUnit] = useState<number | 'all'>('all');
  const [notesUnit, setNotesUnit] = useState<number>(1);
  const [notesFocusTopicId, setNotesFocusTopicId] = useState<string | undefined>(undefined);
  const [pyqUnit, setPyqUnit] = useState<number | 'all'>('all');
  const [pyqTopicId, setPyqTopicId] = useState<string | undefined>(undefined);

  useEffect(() => {
    setOverview(null);
    api
      .getOverview(subjectId)
      .then(setOverview)
      .catch((err) => setError(err.message));
    api.getCodeLabs(subjectId).then(setCodeLabs).catch(console.error);
  }, [subjectId]);

  const resolveChallenge = (id?: string): CodeLabChallenge | undefined => {
    if (!id || !codeLabs) return undefined;
    const targetId = codeLabs.aliases[id] || id;
    const found = codeLabs.challenges[targetId];
    return found ? { ...found, id: targetId } : undefined;
  };

  const persistProgress = async (patch: Partial<ProgressState>) => {
    if (!overview) return;
    const optimistic: ProgressState = { ...overview.progress, ...patch };
    setOverview({ ...overview, progress: optimistic });
    try {
      const saved = await api.updateProgress(patch, subjectId);
      setOverview((prev) => (prev ? { ...prev, progress: saved } : prev));
    } catch (err) {
      console.error('Failed to persist progress:', err);
    }
  };

  const handleToggleTopic = (topicId: string) => {
    if (!overview) return;
    const exists = overview.progress.completedTopics.includes(topicId);
    const nextTopics = exists
      ? overview.progress.completedTopics.filter((id) => id !== topicId)
      : [...overview.progress.completedTopics, topicId];
    persistProgress({ completedTopics: nextTopics });
  };

  const handleToggleUnit = (unitId: number) => {
    if (!overview) return;
    const unitTopicIds = overview.topics
      .filter((t) => t.unit === unitId)
      .map((t) => t.id);
    const unitDone = overview.progress.completedUnits.includes(unitId);

    const nextUnits = unitDone
      ? overview.progress.completedUnits.filter((u) => u !== unitId)
      : [...overview.progress.completedUnits, unitId];

    const topicSet = new Set(overview.progress.completedTopics);
    for (const id of unitTopicIds) {
      if (unitDone) topicSet.delete(id);
      else topicSet.add(id);
    }

    persistProgress({
      completedUnits: nextUnits,
      completedTopics: Array.from(topicSet),
    });
  };

  const handleToggleMastered = (cardId: string) => {
    if (!overview) return;
    const exists = overview.progress.masteredFlashcards.includes(cardId);
    const next = exists
      ? overview.progress.masteredFlashcards.filter((id) => id !== cardId)
      : [...overview.progress.masteredFlashcards, cardId];
    persistProgress({ masteredFlashcards: next });
  };

  const handleSaveMockAttempt = (attempt: {
    date: string;
    mode: string;
    score: number;
    total: number;
  }) => {
    if (!overview) return;
    persistProgress({
      mockHistory: [...overview.progress.mockHistory, attempt],
    });
  };

  const handleSaveEndgameAttempt = (
    paperId: string,
    score: number,
    totalMcq: number
  ) => {
    if (!overview) return;
    persistProgress({
      endgameAttempts: {
        ...overview.progress.endgameAttempts,
        [paperId]: {
          score,
          totalMcq,
          submittedAt: new Date().toISOString(),
        },
      },
    });
  };

  const navigate = (view: StudyView, unit?: number, topicId?: string) => {
    if (view === 'notes') {
      if (unit) setNotesUnit(unit);
      setNotesFocusTopicId(topicId);
    }
    if (view === 'pyqs') {
      setPyqUnit(unit ?? 'all');
      setPyqTopicId(topicId);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (error) {
    return (
      <div className="mx-auto mt-16 max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-extrabold text-rose-700">
          Backend Connection Error
        </h1>
        <p className="mt-2 text-xs text-slate-600">
          {error}. Make sure the Express backend is running on port 4000 (`npm run dev`).
        </p>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-zinc-900">
        Loading {subjectId.toUpperCase()} Prep Kit...
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        activeView={activeView}
        onNavigate={(v) => navigate(v)}
        totalFiles={overview.counts.totalResourceFiles}
        courseCode={overview.syllabus.courseCode}
        courseShortName={subjectId.toUpperCase()}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {activeView === 'subjects' && (
          <SubjectsHomeView
            onOpenSubject={(nextSubjectId, targetView) => {
              setSelectedUnit('all');
              setNotesUnit(1);
              setNotesFocusTopicId(undefined);
              setPyqUnit('all');
              setPyqTopicId(undefined);
              setSubjectId(nextSubjectId);
              navigate(targetView ?? 'hub');
            }}
          />
        )}
        {activeView === 'hub' && (
          <KitHubView
            overview={overview}
            selectedUnit={selectedUnit}
            onSelectUnit={setSelectedUnit}
            onNavigate={navigate}
            onToggleTopic={handleToggleTopic}
            onToggleUnit={handleToggleUnit}
          />
        )}
        {activeView === 'priority' && (
          <PriorityView
            topics={overview.topics}
            progress={overview.progress}
            onToggleTopic={handleToggleTopic}
            onNavigate={navigate}
          />
        )}
        {activeView === 'rescue' && (
          <RescueView
            subjectId={subjectId}
            topics={overview.topics}
            progress={overview.progress}
            onToggleTopic={handleToggleTopic}
            onNavigate={navigate}
            resolveChallenge={resolveChallenge}
            onTryCodeLab={setActiveChallenge}
          />
        )}
        {activeView === 'notes' && (
          <NotesView
            subjectId={subjectId}
            initialUnit={notesUnit}
            focusTopicId={notesFocusTopicId}
            topics={overview.topics}
            onClearTopicFocus={() => setNotesFocusTopicId(undefined)}
            onNavigate={navigate}
            resolveChallenge={resolveChallenge}
            onTryCodeLab={setActiveChallenge}
          />
        )}
        {activeView === 'pyqs' && (
          <PyqsView
            subjectId={subjectId}
            initialUnit={pyqUnit}
            initialTopicId={pyqTopicId}
            topics={overview.topics}
            onClearTopic={() => setPyqTopicId(undefined)}
            onNavigate={navigate}
            resolveChallenge={resolveChallenge}
            onTryCodeLab={setActiveChallenge}
          />
        )}
        {activeView === 'mock' && (
          <MockTestView
            subjectId={subjectId}
            progress={overview.progress}
            onSaveAttempt={handleSaveMockAttempt}
          />
        )}
        {activeView === 'flashcards' && (
          <FlashcardsView
            subjectId={subjectId}
            progress={overview.progress}
            onToggleMastered={handleToggleMastered}
          />
        )}
        {activeView === 'cheatsheet' && (
          <CheatsheetView
            subjectId={subjectId}
            resolveChallenge={resolveChallenge}
            onTryCodeLab={setActiveChallenge}
          />
        )}
        {activeView === 'endgame' && (
          <EndgameView
            subjectId={subjectId}
            courseCode={overview.syllabus.courseCode}
            courseName={overview.syllabus.courseName}
            progress={overview.progress}
            onSaveEndgameAttempt={handleSaveEndgameAttempt}
            resolveChallenge={resolveChallenge}
            onTryCodeLab={setActiveChallenge}
          />
        )}
        {activeView === 'resources' && <ResourcesView subjectId={subjectId} />}
      </main>

      {activeChallenge && (
        <CodePlaygroundModal
          challenge={activeChallenge}
          onClose={() => setActiveChallenge(null)}
        />
      )}
    </div>
  );
}
