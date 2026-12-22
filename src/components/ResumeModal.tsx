import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  CREDENTIALS,
  EDUCATION,
  PARTICIPATION_CERTIFICATES,
  PROFILE,
  PROJECTS,
  STACK,
  TIMELINE,
} from '../data/portfolio';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const { rendered, visible } = useAnimatedPresence(open, 300);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!rendered) return null;

  const state = visible ? 'open' : 'closed';
  const topProjects = PROJECTS.slice(0, 6);

  return (
    <div
      data-state={state}
      className="modal-backdrop fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-950/60 p-4 backdrop-blur-md sm:p-8 dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div
        data-state={state}
        className="print-only-sheet modal-panel relative w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-2xl shadow-zinc-900/15 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/85"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden when printing) */}
        <div className="no-print mb-6 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
            resume.pdf — preview (updated {PROFILE.lastUpdated} · print to save PDF)
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="pressable inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-950 hover:border-emerald-600 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:font-normal dark:text-zinc-100 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300"
            >
              <Printer className="h-3 w-3" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="pressable flex h-7 w-7 items-center justify-center rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Clean monochrome CV layout */}
        <div className="space-y-6 text-xs leading-5">
          <header className="border-b border-zinc-200 pb-4 dark:border-zinc-800 print:border-zinc-300">
            <h2
              id="resume-modal-title"
              className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-black"
            >
              {PROFILE.name}
            </h2>
            <p className="mt-0.5 text-zinc-700 dark:text-zinc-300 print:text-zinc-700">
              {PROFILE.role} · {PROFILE.location}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-400 print:text-zinc-600">
              <span>{PROFILE.email}</span>
              <span>github.com/{PROFILE.username}</span>
              <span>linkedin.com/in/nilesh-h-thipe-372291253</span>
              <span>{PROFILE.domain}</span>
            </div>
          </header>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Summary
            </h3>
            <p className="text-zinc-800 dark:text-zinc-200 print:text-zinc-900">{PROFILE.bio}</p>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Selected Projects
            </h3>
            <ul className="space-y-2.5">
              {topProjects.map((p) => (
                <li key={p.slug}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-zinc-950 dark:text-zinc-50 print:text-black">
                      {p.title}{' '}
                      <span className="font-normal text-zinc-600 dark:text-zinc-400 print:text-zinc-600">
                        ({p.stack.slice(0, 3).join(', ')})
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums dark:text-zinc-400">
                      {p.year}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-700 dark:text-zinc-300 print:text-zinc-700">
                    {p.tagline} {p.highlight ? `— ${p.highlight}.` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Education
            </h3>
            <ul className="space-y-1.5">
              {EDUCATION.map((edu) => (
                <li key={edu.id} className="flex items-baseline justify-between gap-3">
                  <div>
                    <span className="font-medium text-zinc-950 dark:font-normal dark:text-zinc-100 print:text-black">{edu.institution}</span>
                    <span className="text-zinc-600 dark:text-zinc-400 print:text-zinc-600">
                      {' '}— {edu.credential}
                      {edu.location ? ` (${edu.location})` : ''}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums dark:text-zinc-400">
                    {edu.period}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Achievements &amp; Programs
            </h3>
            <ul className="space-y-1.5">
              {TIMELINE.map((item) => (
                <li key={item.id} className="flex items-baseline justify-between gap-3">
                  <div>
                    <span className="font-medium text-zinc-950 dark:font-normal dark:text-zinc-100 print:text-black">{item.title}</span>
                    <span className="text-zinc-600 dark:text-zinc-400 print:text-zinc-600"> — {item.role}</span>
                  </div>
                  <span className="shrink-0 text-[11px] text-zinc-600 tabular-nums dark:text-zinc-400">
                    {item.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Certifications ({CREDENTIALS.length})
            </h3>
            <ul className="space-y-1">
              {CREDENTIALS.map((c) => (
                <li key={c.id} className="flex items-baseline justify-between gap-3 text-[11px]">
                  <span className="text-zinc-800 dark:text-zinc-200 print:text-zinc-900">
                    {c.title}{' '}
                    <span className="text-zinc-600 dark:text-zinc-400 print:text-zinc-600">({c.issuer})</span>
                  </span>
                  <span className="shrink-0 text-zinc-600 tabular-nums dark:text-zinc-400">{c.date}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Participation &amp; Workshops ({PARTICIPATION_CERTIFICATES.length})
            </h3>
            <ul className="space-y-1">
              {PARTICIPATION_CERTIFICATES.map((c) => (
                <li key={c.id} className="flex items-baseline justify-between gap-3 text-[11px]">
                  <span className="text-zinc-700 dark:text-zinc-300 print:text-zinc-800">
                    {c.title}{' '}
                    <span className="text-zinc-600 dark:text-zinc-400 print:text-zinc-600">({c.issuer})</span>
                  </span>
                  <span className="shrink-0 text-zinc-600 tabular-nums dark:text-zinc-400">{c.date}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-600 dark:font-normal dark:text-zinc-400 print:text-zinc-700">
              Technical Stack
            </h3>
            <div className="space-y-1">
              {STACK.map((group) => (
                <p key={group.category} className="text-[11px] text-zinc-700 dark:text-zinc-300 print:text-zinc-700">
                  <span className="font-medium text-zinc-950 dark:text-zinc-100 print:text-black">{group.category}:</span>{' '}
                  {group.items.join(', ')}
                </p>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
