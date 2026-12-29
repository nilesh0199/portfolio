import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2, Plus, Terminal, Trash2, X } from 'lucide-react';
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
  promptKind?: 'ps1' | 'ps2';
  promptLines?: PromptSegment[][];
  command: string;
  lines: TerminalLine[];
  failed?: boolean;
  timestamp: string;
}

interface PromptSegment {
  text: string;
  tone: 'user' | 'cwd' | 'symbol' | 'muted' | 'plain';
  color?: string;
  bold?: boolean;
}

interface TerminalSession {
  id: number;
  tty: number;
  cwd: DirKey;
  prevCwd: DirKey;
  entries: TerminalEntry[];
  showBanner: boolean;
  input: string;
  historyIdx: number;
  multilineBuf: string | null;
  picker: ActivePicker | null;
}

const DEFAULT_USER = 'guest';
const DEFAULT_PS1 = '\\u@\\h:\\w\\$ ';
const DEFAULT_PS2 = '> ';
const DEFAULT_PS3 = '#? ';
const DEFAULT_ALIASES: Record<string, string> = {
  ll: 'ls -la',
  la: 'ls -a',
  '..': 'cd ..',
};
const MAX_TABS = 5;

const STORAGE_KEYS = {
  user: 'nileshterminal-user',
  ps1: 'nileshterminal-ps1',
  ps2: 'nileshterminal-ps2',
  ps3: 'nileshterminal-ps3',
  aliases: 'nileshterminal-aliases',
  history: 'nileshterminal-history',
} as const;

function createSession(id: number, tty: number): TerminalSession {
  return {
    id,
    tty,
    cwd: '~',
    prevCwd: '~',
    entries: [],
    showBanner: true,
    input: '',
    historyIdx: -1,
    multilineBuf: null,
    picker: null,
  };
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
  'export',
  'unset',
  'alias',
  'unalias',
  'source',
  'reset',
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
    '  -a   show hidden dotfiles (.bashrc, .gitconfig, .profile, .theme)',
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
  export: [
    'NAME',
    '  export - set shell prompt and session variables',
    'SYNOPSIS',
    "  export PS1='\\u@\\h:\\w\\$ '   |   PS1='...'   |   unset PS1",
    "  export PS2='> '             |   export PS3='#? '   |   export USER=alice",
    'ESCAPES (PS1 / PS2 / PS3)',
    '  \\u  user      \\h  short host   \\H  full host   \\w  cwd   \\W  base dir',
    '  \\$  $ symbol  \\t  24h time     \\T  12h time    \\d  date  \\n  newline',
    '  \\[\\e[36m\\]  cyan   \\[\\e[33m\\]  yellow   \\[\\e[35m\\]  magenta   \\[\\e[0m\\]  reset',
  ],
  unset: [
    'NAME',
    '  unset - reset PS1, PS2, PS3, or USER back to default',
    'SYNOPSIS',
    '  unset <PS1|PS2|PS3|USER>',
  ],
  alias: [
    'NAME',
    '  alias - list or define command shortcuts',
    'SYNOPSIS',
    "  alias   |   alias name='command'",
    'EXAMPLES',
    "  alias ll='ls -la'   alias me='neofetch'   unalias me",
  ],
  unalias: [
    'NAME',
    '  unalias - remove defined command aliases',
    'SYNOPSIS',
    '  unalias <name>   |   unalias -a',
  ],
  source: [
    'NAME',
    '  source - reload ~/.bashrc configuration',
    'SYNOPSIS',
    '  source ~/.bashrc   |   . ~/.bashrc',
  ],
  reset: [
    'NAME',
    '  reset - clear scrollback and reinitialize current tty',
  ],
};

const HELP_TOPICS: Record<string, { usage: string; lines: string[] }> = {
  help: {
    usage: 'help [-s] [pattern]',
    lines: [
      'Display information about builtin commands.',
      '  -s        output only a short usage synopsis for each topic',
      '  <cmd>     show detailed help for a specific command (or run `<cmd> --help`)',
    ],
  },
  cd: {
    usage: 'cd [dir | ~ | home | .. | -]',
    lines: [
      'Change the shell working directory.',
      '  ~ , home , /home , ..   return to home (~)',
      '  -                       switch to the previous directory',
      '  projects | about | notes  open a subdirectory',
    ],
  },
  ls: {
    usage: 'ls [-a] [-l] [-la] [dir]',
    lines: [
      'List information about files and directories.',
      '  -a   include dotfiles (.bashrc, .gitconfig, .profile, .theme)',
      '  -l   use a long listing format with permissions and dates',
    ],
  },
  pwd: {
    usage: 'pwd',
    lines: ['Print the full pathname of the current working directory.'],
  },
  tree: {
    usage: 'tree',
    lines: ['List portfolio directories and files in a tree-like format.'],
  },
  cat: {
    usage: 'cat <file | slug>',
    lines: [
      'Print file contents to standard output.',
      'Examples: cat README.md | cat ~/.bashrc | cat clearhale',
    ],
  },
  grep: {
    usage: 'grep <pattern>',
    lines: ['Search projects, stack, timeline, certifications, and notes.'],
  },
  find: {
    usage: 'find [query]',
    lines: ['List files whose path contains the given substring.'],
  },
  export: {
    usage: "export [NAME=VALUE]",
    lines: [
      'Set prompt or session variables persisted across sessions.',
      "  export PS1='\\u@\\h:\\w\\$ '   primary prompt (supports \\u \\h \\H \\w \\W \\$ \\t \\T \\d \\n)",
      "  export PS2='> '             continuation prompt (trailing \\ or unclosed quote)",
      "  export PS3='#? '            interactive menu prompt (gh / projects)",
      '  export USER=<name>          change session username (default: guest)',
      '  ANSI colors in PS1–PS3: \\[\\e[31m\\]–\\[\\e[36m\\], \\[\\e[1m\\], \\[\\e[0m\\]',
    ],
  },
  unset: {
    usage: 'unset <PS1 | PS2 | PS3 | USER>',
    lines: ['Reset a prompt or session variable back to its default value.'],
  },
  alias: {
    usage: "alias [name[='value']]",
    lines: [
      'List or define shell command aliases.',
      "Defaults: ll='ls -la', la='ls -a', ..='cd ..'",
      "Example: alias me='neofetch'",
    ],
  },
  unalias: {
    usage: 'unalias [-a] <name>',
    lines: [
      'Remove a defined command alias.',
      '  -a   reset aliases back to defaults',
    ],
  },
  source: {
    usage: 'source [~/.bashrc]   |   . ~/.bashrc',
    lines: ['Reload ~/.bashrc prompt variables and aliases into the active shell.'],
  },
  env: {
    usage: 'env | printenv',
    lines: ['Display current environment variables (USER, PS1, PS2, PS3, SHELL, OSTYPE, THEME).'],
  },
  echo: {
    usage: 'echo [text | $VAR]',
    lines: [
      'Write arguments to standard output, expanding $VAR unless single-quoted.',
      'Supports multiline PS2 continuation on unclosed quotes or trailing \\.',
    ],
  },
  history: {
    usage: 'history [-c]',
    lines: [
      'Display saved command history (last 50 entries; recall with ↑/↓).',
      '  -c   clear all saved command history',
    ],
  },
  reset: {
    usage: 'reset',
    lines: ['Reinitialize the current terminal tab (clears scrollback and restores banner).'],
  },
  clear: {
    usage: 'clear   (shortcut: Ctrl+L)',
    lines: ['Clear the current tab scrollback buffer.'],
  },
  exit: {
    usage: 'exit | quit   (shortcut: Ctrl+D on empty line)',
    lines: ['Close the current tab, or close the terminal if it is the last tab.'],
  },
  gh: {
    usage: 'gh [repo list | repo view <name> | repo open <name> | status]',
    lines: ['Browse and open GitHub repositories using an interactive PS3 menu.'],
  },
  projects: {
    usage: 'projects | select',
    lines: ['Open an interactive PS3 menu to inspect or launch hackathon builds.'],
  },
  goto: {
    usage: 'goto <home | projects | activity | about>',
    lines: ['Navigate to a portfolio page tab and close the terminal.'],
  },
  theme: {
    usage: 'theme [set <light|dark> | toggle]',
    lines: ['Switch or toggle the portfolio color theme.'],
  },
  resume: {
    usage: 'resume | cv',
    lines: ['Open the PDF resume.'],
  },
  whoami: {
    usage: 'whoami | about',
    lines: ["Display Nilesh H. Thipe's developer profile summary."],
  },
  id: {
    usage: 'id',
    lines: ['Print real user and group IDs for the active session user.'],
  },
  hostname: {
    usage: 'hostname',
    lines: ['Print the host domain name (nileshterminal.dev).'],
  },
  uname: {
    usage: 'uname [-a | -r]',
    lines: [
      'Print Linux kernel and system information.',
      '  -r   kernel release only',
      '  -a   all system information',
    ],
  },
  uptime: {
    usage: 'uptime',
    lines: ['Show session uptime, active tty count, and load averages.'],
  },
  date: {
    usage: 'date',
    lines: ['Print the current date and time in IST (Asia/Kolkata).'],
  },
  neofetch: {
    usage: 'neofetch',
    lines: ['Display system summary alongside ASCII logo (os, kernel, tty, size, shell).'],
  },
  man: {
    usage: 'man <cmd>',
    lines: ['Format and display the manual page for a command.'],
  },
  open: {
    usage: 'open | xdg-open <project-slug | github | linkedin | x | dev>',
    lines: ['Open a project menu or external profile link in a new tab.'],
  },
};

HELP_TOPICS.ps1 = HELP_TOPICS.export;
HELP_TOPICS.ps2 = HELP_TOPICS.export;
HELP_TOPICS.ps3 = HELP_TOPICS.export;
HELP_TOPICS['xdg-open'] = HELP_TOPICS.open;
HELP_TOPICS.printenv = HELP_TOPICS.env;
HELP_TOPICS.quit = HELP_TOPICS.exit;
HELP_TOPICS.about = HELP_TOPICS.whoami;
HELP_TOPICS.cv = HELP_TOPICS.resume;
HELP_TOPICS['.'] = HELP_TOPICS.source;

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
  '.bashrc',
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

function readStoredString(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredString(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // ignore storage quota errors
  }
}

function readStoredHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 50) : [];
  } catch {
    return [];
  }
}

function readStoredAliases(): Record<string, string> {
  if (typeof window === 'undefined') return { ...DEFAULT_ALIASES };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.aliases);
    if (!raw) return { ...DEFAULT_ALIASES };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const clean: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && /^[a-zA-Z0-9._-]+$/.test(k)) clean[k] = v.slice(0, 80);
      }
      return clean;
    }
    return { ...DEFAULT_ALIASES };
  } catch {
    return { ...DEFAULT_ALIASES };
  }
}

function writeStoredAliases(aliases: Record<string, string>) {
  try {
    localStorage.setItem(STORAGE_KEYS.aliases, JSON.stringify(aliases));
  } catch {
    // ignore storage errors
  }
}

const ANSI_COLORS: Record<string, string> = {
  '30': 'text-zinc-700',
  '31': 'text-rose-400',
  '32': 'text-emerald-400',
  '33': 'text-amber-300',
  '34': 'text-sky-400',
  '35': 'text-fuchsia-400',
  '36': 'text-cyan-400',
  '37': 'text-zinc-100',
  '90': 'text-zinc-500',
  '91': 'text-rose-300',
  '92': 'text-emerald-300',
  '93': 'text-amber-200',
  '94': 'text-sky-300',
  '95': 'text-fuchsia-300',
  '96': 'text-cyan-300',
  '97': 'text-white',
};

function stripOuterQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"')))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseVarAssignment(input: string): { name: 'PS1' | 'PS2' | 'PS3' | 'USER'; value: string } | null {
  const match = input.match(/^(?:export\s+)?(PS1|PS2|PS3|USER)=(.*)$/);
  if (!match) return null;
  const name = match[1] as 'PS1' | 'PS2' | 'PS3' | 'USER';
  const value = stripOuterQuotes(match[2]).slice(0, 80);
  return { name, value };
}

function needsContinuation(buffer: string): 'backslash' | 'single' | 'double' | null {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  for (let i = 0; i < buffer.length; i++) {
    const ch = buffer[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && !inSingle) {
      escaped = true;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    }
  }
  if (inSingle) return 'single';
  if (inDouble) return 'double';
  if (escaped) return 'backslash';
  return null;
}

function formatShortDate(ms: number): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PROFILE.timezone,
    weekday: 'short',
    month: 'short',
    day: '2-digit',
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('weekday')} ${get('month')} ${get('day')}`;
}

function format12hTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('en-US', {
    timeZone: PROFILE.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).replace(/\s?[AP]M$/i, '');
}

function expandPrompt(
  template: string,
  ctx: { user: string; cwd: string },
): PromptSegment[][] {
  const shortHost = PROFILE.domain.split('.')[0] ?? 'nileshterminal';
  const baseDir = ctx.cwd === '~' ? '~' : ctx.cwd.split('/').pop() ?? ctx.cwd;
  const now = Date.now();
  const lines: PromptSegment[][] = [[]];
  let activeColor: string | undefined;
  let activeBold = false;

  const pushSeg = (text: string, tone: PromptSegment['tone']) => {
    if (!text) return;
    lines[lines.length - 1].push({
      text,
      tone,
      ...(activeColor ? { color: activeColor } : {}),
      ...(activeBold ? { bold: true } : {}),
    });
  };

  // Strip Bash non-printing wrappers \[ and \]
  const cleaned = template.replace(/\\\[|\\\]/g, '');

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '\\' && i + 1 < cleaned.length) {
      const next = cleaned[i + 1];
      // Parse ANSI SGR escapes: \e[36m or \033[1;32m
      if (next === 'e' && cleaned[i + 2] === '[') {
        const end = cleaned.indexOf('m', i + 3);
        if (end !== -1) {
          const codes = cleaned.slice(i + 3, end).split(';');
          for (const c of codes) {
            if (c === '0' || c === '') {
              activeColor = undefined;
              activeBold = false;
            } else if (c === '1') {
              activeBold = true;
            } else if (ANSI_COLORS[c]) {
              activeColor = ANSI_COLORS[c];
            }
          }
          i = end;
          continue;
        }
      }
      if (cleaned.slice(i, i + 5) === '\\033[') {
        const end = cleaned.indexOf('m', i + 5);
        if (end !== -1) {
          const codes = cleaned.slice(i + 5, end).split(';');
          for (const c of codes) {
            if (c === '0' || c === '') {
              activeColor = undefined;
              activeBold = false;
            } else if (c === '1') {
              activeBold = true;
            } else if (ANSI_COLORS[c]) {
              activeColor = ANSI_COLORS[c];
            }
          }
          i = end;
          continue;
        }
      }
      i += 1;
      switch (next) {
        case 'u':
          pushSeg(ctx.user, 'user');
          break;
        case 'h':
          pushSeg(shortHost, 'user');
          break;
        case 'H':
          pushSeg(PROFILE.domain, 'user');
          break;
        case 'w':
          pushSeg(ctx.cwd, 'cwd');
          break;
        case 'W':
          pushSeg(baseDir, 'cwd');
          break;
        case '$':
          pushSeg('$', 'symbol');
          break;
        case 't':
          pushSeg(formatShortTime(now), 'muted');
          break;
        case 'T':
          pushSeg(format12hTime(now), 'muted');
          break;
        case 'd':
          pushSeg(formatShortDate(now), 'muted');
          break;
        case 's':
          pushSeg('nsh', 'plain');
          break;
        case 'v':
          pushSeg('1.0', 'muted');
          break;
        case 'n':
          lines.push([]);
          break;
        case '\\':
          pushSeg('\\', 'plain');
          break;
        default:
          pushSeg(`\\${next}`, 'plain');
      }
    } else if (ch === '@' || ch === ':') {
      const prev = lines[lines.length - 1][lines[lines.length - 1].length - 1];
      const tone: PromptSegment['tone'] = ch === '@' && prev?.tone === 'user' ? 'user' : 'muted';
      pushSeg(ch, tone);
    } else {
      pushSeg(ch, 'plain');
    }
  }
  return lines;
}

function promptLinesToPlain(lines: PromptSegment[][]): string {
  return lines.map((line) => line.map((s) => s.text).join('')).join('\n');
}

function getInlineSuggestion(
  rawInput: string,
  history: string[],
  aliasNames: string[] = [],
): string | null {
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
    candidates = ['projects', 'about', 'notes', 'home', '~', '..', '-'];
  } else if (verb === 'goto') {
    candidates = ['home', 'projects', 'activity', 'about'];
  } else if (verb === 'theme') {
    candidates = ['light', 'dark', 'set', 'toggle'];
  } else if (verb === 'man') {
    candidates = Array.from(new Set([...Object.keys(MAN_PAGES), ...Object.keys(HELP_TOPICS)]));
  } else if (verb === 'help') {
    candidates = ['-s', ...Object.keys(HELP_TOPICS).filter((k) => k !== '.')];
  } else if (verb === 'source' || verb === '.') {
    candidates = ['~/.bashrc', '.bashrc'];
  } else if (verb === 'unalias') {
    candidates = ['-a', ...aliasNames];
  } else if (verb === 'export' || verb === 'unset') {
    candidates =
      verb === 'export'
        ? ["PS1='\\u@\\h:\\w\\$ '", "PS2='> '", "PS3='#? '", 'USER=']
        : ['PS1', 'PS2', 'PS3', 'USER'];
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
  const nextSessionIdRef = useRef(2);
  const nextTtyRef = useRef(1);
  const [sessions, setSessions] = useState<TerminalSession[]>(() => [createSession(1, 0)]);
  const [activeSessionId, setActiveSessionId] = useState(1);
  const [user, setUser] = useState<string>(() =>
    readStoredString(STORAGE_KEYS.user, DEFAULT_USER) || DEFAULT_USER,
  );
  const [ps1, setPs1] = useState<string>(() => readStoredString(STORAGE_KEYS.ps1, DEFAULT_PS1));
  const [ps2, setPs2] = useState<string>(() => readStoredString(STORAGE_KEYS.ps2, DEFAULT_PS2));
  const [ps3, setPs3] = useState<string>(() => readStoredString(STORAGE_KEYS.ps3, DEFAULT_PS3));
  const [aliases, setAliases] = useState<Record<string, string>>(readStoredAliases);
  const [history, setHistory] = useState<string[]>(readStoredHistory);
  const [bootTime] = useState(() => Date.now());
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [termSize, setTermSize] = useState({ cols: 80, rows: 20 });

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const { cwd, entries, showBanner, input, historyIdx, multilineBuf, picker } = activeSession;

  const updateActive = (fn: (s: TerminalSession) => TerminalSession) => {
    const targetId = activeSession.id;
    setSessions((prev) => prev.map((s) => (s.id === targetId ? fn(s) : s)));
  };
  const setCwd = (val: DirKey) =>
    updateActive((s) => ({ ...s, prevCwd: s.cwd === val ? s.prevCwd : s.cwd, cwd: val }));
  const setInput = (val: string) => updateActive((s) => ({ ...s, input: val }));
  const setHistoryIdx = (val: number) => updateActive((s) => ({ ...s, historyIdx: val }));
  const setMultilineBuf = (val: string | null) => updateActive((s) => ({ ...s, multilineBuf: val }));
  const setPicker = (val: ActivePicker | null) => updateActive((s) => ({ ...s, picker: val }));
  const setShowBanner = (val: boolean) => updateActive((s) => ({ ...s, showBanner: val }));
  const setEntries = (updater: TerminalEntry[] | ((prev: TerminalEntry[]) => TerminalEntry[])) =>
    updateActive((s) => ({
      ...s,
      entries: typeof updater === 'function' ? updater(s.entries) : updater,
    }));

  const addSession = () => {
    if (sessions.length >= MAX_TABS) return;
    const id = nextSessionIdRef.current++;
    const tty = nextTtyRef.current++;
    setSessions((prev) => [...prev, createSession(id, tty)]);
    setActiveSessionId(id);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const closeSession = (targetId: number) => {
    if (sessions.length <= 1) {
      onClose();
      return;
    }
    const idx = sessions.findIndex((s) => s.id === targetId);
    const nextSessions = sessions.filter((s) => s.id !== targetId);
    setSessions(nextSessions);
    if (activeSession.id === targetId) {
      const fallback = nextSessions[Math.max(0, idx - 1)] ?? nextSessions[0];
      if (fallback) setActiveSessionId(fallback.id);
    }
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const { rendered, visible } = useAnimatedPresence(open, 280);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  const loginStamp = useMemo(() => formatLoginStamp(bootTime), [bootTime]);
  const activePs1Lines = useMemo(
    () => expandPrompt(ps1, { user, cwd }),
    [ps1, user, cwd, entries.length],
  );
  const activePs2Lines = useMemo(
    () => expandPrompt(ps2, { user, cwd }),
    [ps2, user, cwd, multilineBuf],
  );
  const activePs3Plain = useMemo(
    () => promptLinesToPlain(expandPrompt(ps3, { user, cwd })),
    [ps3, user, cwd, picker],
  );
  const isDefaultPs1 = ps1 === DEFAULT_PS1;
  const suggestion = useMemo(
    () =>
      picker || multilineBuf !== null
        ? null
        : getInlineSuggestion(input, history, Object.keys(aliases)),
    [input, history, picker, multilineBuf, aliases],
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
        setMultilineBuf(null);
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
  }, [entries, open, picker, expanded, activeSessionId]);

  if (!rendered) return null;

  const state = visible ? 'open' : 'closed';

  const clearScrollback = () => {
    setEntries([]);
    setShowBanner(false);
    setPicker(null);
    setMultilineBuf(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const copyEntry = async (entry: TerminalEntry) => {
    const prefix = entry.promptLines
      ? promptLinesToPlain(entry.promptLines)
      : `${user}@nileshterminal:${entry.prompt}$ `;
    const out = [
      entry.command ? `${prefix}${entry.command}` : '',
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
    promptKind: 'ps1' | 'ps2' = 'ps1',
    promptLinesOverride?: PromptSegment[][],
  ) => {
    const failed = failedOverride ?? lines.some((l) => l.tone === 'error');
    const savedPromptLines =
      promptLinesOverride ??
      expandPrompt(promptKind === 'ps2' ? ps2 : ps1, {
        user,
        cwd: promptOverride ?? cwd,
      });
    setEntries((prev) => [
      ...prev,
      {
        id: idRef.current++,
        prompt: promptOverride ?? cwd,
        promptKind,
        promptLines: savedPromptLines,
        command,
        lines,
        failed,
        timestamp: formatShortTime(Date.now()),
      },
    ]);
  };

  const recordHistory = (cmdText: string) => {
    setHistory((prev) => {
      const next = [cmdText, ...prev.filter((item) => item !== cmdText)].slice(0, 50);
      try {
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const expandVars = (text: string): string => {
    const map: Record<string, string> = {
      PS1: ps1,
      PS2: ps2,
      PS3: ps3,
      USER: user,
      LOGNAME: user,
      HOSTNAME: PROFILE.domain,
      HOME: '/home/nilesh',
      PWD: `/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}`,
      SHELL: '/bin/nsh',
      TERM: 'xterm-256color',
      OSTYPE: 'linux-gnu',
      THEME: theme,
      LANG: 'en_IN.UTF-8',
    };
    return text.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (whole, name: string) =>
      name in map ? map[name] : whole,
    );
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

    if (cleaned === '.bashrc') {
      const aliasLines = Object.entries(aliases).map(([k, v]) => ({
        text: `alias ${k}='${v}'`,
      }));
      pushEntry(cmdText, [
        { text: '# ~/.bashrc: executed by nsh for interactive sessions', tone: 'muted' },
        { text: `export USER='${user}'` },
        { text: `export PS1='${ps1}'` },
        { text: `export PS2='${ps2}'` },
        { text: `export PS3='${ps3}'` },
        ...(aliasLines.length > 0 ? [{ text: '' }, ...aliasLines] : []),
      ]);
      return;
    }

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
        { text: `export USER="${user}"` },
        { text: `export HOSTNAME="${PROFILE.domain}"` },
        { text: `export LOCATION="${PROFILE.location}"` },
        { text: `export THEME="${theme}"` },
        { text: 'export OPEN_TO="ai-backend-internships,oss,hackathons"' },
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
      (p) =>
        p.slug === base ||
        p.title.toLowerCase() === base ||
        (base.length >= 3 && p.title.toLowerCase().includes(base)),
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
    const isContinuation = multilineBuf !== null;
    const promptKind: 'ps1' | 'ps2' = isContinuation ? 'ps2' : 'ps1';
    const combined = isContinuation ? `${multilineBuf}${raw}` : raw;

    setHistoryIdx(-1);
    setInput('');

    // Trigger real Bash PS2 continuation on unclosed quotes or trailing backslash
    const cont = needsContinuation(combined);
    if (cont) {
      pushEntry(raw, [], undefined, false, promptKind);
      setMultilineBuf(cont === 'backslash' ? combined.slice(0, -1) : `${combined}\n`);
      return;
    }

    if (isContinuation) setMultilineBuf(null);

    const trimmed = combined.trim();
    const displayCmd = raw;
    if (!trimmed) {
      pushEntry(displayCmd, [], undefined, false, promptKind);
      return;
    }

    recordHistory(trimmed);

    const applyPromptVar = (name: 'PS1' | 'PS2' | 'PS3' | 'USER', rawValue: string) => {
      if (name === 'PS1') {
        const next = rawValue === 'reset' ? DEFAULT_PS1 : rawValue || DEFAULT_PS1;
        setPs1(next);
        writeStoredString(STORAGE_KEYS.ps1, next === DEFAULT_PS1 ? null : next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
      } else if (name === 'PS2') {
        const next = rawValue === 'reset' ? DEFAULT_PS2 : rawValue || DEFAULT_PS2;
        setPs2(next);
        writeStoredString(STORAGE_KEYS.ps2, next === DEFAULT_PS2 ? null : next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
      } else if (name === 'PS3') {
        const next = rawValue === 'reset' ? DEFAULT_PS3 : rawValue || DEFAULT_PS3;
        setPs3(next);
        writeStoredString(STORAGE_KEYS.ps3, next === DEFAULT_PS3 ? null : next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
      } else {
        const cleaned = rawValue.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 20);
        const next = rawValue === 'reset' || !cleaned ? DEFAULT_USER : cleaned;
        setUser(next);
        writeStoredString(STORAGE_KEYS.user, next === DEFAULT_USER ? null : next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
      }
    };

    // Direct or exported PS1 / PS2 / PS3 / USER assignments (silent success like real Bash)
    const assignment = parseVarAssignment(trimmed);
    if (assignment) {
      applyPromptVar(assignment.name, assignment.value);
      return;
    }

    // Expand one level of user-defined shell aliases (e.g. ll -> ls -la)
    const rawFirstSpace = trimmed.search(/\s/);
    const rawHead = rawFirstSpace === -1 ? trimmed : trimmed.slice(0, rawFirstSpace);
    const rawTail = rawFirstSpace === -1 ? '' : trimmed.slice(rawFirstSpace);
    const effective =
      rawHead in aliases && rawHead !== 'alias' && rawHead !== 'unalias'
        ? `${aliases[rawHead]}${rawTail}`
        : trimmed;

    const firstSpace = effective.search(/\s/);
    const cmd = (firstSpace === -1 ? effective : effective.slice(0, firstSpace)).toLowerCase();
    const argStr = firstSpace === -1 ? '' : effective.slice(firstSpace + 1).trim();
    const args = argStr ? argStr.split(/\s+/) : [];
    const argLower = argStr.toLowerCase();

    // Standard GNU-style `<cmd> --help` support across builtins
    if (args.length === 1 && args[0] === '--help' && cmd in HELP_TOPICS) {
      const topic = HELP_TOPICS[cmd];
      pushEntry(
        displayCmd,
        [
          { text: `Usage: ${topic.usage}`, tone: 'head' },
          ...topic.lines.map((line) => ({ text: `  ${line}` })),
        ],
        undefined,
        false,
        promptKind,
      );
      return;
    }

    switch (cmd) {
      case 'clear':
      case 'cls':
        setEntries([]);
        setShowBanner(false);
        return;

      case 'reset':
        setEntries([]);
        setShowBanner(true);
        setPicker(null);
        setMultilineBuf(null);
        return;

      case 'exit':
      case 'quit':
        setPicker(null);
        closeSession(activeSession.id);
        return;

      case 'pwd':
        pushEntry(displayCmd, [{ text: `/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}` }], undefined, false, promptKind);
        return;

      case 'hostname':
        pushEntry(displayCmd, [{ text: PROFILE.domain }], undefined, false, promptKind);
        return;

      case 'id':
        pushEntry(
          displayCmd,
          [
            {
              text:
                user === 'nilesh'
                  ? 'uid=1000(nilesh) gid=1000(dev) groups=1000(dev),27(sudo),999(hackathons)'
                  : `uid=1001(${user}) gid=1001(${user}) groups=1001(${user}),100(visitors)`,
            },
          ],
          undefined,
          false,
          promptKind,
        );
        return;

      case 'uptime': {
        const secs = Math.floor((Date.now() - bootTime) / 1000);
        const mins = Math.floor(secs / 60);
        pushEntry(
          displayCmd,
          [
            {
              text: `up ${mins}m ${secs % 60}s, ${sessions.length} ${sessions.length === 1 ? 'user' : 'users'} (pts/${activeSession.tty}), load average: 0.04, 0.07, 0.05`,
            },
          ],
          undefined,
          false,
          promptKind,
        );
        return;
      }

      case 'alias': {
        if (!argStr) {
          const list = Object.entries(aliases).map(([k, v]) => ({
            text: `alias ${k}='${v}'`,
          }));
          pushEntry(displayCmd, list, undefined, false, promptKind);
          return;
        }
        const eqIdx = argStr.indexOf('=');
        if (eqIdx === -1) {
          const found = aliases[argStr];
          pushEntry(
            displayCmd,
            found
              ? [{ text: `alias ${argStr}='${found}'` }]
              : [{ text: `nsh: alias: ${argStr}: not found`, tone: 'error' }],
            undefined,
            !found,
            promptKind,
          );
          return;
        }
        const name = argStr.slice(0, eqIdx).trim();
        const val = stripOuterQuotes(argStr.slice(eqIdx + 1)).slice(0, 80);
        if (!/^[a-zA-Z0-9._-]+$/.test(name) || !val) {
          pushEntry(
            displayCmd,
            [{ text: "usage: alias name='command'", tone: 'error' }],
            undefined,
            true,
            promptKind,
          );
          return;
        }
        const next = { ...aliases, [name]: val };
        if (Object.keys(next).length > 25) {
          pushEntry(
            displayCmd,
            [{ text: 'nsh: alias: maximum alias limit reached', tone: 'error' }],
            undefined,
            true,
            promptKind,
          );
          return;
        }
        setAliases(next);
        writeStoredAliases(next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
        return;
      }

      case 'unalias': {
        if (args[0] === '-a') {
          setAliases({ ...DEFAULT_ALIASES });
          writeStoredAliases({ ...DEFAULT_ALIASES });
          pushEntry(displayCmd, [], undefined, false, promptKind);
          return;
        }
        const target = args[0];
        if (!target) {
          pushEntry(displayCmd, [{ text: 'usage: unalias <name> | -a', tone: 'muted' }], undefined, false, promptKind);
          return;
        }
        if (!(target in aliases)) {
          pushEntry(displayCmd, [{ text: `nsh: unalias: ${target}: not found`, tone: 'error' }], undefined, true, promptKind);
          return;
        }
        const next = { ...aliases };
        delete next[target];
        setAliases(next);
        writeStoredAliases(next);
        pushEntry(displayCmd, [], undefined, false, promptKind);
        return;
      }

      case 'source':
      case '.': {
        const target = argStr.replace(/^~\//, '').replace(/^\.\//, '');
        if (target === '.bashrc' || !target) {
          setUser(readStoredString(STORAGE_KEYS.user, DEFAULT_USER) || DEFAULT_USER);
          setPs1(readStoredString(STORAGE_KEYS.ps1, DEFAULT_PS1));
          setPs2(readStoredString(STORAGE_KEYS.ps2, DEFAULT_PS2));
          setPs3(readStoredString(STORAGE_KEYS.ps3, DEFAULT_PS3));
          setAliases(readStoredAliases());
          pushEntry(displayCmd, [], undefined, false, promptKind);
          return;
        }
        pushEntry(
          displayCmd,
          [{ text: `nsh: ${target}: No such file or directory`, tone: 'error' }],
          undefined,
          true,
          promptKind,
        );
        return;
      }

      case 'export':
        if (!argStr) {
          pushEntry(
            displayCmd,
            [
              { text: `export USER='${user}'` },
              { text: `export PS1='${ps1}'` },
              { text: `export PS2='${ps2}'` },
              { text: `export PS3='${ps3}'` },
            ],
            undefined,
            false,
            promptKind,
          );
          return;
        }
        pushEntry(
          displayCmd,
          [{ text: 'usage: export <PS1|PS2|PS3|USER>=<value> (try: man export)', tone: 'muted' }],
          undefined,
          false,
          promptKind,
        );
        return;

      case 'unset': {
        const target = args[0];
        if (target === 'PS1') {
          setPs1(DEFAULT_PS1);
          writeStoredString(STORAGE_KEYS.ps1, null);
          pushEntry(displayCmd, [], undefined, false, promptKind);
        } else if (target === 'PS2') {
          setPs2(DEFAULT_PS2);
          writeStoredString(STORAGE_KEYS.ps2, null);
          pushEntry(displayCmd, [], undefined, false, promptKind);
        } else if (target === 'PS3') {
          setPs3(DEFAULT_PS3);
          writeStoredString(STORAGE_KEYS.ps3, null);
          pushEntry(displayCmd, [], undefined, false, promptKind);
        } else if (target === 'USER') {
          setUser(DEFAULT_USER);
          writeStoredString(STORAGE_KEYS.user, null);
          pushEntry(displayCmd, [], undefined, false, promptKind);
        } else {
          pushEntry(displayCmd, [{ text: 'usage: unset <PS1|PS2|PS3|USER>', tone: 'muted' }], undefined, false, promptKind);
        }
        return;
      }

      case 'env':
      case 'printenv':
        pushEntry(
          displayCmd,
          [
            { text: `USER=${user}` },
            { text: `LOGNAME=${user}` },
            { text: `HOSTNAME=${PROFILE.domain}` },
            { text: `OSTYPE=linux-gnu` },
            { text: `HOME=/home/nilesh` },
            { text: `PWD=/home/nilesh${cwd === '~' ? '' : cwd.slice(1)}` },
            { text: `SHELL=/bin/nsh` },
            { text: `TERM=xterm-256color` },
            { text: `PS1=${ps1}` },
            { text: `PS2=${ps2}` },
            { text: `PS3=${ps3}` },
            { text: `THEME=${theme}` },
            { text: `LANG=en_IN.UTF-8` },
          ],
          undefined,
          false,
          promptKind,
        );
        return;

      case 'sudo':
        if (argLower.startsWith('rm')) {
          pushEntry(
            displayCmd,
            [{ text: "rm: cannot remove '/': Permission denied", tone: 'error' }],
            undefined,
            true,
            promptKind,
          );
        } else if (argLower === 'hire' || argLower.includes('hire')) {
          pushEntry(
            displayCmd,
            [
              {
                text: `${PROFILE.name} — available for AI & backend internships.`,
                tone: 'accent',
              },
              { text: `email: ${PROFILE.email}`, tone: 'muted' },
            ],
            undefined,
            false,
            promptKind,
          );
        } else {
          pushEntry(
            displayCmd,
            [{ text: `sudo: ${args[0] ?? 'command'}: ${user} is not in the sudoers file.`, tone: 'error' }],
            undefined,
            true,
            promptKind,
          );
        }
        return;

      case 'cd': {
        const rawTarget = (args[0] ?? '~').trim();
        const target = rawTarget.toLowerCase().replace(/^~\//, '').replace(/\/$/, '');
        if (rawTarget === '-') {
          const dest = activeSession.prevCwd;
          setCwd(dest);
          pushEntry(displayCmd, [{ text: `/home/nilesh${dest === '~' ? '' : dest.slice(1)}` }], undefined, false, promptKind);
          return;
        }
        if (
          !target ||
          target === '~' ||
          target === 'home' ||
          target === '/home' ||
          target === '/home/nilesh' ||
          target === '/home/guest' ||
          target === '..'
        ) {
          setCwd('~');
          pushEntry(displayCmd, [], undefined, false, promptKind);
          return;
        }
        if (target === 'projects' || target === 'about' || target === 'notes') {
          setCwd(`~/${target}` as DirKey);
          pushEntry(displayCmd, [], undefined, false, promptKind);
          return;
        }
        pushEntry(displayCmd, [{ text: `cd: ${args[0]}: No such file or directory`, tone: 'error' }], undefined, true, promptKind);
        return;
      }

      case 'ls': {
        const flags = args.filter((a) => a.startsWith('-')).join('');
        const pathArg = args
          .find((a) => !a.startsWith('-'))
          ?.toLowerCase()
          .replace(/^~\//, '')
          .replace(/\/$/, '');
        const showLong = flags.includes('l');
        const showAll = flags.includes('a');
        const targetDir: DirKey =
          pathArg === 'projects'
            ? '~/projects'
            : pathArg === 'about'
              ? '~/about'
              : pathArg === 'notes'
                ? '~/notes'
                : pathArg === '~' ||
                    pathArg === '..' ||
                    pathArg === 'home' ||
                    pathArg === '/home' ||
                    pathArg === '/home/nilesh' ||
                    pathArg === '/home/guest'
                  ? '~'
                  : cwd;

        if (targetDir === '~/projects') {
          const rows = PROJECTS.map((p) =>
            showLong
              ? `-rw-r--r--  nilesh  ${p.year.padEnd(8, ' ')}  ${p.slug}.md`
              : `${p.slug}.md`,
          );
          pushEntry(displayCmd, [{ text: showLong ? rows.join('\n') : rows.join('  ') }], undefined, false, promptKind);
          return;
        }
        if (targetDir === '~/about') {
          const files = ['bio.txt', 'education.txt', 'highlights.txt', 'certs.txt', 'events.txt'];
          pushEntry(
            displayCmd,
            [
              {
                text: showLong
                  ? files.map((f) => `-rw-r--r--  nilesh  Dec 2026  ${f}`).join('\n')
                  : files.join('  '),
              },
            ],
            undefined,
            false,
            promptKind,
          );
          return;
        }
        if (targetDir === '~/notes') {
          pushEntry(
            displayCmd,
            NOTES.map((n) => ({
              text: showLong
                ? `-rw-r--r--  nilesh  ${n.date.padEnd(8, ' ')}  [${n.source}] ${n.title}`
                : `[${n.source}] ${n.title}`,
            })),
            undefined,
            false,
            promptKind,
          );
          return;
        }

        const entriesList = [
          ...(showAll
            ? [
                { perms: 'drwxr-xr-x', name: './', date: 'Dec 2026' },
                { perms: 'drwxr-xr-x', name: '../', date: 'Dec 2026' },
                { perms: '-rw-r--r--', name: '.bashrc', date: 'Dec 2026' },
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
          displayCmd,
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
          undefined,
          false,
          promptKind,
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
          './.bashrc',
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
        const topic = HELP_TOPICS[argLower];
        if (!page && !topic) {
          pushEntry(
            displayCmd,
            [
              {
                text: argLower
                  ? `No manual entry for ${argLower}`
                  : 'What manual page do you want?\nFor example, try `man ls` or `man export`.',
                tone: argLower ? 'error' : 'muted',
              },
            ],
            undefined,
            Boolean(argLower),
            promptKind,
          );
          return;
        }
        if (page) {
          pushEntry(
            displayCmd,
            page.map((line) => ({
              text: line,
              tone: /^[A-Z ()]+$/.test(line) ? ('head' as const) : ('default' as const),
            })),
            undefined,
            false,
            promptKind,
          );
          return;
        }
        pushEntry(
          displayCmd,
          [
            { text: 'NAME', tone: 'head' },
            { text: `  ${argLower} - ${topic.lines[0]}` },
            { text: 'SYNOPSIS', tone: 'head' },
            { text: `  ${topic.usage}` },
            ...(topic.lines.length > 1
              ? [
                  { text: 'DESCRIPTION', tone: 'head' as const },
                  ...topic.lines.slice(1).map((l) => ({ text: `  ${l}` })),
                ]
              : []),
          ],
          undefined,
          false,
          promptKind,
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
        printFile(argStr, displayCmd);
        return;

      case 'help': {
        const shortOnly = args[0] === '-s';
        const topicArg = (shortOnly ? args[1] : args[0])?.toLowerCase();

        if (topicArg) {
          const topic = HELP_TOPICS[topicArg];
          if (!topic) {
            pushEntry(
              displayCmd,
              [
                {
                  text: `nsh: help: no help topics match '${topicArg}'.  Try 'help help'.`,
                  tone: 'error',
                },
              ],
              undefined,
              true,
              promptKind,
            );
            return;
          }
          pushEntry(
            displayCmd,
            shortOnly
              ? [{ text: `${topicArg}: ${topic.usage}` }]
              : [
                  { text: `${topicArg}: ${topic.usage}`, tone: 'head' },
                  ...topic.lines.map((line) => ({ text: `    ${line}` })),
                ],
            undefined,
            false,
            promptKind,
          );
          return;
        }

        const headerLines: TerminalLine[] = [
          { text: `GNU nsh, version ${PROFILE.version.replace(/^v/, '')}(1)-release (x86_64-pc-linux-gnu)`, tone: 'head' },
          { text: "These shell commands are defined internally.  Type `help' to see this list.", tone: 'muted' },
          { text: "Type `help name' to find out more about the command `name'.  (or `<cmd> --help`)", tone: 'muted' },
          { text: '' },
        ];
        const summaryPairs = [
          "alias [name[='val']]               gh [repo list|view|open|status]",
          'cat <file|slug>                    goto <home|projects|activity|about>',
          'cd [dir|~|home|..|-]               grep <pattern>',
          'clear  (Ctrl+L)                    help [-s] [pattern]',
          'date                               history [-c]',
          'echo [text|$VAR]                   hostname | id | uname [-a|-r]',
          'env | printenv                     ls [-la] [dir]',
          'exit | quit  (Ctrl+D)              man <cmd> | neofetch',
          "export [PS1|PS2|PS3|USER=...]      open | xdg-open <target>",
          'find [query]                       projects | pwd | reset | resume',
          'source ~/.bashrc                   theme [light|dark|toggle]',
          'tree                               unalias [-a] <name>',
          'unset <PS1|PS2|PS3|USER>           uptime | whoami',
        ];
        pushEntry(
          displayCmd,
          [
            ...headerLines,
            ...summaryPairs.map((text) => ({ text })),
            { text: '' },
            { text: 'Use + in the top bar to open another terminal tab (pts/0, pts/1, ...).', tone: 'muted' },
          ],
          undefined,
          false,
          promptKind,
        );
        return;
      }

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

      case 'echo': {
        const isSingleQuoted = argStr.startsWith("'") && argStr.endsWith("'") && argStr.length >= 2;
        const inner = stripOuterQuotes(argStr);
        const expanded = isSingleQuoted ? inner : expandVars(inner);
        pushEntry(
          displayCmd,
          expanded.split('\n').map((line) => ({ text: line })),
          undefined,
          false,
          promptKind,
        );
        return;
      }

      case 'history':
        if (args[0] === '-c') {
          setHistory([]);
          try {
            localStorage.removeItem(STORAGE_KEYS.history);
          } catch {
            // ignore storage errors
          }
          pushEntry(displayCmd, [], undefined, false, promptKind);
          return;
        }
        pushEntry(
          displayCmd,
          [...history]
            .reverse()
            .map((h, idx) => ({ text: `  ${String(idx + 1).padStart(2, ' ')}  ${h}` })),
          undefined,
          false,
          promptKind,
        );
        return;

      case 'neofetch':
        pushEntry(trimmed, [
          { text: `  _   _ _____   ${user}@nileshterminal.dev`, tone: 'accent' },
          { text: ' | \\ | |_   _|  -------------------------', tone: 'muted' },
          { text: ' |  \\| | | |    os:     Linux x86_64 (GNU/Linux)' },
          { text: ' | |\\  | | |    kernel: 6.8.0-51-generic' },
          { text: ' |_| \\_| |_|    owner:  Nilesh H. Thipe' },
          { text: '                loc:    Nagpur, India' },
          { text: `                github: ${stats.total.toLocaleString()} contribs / yr` },
          { text: `                theme:  ${theme}` },
          { text: `                tty:    ${isTouch ? `pts/${activeSession.tty} (touch)` : `/dev/pts/${activeSession.tty}`}` },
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
      pushEntry(`${input}^C`, [], undefined, false, multilineBuf !== null ? 'ps2' : 'ps1');
      setMultilineBuf(null);
      setInput('');
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !input) {
      e.preventDefault();
      closeSession(activeSession.id);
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

  const renderPromptSegs = (segs: PromptSegment[], failed: boolean, isPs2 = false) =>
    segs.map((seg, idx) => {
      const cls = seg.color
        ? seg.color
        : isPs2
          ? 'text-zinc-400'
          : seg.tone === 'user'
            ? 'text-emerald-400'
            : seg.tone === 'cwd'
              ? 'text-sky-400'
              : seg.tone === 'symbol'
                ? failed
                  ? 'text-rose-400'
                  : 'text-emerald-400'
                : seg.tone === 'muted'
                  ? 'text-zinc-400'
                  : 'text-zinc-200';
      return (
        <span key={idx} className={`whitespace-pre ${cls} ${seg.bold ? 'font-semibold' : ''}`}>
          {seg.text}
        </span>
      );
    });

  const renderSavedPrompt = (entry: TerminalEntry) => {
    const isPs2 = entry.promptKind === 'ps2';
    const lines =
      entry.promptLines ?? expandPrompt(isPs2 ? ps2 : ps1, { user, cwd: entry.prompt });
    const isDefault = !isPs2 && promptLinesToPlain(lines) === `${user}@nileshterminal:${entry.prompt}$ `;
    if (isDefault) {
      return (
        <>
          <span className="hidden text-emerald-400 sm:inline">{user}@nileshterminal</span>
          <span className="hidden text-zinc-400 sm:inline">:</span>
          <span className="text-sky-400">{entry.prompt}</span>
          <span className={`mr-2 ${entry.failed ? 'text-rose-400' : 'text-emerald-400'}`}>$</span>
        </>
      );
    }
    return (
      <>
        {lines.map((line, i) => (
          <span key={i} className={i < lines.length - 1 ? 'block w-full' : ''}>
            {renderPromptSegs(line, Boolean(entry.failed), isPs2)}
          </span>
        ))}
      </>
    );
  };

  const activePromptLines = multilineBuf !== null ? activePs2Lines : activePs1Lines;
  const activePromptLeadLines = activePromptLines.slice(0, -1);
  const activePromptTail = activePromptLines[activePromptLines.length - 1] ?? [];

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
        className={`modal-panel flex w-full flex-col overflow-hidden rounded-[10px] border border-white/[0.12] bg-[#141416] shadow-[0_28px_80px_-14px_rgba(0,0,0,0.88)] transition-[max-width] duration-300 ${
          expanded ? 'max-w-4xl' : 'max-w-[740px]'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (!isTouch) restoreFocus();
        }}
      >
        {/* GNOME Terminal-inspired header bar with multi-session tabs, + button, and right-top controls */}
        <div className="flex h-10 shrink-0 items-end justify-between gap-2 border-b border-black/70 bg-[#222226] px-2 pt-1.5 text-[11px] text-zinc-300 select-none sm:px-2.5">
          <div className="no-scrollbar flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addSession();
              }}
              disabled={sessions.length >= MAX_TABS}
              aria-label="New terminal tab"
              title={sessions.length >= MAX_TABS ? `Max ${MAX_TABS} tabs` : 'New terminal tab'}
              className="pressable mb-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.25]" />
            </button>

            <div className="flex min-w-0 items-end gap-1" role="tablist" aria-label="Terminal sessions">
              {sessions.map((sess) => {
                const isActive = sess.id === activeSession.id;
                const label = `${user}@nileshterminal: ${sess.cwd}`;
                return (
                  <div
                    key={sess.id}
                    role="tab"
                    aria-selected={isActive}
                    title={`pts/${sess.tty} — ${label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveSessionId(sess.id);
                      window.setTimeout(() => restoreFocus(), 10);
                    }}
                    className={`group flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-t-md border-x border-t px-2.5 transition-colors ${
                      sessions.length > 1
                        ? 'max-w-[210px] sm:max-w-[270px]'
                        : 'max-w-[260px] sm:max-w-[320px]'
                    } ${
                      isActive
                        ? 'relative top-[1px] border-white/[0.1] border-t-emerald-400/80 bg-[#141416] text-zinc-100'
                        : 'border-transparent bg-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                    }`}
                  >
                    <Terminal
                      className={`h-3 w-3 shrink-0 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`}
                    />
                    <span className="truncate font-mono text-[11px]">{label}</span>
                    {sessions.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          closeSession(sess.id);
                        }}
                        aria-label={`Close tab ${label}`}
                        className="ml-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-500 hover:bg-white/[0.12] hover:text-zinc-100"
                      >
                        <X className="h-2.5 w-2.5 stroke-[2.5]" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-1 flex shrink-0 items-center gap-1">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearScrollback();
                }}
                aria-label="Clear terminal"
                title="Clear scrollback (Ctrl+L)"
                className="pressable flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100"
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
              className="pressable hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100 sm:flex"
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
              className="pressable flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-zinc-500/70 bg-zinc-700/80 text-zinc-100 hover:border-zinc-100 hover:bg-zinc-100 hover:text-zinc-950"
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
                  Last login: {loginStamp} on pts/{activeSession.tty} from 127.0.0.1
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
                    <div className="flex min-w-0 flex-wrap items-center text-[12px]">
                      {renderSavedPrompt(entry)}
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
                <div className="mt-1.5 flex items-center justify-between border-t border-white/[0.06] px-2 pt-1.5 text-[11px]">
                  <span className="whitespace-pre font-mono text-emerald-400">
                    {activePs3Plain}
                    <span className="cursor-blink ml-0.5 inline-block h-3 w-1.5 align-middle bg-emerald-400" />
                  </span>
                  <span className="text-[10px] text-zinc-500">PS3</span>
                </div>
              </div>
            )}

            {/* Active inline Linux prompt (PS1, or PS2 during continuation) with ghost autosuggestions */}
            {!picker && (
              <div className="pt-0.5 text-[12px]">
                {activePromptLeadLines.map((line, i) => (
                  <div key={i} className="flex flex-wrap items-center leading-5">
                    {renderPromptSegs(line, lastFailed, multilineBuf !== null)}
                  </div>
                ))}
                <div className="flex items-center">
                  {multilineBuf === null && isDefaultPs1 ? (
                    <>
                      <span className="hidden shrink-0 text-emerald-400 sm:inline">
                        {user}@nileshterminal
                      </span>
                      <span className="hidden shrink-0 text-zinc-400 sm:inline">:</span>
                      <span className="shrink-0 text-sky-400">{cwd}</span>
                      <span
                        className={`mr-2 shrink-0 ${lastFailed ? 'text-rose-400' : 'text-emerald-400'}`}
                      >
                        $
                      </span>
                    </>
                  ) : (
                    <span className="flex shrink-0 items-center">
                      {renderPromptSegs(activePromptTail, lastFailed, multilineBuf !== null)}
                    </span>
                  )}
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
                      aria-label={multilineBuf !== null ? 'Continuation command input' : 'Terminal command input'}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      className="relative z-10 w-full bg-transparent font-mono text-[12px] leading-5 text-zinc-50 caret-emerald-400 focus:outline-none sm:text-[12.5px]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slim Linux status bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-[#1b1b1f] px-3 py-1.5 text-[10.5px] text-zinc-400 select-none">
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
            <span>pts/{activeSession.tty}</span>
            <span>·</span>
            <span>
              {picker ? 'PS3' : multilineBuf !== null ? 'PS2' : lastFailed ? 'EXIT 1' : 'READY'}
            </span>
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
