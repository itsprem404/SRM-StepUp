import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface AnimatedContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  duration?: number;
  delay?: number;
  stagger?: number;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Subtle opacity-only settle wrapper (zero layout shift or position jump).
 */
export default function AnimatedContent({
  children,
  duration = 0.18,
  delay = 0,
  className = '',
  style,
  ...rest
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.9 },
        {
          opacity: 1,
          duration,
          delay,
          ease: 'power2.out',
          clearProps: 'opacity',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [duration, delay]);

  return (
    <div ref={ref} className={className} style={style} {...rest}>
      {children}
    </div>
  );
}
