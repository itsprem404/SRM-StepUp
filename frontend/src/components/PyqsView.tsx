import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ScrollText,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import type {
  CodeLabChallenge,
  LongQuestionItem,
  McqItem,
  StudyView,
  TopicItem,
} from '../types';
import AnimatedContent from './ui/AnimatedContent';
import CodeBlock from './ui/CodeBlock';

interface PyqsViewProps {
  subjectId?: string;
  initialUnit?: number | 'all';
  initialTopicId?: string;
  topics: TopicItem[];
  onClearTopic: () => void;
  onNavigate: (view: StudyView, unit?: number, topicId?: string) => void;
  resolveChallenge: (id?: string) => CodeLabChallenge | undefined;
  onTryCodeLab: (challenge: CodeLabChallenge) => void;
}

export default function PyqsView({
  subjectId = 'dsa',
  initialUnit = 'all',
  initialTopicId,
  topics,
  onClearTopic,
  onNavigate,
  resolveChallenge,
  onTryCodeLab,
}: PyqsViewProps) {
  const [unit, setUnit] = useState<number | 'all'>(initialUnit);
  const [topicId, setTopicId] = useState<string | undefined>(initialTopicId);
  const [tab, setTab] = useState<'all' | 'mcq' | 'long'>('all');
  const [mcqs, setMcqs] = useState<McqItem[]>([]);
  const [longQs, setLongQs] = useState<LongQuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [openLongs, setOpenLongs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setUnit(initialUnit);
    setTopicId(initialTopicId);
  }, [initialUnit, initialTopicId]);

  useEffect(() => {
    api
      .getPyqs(unit === 'all' ? undefined : unit, topicId, subjectId)
      .then((res) => {
        setMcqs(res.mcqs);
        setLongQs(res.longQuestions);
      })
      .catch(console.error);
  }, [unit, topicId, subjectId]);

  const activeTopic = topicId ? topics.find((t) => t.id === topicId) : undefined;

  return (
    <div className="space-y-6 pb-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
              <ScrollText className="h-4 w-4" />
              Verified SRM End-Sem PYQ Bank
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              PYQs and Detailed Worked Answers
            </h1>
            <p className="text-xs text-slate-500">
              Every MCQ and 8M/15M question includes a beginner-friendly intuitive explanation, full trace steps, and C code.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'mcq', 'long'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition ${tab === t
                  ? 'bg-zinc-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-zinc-100 hover:text-zinc-800'
                  }`}
              >
                {t === 'all'
                  ? `All (${mcqs.length + longQs.length})`
                  : t === 'mcq'
                    ? `1M MCQs (${mcqs.length})`
                    : `8M & 15M (${longQs.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {(['all', 1, 2, 3, 4, 5] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setUnit(u);
                setTopicId(undefined);
                onClearTopic();
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${unit === u && !topicId
                ? 'bg-zinc-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
                }`}
            >
              {u === 'all' ? 'All Units' : `Unit ${u}`}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Filter Banner when jumped from Priority Order or Notes */}
      {activeTopic && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-300 bg-zinc-100/70 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-bold text-white">
              Topic Filter
            </span>
            <span className="font-bold text-slate-900">{activeTopic.title}</span>
            <span className="text-slate-600">
              ({mcqs.length} MCQs · {longQs.length} Long Questions)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('priority')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:border-zinc-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Priority Order
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notes', activeTopic.unit, activeTopic.id)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:border-zinc-400"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Topic Notes
            </button>
            <button
              type="button"
              onClick={() => {
                setTopicId(undefined);
                onClearTopic();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white px-3 py-1.5 font-bold text-zinc-800 ring-1 ring-zinc-300 hover:bg-zinc-900 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Show All Unit {activeTopic.unit} PYQs
            </button>
          </div>
        </div>
      )}

      {/* Long Questions (8M & 15M) */}
      {(tab === 'all' || tab === 'long') && longQs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
            Part B (8M) &amp; Part C (15M) Complete Worked Solutions
          </h2>
          <AnimatedContent distance={10} className="space-y-3">
            {longQs.map((lq) => {
              const open = !!openLongs[lq.id];
              return (
                <div
                  key={lq.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenLongs((p) => ({ ...p, [lq.id]: !p[lq.id] }))
                    }
                    className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left hover:bg-slate-50/70"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-white">
                          {lq.marks} Marks
                        </span>
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-zinc-800">
                          Unit {lq.unit}
                        </span>
                        <span className="text-slate-500">{lq.paper}</span>
                      </div>
                      <p className="text-sm font-bold leading-snug text-slate-900">
                        {lq.question}
                      </p>
                    </div>
                    {open ? (
                      <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {open && (
                    <div className="space-y-4 border-t border-slate-100 bg-zinc-100/25 px-5 py-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {lq.simpleIntuition && (
                        <div className="flex items-start gap-2 rounded-xl border border-zinc-300/80 bg-white p-3.5 text-zinc-950">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-zinc-900" />
                          <div>
                            <strong className="font-bold text-zinc-800">
                              Understand It Simply:{' '}
                            </strong>
                            {lq.simpleIntuition}
                          </div>
                        </div>
                      )}

                      <div>
                        <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-zinc-800">
                          Full Exam-Ready Solution
                        </div>
                        <ul className="space-y-2.5 whitespace-pre-line">
                          {lq.outline.map((line, i) => (
                            <li
                              key={i}
                              className="rounded-xl bg-white/80 p-3 ring-1 ring-slate-200/70"
                            >
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>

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
          </AnimatedContent>
        </section>
      )}

      {/* Part A MCQs */}
      {(tab === 'all' || tab === 'mcq') && mcqs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
            Part A (1-Mark MCQs)
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {mcqs.map((q) => {
              const picked = answers[q.id];
              const answered = picked !== undefined;
              return (
                <div
                  key={q.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                        Unit {q.unit}
                      </span>
                      <span className="text-zinc-900">{q.paper}</span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold leading-snug text-slate-900">
                      {q.question}
                    </p>
                    <div className="mt-3 space-y-1.5">
                      {q.options.map((opt, idx) => {
                        const isPicked = picked === idx;
                        const isCorrect = idx === q.answerIndex;
                        let style =
                          'border-slate-200 bg-slate-50/70 font-medium text-slate-700 hover:border-zinc-400';
                        if (answered) {
                          if (isCorrect) {
                            style =
                              'border-emerald-300 bg-emerald-50 font-medium text-emerald-900';
                          } else if (isPicked) {
                            style = 'border-rose-300 bg-rose-50 font-medium text-rose-900';
                          } else {
                            style = 'border-slate-100 bg-white font-medium text-slate-400';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                            }
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${style}`}
                          >
                            <span>
                              <strong className="mr-1.5">
                                {String.fromCharCode(65 + idx)}.
                              </strong>
                              {opt}
                            </span>
                            {answered && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {answered && isPicked && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {answered && (
                    <div className="mt-3 rounded-xl border border-zinc-200 bg-zinc-100/40 p-3.5 text-xs leading-relaxed text-slate-700">
                      <strong className="text-zinc-800">Step-by-Step Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
