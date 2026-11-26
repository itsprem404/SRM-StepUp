import { ArrowRight, BookOpen, CheckCircle2, Flame, ListOrdered, ScrollText } from 'lucide-react';
import type { ProgressState, StudyView, TopicItem } from '../types';
import AnimatedContent from './ui/AnimatedContent';
import StarRating from './ui/StarRating';

interface PriorityViewProps {
  topics: TopicItem[];
  progress: ProgressState;
  onToggleTopic: (topicId: string) => void;
  onNavigate: (view: StudyView, unit?: number, topicId?: string) => void;
}

function marksScore(marksPattern: string) {
  let s = 0;
  if (marksPattern.includes('15M')) s += 3;
  if (marksPattern.includes('8M')) s += 2;
  if (marksPattern.includes('1M')) s += 1;
  return s;
}

export default function PriorityView({
  topics,
  progress,
  onToggleTopic,
  onNavigate,
}: PriorityViewProps) {
  const completedSet = new Set(progress.completedTopics);

  // Global cross-unit ranking: Stars desc -> Paper count desc -> Marks weightage desc
  const ranked = [...topics].sort(
    (a, b) =>
      b.stars - a.stars ||
      b.paperCount - a.paperCount ||
      marksScore(b.marksPattern) - marksScore(a.marksPattern) ||
      a.unit - b.unit
  );

  const tiers = [
    {
      title: 'Tier 1 — Maximum Priority Across All 5 Units (5★)',
      subtitle: 'Start from #1 and go straight down. These topics appear in nearly every paper and carry 8M & 15M questions.',
      badge: 'bg-zinc-900 text-white',
      items: ranked.filter((t) => t.stars === 5),
    },
    {
      title: 'Tier 2 — High-Yield Core Topics (4★)',
      subtitle: 'Study these right after Tier 1 to lock in strong Part A + Part B coverage across all units.',
      badge: 'bg-zinc-200 text-zinc-800',
      items: ranked.filter((t) => t.stars === 4),
    },
    {
      title: 'Tier 3 — Safety-Net & Supporting Topics (3★)',
      subtitle: 'Quickly scan these once Tiers 1 & 2 are covered so no surprise Part B/C choice catches you off-guard.',
      badge: 'bg-slate-100 text-slate-700',
      items: ranked.filter((t) => t.stars <= 3),
    },
  ];

  const doneTotal = ranked.filter((t) => completedSet.has(t.id)).length;
  let globalRank = 0;

  return (
    <div className="space-y-6 pb-16">
      <AnimatedContent distance={14}>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                <ListOrdered className="h-3.5 w-3.5 text-zinc-900" />
                Cross-Unit Master Priority Plan
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Don&apos;t want to study unit by unit? Follow #1 → #{ranked.length} in order.
              </h1>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                All {ranked.length} topics across Units 1 to 5 ranked globally by past-paper appearance count, star rating, and 8M/15M mark weightage. Finish Tier 1 first before moving to Tier 2.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-center">
                <div className="text-2xl font-extrabold text-slate-900">
                  {doneTotal}/{ranked.length}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Global Priority Covered
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('rescue')}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                Quick 4★–5★ Rescue Answers
              </button>
            </div>
          </div>
        </section>
      </AnimatedContent>

      {tiers.map((tier) => (
        <section key={tier.title} className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {tier.title}
              </h2>
              <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${tier.badge}`}>
                {tier.items.length} topics
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{tier.subtitle}</p>
          </div>

          <div className="space-y-3">
            {tier.items.map((topic) => {
              globalRank += 1;
              const rank = globalRank;
              const checked = completedSet.has(topic.id);

              return (
                <div
                  key={topic.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 shadow-xs transition sm:flex-row sm:items-center ${checked ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                    }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${rank <= 5
                        ? 'bg-zinc-900 text-white'
                        : rank <= 12
                          ? 'bg-zinc-100 text-zinc-800'
                          : 'bg-slate-100 text-slate-700'
                        }`}
                    >
                      #{rank}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          Unit {topic.unit}
                        </span>
                        <StarRating stars={topic.stars} />
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800">
                          {topic.paperCount}/{topic.totalPapers} papers
                        </span>
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          {topic.marksPattern}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                        {topic.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {topic.summary}
                      </p>
                      <p className="text-[11px] font-medium text-slate-400">
                        Seen in: {topic.papers.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('notes', topic.unit, topic.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-zinc-400 hover:text-zinc-800"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('pyqs', topic.unit, topic.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-zinc-100 px-3 py-1.5 text-xs font-bold text-zinc-800 hover:bg-zinc-900 hover:text-white"
                      >
                        <ScrollText className="h-3.5 w-3.5" />
                        PYQs
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleTopic(topic.id)}
                      className={`inline-flex min-w-[110px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${checked
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {checked ? 'Done' : 'Mark Done'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
