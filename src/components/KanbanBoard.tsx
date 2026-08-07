import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { PRIORITY_META, STATUS_COLUMNS, type Task, type TaskStatus } from '../types';
import { useApp } from '../store/AppContext';
import { computeCriticalPath } from '../utils/criticalPath';
import { KanbanColumn } from './KanbanColumn';
import { TaskModal } from './TaskModal';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  projectId: string;
  tasks: Task[];
}

export function KanbanBoard({ projectId, tasks }: KanbanBoardProps) {
  const { addTask, updateTask, deleteTask, moveTask } = useApp();
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [creatingStatus, setCreatingStatus] = useState<TaskStatus | undefined>();
  const [activeTask, setActiveTask] = useState<Task | undefined>();
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showCritical, setShowCritical] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const tasksById = new Map(tasks.map((t) => [t.id, t]));
  const allTags = useMemo(() => Array.from(new Set(tasks.flatMap((t) => t.tags))).sort(), [tasks]);
  const criticalIds = useMemo(() => (showCritical ? computeCriticalPath(tasks) : new Set<string>()), [showCritical, tasks]);

  const filteredTasks = tasks.filter((t) => {
    if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
    if (tagFilter && !t.tags.includes(tagFilter)) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    return true;
  });
  const filtersActive = Boolean(search.trim() || tagFilter || priorityFilter);

  const columns = STATUS_COLUMNS.map((col) => ({
    ...col,
    tasks: filteredTasks.filter((t) => t.status === col.id).sort((a, b) => a.order - b.order),
  }));

  function handleDragStart(event: DragStartEvent) {
    setActiveTask(tasksById.get(String(event.active.id)));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(undefined);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeTaskItem = tasksById.get(activeId);
    if (!activeTaskItem) return;

    const isOverColumn = STATUS_COLUMNS.some((c) => c.id === overId);
    let destStatus: TaskStatus;
    let destIndex: number;

    if (isOverColumn) {
      destStatus = overId as TaskStatus;
      destIndex = tasks.filter((t) => t.status === destStatus && t.id !== activeId).length;
    } else {
      const overTask = tasksById.get(overId);
      if (!overTask) return;
      destStatus = overTask.status;
      const columnTasks = tasks
        .filter((t) => t.status === destStatus && t.id !== activeId)
        .sort((a, b) => a.order - b.order);
      destIndex = columnTasks.findIndex((t) => t.id === overId);
      if (destIndex === -1) destIndex = columnTasks.length;
    }

    if (destStatus === activeTaskItem.status && destIndex === activeTaskItem.order) return;
    moveTask(activeId, destStatus, destIndex);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une tâche…"
          className="w-full min-w-0 flex-1 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none sm:w-auto"
        />
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="rounded-lg border border-border-strong bg-surface px-2 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
        >
          <option value="">Tous les tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-border-strong bg-surface px-2 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
        >
          <option value="">Toutes priorités</option>
          {PRIORITY_META.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        {filtersActive && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setTagFilter('');
              setPriorityFilter('');
            }}
            className="text-sm text-muted hover:text-fg"
          >
            Réinitialiser
          </button>
        )}
        <label className="ml-auto flex cursor-pointer items-center gap-2 rounded-lg border border-border-strong px-3 py-1.5 text-sm text-fg">
          <input
            type="checkbox"
            checked={showCritical}
            onChange={(e) => setShowCritical(e.target.checked)}
            className="accent-danger"
          />
          Chemin critique
        </label>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col) => (
            <KanbanColumn
              key={col.id}
              status={col.id}
              label={col.label}
              tasks={col.tasks}
              tasksById={tasksById}
              criticalIds={criticalIds}
              onAddTask={() => setCreatingStatus(col.id)}
              onTaskClick={(task) => setEditingTask(task)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              dependencyTitles={[]}
              blockedByIncomplete={false}
              onClick={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {(editingTask || creatingStatus) && (
        <TaskModal
          projectId={projectId}
          task={editingTask}
          defaultStatus={creatingStatus}
          allProjectTasks={tasks}
          onSave={(task) => {
            if (editingTask) {
              updateTask(task);
            } else {
              addTask({ ...task, order: tasks.filter((t) => t.status === task.status).length });
            }
            setEditingTask(undefined);
            setCreatingStatus(undefined);
          }}
          onDelete={
            editingTask
              ? (id) => {
                  deleteTask(id);
                  setEditingTask(undefined);
                }
              : undefined
          }
          onClose={() => {
            setEditingTask(undefined);
            setCreatingStatus(undefined);
          }}
        />
      )}
    </div>
  );
}
