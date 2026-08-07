import { useNavigate } from 'react-router-dom';
import type { Project, Task } from '../types';

interface ProjectCardProps {
  project: Project;
  tasks: Task[];
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, tasks, onEdit, onDelete }: ProjectCardProps) {
  const navigate = useNavigate();
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const avgProgress = total === 0 ? 0 : Math.round(tasks.reduce((s, t) => s + t.progress, 0) / total);

  return (
    <div
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group flex cursor-pointer flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
          <h3 className="font-semibold text-slate-900">{project.name}</h3>
        </div>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Modifier"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
            aria-label="Supprimer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6h16z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {project.description && (
        <p className="line-clamp-2 text-sm text-slate-500">{project.description}</p>
      )}

      <div className="mt-auto space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {done}/{total} tâche{total > 1 ? 's' : ''} terminée{done > 1 ? 's' : ''}
          </span>
          <span className="font-medium text-slate-700">{avgProgress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full"
            style={{ width: `${avgProgress}%`, backgroundColor: project.color }}
          />
        </div>
      </div>
    </div>
  );
}
