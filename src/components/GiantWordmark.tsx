import { useCallback, useEffect, useRef, useState } from 'react';

interface GiantWordmarkProps {
  text: string;
}

const GLYPHS = ';{}=/#*+[]<>01';

function buildScrambledFrame(text: string, lockedCount: number): string {
  return text
    .split('')
    .map((char, idx) => {
      if (idx < lockedCount) return char;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    })
    .join('');
}

export function GiantWordmark({ text }: GiantWordmarkProps) {
  const [display, setDisplay] = useState(text);
  const [scrambling, setScrambling] = useState(false);
  const [scrambleCount, setScrambleCount] = useState(0);
  const timerRef = useRef<number | null>(null);

  const triggerScramble = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    if (timerRef.current) window.clearInterval(timerRef.current);

    let iteration = 0;
    setScrambleCount((c) => c + 1);
    setScrambling(true);
    setDisplay(buildScrambledFrame(text, 0));

    timerRef.current = window.setInterval(() => {
      iteration += 0.2;
      if (iteration >= text.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setDisplay(text);
        setScrambling(false);
        return;
      }
      setDisplay(buildScrambledFrame(text, iteration));
    }, 38);
  }, [text]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      className={`ns-giant ${scrambling ? 'scrambling' : ''}`}
      data-scramble-count={scrambleCount}
      onClick={triggerScramble}
      aria-label={`${text} — activate to scramble wordmark`}
      title="Click or press Enter to scramble"
    >
      {display}
    </button>
  );
}
