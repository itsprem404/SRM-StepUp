import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { api } from '../api';
import type {
  CodeLabChallenge,
  EndgameLongPrompt,
  EndgamePaper,
  ProgressState,
} from '../types';
import CodeBlock from './ui/CodeBlock';

interface EndgameViewProps {
  subjectId?: string;
  courseCode?: string;
  courseName?: string;
  progress: ProgressState;
  onSaveEndgameAttempt: (paperId: string, score: number, totalMcq: number) => void;
  resolveChallenge: (id?: string) => CodeLabChallenge | undefined;
  onTryCodeLab: (challenge: CodeLabChallenge) => void;
}

function formatClock(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function RichAnswerBlock({
  label,
  data,
  challenge,
  onTryCodeLab,
}: {
  label: string;
  data: EndgameLongPrompt;
  challenge?: CodeLabChallenge;
  onTryCodeLab?: (challenge: CodeLabChallenge) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs leading-relaxed text-emerald-950">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
        {label}
      </div>

      {data.simpleIntuition && (
        <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 text-slate-800 ring-1 ring-emerald-200/70">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-900" />
          <div>
            <strong className="font-bold text-zinc-800">Simple Intuition: </strong>
            {data.simpleIntuition}
          </div>
        </div>
      )}

      {data.answerSteps && data.answerSteps.length > 0 ? (
        <ul className="space-y-1.5 whitespace-pre-line">
          {data.answerSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      ) : (
        data.answerKey && <p>{data.answerKey}</p>
      )}

      {data.code && (
        <CodeBlock
          title="C Code Solution"
          code={data.code}
          challenge={challenge}
          onTryYourself={onTryCodeLab}
        />
      )}
    </div>
  );
}

export default function EndgameView({
  subjectId = 'dsa',
  courseCode = '21CSC201J',
  courseName = 'Data Structures and Algorithms',
  progress,
  onSaveEndgameAttempt,
  resolveChallenge,
  onTryCodeLab,
}: EndgameViewProps) {
  const [papers, setPapers] = useState<EndgamePaper[]>([]);
  const [activeId, setActiveId] = useState<string>('set-a');
  const [showAllKeys, setShowAllKeys] = useState(false);
  const [omrAnswers, setOmrAnswers] = useState<Record<number, number>>({});
  const [omrSubmitted, setOmrSubmitted] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10800);

  useEffect(() => {
    api.getEndgame(subjectId).then(setPapers).catch(console.error);
  }, [subjectId]);

  const paper = papers.find((p) => p.id === activeId) || papers[0];

  useEffect(() => {
    setOmrAnswers({});
    setOmrSubmitted(false);
    setTimerOn(false);
    setSecondsLeft(10800);
  }, [activeId]);

  useEffect(() => {
    if (!timerOn) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerOn]);

  if (!paper) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading ENDGAME mock papers...
      </div>
    );
  }

  const mcqScore = paper.partA.reduce(
    (acc, q) => acc + (omrAnswers[q.qNo] === q.answerIndex ? 1 : 0),
    0
  );
  const prevAttempt = progress.endgameAttempts?.[paper.id];

  const handleSubmitPartA = () => {
    setOmrSubmitted(true);
    setShowAllKeys(true);
    onSaveEndgameAttempt(paper.id, mcqScore, paper.partA.length);
  };

  return (
    <div className="space-y-6 pb-14">
      {/* Controls & Set Picker */}
      <div className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
              <Trophy className="h-4 w-4" />
              ENDGAME Series • SRM 75-Mark Pattern
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Full Mock End-Sem Papers (Sets A–E)
            </h1>
            <p className="text-xs text-slate-500">
              20 MCQs + 5 × 8M either/or + 1 × 15M either/or • Full intuition, trace steps, and C code in every answer key.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerOn((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition ${
                timerOn
                  ? 'border-zinc-900 bg-zinc-100 text-zinc-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-zinc-400'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              {timerOn ? formatClock(secondsLeft) : 'Start 3h Timer'}
            </button>
            <button
              type="button"
              onClick={() => setShowAllKeys((k) => !k)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-zinc-400 hover:text-zinc-800"
            >
              {showAllKeys ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showAllKeys ? 'Hide Answer Key' : 'Show Answer Key'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          {papers.map((p) => {
            const attempt = progress.endgameAttempts?.[p.id];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  p.id === paper.id
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
                }`}
              >
                {p.setName.replace('ENDGAME Mock Paper — ', '')}
                {attempt ? ` (${attempt.score}/${attempt.totalMcq})` : ''}
              </button>
            );
          })}
          {prevAttempt && (
            <span className="ml-auto text-xs font-semibold text-emerald-700">
              Saved Part A score: {prevAttempt.score}/{prevAttempt.totalMcq}
            </span>
          )}
        </div>
      </div>

      {/* Exam Paper Sheet */}
      <article className="print-only-clean space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-900">
            SRM {courseCode} • {paper.setName}
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            B.Tech DEGREE MOCK END-SEMESTER EXAMINATION
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            {courseCode} — {courseName.toUpperCase()} • {paper.subtitle}
          </p>
          <div className="mt-3 flex justify-between text-xs font-bold text-slate-700">
            <span>Time: 3 Hours (Part A: 40 min)</span>
            <span>Max. Marks: {paper.maxMarks}</span>
          </div>
        </header>

        {/* PART A */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
              PART - A (20 × 1 = 20 Marks) — Answer ALL Questions
            </h3>
            <div className="no-print flex items-center gap-2">
              {!omrSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitPartA}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Check Part-A Score ({Object.keys(omrAnswers).length}/20)
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                    Part A: {mcqScore}/20
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOmrAnswers({});
                      setOmrSubmitted(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {paper.partA.map((q) => {
              const picked = omrAnswers[q.qNo];
              return (
                <div
                  key={q.qNo}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-slate-500">
                      Q{q.qNo} · Unit {q.unit}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 ${
                        q.source === 'NEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-zinc-100 text-zinc-800'
                      }`}
                    >
                      {q.source}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed text-slate-900 sm:text-sm">
                    {q.question}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {q.options.map((opt, idx) => {
                      const isPicked = picked === idx;
                      const isCorrect = idx === q.answerIndex;
                      let cls =
                        'border-slate-200 bg-white font-medium text-slate-700 hover:border-zinc-400';
                      if (omrSubmitted || showAllKeys) {
                        if (isCorrect) {
                          cls =
                            'border-emerald-300 bg-emerald-50 font-medium text-emerald-900';
                        } else if (omrSubmitted && isPicked) {
                          cls = 'border-rose-300 bg-rose-50 font-medium text-rose-900';
                        }
                      } else if (isPicked) {
                        cls = 'border-zinc-800 bg-zinc-100 font-medium text-zinc-950';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={omrSubmitted}
                          onClick={() =>
                            setOmrAnswers((p) => ({ ...p, [q.qNo]: idx }))
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition ${cls}`}
                        >
                          <span>
                            <strong>({String.fromCharCode(65 + idx)})</strong> {opt}
                          </span>
                          {(omrSubmitted || showAllKeys) && isCorrect && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          )}
                          {omrSubmitted && isPicked && !isCorrect && (
                            <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {(omrSubmitted || showAllKeys) && (
                    <p className="mt-2.5 rounded-xl bg-white p-2.5 text-[11px] leading-relaxed text-slate-700 ring-1 ring-emerald-200">
                      <strong className="text-emerald-700">Why:</strong>{' '}
                      {q.answerExplanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* PART B */}
        <section className="space-y-4">
          <h3 className="border-b border-slate-200 pb-2 text-sm font-extrabold uppercase tracking-wider text-slate-900">
            PART - B (5 × 8 = 40 Marks) — Answer ALL Questions (Either (a) OR (b))
          </h3>

          <div className="space-y-4">
            {paper.partB.map((item) => (
              <div
                key={item.qNo}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Question {item.qNo} • Unit {item.unit}</span>
                  <span>{item.marks} Marks</span>
                </div>

                {/* Option (a) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{item.qNo}.a)</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.a.source === 'NEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-zinc-100 text-zinc-800'
                      }`}
                    >
                      {item.a.source}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-800 sm:text-sm">
                    {item.a.prompt}
                  </p>
                  {showAllKeys && (
                    <RichAnswerBlock
                      label="Answer Key (a)"
                      data={item.a}
                      challenge={resolveChallenge(`${paper.id}-${item.qNo}a`)}
                      onTryCodeLab={onTryCodeLab}
                    />
                  )}
                </div>

                <div className="my-4 text-center text-[11px] font-extrabold tracking-widest text-slate-400">
                  (OR)
                </div>

                {/* Option (b) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{item.qNo}.b)</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.b.source === 'NEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-zinc-100 text-zinc-800'
                      }`}
                    >
                      {item.b.source}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-800 sm:text-sm">
                    {item.b.prompt}
                  </p>
                  {showAllKeys && (
                    <RichAnswerBlock
                      label="Answer Key (b)"
                      data={item.b}
                      challenge={resolveChallenge(`${paper.id}-${item.qNo}b`)}
                      onTryCodeLab={onTryCodeLab}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PART C */}
        <section className="space-y-4">
          <h3 className="border-b border-slate-200 pb-2 text-sm font-extrabold uppercase tracking-wider text-slate-900">
            PART - C (1 × 15 = 15 Marks) — Answer ANY ONE Question
          </h3>

          <div className="space-y-4">
            {[
              { label: '26.', qKey: '26', data: paper.partC.q26 },
              { label: '27.', qKey: '27', data: paper.partC.q27 },
            ].map(({ label, qKey, data }) => (
              <div
                key={label}
                className="space-y-2.5 rounded-2xl border border-slate-200 p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        data.source === 'NEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-zinc-100 text-zinc-800'
                      }`}
                    >
                      {data.source}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">15 Marks</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-800 sm:text-sm">
                  {data.prompt}
                </p>
                {showAllKeys && (
                  <RichAnswerBlock
                    label={`Full 15-Mark Answer Key (${label})`}
                    data={data}
                    challenge={resolveChallenge(`${paper.id}-${qKey}`)}
                    onTryCodeLab={onTryCodeLab}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
