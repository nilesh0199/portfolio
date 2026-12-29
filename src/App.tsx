import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Terminal } from 'lucide-react';
import {
  CREDENTIALS,
  EDUCATION,
  EVENTS,
  FALLBACK_RECENT_REPOS,
  FOCUS_AREAS,
  NOTES,
  PARTICIPATION_CERTIFICATES,
  PROFILE,
  PROJECTS,
  SOCIALS,
  STACK,
  TIMELINE,
  type ProjectItem,
} from './data/portfolio';
import { ContributionGraph, type RepoSummary } from './components/ContributionGraph';
import { ProjectsSection } from './components/ProjectsSection';
import { SocialsDock } from './components/SocialsDock';
import { TerminalModal } from './components/TerminalModal';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { TypedDomain } from './components/TypedDomain';
import { FloatingTabs, TABS, type TabId } from './components/FloatingTabs';
import {
  SittingWatchCat,
  SleepingCatDivider,
  TypingCat,
} from './components/CuteCats';
import { ThemeToggle, type Theme } from './components/ThemeToggle';

const RiveCat = lazy(() =>
  import('./components/RiveCat').then((m) => ({ default: m.RiveCat })),
);

function useKolkataClock(): string {
  const format = () =>
    new Date().toLocaleTimeString('en-IN', {
      timeZone: PROFILE.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return `${time} IST`;
}

const LEGACY_PROJECT_SLUGS: Record<string, string> = {
  'winter-hacks': 'secret-santa-sorted',
};

function resolveProjectSlug(raw: string): string {
  const normalized = raw.toLowerCase();
  return LEGACY_PROJECT_SLUGS[normalized] ?? normalized;
}

function parseRoute(): { tab: TabId; projectSlug: string | null } {
  if (typeof window === 'undefined') return { tab: 'home', projectSlug: null };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const projMatch = path.match(/^\/projects\/([^/]+)$/);
  if (projMatch) {
    return { tab: 'projects', projectSlug: resolveProjectSlug(decodeURIComponent(projMatch[1])) };
  }
  const seg = path.slice(1).toLowerCase();
  if (TABS.some((t) => t.id === seg)) {
    return { tab: seg as TabId, projectSlug: null };
  }
  // Support legacy #hash links seamlessly
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (TABS.some((t) => t.id === hash)) {
    return { tab: hash as TabId, projectSlug: null };
  }
  return { tab: 'home', projectSlug: null };
}

function getInitialTab(): TabId {
  return parseRoute().tab;
}

function getInitialProject(): ProjectItem | null {
  const slug = parseRoute().projectSlug;
  if (!slug) return null;
  return PROJECTS.find((p) => p.slug === slug) ?? null;
}

function getTabPath(tab: TabId): string {
  return tab === 'home' ? '/' : `/${tab}`;
}

function getInitialTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function App() {
  const clock = useKolkataClock();
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab);
  const [swipeDir, setSwipeDir] = useState<'next' | 'prev' | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(getInitialProject);
  const [showAllCreds, setShowAllCreds] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [liveStats, setLiveStats] = useState<{
    total: number;
    streak: number;
    isLive: boolean;
    repos: RepoSummary[];
  }>({
    total: PROFILE.fallbackContributions.total,
    streak: PROFILE.fallbackContributions.longestStreak,
    isLive: false,
    repos: FALLBACK_RECENT_REPOS,
  });

  const handleLiveStats = useCallback(
    (stats: { total: number; streak: number; isLive: boolean; repos: RepoSummary[] }) => {
      setLiveStats(stats);
    },
    [],
  );

  const selectTab = useCallback(
    (id: TabId, explicitDir?: 'next' | 'prev') => {
      setSelectedProject(null);
      setActiveTab((prev) => {
        if (prev === id) return prev;
        const prevIdx = TABS.findIndex((t) => t.id === prev);
        const nextIdx = TABS.findIndex((t) => t.id === id);
        if (explicitDir) setSwipeDir(explicitDir);
        else setSwipeDir(nextIdx >= prevIdx ? 'next' : 'prev');
        return id;
      });
      const nextPath = getTabPath(id);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const openProjectModal = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    const nextPath = `/projects/${project.slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  }, []);

  const closeProjectModal = useCallback(() => {
    setSelectedProject(null);
    if (window.location.pathname.startsWith('/projects/')) {
      window.history.pushState(null, '', getTabPath(activeTabRef.current));
    }
  }, []);

  // Sync browser Back/Forward navigation with tabs and project modals
  useEffect(() => {
    const onPopState = () => {
      const { tab, projectSlug } = parseRoute();
      setActiveTab(tab);
      setSelectedProject(
        projectSlug ? PROJECTS.find((p) => p.slug === projectSlug) ?? null : null,
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep document title descriptive per tab / project and canonicalize legacy slugs
  useEffect(() => {
    if (selectedProject) {
      document.title = `${selectedProject.title} — ${PROFILE.name}`;
      const canonicalPath = `/projects/${selectedProject.slug}`;
      if (
        window.location.pathname.startsWith('/projects/') &&
        window.location.pathname !== canonicalPath
      ) {
        window.history.replaceState(null, '', canonicalPath);
      }
    } else if (activeTab === 'home') {
      document.title = PROFILE.name;
    } else {
      const label = TABS.find((t) => t.id === activeTab)?.label ?? activeTab;
      document.title = `${label} — ${PROFILE.name}`;
    }
  }, [activeTab, selectedProject]);

  // Track mobile viewport (< 768px) so home-screen swipe paging runs exclusively on mobile
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      setIsMobileViewport(mq.matches);
      if (!mq.matches) {
        setDragOffset(0);
        setIsDragging(false);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Mobile-only touch swipe pager (live finger drag, axis-locked, rubber-band edges, fast flick)
  const activeTabRef = useRef<TabId>(activeTab);
  activeTabRef.current = activeTab;
  const anyModalOpenRef = useRef(false);
  anyModalOpenRef.current = terminalOpen || resumeOpen || selectedProject !== null;

  useEffect(() => {
    const el = pageRef.current;
    if (!el || !isMobileViewport) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let tracking = false;
    let axis: 'none' | 'x' | 'y' = 'none';
    let lastDx = 0;

    const shouldIgnore = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('header, nav, [data-swipe-ignore], input, textarea, [role="dialog"]'),
      );
    };

    const onTouchStart = (e: TouchEvent) => {
      if (anyModalOpenRef.current || e.touches.length !== 1 || shouldIgnore(e.target)) {
        tracking = false;
        return;
      }
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = performance.now();
      lastDx = 0;
      axis = 'none';
      tracking = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (axis === 'none') {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          axis = 'x';
          setIsDragging(true);
        } else {
          axis = 'y';
          tracking = false;
          return;
        }
      }

      if (axis === 'x') {
        if (e.cancelable) e.preventDefault();
        lastDx = dx;
        const idx = TABS.findIndex((t) => t.id === activeTabRef.current);
        const atLeftEdge = idx === 0 && dx > 0;
        const atRightEdge = idx === TABS.length - 1 && dx < 0;
        const damped = atLeftEdge || atRightEdge ? dx * 0.25 : dx * 0.82;
        setDragOffset(Math.max(-180, Math.min(180, damped)));
      }
    };

    const finishSwipe = () => {
      if (!tracking) return;
      tracking = false;
      const wasHorizontal = axis === 'x';
      axis = 'none';
      setIsDragging(false);
      setDragOffset(0);

      if (!wasHorizontal) return;

      const dt = Math.max(16, performance.now() - startTime);
      const velocity = lastDx / dt;
      const idx = TABS.findIndex((t) => t.id === activeTabRef.current);
      const triggered = Math.abs(lastDx) >= 56 || (Math.abs(velocity) >= 0.35 && Math.abs(lastDx) >= 26);

      if (!triggered) return;
      if (lastDx < 0 && idx < TABS.length - 1) {
        selectTab(TABS[idx + 1].id, 'next');
      } else if (lastDx > 0 && idx > 0) {
        selectTab(TABS[idx - 1].id, 'prev');
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', finishSwipe, { passive: true });
    el.addEventListener('touchcancel', finishSwipe, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', finishSwipe);
      el.removeEventListener('touchcancel', finishSwipe);
    };
  }, [isMobileViewport, selectTab]);

  const tabAnimClass =
    isMobileViewport && swipeDir
      ? swipeDir === 'next'
        ? 'tab-enter-next'
        : 'tab-enter-prev'
      : 'tab-enter';

  // Lock background scroll while any overlay modal is open
  useEffect(() => {
    const anyModalOpen = terminalOpen || resumeOpen || selectedProject !== null;
    if (!anyModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [terminalOpen, resumeOpen, selectedProject]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' opens the interactive terminal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !terminalOpen && !selectedProject && !resumeOpen) {
        e.preventDefault();
        setTerminalOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [terminalOpen, selectedProject, resumeOpen]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSelectProjectSlug = (slug: string) => {
    const found = PROJECTS.find((p) => p.slug === slug);
    if (found) openProjectModal(found);
  };

  const mainWidth = 'max-w-[980px]';

  return (
    <div
      ref={pageRef}
      className="print-shell flex min-h-screen flex-col overflow-x-clip bg-[#efede6]/88 text-zinc-900 dark:bg-[#09090b]/85 dark:text-zinc-100"
    >
      {/* Static top utility bar — scrolls cleanly up and away while the pill nav floats */}
      <header className="no-print relative z-20">
        <div className="mx-auto flex min-h-[66px] max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 text-xs md:min-h-[78px] md:py-4 lg:px-8">
          <div className="shrink-0">
            <TypedDomain text={PROFILE.domain} />
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3.5">
            <ThemeToggle theme={theme} onChange={setTheme} />
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="pressable hidden cursor-pointer items-center gap-2 rounded-lg border border-[#d6d2c8] bg-[#f8f7f2] px-3 text-[12px] font-medium text-zinc-800 shadow-[0_1px_3px_rgba(28,25,23,0.06)] hover:border-[#bdb8ac] hover:bg-[#fcfbf7] hover:text-zinc-950 sm:inline-flex sm:h-[36px] dark:border-zinc-700/90 dark:bg-zinc-900/90 dark:font-normal dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:border-zinc-500 dark:hover:bg-zinc-800/90 dark:hover:text-white"
              aria-label="Open interactive terminal"
            >
              <Terminal className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>terminal</span>
              <kbd className="rounded-md bg-zinc-200/90 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Always-floating liquid-glass navigation bar: dead-center inside header on md+, right beneath on mobile */}
      <div className="no-print pointer-events-none sticky top-[15px] z-40 mt-1 flex justify-center px-4 md:-mt-[63px]">
        <FloatingTabs active={activeTab} onChange={selectTab} />
      </div>

      <main
        className={`no-print mx-auto w-full flex-1 px-5 pb-20 sm:pb-24 ${mainWidth} ${
          activeTab === 'home' ? 'pt-[60px] sm:pt-[72px]' : 'pt-8 sm:pt-12'
        }`}
        style={
          isMobileViewport
            ? {
                transform: dragOffset !== 0 ? `translate3d(${dragOffset}px, 0, 0)` : undefined,
                opacity: dragOffset !== 0 ? Math.max(0.82, 1 - Math.abs(dragOffset) / 600) : undefined,
                transition: isDragging
                  ? 'none'
                  : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
              }
            : undefined
        }
      >
        {/* HOME — rich, unhurried, gallery-calm editorial space */}
        {activeTab === 'home' && (
          <div key="home" className={`${tabAnimClass} space-y-10 sm:space-y-12`}>
            <div className="space-y-4 sm:space-y-6">
              {/* Airy hero with crisp LinkedIn portrait */}
              <section className="space-y-7">
              <div className="flex items-center gap-4 sm:gap-5 md:gap-6">
                <div className="shrink-0">
                  <img
                    src={PROFILE.avatarUrl}
                    alt={PROFILE.name}
                    width={136}
                    height={136}
                    decoding="sync"
                    fetchPriority="high"
                    className="h-[84px] w-[84px] rounded-2xl bg-white object-cover object-top ring-1 ring-zinc-900/10 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.18)] sm:h-[96px] sm:w-[96px] sm:rounded-[22px] md:h-[136px] md:w-[136px] md:rounded-[28px] dark:ring-white/15 dark:shadow-[0_12px_32px_-10px_rgba(0,0,0,0.8)]"
                  />
                </div>
                <div>
                  <h1
                    className="text-[16px] font-semibold tracking-[-0.02em] text-zinc-950 sm:text-[18px] md:text-[24px] md:leading-[1.15] md:tracking-[-0.025em] dark:text-zinc-50"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {PROFILE.name}
                  </h1>
                  <p className="mt-1 text-[11.5px] text-zinc-600 tabular-nums md:mt-1.5 md:text-[14.5px] dark:text-zinc-400">
                    {PROFILE.location} <span className="mx-1.5 text-zinc-400 dark:text-zinc-600">·</span> {clock}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h2
                  className="max-w-[24ch] text-[30px] font-medium leading-[1.14] tracking-[-0.035em] text-zinc-950 sm:text-[40px] md:max-w-none dark:text-zinc-50"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Exploring AI agents, backend systems,{' '}
                  <br className="hidden md:block" />
                  and cloud security.
                </h2>
                <p className="text-xs leading-6 text-zinc-600 md:text-[13.5px] md:leading-7 dark:text-zinc-300">
                  2nd-year BCA @ GH Raisoni · 48 merged OSS PRs · $100 Wispr × WeMakeDevs · PromptWars 97.19/100
                </p>
                <dl className="grid grid-cols-[50px_1fr] items-baseline gap-x-3 gap-y-1.5 pt-0.5 text-[11.5px] leading-6 md:grid-cols-[58px_1fr] md:text-[13px] md:leading-7">
                  <dt className="font-mono text-[11px] text-zinc-500 md:text-[12px] dark:text-zinc-400">
                    Now
                  </dt>
                  <dd className="text-zinc-700 dark:text-zinc-300">
                    NVIDIA 6G Dev Program
                  </dd>
                  <dt className="font-mono text-[11px] text-zinc-500 md:text-[12px] dark:text-zinc-400">
                    Status
                  </dt>
                  <dd>
                    <a
                      href={`mailto:${PROFILE.email}?subject=Internship%20%2F%20Collaboration`}
                      className="pressable group inline-flex items-center gap-2 font-medium text-zinc-950 decoration-zinc-400 underline-offset-4 hover:underline dark:text-zinc-100 dark:decoration-zinc-500"
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      <span
                        className="relative flex h-2 w-2 shrink-0 items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      </span>
                      <span>Available for AI &amp; backend internships</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-200" />
                    </a>
                  </dd>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs md:text-[13.5px]">
                {PROFILE.resumePath ? (
                  <a
                    href={PROFILE.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-1 font-medium text-zinc-950 underline decoration-zinc-400 underline-offset-4 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-zinc-100 dark:decoration-zinc-500 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                  >
                    Resume
                    <ArrowUpRight className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="pressable inline-flex cursor-pointer items-center gap-1 font-medium text-zinc-950 underline decoration-zinc-400 underline-offset-4 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-zinc-100 dark:decoration-zinc-500 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                  >
                    Resume
                    <ArrowUpRight className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                  </button>
                )}

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400"
                >
                  GitHub
                  <ArrowUpRight className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                </a>

                <button
                  type="button"
                  onClick={copyEmail}
                  className="pressable inline-flex cursor-pointer items-center gap-1.5 text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" />
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">Copied email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-zinc-500 dark:text-zinc-400" />
                      <span>{PROFILE.email}</span>
                    </>
                  )}
                </button>
              </div>
            </section>

              {/* Cozy sleeping loaf cat resting gently along the hairline divider */}
              <SleepingCatDivider />
            </div>

            {/* Just 2 flagship projects with generous calm spacing */}
            <section className="space-y-6 pt-4 sm:pt-7">
              <div className="flex items-center justify-between text-xs md:text-[13.5px]">
                <span className="font-medium text-zinc-600 dark:font-normal dark:text-zinc-400">Selected work</span>
                <button
                  type="button"
                  onClick={() => selectTab('projects')}
                  className="pressable inline-flex cursor-pointer items-center gap-1 font-medium text-zinc-700 hover:text-emerald-700 dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  All {PROJECTS.length} projects
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <ProjectsSection limit={2} onSelect={openProjectModal} />
            </section>

            {/* Minimal 4-row highlights strip */}
            <section className="space-y-4">
              <div className="flex items-center justify-between text-xs md:text-[13.5px]">
                <span className="font-medium text-zinc-600 dark:font-normal dark:text-zinc-400">Highlights</span>
                <button
                  type="button"
                  onClick={() => selectTab('about')}
                  className="pressable inline-flex cursor-pointer items-center gap-1 font-medium text-zinc-700 hover:text-emerald-700 dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  More in About
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <ul className="divide-y divide-zinc-200/90 border-y border-zinc-200/90 dark:divide-zinc-800/80 dark:border-zinc-800/80">
                <li className="flex flex-col gap-0.5 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 md:py-3.5 md:text-[13.5px]">
                  <a
                    href="https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Anilesh0199+-user%3Anilesh0199"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    <span>48 Merged External PRs · JWT/Redis, etcd &amp; DevTrack</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  </a>
                  <span className="shrink-0 tabular-nums text-[11.5px] text-zinc-500 md:text-[12.5px] dark:text-zinc-400">
                    2026
                  </span>
                </li>
                <li className="flex flex-col gap-0.5 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 md:py-3.5 md:text-[13.5px]">
                  <a
                    href="https://www.linkedin.com/feed/update/urn:li:activity:7536477941141250048/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    <span>NVIDIA 6G Developer Program</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  </a>
                  <span className="shrink-0 tabular-nums text-[11.5px] text-zinc-500 md:text-[12.5px] dark:text-zinc-400">
                    Dec 2026
                  </span>
                </li>
                <li className="flex flex-col gap-0.5 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 md:py-3.5 md:text-[13.5px]">
                  <button
                    type="button"
                    onClick={() => handleSelectProjectSlug('offerclara')}
                    className="pressable inline-flex cursor-pointer items-center gap-1 text-left font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    <span>$100 Prize · Wispr Flow × WeMakeDevs (OfferClara)</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  </button>
                  <span className="shrink-0 tabular-nums text-[11.5px] text-zinc-500 md:text-[12.5px] dark:text-zinc-400">
                    Oct 2026
                  </span>
                </li>
                <li className="flex flex-col gap-0.5 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 md:py-3.5 md:text-[13.5px]">
                  <a
                    href="https://www.linkedin.com/feed/update/urn:li:activity:7506803231990149122/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    <span>Google Cloud Arcade: Legend Tier · 121 Points</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-zinc-500 dark:text-zinc-400" />
                  </a>
                  <span className="shrink-0 tabular-nums text-[11.5px] text-zinc-500 md:text-[12.5px] dark:text-zinc-400">
                    Aug 2026
                  </span>
                </li>
              </ul>
            </section>
          </div>
        )}

        {/* PROJECTS — clean 2-column grid of all 6 latest hackathon builds */}
        {activeTab === 'projects' && (
          <div key="projects" className={`${tabAnimClass} space-y-10`}>
            <div className="flex items-end justify-between gap-3 border-b border-zinc-200/90 pb-0 sm:gap-4 dark:border-zinc-800/80">
              <div className="min-w-0 pb-6">
                <h1
                  className="text-2xl font-medium tracking-[-0.025em] text-zinc-950 dark:text-zinc-50"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Projects
                </h1>
                <p className="mt-1.5 text-xs text-zinc-600 md:text-[13.5px] dark:text-zinc-400">
                  {PROJECTS.length} latest hackathon builds — what each does and how it was built.
                </p>
              </div>
              <div className="flex shrink-0 flex-col-reverse items-end justify-end gap-1 sm:flex-row sm:items-end sm:gap-5">
                <SittingWatchCat className="origin-bottom-right scale-[0.82] translate-y-[2px] sm:scale-100" />
                <a
                  href={`${PROFILE.githubUrl}?tab=repositories`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 pb-1 text-xs font-medium text-zinc-700 hover:text-emerald-700 sm:pb-6 md:text-[13.5px] dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  GitHub
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            <ProjectsSection detailed onSelect={openProjectModal} />
          </div>
        )}

        {/* ACTIVITY — live GitHub contribution heatmap, recent repos & stack */}
        {activeTab === 'activity' && (
          <div key="activity" className={`${tabAnimClass} space-y-14`}>
            <section className="space-y-7">
              <div className="flex items-end justify-between gap-3 border-b border-zinc-200/90 pb-0 sm:gap-4 dark:border-zinc-800/80">
                <div className="min-w-0 pb-6">
                  <h1
                    className="text-2xl font-medium tracking-[-0.025em] text-zinc-950 dark:text-zinc-50"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    Activity
                  </h1>
                  <p className="mt-1.5 text-xs text-zinc-600 md:text-[13.5px] dark:text-zinc-400">
                    Live GitHub contributions and latest pushed repositories.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col-reverse items-end justify-end gap-1 sm:flex-row sm:items-end sm:gap-5">
                  <TypingCat className="pointer-events-none origin-bottom-right scale-[0.76] translate-y-[2px] sm:scale-100" />
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-1 pb-1 text-xs font-medium text-zinc-700 hover:text-emerald-700 sm:pb-6 md:text-[13.5px] dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                  >
                    @{PROFILE.username}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <ContributionGraph onLiveStats={handleLiveStats} />
            </section>

            <section className="space-y-5 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <h2 className="text-xs font-medium text-zinc-600 md:text-[13.5px] dark:font-normal dark:text-zinc-400">Stack</h2>
              <dl className="divide-y divide-zinc-200/80 text-xs md:text-[13.5px] dark:divide-zinc-800/70">
                {STACK.map((group) => (
                  <div
                    key={group.category}
                    className="grid grid-cols-[100px_1fr] gap-4 py-3 first:pt-0 last:pb-0 sm:grid-cols-[132px_1fr] md:py-3.5"
                  >
                    <dt className="text-zinc-600 dark:text-zinc-400">{group.category}</dt>
                    <dd className="text-zinc-900 dark:text-zinc-200">{group.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        )}

        {/* ABOUT — full verified story, focus, education, achievements, events & certifications */}
        {activeTab === 'about' && (
          <div key="about" className={`${tabAnimClass} space-y-14`}>
            {/* Bio & quick stats */}
            <section className="relative border-b border-zinc-200/90 pb-24 sm:pb-32 dark:border-zinc-800/80">
              <div className="space-y-7">
              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <div className="flex min-w-0 items-center gap-4 md:gap-5">
                  <img
                    src={PROFILE.avatarUrl}
                    alt={PROFILE.name}
                    width={112}
                    height={112}
                    className="h-[68px] w-[68px] shrink-0 rounded-2xl bg-white object-cover object-top ring-1 ring-zinc-900/10 shadow-sm sm:h-[76px] sm:w-[76px] md:h-[112px] md:w-[112px] md:rounded-[24px] dark:ring-white/15 dark:shadow-none"
                  />
                  <div className="min-w-0">
                    <h1
                      className="text-lg font-medium tracking-[-0.02em] text-zinc-950 sm:text-xl md:text-[22px] md:leading-[1.15] md:tracking-[-0.025em] dark:text-zinc-50"
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {PROFILE.name}
                    </h1>
                    <p className="mt-0.5 text-[11px] text-zinc-600 md:mt-1 md:text-[13.5px] dark:text-zinc-400">
                      {PROFILE.role} · {PROFILE.location}
                    </p>
                  </div>
                </div>
                {PROFILE.resumePath ? (
                  <a
                    href={PROFILE.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex shrink-0 items-center gap-1 pt-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 md:text-[13.5px] dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    Resume
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1 pt-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 md:text-[13.5px] dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    Resume
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="space-y-4 text-[13px] leading-[1.75] text-zinc-700 sm:text-[14px] dark:text-zinc-300">
                {PROFILE.aboutParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Compact verified stats strip */}
              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
                {[
                  { value: `${PROJECTS.length}`, label: 'hackathon builds' },
                  { value: '48', label: 'merged OSS PRs' },
                  { value: liveStats.total.toLocaleString(), label: 'contribs / year' },
                  { value: `${CREDENTIALS.length}`, label: 'certifications' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#dcd8ce] bg-[#f8f7f2] px-3.5 py-3 shadow-[0_1px_3px_rgba(28,25,23,0.05)] dark:border-zinc-800 dark:bg-zinc-950/80 dark:shadow-none"
                  >
                    <div className="text-sm font-semibold text-zinc-950 tabular-nums md:text-[17px] dark:text-zinc-50">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-zinc-600 md:text-[12px] dark:text-zinc-400">{stat.label}</div>
                  </div>
                ))}
              </div>
              </div>
              {/* Interactive Rive cat following the mouse — lazy-loaded only on About tab */}
              <Suspense fallback={null}>
                <RiveCat theme={theme} className="absolute right-1 bottom-[-1px] sm:right-2" />
              </Suspense>
            </section>

            {/* Focus & Currently Exploring */}
            <section className="space-y-4">
              <h2 className="text-xs font-medium text-zinc-600 md:text-[13.5px] dark:font-normal dark:text-zinc-400">Focus &amp; direction</h2>
              <dl className="divide-y divide-zinc-200/80 text-xs md:text-[13.5px] dark:divide-zinc-800/70">
                {FOCUS_AREAS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[132px_1fr] sm:gap-4 md:py-3.5"
                  >
                    <dt className="text-zinc-600 dark:text-zinc-400">{row.label}</dt>
                    <dd className="text-zinc-900 dark:text-zinc-200">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Education timeline */}
            <section className="space-y-5 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs md:text-[13.5px]">
                <h2 className="font-medium text-zinc-600 dark:font-normal dark:text-zinc-400">Education</h2>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-emerald-700 dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <ol className="relative space-y-6 border-l border-zinc-300 pl-5 dark:border-zinc-700/80">
                {EDUCATION.map((edu, idx) => (
                  <li key={edu.id} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[24.5px] top-[5px] h-2 w-2 rounded-full border md:top-[7px] ${
                        idx === 0
                          ? 'border-emerald-600 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)] dark:border-emerald-400'
                          : 'border-zinc-500 bg-[#efede6] dark:border-zinc-500 dark:bg-zinc-950'
                      }`}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <span className="text-xs font-medium text-zinc-950 md:text-[13.5px] dark:text-zinc-100">
                        {edu.institution}
                      </span>
                      <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-zinc-600 md:text-[12.5px] dark:text-zinc-400">
                      {edu.credential}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Highlights accordions */}
            <section className="space-y-4 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <h2 className="text-xs font-medium text-zinc-600 md:text-[13.5px] dark:font-normal dark:text-zinc-400">Highlights</h2>
              <div className="space-y-3.5">
                {TIMELINE.map((item) => (
                  <details key={item.id} className="term-accordion group">
                    <summary className="flex items-start justify-between gap-4 rounded-md py-1.5 hover:text-zinc-950 dark:hover:text-white">
                      <div className="flex items-start gap-3">
                        <span
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-semibold text-zinc-950 shadow-xs md:mt-1 md:h-5.5 md:w-5.5 md:text-[10px]"
                          style={{ backgroundColor: item.badgeColor }}
                        >
                          {item.badge}
                        </span>
                        <div>
                          <div className="text-xs font-medium text-zinc-950 group-hover:text-black md:text-[13.5px] dark:text-zinc-100 dark:group-hover:text-white">
                            {item.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-600 md:text-[12.5px] dark:text-zinc-400">
                            <span className="mr-1 text-zinc-400 dark:text-zinc-600">↳</span>
                            {item.role}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                        <span>{item.date}</span>
                        <ChevronDown className="accordion-chevron h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                      </div>
                    </summary>

                    <div className="pl-8 pt-2.5 pb-1 text-xs leading-5 text-zinc-700 md:text-[13.5px] md:leading-6 dark:text-zinc-300">
                      <p>{item.summary}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-600 md:text-[12px] dark:text-zinc-400">
                        {item.tags && <span>{item.tags.join(' · ')}</span>}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pressable inline-flex items-center gap-0.5 font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                          >
                            {item.url.includes('/pulls?') ? 'merged PRs' : 'repo'}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                        {item.linkedinUrl && (
                          <a
                            href={item.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pressable inline-flex items-center gap-0.5 font-medium text-zinc-700 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400"
                          >
                            LinkedIn post
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            {/* Community, Events & Industrial Visits */}
            <section className="space-y-4 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <h2 className="text-xs font-medium text-zinc-600 md:text-[13.5px] dark:font-normal dark:text-zinc-400">Community &amp; exposure</h2>
              <ul className="space-y-3.5 text-xs md:text-[13.5px]">
                {EVENTS.map((ev) => (
                  <li key={ev.id}>
                    {ev.linkedinUrl ? (
                      <a
                        href={ev.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable group flex items-baseline justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-950 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                            {ev.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-600 md:text-[12.5px] dark:text-zinc-400">{ev.detail}</div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-zinc-600 tabular-nums group-hover:text-zinc-950 md:text-[12.5px] dark:text-zinc-400 dark:group-hover:text-zinc-100">
                          <span>{ev.date}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-75" />
                        </span>
                      </a>
                    ) : (
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="min-w-0">
                          <div className="font-medium text-zinc-950 dark:text-zinc-100">
                            {ev.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-600 md:text-[12.5px] dark:text-zinc-400">{ev.detail}</div>
                        </div>
                        <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                          {ev.date}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            {/* Certifications (real count only; participation certificates shown separately when expanded) */}
            <section className="space-y-4 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs md:text-[13.5px]">
                <h2 className="font-medium text-zinc-600 dark:font-normal dark:text-zinc-400">
                  Certifications ({CREDENTIALS.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllCreds((prev) => !prev)}
                  className="pressable inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-emerald-700 md:text-[12.5px] dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  <span>
                    {showAllCreds
                      ? 'Show top 4'
                      : `Show all (${CREDENTIALS.length} + ${PARTICIPATION_CERTIFICATES.length})`}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-200 ${
                      showAllCreds ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              <ul className="space-y-3 text-xs md:space-y-3 md:text-[13.5px]">
                {(showAllCreds ? CREDENTIALS : CREDENTIALS.filter((c) => c.featured)).map(
                  (cred) => (
                    <li key={cred.id}>
                      {cred.url && cred.linkedinUrl ? (
                        <div className="flex items-start justify-between gap-3 sm:items-baseline">
                          <div className="min-w-0">
                            <a
                              href={cred.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pressable text-zinc-900 transition-colors hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400"
                            >
                              <span>{cred.title}</span>
                              <ArrowUpRight className="ml-1 inline-block h-3 w-3 align-baseline opacity-70" />
                            </a>
                            <div className="mt-0.5 text-[11px] text-zinc-500 sm:hidden dark:text-zinc-400">
                              {cred.issuer}
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                            <span className="hidden sm:inline">{cred.issuer} ·</span>
                            <span>{cred.date}</span>
                            <span className="text-zinc-400 dark:text-zinc-600">·</span>
                            <a
                              href={cred.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pressable inline-flex items-center gap-0.5 font-medium text-zinc-700 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400"
                            >
                              post
                              <ArrowUpRight className="h-3 w-3 opacity-75" />
                            </a>
                          </span>
                        </div>
                      ) : cred.url || cred.linkedinUrl ? (
                        <a
                          href={cred.url ?? cred.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pressable group flex items-start justify-between gap-4 sm:items-baseline"
                        >
                          <div className="min-w-0">
                            <div className="text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-200 dark:group-hover:text-emerald-400">
                              {cred.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-zinc-500 sm:hidden dark:text-zinc-400">
                              {cred.issuer}
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-zinc-600 tabular-nums group-hover:text-zinc-950 md:text-[12.5px] dark:text-zinc-400 dark:group-hover:text-zinc-100">
                            <span className="hidden sm:inline">{cred.issuer} ·</span>
                            <span>{cred.date}</span>
                            {!cred.url && cred.linkedinUrl && (
                              <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">· post</span>
                            )}
                            <ArrowUpRight className="h-3 w-3 opacity-75" />
                          </span>
                        </a>
                      ) : (
                        <div className="flex items-start justify-between gap-4 sm:items-baseline">
                          <div className="min-w-0">
                            <div className="text-zinc-900 dark:text-zinc-200">{cred.title}</div>
                            <div className="mt-0.5 text-[11px] text-zinc-500 sm:hidden dark:text-zinc-400">
                              {cred.issuer}
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                            <span className="hidden sm:inline">{cred.issuer} · </span>
                            <span>{cred.date}</span>
                          </span>
                        </div>
                      )}
                    </li>
                  ),
                )}
              </ul>

              {showAllCreds && (
                <div className="space-y-3 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/70">
                  <h3 className="text-[11px] font-medium text-zinc-600 md:text-[12.5px] dark:font-normal dark:text-zinc-400">
                    Participation &amp; workshops ({PARTICIPATION_CERTIFICATES.length})
                  </h3>
                  <ul className="space-y-3 text-xs md:space-y-3 md:text-[13.5px]">
                    {PARTICIPATION_CERTIFICATES.map((cred) => (
                      <li key={cred.id}>
                        {cred.url || cred.linkedinUrl ? (
                          <a
                            href={cred.url ?? cred.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pressable group flex items-start justify-between gap-4 sm:items-baseline"
                          >
                            <div className="min-w-0">
                              <div className="text-zinc-800 transition-colors group-hover:text-emerald-700 dark:text-zinc-300 dark:group-hover:text-emerald-400">
                                {cred.title}
                              </div>
                              <div className="mt-0.5 text-[11px] text-zinc-500 sm:hidden dark:text-zinc-400">
                                {cred.issuer}
                              </div>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-zinc-600 tabular-nums group-hover:text-zinc-950 md:text-[12.5px] dark:text-zinc-400 dark:group-hover:text-zinc-100">
                              <span className="hidden sm:inline">{cred.issuer} ·</span>
                              <span>{cred.date}</span>
                              {!cred.url && cred.linkedinUrl && (
                                <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">· post</span>
                              )}
                              <ArrowUpRight className="h-3 w-3 opacity-75" />
                            </span>
                          </a>
                        ) : (
                          <div className="flex items-start justify-between gap-4 sm:items-baseline">
                            <div className="min-w-0">
                              <div className="text-zinc-800 dark:text-zinc-300">{cred.title}</div>
                              <div className="mt-0.5 text-[11px] text-zinc-500 sm:hidden dark:text-zinc-400">
                                {cred.issuer}
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums md:text-[12.5px] dark:text-zinc-400">
                              <span className="hidden sm:inline">{cred.issuer} · </span>
                              <span>{cred.date}</span>
                            </span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Notes & Demos */}
            <section className="space-y-4 border-t border-zinc-200/90 pt-12 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs md:text-[13.5px]">
                <h2 className="font-medium text-zinc-600 dark:font-normal dark:text-zinc-400">Notes &amp; demos</h2>
                <a
                  href={PROFILE.devUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-emerald-700 dark:font-normal dark:text-zinc-300 dark:hover:text-emerald-400"
                >
                  DEV
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <ul className="space-y-3 text-xs md:space-y-3 md:text-[13.5px]">
                {NOTES.map((note) => (
                  <li
                    key={note.url}
                    className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <a
                      href={note.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable min-w-0 text-zinc-900 transition-colors hover:text-emerald-700 dark:text-zinc-200 dark:hover:text-emerald-400"
                    >
                      <span className="mr-2 text-zinc-400 dark:text-zinc-500">›</span>
                      {note.title}
                    </a>
                    <span className="inline-flex shrink-0 items-center gap-1.5 pl-4 text-[11px] text-zinc-600 sm:pl-0 md:text-[12.5px] dark:text-zinc-400">
                      <a
                        href={note.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable inline-flex items-center gap-0.5 hover:text-zinc-950 dark:hover:text-zinc-100"
                      >
                        <span>{note.source}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-75" />
                      </a>
                      {note.videoUrl && (
                        <>
                          <span className="text-zinc-400 dark:text-zinc-600">·</span>
                          <a
                            href={note.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pressable inline-flex items-center gap-0.5 hover:text-emerald-700 dark:hover:text-emerald-400"
                          >
                            <span>demo</span>
                            <ArrowUpRight className="h-3 w-3 opacity-75" />
                          </a>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Connect links */}
            <footer className="border-t border-zinc-200/90 pt-10 text-xs md:text-[13px] dark:border-zinc-800/80">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {SOCIALS.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target={social.external ? '_blank' : undefined}
                      rel={social.external ? 'noopener noreferrer' : undefined}
                      className="pressable group inline-flex items-center gap-1.5 font-medium text-zinc-900 hover:text-emerald-700 dark:font-normal dark:text-zinc-200 dark:hover:text-emerald-400"
                    >
                      <span>{social.label}</span>
                      <span className="text-[11px] font-normal text-zinc-600 group-hover:text-zinc-950 md:text-[12.5px] dark:text-zinc-400 dark:group-hover:text-zinc-100">
                        {social.handle}
                      </span>
                      <ArrowUpRight className="h-3 w-3 text-zinc-500 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400" />
                    </a>
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        )}
      </main>

      {/* Minimal footer aligned with the main content column */}
      <footer
        className={`no-print mx-auto w-full px-5 pt-6 pb-20 text-[11px] tracking-[0.01em] text-zinc-600 sm:pb-9 md:text-[12.5px] dark:text-zinc-400 ${mainWidth}`}
      >
        {PROFILE.domain} · © {new Date().getFullYear()}
      </footer>

      {/* Signature pixelwrld.co-inspired floating socials pill */}
      <SocialsDock />

      {/* Interactive overlays */}
      <TerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onOpenResume={() => {
          if (PROFILE.resumePath) {
            window.open(PROFILE.resumePath, '_blank', 'noopener,noreferrer');
          } else {
            setResumeOpen(true);
          }
        }}
        onSelectProjectSlug={handleSelectProjectSlug}
        onSwitchTab={selectTab}
        theme={theme}
        onSetTheme={setTheme}
        stats={liveStats}
      />
      <ProjectModal
        project={selectedProject}
        onClose={closeProjectModal}
      />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
