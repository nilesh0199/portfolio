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

const SKILL_LABELS: Record<string, string> = {
  languages: 'Languages',
  web: 'Web Frameworks & Styling',
  'ai / agents': 'AI & Agents',
  'cloud / db': 'Cloud & Databases',
  tools: 'Developer Tools & Platforms',
};

/**
 * Single-column, ATS-parseable resume preview and print-to-PDF sheet.
 * Uses clean sans-serif typography, standard section headings, semantic HTML lists,
 * plain-text contact links, and zero decorative icons/tables inside the document body.
 */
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

  return (
    <div
      data-state={state}
      className="modal-backdrop print-root fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-950/60 p-4 backdrop-blur-md sm:p-8 dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div
        data-state={state}
        className="print-only-sheet modal-panel relative w-full max-w-[780px] rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl shadow-zinc-900/15 sm:p-10 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/85"
        style={{ fontFamily: 'var(--font-sans)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden when printing) */}
        <div className="no-print mb-6 flex items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <span className="text-[11.5px] text-zinc-600 dark:text-zinc-400">
            ATS Resume Preview · updated {PROFILE.lastUpdated}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-[11.5px] font-medium text-zinc-950 hover:border-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="pressable flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Clean single-column ATS-friendly resume document */}
        <article className="space-y-5 text-[12.5px] leading-[1.48] text-zinc-900 dark:text-zinc-100 print:space-y-3.5 print:text-[10.5px] print:leading-[1.4] print:text-black">
          <header className="border-b border-zinc-900 pb-3 text-center dark:border-zinc-200 print:border-black print:pb-2.5">
            <h1
              id="resume-modal-title"
              className="text-[22px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white print:text-[18pt] print:text-black"
            >
              {PROFILE.name}
            </h1>
            <p className="mt-0.5 text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 print:text-[9.5pt] print:text-zinc-800">
              {PROFILE.role} · {PROFILE.location}
            </p>
            <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11.5px] text-zinc-700 dark:text-zinc-300 print:text-[8.8pt] print:text-black">
              <a href={`mailto:${PROFILE.email}`} className="hover:underline">
                {PROFILE.email}
              </a>
              <span aria-hidden="true">|</span>
              <a href={`https://${PROFILE.domain}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {PROFILE.domain}
              </a>
              <span aria-hidden="true">|</span>
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                github.com/{PROFILE.username}
              </a>
              <span aria-hidden="true">|</span>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                linkedin.com/in/nilesh-h-thipe-372291253
              </a>
            </p>
          </header>

          {/* 1. Summary */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Summary
            </h2>
            <p className="text-zinc-800 dark:text-zinc-200 print:text-black">{PROFILE.bio}</p>
          </section>

          {/* 2. Education */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Education
            </h2>
            <ul className="space-y-1.5">
              {EDUCATION.map((edu) => (
                <li key={edu.id} className="print-keep-together flex flex-wrap items-baseline justify-between gap-x-4">
                  <div>
                    <span className="font-semibold text-zinc-950 dark:text-white print:text-black">
                      {edu.institution}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 print:text-black">
                      {' '}— {edu.credential}
                      {edu.location ? `, ${edu.location}` : ''}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11.5px] font-medium text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9pt] print:text-black">
                    {edu.period}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Technical Skills */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Technical Skills
            </h2>
            <ul className="space-y-1">
              {STACK.map((group) => (
                <li key={group.category} className="text-zinc-800 dark:text-zinc-200 print:text-black">
                  <span className="font-semibold text-zinc-950 dark:text-white print:text-black">
                    {SKILL_LABELS[group.category] ?? group.category}:
                  </span>{' '}
                  {group.items.join(', ')}
                </li>
              ))}
            </ul>
          </section>

          {/* 4. Projects */}
          <section>
            <h2 className="mb-2 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Projects
            </h2>
            <ul className="space-y-2.5 print:space-y-2">
              {PROJECTS.map((p) => (
                <li key={p.slug} className="print-keep-together">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <div className="text-zinc-950 dark:text-white print:text-black">
                      <span className="font-semibold">{p.title}</span>
                      {p.highlight ? (
                        <span className="text-zinc-700 dark:text-zinc-300 print:text-black">
                          {' '}· {p.highlight}
                        </span>
                      ) : null}
                      <span className="text-[11.5px] font-normal text-zinc-600 dark:text-zinc-400 print:text-[8.8pt] print:text-zinc-800">
                        {' '}| {p.stack.join(', ')}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11.5px] font-medium text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9pt] print:text-black">
                      {p.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-zinc-800 dark:text-zinc-200 print:text-black">
                    {p.summary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400 print:text-[8.3pt] print:text-zinc-700">
                    <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {p.repoUrl.replace('https://', '')}
                    </a>
                    {p.liveUrl ? (
                      <>
                        {' | '}
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {p.liveUrl.replace('https://', '').replace(/\/$/, '')}
                        </a>
                      </>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. Achievements & Programs */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Achievements &amp; Programs
            </h2>
            <ul className="space-y-1.5 print:space-y-1">
              {TIMELINE.map((item) => (
                <li key={item.id} className="print-keep-together flex flex-wrap items-baseline justify-between gap-x-4">
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-zinc-950 dark:text-white print:text-black">
                      {item.title}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 print:text-black">
                      {' '}— {item.role}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11.5px] font-medium text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9pt] print:text-black">
                    {item.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 6. Certifications */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Certifications
            </h2>
            <ul className="space-y-1">
              {CREDENTIALS.map((c) => (
                <li key={c.id} className="print-keep-together flex items-baseline justify-between gap-4">
                  <span className="text-zinc-900 dark:text-zinc-100 print:text-black">
                    <span className="font-medium">{c.title}</span> — {c.issuer}
                  </span>
                  <span className="shrink-0 text-[11.5px] font-medium text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9pt] print:text-black">
                    {c.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 7. Workshops & Participation */}
          <section>
            <h2 className="mb-1.5 border-b border-zinc-300 pb-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:border-zinc-700 dark:text-zinc-50 print:border-zinc-500 print:text-[9.5pt] print:text-black">
              Workshops &amp; Participation
            </h2>
            <ul className="space-y-1">
              {PARTICIPATION_CERTIFICATES.map((c) => (
                <li key={c.id} className="print-keep-together flex items-baseline justify-between gap-4">
                  <span className="text-zinc-800 dark:text-zinc-200 print:text-black">
                    {c.title} — {c.issuer}
                  </span>
                  <span className="shrink-0 text-[11.5px] text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9pt] print:text-black">
                    {c.date}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
