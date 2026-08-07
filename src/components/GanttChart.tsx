import { useMemo, useState } from 'react';
import { eachDayOfInterval, isSameMonth, isToday, isWeekend } from 'date-fns';
import { fr } from 'date-fns/locale';
import { fromISODate, toISODate, format } from '../utils/date';

export interface GanttRow {
  id: string;
  label: string;
  start: string;
  end: string;
  progress: number;
  color: string;
  dependencies: string[];
  overdue?: boolean;
  critical?: boolean;
}

export interface GanttMilestone {
  id: string;
  label: string;
  date: string;
}

export interface GanttGroup {
  id: string;
  label: string;
  color: string;
  rows: GanttRow[];
  milestones?: GanttMilestone[];
}

interface GanttChartProps {
  groups: GanttGroup[];
  showGroupHeaders?: boolean;
  onRowClick?: (rowId: string) => void;
  onMilestoneClick?: (milestoneId: string) => void;
  emptyMessage?: string;
}

const ROW_HEIGHT = 44;
const GROUP_HEADER_HEIGHT = 36;
const MILESTONE_ROW_HEIGHT = 30;
const SIDEBAR_WIDTH = 260;
const HEADER_HEIGHT = 52;

type ZoomLevel = 'compact' | 'confortable';

function groupExtraHeight(group: GanttGroup): number {
  return group.milestones && group.milestones.length > 0 ? MILESTONE_ROW_HEIGHT : 0;
}

export function GanttChart({
  groups,
  showGroupHeaders = true,
  onRowClick,
  onMilestoneClick,
  emptyMessage = 'Aucune tâche à afficher.',
}: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>('confortable');
  const [showCriticalPath, setShowCriticalPath] = useState(false);
  const dayWidth = zoom === 'compact' ? 14 : 32;

  const allRows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  const allMilestones = useMemo(() => groups.flatMap((g) => g.milestones ?? []), [groups]);
  const hasCriticalPath = allRows.some((r) => r.critical);

  const { minDate, maxDate, days } = useMemo(() => {
    if (allRows.length === 0 && allMilestones.length === 0) {
      const start = new Date();
      const end = new Date();
      return { minDate: start, maxDate: end, days: [start] };
    }
    const dates = [
      ...allRows.flatMap((r) => [fromISODate(r.start), fromISODate(r.end)]),
      ...allMilestones.map((m) => fromISODate(m.date)),
    ];
    let min = dates[0];
    let max = dates[0];
    for (const d of dates) {
      if (d < min) min = d;
      if (d > max) max = d;
    }
    const padded = {
      minDate: new Date(min.getFullYear(), min.getMonth(), min.getDate() - 2),
      maxDate: new Date(max.getFullYear(), max.getMonth(), max.getDate() + 2),
    };
    return {
      ...padded,
      days: eachDayOfInterval({ start: padded.minDate, end: padded.maxDate }),
    };
  }, [allRows, allMilestones]);

  const totalWidth = days.length * dayWidth;

  function dayOffset(iso: string): number {
    const d = fromISODate(iso);
    return Math.round((d.getTime() - minDate.getTime()) / 86_400_000);
  }

  // Flatten groups into a render order, tracking cumulative Y for each row (for arrows).
  const { yCenters, xByRowId, totalBodyHeight } = useMemo(() => {
    const centers = new Map<string, number>();
    const xs = new Map<string, { left: number; right: number }>();
    let y = 0;
    for (const group of groups) {
      if (showGroupHeaders) y += GROUP_HEADER_HEIGHT;
      y += groupExtraHeight(group);
      for (const row of group.rows) {
        const left = dayOffset(row.start) * dayWidth;
        const right = (dayOffset(row.end) + 1) * dayWidth;
        xs.set(row.id, { left, right });
        centers.set(row.id, y + ROW_HEIGHT / 2);
        y += ROW_HEIGHT;
      }
    }
    return { yCenters: centers, xByRowId: xs, totalBodyHeight: y };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, dayWidth, minDate, showGroupHeaders]);

  const monthSegments = useMemo(() => {
    const segments: { label: string; days: number }[] = [];
    days.forEach((day, i) => {
      const label = format(day, 'MMMM yyyy', { locale: fr });
      const last = segments[segments.length - 1];
      if (last && i > 0 && isSameMonth(day, days[i - 1])) {
        last.days += 1;
      } else {
        segments.push({ label, days: 1 });
      }
    });
    return segments;
  }, [days]);

  const todayX = useMemo(() => {
    const t = new Date();
    if (t < minDate || t > maxDate) return null;
    return dayOffset(toISODate(t)) * dayWidth + dayWidth / 2;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minDate, maxDate, dayWidth]);

  const arrows = useMemo(() => {
    const paths: { id: string; d: string; critical: boolean }[] = [];
    for (const group of groups) {
      for (const row of group.rows) {
        for (const depId of row.dependencies) {
          const from = xByRowId.get(depId);
          const to = xByRowId.get(row.id);
          const y1 = yCenters.get(depId);
          const y2 = yCenters.get(row.id);
          if (!from || !to || y1 === undefined || y2 === undefined) continue;
          const x1 = from.right;
          const x2 = to.left;
          const c = Math.max(20, Math.abs(x2 - x1) / 2);
          const d = `M ${x1} ${y1} C ${x1 + c} ${y1}, ${x2 - c} ${y2}, ${x2 - 6} ${y2}`;
          const depRow = group.rows.find((r) => r.id === depId) ?? allRows.find((r) => r.id === depId);
          paths.push({ id: `${depId}->${row.id}`, d, critical: Boolean(row.critical && depRow?.critical) });
        }
      }
    }
    return paths;
  }, [groups, xByRowId, yCenters, allRows]);

  if (allRows.length === 0 && allMilestones.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface text-sm text-subtle">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted sm:gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Avancement
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-0.5 bg-danger" /> Aujourd'hui
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="16" height="8" viewBox="0 0 16 8">
              <path d="M0 4 H12 M9 1 L13 4 L9 7" fill="none" stroke="var(--color-subtle)" strokeWidth="1.5" />
            </svg>
            Dépendance
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rotate-45 bg-warning" /> Jalon
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasCriticalPath && (
            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong px-2.5 py-1 text-xs text-fg">
              <input
                type="checkbox"
                checked={showCriticalPath}
                onChange={(e) => setShowCriticalPath(e.target.checked)}
                className="accent-danger"
              />
              Chemin critique
            </label>
          )}
          <div className="flex gap-1 rounded-lg bg-canvas p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setZoom('compact')}
              className={`rounded-md px-2 py-1 font-medium ${zoom === 'compact' ? 'bg-surface shadow-sm' : 'text-muted'}`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setZoom('confortable')}
              className={`rounded-md px-2 py-1 font-medium ${zoom === 'confortable' ? 'bg-surface shadow-sm' : 'text-muted'}`}
            >
              Détaillé
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="shrink-0 border-r border-border" style={{ width: SIDEBAR_WIDTH }}>
          <div style={{ height: HEADER_HEIGHT }} className="flex items-end border-b border-border px-3 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-subtle">
              Tâches
            </span>
          </div>
          {groups.map((group) => (
            <div key={group.id}>
              {showGroupHeaders && (
                <div
                  style={{ height: GROUP_HEADER_HEIGHT }}
                  className="flex items-center gap-2 bg-surface-hover px-3 text-xs font-semibold text-muted"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: group.color }} />
                  <span className="truncate">{group.label}</span>
                </div>
              )}
              {groupExtraHeight(group) > 0 && (
                <div
                  style={{ height: MILESTONE_ROW_HEIGHT }}
                  className="flex items-center px-3 text-[11px] font-medium uppercase tracking-wide text-subtle"
                >
                  Jalons
                </div>
              )}
              {group.rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onRowClick?.(row.id)}
                  style={{ height: ROW_HEIGHT }}
                  className="flex w-full items-center gap-1.5 border-b border-hairline px-3 text-left text-sm text-fg hover:bg-surface-hover"
                >
                  {showCriticalPath && row.critical && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-danger" title="Sur le chemin critique" />
                  )}
                  <span className="truncate">{row.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-x-auto">
          <div style={{ width: totalWidth }}>
            {/* Header */}
            <div style={{ height: HEADER_HEIGHT }} className="border-b border-border">
              <div className="flex h-6 items-center border-b border-hairline">
                {monthSegments.map((seg, i) => (
                  <div
                    key={i}
                    style={{ width: seg.days * dayWidth }}
                    className="shrink-0 truncate border-r border-hairline px-2 text-xs font-medium capitalize text-muted"
                  >
                    {seg.label}
                  </div>
                ))}
              </div>
              <div className="flex h-[26px] items-center">
                {days.map((day, i) => (
                  <div
                    key={i}
                    style={{ width: dayWidth }}
                    className={`shrink-0 border-r border-hairline text-center text-[10px] ${
                      isWeekend(day) ? 'bg-surface-hover text-subtle' : 'text-subtle'
                    } ${isToday(day) ? 'font-bold text-danger' : ''}`}
                  >
                    {dayWidth >= 20 ? day.getDate() : ''}
                  </div>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="relative" style={{ height: totalBodyHeight, width: totalWidth }}>
              {/* weekend shading */}
              <div className="absolute inset-0">
                {days.map((day, i) =>
                  isWeekend(day) ? (
                    <div
                      key={i}
                      className="absolute top-0 bottom-0 bg-surface-hover"
                      style={{ left: i * dayWidth, width: dayWidth }}
                    />
                  ) : null,
                )}
              </div>

              {todayX !== null && (
                <div
                  className="absolute top-0 bottom-0 w-px border-l-2 border-dashed border-danger"
                  style={{ left: todayX }}
                />
              )}

              <svg
                className="pointer-events-none absolute left-0 top-0"
                width={totalWidth}
                height={totalBodyHeight}
              >
                <defs>
                  <marker id="gantt-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="var(--color-subtle)" />
                  </marker>
                  <marker id="gantt-arrow-critical" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="var(--color-danger)" />
                  </marker>
                </defs>
                {arrows.map((a) => {
                  const isCriticalArrow = showCriticalPath && a.critical;
                  return (
                    <path
                      key={a.id}
                      d={a.d}
                      fill="none"
                      stroke={isCriticalArrow ? 'var(--color-danger)' : 'var(--color-subtle)'}
                      strokeWidth={isCriticalArrow ? 2 : 1.5}
                      markerEnd={isCriticalArrow ? 'url(#gantt-arrow-critical)' : 'url(#gantt-arrow)'}
                    />
                  );
                })}
              </svg>

              <div className="relative">
                {groups.map((group) => (
                  <div key={group.id}>
                    {showGroupHeaders && (
                      <div style={{ height: GROUP_HEADER_HEIGHT }} className="bg-surface-hover/60" />
                    )}
                    {groupExtraHeight(group) > 0 && (
                      <div style={{ height: MILESTONE_ROW_HEIGHT }} className="relative">
                        {(group.milestones ?? []).map((m) => {
                          const left = dayOffset(m.date) * dayWidth + dayWidth / 2;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onMilestoneClick?.(m.id)}
                              className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5"
                              style={{ left }}
                              title={`${m.label} — ${m.date}`}
                            >
                              <span className="h-3 w-3 shrink-0 rotate-45 rounded-[2px] bg-warning shadow-sm" />
                              {dayWidth >= 20 && (
                                <span className="whitespace-nowrap text-[11px] font-medium text-fg">{m.label}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {group.rows.map((row) => {
                      const left = dayOffset(row.start) * dayWidth;
                      const width = Math.max(dayWidth - 2, (dayOffset(row.end) - dayOffset(row.start) + 1) * dayWidth - 4);
                      const labelInside = width > 90;
                      const isCritical = showCriticalPath && row.critical;
                      return (
                        <div key={row.id} style={{ height: ROW_HEIGHT }} className="relative border-b border-hairline">
                          <button
                            type="button"
                            onClick={() => onRowClick?.(row.id)}
                            className={`absolute top-1/2 flex -translate-y-1/2 items-center overflow-hidden rounded-md text-left shadow-sm ${
                              row.overdue ? 'ring-2 ring-danger' : isCritical ? 'ring-2 ring-warning' : ''
                            }`}
                            style={{ left, width, height: 24, backgroundColor: `${row.color}33` }}
                            title={`${row.label} — ${row.progress}%${isCritical ? ' (chemin critique)' : ''}`}
                          >
                            <div
                              className="h-full rounded-md"
                              style={{ width: `${row.progress}%`, backgroundColor: row.color }}
                            />
                            {labelInside && (
                              <span className="absolute inset-0 flex items-center truncate px-2 text-[11px] font-medium text-fg">
                                {row.label}
                              </span>
                            )}
                          </button>
                          {!labelInside && (
                            <span
                              className="absolute top-1/2 -translate-y-1/2 truncate text-[11px] font-medium text-muted"
                              style={{ left: left + width + 6, maxWidth: 160 }}
                            >
                              {row.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
