import {
  ArrowLeft,
  BookOpen,
  FileSearch,
  Flame,
  GraduationCap,
  Layers,
  ListOrdered,
  ScrollText,
  Timer,
  Trophy,
} from 'lucide-react';
import type { StudyView } from '../types';

interface HeaderProps {
  activeView: StudyView;
  onNavigate: (view: StudyView) => void;
  totalFiles: number;
  courseCode?: string;
  courseShortName?: string;
}

const NAV_ITEMS: { id: StudyView; label: string; icon: typeof BookOpen }[] = [
  { id: 'hub', label: 'Kit Hub', icon: GraduationCap },
  { id: 'priority', label: 'Priority', icon: ListOrdered },
  { id: 'rescue', label: 'Rescue', icon: Flame },
  { id: 'notes', label: 'Notes', icon: BookOpen },
  { id: 'pyqs', label: 'PYQs', icon: ScrollText },
  { id: 'mock', label: 'MCQ Test', icon: Timer },
  { id: 'flashcards', label: 'Cards', icon: Layers },
  { id: 'cheatsheet', label: 'Cheatsheet', icon: ScrollText },
  { id: 'endgame', label: 'ENDGAME', icon: Trophy },
  { id: 'resources', label: 'Vault', icon: FileSearch },
];

export default function Header({
  activeView,
  onNavigate,
  totalFiles,
  courseCode = '21CSC201J',
  courseShortName = 'DSA',
}: HeaderProps) {
  const isDirectory = activeView === 'subjects';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 sm:px-6 lg:h-[60px] lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:py-0">
        {isDirectory ? (
          <>
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="whitespace-nowrap text-sm font-bold tracking-tight text-zinc-950">
                SRM Prep Kits
              </span>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700">
                Semester Directory
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hub')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-zinc-800 lg:self-auto"
            >
              Open DSA Kit ({totalFiles} files)
            </button>
          </>
        ) : (
          <>
            {/* Fixed-layout left bar (never changes width/height across any DSA view) */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                title="All Subjects"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-bold text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950"
              >
                <ArrowLeft className="h-3 w-3" />
                Subjects
              </button>
              <button
                type="button"
                onClick={() => onNavigate('hub')}
                className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-left"
              >
                <span className="text-sm font-bold tracking-tight text-zinc-900">
                  {courseCode} · {courseShortName}
                </span>
              </button>
            </div>

            <nav
              aria-label="Study sections"
              className="flex flex-wrap items-center gap-1 lg:flex-nowrap"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
