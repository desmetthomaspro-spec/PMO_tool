import { useState } from 'react';
import type { Expense, Project } from '../types';
import { useApp } from '../store/AppContext';
import { formatDisplay } from '../utils/date';
import { ExpenseModal } from './ExpenseModal';

interface BudgetPanelProps {
  project: Project;
  expenses: Expense[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

export function BudgetPanel({ project, expenses }: BudgetPanelProps) {
  const { addExpense, updateExpense, deleteExpense } = useApp();
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();
  const [creating, setCreating] = useState(false);

  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const budget = project.budget ?? 0;
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const overBudget = budget > 0 && spent > budget;
  const sorted = expenses.slice().sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-surface p-4">
        {budget > 0 ? (
          <>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-semibold text-fg">{formatCurrency(spent)}</span>
              <span className="text-sm text-muted">sur {formatCurrency(budget)} budgétés</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
              <div
                className={`h-full rounded-full ${overBudget ? 'bg-danger' : 'bg-accent'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            {overBudget && (
              <p className="mt-2 text-sm text-danger">
                Dépassement de {formatCurrency(spent - budget)} par rapport au budget prévu.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">
            Aucun budget défini pour ce projet — modifiez le projet pour en fixer un.
            Total des dépenses enregistrées : <span className="font-medium text-fg">{formatCurrency(spent)}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-fg">Dépenses</h3>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-strong"
        >
          + Dépense
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-border text-sm text-subtle">
          Aucune dépense enregistrée.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <table className="w-full text-sm">
            <tbody>
              {sorted.map((expense) => (
                <tr key={expense.id} className="border-b border-hairline last:border-0">
                  <td className="px-4 py-2.5 text-subtle">{formatDisplay(expense.date)}</td>
                  <td className="px-4 py-2.5 text-fg">{expense.label}</td>
                  <td className="px-4 py-2.5 text-right font-medium text-fg">{formatCurrency(expense.amount)}</td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setEditingExpense(expense)}
                      className="rounded px-2 py-1 text-xs text-muted hover:bg-surface-hover hover:text-fg"
                    >
                      Modifier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(creating || editingExpense) && (
        <ExpenseModal
          projectId={project.id}
          expense={editingExpense}
          onSave={(expense) => {
            if (editingExpense) updateExpense(expense);
            else addExpense(expense);
            setCreating(false);
            setEditingExpense(undefined);
          }}
          onDelete={(id) => {
            deleteExpense(id);
            setEditingExpense(undefined);
          }}
          onClose={() => {
            setCreating(false);
            setEditingExpense(undefined);
          }}
        />
      )}
    </div>
  );
}
