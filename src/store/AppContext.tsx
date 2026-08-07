import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { AppState, Project, Task, TaskStatus } from '../types';
import { seedState } from './seed';

const STORAGE_KEY = 'pmo-tool-state-v1';

type Action =
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'DELETE_PROJECT'; payload: { id: string } }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | {
      type: 'MOVE_TASK';
      payload: { taskId: string; status: TaskStatus; targetIndex: number };
    };

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage, fall back to seed
  }
  return seedState();
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.payload] };

    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.payload.id ? action.payload : p,
        ),
      };

    case 'DELETE_PROJECT': {
      const { id } = action.payload;
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== id),
        tasks: state.tasks.filter((t) => t.projectId !== id),
      };
    }

    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };

    case 'DELETE_TASK': {
      const { id } = action.payload;
      return {
        ...state,
        tasks: state.tasks
          .filter((t) => t.id !== id)
          .map((t) =>
            t.dependencies.includes(id)
              ? { ...t, dependencies: t.dependencies.filter((d) => d !== id) }
              : t,
          ),
      };
    }

    case 'MOVE_TASK': {
      const { taskId, status, targetIndex } = action.payload;
      const moving = state.tasks.find((t) => t.id === taskId);
      if (!moving) return state;

      const destColumn = state.tasks
        .filter(
          (t) =>
            t.projectId === moving.projectId &&
            t.status === status &&
            t.id !== taskId,
        )
        .sort((a, b) => a.order - b.order);

      const clampedIndex = Math.max(
        0,
        Math.min(targetIndex, destColumn.length),
      );
      destColumn.splice(clampedIndex, 0, moving);

      const orderById = new Map(destColumn.map((t, i) => [t.id, i]));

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
      };
    }

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, status: TaskStatus, targetIndex: number) => void;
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
      updateProject: (project) =>
        dispatch({ type: 'UPDATE_PROJECT', payload: project }),
      deleteProject: (id) => dispatch({ type: 'DELETE_PROJECT', payload: { id } }),
      addTask: (task) => dispatch({ type: 'ADD_TASK', payload: task }),
      updateTask: (task) => dispatch({ type: 'UPDATE_TASK', payload: task }),
      deleteTask: (id) => dispatch({ type: 'DELETE_TASK', payload: { id } }),
      moveTask: (taskId, status, targetIndex) =>
        dispatch({ type: 'MOVE_TASK', payload: { taskId, status, targetIndex } }),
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
  return useMemo(
    () => tasks.filter((t) => t.projectId === projectId),
    [tasks, projectId],
  );
}
