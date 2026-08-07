export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface StatusMeta {
  id: TaskStatus;
  label: string;
}

export const STATUS_COLUMNS: StatusMeta[] = [
  { id: 'todo', label: 'À faire' },
  { id: 'in_progress', label: 'En cours' },
  { id: 'review', label: 'En revue' },
  { id: 'done', label: 'Terminé' },
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'À faire',
  in_progress: 'En cours',
  review: 'En revue',
  done: 'Terminé',
};

export const PROJECT_COLORS = [
  '#2563eb', // blue
  '#7c3aed', // violet
  '#db2777', // pink
  '#dc2626', // red
  '#ea580c', // orange
  '#d97706', // amber
  '#65a30d', // lime
  '#059669', // emerald
  '#0891b2', // cyan
  '#4f46e5', // indigo
];

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  start: string; // yyyy-MM-dd
  end: string; // yyyy-MM-dd
  progress: number; // 0-100
  /** ids of tasks that must be completed before this one can start */
  dependencies: string[];
  order: number;
  createdAt: string;
}

export interface AppState {
  projects: Project[];
  tasks: Task[];
}
