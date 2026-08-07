import { eachDayOfInterval, isWeekend } from 'date-fns';
import type { Task } from '../types';
import { fromISODate, toISODate } from './date';

export interface WorkloadDay {
  date: string;
  hours: number;
  capacity: number;
  overloaded: boolean;
  isNonWorking: boolean;
}

/**
 * Spreads each task's estimated hours evenly across its working days
 * (weekends and configured unavailable dates excluded), then sums the
 * contribution of every not-done task per calendar day in the given range.
 */
export function computeWorkload(
  tasks: Task[],
  rangeStart: Date,
  rangeEnd: Date,
  dailyCapacityHours: number,
  unavailableDates: string[],
): WorkloadDay[] {
  const unavailable = new Set(unavailableDates);
  const hoursByDay = new Map<string, number>();

  for (const task of tasks) {
    if (task.status === 'done' || !task.estimatedHours) continue;
    const start = fromISODate(task.start);
    const end = fromISODate(task.end);
    if (end < start) continue;
    const workingDays = eachDayOfInterval({ start, end }).filter((d) => {
      const iso = toISODate(d);
      return !isWeekend(d) && !unavailable.has(iso);
    });
    if (workingDays.length === 0) continue;
    const perDay = task.estimatedHours / workingDays.length;
    for (const d of workingDays) {
      const iso = toISODate(d);
      hoursByDay.set(iso, (hoursByDay.get(iso) ?? 0) + perDay);
    }
  }

  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });
  return days.map((d) => {
    const iso = toISODate(d);
    const isNonWorking = isWeekend(d) || unavailable.has(iso);
    const capacity = isNonWorking ? 0 : dailyCapacityHours;
    const hours = Math.round((hoursByDay.get(iso) ?? 0) * 10) / 10;
    return { date: iso, hours, capacity, overloaded: hours > capacity && !isNonWorking, isNonWorking };
  });
}
