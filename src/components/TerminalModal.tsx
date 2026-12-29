import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2, Terminal, Trash2, X } from 'lucide-react';
import {
  CREDENTIALS,
  EDUCATION,
  EVENTS,
  NOTES,
  PARTICIPATION_CERTIFICATES,
  PROFILE,
  PROJECTS,
  SOCIALS,
  STACK,
  TIMELINE,
} from '../data/portfolio';
import type { RepoSummary } from './ContributionGraph';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import type { TabId } from './FloatingTabs';
import type { Theme } from './ThemeToggle';

interface TerminalLine {
  text: string;
  tone?: 'default' | 'muted' | 'accent' | 'error' | 'head' | 'dir';
}

interface TerminalEntry {
  id: number;
  prompt: string;
  command: string;
  lines: TerminalLine[];
  failed?: boolean;
  timestamp: string;
}

interface PickerItem {
  id: string;
  label: string;
  meta?: string;
  onSelect: () => void;
}

interface ActivePicker {
  title: string;
  hint: string;
  items: PickerItem[];
  index: number;
  parent?: ActivePicker;
}

interface TerminalModalProps {
  open: boolean;
  onClose: () => void;
  onOpenResume: () => void;
  onSelectProjectSlug: (slug: string) => void;
  onSwitchTab: (tab: TabId) => void;
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  stats: { total: number; streak: number; isLive: boolean; repos: RepoSummary[] };
}

type DirKey = '~' | '~/projects' | '~/about' | '~/notes';

const COMMAND_LIST = [
  'help',
  'man',
  'ls',
  'cd',
  'pwd',
  'tree',
  'cat',
  'grep',
  'find',
  'gh',
  'github',
  'projects',
  'whoami',
  'id',
  'hostname',
  'uname',
  'uptime',
  'date',
  'env',
  'printenv',
  'echo',
  'history',
  'theme',
  'goto',
  'open',
  'xdg-open',
  'resume',
  'neofetch',
  'sudo',
  'clear',
  'exit',
  'quit',
];

const MAN_PAGES: Record<string, string[]> = {
  gh: [
    'NAME',
    '  gh - browse and open GitHub repositories',
    'SYNOPSIS',
    '  gh | gh repo list | gh repo view <name> | gh repo open <name> | gh status',
    'KEYS (interactive menu)',
    '  ↑/↓ or j/k   move cursor    1–9   jump    Enter   select    Esc/q   back',
  ],
  ls: [
    'NAME',
    '  ls - list directory contents',
    'SYNOPSIS',
    '  ls [-a] [-l] [-la] [dir]',
    'OPTIONS',
    '  -a   show hidden dotfiles (.gitconfig, .profile, .theme)',
    '  -l   long listing format with permissions and dates',
  ],
  cat: [
    'NAME',
    '  cat - print file contents to stdout',
    'SYNOPSIS',
    '  cat <file | project-slug | path/to/file>',
    'EXAMPLES',
    '  cat README.md   cat .gitconfig   cat projects/clearhale.md',
  ],
  grep: [
    'NAME',
    '  grep - search projects, stack, timeline, certs, and notes',
    'SYNOPSIS',
    '  grep <pattern>',
    'EXAMPLES',
    '  grep gemini   grep aws   grep 2026',
  ],
  find: [
    'NAME',
    '  find - locate files matching substring',
    'SYNOPSIS',
    '  find [query]',
  ],
  theme: [
    'NAME',
    '  theme - switch UI color scheme',
    'SYNOPSIS',
    '  theme | theme set <light|dark> | theme toggle',
  ],
  goto: [
    'NAME',
    '  goto - switch active portfolio tab',
    'SYNOPSIS',
    '  goto <home|projects|activity|about>',
  ],
};

const HINT_COMMANDS = ['help', 'gh', 'projects', 'neofetch'];

const FILE_SUGGESTIONS = [
  ...PROJECTS.map((p) => p.slug),
  'README.md',
  'skills.txt',
  'contact.txt',
  'bio.txt',
  'education.txt',
  'highlights.txt',
  'certs.txt',
  'events.txt',
  '.gitconfig',
  '.profile',
  '.theme',
  'github',
  'linkedin',
  'x',
  'dev',
];

function formatLoginStamp(ms: number): string {
  const d = new Date(ms);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PROFILE.timezone,
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('weekday')} ${get('month')} ${get('day')} ${get('hour')}:${get('minute')}:${get('second')} ${get('year')}`;
}

function formatShortTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('en-IN', {
    timeZone: PROFILE.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function getInlineSuggestion(rawInput: string, history: string[]): string | null {
  const raw = rawInput.trimStart();
  if (!raw || raw.length > 64) return null;
  const lower = raw.toLowerCase();

  // Prioritize recent history match when it extends the current input
  const histMatch = history.find((h) => h.toLowerCase().startsWith(lower) && h.length > raw.length);
  if (histMatch) return rawInput + histMatch.slice(raw.length);

  const trailingSpace = /\s$/.test(raw);
  const parts = raw.trim().split(/\s+/);
  if (parts.length === 1 && !trailingSpace) {
    const match = COMMAND_LIST.find((c) => c.startsWith(parts[0].toLowerCase()) && c !== parts[0].toLowerCase());
    return match ? rawInput + match.slice(parts[0].length) : null;
  }

  const verb = parts[0].toLowerCase();
  const partial = trailingSpace ? '' : (parts[parts.length - 1] ?? '').toLowerCase();
  let candidates: string[] = [];
  if (verb === 'cat' || verb === 'open' || verb === 'xdg-open') {
    candidates = FILE_SUGGESTIONS;
  } else if (verb === 'cd' || verb === 'ls') {
    candidates = ['projects', 'about', 'notes', '..'];
  } else if (verb === 'goto') {
    candidates = ['home', 'projects', 'activity', 'about'];
  } else if (verb === 'theme') {
    candidates = ['light', 'dark', 'set', 'toggle'];
  } else if (verb === 'man') {
    candidates = Object.keys(MAN_PAGES);
  } else if (verb === 'gh') {
    candidates = ['repo', 'list', 'view', 'open', 'status', ...PROJECTS.map((p) => p.slug)];
  }
  const found = candidates.find((c) => c.toLowerCase().startsWith(partial) && c.length > partial.length);
  return found ? rawInput + found.slice(partial.length) : null;
}

const URL_REGEX = /(https?:\/\/[^\s)]+)/g;

function renderLinkedText(text: string) {
  if (!text.includes('http://') && !text.includes('https://')) return text;
  const parts = text.split(URL_REGEX);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="underline decoration-zinc-500/70 underline-offset-2 transition-colors hover:text-emerald-300 hover:decoration-emerald-400"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const sync = () => setIsTouch(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isTouch;
}

export function TerminalModal({
  open,
  onClose,
  onOpenResume,
  onSelectProjectSlug,
  onSwitchTab,
  theme,
  onSetTheme,
  stats,
}: TerminalModalProps) {
  const isTouch = useIsTouchDevice();
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState<DirKey>('~');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [picker, setPicker] = useState<ActivePicker | null>(null);
  const [bootTime] = useState(() => Date.now());
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [showBanner, setShowBanner] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [termSize, setTermSize] = useState({ cols: 80, rows: 20 });

  const { rendered, visible } = useAnimatedPresence(open, 280);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  const loginStamp = useMemo(() => formatLoginStamp(bootTime), [bootTime]);
  const suggestion = useMemo(
    () => (picker ? null : getInlineSuggestion(input, history)),
    [input, history, picker],
  );
  const lastFailed = entries.length > 0 && Boolean(entries[entries.length - 1]?.failed);

  const restoreFocus = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (sel) return;
    if (picker) pickerRef.current?.focus();
    else inputRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(restoreFocus, 80);
    return () => window.clearTimeout(t);
  }, [open, picker]);

  useEffect(() => {
    if (!open || !scrollRef.current) return;
    const el = scrollRef.current;
    const updateSize = () => {
      const innerW = Math.max(200, el.clientWidth - 36);
      const innerH = Math.max(120, el.clientHeight - 28);
      setTermSize({
        cols: Math.max(32, Math.floor(innerW / 7.2)),
        rows: Math.max(10, Math.floor(innerH / 20)),
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, rendered, expanded]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setEntries([]);
        setShowBanner(false);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (picker) {
          setPicker(picker.parent ?? null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, picker, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, open, picker, expanded]);

  if (!rendered) return null;

  const state = visible ? 'open' : 'closed';

  const clearScrollback = () => {
    setEntries([]);
    setShowBanner(false);
    setPicker(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const copyEntry = async (entry: TerminalEntry) => {
    const out = [
      entry.command ? `nilesh@nileshterminal:${entry.prompt}$ ${entry.command}` : '',
      ...entry.lines.map((l) => l.text),
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(out);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 1400);
    } catch {
      // ignore clipboard errors
    }
  };

  const pushEntry = (
    command: string,
    lines: TerminalLine[],
    promptOverride?: string,
    failedOverride?: boolean,
  ) => {
    const failed = failedOverride ?? lines.some((l) => l.tone === 'error');
    setEntries((prev) => [
      ...prev,
      {
        id: idRef.current++,
        prompt: promptOverride ?? cwd,
        command,
        lines,
        failed,
        timestamp: formatShortTime(Date.now()),
      },
    ]);
  };

  const applyThemeValue = (next: Theme) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(next);
    try {
      localStorage.setItem('nileshterminal-theme', next);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#09090b' : '#efede6');
    onSetTheme(next);
  };

  const openProjectActions = (
    proj: {
      title: string;
      slug?: string;
      repoUrl: string;
      liveUrl?: string;
      videoUrl?: string;
    },
    parentPicker?: ActivePicker,
  ) => {
    const items: PickerItem[] = [
      {
        id: 'repo',
        label: 'Open repository on GitHub',
        meta: 'github.com',
        onSelect: () => {
          window.open(proj.repoUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`gh repo open ${proj.slug ?? proj.title}`, [
            { text: `opened ${proj.repoUrl}`, tone: 'accent' },
          ]);
          setPicker(null);
        },
      },
    ];

    if (proj.slug) {
      items.push({
        id: 'card',
        label: 'Open project card details',
        meta: 'ui',
        onSelect: () => {
          setPicker(null);
          onClose();
          onSelectProjectSlug(proj.slug!);
        },
      });
    }

    if (proj.liveUrl) {
      items.push({
        id: 'live',
        label: 'Open live deployment',
        meta: 'web',
        onSelect: () => {
          window.open(proj.liveUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`xdg-open ${proj.liveUrl}`, [
            { text: `opened ${proj.liveUrl}`, tone: 'accent' },
          ]);
          setPicker(null);
        },
      });
    }

    if (proj.videoUrl) {
      items.push({
        id: 'video',
        label: 'Watch YouTube demo',
        meta: 'youtube',
        onSelect: () => {
          window.open(proj.videoUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`xdg-open ${proj.videoUrl}`, [
            { text: `opened ${proj.videoUrl}`, tone: 'accent' },
          ]);
          setPicker(null);
        },
      });
    }

    if (parentPicker) {
      items.push({
        id: 'back',
        label: '← Back',
        meta: 'Esc',
        onSelect: () => setPicker(parentPicker),
      });
    }

    setPicker({
      title: proj.title,
      hint: isTouch ? 'Tap an option' : '↑/↓ or j/k · 1–9 · Enter · Esc',
      items,
      index: 0,
      parent: parentPicker,
    });
  };

  const openGithubPicker = (cmdText: string) => {
    pushEntry(cmdText, [
      {
        text: `gh/@${PROFILE.username} (${stats.isLive ? 'live' : 'snapshot'}) · ${stats.total.toLocaleString()} contribs/yr · ${stats.streak}d streak`,
        tone: 'accent',
      },
    ]);

    const repoPicker: ActivePicker = {
      title: `gh repo list @${PROFILE.username}`,
      hint: isTouch ? 'Tap a repo' : '↑/↓ or j/k · 1–9 · Enter · Esc',
      index: 0,
      items: [],
    };

    repoPicker.items = [
      ...stats.repos.map((r) => {
        const matched = PROJECTS.find((p) =>
          r.url.toLowerCase().includes(p.repoUrl.toLowerCase().replace('https://github.com/', '')),
        );
        return {
          id: r.url,
          label: r.name,
          meta: `${r.language} · ${r.updatedAt.replace(', 2026', '')}`,
          onSelect: () =>
            openProjectActions(
              {
                title: matched?.title ?? r.name,
                slug: matched?.slug,
                repoUrl: r.url,
                liveUrl: matched?.liveUrl,
                videoUrl: matched?.videoUrl,
              },
              repoPicker,
            ),
        };
      }),
      {
        id: 'profile',
        label: 'Open full GitHub profile',
        meta: `@${PROFILE.username}`,
        onSelect: () => {
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
          pushEntry('xdg-open github', [{ text: `opened ${PROFILE.githubUrl}`, tone: 'accent' }]);
          setPicker(null);
        },
      },
    ];

    setPicker(repoPicker);
  };

  const openProjectsPicker = (cmdText: string) => {
    pushEntry(cmdText, [
      { text: `~/projects — ${PROJECTS.length} hackathon builds`, tone: 'head' },
    ]);

    const projPicker: ActivePicker = {
      title: 'select project',
      hint: isTouch ? 'Tap a project' : '↑/↓ or j/k · 1–6 · Enter · Esc',
      index: 0,
      items: [],
    };

    projPicker.items = PROJECTS.map((p) => ({
      id: p.slug,
      label: p.title,
      meta: `${p.year} · ${p.language}`,
      onSelect: () =>
        openProjectActions(
          {
            title: p.title,
            slug: p.slug,
            repoUrl: p.repoUrl,
            liveUrl: p.liveUrl,
            videoUrl: p.videoUrl,
          },
          projPicker,
        ),
    }));

    setPicker(projPicker);
  };

  const printFile = (targetRaw: string, cmdText: string) => {
    const cleaned = targetRaw
      .trim()
      .toLowerCase()
      .replace(/^~\//, '')
      .replace(/^\.\//, '');

    if (cleaned === '.gitconfig') {
      pushEntry(cmdText, [
        { text: '[user]', tone: 'head' },
        { text: `  name  = ${PROFILE.name}` },
        { text: `  email = ${PROFILE.email}` },
        { text: '[core]', tone: 'head' },
        { text: '  editor = code' },
        { text: '[url "https://github.com/nilesh0199/"]', tone: 'head' },
        { text: '  insteadOf = gh:' },
      ]);
      return;
    }

    if (cleaned === '.profile') {
      pushEntry(cmdText, [
        { text: `export USER="${PROFILE.username}"` },
        { text: `export HOSTNAME="${PROFILE.domain}"` },
        { text: `export LOCATION="${PROFILE.location}"` },
        { text: `export THEME="${theme}"` },
        { text: 'export OPEN_TO="internships,hackathons,oss"' },
      ]);
      return;
    }

    if (cleaned === '.theme') {
      pushEntry(cmdText, [{ text: theme, tone: 'accent' }]);
      return;
    }

    const base = cleaned
      .replace(/^projects\//, '')
      .replace(/^about\//, '')
      .replace(/^notes\//, '')
      .replace(/\.md$|\.txt$/, '');

    if (base === 'readme' || base === 'bio') {
      pushEntry(cmdText, [
        { text: `# ${PROFILE.name}`, tone: 'accent' },
        ...PROFILE.aboutParagraphs.map((t) => ({ text: t })),
      ]);
      return;
    }
    if (base === 'skills' || base === 'stack') {
      pushEntry(
        cmdText,
        STACK.map((g) => ({ text: `${g.category.padEnd(13, ' ')} ${g.items.join(', ')}` })),
      );
      return;
    }
    if (base === 'contact' || base === 'socials') {
      pushEntry(
        cmdText,
        SOCIALS.map((s) => ({
          text: `${s.label.padEnd(10, ' ')} ${s.href.replace('mailto:', '')}`,
        })),
      );
      return;
    }
    if (base === 'education') {
      pushEntry(
        cmdText,
        EDUCATION.map((e) => ({
          text: `${e.period.padEnd(21, ' ')} ${e.institution} — ${e.credential}`,
        })),
      );
      return;
    }
    if (base === 'highlights' || base === 'timeline') {
      pushEntry(
        cmdText,
        TIMELINE.map((t) => ({ text: `${t.date.padEnd(13, ' ')} ${t.title} — ${t.role}` })),
      );
      return;
    }
    if (base === 'certs' || base === 'certifications') {
      pushEntry(cmdText, [
        { text: `certifications (${CREDENTIALS.length})`, tone: 'head' },
        ...CREDENTIALS.map((c) => ({
          text: `${c.date.padEnd(10, ' ')} ${c.title} (${c.issuer})`,
        })),
        { text: '', tone: 'muted' },
        { text: `participation & workshops (${PARTICIPATION_CERTIFICATES.length})`, tone: 'head' },
        ...PARTICIPATION_CERTIFICATES.map((c) => ({
          text: `${c.date.padEnd(10, ' ')} ${c.title} (${c.issuer})`,
          tone: 'muted' as const,
        })),
      ]);
      return;
    }
    if (base === 'events') {
      pushEntry(
        cmdText,
        EVENTS.map((ev) => ({ text: `${ev.date.padEnd(10, ' ')} ${ev.title} — ${ev.detail}` })),
      );
      return;
    }

    const proj = PROJECTS.find(
      (p) => p.slug === base || p.title.toLowerCase().includes(base),
    );
    if (proj) {
      pushEntry(cmdText, [
        { text: `# ${proj.title} (${proj.year})`, tone: 'accent' },
        { text: proj.summary },
        { text: `stack: ${proj.stack.join(', ')}`, tone: 'muted' },
        { text: `repo:  ${proj.repoUrl}`, tone: 'muted' },
        ...(proj.liveUrl ? [{ text: `live:  ${proj.liveUrl}`, tone: 'muted' as const }] : []),
        ...(proj.videoUrl ? [{ text: `demo:  ${proj.videoUrl}`, tone: 'muted' as const }] : []),
        ...(proj.articleUrl ? [{ text: `post:  ${proj.articleUrl}`, tone: 'muted' as const }] : []),
      ]);
      return;
    }

    pushEntry(cmdText, [
      { text: `cat: ${targetRaw}: No such file or directory`, tone: 'error' },
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      pushEntry('', []);
      return;
    }
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    setInput('');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const argStr = args.join(' ').trim();
    const argLower = argStr.toLowerCase();

    switch (cmd) {
      case 'clear':
      case 'cls':
        setEntries([]);
        setShowBanner(false);
        return;

      case 'exit':
      case 'quit':
        setPicker(null);
        onClose();
        return;

      case 'pwd':
        pushEntry(trimmed, [{ text: `/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}` }]);
        return;

      case 'hostname':
        pushEntry(trimmed, [{ text: PROFILE.domain }]);
        return;

      case 'id':
        pushEntry(trimmed, [
          { text: `uid=1000(${PROFILE.username}) gid=1000(dev) groups=1000(dev),27(sudo),999(hackathons)` },
        ]);
        return;

      case 'uptime': {
        const secs = Math.floor((Date.now() - bootTime) / 1000);
        const mins = Math.floor(secs / 60);
        pushEntry(trimmed, [
          { text: `up ${mins}m ${secs % 60}s, 1 user (pts/0), load average: 0.04, 0.07, 0.05` },
        ]);
        return;
      }

      case 'env':
      case 'printenv':
        pushEntry(trimmed, [
          { text: `USER=${PROFILE.username}` },
          { text: `LOGNAME=${PROFILE.username}` },
          { text: `HOSTNAME=${PROFILE.domain}` },
          { text: `OSTYPE=linux-gnu` },
          { text: `HOME=/home/nilesh` },
          { text: `PWD=/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}` },
          { text: `SHELL=/bin/nsh` },
          { text: `TERM=xterm-256color` },
          { text: `THEME=${theme}` },
          { text: `LANG=en_IN.UTF-8` },
        ]);
        return;

      case 'sudo':
        if (argLower.startsWith('rm')) {
          pushEntry(trimmed, [
            { text: 'rm: cannot remove `/`: nice try :)', tone: 'error' },
          ]);
        } else if (argLower === 'hire' || argLower.includes('hire')) {
          pushEntry(trimmed, [
            {
              text: `[sudo] access granted: ${PROFILE.name} is open to internships & hackathons.`,
              tone: 'accent',
            },
            { text: `email: ${PROFILE.email}`, tone: 'muted' },
          ]);
        } else {
          pushEntry(trimmed, [
            { text: `sudo: ${args[0] ?? 'command'}: user is not in the sudoers file.`, tone: 'error' },
          ]);
        }
        return;

      case 'cd': {
        const target = (args[0] ?? '~').toLowerCase().replace(/^~\//, '').replace(/\/$/, '');
        if (!target || target === '~' || target === '/home/nilesh' || target === '..') {
          setCwd('~');
          pushEntry(trimmed, []);
          return;
        }
        if (target === 'projects' || target === 'about' || target === 'notes') {
          setCwd(`~/${target}` as DirKey);
          pushEntry(trimmed, []);
          return;
        }
        pushEntry(trimmed, [{ text: `cd: ${args[0]}: No such file or directory`, tone: 'error' }]);
        return;
      }

      case 'ls': {
        const flags = args.filter((a) => a.startsWith('-')).join('');
        const pathArg = args.find((a) => !a.startsWith('-'))?.toLowerCase().replace(/\/$/, '');
        const showLong = flags.includes('l');
        const showAll = flags.includes('a');
        const targetDir: DirKey =
          pathArg === 'projects'
            ? '~/projects'
            : pathArg === 'about'
              ? '~/about'
              : pathArg === 'notes'
                ? '~/notes'
                : pathArg === '~'
                  ? '~'
                  : cwd;

        if (targetDir === '~/projects') {
          const rows = PROJECTS.map((p) =>
            showLong
              ? `-rw-r--r--  nilesh  ${p.year.padEnd(8, ' ')}  ${p.slug}.md`
              : `${p.slug}.md`,
          );
          pushEntry(trimmed, [{ text: showLong ? rows.join('\n') : rows.join('  ') }]);
          return;
        }
        if (targetDir === '~/about') {
          const files = ['bio.txt', 'education.txt', 'highlights.txt', 'certs.txt', 'events.txt'];
          pushEntry(trimmed, [
            {
              text: showLong
                ? files.map((f) => `-rw-r--r--  nilesh  Dec 2026  ${f}`).join('\n')
                : files.join('  '),
            },
          ]);
          return;
        }
        if (targetDir === '~/notes') {
          pushEntry(trimmed, NOTES.map((n) => ({ text: `[${n.source}] ${n.title}` })));
          return;
        }

        const entriesList = [
          ...(showAll
            ? [
                { perms: 'drwxr-xr-x', name: './', date: 'Dec 2026' },
                { perms: 'drwxr-xr-x', name: '../', date: 'Dec 2026' },
                { perms: '-rw-r--r--', name: '.gitconfig', date: 'Dec 2026' },
                { perms: '-rw-r--r--', name: '.profile', date: 'Dec 2026' },
                { perms: '-rw-r--r--', name: '.theme', date: 'Dec 2026' },
              ]
            : []),
          { perms: 'drwxr-xr-x', name: 'projects/', date: 'Dec 2026' },
          { perms: 'drwxr-xr-x', name: 'about/', date: 'Dec 2026' },
          { perms: 'drwxr-xr-x', name: 'notes/', date: 'Dec 2026' },
          { perms: '-rw-r--r--', name: 'README.md', date: 'Dec 2026' },
          { perms: '-rw-r--r--', name: 'skills.txt', date: 'Dec 2026' },
          { perms: '-rw-r--r--', name: 'contact.txt', date: 'Dec 2026' },
        ];
        pushEntry(
          trimmed,
          showLong
            ? entriesList.map((e) => ({
                text: `${e.perms}  nilesh  ${e.date}  ${e.name}`,
                tone: e.name.endsWith('/') ? ('dir' as const) : ('default' as const),
              }))
            : [
                {
                  text: entriesList.filter((e) => e.name.endsWith('/')).map((e) => e.name).join('  '),
                  tone: 'dir',
                },
                {
                  text: entriesList.filter((e) => !e.name.endsWith('/')).map((e) => e.name).join('  '),
                },
              ],
        );
        return;
      }

      case 'tree':
        pushEntry(trimmed, [
          { text: '.', tone: 'accent' },
          { text: '├── projects/', tone: 'dir' },
          ...PROJECTS.map((p, i) => ({
            text: `│   ${i === PROJECTS.length - 1 ? '└──' : '├──'} ${p.slug}.md`,
            tone: 'muted' as const,
          })),
          { text: '├── about/', tone: 'dir' },
          { text: '│   ├── bio.txt', tone: 'muted' },
          { text: '│   ├── education.txt', tone: 'muted' },
          { text: '│   ├── highlights.txt', tone: 'muted' },
          { text: '│   ├── certs.txt', tone: 'muted' },
          { text: '│   └── events.txt', tone: 'muted' },
          { text: '├── notes/', tone: 'dir' },
          { text: '├── README.md' },
          { text: '├── skills.txt' },
          { text: '└── contact.txt' },
        ]);
        return;

      case 'grep': {
        if (!argLower) {
          pushEntry(trimmed, [{ text: 'usage: grep <pattern>', tone: 'muted' }]);
          return;
        }
        const hits: TerminalLine[] = [];
        PROJECTS.forEach((p) => {
          const hay = `${p.title} ${p.tagline} ${p.summary} ${p.stack.join(' ')}`;
          if (hay.toLowerCase().includes(argLower)) {
            hits.push({ text: `projects/${p.slug}.md: ${p.tagline}`, tone: 'default' });
          }
        });
        TIMELINE.forEach((t) => {
          if (`${t.title} ${t.role} ${t.summary}`.toLowerCase().includes(argLower)) {
            hits.push({ text: `about/highlights.txt: ${t.title} — ${t.role}`, tone: 'default' });
          }
        });
        CREDENTIALS.forEach((c) => {
          if (`${c.title} ${c.issuer} ${c.date}`.toLowerCase().includes(argLower)) {
            hits.push({ text: `about/certs.txt: ${c.title} (${c.issuer})`, tone: 'default' });
          }
        });
        PARTICIPATION_CERTIFICATES.forEach((c) => {
          if (`${c.title} ${c.issuer} ${c.date}`.toLowerCase().includes(argLower)) {
            hits.push({ text: `about/certs.txt [participation]: ${c.title} (${c.issuer})`, tone: 'muted' });
          }
        });
        STACK.forEach((g) => {
          const matched = g.items.filter((i) => i.toLowerCase().includes(argLower));
          if (matched.length > 0) {
            hits.push({ text: `skills.txt: [${g.category}] ${matched.join(', ')}`, tone: 'accent' });
          }
        });
        pushEntry(
          trimmed,
          hits.length > 0 ? hits : [{ text: `grep: no matches for "${argStr}"`, tone: 'muted' }],
        );
        return;
      }

      case 'find': {
        const allFiles = [
          ...PROJECTS.map((p) => `./projects/${p.slug}.md`),
          './about/bio.txt',
          './about/education.txt',
          './about/highlights.txt',
          './about/certs.txt',
          './about/events.txt',
          './README.md',
          './skills.txt',
          './contact.txt',
          './.gitconfig',
          './.profile',
          './.theme',
        ];
        const matched = argLower
          ? allFiles.filter((f) => f.toLowerCase().includes(argLower))
          : allFiles;
        pushEntry(
          trimmed,
          matched.length > 0
            ? matched.map((m) => ({ text: m }))
            : [{ text: `find: no files matching "${argStr}"`, tone: 'muted' }],
        );
        return;
      }

      case 'man': {
        const page = MAN_PAGES[argLower];
        if (!page) {
          pushEntry(trimmed, [
            {
              text: argLower
                ? `No manual entry for ${argLower}. Available: ${Object.keys(MAN_PAGES).join(', ')}`
                : `usage: man <${Object.keys(MAN_PAGES).join('|')}>`,
              tone: 'muted',
            },
          ]);
          return;
        }
        pushEntry(
          trimmed,
          page.map((line) => ({
            text: line,
            tone: /^[A-Z ()]+$/.test(line) ? ('head' as const) : ('default' as const),
          })),
        );
        return;
      }

      case 'gh': {
        const sub = args.join(' ').toLowerCase();
        if (!sub || sub === 'repo list' || sub === 'repos') {
          openGithubPicker(trimmed);
          return;
        }
        if (sub === 'status') {
          pushEntry(trimmed, [
            { text: `Logged in as @${PROFILE.username} (${stats.isLive ? 'live API' : 'snapshot'})`, tone: 'accent' },
            { text: `  contributions (1y): ${stats.total.toLocaleString()}` },
            { text: `  longest streak:     ${stats.streak} days` },
            { text: `  recent repos:       ${stats.repos.length}` },
          ]);
          return;
        }
        if (sub.startsWith('repo view ')) {
          printFile(args.slice(2).join(' '), trimmed);
          return;
        }
        if (sub.startsWith('repo open ')) {
          const target = args.slice(2).join(' ').toLowerCase();
          const repo = stats.repos.find((r) => r.name.toLowerCase().includes(target));
          const proj = PROJECTS.find((p) => p.slug === target || p.title.toLowerCase().includes(target));
          const url = proj?.repoUrl ?? repo?.url;
          if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
            pushEntry(trimmed, [{ text: `opened ${url}`, tone: 'accent' }]);
          } else {
            pushEntry(trimmed, [{ text: `gh: repository "${target}" not found`, tone: 'error' }]);
          }
          return;
        }
        pushEntry(trimmed, [
          { text: 'usage: gh | gh repo list | gh repo view <name> | gh repo open <name> | gh status', tone: 'muted' },
        ]);
        return;
      }

      case 'github':
      case 'repos':
        openGithubPicker(trimmed);
        return;

      case 'projects':
      case 'select':
        openProjectsPicker(trimmed);
        return;

      case 'cat':
        if (!argStr) {
          pushEntry(trimmed, [{ text: 'usage: cat <file|slug> (try: man cat)', tone: 'muted' }]);
          return;
        }
        printFile(argStr, trimmed);
        return;

      case 'help':
        pushEntry(trimmed, [
          { text: 'interactive menus (↑/↓ or j/k + Enter, touch on mobile):', tone: 'head' },
          { text: '  gh           gh repo list / view / open / status' },
          { text: '  projects     browse & open hackathon builds' },
          { text: 'filesystem & search:', tone: 'head' },
          { text: '  ls [-la] | cd <dir> | pwd | tree | cat <file> | grep <q> | find <q>' },
          { text: 'site & shell:', tone: 'head' },
          { text: '  goto <tab> | theme [set light|dark] | resume | man <cmd>' },
          { text: '  whoami | id | hostname | uname -a | uptime | env | date | echo | history' },
          { text: '  neofetch | xdg-open <target> | clear (Ctrl+L) | exit (Ctrl+D)' },
        ]);
        return;

      case 'whoami':
      case 'about':
        pushEntry(trimmed, [
          { text: `${PROFILE.name} (@${PROFILE.username})`, tone: 'accent' },
          { text: PROFILE.role, tone: 'head' },
          { text: PROFILE.bio },
          { text: `Location: ${PROFILE.location}`, tone: 'muted' },
        ]);
        return;

      case 'resume':
      case 'cv':
        pushEntry(trimmed, [
          {
            text: PROFILE.resumePath ? `opened ${PROFILE.resumePath}` : 'opening resume preview...',
            tone: 'accent',
          },
        ]);
        onClose();
        onOpenResume();
        return;

      case 'theme': {
        const sub = args[0]?.toLowerCase() === 'set' ? args[1]?.toLowerCase() : args[0]?.toLowerCase();
        if (sub === 'light' || sub === 'dark') {
          applyThemeValue(sub);
          pushEntry(trimmed, [{ text: `theme set to ${sub}`, tone: 'accent' }]);
        } else {
          const next: Theme = theme === 'dark' ? 'light' : 'dark';
          applyThemeValue(next);
          pushEntry(trimmed, [{ text: `theme toggled: ${theme} -> ${next}`, tone: 'accent' }]);
        }
        return;
      }

      case 'goto': {
        const tabs: TabId[] = ['home', 'projects', 'activity', 'about'];
        if (tabs.includes(argLower as TabId)) {
          onSwitchTab(argLower as TabId);
          pushEntry(trimmed, [{ text: `navigated to #${argLower}`, tone: 'accent' }]);
          onClose();
          return;
        }
        pushEntry(trimmed, [{ text: 'usage: goto <home|projects|activity|about>', tone: 'muted' }]);
        return;
      }

      case 'date':
        pushEntry(trimmed, [
          {
            text:
              new Date().toLocaleString('en-IN', {
                timeZone: PROFILE.timezone,
                dateStyle: 'full',
                timeStyle: 'medium',
              }) + ' IST',
          },
        ]);
        return;

      case 'uname':
        if (argLower === '-r') {
          pushEntry(trimmed, [{ text: '6.8.0-51-generic' }]);
        } else if (argLower.includes('-a')) {
          pushEntry(trimmed, [
            { text: `Linux ${PROFILE.domain} 6.8.0-51-generic #52-Ubuntu SMP x86_64 GNU/Linux` },
          ]);
        } else {
          pushEntry(trimmed, [{ text: 'Linux' }]);
        }
        return;

      case 'echo':
        pushEntry(trimmed, [{ text: argStr }]);
        return;

      case 'history':
        pushEntry(
          trimmed,
          [...history]
            .reverse()
            .map((h, idx) => ({ text: `  ${String(idx + 1).padStart(2, ' ')}  ${h}` })),
        );
        return;

      case 'neofetch':
        pushEntry(trimmed, [
          { text: '  _   _ _____   nilesh@nileshterminal.dev', tone: 'accent' },
          { text: ' | \\ | |_   _|  -------------------------', tone: 'muted' },
          { text: ' |  \\| | | |    os:     Linux x86_64 (GNU/Linux)' },
          { text: ' | |\\  | | |    kernel: 6.8.0-51-generic' },
          { text: ' |_| \\_| |_|    role:   BCA Student · AI Builder' },
          { text: '                loc:    Nagpur, India' },
          { text: `                github: ${stats.total.toLocaleString()} contribs / yr` },
          { text: `                theme:  ${theme}` },
          { text: `                tty:    ${isTouch ? 'pts/0 (touch)' : '/dev/pts/0'}` },
          { text: `                size:   ${termSize.cols}x${termSize.rows}` },
          { text: `                shell:  nsh ${PROFILE.version} (bash-compat)`, tone: 'muted' },
        ]);
        return;

      case 'open':
      case 'xdg-open': {
        if (!argLower) {
          openProjectsPicker(trimmed);
          return;
        }
        if (argLower === 'github') {
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opened ${PROFILE.githubUrl}`, tone: 'accent' }]);
          return;
        }
        if (argLower === 'linkedin') {
          window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opened ${PROFILE.linkedinUrl}`, tone: 'accent' }]);
          return;
        }
        if (argLower === 'x' || argLower === 'twitter') {
          window.open(PROFILE.xUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opened ${PROFILE.xUrl}`, tone: 'accent' }]);
          return;
        }
        if (argLower === 'dev' || argLower === 'dev.to') {
          window.open(PROFILE.devUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opened ${PROFILE.devUrl}`, tone: 'accent' }]);
          return;
        }
        const match = PROJECTS.find((p) => p.slug === argLower);
        if (match) {
          openProjectActions({
            title: match.title,
            slug: match.slug,
            repoUrl: match.repoUrl,
            liveUrl: match.liveUrl,
            videoUrl: match.videoUrl,
          });
          return;
        }
        pushEntry(trimmed, [{ text: `${cmd}: unknown target "${argStr}"`, tone: 'error' }]);
        return;
      }

      default:
        pushEntry(trimmed, [
          { text: `nsh: ${cmd}: command not found (try \`help\`)`, tone: 'error' },
        ]);
    }
  };

  const handlePickerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!picker) return;

    if (e.key === 'ArrowDown' || e.key.toLowerCase() === 'j') {
      e.preventDefault();
      setPicker({ ...picker, index: (picker.index + 1) % picker.items.length });
    } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setPicker({
        ...picker,
        index: (picker.index - 1 + picker.items.length) % picker.items.length,
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      picker.items[picker.index]?.onSelect();
    } else if (e.key.toLowerCase() === 'q' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
      e.preventDefault();
      pushEntry('^C', [{ text: 'cancelled', tone: 'muted' }]);
      setPicker(picker.parent ?? null);
    } else if (/^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < picker.items.length) {
        e.preventDefault();
        picker.items[idx].onSelect();
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      pushEntry(`${input}^C`, []);
      setInput('');
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !input) {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
        return;
      }
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (
      e.key === 'Tab' ||
      (e.key === 'ArrowRight' &&
        suggestion &&
        e.currentTarget.selectionStart === input.length &&
        e.currentTarget.selectionEnd === input.length)
    ) {
      if (suggestion) {
        e.preventDefault();
        setInput(suggestion);
      } else if (e.key === 'Tab') {
        e.preventDefault();
      }
    }
  };

  const toneClass = (tone?: TerminalLine['tone']) => {
    switch (tone) {
      case 'accent':
        return 'text-emerald-400';
      case 'dir':
        return 'text-sky-400';
      case 'head':
        return 'text-zinc-50';
      case 'error':
        return 'text-rose-400';
      case 'muted':
        return 'text-zinc-400';
      default:
        return 'text-zinc-200';
    }
  };

  return (
    <div
      data-state={state}
      className="no-print modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-3 pt-[6vh] backdrop-blur-md sm:px-4 sm:pt-[9vh] dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive portfolio terminal"
    >
      <div
        data-state={state}
        className={`modal-panel flex w-full flex-col overflow-hidden rounded-xl border border-white/[0.12] bg-[#0c0c10]/[0.97] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-[max-width] duration-300 ${
          expanded ? 'max-w-4xl' : 'max-w-[740px]'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (!isTouch) restoreFocus();
        }}
      >
        {/* Realistic Ghostty / Warp-inspired title bar with session tab & visible top-right controls */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#131318] px-3 text-[11px] text-zinc-300 select-none sm:px-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex min-w-0 items-center gap-2 rounded-md border border-white/[0.08] bg-[#0c0c10] px-2.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate font-medium text-zinc-100">nsh</span>
              <span className="hidden text-zinc-600 sm:inline">·</span>
              <span className="hidden truncate text-zinc-400 sm:inline">
                nilesh@{PROFILE.domain}
              </span>
            </div>
            <span className="hidden truncate text-[10.5px] text-zinc-500 md:inline">
              {cwd}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearScrollback();
                }}
                aria-label="Clear terminal"
                title="Clear scrollback (Ctrl+L)"
                className="pressable flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-zinc-400 hover:border-white/[0.1] hover:bg-white/[0.06] hover:text-zinc-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((prev) => !prev);
                window.setTimeout(() => restoreFocus(), 20);
              }}
              aria-label={expanded ? 'Restore terminal size' : 'Expand terminal'}
              title={expanded ? 'Restore size' : 'Expand window'}
              className="pressable hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-zinc-400 hover:border-white/[0.1] hover:bg-white/[0.06] hover:text-zinc-100 sm:flex"
            >
              {expanded ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close terminal"
              title="Close (Esc)"
              className="pressable flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-zinc-600/80 bg-zinc-800/90 text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.35)] hover:border-zinc-100 hover:bg-zinc-100 hover:text-zinc-950"
            >
              <X className="h-3.5 w-3.5 stroke-[2.25]" />
            </button>
          </div>
        </div>

        {/* Scrollback + inline prompt (authentic single-surface TTY viewport) */}
        <div
          ref={scrollRef}
          className={`terminal-scroll cursor-text overflow-y-auto px-4 py-3.5 font-mono text-[12px] leading-5 transition-[height] duration-300 sm:px-5 sm:text-[12.5px] ${
            expanded ? 'h-[62dvh] max-h-[620px]' : 'h-[52dvh] max-h-[420px] sm:h-[400px]'
          }`}
        >
          <div className="space-y-3">
            {/* Authentic Linux login session banner */}
            {showBanner && (
              <div className="space-y-1 border-b border-white/[0.06] pb-3 text-[11.5px] leading-5">
                <p className="text-zinc-300">
                  Linux {PROFILE.domain} 6.8.0-51-generic x86_64 GNU/Linux
                </p>
                <p className="text-zinc-500">
                  Last login: {loginStamp} on pts/0 from 127.0.0.1
                </p>
                <p className="text-zinc-400">
                  <span className="text-emerald-400">nsh</span> {PROFILE.version}{' '}
                  <span className="text-zinc-500">(xterm-256color)</span> · Type{' '}
                  <span className="text-zinc-200">help</span>,{' '}
                  <span className="text-zinc-200">Tab</span> to autocomplete, or{' '}
                  <span className="text-zinc-200">gh</span> for repos.
                </p>
              </div>
            )}

            {/* Command blocks */}
            {entries.map((entry) => (
              <div key={entry.id} className="group space-y-1">
                {entry.command !== 'welcome' && (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-0 text-[12px]">
                      <span className="hidden text-emerald-400 sm:inline">
                        nilesh@nileshterminal
                      </span>
                      <span className="hidden text-zinc-400 sm:inline">:</span>
                      <span className="text-sky-400">{entry.prompt}</span>
                      <span
                        className={`mr-2 ${entry.failed ? 'text-rose-400' : 'text-emerald-400'}`}
                      >
                        $
                      </span>
                      <span className="break-all text-zinc-50">{entry.command}</span>
                    </div>
                    {!isTouch && entry.command && (
                      <div className="flex shrink-0 items-center gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                        <span className="text-[10px] text-zinc-500 tabular-nums">
                          {entry.timestamp}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyEntry(entry);
                          }}
                          aria-label="Copy command output"
                          title="Copy block"
                          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200"
                        >
                          {copiedId === entry.id ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {entry.lines.length > 0 && (
                  <div className="space-y-0.5 pl-4">
                    {entry.lines.map((line, i) => (
                      <pre
                        key={i}
                        className={`whitespace-pre-wrap break-words font-mono text-[11.5px] leading-5 sm:text-[12px] ${toneClass(line.tone)}`}
                      >
                        {renderLinkedText(line.text)}
                      </pre>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Interactive picker: strictly keyboard-only on desktop, tappable on mobile/touch */}
            {picker && (
              <div
                ref={pickerRef}
                tabIndex={0}
                onKeyDown={handlePickerKeyDown}
                role="listbox"
                aria-label={picker.title}
                className="mt-2 rounded-lg border border-white/[0.1] bg-[#08080b] p-2 outline-none focus:border-emerald-400/70"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 px-2 text-[11px]">
                  <span className="font-medium text-emerald-400">{picker.title}</span>
                  <span className="text-[10.5px] text-zinc-400">{picker.hint}</span>
                </div>
                <ul className="space-y-0.5">
                  {picker.items.map((item, idx) => {
                    const selected = idx === picker.index;
                    return (
                      <li key={item.id}>
                        {isTouch ? (
                          <button
                            type="button"
                            onClick={item.onSelect}
                            className={`flex w-full items-center justify-between gap-3 rounded px-2 py-2 text-left text-[11.5px] transition-colors ${
                              selected
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'text-zinc-200 active:bg-zinc-900'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={`w-3 shrink-0 ${
                                  selected ? 'text-emerald-400' : 'text-transparent'
                                }`}
                              >
                                ❯
                              </span>
                              <span className="text-[10.5px] text-zinc-400 tabular-nums">
                                {idx + 1}.
                              </span>
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.meta && (
                              <span className="shrink-0 text-[10.5px] text-zinc-400">
                                {item.meta}
                              </span>
                            )}
                          </button>
                        ) : (
                          <div
                            role="option"
                            aria-selected={selected}
                            className={`pointer-events-none flex w-full select-none items-center justify-between gap-3 rounded px-2 py-1.5 text-[11.5px] ${
                              selected
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'text-zinc-200'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={`w-3 shrink-0 ${
                                  selected ? 'text-emerald-400' : 'text-transparent'
                                }`}
                              >
                                ❯
                              </span>
                              <span className="text-[10.5px] text-zinc-400 tabular-nums">
                                {idx + 1}.
                              </span>
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.meta && (
                              <span className="shrink-0 text-[10.5px] text-zinc-400">
                                {item.meta}
                              </span>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Active inline Linux prompt with ghost autosuggestions */}
            {!picker && (
              <div className="flex items-center pt-0.5 text-[12px]">
                <span className="hidden shrink-0 text-emerald-400 sm:inline">
                  nilesh@nileshterminal
                </span>
                <span className="hidden shrink-0 text-zinc-400 sm:inline">:</span>
                <span className="shrink-0 text-sky-400">{cwd}</span>
                <span
                  className={`mr-2 shrink-0 ${lastFailed ? 'text-rose-400' : 'text-emerald-400'}`}
                >
                  $
                </span>
                <div className="relative min-w-0 flex-1">
                  {suggestion && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre font-mono text-[12px] leading-5 text-zinc-600 sm:text-[12.5px]"
                    >
                      <span className="invisible">{input}</span>
                      {suggestion.slice(input.length)}
                    </span>
                  )}
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    aria-label="Terminal command input"
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="relative z-10 w-full bg-transparent font-mono text-[12px] leading-5 text-zinc-50 caret-emerald-400 focus:outline-none sm:text-[12.5px]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slim tmux-style status bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#131318] px-3.5 py-2 text-[10.5px] text-zinc-400 select-none">
          <div className="flex flex-wrap items-center gap-1.5">
            {HINT_COMMANDS.map((cmd) =>
              isTouch ? (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    setPicker(null);
                    runCommand(cmd);
                  }}
                  className="pressable rounded border border-zinc-700/80 bg-zinc-900/70 px-2 py-0.5 text-[10.5px] text-zinc-200 active:bg-zinc-800"
                >
                  {cmd}
                </button>
              ) : (
                <span
                  key={cmd}
                  className="pointer-events-none rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-zinc-300"
                >
                  {cmd}
                </span>
              ),
            )}
            {!isTouch && (
              <span className="ml-1.5 hidden text-[10px] text-zinc-500 md:inline">
                Tab complete · ↑↓ history · Esc close
              </span>
            )}
          </div>
          <div className="hidden items-center gap-2.5 text-[10px] text-zinc-500 tabular-nums sm:flex">
            <span>{picker ? 'MENU' : lastFailed ? 'EXIT 1' : 'READY'}</span>
            <span>·</span>
            <span>UTF-8</span>
            <span>·</span>
            <span>
              {termSize.cols}×{termSize.rows}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
