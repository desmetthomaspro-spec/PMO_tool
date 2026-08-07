import { useRef, useState } from 'react';
import { useApp, useAudit, useTrash } from '../store/AppContext';
import type { AppState, AuditAction, AuditEntity } from '../types';
import { format } from '../utils/date';

type Tab = 'trash' | 'history' | 'backup';

const ENTITY_LABEL: Record<AuditEntity, string> = {
  project: 'Projet',
  task: 'Tâche',
  milestone: 'Jalon',
  expense: 'Dépense',
};

const ACTION_LABEL: Record<AuditAction, string> = {
  create: 'créé(e)',
  update: 'modifié(e)',
  delete: 'supprimé(e)',
  restore: 'restauré(e)',
  status_change: 'changement de statut',
};

function isAppStateShape(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.projects) && Array.isArray(v.tasks);
}

export function TrashHistoryPage() {
  const [tab, setTab] = useState<Tab>('trash');
  const trash = useTrash();
  const audit = useAudit();
  const { restoreTrashItem, purgeTrashItem, emptyTrash, state, replaceState } = useApp();
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pmo-tool-sauvegarde-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(file: File) {
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isAppStateShape(parsed)) {
          setImportError("Le fichier ne semble pas être une sauvegarde valide de l'outil.");
          return;
        }
        replaceState(parsed);
      } catch {
        setImportError('Impossible de lire ce fichier JSON.');
      }
    };
    reader.readAsText(file);
  }

  const sortedTrash = trash.slice().reverse();
  const sortedAudit = audit.slice().reverse();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-fg">Corbeille &amp; historique</h1>
        <p className="text-sm text-muted">Récupérez un élément supprimé, consultez l'historique, ou sauvegardez vos données.</p>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border">
        {(
          [
            { id: 'trash', label: `Corbeille${trash.length > 0 ? ` (${trash.length})` : ''}` },
            { id: 'history', label: 'Historique' },
            { id: 'backup', label: 'Sauvegarde' },
          ] as { id: Tab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium ${
              tab === t.id ? 'border-accent text-accent-strong' : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'trash' && (
        <div className="space-y-3">
          {trash.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Vider définitivement la corbeille ?')) emptyTrash();
                }}
                className="text-sm text-danger hover:underline"
              >
                Vider la corbeille
              </button>
            </div>
          )}
          {sortedTrash.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-border text-sm text-subtle">
              La corbeille est vide.
            </div>
          ) : (
            <ul className="space-y-2">
              {sortedTrash.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
                >
                  <div>
                    <p className="font-medium text-fg">
                      {item.kind === 'project' ? item.project.name : item.task.title}
                      <span className="ml-2 rounded-full bg-surface-hover px-2 py-0.5 text-xs font-normal text-muted">
                        {item.kind === 'project' ? 'Projet' : 'Tâche'}
                      </span>
                    </p>
                    <p className="text-xs text-subtle">
                      Supprimé le {format(new Date(item.deletedAt), 'd MMMM yyyy à HH:mm')}
                      {item.kind === 'project' && item.tasks.length > 0 && ` · ${item.tasks.length} tâche(s) incluses`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => restoreTrashItem(item.id)}
                      className="rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-hover"
                    >
                      Restaurer
                    </button>
                    <button
                      type="button"
                      onClick={() => purgeTrashItem(item.id)}
                      className="rounded-lg px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger-soft"
                    >
                      Supprimer définitivement
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div>
          {sortedAudit.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-border text-sm text-subtle">
              Aucune activité enregistrée pour l'instant.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <ul className="divide-y divide-hairline">
                {sortedAudit.slice(0, 200).map((entry) => (
                  <li key={entry.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-sm">
                    <span className="w-36 shrink-0 text-xs text-subtle">
                      {format(new Date(entry.timestamp), 'd MMM yyyy HH:mm')}
                    </span>
                    <span className="text-fg">
                      <span className="font-medium">{ENTITY_LABEL[entry.entity]}</span> « {entry.entityLabel} » {ACTION_LABEL[entry.action]}
                    </span>
                    {entry.detail && <span className="text-xs text-muted">({entry.detail})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'backup' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-fg">Exporter une sauvegarde</h2>
            <p className="mb-3 text-sm text-muted">
              Toutes les données (projets, tâches, jalons, dépenses) dans un fichier JSON téléchargeable.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:bg-accent-strong"
            >
              Télécharger la sauvegarde
            </button>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-fg">Importer une sauvegarde</h2>
            <p className="mb-3 text-sm text-muted">
              Remplace toutes les données actuelles par le contenu du fichier — à utiliser avec précaution.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Importer ce fichier remplacera toutes vos données actuelles. Continuer ?')) {
                  fileInputRef.current?.click();
                }
              }}
              className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-fg hover:bg-surface-hover"
            >
              Choisir un fichier…
            </button>
            {importError && <p className="mt-2 text-sm text-danger">{importError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
