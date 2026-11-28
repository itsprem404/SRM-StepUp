import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';
import type {
  CodeLabChallenge,
  LongQuestionItem,
  ProgressState,
  StudyView,
  TopicItem,
} from '../types';
import AnimatedContent from './ui/AnimatedContent';
import CodeBlock from './ui/CodeBlock';
import StarRating from './ui/StarRating';

interface RescueViewProps {
  subjectId?: string;
  topics: TopicItem[];
  progress: ProgressState;
  onToggleTopic: (topicId: string) => void;
  onNavigate: (view: StudyView, unit?: number, topicId?: string) => void;
  resolveChallenge: (id?: string) => CodeLabChallenge | undefined;
  onTryCodeLab: (challenge: CodeLabChallenge) => void;
}

export default function RescueView({
  subjectId = 'dsa',
  topics,
  progress,
  onToggleTopic,
  onNavigate,
  resolveChallenge,
  onTryCodeLab,
}: RescueViewProps) {
  const [longQs, setLongQs] = useState<LongQuestionItem[]>([]);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [unitFilter, setUnitFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    api.getPyqs(undefined, undefined, subjectId).then((res) => setLongQs(res.longQuestions)).catch(console.error);
  }, [subjectId]);

  const rescueTopics = topics
    .filter((t) => t.stars >= 4 && (unitFilter === 'all' || t.unit === unitFilter))
    .sort((a, b) => b.stars - a.stars || b.paperCount - a.paperCount);

  const completedSet = new Set(progress.completedTopics);
  const doneCount = rescueTopics.filter((t) => completedSet.has(t.id)).length;

  const toggleOpen = (id: string) =>
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-6 pb-14">
      <AnimatedContent distance={14}>
        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                Last-Minute Rescue Path (4★ &amp; 5★ Only)
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Starting from zero? Follow these {rescueTopics.length} high-repeat topics.
              </h1>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Everything below appeared in 7 to 9 out of 9 SRM end-sem papers. Every question opens into a plain-English intuition + full step-by-step answer + C code.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-center">
              <div className="text-2xl font-extrabold text-slate-900">
                {doneCount}/{rescueTopics.length}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Rescue Topics Done
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ['1. Read 4★–5★ Topics', 'Cover high-frequency concepts & C syntax first.'],
              ['2. Learn Full 8M / 15M Answers', 'Expand worked outlines + C code below.'],
              ['3. Run Cheatsheet + Mock', 'Lock formulas & test speed on 20 MCQs.'],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs"
              >
                <div className="font-bold text-slate-900">{title}</div>
                <div className="mt-1 leading-relaxed text-slate-600">{desc}</div>
              </div>
            ))}
          </div>
        </section>
      </AnimatedContent>

      {/* Unit Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 1, 2, 3, 4, 5] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnitFilter(u)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${unitFilter === u
                ? 'bg-zinc-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
                }`}
            >
              {u === 'all' ? 'All 5 Units' : `Unit ${u}`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('cheatsheet')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
        >
          <ShieldCheck className="h-4 w-4" />
          Open Night-Before Cheatsheet
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Rescue Topic Cards + Worked Long Answers */}
      <div className="space-y-4">
        {rescueTopics.map((topic) => {
          const checked = completedSet.has(topic.id);
          const relatedLongs = longQs.filter((q) => q.topicId === topic.id);

          return (
            <div
              key={topic.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800">
                      Unit {topic.unit}
                    </span>
                    <StarRating stars={topic.stars} />
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                      {topic.paperCount}/{topic.totalPapers} papers
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Marks: {topic.marksPattern}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{topic.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-600">{topic.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('notes', topic.unit, topic.id)}
                    className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-zinc-400 hover:text-zinc-800"
                  >
                    Read Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTopic(topic.id)}
                    className={`inline-flex min-w-[120px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${checked
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-zinc-100 hover:text-zinc-800'
                      }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {checked ? 'Covered' : 'Mark Covered'}
                  </button>
                </div>
              </div>

              {relatedLongs.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  {relatedLongs.map((lq) => {
                    const isOpen = !!openIds[lq.id];
                    return (
                      <div
                        key={lq.id}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/70"
                      >
                        <button
                          type="button"
                          onClick={() => toggleOpen(lq.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
                        >
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                              <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-white">
                                {lq.marks}M
                              </span>
                              <span className="text-zinc-800">{lq.paper}</span>
                            </div>
                            <div className="text-xs font-semibold text-slate-800 sm:text-sm">
                              {lq.question}
                            </div>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="space-y-3 border-t border-slate-200/70 bg-white px-4 py-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                            {lq.simpleIntuition && (
                              <div className="flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-100/60 p-3 text-zinc-950">
                                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-zinc-900" />
                                <div>
                                  <strong className="font-bold text-zinc-800">
                                    Understand It Simply:{' '}
                                  </strong>
                                  {lq.simpleIntuition}
                                </div>
                              </div>
                            )}

                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-900">
                              Full Exam Answer
                            </div>
                            <ul className="space-y-2 whitespace-pre-line">
                              {lq.outline.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ul>

                            {lq.code && (
                              <CodeBlock
                                title="C Code Ready to Write in Exam"
                                code={lq.code}
                                challenge={resolveChallenge(lq.id)}
                                onTryYourself={onTryCodeLab}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
