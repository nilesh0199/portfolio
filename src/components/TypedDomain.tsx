import { useEffect, useState } from 'react';

interface TypedDomainProps {
  text: string;
}

/**
 * Smooth typewriter animation for the domain prompt in the top header.
 * Keeps the cursor solid while typing, then switches to a steady blink.
 */
export function TypedDomain({ text }: TypedDomainProps) {
  const [count, setCount] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? text.length
      : 0,
  );
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      return;
    }

    let cancelled = false;
    let i = 0;
    let timer = 0;
    setCount(0);

    const step = () => {
      if (cancelled) return;
      i += 1;
      setCount(i);
      if (i < text.length) {
        // Slightly varied cadence for an authentic terminal typing feel
        const ch = text[i - 1];
        const delay = ch === '.' ? 160 : 58 + (i % 3) * 18;
        timer = window.setTimeout(step, delay);
      }
    };

    timer = window.setTimeout(step, 260);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text, runKey]);

  const done = count >= text.length;

  return (
    <a
      href="#"
      onClick={(e) => {
        if (window.scrollY < 40) {
          e.preventDefault();
          setRunKey((k) => k + 1);
        }
      }}
      aria-label={text}
      className="pressable inline-flex items-center gap-1.5 text-zinc-900 transition-colors hover:text-black dark:text-zinc-200 dark:hover:text-white"
    >
      <span className="text-emerald-600 dark:text-emerald-500">&gt;_</span>
      <span className="inline-flex min-w-[18ch] items-center">
        <span>{text.slice(0, count)}</span>
        <span
          aria-hidden="true"
          className={`ml-0.5 inline-block h-[13px] w-[7px] translate-y-[0.5px] bg-emerald-600/85 dark:bg-emerald-500/85 ${
            done ? 'cursor-blink' : ''
          }`}
        />
      </span>
    </a>
  );
}
