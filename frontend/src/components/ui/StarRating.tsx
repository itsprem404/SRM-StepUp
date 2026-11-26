import { Star } from 'lucide-react';

export default function StarRating({
  stars,
  max = 5,
  inverted = false,
}: {
  stars: number;
  max?: number;
  inverted?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${stars} out of ${max} stars`}
      title={`${stars}/${max} paper frequency priority`}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const filled = idx < stars;
        return (
          <Star
            key={idx}
            className={`h-3.5 w-3.5 ${
              filled
                ? inverted
                  ? 'fill-amber-300 text-amber-300'
                  : 'fill-zinc-900 text-zinc-900'
                : inverted
                  ? 'text-white/30'
                  : 'text-slate-300'
            }`}
          />
        );
      })}
    </span>
  );
}
