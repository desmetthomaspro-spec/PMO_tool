import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { v4 as uuid } from 'uuid';
import type {
  AppSettings,
  AppState,
  AuditAction,
  AuditEntity,
  AuditEntry,
  Expense,
  Milestone,
  Project,
  Task,
  TaskStatus,
  TrashItem,
} from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { seedState } from './seed';

const STORAGE_KEY = 'pmo-tool-state-v2';
const LEGACY_STORAGE_KEY = 'pmo-tool-state-v1';
const AUDIT_LIMIT = 500;

// ---------------------------------------------------------------------------
// Backward-compatible loading: fills in defaults for any field that didn't
// exist in earlier versions of the saved shape, so older localStorage data
// keeps working after an update.
// ---------------------------------------------------------------------------

function normalizeTask(t: Partial<Task> & Record<string, unknown>): Task {
  return {
    id: t.id as string,
    projectId: t.projectId as string,
    title: t.title as string,
    description: t.description as string | undefined,
    status: t.status as TaskStatus,
    priority: t.priority ?? 'medium',
    start: t.start as string,
    end: t.end as string,
    progress: typeof t.progress === 'number' ? t.progress : 0,
    dependencies: Array.isArray(t.dependencies) ? t.dependencies : [],
    tags: Array.isArray(t.tags) ? t.tags : [],
    subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
    estimatedHours: typeof t.estimatedHours === 'number' ? t.estimatedHours : undefined,
    timeLog: Array.isArray(t.timeLog) ? t.timeLog : [],
    order: typeof t.order === 'number' ? t.order : 0,
    createdAt: (t.createdAt as string) ?? new Date().toISOString(),
  };
}

function normalizeProject(p: Partial<Project> & Record<string, unknown>): Project {
  return {
    id: p.id as string,
    name: p.name as string,
    description: p.description as string | undefined,
    color: p.color as string,
    budget: typeof p.budget === 'number' ? p.budget : undefined,
    createdAt: (p.createdAt as string) ?? new Date().toISOString(),
  };
}

function normalizeSettings(raw: unknown): AppSettings {
  if (raw && typeof raw === 'object' && typeof (raw as AppSettings).dailyCapacityHours === 'number') {
    const s = raw as AppSettings;
    return {
      dailyCapacityHours: s.dailyCapacityHours,
      unavailableDates: Array.isArray(s.unavailableDates) ? s.unavailableDates : [],
    };
  }
  return DEFAULT_SETTINGS;
}

function normalizeState(raw: Record<string, unknown>): AppState {
  return {
    projects: Array.isArray(raw.projects) ? raw.projects.map(normalizeProject) : [],
    tasks: Array.isArray(raw.tasks) ? raw.tasks.map(normalizeTask) : [],
    milestones: Array.isArray(raw.milestones) ? (raw.milestones as Milestone[]) : [],
    expenses: Array.isArray(raw.expenses) ? (raw.expenses as Expense[]) : [],
    trash: Array.isArray(raw.trash) ? (raw.trash as TrashItem[]) : [],
    audit: Array.isArray(raw.audit) ? (raw.audit as AuditEntry[]) : [],
    settings: normalizeSettings(raw.settings),
  };
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
        return normalizeState(parsed);
      }
    }
  } catch {
    // ignore corrupted storage, fall back to seed
  }
  return seedState();
}

function pushAudit(
  list: AuditEntry[],
  entry: { entity: AuditEntity; action: AuditAction; entityId: string; entityLabel: string; projectId?: string; detail?: string },
): AuditEntry[] {
  const full: AuditEntry = { id: uuid(), timestamp: new Date().toISOString(), ...entry };
  const next = [...list, full];
  return next.length > AUDIT_LIMIT ? next.slice(next.length - AUDIT_LIMIT) : next;
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

type Action =
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'DELETE_PROJECT'; payload: { id: string } }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'MOVE_TASK'; payload: { taskId: string; status: TaskStatus; targetIndex: number } }
  | { type: 'ADD_MILESTONE'; payload: Milestone }
  | { type: 'UPDATE_MILESTONE'; payload: Milestone }
  | { type: 'DELETE_MILESTONE'; payload: { id: string } }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: { id: string } }
  | { type: 'RESTORE_TRASH_ITEM'; payload: { trashId: string } }
  | { type: 'PURGE_TRASH_ITEM'; payload: { trashId: string } }
  | { type: 'EMPTY_TRASH' }
  | { type: 'UPDATE_SETTINGS'; payload: AppSettings };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [...state.projects, action.payload],
        audit: pushAudit(state.audit, {
          entity: 'project',
          action: 'create',
          entityId: action.payload.id,
          entityLabel: action.payload.name,
        }),
      };

    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === action.payload.id ? action.payload : p)),
        audit: pushAudit(state.audit, {
          entity: 'project',
          action: 'update',
          entityId: action.payload.id,
          entityLabel: action.payload.name,
        }),
      };

    case 'DELETE_PROJECT': {
      const { id } = action.payload;
      const project = state.projects.find((p) => p.id === id);
      if (!project) return state;
      const relatedTasks = state.tasks.filter((t) => t.projectId === id);
      const relatedMilestones = state.milestones.filter((m) => m.projectId === id);
      const relatedExpenses = state.expenses.filter((e) => e.projectId === id);
      const trashItem: TrashItem = {
        kind: 'project',
        id: uuid(),
        deletedAt: new Date().toISOString(),
        project,
        tasks: relatedTasks,
        milestones: relatedMilestones,
        expenses: relatedExpenses,
      };
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== id),
        tasks: state.tasks.filter((t) => t.projectId !== id),
        milestones: state.milestones.filter((m) => m.projectId !== id),
        expenses: state.expenses.filter((e) => e.projectId !== id),
        trash: [...state.trash, trashItem],
        audit: pushAudit(state.audit, {
          entity: 'project',
          action: 'delete',
          entityId: id,
          entityLabel: project.name,
          detail: `${relatedTasks.length} tâche(s) déplacée(s) vers la corbeille`,
        }),
      };
    }

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
        audit: pushAudit(state.audit, {
          entity: 'task',
          action: 'create',
          entityId: action.payload.id,
          entityLabel: action.payload.title,
          projectId: action.payload.projectId,
        }),
      };

    case 'UPDATE_TASK': {
      const previous = state.tasks.find((t) => t.id === action.payload.id);
      const statusChanged = previous && previous.status !== action.payload.status;
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.payload.id ? action.payload : t)),
        audit: pushAudit(state.audit, {
          entity: 'task',
          action: statusChanged ? 'status_change' : 'update',
          entityId: action.payload.id,
          entityLabel: action.payload.title,
          projectId: action.payload.projectId,
          detail: statusChanged ? `${previous!.status} → ${action.payload.status}` : undefined,
        }),
      };
    }

    case 'DELETE_TASK': {
      const { id } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return state;
      const trashItem: TrashItem = {
        kind: 'task',
        id: uuid(),
        deletedAt: new Date().toISOString(),
        task,
      };
      return {
        ...state,
        tasks: state.tasks
          .filter((t) => t.id !== id)
          .map((t) =>
            t.dependencies.includes(id)
              ? { ...t, dependencies: t.dependencies.filter((d) => d !== id) }
              : t,
          ),
        trash: [...state.trash, trashItem],
        audit: pushAudit(state.audit, {
          entity: 'task',
          action: 'delete',
          entityId: id,
          entityLabel: task.title,
          projectId: task.projectId,
        }),
      };
    }

    case 'MOVE_TASK': {
      const { taskId, status, targetIndex } = action.payload;
      const moving = state.tasks.find((t) => t.id === taskId);
      if (!moving) return state;

      const destColumn = state.tasks
        .filter((t) => t.projectId === moving.projectId && t.status === status && t.id !== taskId)
        .sort((a, b) => a.order - b.order);

      const clampedIndex = Math.max(0, Math.min(targetIndex, destColumn.length));
      destColumn.splice(clampedIndex, 0, moving);

      const orderById = new Map(destColumn.map((t, i) => [t.id, i]));
      const statusChanged = moving.status !== status;

      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id === taskId) {
            return { ...t, status, order: orderById.get(taskId) ?? 0 };
          }
          if (orderById.has(t.id)) {
            return { ...t, order: orderById.get(t.id)! };
          }
          return t;
        }),
        audit: statusChanged
          ? pushAudit(state.audit, {
              entity: 'task',
              action: 'status_change',
              entityId: taskId,
              entityLabel: moving.title,
              projectId: moving.projectId,
              detail: `${moving.status} → ${status}`,
            })
          : state.audit,
      };
    }

    case 'ADD_MILESTONE':
      return {
        ...state,
        milestones: [...state.milestones, action.payload],
        audit: pushAudit(state.audit, {
          entity: 'milestone',
          action: 'create',
          entityId: action.payload.id,
          entityLabel: action.payload.title,
          projectId: action.payload.projectId,
        }),
      };

    case 'UPDATE_MILESTONE':
      return {
        ...state,
        milestones: state.milestones.map((m) => (m.id === action.payload.id ? action.payload : m)),
        audit: pushAudit(state.audit, {
          entity: 'milestone',
          action: 'update',
          entityId: action.payload.id,
          entityLabel: action.payload.title,
          projectId: action.payload.projectId,
        }),
      };

    case 'DELETE_MILESTONE': {
      const milestone = state.milestones.find((m) => m.id === action.payload.id);
      if (!milestone) return state;
      return {
        ...state,
        milestones: state.milestones.filter((m) => m.id !== action.payload.id),
        audit: pushAudit(state.audit, {
          entity: 'milestone',
          action: 'delete',
          entityId: milestone.id,
          entityLabel: milestone.title,
          projectId: milestone.projectId,
        }),
      };
    }

    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload],
        audit: pushAudit(state.audit, {
          entity: 'expense',
          action: 'create',
          entityId: action.payload.id,
          entityLabel: action.payload.label,
          projectId: action.payload.projectId,
        }),
      };

    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map((e) => (e.id === action.payload.id ? action.payload : e)),
        audit: pushAudit(state.audit, {
          entity: 'expense',
          action: 'update',
          entityId: action.payload.id,
          entityLabel: action.payload.label,
          projectId: action.payload.projectId,
        }),
      };

    case 'DELETE_EXPENSE': {
      const expense = state.expenses.find((e) => e.id === action.payload.id);
      if (!expense) return state;
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload.id),
        audit: pushAudit(state.audit, {
          entity: 'expense',
          action: 'delete',
          entityId: expense.id,
          entityLabel: expense.label,
          projectId: expense.projectId,
        }),
      };
    }

    case 'RESTORE_TRASH_ITEM': {
      const item = state.trash.find((t) => t.id === action.payload.trashId);
      if (!item) return state;
      const remaining = state.trash.filter((t) => t.id !== action.payload.trashId);
      if (item.kind === 'project') {
        return {
          ...state,
          projects: [...state.projects, item.project],
          tasks: [...state.tasks, ...item.tasks],
          milestones: [...state.milestones, ...item.milestones],
          expenses: [...state.expenses, ...item.expenses],
          trash: remaining,
          audit: pushAudit(state.audit, {
            entity: 'project',
            action: 'restore',
            entityId: item.project.id,
            entityLabel: item.project.name,
          }),
        };
      }
      return {
        ...state,
        tasks: [...state.tasks, item.task],
        trash: remaining,
        audit: pushAudit(state.audit, {
          entity: 'task',
          action: 'restore',
          entityId: item.task.id,
          entityLabel: item.task.title,
          projectId: item.task.projectId,
        }),
      };
    }

    case 'PURGE_TRASH_ITEM':
      return { ...state, trash: state.trash.filter((t) => t.id !== action.payload.trashId) };

    case 'EMPTY_TRASH':
      return { ...state, trash: [] };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: action.payload };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface AppContextValue {
  state: AppState;
  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, status: TaskStatus, targetIndex: number) => void;
  addMilestone: (milestone: Milestone) => void;
  updateMilestone: (milestone: Milestone) => void;
  deleteMilestone: (id: string) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  restoreTrashItem: (trashId: string) => void;
  purgeTrashItem: (trashId: string) => void;
  emptyTrash: () => void;
  updateSettings: (settings: AppSettings) => void;
  replaceState: (state: AppState) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      addProject: (project) => dispatch({ type: 'ADD_PROJECT', payload: project }),
      updateProject: (project) => dispatch({ type: 'UPDATE_PROJECT', payload: project }),
      deleteProject: (id) => dispatch({ type: 'DELETE_PROJECT', payload: { id } }),
      addTask: (task) => dispatch({ type: 'ADD_TASK', payload: task }),
      updateTask: (task) => dispatch({ type: 'UPDATE_TASK', payload: task }),
      deleteTask: (id) => dispatch({ type: 'DELETE_TASK', payload: { id } }),
      moveTask: (taskId, status, targetIndex) =>
        dispatch({ type: 'MOVE_TASK', payload: { taskId, status, targetIndex } }),
      addMilestone: (milestone) => dispatch({ type: 'ADD_MILESTONE', payload: milestone }),
      updateMilestone: (milestone) => dispatch({ type: 'UPDATE_MILESTONE', payload: milestone }),
      deleteMilestone: (id) => dispatch({ type: 'DELETE_MILESTONE', payload: { id } }),
      addExpense: (expense) => dispatch({ type: 'ADD_EXPENSE', payload: expense }),
      updateExpense: (expense) => dispatch({ type: 'UPDATE_EXPENSE', payload: expense }),
      deleteExpense: (id) => dispatch({ type: 'DELETE_EXPENSE', payload: { id } }),
      restoreTrashItem: (trashId) => dispatch({ type: 'RESTORE_TRASH_ITEM', payload: { trashId } }),
      purgeTrashItem: (trashId) => dispatch({ type: 'PURGE_TRASH_ITEM', payload: { trashId } }),
      emptyTrash: () => dispatch({ type: 'EMPTY_TRASH' }),
      updateSettings: (settings) => dispatch({ type: 'UPDATE_SETTINGS', payload: settings }),
      replaceState: (next) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.location.reload();
      },
    }),
    [state],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}

export function useProjects(): Project[] {
  return useApp().state.projects;
}

export function useProject(id: string | undefined): Project | undefined {
  const projects = useProjects();
  return projects.find((p) => p.id === id);
}

export function useTasks(): Task[] {
  return useApp().state.tasks;
}

export function useProjectTasks(projectId: string | undefined): Task[] {
  const tasks = useTasks();
  return useMemo(() => tasks.filter((t) => t.projectId === projectId), [tasks, projectId]);
}

export function useMilestones(): Milestone[] {
  return useApp().state.milestones;
}

export function useProjectMilestones(projectId: string | undefined): Milestone[] {
  const milestones = useMilestones();
  return useMemo(() => milestones.filter((m) => m.projectId === projectId), [milestones, projectId]);
}

export function useExpenses(): Expense[] {
  return useApp().state.expenses;
}

export function useProjectExpenses(projectId: string | undefined): Expense[] {
  const expenses = useExpenses();
  return useMemo(() => expenses.filter((e) => e.projectId === projectId), [expenses, projectId]);
}

export function useTrash(): TrashItem[] {
  return useApp().state.trash;
}

export function useAudit(): AuditEntry[] {
  return useApp().state.audit;
}

export function useSettings(): AppSettings {
  return useApp().state.settings;
}
