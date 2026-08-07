import type { Milestone, Project, Task } from '../types';
import type { GanttGroup, GanttRow } from '../components/GanttChart';
import { todayISO } from './date';
import { computeCriticalPath } from './criticalPath';

export function taskToGanttRow(task: Task, criticalIds?: Set<string>): GanttRow {
  return {
    id: task.id,
    label: task.title,
    start: task.start,
    end: task.end,
    progress: task.progress,
    color: '#2563eb',
    dependencies: task.dependencies,
    overdue: task.end < todayISO() && task.progress < 100,
    critical: criticalIds?.has(task.id) ?? false,
  };
}

export function projectTasksToGroup(project: Project, tasks: Task[], milestones: Milestone[] = []): GanttGroup {
  const criticalIds = computeCriticalPath(tasks);
  return {
    id: project.id,
    label: project.name,
    color: project.color,
    rows: tasks
      .slice()
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((t) => ({ ...taskToGanttRow(t, criticalIds), color: project.color })),
    milestones: milestones
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => ({ id: m.id, label: m.title, date: m.date })),
  };
}
