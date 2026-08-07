import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { PROJECT_COLORS, type Project } from '../types';
import { Modal } from './Modal';

interface ProjectModalProps {
  project?: Project;
  onSave: (project: Project) => void;
  onClose: () => void;
}

export function ProjectModal({ project, onSave, onClose }: ProjectModalProps) {
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [color, setColor] = useState(project?.color ?? PROJECT_COLORS[0]);
  const [budget, setBudget] = useState(project?.budget !== undefined ? String(project.budget) : '');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Le nom du projet est requis.');
      return;
    }
    const parsedBudget = budget.trim() === '' ? undefined : Number(budget);
    onSave({
      id: project?.id ?? uuid(),
      name: name.trim(),
      description: description.trim() || undefined,
      color,
      budget: parsedBudget !== undefined && !Number.isNaN(parsedBudget) ? parsedBudget : undefined,
      createdAt: project?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <Modal title={project ? 'Modifier le projet' : 'Nouveau projet'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Nom du projet</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Ex : Lancement site vitrine"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Optionnel"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-fg">Couleur</label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-surface ${color === c ? 'ring-2 ring-fg' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Budget (€, optionnel)</label>
          <input
            type="number"
            min={0}
            step={1}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Ex : 8000"
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}
