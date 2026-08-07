import { useMemo, useState } from 'react';
import { addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useApp, useSettings, useTasks } from '../store/AppContext';
import { computeWorkload } from '../utils/workload';
import { format, todayISO } from '../utils/date';

const RANGE_OPTIONS = [
  { id: 14, label: '2 semaines' },
  { id: 30, label: '1 mois' },
  { id: 60, label: '2 mois' },
];

export function WorkloadPage() {
  const tasks = useTasks();
  const settings = useSettings();
  const { updateSettings } = useApp();
  const [rangeDays, setRangeDays] = useState(30);
  const [newDate, setNewDate] = useState(todayISO());

  const rangeStart = new Date();
  const rangeEnd = addDays(rangeStart, rangeDays - 1);

  const days = useMemo(
    () => computeWorkload(tasks, rangeStart, rangeEnd, settings.dailyCapacityHours, settings.unavailableDates),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, rangeDays, settings.dailyCapacityHours, settings.unavailableDates],
  );

  const maxHours = Math.max(settings.dailyCapacityHours, ...days.map((d) => d.hours), 1);
  const overloadedCount = days.filter((d) => d.overloaded).length;
  const CHART_HEIGHT = 180;
  const capacityLineY = CHART_HEIGHT - (settings.dailyCapacityHours / maxHours) * CHART_HEIGHT;

  function addUnavailableDate() {
    if (settings.unavailableDates.includes(newDate)) return;
    updateSettings({ ...settings, unavailableDates: [...settings.unavailableDates, newDate].sort() });
  }

  function removeUnavailableDate(date: string) {
    updateSettings({ ...settings, unavailableDates: settings.unavailableDates.filter((d) => d !== date) });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-fg">Charge de travail</h1>
        <p className="text-sm text-muted">
          Heures estimées des tâches non terminées, réparties sur leurs jours ouvrés, comparées à votre capacité
          quotidienne.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Charge normale
              </span>
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2.5 w-2.5 rounded-sm bg-danger" /> Surcharge
              </span>
              {overloadedCount > 0 && (
                <span className="text-danger">{overloadedCount} jour{overloadedCount > 1 ? 's' : ''} en surcharge</span>
              )}
            </div>
            <div className="flex gap-1 rounded-lg bg-canvas p-0.5 text-xs">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRangeDays(opt.id)}
                  className={`rounded-md px-2 py-1 font-medium ${
                    rangeDays === opt.id ? 'bg-surface shadow-sm text-fg' : 'text-muted'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative overflow-x-auto">
            <div
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-border-strong"
              style={{ top: capacityLineY }}
            />
            <div className="flex items-end gap-1" style={{ height: CHART_HEIGHT, minWidth: days.length * 26 }}>
              {days.map((d) => {
                const barHeight = d.isNonWorking ? 4 : Math.max(2, (d.hours / maxHours) * CHART_HEIGHT);
                return (
                  <div key={d.date} className="flex w-6 shrink-0 flex-col items-center justify-end gap-1" style={{ height: CHART_HEIGHT }}>
                    <div
                      className={`w-full rounded-t ${
                        d.isNonWorking ? 'bg-border' : d.overloaded ? 'bg-danger' : 'bg-accent'
                      }`}
                      style={{ height: barHeight }}
                      title={`${format(new Date(d.date), 'EEE d MMM', { locale: fr })} — ${d.hours}h / ${d.capacity}h`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-1 flex gap-1" style={{ minWidth: days.length * 26 }}>
              {days.map((d, i) => (
                <div key={d.date} className="w-6 shrink-0 text-center text-[9px] text-subtle">
                  {i % (rangeDays > 30 ? 7 : 3) === 0 ? format(new Date(d.date), 'd/M') : ''}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-fg">Capacité quotidienne</h2>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={0.5}
                value={settings.dailyCapacityHours}
                onChange={(e) => updateSettings({ ...settings, dailyCapacityHours: Number(e.target.value) || 0 })}
                className="w-24 rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
              />
              <span className="text-sm text-muted">heures / jour ouvré</span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-fg">Jours d'indisponibilité</h2>
            <p className="mb-3 text-xs text-muted">Congés ou jours bloqués, exclus du calcul de charge.</p>
            <div className="mb-3 flex gap-2">
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-border-strong bg-surface px-2 py-1.5 text-sm text-fg focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={addUnavailableDate}
                className="shrink-0 rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-hover"
              >
                Ajouter
              </button>
            </div>
            {settings.unavailableDates.length === 0 ? (
              <p className="text-sm text-subtle">Aucun jour bloqué.</p>
            ) : (
              <ul className="max-h-48 space-y-1 overflow-y-auto">
                {settings.unavailableDates.map((date) => (
                  <li key={date} className="flex items-center justify-between rounded-lg px-2 py-1 text-sm hover:bg-surface-hover">
                    <span className="text-fg">{format(new Date(date), 'EEEE d MMMM yyyy', { locale: fr })}</span>
                    <button
                      type="button"
                      onClick={() => removeUnavailableDate(date)}
                      className="text-subtle hover:text-danger"
                      aria-label={`Retirer ${date}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
