import { useMemo, useState } from 'react';
import { useProjects, useTasks } from '../store/AppContext';
import { generatePresentationHtml, type PresentationDensity } from '../utils/presentation/generate';
import { format } from '../utils/date';
import { fr } from 'date-fns/locale';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function PresentationPage() {
  const projects = useProjects();
  const tasks = useTasks();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [density, setDensity] = useState<PresentationDensity>('high');
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);

  const tasksByProjectId = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    for (const project of projects) {
      map.set(project.id, tasks.filter((t) => t.projectId === project.id));
    }
    return map;
  }, [projects, tasks]);

  function toggleProject(id: string) {
    setGeneratedHtml(null);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  const selectedProjects = projects.filter((p) => selectedIds.includes(p.id));

  function handleGenerate() {
    if (selectedProjects.length === 0) return;
    const dateLabel = format(new Date(), 'd MMMM yyyy', { locale: fr });
    const html = generatePresentationHtml(selectedProjects, tasksByProjectId, { density, dateLabel });
    setGeneratedHtml(html);
  }

  function fileName(): string {
    const base =
      selectedProjects.length === 1
        ? slugify(selectedProjects[0].name)
        : `rapport-${selectedProjects.length}-projets`;
    return `${base || 'rapport'}-${format(new Date(), 'yyyy-MM-dd')}.html`;
  }

  function handleOpenNewTab() {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }

  function handleDownload() {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName();
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Présentation</h1>
        <p className="text-sm text-slate-500">
          Sélectionnez un ou plusieurs projets pour générer un support de présentation HTML,
          exportable et autonome.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">Projets</h2>
            {projects.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun projet disponible.</p>
            ) : (
              <div className="space-y-1">
                {projects.map((project) => {
                  const count = tasksByProjectId.get(project.id)?.length ?? 0;
                  return (
                    <label
                      key={project.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(project.id)}
                        onChange={() => toggleProject(project.id)}
                        className="accent-blue-600"
                      />
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                      <span className="flex-1 truncate text-slate-800">{project.name}</span>
                      <span className="text-xs text-slate-400">{count} tâche{count > 1 ? 's' : ''}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">Densité</h2>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                <input
                  type="radio"
                  name="density"
                  className="mt-0.5 accent-blue-600"
                  checked={density === 'high'}
                  onChange={() => {
                    setDensity('high');
                    setGeneratedHtml(null);
                  }}
                />
                <span>
                  <span className="block font-medium text-slate-800">Détaillée</span>
                  <span className="block text-xs text-slate-500">Pour une lecture asynchrone — plus de détails par diapositive.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                <input
                  type="radio"
                  name="density"
                  className="mt-0.5 accent-blue-600"
                  checked={density === 'low'}
                  onChange={() => {
                    setDensity('low');
                    setGeneratedHtml(null);
                  }}
                />
                <span>
                  <span className="block font-medium text-slate-800">Synthétique</span>
                  <span className="block text-xs text-slate-500">Pour une présentation orale — l'essentiel, en grand.</span>
                </span>
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={selectedProjects.length === 0}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Générer la présentation
          </button>

          {generatedHtml && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleOpenNewTab}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
              >
                Ouvrir en plein écran
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
              >
                Télécharger le fichier .html
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-900">
          {generatedHtml ? (
            <iframe
              title="Aperçu de la présentation"
              srcDoc={generatedHtml}
              className="aspect-video w-full rounded-xl"
              sandbox="allow-scripts"
            />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded-xl text-sm text-slate-400">
              Sélectionnez au moins un projet puis cliquez sur « Générer la présentation ».
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
