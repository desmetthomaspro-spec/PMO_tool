import type { Task } from '../types';

/**
 * Returns true if making `taskId` depend on `newDepId` would create a
 * circular dependency, i.e. `newDepId` already (transitively) depends on
 * `taskId`.
 */
export function wouldCreateCycle(
  allTasks: Task[],
  taskId: string,
  newDepId: string,
): boolean {
  if (taskId === newDepId) return true;

  const byId = new Map(allTasks.map((t) => [t.id, t]));
  const visited = new Set<string>();

  function dfs(currentId: string): boolean {
    if (currentId === taskId) return true;
    if (visited.has(currentId)) return false;
    visited.add(currentId);
    const current = byId.get(currentId);
    if (!current) return false;
    return current.dependencies.some((depId) => dfs(depId));
  }

  return dfs(newDepId);
}
