import type { Task } from '../types';
import { daysBetween, todayISO } from './date';

export interface TaskInsight {
  task: Task;
  /** days until (positive) or since (negative) the deadline */
  daysDelta: number;
}

export interface BlockingTaskInsight {
  task: Task;
  blockedCount: number;
}

const UPCOMING_WINDOW_DAYS = 7;

/** Tasks not done, due within the next UPCOMING_WINDOW_DAYS days (including overdue-free today). */
export function getUpcomingTasks(tasks: Task[]): TaskInsight[] {
  const today = todayISO();
  return tasks
    .filter((t) => t.status !== 'done' && t.end >= today)
    .map((task) => ({ task, daysDelta: daysBetween(today, task.end) }))
    .filter((t) => t.daysDelta <= UPCOMING_WINDOW_DAYS)
    .sort((a, b) => a.daysDelta - b.daysDelta);
}

/** Tasks not done whose deadline has already passed, most overdue first. */
export function getOverdueTasks(tasks: Task[]): TaskInsight[] {
  const today = todayISO();
  return tasks
    .filter((t) => t.status !== 'done' && t.end < today)
    .map((task) => ({ task, daysDelta: daysBetween(today, task.end) }))
    .sort((a, b) => a.daysDelta - b.daysDelta);
}

/** Not-done tasks ranked by how many other tasks depend on them (i.e. are waiting on them). */
export function getBlockingTasks(tasks: Task[]): BlockingTaskInsight[] {
  return tasks
    .filter((t) => t.status !== 'done')
    .map((task) => ({
      task,
      blockedCount: tasks.filter((t) => t.dependencies.includes(task.id)).length,
    }))
    .filter((t) => t.blockedCount > 0)
    .sort((a, b) => b.blockedCount - a.blockedCount);
}
