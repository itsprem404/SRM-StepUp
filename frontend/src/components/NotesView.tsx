import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  ScrollText,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { StudyView, TopicItem, UnitNote } from '../types';
import AnimatedContent from './ui/AnimatedContent';

interface NotesViewProps {
  initialUnit?: number;
  focusTopicId?: string;
  topics: TopicItem[];
  onClearTopicFocus: () => void;
  onNavigate: (view: StudyView, unit?: number, topicId?: string) => void;
}

export default function NotesView({
  initialUnit = 1,
  focusTopicId,
  topics,
  onClearTopicFocus,
  onNavigate,
}: NotesViewProps) {
  const [notes, setNotes] = useState<UnitNote[]>([]);
  const [activeUnit, setActiveUnit] = useState<number>(initialUnit);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setActiveUnit(initialUnit);
  }, [initialUnit]);

  useEffect(() => {
    api.getNotes().then(setNotes).catch(console.error);
  }, []);

  const current = notes.find((n) => n.unit === activeUnit);
  const activeTopic = focusTopicId
    ? topics.find((t) => t.id === focusTopicId && t.unit === activeUnit)
    : undefined;

  const displayedSections =
    current && activeTopic
      ? current.sections.filter((s) => s.topicId === activeTopic.id)
      : current?.sections || [];

  const scrollToSection = (secId: string) => {
    document
      .getElementById(`note-sec-${secId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Unit Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setActiveUnit(u);
                onClearTopicFocus();
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${activeUnit === u
                ? 'bg-zinc-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-zinc-100 hover:text-zinc-800'
                }`}
            >
              Unit {u}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            onNavigate('pyqs', activeUnit, activeTopic ? activeTopic.id : undefined)
          }
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-100 px-3.5 py-2 text-xs font-bold text-zinc-800 hover:bg-zinc-900 hover:text-white"
        >
          <ScrollText className="h-3.5 w-3.5" />
          {activeTopic ? `Practice Topic PYQs` : `Practice Unit ${activeUnit} PYQs`}
        </button>
      </div>

      {/* Topic-Exact Filter Banner when jumped from Priority Order */}
      {activeTopic && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-300 bg-zinc-100/70 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-bold text-white">
              Focused Topic
            </span>
            <span className="font-bold text-slate-900">{activeTopic.title}</span>
            <span className="text-slate-600">
              ({displayedSections.length} detailed note section
              {displayedSections.length === 1 ? '' : 's'})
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
              onClick={onClearTopicFocus}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white px-3 py-1.5 font-bold text-zinc-800 ring-1 ring-zinc-300 hover:bg-zinc-900 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Show All Unit {activeUnit} Topics
            </button>
          </div>
        </div>
      )}

      {!current ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading Unit {activeUnit} complete notes...
        </div>
      ) : (
        <AnimatedContent
          key={`${current.unit}-${activeTopic?.id ?? 'all'}`}
          distance={12}
          duration={0.35}
          className="space-y-6"
        >
          {/* Unit Hero Card with Clickable All-Topics Pill Map */}
          {!activeTopic && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                  <BookOpen className="h-3.5 w-3.5" />
                  UNIT {current.unit} • COMPLETE NOTES ({current.sections.length} TOPICS)
                </span>
                {current.paperFrequencyNote && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
                    {current.paperFrequencyNote}
                  </span>
                )}
              </div>

              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {current.title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                {current.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {current.sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="cursor-pointer rounded-full border border-zinc-300/80 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-zinc-800 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-white"
                  >
                    {sec.heading}
                  </button>
                ))}
              </div>
            </div>
          )}

          {displayedSections.map((sec, idx) => (
            <article
              key={sec.id}
              id={`note-sec-${sec.id}`}
              className="scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-lg bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800">
                  Topic {idx + 1} of {displayedSections.length}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                {sec.heading}
              </h2>

              {sec.simpleIntuition && (
                <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-100/60 p-4 text-xs leading-relaxed text-zinc-950 sm:text-sm">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-zinc-900" />
                  <div>
                    <strong className="font-bold text-zinc-800">In Simple Words: </strong>
                    {sec.simpleIntuition}
                  </div>
                </div>
              )}

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {sec.summary}
              </p>

              {sec.keyPoints && sec.keyPoints.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700">
                  {sec.keyPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-slate-700">
                      <tr>
                        {sec.table.headers.map((h) => (
                          <th key={h} className="border-b border-slate-200 px-4 py-2.5 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/70">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 ${cIdx === 0 ? 'font-semibold text-slate-900' : 'text-slate-600'
                                }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.code && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100">
                  <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                    <span className="font-mono font-semibold text-slate-300">
                      {sec.codeTitle || 'C Implementation'}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyCode(sec.id, sec.code!)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      {copiedId === sec.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy C
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                    <code>{sec.code}</code>
                  </pre>
                </div>
              )}

              {sec.examTip && (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <strong className="font-bold">Exam Tip: </strong>
                    {sec.examTip}
                  </div>
                </div>
              )}
            </article>
          ))}
        </AnimatedContent>
      )}
    </div>
  );
}
