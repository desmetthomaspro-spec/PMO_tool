import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { STATUS_COLUMNS, type Task, type TaskStatus } from '../types';
import { todayISO } from '../utils/date';
import { wouldCreateCycle } from '../utils/cycles';
import { Modal } from './Modal';

interface TaskModalProps {
  projectId: string;
  task?: Task;
  allProjectTasks: Task[];
  defaultStatus?: TaskStatus;
  onSave: (task: Task) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export function TaskModal({
  projectId,
  task,
  allProjectTasks,
  defaultStatus,
  onSave,
  onDelete,
  onClose,
}: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus ?? 'todo');
  const [start, setStart] = useState(task?.start ?? todayISO());
  const [end, setEnd] = useState(task?.end ?? todayISO());
  const [progress, setProgress] = useState(task?.progress ?? 0);
  const [dependencies, setDependencies] = useState<string[]>(task?.dependencies ?? []);
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const candidateId = task?.id ?? '__new__';
  const selectableTasks = allProjectTasks.filter((t) => t.id !== task?.id);

  function toggleDependency(depId: string) {
    if (dependencies.includes(depId)) {
      setDependencies(dependencies.filter((d) => d !== depId));
      return;
    }
    // use a temp task list including this task so cycle-check works even for new tasks
    const tasksForCheck = task
      ? allProjectTasks
      : [...allProjectTasks, { id: candidateId, dependencies } as Task];
    if (wouldCreateCycle(tasksForCheck, candidateId, depId)) {
      setError(`Impossible : cela créerait une dépendance circulaire avec "${allProjectTasks.find((t) => t.id === depId)?.title}".`);
      return;
    }
    setError('');
    setDependencies([...dependencies, depId]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Le titre est requis.');
      return;
    }
    if (end < start) {
      setError('La date de fin doit être après la date de début.');
      return;
    }
    onSave({
      id: task?.id ?? uuid(),
      projectId,
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      start,
      end,
      progress,
      dependencies,
      order: task?.order ?? 0,
      createdAt: task?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <Modal title={task ? 'Modifier la tâche' : 'Nouvelle tâche'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Titre</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Ex : Maquettes UI"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Optionnel"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-sm font-medium text-fg">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            >
              {STATUS_COLUMNS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Début</label>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Fin</label>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-sm font-medium text-fg">
              Progression : {progress}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-fg">
            Dépendances (tâches à terminer avant celle-ci)
          </label>
          {selectableTasks.length === 0 ? (
            <p className="text-sm text-subtle">Aucune autre tâche dans ce projet.</p>
          ) : (
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
              {selectableTasks.map((t) => (
                <label
                  key={t.id}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-hover"
                >
                  <input
                    type="checkbox"
                    checked={dependencies.includes(t.id)}
                    onChange={() => toggleDependency(t.id)}
                    className="accent-accent"
                  />
                  <span className="truncate">{t.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex items-center justify-between pt-2">
          <div>
            {task && onDelete && !confirmingDelete && (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-danger hover:bg-danger-soft"
              >
                Supprimer
              </button>
            )}
            {task && onDelete && confirmingDelete && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">Confirmer ?</span>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="rounded-lg bg-danger px-3 py-1.5 text-sm font-medium text-danger-fg hover:bg-danger-strong"
                >
                  Oui, supprimer
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-surface-hover"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>
          <div className="flex gap-2">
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
        </div>
      </form>
    </Modal>
  );
}
