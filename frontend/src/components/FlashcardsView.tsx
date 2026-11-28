import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Layers, RotateCw } from 'lucide-react';
import { api } from '../api';
import type { FlashcardItem, ProgressState } from '../types';
import StarRating from './ui/StarRating';

interface FlashcardsViewProps {
  subjectId?: string;
  progress: ProgressState;
  onToggleMastered: (cardId: string) => void;
}

export default function FlashcardsView({
  subjectId = 'dsa',
  progress,
  onToggleMastered,
}: FlashcardsViewProps) {
  const [unit, setUnit] = useState<number | 'all'>('all');
  const [highOnly, setHighOnly] = useState(false);
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    api
      .getFlashcards(unit, highOnly, subjectId)
      .then((res) => {
        setCards(res);
        setIdx(0);
        setFlipped(false);
      })
      .catch(console.error);
  }, [unit, highOnly, subjectId]);

  const card = cards[idx];
  const masteredSet = new Set(progress.masteredFlashcards);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!cards.length) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIdx((i) => (i + 1) % cards.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIdx((i) => (i - 1 + cards.length) % cards.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards.length]);

  return (
    <div className="space-y-6 pb-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
              <Layers className="h-4 w-4" />
              Active Recall Deck
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              {subjectId.toUpperCase()} Flashcards
            </h1>
            <p className="text-xs text-slate-500">
              Tap card or press Space to flip • Arrow keys to navigate •{' '}
              {masteredSet.size} cards mastered
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={highOnly}
              onChange={(e) => setHighOnly(e.target.checked)}
              className="h-4 w-4 accent-zinc-900"
            />
            4★ &amp; 5★ Only
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {(['all', 1, 2, 3, 4, 5] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                unit === u
                  ? 'bg-zinc-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-zinc-400'
              }`}
            >
              {u === 'all' ? 'All Units' : `Unit ${u}`}
            </button>
          ))}
        </div>
      </div>

      {!card ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No flashcards match this filter.
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              Card {idx + 1} of {cards.length}
            </span>
            <span className="text-zinc-900">
              Unit {card.unit} • {card.tag}
            </span>
          </div>

          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setFlipped((f) => !f);
              }}
              className={`flashcard-inner cursor-pointer ${flipped ? 'is-flipped' : ''}`}
            >
              {/* Front */}
              <div className="flashcard-face flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-8 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-800">
                    Question / Prompt
                  </span>
                  <StarRating stars={card.stars} />
                </div>
                <p className="my-6 text-center text-lg font-bold leading-relaxed text-slate-900 sm:text-xl">
                  {card.front}
                </p>
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  Tap to reveal answer
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-face--back flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900 p-8 text-white shadow-md">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                    Exam Answer
                  </span>
                  <StarRating stars={card.stars} inverted />
                </div>
                <p className="my-6 text-center text-base font-semibold leading-relaxed sm:text-lg">
                  {card.back}
                </p>
                <div className="text-center text-xs text-zinc-300">
                  Tap to flip back
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setIdx((i) => (i - 1 + cards.length) % cards.length);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-zinc-400"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(card.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                masteredSet.has(card.id)
                  ? 'bg-emerald-600 text-white'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              <Check className="h-4 w-4" />
              {masteredSet.has(card.id) ? 'Mastered' : 'Mark Mastered'}
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setIdx((i) => (i + 1) % cards.length);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
