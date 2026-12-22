import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  CREDENTIALS,
  EDUCATION,
  EVENTS,
  NOTES,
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
  tone?: 'default' | 'muted' | 'accent' | 'error' | 'head';
}

interface TerminalEntry {
  id: number;
  prompt: string;
  command: string;
  lines: TerminalLine[];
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

const COMMAND_LIST = [
  'help',
  'whoami',
  'pwd',
  'ls',
  'cd',
  'cat',
  'projects',
  'github',
  'gh',
  'repos',
  'skills',
  'stack',
  'timeline',
  'education',
  'events',
  'certs',
  'notes',
  'contact',
  'socials',
  'resume',
  'theme',
  'goto',
  'neofetch',
  'uname',
  'date',
  'echo',
  'history',
  'open',
  'clear',
  'exit',
];

const QUICK_CHIPS = ['help', 'github', 'projects', 'neofetch', 'theme', 'contact'];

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
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState<'~' | '~/projects' | '~/about' | '~/notes'>('~');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [picker, setPicker] = useState<ActivePicker | null>(null);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      prompt: '~',
      command: 'welcome',
      lines: [
        { text: `${PROFILE.domain} — interactive shell (${PROFILE.version})`, tone: 'head' },
        {
          text: 'Try `github` or `projects` for keyboard picker menus (↑/↓ + Enter), `help` for all commands.',
          tone: 'muted',
        },
      ],
    },
  ]);

  const { rendered, visible } = useAnimatedPresence(open, 280);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (picker) pickerRef.current?.focus();
      else inputRef.current?.focus();
    }, 100);
    return () => window.clearTimeout(t);
  }, [open, picker]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // Ctrl+L clears screen inside terminal just like bash
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setEntries([]);
        return;
      }
      if (e.key === 'Escape') {
        if (picker) {
          e.preventDefault();
          e.stopPropagation();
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
  }, [entries, open, picker]);

  if (!rendered) return null;

  const state = visible ? 'open' : 'closed';

  const pushEntry = (command: string, lines: TerminalLine[], promptOverride?: string) => {
    setEntries((prev) => [
      ...prev,
      { id: idRef.current++, prompt: promptOverride ?? cwd, command, lines },
    ]);
  };

  const openProjectActions = (
    proj: {
      title: string;
      slug?: string;
      summary?: string;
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
        meta: proj.repoUrl.replace('https://', ''),
        onSelect: () => {
          window.open(proj.repoUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`open ${proj.title}`, [{ text: `opened ${proj.repoUrl}`, tone: 'accent' }]);
          setPicker(null);
        },
      },
    ];

    if (proj.slug) {
      items.push({
        id: 'modal',
        label: 'Inspect project card modal',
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
        label: 'Open live demo',
        meta: proj.liveUrl.replace('https://', '').slice(0, 34),
        onSelect: () => {
          window.open(proj.liveUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`open ${proj.title} (live)`, [
            { text: `opened ${proj.liveUrl}`, tone: 'accent' },
          ]);
          setPicker(null);
        },
      });
    }

    if (proj.videoUrl) {
      items.push({
        id: 'video',
        label: 'Watch YouTube demo video',
        meta: 'youtube',
        onSelect: () => {
          window.open(proj.videoUrl, '_blank', 'noopener,noreferrer');
          pushEntry(`open ${proj.title} (demo)`, [
            { text: `opened ${proj.videoUrl}`, tone: 'accent' },
          ]);
          setPicker(null);
        },
      });
    }

    if (parentPicker) {
      items.push({
        id: 'back',
        label: '← Back to list',
        meta: 'Esc',
        onSelect: () => setPicker(parentPicker),
      });
    }

    setPicker({
      title: proj.title,
      hint: '↑/↓ or j/k move · Enter select · Esc back',
      items,
      index: 0,
      parent: parentPicker,
    });
  };

  const openGithubPicker = (cmdText: string) => {
    pushEntry(cmdText, [
      {
        text: `github/@${PROFILE.username} (${stats.isLive ? 'live' : 'snapshot'}) — ${stats.total.toLocaleString()} contribs/yr · ${stats.streak}d streak`,
        tone: 'accent',
      },
      { text: 'Use ↑/↓ + Enter to pick a repository:', tone: 'muted' },
    ]);

    const repoPicker: ActivePicker = {
      title: `github/@${PROFILE.username} — repositories`,
      hint: '↑/↓ or j/k move · 1–9 jump · Enter choose · Esc cancel',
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
          pushEntry('open github', [{ text: `opened ${PROFILE.githubUrl}`, tone: 'accent' }]);
          setPicker(null);
        },
      },
    ];

    setPicker(repoPicker);
  };

  const openProjectsPicker = (cmdText: string) => {
    pushEntry(cmdText, [
      {
        text: `projects (${PROJECTS.length}) — select with ↑/↓ + Enter:`,
        tone: 'head',
      },
    ]);

    const projPicker: ActivePicker = {
      title: '~/projects — hackathon builds',
      hint: '↑/↓ or j/k move · 1–6 jump · Enter choose · Esc cancel',
      index: 0,
      items: [],
    };

    projPicker.items = PROJECTS.map((p) => ({
      id: p.slug,
      label: `${p.title}`,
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

  const applyThemeArg = (arg: string, cmdText: string) => {
    if (arg === 'light' || arg === 'dark') {
      const root = document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(arg);
      try {
        localStorage.setItem('nileshterminal-theme', arg);
      } catch {
        // ignore storage errors
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', arg === 'dark' ? '#09090b' : '#f7f7f4');
      onSetTheme(arg);
      pushEntry(cmdText, [{ text: `theme switched to ${arg}`, tone: 'accent' }]);
      return;
    }

    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(next);
    try {
      localStorage.setItem('nileshterminal-theme', next);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#09090b' : '#f7f7f4');
    onSetTheme(next);
    pushEntry(cmdText, [
      { text: `theme toggled: ${theme} -> ${next} (tip: theme light | dark)`, tone: 'accent' },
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

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ').trim();
    const argLower = arg.toLowerCase();

    switch (cmd) {
      case 'clear':
      case 'cls':
        setEntries([]);
        return;

      case 'exit':
      case 'quit':
        setPicker(null);
        onClose();
        return;

      case 'pwd':
        pushEntry(trimmed, [{ text: `/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}` }]);
        return;

      case 'cd': {
        if (!argLower || argLower === '~' || argLower === '/home/nilesh') {
          setCwd('~');
          pushEntry(trimmed, []);
          return;
        }
        if (argLower === '..' || argLower === '../') {
          setCwd('~');
          pushEntry(trimmed, []);
          return;
        }
        const cleaned = argLower.replace(/^~\//, '').replace(/\/$/, '');
        if (cleaned === 'projects' || cleaned === 'about' || cleaned === 'notes') {
          setCwd(`~/${cleaned}` as typeof cwd);
          pushEntry(trimmed, []);
          return;
        }
        pushEntry(trimmed, [
          { text: `cd: ${arg}: No such file or directory`, tone: 'error' },
        ]);
        return;
      }

      case 'ls': {
        const showLong = argLower.includes('-l');
        if (cwd === '~/projects') {
          pushEntry(trimmed, [
            ...PROJECTS.map((p) => ({
              text: showLong
                ? `-rw-r--r--  nilesh  ${p.year.padEnd(8, ' ')}  ${p.slug}.md`
                : `${p.slug}.md`,
              tone: 'default' as const,
            })),
          ]);
          return;
        }
        if (cwd === '~/about') {
          pushEntry(trimmed, [
            { text: 'bio.txt' },
            { text: 'education.txt' },
            { text: 'highlights.txt' },
            { text: 'certs.txt' },
            { text: 'events.txt' },
          ]);
          return;
        }
        if (cwd === '~/notes') {
          pushEntry(trimmed, NOTES.map((n) => ({ text: `[${n.source}] ${n.title}` })));
          return;
        }
        pushEntry(trimmed, [
          {
            text: showLong
              ? [
                  'drwxr-xr-x  nilesh  projects/',
                  'drwxr-xr-x  nilesh  about/',
                  'drwxr-xr-x  nilesh  notes/',
                  '-rw-r--r--  nilesh  README.md',
                  '-rw-r--r--  nilesh  skills.txt',
                  '-rw-r--r--  nilesh  contact.txt',
                ].join('\n')
              : 'projects/  about/  notes/  README.md  skills.txt  contact.txt',
          },
        ]);
        return;
      }

      case 'help':
        pushEntry(trimmed, [
          { text: 'interactive menus (↑/↓ + Enter):', tone: 'head' },
          { text: '  github       browse & open GitHub repos (alias: gh, repos)' },
          { text: '  projects     browse, inspect & open hackathon builds' },
          { text: 'navigation & files:', tone: 'head' },
          { text: '  pwd | cd | ls [-la] | cat <file|slug>' },
          { text: '  goto <tab>   jump to home | projects | activity | about' },
          { text: '  theme [l|d]  switch light / dark theme live' },
          { text: 'info:', tone: 'head' },
          { text: '  whoami | skills | education | timeline | events | certs | notes | contact | resume | neofetch' },
          { text: 'shell:', tone: 'head' },
          { text: '  date | uname -a | echo <msg> | history | open <target> | clear (Ctrl+L) | exit' },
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

      case 'projects':
      case 'select':
        openProjectsPicker(trimmed);
        return;

      case 'github':
      case 'gh':
      case 'repos':
        openGithubPicker(trimmed);
        return;

      case 'cat': {
        if (!argLower) {
          pushEntry(trimmed, [
            { text: 'usage: cat <README.md|skills.txt|contact.txt|bio.txt|clearhale...>', tone: 'muted' },
          ]);
          return;
        }
        const key = argLower.replace(/\.md$|\.txt$/, '');
        if (key === 'readme' || key === 'bio') {
          pushEntry(trimmed, [
            { text: `# ${PROFILE.name}`, tone: 'accent' },
            ...PROFILE.aboutParagraphs.map((t) => ({ text: t })),
          ]);
          return;
        }
        if (key === 'skills' || key === 'stack') {
          pushEntry(
            trimmed,
            STACK.map((g) => ({ text: `${g.category.padEnd(13, ' ')} ${g.items.join(', ')}` })),
          );
          return;
        }
        if (key === 'contact' || key === 'socials') {
          pushEntry(
            trimmed,
            SOCIALS.map((s) => ({
              text: `${s.label.padEnd(10, ' ')} ${s.href.replace('mailto:', '')}`,
            })),
          );
          return;
        }
        if (key === 'education') {
          pushEntry(
            trimmed,
            EDUCATION.map((e) => ({
              text: `${e.period.padEnd(21, ' ')} ${e.institution} — ${e.credential}`,
            })),
          );
          return;
        }
        if (key === 'highlights' || key === 'timeline') {
          pushEntry(
            trimmed,
            TIMELINE.map((t) => ({ text: `${t.date.padEnd(13, ' ')} ${t.title} — ${t.role}` })),
          );
          return;
        }
        if (key === 'certs' || key === 'certifications') {
          pushEntry(
            trimmed,
            CREDENTIALS.map((c) => ({
              text: `${c.date.padEnd(10, ' ')} ${c.title} (${c.issuer})`,
            })),
          );
          return;
        }
        if (key === 'events') {
          pushEntry(
            trimmed,
            EVENTS.map((ev) => ({ text: `${ev.date.padEnd(10, ' ')} ${ev.title} — ${ev.detail}` })),
          );
          return;
        }
        const match = PROJECTS.find(
          (p) => p.slug === key || p.title.toLowerCase().includes(key),
        );
        if (!match) {
          pushEntry(trimmed, [
            { text: `cat: ${arg}: No such file or project`, tone: 'error' },
          ]);
          return;
        }
        pushEntry(trimmed, [
          { text: `${match.title} (${match.year})`, tone: 'accent' },
          { text: match.summary },
          { text: `stack: ${match.stack.join(', ')}`, tone: 'muted' },
          { text: `repo:  ${match.repoUrl}`, tone: 'muted' },
          ...(match.liveUrl ? [{ text: `live:  ${match.liveUrl}`, tone: 'muted' as const }] : []),
        ]);
        return;
      }

      case 'skills':
      case 'stack':
        pushEntry(trimmed, [
          { text: 'stack:', tone: 'head' },
          ...STACK.map((g) => ({
            text: `  ${g.category.padEnd(13, ' ')} ${g.items.join(', ')}`,
          })),
        ]);
        return;

      case 'timeline':
      case 'education':
        pushEntry(trimmed, [
          { text: 'education:', tone: 'head' },
          ...EDUCATION.map((e) => ({
            text: `  ${e.period.padEnd(21, ' ')} ${e.institution} — ${e.credential}`,
          })),
          { text: 'achievements & programs:', tone: 'head' },
          ...TIMELINE.map((t) => ({
            text: `  ${t.date.padEnd(21, ' ')} ${t.title} — ${t.role}`,
          })),
        ]);
        return;

      case 'events':
        pushEntry(trimmed, [
          { text: 'community & visits:', tone: 'head' },
          ...EVENTS.map((ev) => ({
            text: `  ${ev.date.padEnd(10, ' ')} ${ev.title} — ${ev.detail}`,
          })),
        ]);
        return;

      case 'certs':
      case 'certifications':
        pushEntry(trimmed, [
          { text: `certifications (${CREDENTIALS.length}):`, tone: 'head' },
          ...CREDENTIALS.map((c) => ({
            text: `  ${c.date.padEnd(10, ' ')} ${c.title} (${c.issuer})`,
          })),
        ]);
        return;

      case 'notes':
        pushEntry(trimmed, [
          { text: 'notes & demos:', tone: 'head' },
          ...NOTES.map((n) => ({ text: `  [${n.source}] ${n.title}` })),
        ]);
        return;

      case 'contact':
      case 'socials':
        pushEntry(trimmed, [
          { text: 'connect:', tone: 'head' },
          ...SOCIALS.map((s) => ({
            text: `  ${s.label.padEnd(10, ' ')} ${s.href.replace('mailto:', '')}`,
          })),
        ]);
        return;

      case 'resume':
      case 'cv':
        pushEntry(trimmed, [{ text: 'opening resume preview...', tone: 'accent' }]);
        onClose();
        onOpenResume();
        return;

      case 'theme':
        applyThemeArg(argLower, trimmed);
        return;

      case 'goto': {
        const tabs: TabId[] = ['home', 'projects', 'activity', 'about'];
        if (tabs.includes(argLower as TabId)) {
          onSwitchTab(argLower as TabId);
          pushEntry(trimmed, [{ text: `navigated to #${argLower}`, tone: 'accent' }]);
          onClose();
          return;
        }
        pushEntry(trimmed, [
          { text: 'usage: goto <home|projects|activity|about>', tone: 'muted' },
        ]);
        return;
      }

      case 'date':
        pushEntry(trimmed, [
          {
            text: new Date().toLocaleString('en-IN', {
              timeZone: PROFILE.timezone,
              dateStyle: 'full',
              timeStyle: 'medium',
            }) + ' IST',
          },
        ]);
        return;

      case 'uname':
        pushEntry(trimmed, [
          { text: 'nileshterminal 1.0.0 web-x86_64 React/Vite Vercel' },
        ]);
        return;

      case 'echo':
        pushEntry(trimmed, [{ text: arg }]);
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
          { text: ' |  \\| | | |    role:   BCA Student · AI Builder' },
          { text: ' | |\\  | | |    loc:    Nagpur, India' },
          { text: ' |_| \\_| |_|    host:   Vercel' },
          { text: `                github: ${stats.total.toLocaleString()} contribs / yr` },
          { text: `                theme:  ${theme}` },
          { text: `                shell:  nileshterminal ${PROFILE.version}`, tone: 'muted' },
        ]);
        return;

      case 'open': {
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
        pushEntry(trimmed, [{ text: `open: unknown target "${arg}"`, tone: 'error' }]);
        return;
      }

      default:
        pushEntry(trimmed, [
          { text: `command not found: ${cmd}. Try \`help\`.`, tone: 'error' },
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
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const raw = input.trimStart();
      if (!raw) return;
      const parts = raw.split(/\s+/);
      if (parts.length === 1) {
        const match = COMMAND_LIST.find((c) => c.startsWith(parts[0].toLowerCase()));
        if (match) setInput(match);
        return;
      }
      const verb = parts[0].toLowerCase();
      const partial = (parts[1] ?? '').toLowerCase();
      if (verb === 'cat' || verb === 'open') {
        const candidates = [
          ...PROJECTS.map((p) => p.slug),
          'README.md',
          'skills.txt',
          'contact.txt',
          'bio.txt',
          'education.txt',
          'certs.txt',
          'events.txt',
          'github',
          'linkedin',
          'dev',
        ];
        const found = candidates.find((c) => c.toLowerCase().startsWith(partial));
        if (found) setInput(`${verb} ${found}`);
      } else if (verb === 'cd') {
        const dirs = ['projects', 'about', 'notes', '..'];
        const found = dirs.find((d) => d.startsWith(partial));
        if (found) setInput(`cd ${found}`);
      } else if (verb === 'goto') {
        const tabs = ['home', 'projects', 'activity', 'about'];
        const found = tabs.find((t) => t.startsWith(partial));
        if (found) setInput(`goto ${found}`);
      } else if (verb === 'theme') {
        const modes = ['light', 'dark'];
        const found = modes.find((m) => m.startsWith(partial));
        if (found) setInput(`theme ${found}`);
      }
    }
  };

  const toneClass = (tone?: TerminalLine['tone']) => {
    switch (tone) {
      case 'accent':
        return 'text-emerald-400';
      case 'head':
        return 'text-zinc-100';
      case 'error':
        return 'text-rose-400';
      case 'muted':
        return 'text-zinc-500';
      default:
        return 'text-zinc-300';
    }
  };

  return (
    <div
      data-state={state}
      className="no-print modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-[11vh] backdrop-blur-md dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive portfolio terminal"
    >
      <div
        data-state={state}
        className="modal-panel flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e] shadow-2xl shadow-black/90"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal window chrome */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-2.5 text-[11px] text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500/85" />
            <span>
              nilesh@{PROFILE.domain}:{cwd}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="pressable flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollback */}
        <div
          ref={scrollRef}
          onClick={() => {
            if (picker) pickerRef.current?.focus();
            else inputRef.current?.focus();
          }}
          className="h-[320px] overflow-y-auto px-4 py-3 text-xs leading-5 sm:h-[360px]"
        >
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.command !== 'welcome' && (
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="text-[11px] text-zinc-600">{entry.prompt}</span>
                    <span className="text-emerald-500">❯</span>
                    <span className="text-zinc-100">{entry.command}</span>
                  </div>
                )}
                {entry.lines.length > 0 && (
                  <div className="space-y-0.5 pl-4">
                    {entry.lines.map((line, i) => (
                      <pre
                        key={i}
                        className={`whitespace-pre-wrap break-words font-mono text-[11.5px] leading-5 ${toneClass(line.tone)}`}
                      >
                        {line.text}
                      </pre>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Interactive keyboard-driven picker menu (fzf / CLI menu style) */}
            {picker && (
              <div
                ref={pickerRef}
                tabIndex={0}
                onKeyDown={handlePickerKeyDown}
                role="listbox"
                aria-label={picker.title}
                className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/90 p-2 outline-none focus:border-emerald-500/50"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 px-2 text-[11px]">
                  <span className="font-medium text-emerald-400">{picker.title}</span>
                  <span className="text-[10.5px] text-zinc-600">{picker.hint}</span>
                </div>
                <ul className="space-y-0.5">
                  {picker.items.map((item, idx) => {
                    const selected = idx === picker.index;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setPicker({ ...picker, index: idx })}
                          onClick={item.onSelect}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded px-2 py-1.5 text-left text-[11.5px] transition-colors ${
                            selected
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'text-zinc-300 hover:bg-zinc-900'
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
                            <span className="text-[10.5px] text-zinc-600 tabular-nums">
                              {idx + 1}.
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.meta && (
                            <span className="shrink-0 text-[10.5px] text-zinc-500">
                              {item.meta}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Prompt input (dimmed politely while keyboard picker is active) */}
        <div className="flex items-center gap-2 border-t border-zinc-800/80 px-4 py-2.5 text-xs">
          <span className="text-[11px] text-zinc-600">{cwd}</span>
          <span className="text-emerald-500">❯</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            disabled={Boolean(picker)}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={
              picker
                ? 'use ↑/↓ + Enter to select (Esc to cancel menu)...'
                : 'type a command (github, projects, ls, cd projects, help)...'
            }
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none disabled:opacity-50"
          />
        </div>

        {/* Quick clickable hints */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/60 bg-zinc-950/70 px-4 py-2">
          {QUICK_CHIPS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                setPicker(null);
                runCommand(cmd);
              }}
              className="pressable cursor-pointer rounded border border-zinc-800/90 px-2 py-0.5 text-[10.5px] text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-emerald-400"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
