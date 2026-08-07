import { useMemo, useState } from 'react';
import {
  useAudit,
  useProjectExpenses,
  useProjects,
  useProjectTasks,
  useTasks,
} from '../store/AppContext';
import { PRIORITY_META, STATUS_COLUMNS, type Task } from '../types';
import { getOverdueTasks } from '../utils/insights';
import { computeCompletionTrend } from '../utils/reports';
import { toCsv, downloadCsv } from '../utils/csv';
import { formatDisplay, format } from '../utils/date';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

export function ReportsPage() {
  const projects = useProjects();
  const allTasks = useTasks();
  const audit = useAudit();
  const [projectId, setProjectId] = useState<string>('all');

  // Hooks must run unconditionally; when "all" is selected this just returns [].
  const singleProjectTasks = useProjectTasks(projectId === 'all' ? undefined : projectId);
  const expenses = useProjectExpenses(projectId === 'all' ? undefined : projectId);

  const tasks: Task[] = projectId === 'all' ? allTasks : singleProjectTasks;
  const project = projects.find((p) => p.id === projectId);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const overdue = getOverdueTasks(tasks).length;
  const estimatedTotal = tasks.reduce((s, t) => s + (t.estimatedHours ?? 0), 0);
  const loggedTotal = tasks.reduce((s, t) => s + t.timeLog.reduce((a, l) => a + l.hours, 0), 0);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);

  const statusBreakdown = STATUS_COLUMNS.map((s) => ({
    ...s,
    count: tasks.filter((t) => t.status === s.id).length,
  }));
  const priorityBreakdown = PRIORITY_META.map((p) => ({
    ...p,
    count: tasks.filter((t) => t.priority === p.id).length,
  }));

  const trend = useMemo(() => computeCompletionTrend(tasks, audit, 30), [tasks, audit]);
  const maxDone = Math.max(1, ...trend.map((p) => p.done));
  const linePoints = trend
    .map((p, i) => `${(i / (trend.length - 1 || 1)) * 100},${100 - (p.done / maxDone) * 100}`)
    .join(' ');

  function handleExportCsv() {
    const headers = ['Projet', 'Tâche', 'Statut', 'Priorité', 'Début', 'Fin', 'Progression', 'Heures estimées', 'Heures passées'];
    const rows = tasks.map((t) => [
      projects.find((p) => p.id === t.projectId)?.name ?? '',
      t.title,
      STATUS_COLUMNS.find((s) => s.id === t.status)?.label ?? t.status,
      PRIORITY_META.find((p) => p.id === t.priority)?.label ?? t.priority,
      t.start,
      t.end,
      `${t.progress}%`,
      t.estimatedHours ?? '',
      t.timeLog.reduce((a, l) => a + l.hours, 0),
    ]);
    downloadCsv(`rapport-taches-${format(new Date(), 'yyyy-MM-dd')}.csv`, toCsv(headers, rows));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 print:max-w-none">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-semibold text-fg">Rapports</h1>
          <p className="text-sm text-muted">Avancement, temps passé et budget.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
          >
            <option value="all">Tous les projets</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-border-strong px-3 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong"
          >
            Imprimer / PDF
          </button>
        </div>
      </div>

      <h1 className="mb-4 hidden font-display text-2xl font-semibold text-fg print:block">
        Rapport — {project ? project.name : 'Tous les projets'} ({format(new Date(), 'd MMMM yyyy')})
      </h1>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Tâches</p>
          <p className="font-display text-2xl font-semibold text-fg">
            {done}/{total}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">En retard</p>
          <p className={`font-display text-2xl font-semibold ${overdue > 0 ? 'text-danger' : 'text-fg'}`}>{overdue}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Heures</p>
          <p className="font-display text-2xl font-semibold text-fg">
            {loggedTotal}
            <span className="text-base text-muted"> / {estimatedTotal || '—'}</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">{project ? 'Budget consommé' : 'Dépenses totales'}</p>
          <p className="font-display text-2xl font-semibold text-fg">
            {formatCurrency(spent)}
            {project?.budget !== undefined && <span className="text-base text-muted"> / {formatCurrency(project.budget)}</span>}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-fg">Répartition par statut</h2>
          <div className="space-y-2">
            {statusBreakdown.map((s) => (
              <div key={s.id} className="flex items-center gap-2 text-sm">
                <span className="w-20 shrink-0 text-muted">{s.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: total > 0 ? `${(s.count / total) * 100}%` : '0%' }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right font-medium text-fg">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-fg">Répartition par priorité</h2>
          <div className="space-y-2">
            {priorityBreakdown.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-sm">
                <span className="w-20 shrink-0 text-muted">{p.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full"
                    style={{ width: total > 0 ? `${(p.count / total) * 100}%` : '0%', backgroundColor: p.color }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right font-medium text-fg">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-fg">Tâches terminées — 30 derniers jours</h2>
        {maxDone <= 1 && trend.every((p) => p.done === 0) ? (
          <p className="text-sm text-subtle">Aucune tâche terminée sur la période.</p>
        ) : (
          <div className="h-40 w-full">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
              <polyline points={linePoints} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="mt-1 flex justify-between text-[11px] text-subtle">
              <span>{formatDisplay(trend[0].date)}</span>
              <span>{formatDisplay(trend[trend.length - 1].date)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
