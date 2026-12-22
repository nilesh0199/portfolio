import { useEffect, useState } from 'react';

interface TypedDomainProps {
  text: string;
}

/**
 * Looping typewriter animation for the domain prompt in the top header.
 * Types out smoothly, blinks for 4 seconds, erases cleanly, and repeats.
 */
export function TypedDomain({ text }: TypedDomainProps) {
  const [count, setCount] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? text.length
      : 0,
  );
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      setPaused(true);
      return;
    }

    let cancelled = false;
    let timer = 0;
    let i = 0;
    let phase: 'typing' | 'waiting' | 'deleting' | 'restart' = 'typing';

    setCount(0);
    setPaused(false);

    const tick = () => {
      if (cancelled) return;

      if (phase === 'typing') {
        i += 1;
        setCount(i);
        if (i >= text.length) {
          phase = 'waiting';
          setPaused(true);
          timer = window.setTimeout(tick, 4000);
          return;
        }
        const ch = text[i - 1];
        const delay = ch === '.' ? 150 : 62 + (i % 3) * 18;
        timer = window.setTimeout(tick, delay);
        return;
      }

      if (phase === 'waiting') {
        phase = 'deleting';
        setPaused(false);
        timer = window.setTimeout(tick, 40);
        return;
      }

      if (phase === 'deleting') {
        i -= 1;
        setCount(i);
        if (i <= 0) {
          phase = 'restart';
          timer = window.setTimeout(tick, 480);
          return;
        }
        timer = window.setTimeout(tick, 32);
        return;
      }

      phase = 'typing';
      timer = window.setTimeout(tick, 60);
    };

    timer = window.setTimeout(tick, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <a
      href="#"
      aria-label={text}
      className="pressable inline-flex items-center gap-1.5 font-medium text-zinc-950 transition-colors hover:text-black dark:font-normal dark:text-zinc-100 dark:hover:text-white"
    >
      <span className="text-emerald-700 dark:text-emerald-400">&gt;_</span>
      <span className="inline-flex min-w-[18ch] items-center">
        <span>{text.slice(0, count)}</span>
        <span
          aria-hidden="true"
          className={`ml-0.5 inline-block h-[13px] w-[7px] translate-y-[0.5px] bg-emerald-600 dark:bg-emerald-400 ${
            paused ? 'cursor-blink' : ''
          }`}
        />
      </span>
    </a>
  );
}
