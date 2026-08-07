import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';
import { formatDisplay } from '../utils/date';

interface TaskCardProps {
  task: Task;
  dependencyTitles: string[];
  blockedByIncomplete: boolean;
  onClick: () => void;
}

export function TaskCard({ task, dependencyTitles, blockedByIncomplete, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="cursor-grab space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <p className="text-sm font-medium text-slate-900">{task.title}</p>
      {task.description && (
        <p className="line-clamp-2 text-xs text-slate-500">{task.description}</p>
      )}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          {formatDisplay(task.start)} → {formatDisplay(task.end)}
        </span>
        <span className="font-medium">{task.progress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-500"
          style={{ width: `${task.progress}%` }}
        />
      </div>
      {dependencyTitles.length > 0 && (
        <div
          className={`flex items-center gap-1 text-xs ${blockedByIncomplete ? 'text-amber-600' : 'text-slate-400'}`}
          title={dependencyTitles.join(', ')}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07l-1.5 1.5" strokeLinecap="round" />
            <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.5-1.5" strokeLinecap="round" />
          </svg>
          <span>{dependencyTitles.length} dépendance{dependencyTitles.length > 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  );
}
