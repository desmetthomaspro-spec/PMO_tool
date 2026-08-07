import type { Project, Task } from '../../types';
import { getBlockingTasks, getOverdueTasks, getUpcomingTasks } from '../insights';
import { formatDisplay } from '../date';

export interface ProjectStats {
  project: Project;
  tasks: Task[];
  total: number;
  done: number;
  avgProgress: number;
  countsByStatus: { todo: number; in_progress: number; review: number; done: number };
  dateRangeLabel: string;
  overdueCount: number;
  upcomingCount: number;
  blockingTop: { title: string; blockedCount: number }[];
  overdueTop: { title: string; daysLate: number }[];
  upcomingTop: { title: string; label: string }[];
}

export function computeProjectStats(project: Project, tasks: Task[]): ProjectStats {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const avgProgress = total === 0 ? 0 : Math.round(tasks.reduce((s, t) => s + t.progress, 0) / total);

  const countsByStatus = {
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    review: tasks.filter((t) => t.status === 'review').length,
    done,
  };

  let dateRangeLabel = 'Aucune tâche planifiée';
  if (total > 0) {
    const start = tasks.reduce((min, t) => (t.start < min ? t.start : min), tasks[0].start);
    const end = tasks.reduce((max, t) => (t.end > max ? t.end : max), tasks[0].end);
    dateRangeLabel = `${formatDisplay(start)} → ${formatDisplay(end)}`;
  }

  const overdue = getOverdueTasks(tasks);
  const upcoming = getUpcomingTasks(tasks);
  const blocking = getBlockingTasks(tasks);

  return {
    project,
    tasks,
    total,
    done,
    avgProgress,
    countsByStatus,
    dateRangeLabel,
    overdueCount: overdue.length,
    upcomingCount: upcoming.length,
    blockingTop: blocking.slice(0, 4).map((b) => ({ title: b.task.title, blockedCount: b.blockedCount })),
    overdueTop: overdue.slice(0, 4).map((o) => ({ title: o.task.title, daysLate: Math.abs(o.daysDelta) })),
    upcomingTop: upcoming.slice(0, 4).map((u) => ({
      title: u.task.title,
      label: u.daysDelta === 0 ? "Aujourd'hui" : u.daysDelta === 1 ? 'Demain' : `Dans ${u.daysDelta} j`,
    })),
  };
}
