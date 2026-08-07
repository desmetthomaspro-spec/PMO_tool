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
}

export interface GanttGroup {
  id: string;
  label: string;
  color: string;
  rows: GanttRow[];
}

interface GanttChartProps {
  groups: GanttGroup[];
  showGroupHeaders?: boolean;
  onRowClick?: (rowId: string) => void;
  emptyMessage?: string;
}

const ROW_HEIGHT = 44;
const GROUP_HEADER_HEIGHT = 36;
const SIDEBAR_WIDTH = 260;
const HEADER_HEIGHT = 52;

type ZoomLevel = 'compact' | 'confortable';

export function GanttChart({
  groups,
  showGroupHeaders = true,
  onRowClick,
  emptyMessage = 'Aucune tâche à afficher.',
}: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>('confortable');
  const dayWidth = zoom === 'compact' ? 14 : 32;

  const allRows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);

  const { minDate, maxDate, days } = useMemo(() => {
    if (allRows.length === 0) {
      const start = new Date();
      const end = new Date();
      return { minDate: start, maxDate: end, days: [start] };
    }
    let min = fromISODate(allRows[0].start);
    let max = fromISODate(allRows[0].end);
    for (const row of allRows) {
      const s = fromISODate(row.start);
      const e = fromISODate(row.end);
      if (s < min) min = s;
      if (e > max) max = e;
    }
    const padded = {
      minDate: new Date(min.getFullYear(), min.getMonth(), min.getDate() - 2),
      maxDate: new Date(max.getFullYear(), max.getMonth(), max.getDate() + 2),
    };
    return {
      ...padded,
      days: eachDayOfInterval({ start: padded.minDate, end: padded.maxDate }),
    };
  }, [allRows]);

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
    const paths: { id: string; d: string }[] = [];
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
          paths.push({ id: `${depId}->${row.id}`, d });
        }
      }
    }
    return paths;
  }, [groups, xByRowId, yCenters]);

  if (allRows.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" /> Avancement
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-0.5 bg-red-400" /> Aujourd'hui
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="16" height="8" viewBox="0 0 16 8">
              <path d="M0 4 H12 M9 1 L13 4 L9 7" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
            </svg>
            Dépendance
          </span>
        </div>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setZoom('compact')}
            className={`rounded-md px-2 py-1 font-medium ${zoom === 'compact' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
          >
            Compact
          </button>
          <button
            type="button"
            onClick={() => setZoom('confortable')}
            className={`rounded-md px-2 py-1 font-medium ${zoom === 'confortable' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
          >
            Détaillé
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="shrink-0 border-r border-slate-200" style={{ width: SIDEBAR_WIDTH }}>
          <div style={{ height: HEADER_HEIGHT }} className="flex items-end border-b border-slate-200 px-3 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Tâches
            </span>
          </div>
          {groups.map((group) => (
            <div key={group.id}>
              {showGroupHeaders && (
                <div
                  style={{ height: GROUP_HEADER_HEIGHT }}
                  className="flex items-center gap-2 bg-slate-50 px-3 text-xs font-semibold text-slate-600"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: group.color }} />
                  <span className="truncate">{group.label}</span>
                </div>
              )}
              {group.rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onRowClick?.(row.id)}
                  style={{ height: ROW_HEIGHT }}
                  className="flex w-full items-center border-b border-slate-100 px-3 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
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
            <div style={{ height: HEADER_HEIGHT }} className="border-b border-slate-200">
              <div className="flex h-6 items-center border-b border-slate-100">
                {monthSegments.map((seg, i) => (
                  <div
                    key={i}
                    style={{ width: seg.days * dayWidth }}
                    className="shrink-0 truncate border-r border-slate-100 px-2 text-xs font-medium capitalize text-slate-500"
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
                    className={`shrink-0 border-r border-slate-50 text-center text-[10px] ${
                      isWeekend(day) ? 'bg-slate-50 text-slate-300' : 'text-slate-400'
                    } ${isToday(day) ? 'font-bold text-red-500' : ''}`}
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
                      className="absolute top-0 bottom-0 bg-slate-50"
                      style={{ left: i * dayWidth, width: dayWidth }}
                    />
                  ) : null,
                )}
              </div>

              {todayX !== null && (
                <div
                  className="absolute top-0 bottom-0 w-px border-l-2 border-dashed border-red-400"
                  style={{ left: todayX }}
                />
              )}

              <svg
                className="pointer-events-none absolute left-0 top-0"
                width={totalWidth}
                height={totalBodyHeight}
              >
                <defs>
                  <marker
                    id="gantt-arrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill="#94a3b8" />
                  </marker>
                </defs>
                {arrows.map((a) => (
                  <path
                    key={a.id}
                    d={a.d}
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    markerEnd="url(#gantt-arrow)"
                  />
                ))}
              </svg>

              <div className="relative">
                {groups.map((group) => (
                  <div key={group.id}>
                    {showGroupHeaders && (
                      <div style={{ height: GROUP_HEADER_HEIGHT }} className="bg-slate-50/60" />
                    )}
                    {group.rows.map((row) => {
                      const left = dayOffset(row.start) * dayWidth;
                      const width = Math.max(dayWidth - 2, (dayOffset(row.end) - dayOffset(row.start) + 1) * dayWidth - 4);
                      const labelInside = width > 90;
                      return (
                        <div key={row.id} style={{ height: ROW_HEIGHT }} className="relative border-b border-slate-50">
                          <button
                            type="button"
                            onClick={() => onRowClick?.(row.id)}
                            className={`absolute top-1/2 flex -translate-y-1/2 items-center overflow-hidden rounded-md text-left shadow-sm ${
                              row.overdue ? 'ring-2 ring-red-400' : ''
                            }`}
                            style={{ left, width, height: 24, backgroundColor: `${row.color}33` }}
                            title={`${row.label} — ${row.progress}%`}
                          >
                            <div
                              className="h-full rounded-md"
                              style={{ width: `${row.progress}%`, backgroundColor: row.color }}
                            />
                            {labelInside && (
                              <span className="absolute inset-0 flex items-center truncate px-2 text-[11px] font-medium text-slate-900">
                                {row.label}
                              </span>
                            )}
                          </button>
                          {!labelInside && (
                            <span
                              className="absolute top-1/2 -translate-y-1/2 truncate text-[11px] font-medium text-slate-600"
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
