import type { Task } from '../types';
import { daysBetween } from './date';

/**
 * Classic Critical Path Method (CPM): forward pass computes the earliest
 * start/finish of each task from its dependencies, backward pass computes
 * the latest start/finish from the project's end. Tasks with zero slack
 * (LS - ES === 0) are on the critical path — delaying them delays the
 * whole project, given the task durations and dependency links.
 */
export function computeCriticalPath(tasks: Task[]): Set<string> {
  if (tasks.length === 0) return new Set();

  const byId = new Map(tasks.map((t) => [t.id, t]));
  const duration = new Map(tasks.map((t) => [t.id, Math.max(1, daysBetween(t.start, t.end) + 1)]));
  const successors = new Map<string, string[]>();
  for (const t of tasks) {
    for (const dep of t.dependencies) {
      if (!byId.has(dep)) continue;
      successors.set(dep, [...(successors.get(dep) ?? []), t.id]);
    }
  }

  // Kahn's algorithm for a topological order (defensive against any cycle
  // that might slip through — cycles are already prevented at creation time).
  const inDegree = new Map(tasks.map((t) => [t.id, t.dependencies.filter((d) => byId.has(d)).length]));
  const queue = tasks.filter((t) => (inDegree.get(t.id) ?? 0) === 0).map((t) => t.id);
  const topo: string[] = [];
  const inDegreeWork = new Map(inDegree);
  while (queue.length > 0) {
    const id = queue.shift()!;
    topo.push(id);
    for (const succ of successors.get(id) ?? []) {
      inDegreeWork.set(succ, (inDegreeWork.get(succ) ?? 0) - 1);
      if (inDegreeWork.get(succ) === 0) queue.push(succ);
    }
  }
  // If a cycle exists, topo won't include every task; bail out gracefully.
  if (topo.length !== tasks.length) return new Set();

  const ES = new Map<string, number>();
  const EF = new Map<string, number>();
  for (const id of topo) {
    const t = byId.get(id)!;
    const es = Math.max(0, ...t.dependencies.filter((d) => EF.has(d)).map((d) => EF.get(d)!));
    ES.set(id, es);
    EF.set(id, es + duration.get(id)!);
  }

  const projectEnd = Math.max(0, ...Array.from(EF.values()));

  const LF = new Map<string, number>();
  const LS = new Map<string, number>();
  for (const id of [...topo].reverse()) {
    const succIds = successors.get(id) ?? [];
    const lf = succIds.length === 0 ? projectEnd : Math.min(...succIds.map((s) => LS.get(s)!));
    LF.set(id, lf);
    LS.set(id, lf - duration.get(id)!);
  }

  const critical = new Set<string>();
  for (const id of topo) {
    const slack = LS.get(id)! - ES.get(id)!;
    if (slack <= 0) critical.add(id);
  }
  return critical;
}
