import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FALLBACK_RECENT_REPOS, LANG_COLORS, PROFILE } from '../data/portfolio';

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RepoSummary {
  name: string;
  description: string;
  language: string;
  updatedAt: string;
  url: string;
}

interface TooltipState {
  day: ContributionDay;
  leftPx: number;
  topPx: number;
}

const LEVEL_FILLS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'var(--heat-0)',
  1: 'var(--heat-1)',
  2: 'var(--heat-2)',
  3: 'var(--heat-3)',
  4: 'var(--heat-4)',
};

const LEVEL_STROKES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'var(--heat-stroke-0)',
  1: 'var(--heat-stroke-active)',
  2: 'var(--heat-stroke-active)',
  3: 'var(--heat-stroke-active)',
  4: 'var(--heat-stroke-active)',
};

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function computeLongestStreak(days: ContributionDay[]): number {
  let max = 0;
  let current = 0;
  for (const day of days) {
    if (day.count > 0) {
      current += 1;
      if (current > max) max = current;
    } else {
      current = 0;
    }
  }
  return max;
}

/**
 * Generates an empty 52-week calendar grid solely as an offline placeholder
 * when the live contributions endpoint is unreachable.
 */
function buildEmptyYear(): ContributionDay[] {
  const days: ContributionDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 364; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    days.push({ date: iso, count: 0, level: 0 });
  }
  return days;
}

interface ContributionGraphProps {
  onLiveStats?: (stats: { total: number; streak: number; isLive: boolean; repos: RepoSummary[] }) => void;
}

export function ContributionGraph({ onLiveStats }: ContributionGraphProps) {
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [total, setTotal] = useState<number>(PROFILE.fallbackContributions.total);
  const [streak, setStreak] = useState<number>(PROFILE.fallbackContributions.longestStreak);
  const [status, setStatus] = useState<'loading' | 'live' | 'offline'>('loading');
  const [repos, setRepos] = useState<RepoSummary[]>(FALLBACK_RECENT_REPOS);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Map known repos without a GitHub "About" description to their verified project taglines
  const REPO_TAGLINES: Record<string, string> = useMemo(
    () => ({
      'winter-hacks': 'Constraint-aware, organizer-blind Secret Santa platform',
      clearhale: "Your family's guide to India's winter smog",
      'clearhale-vaayu-scaler-x-wisprflow': 'Voice-first clean air intelligence for Bharat',
      'internship-task': 'Daybook Mail — AI inbox triage desk',
      'metromarg-graphhacks-2026': 'Graph-powered Delhi Metro closure agent',
      minecraftbot: 'CraftBot 24/7 — dual-bot AFK manager & dashboard',
      ayojan_ace_promptwars_virtual_challenge5: 'Culture-aware AI event orchestration',
      nileshthipe_promptwars: 'Perspectra — multi-perspective AI reasoning tool',
      'offerclara-wisprflow-hackathon': 'Privacy-first job offer red-flag checker',
      labellens: 'Legal Metrology compliance platform (SIH26034)',
      'civicspark-promptwars': 'AI-powered election assistant',
      'kairox-ai-agent-genai-academy-track-1-project': 'Career roadmap agent (Google ADK & Gemini)',
      'flowpilot-ai': 'Chat-based student productivity assistant',
      'nagardrishti-ai': 'Smart city analytics platform for Indian cities',
    }),
    [],
  );

  useEffect(() => {
    let cancelled = false;

    async function fetchContributions() {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${PROFILE.username}?y=last`,
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as {
          total?: Record<string, number>;
          contributions?: ContributionDay[];
        };
        if (!json.contributions || json.contributions.length === 0) {
          throw new Error('Empty contributions payload');
        }
        if (cancelled) return;
        const normalized = json.contributions.map((c) => ({
          date: c.date,
          count: Number(c.count) || 0,
          level: Math.min(4, Math.max(0, Number(c.level) || 0)) as 0 | 1 | 2 | 3 | 4,
        }));
        const sumTotal =
          json.total?.lastYear ??
          normalized.reduce((acc, item) => acc + item.count, 0);
        const longest = computeLongestStreak(normalized);
        setDays(normalized);
        setTotal(sumTotal);
        setStreak(longest);
        setStatus('live');
      } catch {
        if (cancelled) return;
        setDays(buildEmptyYear());
        setTotal(PROFILE.fallbackContributions.total);
        setStreak(PROFILE.fallbackContributions.longestStreak);
        setStatus('offline');
      }
    }

    async function fetchRepos() {
      try {
        const res = await fetch(
          `https://api.github.com/users/${PROFILE.username}/repos?sort=pushed&per_page=10&type=owner`,
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as Array<{
          name: string;
          description: string | null;
          language: string | null;
          pushed_at: string;
          html_url: string;
          fork: boolean;
        }>;
        if (cancelled) return;
        const clean = data
          .filter((r) => !r.fork && r.name.toLowerCase() !== PROFILE.username.toLowerCase())
          .slice(0, 5)
          .map((r) => ({
            name: r.name,
            description:
              r.description ||
              REPO_TAGLINES[r.name.toLowerCase()] ||
              'Public repository on GitHub',
            language: r.language || 'Code',
            updatedAt: formatShortDate(r.pushed_at),
            url: r.html_url,
          }));
        if (clean.length > 0) setRepos(clean);
      } catch {
        // Keep verified fallback repo list
      }
    }

    fetchContributions();
    fetchRepos();

    return () => {
      cancelled = true;
    };
  }, [REPO_TAGLINES]);

  useEffect(() => {
    if (status === 'loading') return;
    onLiveStats?.({
      total,
      streak,
      isLive: status === 'live',
      repos,
    });
  }, [total, streak, status, repos, onLiveStats]);

  // Organize days into Sunday-aligned columns like GitHub & alexcarpenter.me
  const { columns, monthTicks, viewWidth, viewHeight } = useMemo(() => {
    const pitch = 13;
    if (days.length === 0) {
      return { columns: [] as Array<Array<ContributionDay | null>>, monthTicks: [] as Array<{ col: number; label: string }>, viewWidth: 53 * pitch - 3, viewHeight: 7 * pitch - 3 };
    }

    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const leadingBlanks = firstDate.getUTCDay(); // 0=Sun..6=Sat
    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...days,
    ];

    const cols: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }

    const rawTicks: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    cols.forEach((col, colIdx) => {
      const firstReal = col.find((c): c is ContributionDay => c !== null);
      if (!firstReal) return;
      const dt = new Date(`${firstReal.date}T00:00:00Z`);
      const m = dt.getUTCMonth();
      if (m !== lastMonth) {
        rawTicks.push({
          col: colIdx,
          label: dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
        });
        lastMonth = m;
      }
    });

    // Drop a narrow partial first month label (e.g. late Dec) so Jan always shows cleanly
    const ticks: Array<{ col: number; label: string }> = [];
    if (rawTicks.length > 1 && rawTicks[1].col - rawTicks[0].col < 3) {
      rawTicks.shift();
    }
    for (const tick of rawTicks) {
      if (ticks.length === 0 || tick.col - ticks[ticks.length - 1].col >= 3) {
        ticks.push(tick);
      }
    }

    return {
      columns: cols,
      monthTicks: ticks,
      viewWidth: cols.length * pitch - 3,
      viewHeight: 7 * pitch - 3,
    };
  }, [days]);

  // Start scrolled to the latest dates (rightmost columns) on narrow/mobile screens
  useEffect(() => {
    if (status === 'loading') return;
    const el = scrollRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(() => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = el.scrollWidth;
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [status, columns.length]);

  const handleCellEnter = (
    day: ContributionDay,
    e: React.MouseEvent<SVGRectElement> | React.FocusEvent<SVGRectElement>,
  ) => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const rRect = e.currentTarget.getBoundingClientRect();
    const rawLeft = rRect.left - cRect.left + rRect.width / 2;
    const halfTip = Math.min(112, cRect.width / 2 - 4);
    const leftPx = Math.min(Math.max(rawLeft, halfTip + 4), Math.max(halfTip + 4, cRect.width - halfTip - 4));
    const topPx = rRect.top - cRect.top - 34;
    setTooltip({ day, leftPx, topPx });
  };

  return (
    <div className="space-y-6">
      <figure className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <figcaption className="text-xs text-zinc-600 tabular-nums md:text-[13.5px] dark:text-zinc-300">
            <span className="font-semibold text-zinc-950 dark:text-zinc-50">{total.toLocaleString()}</span> contributions in the last year
            <span className="mx-2 text-zinc-400 dark:text-zinc-600">·</span>
            <span className="text-zinc-600 dark:text-zinc-400">{streak}d longest streak</span>
          </figcaption>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 md:text-[12.5px] dark:font-normal dark:text-zinc-400">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status === 'live'
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]'
                  : status === 'loading'
                    ? 'bg-zinc-500 animate-pulse dark:bg-zinc-400'
                    : 'bg-amber-500'
              }`}
            />
            {status === 'live' ? 'live' : status === 'loading' ? 'syncing' : 'snapshot'}
          </span>
        </div>

        {/* Scrollable on very narrow screens to preserve crisp square cells */}
        <div
          ref={containerRef}
          className="relative -mx-1 px-1 pt-1"
          onMouseLeave={() => setTooltip(null)}
        >
          {/* Floating hover tooltip on sm+ — clamped in px inside containerRef so it never clips */}
          {tooltip && (
            <div
              role="tooltip"
              style={{
                left: `${tooltip.leftPx}px`,
                top: `${tooltip.topPx}px`,
              }}
              className="pointer-events-none absolute z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-[#d6d2c8] bg-[#f8f7f2] px-2.5 py-1 text-[11px] text-zinc-900 shadow-lg tabular-nums sm:block md:text-[12px] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-xl"
            >
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">{tooltip.day.count}</span>{' '}
              {tooltip.day.count === 1 ? 'contribution' : 'contributions'}{' '}
              <span className="text-zinc-600 dark:text-zinc-300">on {formatLongDate(tooltip.day.date)}</span>
            </div>
          )}

          <div ref={scrollRef} data-swipe-ignore className="overflow-x-auto no-scrollbar">
            {status === 'loading' ? (
              <div className="h-[88px] w-full animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-900/70" />
            ) : (
              <div className="w-full min-w-[560px] sm:min-w-0">
                {/* Month labels stay aligned above their columns on both desktop and mobile */}
                <div className="mb-1.5 relative h-3.5 text-[10px] font-medium text-zinc-600 md:h-4 md:text-[11px] dark:font-normal dark:text-zinc-400">
                  {monthTicks.map((tick) => (
                    <span
                      key={`${tick.label}-${tick.col}`}
                      style={{ left: `${(tick.col / Math.max(1, columns.length)) * 100}%` }}
                      className="absolute top-0 select-none"
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>

                <svg
                  viewBox={`0 0 ${viewWidth} ${viewHeight}`}
                  role="img"
                  aria-label={`${total.toLocaleString()} GitHub contributions in the last year`}
                  className="block h-auto w-full"
                >
                  {columns.map((col, colIdx) =>
                    col.map((cell, rowIdx) => {
                      if (!cell) return null;
                      const x = colIdx * 13;
                      const y = rowIdx * 13;
                      const isActive = tooltip?.day.date === cell.date;
                      return (
                        <rect
                          key={cell.date}
                          x={x}
                          y={y}
                          width={10}
                          height={10}
                          rx={2}
                          fill={LEVEL_FILLS[cell.level]}
                          stroke={isActive ? '#10b981' : LEVEL_STROKES[cell.level]}
                          strokeWidth={isActive ? 1.1 : 0.6}
                          tabIndex={0}
                          aria-label={`${cell.count} contributions on ${formatLongDate(cell.date)}`}
                          className="cursor-pointer outline-none transition-[filter,stroke] duration-150 hover:brightness-95 focus-visible:stroke-emerald-500 dark:hover:brightness-125 dark:focus-visible:stroke-emerald-300"
                          onMouseEnter={(e) => handleCellEnter(cell, e)}
                          onFocus={(e) => handleCellEnter(cell, e)}
                          onClick={(e) => handleCellEnter(cell, e)}
                          onBlur={() => setTooltip(null)}
                        />
                      );
                    }),
                  )}
                </svg>
              </div>
            )}
          </div>

          {/* Quiet caption (live inline readout on mobile/active hover) + Less/More scale */}
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-zinc-600 md:text-[12px] dark:text-zinc-400">
            <span className="min-w-0 truncate tabular-nums">
              {tooltip ? (
                <span className="text-zinc-900 dark:text-zinc-100">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">{tooltip.day.count}</span>{' '}
                  {tooltip.day.count === 1 ? 'contrib' : 'contribs'} ·{' '}
                  {formatLongDate(tooltip.day.date)}
                </span>
              ) : status === 'offline' ? (
                <>
                  <span className="sm:hidden">Snapshot totals</span>
                  <span className="hidden sm:inline">Live feed unavailable · snapshot totals shown</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Tap a square</span>
                  <span className="hidden sm:inline">Hover or focus a square for date &amp; count</span>
                </>
              )}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className="inline-block h-[9px] w-[9px] rounded-[2px]"
                  style={{
                    backgroundColor: LEVEL_FILLS[lvl],
                    border: `0.6px solid ${LEVEL_STROKES[lvl]}`,
                  }}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      </figure>

      {/* Subtle divider + latest pushed repositories log (inspired by alexcarpenter.me) */}
      <div className="border-t border-zinc-200/90 pt-5 dark:border-zinc-800/80">
        <p className="mb-3 text-[11px] font-medium text-zinc-600 md:text-[12.5px] dark:font-normal dark:text-zinc-400">Recent repositories</p>
        <ul className="space-y-2.5 md:space-y-3">
          {repos.map((repo) => (
            <li key={repo.url}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 text-xs transition-colors md:text-[13.5px]"
              >
                <div className="flex min-w-0 items-baseline gap-2">
                  <span
                    className="h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full"
                    style={{ backgroundColor: LANG_COLORS[repo.language] ?? '#71717a' }}
                  />
                  <span className="shrink-0 font-medium text-zinc-950 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                    {repo.name}
                  </span>
                  <span className="hidden truncate text-zinc-600 sm:inline dark:text-zinc-400">
                    {repo.description}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-zinc-600 tabular-nums group-hover:text-zinc-950 md:text-[12px] dark:text-zinc-400 dark:group-hover:text-zinc-100">
                  {repo.updatedAt.replace(', 2026', '')}
                  <ArrowUpRight className="h-3 w-3 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
