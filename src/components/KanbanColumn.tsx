import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  tasksById: Map<string, Task>;
  onAddTask: () => void;
  onTaskClick: (task: Task) => void;
}

export function KanbanColumn({
  status,
  label,
  tasks,
  tasksById,
  onAddTask,
  onTaskClick,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-slate-100/80">
      <div className="flex items-center justify-between px-3 pb-2 pt-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-700">{label}</h3>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
          aria-label={`Ajouter une tâche à ${label}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div
        ref={setNodeRef}
        className={`flex min-h-24 flex-1 flex-col gap-2 rounded-lg p-2 transition-colors ${
          isOver ? 'bg-blue-50' : ''
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => {
            const depTitles = task.dependencies
              .map((id) => tasksById.get(id))
              .filter((t): t is Task => Boolean(t))
              .map((t) => t.title);
            const blockedByIncomplete =
              status !== 'done' &&
              task.dependencies.some((id) => {
                const dep = tasksById.get(id);
                return dep && dep.status !== 'done';
              });
            return (
              <TaskCard
                key={task.id}
                task={task}
                dependencyTitles={depTitles}
                blockedByIncomplete={blockedByIncomplete}
                onClick={() => onTaskClick(task)}
              />
            );
          })}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-6 text-xs text-slate-400">
            Aucune tâche
          </div>
        )}
      </div>
    </div>
  );
}
