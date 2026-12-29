import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { YouTubeThumb } from './YouTubeThumb';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  // Retain the last project during the exit pop-in animation
  const [displayed, setDisplayed] = useState<ProjectItem | null>(project);
  useEffect(() => {
    if (project) setDisplayed(project);
  }, [project]);

  const { rendered, visible } = useAnimatedPresence(project !== null, 300);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!rendered || !displayed) return null;

  const state = visible ? 'open' : 'closed';

  return (
    <div
      data-state={state}
      className="no-print modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-md dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        data-state={state}
        className="modal-panel relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#dcd8ce] bg-[#f8f7f2] shadow-2xl shadow-stone-900/15 dark:border-zinc-800/90 dark:bg-zinc-950 dark:shadow-black/85"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto">
        {(displayed.coverImage || displayed.videoUrl) && (
          <a
            href={displayed.videoUrl ?? displayed.liveUrl ?? displayed.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-video w-full overflow-hidden border-b border-[#e2ded5] bg-zinc-100 dark:border-zinc-800/90 dark:bg-zinc-900"
            aria-label={`Open ${displayed.title} ${displayed.videoUrl ? 'demo video' : 'project'}`}
          >
            {displayed.coverImage ? (
              <img
                src={displayed.coverImage}
                alt={`${displayed.title} preview artwork`}
                className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-95 dark:group-hover:brightness-105"
              />
            ) : (
              <YouTubeThumb
                videoUrl={displayed.videoUrl}
                alt={`${displayed.title} demo preview`}
                className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-95 dark:group-hover:brightness-105"
              />
            )}
          </a>
        )}

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-600 md:text-[12.5px] dark:text-zinc-400">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: displayed.accent }}
                />
                <span className="whitespace-nowrap">{displayed.year}</span>
                {displayed.highlight && (
                  <>
                    <span className="text-zinc-400 dark:text-zinc-600">·</span>
                    <span className="font-medium text-zinc-700 dark:font-normal dark:text-zinc-300">{displayed.highlight}</span>
                  </>
                )}
              </div>
              <h2
                id="project-modal-title"
                className="mt-2 text-base font-semibold text-zinc-950 md:text-[19px] dark:text-zinc-50"
              >
                {displayed.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="pressable flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-400/80 bg-zinc-200/85 text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:border-zinc-950 hover:bg-zinc-950 hover:text-white dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:border-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-zinc-950"
            >
              <X className="h-4 w-4 stroke-[2.25]" />
            </button>
          </div>

          <div className="mt-4 space-y-3 text-xs leading-6 text-zinc-700 md:text-[13.5px] md:leading-[1.7] dark:text-zinc-200">
            <p>{displayed.summary}</p>
            {displayed.details && (
              <p className="text-zinc-600 dark:text-zinc-300">{displayed.details}</p>
            )}
          </div>

          {displayed.highlights && displayed.highlights.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-[#e2ded5] pt-4 dark:border-zinc-800/80">
              <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500 md:text-[11.5px] dark:text-zinc-400">
                Highlights
              </h3>
              <ul className="space-y-1.5 text-[11.5px] leading-5 text-zinc-700 md:text-[13px] md:leading-6 dark:text-zinc-300">
                {displayed.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-[7px] h-1 w-1 shrink-0 rounded-full md:mt-[9px]"
                      style={{ backgroundColor: displayed.accent }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-1.5">
            {displayed.stack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-[#dcd8ce] bg-[#efede6] px-2 py-0.5 text-[11px] font-medium text-zinc-700 md:text-[12px] dark:border-zinc-700/80 dark:bg-zinc-900 dark:font-normal dark:text-zinc-300"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#e2ded5] pt-4 text-xs md:text-[13.5px] dark:border-zinc-800">
            {displayed.liveUrl && (
              <a
                href={displayed.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Live site
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={displayed.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-black dark:font-normal dark:text-zinc-100 dark:hover:text-white"
            >
              Source code
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {displayed.videoUrl && (
              <a
                href={displayed.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
              >
                Video demo
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {displayed.articleUrl && (
              <a
                href={displayed.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex items-center gap-1 text-zinc-600 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400"
              >
                Write-up
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {displayed.linkedinUrl && (
              <a
                href={displayed.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex items-center gap-1 text-zinc-600 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400"
              >
                LinkedIn post
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
