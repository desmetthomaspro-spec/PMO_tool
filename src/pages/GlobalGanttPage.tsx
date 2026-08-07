import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, useMilestones, useProjects, useTasks } from '../store/AppContext';
import { GanttChart } from '../components/GanttChart';
import { TaskModal } from '../components/TaskModal';
import { projectTasksToGroup } from '../utils/gantt';

export function GlobalGanttPage() {
  const projects = useProjects();
  const tasks = useTasks();
  const milestones = useMilestones();
  const { updateTask, deleteTask } = useApp();
  const navigate = useNavigate();
  const [editingTaskId, setEditingTaskId] = useState<string | undefined>();

  const groups = useMemo(
    () =>
      projects
        .map((project) =>
          projectTasksToGroup(
            project,
            tasks.filter((t) => t.projectId === project.id),
            milestones.filter((m) => m.projectId === project.id),
          ),
        )
        .filter((g) => g.rows.length > 0),
    [projects, tasks, milestones],
  );

  const editingTask = tasks.find((t) => t.id === editingTaskId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-fg">Gantt global</h1>
        <p className="text-sm text-muted">
          Vue d'ensemble de toutes les tâches, tous projets confondus, avec leurs dépendances.
        </p>
      </div>

      <GanttChart
        groups={groups}
        onRowClick={(id) => setEditingTaskId(id)}
        emptyMessage="Créez un projet et des tâches pour voir la vue Gantt globale."
      />

      {editingTask && (
        <TaskModal
          projectId={editingTask.projectId}
          task={editingTask}
          allProjectTasks={tasks.filter((t) => t.projectId === editingTask.projectId)}
          onSave={(t) => {
            updateTask(t);
            setEditingTaskId(undefined);
          }}
          onDelete={(id) => {
            deleteTask(id);
            setEditingTaskId(undefined);
          }}
          onClose={() => setEditingTaskId(undefined)}
        />
      )}

      {groups.length > 0 && (
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 text-sm text-muted hover:text-fg"
        >
          ← Retour aux projets
        </button>
      )}
    </div>
  );
}
