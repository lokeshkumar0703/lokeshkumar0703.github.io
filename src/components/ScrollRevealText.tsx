import { useEffect, useMemo, useRef, useState } from 'react';

interface ScrollRevealTextProps {
  text: string;
}

export function ScrollRevealText({ text }: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progress, setProgress] = useState(0.5);
  const words = useMemo(() => text.split(' '), [text]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.94;
      const end = vh * 0.34;
      const ratio = (start - rect.top) / Math.max(1, start - end);
      setProgress(Math.min(1, Math.max(0.25, ratio)));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <p ref={containerRef} className="ns-big">
      {words.map((word, idx) => {
        const threshold = idx / Math.max(1, words.length);
        const lit = reducedMotion || progress >= threshold * 0.88;
        return (
          <span
            key={`${word}-${idx}`}
            className="w"
            style={{ opacity: lit ? 1 : 0.62 }}
          >
            {word}
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </p>
  );
}
