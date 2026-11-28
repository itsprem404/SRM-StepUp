import { useEffect, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Timer, XCircle } from 'lucide-react';
import { api } from '../api';
import type { McqItem, ProgressState } from '../types';

interface MockTestViewProps {
  subjectId?: string;
  progress: ProgressState;
  onSaveAttempt: (attempt: { date: string; mode: string; score: number; total: number }) => void;
}

function formatTime(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockTestView({ subjectId = 'dsa', progress, onSaveAttempt }: MockTestViewProps) {
  const [unit, setUnit] = useState<number | 'all'>('all');
  const [questions, setQuestions] = useState<McqItem[]>([]);
  const [modeLabel, setModeLabel] = useState('Full Syllabus (20 MCQs)');
  const [secondsLeft, setSecondsLeft] = useState(2400);
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [activeIdx, setActiveIdx] = useState(0);

  const startTest = async (chosenUnit: number | 'all') => {
    const res = await api.getMockTest(chosenUnit, subjectId);
    setQuestions(res.questions);
    setModeLabel(res.mode);
    setSecondsLeft(res.durationSeconds);
    setSelected({});
    setActiveIdx(0);
    setSubmitted(false);
    setRunning(true);
  };

  useEffect(() => {
    if (!running || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, submitted]);

  const submitTest = () => {
    if (submitted || questions.length === 0) return;
    const score = questions.reduce(
      (acc, q) => acc + (selected[q.id] === q.answerIndex ? 1 : 0),
      0
    );
    setSubmitted(true);
    setRunning(false);
    onSaveAttempt({
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: modeLabel,
      score,
      total: questions.length,
    });
  };

  useEffect(() => {
    if (running && secondsLeft === 0 && !submitted) {
      submitTest();
    }
  }, [secondsLeft, running, submitted]);

  const currentQ = questions[activeIdx];
  const finalScore = questions.reduce(
    (acc, q) => acc + (selected[q.id] === q.answerIndex ? 1 : 0),
    0
  );

  return (
    <div className="space-y-6 pb-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
              <Timer className="h-4 w-4" />
              Timed Part-A OMR Simulator
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Mock MCQ Test
            </h1>
            <p className="text-xs text-slate-500">
              20 MCQs (4 per unit, 40-min clock) for full syllabus, or quick unit-wise drills.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select mock test scope"
              value={unit}
              onChange={(e) =>
                setUnit(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700"
            >
              <option value="all">Full Syllabus (20 MCQs · 40m)</option>
              {[1, 2, 3, 4, 5].map((u) => (
                <option key={u} value={u}>
                  Unit {u} Drill (15m)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => startTest(unit)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-zinc-800"
            >
              {questions.length > 0 ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  New Test
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start Test
                </>
              )}
            </button>
          </div>
        </div>

        {progress.mockHistory.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
            <span className="font-bold text-slate-500">Recent scores:</span>
            {progress.mockHistory.slice(-4).map((h, i) => (
              <span
                key={i}
                className="rounded-lg bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-800"
              >
                {h.mode}: {h.score}/{h.total} ({h.date})
              </span>
            ))}
          </div>
        )}
      </div>

      {questions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <Timer className="mx-auto h-10 w-10 text-zinc-800" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Ready when you are</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Pick Full Syllabus (exact 4 MCQs × 5 units = 20 MCQs) or a single unit above and click Start Test.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Active Question / Result Summary */}
          <div className="space-y-4 lg:col-span-2">
            {submitted && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Test Submitted · {modeLabel}
                  </div>
                  <div className="mt-1 text-3xl font-extrabold text-emerald-950">
                    {finalScore} / {questions.length}{' '}
                    <span className="text-base font-bold text-emerald-700">
                      ({Math.round((finalScore / questions.length) * 100)}%)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startTest(unit)}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Retake Shuffled Set
                </button>
              </div>
            )}

            {!submitted && currentQ && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-zinc-900">
                    Question {activeIdx + 1} of {questions.length} · Unit {currentQ.unit}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                    {currentQ.paper}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
                  {currentQ.question}
                </h2>
                <div className="mt-4 space-y-2">
                  {currentQ.options.map((opt, idx) => {
                    const active = selected[currentQ.id] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setSelected((p) => ({ ...p, [currentQ.id]: idx }))
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                          active
                            ? 'border-zinc-800 bg-zinc-100 text-zinc-950'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-zinc-400'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            active
                              ? 'bg-zinc-900 text-white'
                              : 'bg-white text-slate-600 ring-1 ring-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={activeIdx === 0}
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {activeIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={submitTest}
                      className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Submit &amp; Score
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Full Answer Key after submit */}
            {submitted && (
              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const picked = selected[q.id];
                  const correct = picked === q.answerIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500">
                          Q{idx + 1} · Unit {q.unit} · {q.paper}
                        </span>
                        {correct ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" /> Correct
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-600">
                            <XCircle className="h-4 w-4" />{' '}
                            {picked === undefined ? 'Skipped' : 'Incorrect'}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900">
                        {q.question}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-emerald-700">
                        Answer: {String.fromCharCode(65 + q.answerIndex)}.{' '}
                        {q.options[q.answerIndex]}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">{q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Palette & Clock */}
          <aside className="h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-500">OMR Clock</span>
              <span
                className={`font-mono text-xl font-extrabold ${
                  secondsLeft < 180 ? 'text-rose-600' : 'text-zinc-900'
                }`}
              >
                {formatTime(secondsLeft)}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, i) => {
                const isAnswered = selected[q.id] !== undefined;
                const isActive = i === activeIdx && !submitted;
                let pill = 'border-slate-200 bg-slate-50 text-slate-600';
                if (submitted) {
                  pill =
                    selected[q.id] === q.answerIndex
                      ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                      : 'border-rose-300 bg-rose-100 text-rose-800';
                } else if (isActive) {
                  pill = 'border-zinc-900 bg-zinc-900 text-white';
                } else if (isAnswered) {
                  pill = 'border-zinc-300 bg-zinc-100 text-zinc-800';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`h-9 cursor-pointer rounded-xl border text-xs font-bold transition ${pill}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            {!submitted && (
              <button
                type="button"
                onClick={submitTest}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Finish &amp; Check Answers ({Object.keys(selected).length}/{questions.length})
              </button>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
