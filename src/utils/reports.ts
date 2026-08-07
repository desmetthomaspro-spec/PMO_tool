import { addDays } from 'date-fns';
import type { AuditEntry, Task } from '../types';
import { toISODate } from './date';

export interface CompletionPoint {
  date: string;
  done: number;
}

/**
 * Cumulative count of completed tasks per day, over the last `days` days.
 * The "completed on" date for a task is the timestamp of its most recent
 * status_change audit entry ending in "→ done"; tasks completed before
 * audit tracking existed fall back to their creation date.
 */
export function computeCompletionTrend(tasks: Task[], audit: AuditEntry[], days = 30): CompletionPoint[] {
  const doneTasks = tasks.filter((t) => t.status === 'done');
  const completionDate = new Map<string, string>();

  for (const entry of audit) {
    if (entry.entity === 'task' && entry.action === 'status_change' && entry.detail?.endsWith('→ done')) {
      completionDate.set(entry.entityId, toISODate(new Date(entry.timestamp)));
    }
  }

  for (const t of doneTasks) {
    if (!completionDate.has(t.id)) {
      completionDate.set(t.id, toISODate(new Date(t.createdAt)));
    }
  }

  const today = new Date();
  const start = addDays(today, -(days - 1));
  const points: CompletionPoint[] = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(start, i);
    const iso = toISODate(day);
    const count = doneTasks.filter((t) => {
      const d = completionDate.get(t.id);
      return d !== undefined && d <= iso;
    }).length;
    points.push({ date: iso, done: count });
  }
  return points;
}
