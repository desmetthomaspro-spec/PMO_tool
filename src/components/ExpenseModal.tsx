import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { Expense } from '../types';
import { todayISO } from '../utils/date';
import { Modal } from './Modal';

interface ExpenseModalProps {
  projectId: string;
  expense?: Expense;
  onSave: (expense: Expense) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export function ExpenseModal({ projectId, expense, onSave, onDelete, onClose }: ExpenseModalProps) {
  const [label, setLabel] = useState(expense?.label ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [date, setDate] = useState(expense?.date ?? todayISO());
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!label.trim()) {
      setError('Le libellé est requis.');
      return;
    }
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setError('Le montant doit être un nombre positif.');
      return;
    }
    onSave({
      id: expense?.id ?? uuid(),
      projectId,
      label: label.trim(),
      amount: parsedAmount,
      date,
    });
  }

  return (
    <Modal title={expense ? 'Modifier la dépense' : 'Nouvelle dépense'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-fg">Libellé</label>
          <input
            autoFocus
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
            placeholder="Ex : Licence design"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-fg">Montant (€)</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
              placeholder="0"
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
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex items-center justify-between pt-2">
          <div>
            {expense && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(expense.id)}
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
