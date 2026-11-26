import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { useEffect, useRef } from 'react';

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  spotlightColor?: string;
  spotlightSize?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Adapted from UI UX MAX (react-bits SpotlightCard) tuned for light study cards.
 */
export default function SpotlightCard({
  children,
  spotlightColor = '#18181b',
  spotlightSize = 230,
  className = '',
  style,
  ...rest
}: SpotlightCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const light = lightRef.current;
    const edge = edgeRef.current;
    if (!root || !light || !edge) return;

    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return;

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const fill = `radial-gradient(circle ${spotlightSize}px at ${x}px ${y}px, color-mix(in srgb, ${spotlightColor} 12%, transparent), transparent 72%)`;
      const rim = `radial-gradient(circle ${spotlightSize * 0.65}px at ${x}px ${y}px, color-mix(in srgb, ${spotlightColor} 45%, transparent), transparent 72%)`;
      light.style.background = fill;
      edge.style.background = rim;
      light.style.opacity = '1';
      edge.style.opacity = '1';
    };

    const onLeave = () => {
      light.style.opacity = '0';
      edge.style.opacity = '0';
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [spotlightColor, spotlightSize]);

  return (
    <div
      ref={rootRef}
      className={`spotlight-card ${className}`}
      style={style}
      {...rest}
    >
      <span ref={lightRef} className="spotlight-card__light" aria-hidden="true" />
      {children}
      <span className="spotlight-card__border" aria-hidden="true" />
      <span ref={edgeRef} className="spotlight-card__edge" aria-hidden="true" />
    </div>
  );
}
