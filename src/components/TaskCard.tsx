import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PRIORITY_BY_ID, type Task } from '../types';
import { formatDisplay } from '../utils/date';

interface TaskCardProps {
  task: Task;
  dependencyTitles: string[];
  blockedByIncomplete: boolean;
  critical?: boolean;
  onClick: () => void;
}

export function TaskCard({ task, dependencyTitles, blockedByIncomplete, critical, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const priority = PRIORITY_BY_ID[task.priority];
  const subtaskDone = task.subtasks.filter((s) => s.done).length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`cursor-grab space-y-2 rounded-lg border bg-surface p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing ${
        critical ? 'border-danger' : 'border-border'
      }`}
    >
      <div className="flex items-start gap-2">
        <span
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: priority.color }}
          title={`Priorité ${priority.label.toLowerCase()}`}
        />
        <p className="flex-1 text-sm font-medium text-fg">{task.title}</p>
        {critical && (
          <span className="shrink-0 rounded-full bg-danger-soft px-1.5 py-0.5 text-[10px] font-medium uppercase text-danger">
            Critique
          </span>
        )}
      </div>
      {task.description && (
        <p className="line-clamp-2 text-xs text-muted">{task.description}</p>
      )}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-surface-hover px-2 py-0.5 text-[11px] text-muted">
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          {formatDisplay(task.start)} → {formatDisplay(task.end)}
        </span>
        <span className="font-medium">{task.progress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${task.progress}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
        {dependencyTitles.length > 0 && (
          <span
            className={`flex items-center gap-1 ${blockedByIncomplete ? 'text-warning' : 'text-subtle'}`}
            title={dependencyTitles.join(', ')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07l-1.5 1.5" strokeLinecap="round" />
              <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.5-1.5" strokeLinecap="round" />
            </svg>
            {dependencyTitles.length} dépendance{dependencyTitles.length > 1 ? 's' : ''}
          </span>
        )}
        {task.subtasks.length > 0 && (
          <span className="flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {subtaskDone}/{task.subtasks.length}
          </span>
        )}
        {task.estimatedHours !== undefined && (
          <span className="flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {task.timeLog.reduce((s, l) => s + l.hours, 0)}h / {task.estimatedHours}h
          </span>
        )}
      </div>
    </div>
  );
}
