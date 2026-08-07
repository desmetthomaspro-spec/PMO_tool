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

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface PriorityMeta {
  id: TaskPriority;
  label: string;
  weight: number;
  color: string;
}

export const PRIORITY_META: PriorityMeta[] = [
  { id: 'low', label: 'Basse', weight: 0, color: '#64748b' },
  { id: 'medium', label: 'Moyenne', weight: 1, color: '#2563eb' },
  { id: 'high', label: 'Haute', weight: 2, color: '#d97706' },
  { id: 'urgent', label: 'Urgente', weight: 3, color: '#dc2626' },
];

export const PRIORITY_BY_ID: Record<TaskPriority, PriorityMeta> = {
  low: PRIORITY_META[0],
  medium: PRIORITY_META[1],
  high: PRIORITY_META[2],
  urgent: PRIORITY_META[3],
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

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TimeLogEntry {
  id: string;
  date: string; // yyyy-MM-dd
  hours: number;
  note?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  budget?: number;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  start: string; // yyyy-MM-dd
  end: string; // yyyy-MM-dd
  progress: number; // 0-100
  /** ids of tasks that must be completed before this one can start */
  dependencies: string[];
  tags: string[];
  subtasks: Subtask[];
  estimatedHours?: number;
  timeLog: TimeLogEntry[];
  order: number;
  createdAt: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  date: string; // yyyy-MM-dd
  createdAt: string;
}

export interface Expense {
  id: string;
  projectId: string;
  label: string;
  amount: number;
  date: string; // yyyy-MM-dd
}

export type AuditAction = 'create' | 'update' | 'delete' | 'restore' | 'status_change';
export type AuditEntity = 'project' | 'task' | 'milestone' | 'expense';

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO datetime
  entity: AuditEntity;
  entityId: string;
  entityLabel: string;
  projectId?: string;
  action: AuditAction;
  detail?: string;
}

export interface TrashedProjectItem {
  kind: 'project';
  id: string;
  deletedAt: string;
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
  expenses: Expense[];
}

export interface TrashedTaskItem {
  kind: 'task';
  id: string;
  deletedAt: string;
  task: Task;
}

export type TrashItem = TrashedProjectItem | TrashedTaskItem;

export interface AppSettings {
  dailyCapacityHours: number;
  unavailableDates: string[]; // yyyy-MM-dd
}

export const DEFAULT_SETTINGS: AppSettings = {
  dailyCapacityHours: 6,
  unavailableDates: [],
};

export interface AppState {
  projects: Project[];
  tasks: Task[];
  milestones: Milestone[];
  expenses: Expense[];
  trash: TrashItem[];
  audit: AuditEntry[];
  settings: AppSettings;
}
