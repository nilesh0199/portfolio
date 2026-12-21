import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { YouTubeThumb } from './YouTubeThumb';

interface ProjectsSectionProps {
  onSelect: (project: ProjectItem) => void;
  limit?: number;
}

/**
 * Clean responsive 2-column project card grid.
 * Used with `limit={2}` on the calm Home tab and full 6 builds on the Projects tab.
 */
export function ProjectsSection({ onSelect, limit }: ProjectsSectionProps) {
  const items = limit ? PROJECTS.slice(0, limit) : PROJECTS;

  return (
    <div className={limit ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6' : 'grid grid-cols-1 gap-5 sm:grid-cols-2'}>
      {items.map((project) => (
        <button
          key={project.slug}
          type="button"
          onClick={() => onSelect(project)}
          className="group pressable-card relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white text-left shadow-[0_1px_3px_rgba(0,0,0,0.03),0_10px_28px_-14px_rgba(0,0,0,0.08)] hover:border-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-zinc-800/85 dark:bg-zinc-950/75 dark:shadow-none dark:hover:border-zinc-600/90"
        >
          {/* 16:9 project cover */}
          <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-200/80 bg-zinc-100 dark:border-zinc-800/80 dark:bg-zinc-900">
            {project.coverImage ? (
              <img
                src={project.coverImage}
                alt={`${project.title} preview artwork`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.96] dark:group-hover:brightness-105"
              />
            ) : (
              <YouTubeThumb
                videoUrl={project.videoUrl}
                alt={`${project.title} demo thumbnail`}
                className="h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] dark:brightness-[0.95] dark:group-hover:brightness-100"
              />
            )}
          </div>

          {/* Minimal metadata */}
          <div className="flex flex-1 flex-col justify-between gap-1.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full opacity-90"
                  style={{ backgroundColor: project.accent }}
                />
                <span className="truncate text-xs font-medium text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                  {project.title}
                </span>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600 dark:text-zinc-600 dark:group-hover:text-emerald-400" />
            </div>
            <p className="line-clamp-1 text-[11px] leading-4 text-zinc-500">
              {project.tagline}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
