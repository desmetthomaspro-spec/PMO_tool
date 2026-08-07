import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, useProjects, useTasks } from '../store/AppContext';
import type { Project } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectModal } from '../components/ProjectModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { InsightsPanel } from '../components/InsightsPanel';

export function Dashboard() {
  const projects = useProjects();
  const tasks = useTasks();
  const { addProject, updateProject, deleteProject } = useApp();
  const navigate = useNavigate();

  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [creating, setCreating] = useState(false);
  const [deletingProject, setDeletingProject] = useState<Project | undefined>();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-fg">Projets</h1>
          <p className="text-sm text-muted">
            {projects.length} projet{projects.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Nouveau projet
        </button>
      </div>

      {projects.length > 0 && (
        <InsightsPanel
          projects={projects}
          tasks={tasks}
          onSelectTask={(task) => navigate(`/projects/${task.projectId}?task=${task.id}`)}
        />
      )}

      {projects.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border text-center">
          <p className="text-muted">Aucun projet pour l'instant.</p>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong"
          >
            Créer mon premier projet
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasks.filter((t) => t.projectId === project.id)}
              onEdit={() => setEditingProject(project)}
              onDelete={() => setDeletingProject(project)}
            />
          ))}
        </div>
      )}

      {(creating || editingProject) && (
        <ProjectModal
          project={editingProject}
          onSave={(project) => {
            if (editingProject) updateProject(project);
            else addProject(project);
            setCreating(false);
            setEditingProject(undefined);
          }}
          onClose={() => {
            setCreating(false);
            setEditingProject(undefined);
          }}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Supprimer le projet"
          message={`"${deletingProject.name}" et ses tâches seront déplacés vers la corbeille — récupérables depuis "Corbeille" tant qu'elle n'est pas vidée.`}
          onConfirm={() => {
            deleteProject(deletingProject.id);
            setDeletingProject(undefined);
          }}
          onCancel={() => setDeletingProject(undefined)}
        />
      )}
    </div>
  );
}
