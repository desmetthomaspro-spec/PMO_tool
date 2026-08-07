import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { Milestone } from '../types';
import { todayISO } from '../utils/date';
import { Modal } from './Modal';

interface MilestoneModalProps {
  projectId: string;
  milestone?: Milestone;
  onSave: (milestone: Milestone) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export function MilestoneModal({ projectId, milestone, onSave, onDelete, onClose }: MilestoneModalProps) {
  const [title, setTitle] = useState(milestone?.title ?? '');
  const [date, setDate] = useState(milestone?.date ?? todayISO());
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Le titre est requis.');
      return;
    }
    onSave({
      id: milestone?.id ?? uuid(),
      projectId,
      title: title.trim(),
      date,
      createdAt: milestone?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <Modal title={milestone ? 'Modifier le jalon' : 'Nouveau jalon'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Titre</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Ex : Mise en ligne"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex items-center justify-between pt-2">
          <div>
            {milestone && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(milestone.id)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-danger hover:bg-danger-soft"
              >
                Supprimer
              </button>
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
