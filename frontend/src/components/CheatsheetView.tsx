import { useEffect, useState } from 'react';
import { Printer, ScrollText } from 'lucide-react';
import { api } from '../api';
import type { CheatsheetData, CodeLabChallenge } from '../types';
import CodeBlock from './ui/CodeBlock';

interface CheatsheetViewProps {
  subjectId?: string;
  resolveChallenge: (id?: string) => CodeLabChallenge | undefined;
  onTryCodeLab: (challenge: CodeLabChallenge) => void;
}

export default function CheatsheetView({
  subjectId = 'dsa',
  resolveChallenge,
  onTryCodeLab,
}: CheatsheetViewProps) {
  const [sheet, setSheet] = useState<CheatsheetData | null>(null);

  useEffect(() => {
    api.getCheatsheet(subjectId).then(setSheet).catch(console.error);
  }, [subjectId]);

  if (!sheet) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading last-minute cheatsheet...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-14">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <ScrollText className="h-4 w-4" />
            All 5 Units on One Printable Page
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{sheet.title}</h1>
          <p className="text-xs text-slate-500">{sheet.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-zinc-800"
        >
          <Printer className="h-4 w-4" />
          Download / Print PDF
        </button>
      </div>

      {/* Printable One-Page Sheet */}
      <div className="print-only-clean space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-xl font-extrabold text-slate-900">{sheet.title}</h2>
          <p className="text-xs text-slate-500">{sheet.subtitle}</p>
        </div>

        {/* 1. Starred Unit Priorities */}
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
            1. Starred High-Repeat Topics (Start Here)
          </h3>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {sheet.priorityPath.map((u) => (
              <div
                key={u.unit}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
              >
                <div className="font-extrabold text-slate-900">Unit {u.unit}</div>
                <ul className="mt-1.5 space-y-1 text-slate-600">
                  {u.topics.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Complexity Master Table */}
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
            2. Time &amp; Space Complexity Master Table
          </h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 font-bold">Structure / Algorithm</th>
                  <th className="border-b border-slate-200 px-3 py-2 font-bold">Time</th>
                  <th className="border-b border-slate-200 px-3 py-2 font-bold">Space</th>
                  <th className="border-b border-slate-200 px-3 py-2 font-bold">Exam Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sheet.complexityTable.map((row) => (
                  <tr key={row.ds}>
                    <td className="px-3 py-2 font-bold text-slate-900">{row.ds}</td>
                    <td className="px-3 py-2 font-mono text-zinc-800">{row.time}</td>
                    <td className="px-3 py-2 font-mono text-slate-600">{row.space}</td>
                    <td className="px-3 py-2 text-slate-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Key Formulas & Code Skeletons */}
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
              3. Must-Know Formulas
            </h3>
            <ul className="mt-2 space-y-1.5 font-mono text-xs text-slate-700">
              {sheet.formulas.map((f, i) => (
                <li key={i}>• {f}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
              4. Top Repeated MCQ Lines
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {sheet.mustKnowMcqLines.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* 5. C Skeletons */}
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
            5. High-Yield Code Snippets
          </h3>
          <div className="mt-2 grid gap-3 md:grid-cols-3">
            {sheet.codeSnippets.map((snip, idx) => (
              <CodeBlock
                key={snip.title}
                compact
                title={snip.title}
                code={snip.code}
                challenge={resolveChallenge(`cheat-${idx}`)}
                onTryYourself={onTryCodeLab}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
