import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { PRIORITY_META, STATUS_COLUMNS, type Subtask, type Task, type TaskPriority, type TaskStatus, type TimeLogEntry } from '../types';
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

const inputClass =
  'w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none';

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
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [start, setStart] = useState(task?.start ?? todayISO());
  const [end, setEnd] = useState(task?.end ?? todayISO());
  const [progress, setProgress] = useState(task?.progress ?? 0);
  const [estimatedHours, setEstimatedHours] = useState<string>(
    task?.estimatedHours !== undefined ? String(task.estimatedHours) : '',
  );
  const [dependencies, setDependencies] = useState<string[]>(task?.dependencies ?? []);
  const [tags, setTags] = useState<string[]>(task?.tags ?? []);
  const [tagDraft, setTagDraft] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>(task?.subtasks ?? []);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [timeLog, setTimeLog] = useState<TimeLogEntry[]>(task?.timeLog ?? []);
  const [logDate, setLogDate] = useState(todayISO());
  const [logHours, setLogHours] = useState('');
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const candidateId = task?.id ?? '__new__';
  const selectableTasks = allProjectTasks.filter((t) => t.id !== task?.id);
  const totalLogged = timeLog.reduce((s, l) => s + l.hours, 0);

  function toggleDependency(depId: string) {
    if (dependencies.includes(depId)) {
      setDependencies(dependencies.filter((d) => d !== depId));
      return;
    }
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

  function addTag() {
    const value = tagDraft.trim();
    if (!value || tags.includes(value)) {
      setTagDraft('');
      return;
    }
    setTags([...tags, value]);
    setTagDraft('');
  }

  function addSubtask() {
    const value = subtaskDraft.trim();
    if (!value) return;
    setSubtasks([...subtasks, { id: uuid(), title: value, done: false }]);
    setSubtaskDraft('');
  }

  function addTimeLog() {
    const hours = Number(logHours);
    if (!logDate || !hours || hours <= 0) return;
    setTimeLog([...timeLog, { id: uuid(), date: logDate, hours }]);
    setLogHours('');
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
    const parsedEstimate = estimatedHours.trim() === '' ? undefined : Number(estimatedHours);
    onSave({
      id: task?.id ?? uuid(),
      projectId,
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      start,
      end,
      progress,
      dependencies,
      tags,
      subtasks,
      estimatedHours: parsedEstimate !== undefined && !Number.isNaN(parsedEstimate) ? parsedEstimate : undefined,
      timeLog,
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
            className={inputClass}
            placeholder="Ex : Maquettes UI"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className={inputClass}
            placeholder="Optionnel"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Statut</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className={inputClass}>
              {STATUS_COLUMNS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Priorité</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className={inputClass}>
              {PRIORITY_META.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Début</label>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Fin</label>
            <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Progression : {progress}%</label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-2.5 w-full accent-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Charge estimée (heures)</label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
              className={inputClass}
              placeholder="Ex : 8"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-fg">Tags</label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 rounded-full bg-surface-hover px-2.5 py-1 text-xs text-fg"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => setTags(tags.filter((t) => t !== tag))}
                  className="text-subtle hover:text-danger"
                  aria-label={`Retirer le tag ${tag}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              className={inputClass}
              placeholder="Ajouter un tag puis Entrée"
            />
            <button
              type="button"
              onClick={addTag}
              className="shrink-0 rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
            >
              Ajouter
            </button>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-fg">
            Sous-tâches {subtasks.length > 0 && `(${subtasks.filter((s) => s.done).length}/${subtasks.length})`}
          </label>
          {subtasks.length > 0 && (
            <ul className="mb-2 space-y-1">
              {subtasks.map((sub) => (
                <li key={sub.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-hover">
                  <input
                    type="checkbox"
                    checked={sub.done}
                    onChange={() =>
                      setSubtasks(subtasks.map((s) => (s.id === sub.id ? { ...s, done: !s.done } : s)))
                    }
                    className="accent-accent"
                  />
                  <span className={`flex-1 truncate text-sm ${sub.done ? 'text-subtle line-through' : 'text-fg'}`}>
                    {sub.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubtasks(subtasks.filter((s) => s.id !== sub.id))}
                    className="text-subtle hover:text-danger"
                    aria-label={`Supprimer la sous-tâche ${sub.title}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input
              value={subtaskDraft}
              onChange={(e) => setSubtaskDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSubtask();
                }
              }}
              className={inputClass}
              placeholder="Ajouter une sous-tâche puis Entrée"
            />
            <button
              type="button"
              onClick={addSubtask}
              className="shrink-0 rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
            >
              Ajouter
            </button>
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

        <div>
          <label className="mb-2 block text-sm font-medium text-fg">
            Temps passé — {totalLogged}h{estimatedHours && ` / ${estimatedHours}h estimées`}
          </label>
          {timeLog.length > 0 && (
            <ul className="mb-2 space-y-1">
              {timeLog.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm">
                  <span className="text-subtle">{entry.date}</span>
                  <span className="flex-1 font-medium text-fg">{entry.hours}h</span>
                  <button
                    type="button"
                    onClick={() => setTimeLog(timeLog.filter((l) => l.id !== entry.id))}
                    className="text-subtle hover:text-danger"
                    aria-label="Supprimer cette entrée"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className={`${inputClass} w-auto flex-1`} />
            <input
              type="number"
              min={0}
              step={0.25}
              value={logHours}
              onChange={(e) => setLogHours(e.target.value)}
              placeholder="Heures"
              className={`${inputClass} w-24`}
            />
            <button
              type="button"
              onClick={addTimeLog}
              className="shrink-0 rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
            >
              Ajouter
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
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
              className="flex-1 rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-fg hover:bg-surface-hover sm:flex-none"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong sm:flex-none"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
