import type { Project, Task } from '../types';
import type { GanttGroup, GanttRow } from '../components/GanttChart';
import { todayISO } from './date';

export function taskToGanttRow(task: Task): GanttRow {
  return {
    id: task.id,
    label: task.title,
    start: task.start,
    end: task.end,
    progress: task.progress,
    color: '#2563eb',
    dependencies: task.dependencies,
    overdue: task.end < todayISO() && task.progress < 100,
  };
}

export function projectTasksToGroup(project: Project, tasks: Task[]): GanttGroup {
  return {
    id: project.id,
    label: project.name,
    color: project.color,
    rows: tasks
      .slice()
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((t) => ({ ...taskToGanttRow(t), color: project.color })),
  };
}
