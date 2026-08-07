import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp, useProject, useProjectExpenses, useProjectMilestones, useProjectTasks } from '../store/AppContext';
import { KanbanBoard } from '../components/KanbanBoard';
import { GanttChart } from '../components/GanttChart';
import { ProjectModal } from '../components/ProjectModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TaskModal } from '../components/TaskModal';
import { MilestoneModal } from '../components/MilestoneModal';
import { BudgetPanel } from '../components/BudgetPanel';
import { projectTasksToGroup } from '../utils/gantt';
import type { Milestone } from '../types';

type Tab = 'kanban' | 'gantt' | 'budget';

const TABS: { id: Tab; label: string }[] = [
  { id: 'kanban', label: 'Kanban' },
  { id: 'gantt', label: 'Gantt' },
  { id: 'budget', label: 'Budget' },
];

export function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const project = useProject(projectId);
  const tasks = useProjectTasks(projectId);
  const milestones = useProjectMilestones(projectId);
  const expenses = useProjectExpenses(projectId);
  const { updateProject, deleteProject, updateTask, deleteTask, addMilestone, updateMilestone, deleteMilestone } =
    useApp();

  const [tab, setTab] = useState<Tab>('kanban');
  const [editingProject, setEditingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [ganttEditingTaskId, setGanttEditingTaskId] = useState<string | undefined>();
  const [editingMilestone, setEditingMilestone] = useState<Milestone | undefined>();
  const [creatingMilestone, setCreatingMilestone] = useState(false);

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
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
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
            <h1 className="font-display text-2xl font-semibold text-fg">{project.name}</h1>
            {project.description && <p className="text-sm text-muted">{project.description}</p>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditingProject(true)}
            className="rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-hover"
          >
            Modifier
          </button>
          <button
            type="button"
            onClick={() => setDeletingProject(true)}
            className="rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger-soft"
          >
            Supprimer
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t.id ? 'border-accent text-accent-strong' : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'kanban' && <KanbanBoard projectId={project.id} tasks={tasks} />}

      {tab === 'gantt' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCreatingMilestone(true)}
              className="rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-hover"
            >
              + Jalon
            </button>
          </div>
          <GanttChart
            groups={[projectTasksToGroup(project, tasks, milestones)]}
            showGroupHeaders={false}
            onRowClick={(id) => setGanttEditingTaskId(id)}
            onMilestoneClick={(id) => setEditingMilestone(milestones.find((m) => m.id === id))}
            emptyMessage="Ajoutez des tâches dans le Kanban pour les voir apparaître ici."
          />
        </div>
      )}

      {tab === 'budget' && <BudgetPanel project={project} expenses={expenses} />}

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
          message={`"${project.name}" et ses tâches seront déplacés vers la corbeille — récupérables depuis "Corbeille" tant qu'elle n'est pas vidée.`}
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

      {(creatingMilestone || editingMilestone) && (
        <MilestoneModal
          projectId={project.id}
          milestone={editingMilestone}
          onSave={(m) => {
            if (editingMilestone) updateMilestone(m);
            else addMilestone(m);
            setCreatingMilestone(false);
            setEditingMilestone(undefined);
          }}
          onDelete={(id) => {
            deleteMilestone(id);
            setEditingMilestone(undefined);
          }}
          onClose={() => {
            setCreatingMilestone(false);
            setEditingMilestone(undefined);
          }}
        />
      )}
    </div>
  );
}
