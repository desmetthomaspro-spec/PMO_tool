import type { Project, Task } from '../types';
import { getBlockingTasks, getOverdueTasks, getUpcomingTasks } from '../utils/insights';
import { InsightCard, type InsightItem } from './InsightCard';

interface InsightsPanelProps {
  projects: Project[];
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

function projectOf(projects: Project[], task: Task): Project | undefined {
  return projects.find((p) => p.id === task.projectId);
}

export function InsightsPanel({ projects, tasks, onSelectTask }: InsightsPanelProps) {
  const upcoming = getUpcomingTasks(tasks);
  const overdue = getOverdueTasks(tasks);
  const blocking = getBlockingTasks(tasks);

  const byId = new Map(tasks.map((t) => [t.id, t]));
  const select = (id: string) => {
    const task = byId.get(id);
    if (task) onSelectTask(task);
  };

  const upcomingItems: InsightItem[] = upcoming.map(({ task, daysDelta }) => {
    const project = projectOf(projects, task);
    return {
      id: task.id,
      title: task.title,
      projectName: project?.name ?? '',
      projectColor: project?.color ?? '#94a3b8',
      meta: daysDelta === 0 ? "Aujourd'hui" : daysDelta === 1 ? 'Demain' : `Dans ${daysDelta} j`,
      metaTone: daysDelta <= 2 ? 'warning' : 'default',
    };
  });

  const overdueItems: InsightItem[] = overdue.map(({ task, daysDelta }) => {
    const project = projectOf(projects, task);
    const late = Math.abs(daysDelta);
    return {
      id: task.id,
      title: task.title,
      projectName: project?.name ?? '',
      projectColor: project?.color ?? '#94a3b8',
      meta: `${late} j de retard`,
      metaTone: 'danger',
    };
  });

  const blockingItems: InsightItem[] = blocking.map(({ task, blockedCount }) => {
    const project = projectOf(projects, task);
    return {
      id: task.id,
      title: task.title,
      projectName: project?.name ?? '',
      projectColor: project?.color ?? '#94a3b8',
      meta: `bloque ${blockedCount}`,
      metaTone: blockedCount >= 3 ? 'danger' : 'warning',
    };
  });

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
      <InsightCard
        title="Échéances proches"
        accentClass="bg-warning-soft text-warning"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
        count={upcoming.length}
        items={upcomingItems}
        emptyMessage="Aucune échéance dans les 7 prochains jours."
        onSelect={select}
      />
      <InsightCard
        title="En retard"
        accentClass="bg-danger-soft text-danger"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
            <path d="M10.29 3.86 1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeLinejoin="round" />
          </svg>
        }
        count={overdue.length}
        items={overdueItems}
        emptyMessage="Aucune tâche en retard."
        onSelect={select}
      />
      <InsightCard
        title="Tâches bloquantes"
        accentClass="bg-violet-soft text-violet"
        icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 00-7.07-7.07l-1.5 1.5" strokeLinecap="round" />
            <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 007.07 7.07l1.5-1.5" strokeLinecap="round" />
          </svg>
        }
        count={blocking.length}
        items={blockingItems}
        emptyMessage="Aucune tâche ne bloque d'autres tâches."
        onSelect={select}
      />
    </div>
  );
}
