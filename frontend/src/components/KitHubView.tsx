import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  FileSearch,
  Flame,
  Layers,
  ListOrdered,
  ScrollText,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import type { KitOverviewResponse, StudyView, TopicItem } from '../types';
import AnimatedContent from './ui/AnimatedContent';
import SpotlightCard from './ui/SpotlightCard';
import StarRating from './ui/StarRating';

interface KitHubViewProps {
  overview: KitOverviewResponse;
  selectedUnit: number | 'all';
  onSelectUnit: (unit: number | 'all') => void;
  onNavigate: (view: StudyView, unit?: number) => void;
  onToggleTopic: (topicId: string) => void;
  onToggleUnit: (unitId: number) => void;
}

export default function KitHubView({
  overview,
  selectedUnit,
  onSelectUnit,
  onNavigate,
  onToggleTopic,
  onToggleUnit,
}: KitHubViewProps) {
  const { syllabus, topics, counts, progress } = overview;
  const completedSet = new Set(progress.completedTopics);
  const completedUnitsSet = new Set(progress.completedUnits);

  const totalTopics = topics.length;
  const coveredCount = topics.filter((t) => completedSet.has(t.id)).length;
  const percent = totalTopics > 0 ? Math.round((coveredCount / totalTopics) * 100) : 0;

  const visibleUnits =
    selectedUnit === 'all'
      ? syllabus.units
      : syllabus.units.filter((u) => u.id === selectedUnit);

  const jumpToUnit = (unitId: number) => {
    onSelectUnit(unitId);
    setTimeout(() => {
      document
        .getElementById(`unit-section-${unitId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Banner */}
      <AnimatedContent distance={16} duration={0.45}>
        <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100/80 px-3 py-1 text-xs font-semibold text-zinc-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{syllabus.courseCode} • Built from {syllabus.papersAnalyzed.length} Real SRM End-Sem Papers</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Exam close and nothing done yet?{' '}
                <span className="text-zinc-900">Start here.</span>
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Every {syllabus.courseName} topic is starred by how often it repeated across analyzed SRM papers.
                Cover the 4★ and 5★ topics first, drill the 8 &amp; 15 mark outlines, then test yourself on ENDGAME mocks.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium text-slate-600">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  20 MCQs + 5×8M + 1×15M = 75 Marks
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  {counts.mcqs} Verified PYQ MCQs
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  {counts.longQuestions} Worked Long Answers
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  {counts.endgamePapers} ENDGAME Mock Sets
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={() => onNavigate('priority')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-zinc-900/20 transition hover:bg-zinc-800"
              >
                <ListOrdered className="h-4 w-4" />
                <span>Study All Units by Priority</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rescue')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-zinc-100/70 px-5 py-2.5 text-sm font-bold text-zinc-800 transition hover:bg-zinc-200"
              >
                <Flame className="h-4 w-4" />
                <span>Last-Minute Rescue (4★–5★)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-zinc-400 hover:bg-white hover:text-zinc-800"
              >
                <FileSearch className="h-4 w-4" />
                <span>Search {counts.totalResourceFiles} Raw Files</span>
              </button>
            </div>
          </div>
        </section>
      </AnimatedContent>

      {/* 7-Card Kit Action Grid (from user's screenshots) */}
      <section aria-label="Study tools">
        <AnimatedContent
          stagger={0.05}
          distance={14}
          duration={0.38}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Featured Card 1: Starting from zero */}
          <button
            type="button"
            onClick={() => onNavigate('rescue')}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl bg-[#18181b] p-6 text-left text-white shadow-sm transition hover:bg-[#27272a]"
          >
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
                <Flame className="h-3.5 w-3.5" />
                Fast-Track Path
              </div>
              <h2 className="text-lg font-bold leading-snug">
                Starting from zero? Last-minute rescue
              </h2>
              <p className="text-xs leading-relaxed text-zinc-200">
                Only the 4★ and 5★ topics, plus the most repeated 8 and 15 mark questions with step-by-step answers. Calm, simple, exam-ready.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-white">
              Start here
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          {/* Card 2: Full Notes */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Read the full notes</h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Every unit explained clearly with C implementations, comparison tables, dry-run traces, and exam tips.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Open notes
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 3: ENDGAME Mock Papers */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('endgame')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <Trophy className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  ENDGAME mock end-sem papers
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  5 full papers in the real SRM pattern (20 MCQs, 5 × 8 and 1 × 15 either/or). Source paper or NEW next to every question + full keys.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Write a paper
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 4: Last-minute cheatsheet */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('cheatsheet')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ScrollText className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Last-minute cheatsheet</h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Starred topics, Big-O table, formulas, C snippets, and repeated PYQ lines for all 5 units on one page. Export as PDF.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Open cheatsheet
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 5: Mock test */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('mock')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Timer className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Mock test</h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  20 timed MCQs (40-minute OMR clock), unit-wise or full syllabus. Instant score and answer explanations.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Take a test
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 6: Flashcards */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <Layers className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Flashcards</h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Formulas, C syntax traps, tree bounds, and repeated PYQs. Click or press Space to flip.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Revise cards
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 7: Priority Order across all 5 units */}
          <SpotlightCard className="border border-zinc-300/90 p-0 sm:col-span-2 lg:col-span-2">
            <button
              type="button"
              onClick={() => onNavigate('priority')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between gap-4 p-6 text-left sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800">
                  <ListOrdered className="h-3.5 w-3.5" />
                  Global Study Order (#1 → #{totalTopics})
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  Study all 5 units priority-wise
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Don&apos;t want to go unit by unit? Follow every topic across all 5 units ranked from highest past-paper priority to lowest.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white transition group-hover:bg-zinc-800">
                Open Priority List
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </SpotlightCard>

          {/* Card 8: PYQs and answers */}
          <SpotlightCard className="border border-slate-200/80 p-0">
            <button
              type="button"
              onClick={() => onNavigate('pyqs')}
              className="group flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
            >
              <div className="space-y-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <ScrollText className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">PYQs and answers</h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Past-paper MCQs and 8 &amp; 15 mark questions with beginner-friendly full answers.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                Start practising
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </SpotlightCard>
        </AnimatedContent>
      </section>

      {/* Progress Tracker Card */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Your progress</h2>
            <p className="text-xs text-slate-500">
              {completedUnitsSet.size}/{syllabus.units.length} units done · {coveredCount}/{totalTopics} star topics covered
            </p>
          </div>
          <span className="text-2xl font-extrabold text-zinc-900">{percent}%</span>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-zinc-900 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {syllabus.units.map((u) => {
            const unitTopics = topics.filter((t) => t.unit === u.id);
            const doneInUnit = unitTopics.filter((t) => completedSet.has(t.id)).length;
            const unitDone = completedUnitsSet.has(u.id);
            return (
              <div key={u.id} className="py-4 first:pt-2 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleUnit(u.id)}
                      className={`inline-flex min-w-[92px] cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${unitDone
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-zinc-400 hover:text-zinc-800'
                        }`}
                    >
                      {unitDone && <Check className="h-3 w-3" />}
                      {unitDone ? 'Done' : 'Mark done'}
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToUnit(u.id)}
                      className="cursor-pointer text-left text-sm font-bold text-slate-800 hover:text-zinc-900"
                    >
                      {u.code} · {u.title}
                    </button>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {doneInUnit}/{unitTopics.length}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5 pl-2 sm:pl-4">
                  {unitTopics.map((topic) => {
                    const checked = completedSet.has(topic.id);
                    return (
                      <label
                        key={topic.id}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1 text-xs transition hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleTopic(topic.id)}
                            className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-zinc-900"
                          />
                          <StarRating stars={topic.stars} />
                          <span
                            className={`font-medium ${checked ? 'text-slate-400 line-through' : 'text-slate-700'
                              }`}
                          >
                            {topic.title}
                          </span>
                        </span>
                        <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-800 sm:inline-block">
                          {topic.paperCount}/{topic.totalPapers} papers
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CT Unit Filter */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Studying for a CT? Pick its units:
          </span>
          <button
            type="button"
            onClick={() => onSelectUnit('all')}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${selectedUnit === 'all'
                ? 'bg-zinc-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
              }`}
          >
            All units
          </button>
          {syllabus.units.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelectUnit(u.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${selectedUnit === u.id
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
                }`}
            >
              {u.code}
            </button>
          ))}
        </div>

        {/* Unit Most Important Topics Breakdown */}
        <div className="space-y-6">
          {visibleUnits.map((u) => {
            const unitTopics = topics
              .filter((t) => t.unit === u.id)
              .sort((a: TopicItem, b: TopicItem) => b.stars - a.stars || b.paperCount - a.paperCount);
            return (
              <div
                key={u.id}
                id={`unit-section-${u.id}`}
                className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-bold text-zinc-800">
                      {u.code}
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900">{u.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('notes', u.id)}
                      className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-zinc-400 hover:text-zinc-800"
                    >
                      Unit Notes
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('pyqs', u.id)}
                      className="cursor-pointer rounded-xl bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-900 hover:text-white"
                    >
                      Unit PYQs
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  <strong className="font-semibold text-slate-700">Syllabus:</strong> {u.syllabusText}
                </p>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-zinc-900" />
                    <span>Most important topics</span>
                  </div>

                  {unitTopics.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <StarRating stars={t.stars} />
                          <span className="text-sm font-bold text-slate-900">{t.title}</span>
                          <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                            {t.marksPattern}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{t.summary}</p>
                        <p className="text-[11px] font-medium text-slate-500">
                          Papers: {t.papers.join(', ')}
                        </p>
                      </div>
                      <span className="shrink-0 self-start rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-800 sm:self-center">
                        {t.paperCount}/{t.totalPapers} papers
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Floating Bottom-Right Jump-to-Top / Quick Unit Pill */}
      <div className="no-print fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-zinc-300 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
        <select
          aria-label="Jump to unit"
          value={selectedUnit}
          onChange={(e) => {
            const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
            if (val === 'all') {
              onSelectUnit('all');
            } else {
              jumpToUnit(val);
            }
          }}
          className="cursor-pointer rounded-full bg-transparent px-3 py-1 text-xs font-bold text-slate-700 outline-none"
        >
          <option value="all">All Units</option>
          {syllabus.units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-800"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
