import { useState } from 'react';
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
import { STATUS_COLUMNS, type Task, type TaskStatus } from '../types';
import { useApp } from '../store/AppContext';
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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const tasksById = new Map(tasks.map((t) => [t.id, t]));
  const columns = STATUS_COLUMNS.map((col) => ({
    ...col,
    tasks: tasks.filter((t) => t.status === col.id).sort((a, b) => a.order - b.order),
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
