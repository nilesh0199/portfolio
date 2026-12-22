import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CREDENTIALS, EDUCATION, NOTES, PROFILE, PROJECTS, SOCIALS, STACK, TIMELINE } from '../data/portfolio';
import type { RepoSummary } from './ContributionGraph';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface TerminalEntry {
  id: number;
  command: string;
  lines: Array<{ text: string; tone?: 'default' | 'muted' | 'accent' | 'error' | 'head' }>;
}

interface TerminalModalProps {
  open: boolean;
  onClose: () => void;
  onOpenResume: () => void;
  onSelectProjectSlug: (slug: string) => void;
  stats: { total: number; streak: number; isLive: boolean; repos: RepoSummary[] };
}

const COMMAND_LIST = [
  'help',
  'whoami',
  'ls',
  'projects',
  'cat',
  'skills',
  'github',
  'timeline',
  'notes',
  'contact',
  'resume',
  'neofetch',
  'open',
  'clear',
  'exit',
];

const QUICK_CHIPS = ['help', 'neofetch', 'projects', 'github', 'contact'];

export function TerminalModal({
  open,
  onClose,
  onOpenResume,
  onSelectProjectSlug,
  stats,
}: TerminalModalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      command: 'welcome',
      lines: [
        { text: `${PROFILE.domain} — interactive shell (${PROFILE.version})`, tone: 'head' },
        { text: 'Type `help` for commands, Tab to autocomplete, Esc to close.', tone: 'muted' },
      ],
    },
  ]);

  const { rendered, visible } = useAnimatedPresence(open, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, open]);

  if (!rendered) return null;

  const state = visible ? 'open' : 'closed';

  const pushEntry = (command: string, lines: TerminalEntry['lines']) => {
    setEntries((prev) => [...prev, { id: idRef.current++, command, lines }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
    setHistoryIdx(-1);
    setInput('');

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ').toLowerCase();

    switch (cmd) {
      case 'clear':
      case 'cls':
        setEntries([]);
        return;

      case 'exit':
      case 'quit':
        onClose();
        return;

      case 'help':
        pushEntry(trimmed, [
          { text: 'available commands:', tone: 'head' },
          { text: '  whoami       profile & bio' },
          { text: '  projects     list shipped projects (alias: ls)' },
          { text: '  cat <slug>   inspect project (e.g. cat clearhale)' },
          { text: '  github       contribution stats & recent repos' },
          { text: '  timeline     education & hackathon milestones' },
          { text: '  skills       tech stack overview (alias: stack)' },
          { text: '  notes        articles & demo walkthroughs' },
          { text: '  resume       open printable CV preview' },
          { text: '  contact      email & social links' },
          { text: '  neofetch     compact system summary' },
          { text: '  open <name>  open github | linkedin | dev | <slug>' },
          { text: '  clear        clear screen' },
          { text: '  exit         close terminal' },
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

      case 'ls':
      case 'projects':
        pushEntry(trimmed, [
          { text: `projects (${PROJECTS.length}) — run \`cat <slug>\` for details:`, tone: 'head' },
          ...PROJECTS.map((p) => ({
            text: `  ${p.slug.padEnd(16, ' ')} ${p.tagline}`,
            tone: p.featured ? ('default' as const) : ('muted' as const),
          })),
        ]);
        return;

      case 'cat': {
        if (!arg) {
          pushEntry(trimmed, [
            { text: 'usage: cat <slug> (try: cat clearhale, cat offerclara)', tone: 'muted' },
          ]);
          return;
        }
        const match = PROJECTS.find(
          (p) => p.slug === arg || p.title.toLowerCase().includes(arg),
        );
        if (!match) {
          pushEntry(trimmed, [
            { text: `cat: ${arg}: no such project. Run \`ls\` to see slugs.`, tone: 'error' },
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

      case 'github':
        pushEntry(trimmed, [
          {
            text: `github/@${PROFILE.username} (${stats.isLive ? 'live' : 'snapshot'})`,
            tone: 'accent',
          },
          { text: `  ${stats.total.toLocaleString()} contributions in the last year` },
          { text: `  ${stats.streak}d longest streak`, tone: 'muted' },
          { text: 'recent repos:', tone: 'head' },
          ...stats.repos.map((r) => ({
            text: `  ${r.name.padEnd(36, ' ')} ${r.language}`,
            tone: 'muted' as const,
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
          { text: 'credentials:', tone: 'head' },
          ...CREDENTIALS.map((c) => ({
            text: `  ${c.date.padEnd(21, ' ')} ${c.title} (${c.issuer})`,
            tone: 'muted' as const,
          })),
        ]);
        return;

      case 'notes':
        pushEntry(trimmed, [
          { text: 'notes & demos:', tone: 'head' },
          ...NOTES.map((n) => ({
            text: `  [${n.source}] ${n.title}`,
          })),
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

      case 'neofetch':
        pushEntry(trimmed, [
          { text: '  _   _ _____   nilesh@nileshterminal.dev', tone: 'accent' },
          { text: ' | \\ | |_   _|  -------------------------', tone: 'muted' },
          { text: ' |  \\| | | |    role:   BCA Student · AI Builder' },
          { text: ' | |\\  | | |    loc:    Nagpur, India' },
          { text: ' |_| \\_| |_|    host:   Vercel' },
          { text: `                github: ${stats.total} contribs / yr` },
          { text: '                shell:  nileshterminal v1.0.0' },
          { text: '                theme:  zinc-950 / emerald-500', tone: 'muted' },
        ]);
        return;

      case 'open': {
        if (!arg) {
          pushEntry(trimmed, [
            { text: 'usage: open <github|linkedin|dev|project-slug>', tone: 'muted' },
          ]);
          return;
        }
        if (arg === 'github') {
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opening ${PROFILE.githubUrl}`, tone: 'accent' }]);
          return;
        }
        if (arg === 'linkedin') {
          window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opening ${PROFILE.linkedinUrl}`, tone: 'accent' }]);
          return;
        }
        if (arg === 'dev' || arg === 'dev.to') {
          window.open(PROFILE.devUrl, '_blank', 'noopener,noreferrer');
          pushEntry(trimmed, [{ text: `opening ${PROFILE.devUrl}`, tone: 'accent' }]);
          return;
        }
        const match = PROJECTS.find((p) => p.slug === arg);
        if (match) {
          onClose();
          onSelectProjectSlug(match.slug);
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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
      const val = input.trim().toLowerCase();
      if (!val) return;
      if (val.startsWith('cat ') || val.startsWith('open ')) {
        const [verb, partial = ''] = val.split(/\s+/);
        const target = PROJECTS.find((p) => p.slug.startsWith(partial));
        if (target) setInput(`${verb} ${target.slug}`);
        return;
      }
      const match = COMMAND_LIST.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  const toneClass = (tone?: TerminalEntry['lines'][number]['tone']) => {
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
      className="no-print modal-backdrop fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-[12vh] backdrop-blur-md dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive portfolio terminal"
    >
      <div
        data-state={state}
        className="modal-panel flex w-full max-w-xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0e] shadow-2xl shadow-black/85"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal window chrome */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-2.5 text-[11px] text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
            <span>nilesh@{PROFILE.domain}:~</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="pressable flex h-6 w-6 items-center justify-center rounded text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollback */}
        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="h-[300px] overflow-y-auto px-4 py-3 text-xs leading-5 sm:h-[330px]"
        >
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.command !== 'welcome' && (
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="text-emerald-500">❯</span>
                    <span className="text-zinc-100">{entry.command}</span>
                  </div>
                )}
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
              </div>
            ))}
          </div>
        </div>

        {/* Prompt input */}
        <div className="flex items-center gap-2 border-t border-zinc-800/80 px-4 py-2.5 text-xs">
          <span className="text-emerald-500">❯</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type a command (help, ls, cat clearhale, neofetch)..."
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
        </div>

        {/* Subtle clickable hints */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/60 bg-zinc-950/60 px-4 py-2">
          {QUICK_CHIPS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="pressable rounded border border-zinc-800/90 px-2 py-0.5 text-[10.5px] text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-emerald-400"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
