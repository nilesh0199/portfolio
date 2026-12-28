import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { YouTubeThumb } from './YouTubeThumb';

interface ProjectsSectionProps {
  onSelect: (project: ProjectItem) => void;
  limit?: number;
  detailed?: boolean;
}

/**
 * Responsive 2-column project card grid.
 * - Calm compact mode on Home (`limit={2}`): crisp cover, title, and plain 2-line description.
 * - Detailed mode on Projects (`detailed`): full explanation, milestone/date, stack tags, and direct links.
 */
export function ProjectsSection({ onSelect, limit, detailed = false }: ProjectsSectionProps) {
  const items = limit ? PROJECTS.slice(0, limit) : PROJECTS;

  return (
    <div
      className={
        limit
          ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6'
          : detailed
            ? 'grid grid-cols-1 gap-6 sm:grid-cols-2'
            : 'grid grid-cols-1 gap-5 sm:grid-cols-2'
      }
    >
      {items.map((project) => {
        if (!detailed) {
          return (
            <button
              key={project.slug}
              type="button"
              onClick={() => onSelect(project)}
              className="group pressable-card relative flex flex-col overflow-hidden rounded-2xl border border-[#dcd8ce] bg-[#f8f7f2] text-left shadow-[0_1px_3px_rgba(28,25,23,0.05),0_10px_28px_-14px_rgba(28,25,23,0.08)] hover:border-[#c8c3b6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-zinc-800 dark:bg-zinc-950/90 dark:shadow-none dark:hover:border-zinc-600"
            >
              {/* 16:9 project cover */}
              <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                {project.coverImage ? (
                  <img
                    src={project.coverImage}
                    alt={`${project.title} preview artwork`}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.98] dark:group-hover:brightness-105"
                  />
                ) : (
                  <YouTubeThumb
                    videoUrl={project.videoUrl}
                    alt={`${project.title} demo thumbnail`}
                    eager
                    className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.98] dark:group-hover:brightness-105"
                  />
                )}
              </div>

              {/* Minimal metadata */}
              <div className="flex flex-1 flex-col justify-between gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accent }}
                    />
                    <span className="truncate text-xs font-medium text-zinc-950 group-hover:text-black md:text-[14px] dark:text-zinc-50 dark:group-hover:text-white">
                      {project.title}
                    </span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400" />
                </div>
                <p className="line-clamp-2 text-[11.5px] leading-[1.48] text-zinc-600 md:text-[12.5px] md:leading-[1.55] dark:text-zinc-400">
                  {project.tagline}
                </p>
              </div>
            </button>
          );
        }

        return (
          <article
            key={project.slug}
            onClick={() => onSelect(project)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(project);
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={`Open ${project.title} details`}
            className="group pressable-card relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#dcd8ce] bg-[#f8f7f2] text-left shadow-[0_1px_3px_rgba(28,25,23,0.05),0_10px_28px_-14px_rgba(28,25,23,0.08)] hover:border-[#c8c3b6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-zinc-800 dark:bg-zinc-950/90 dark:shadow-none dark:hover:border-zinc-600"
          >
            {/* 16:9 project cover */}
            <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              {project.coverImage ? (
                <img
                  src={project.coverImage}
                  alt={`${project.title} preview artwork`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.98] dark:group-hover:brightness-105"
                />
              ) : (
                <YouTubeThumb
                  videoUrl={project.videoUrl}
                  alt={`${project.title} demo thumbnail`}
                  className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.98] dark:group-hover:brightness-105"
                />
              )}
            </div>

            {/* Detailed project body */}
            <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-zinc-600 md:text-[12px] dark:text-zinc-400">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: project.accent }}
                  />
                  <span className="tabular-nums">{project.year}</span>
                  {project.highlight && (
                    <>
                      <span className="text-zinc-400 dark:text-zinc-600">·</span>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {project.highlight}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-950 group-hover:text-black md:text-[15.5px] dark:text-zinc-50 dark:group-hover:text-white">
                    {project.title}
                  </h2>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700 dark:text-zinc-400 dark:group-hover:text-emerald-400" />
                </div>
              </div>

              <p className="line-clamp-2 text-[11.5px] leading-[1.55] text-zinc-700 md:text-[13px] md:leading-[1.6] dark:text-zinc-300">
                {project.tagline}
              </p>

              <div className="mt-auto space-y-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#dcd8ce] bg-[#efede6] px-1.5 py-0.5 text-[11px] text-zinc-700 md:px-2 md:text-[11.5px] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#e2ded5] pt-3 text-[11px] md:text-[12.5px] dark:border-zinc-800/80">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="pressable inline-flex items-center gap-0.5 font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                    >
                      Live
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="pressable inline-flex items-center gap-0.5 font-medium text-zinc-900 hover:text-black dark:font-normal dark:text-zinc-200 dark:hover:text-white"
                  >
                    Code
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                  {project.videoUrl && (
                    <a
                      href={project.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="pressable inline-flex items-center gap-0.5 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                    >
                      Demo
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
