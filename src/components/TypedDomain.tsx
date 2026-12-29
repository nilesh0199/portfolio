import { useEffect, useState } from 'react';

interface TypedDomainProps {
  text: string;
}

/**
 * One-shot typewriter animation for the domain prompt in the top header.
 * Types out once on load, then displays the full URL permanently.
 */
export function TypedDomain({ text }: TypedDomainProps) {
  const [count, setCount] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? text.length
      : 0,
  );
  const [done, setDone] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      setDone(true);
      return;
    }

    let cancelled = false;
    let timer = 0;
    let i = 0;

    setCount(0);
    setDone(false);

    const tick = () => {
      if (cancelled) return;
      i += 1;
      setCount(i);
      if (i >= text.length) {
        timer = window.setTimeout(() => {
          if (!cancelled) setDone(true);
        }, 650);
        return;
      }
      const ch = text[i - 1];
      const delay = ch === '.' ? 260 : 95 + (i % 3) * 28;
      timer = window.setTimeout(tick, delay);
    };

    timer = window.setTimeout(tick, 380);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <a
      href="/"
      aria-label={text}
      className="pressable inline-flex items-center gap-2 text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-950 transition-colors hover:text-black sm:text-[14px] dark:font-medium dark:text-zinc-50 dark:hover:text-white"
    >
      <span className="text-emerald-700 dark:text-emerald-400">&gt;_</span>
      <span className="inline-flex min-w-[18ch] items-center">
        <span>{text.slice(0, count)}</span>
        <span
          aria-hidden="true"
          className={`ml-0.5 inline-block h-[15px] w-[8px] translate-y-[0.5px] rounded-[1px] bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.4)] transition-opacity duration-300 dark:bg-emerald-400 dark:shadow-[0_0_10px_rgba(52,211,153,0.5)] ${
            done ? 'opacity-0' : 'opacity-100'
          }`}
        />
      </span>
    </a>
  );
}
