import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp, useProject, useProjectTasks } from '../store/AppContext';
import { KanbanBoard } from '../components/KanbanBoard';
import { GanttChart } from '../components/GanttChart';
import { ProjectModal } from '../components/ProjectModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TaskModal } from '../components/TaskModal';
import { projectTasksToGroup } from '../utils/gantt';

type Tab = 'kanban' | 'gantt';

export function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const project = useProject(projectId);
  const tasks = useProjectTasks(projectId);
  const { updateProject, deleteProject, updateTask, deleteTask } = useApp();

  const [tab, setTab] = useState<Tab>('kanban');
  const [editingProject, setEditingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [ganttEditingTaskId, setGanttEditingTaskId] = useState<string | undefined>();

  // Deep-link support: /projects/:id?task=<taskId> opens that task's modal directly.
  useEffect(() => {
    const taskId = searchParams.get('task');
    if (taskId) {
      setGanttEditingTaskId(taskId);
      const next = new URLSearchParams(searchParams);
      next.delete('task');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (!project) {
    return <Navigate to="/" replace />;
  }

  const ganttEditingTask = tasks.find((t) => t.id === ganttEditingTaskId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Tous les projets
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{project.name}</h1>
            {project.description && <p className="text-sm text-slate-500">{project.description}</p>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditingProject(true)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Modifier
          </button>
          <button
            type="button"
            onClick={() => setDeletingProject(true)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Supprimer
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('kanban')}
          className={`border-b-2 px-3 py-2 text-sm font-medium ${
            tab === 'kanban' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Kanban
        </button>
        <button
          type="button"
          onClick={() => setTab('gantt')}
          className={`border-b-2 px-3 py-2 text-sm font-medium ${
            tab === 'gantt' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Gantt
        </button>
      </div>

      {tab === 'kanban' ? (
        <KanbanBoard projectId={project.id} tasks={tasks} />
      ) : (
        <GanttChart
          groups={[projectTasksToGroup(project, tasks)]}
          showGroupHeaders={false}
          onRowClick={(id) => setGanttEditingTaskId(id)}
          emptyMessage="Ajoutez des tâches dans le Kanban pour les voir apparaître ici."
        />
      )}

      {editingProject && (
        <ProjectModal
          project={project}
          onSave={(p) => {
            updateProject(p);
            setEditingProject(false);
          }}
          onClose={() => setEditingProject(false)}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Supprimer le projet"
          message={`Voulez-vous vraiment supprimer "${project.name}" ? Toutes ses tâches seront également supprimées.`}
          onConfirm={() => {
            deleteProject(project.id);
            navigate('/');
          }}
          onCancel={() => setDeletingProject(false)}
        />
      )}

      {ganttEditingTask && (
        <TaskModal
          projectId={project.id}
          task={ganttEditingTask}
          allProjectTasks={tasks}
          onSave={(t) => {
            updateTask(t);
            setGanttEditingTaskId(undefined);
          }}
          onDelete={(id) => {
            deleteTask(id);
            setGanttEditingTaskId(undefined);
          }}
          onClose={() => setGanttEditingTaskId(undefined)}
        />
      )}
    </div>
  );
}
