import type { ReactNode } from 'react';

export interface InsightItem {
  id: string;
  title: string;
  projectName: string;
  projectColor: string;
  meta: string;
  metaTone?: 'default' | 'danger' | 'warning';
}

interface InsightCardProps {
  title: string;
  icon: ReactNode;
  accentClass: string;
  count: number;
  items: InsightItem[];
  emptyMessage: string;
  onSelect: (id: string) => void;
  maxVisible?: number;
}

const TONE_CLASSES: Record<NonNullable<InsightItem['metaTone']>, string> = {
  default: 'text-slate-500',
  warning: 'text-amber-600',
  danger: 'text-red-600',
};

export function InsightCard({
  title,
  icon,
  accentClass,
  count,
  items,
  emptyMessage,
  onSelect,
  maxVisible = 5,
}: InsightCardProps) {
  const visible = items.slice(0, maxVisible);
  const remaining = items.length - visible.length;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentClass}`}>
            {icon}
          </span>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
        <span className="text-2xl font-semibold text-slate-900">{count}</span>
      </div>

      {visible.length === 0 ? (
        <p className="flex flex-1 items-center justify-center py-6 text-center text-sm text-slate-400">
          {emptyMessage}
        </p>
      ) : (
        <ul className="space-y-1">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-slate-50"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.projectColor }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-slate-800">{item.title}</span>
                  <span className="block truncate text-xs text-slate-400">{item.projectName}</span>
                </span>
                <span
                  className={`shrink-0 text-xs font-medium ${TONE_CLASSES[item.metaTone ?? 'default']}`}
                >
                  {item.meta}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 && (
        <p className="mt-2 text-center text-xs text-slate-400">+{remaining} autre{remaining > 1 ? 's' : ''}</p>
      )}
    </div>
  );
}
