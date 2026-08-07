import type { ProjectStats } from './stats';
import { escapeHtml } from './escape';

const STATUS_LABELS: { key: keyof ProjectStats['countsByStatus']; label: string }[] = [
  { key: 'todo', label: 'À faire' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'review', label: 'En revue' },
  { key: 'done', label: 'Terminé' },
];

function pageFooter(pageNum: number, pageTotal: number): string {
  return `<div class="page-number reveal">${String(pageNum).padStart(2, '0')} / ${String(pageTotal).padStart(2, '0')}</div>`;
}

export function buildTitleSlide(
  heading: string,
  subheading: string,
  dateLabel: string,
  accent: string,
  pageNum: number,
  pageTotal: number,
): string {
  return `
  <section class="slide title-slide" style="--local-accent:${accent}">
    <div class="glow"></div>
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad title-pad">
      <p class="kicker reveal">Rapport de projet</p>
      <h1 class="display-huge reveal">${escapeHtml(heading)}</h1>
      <p class="title-sub reveal">${escapeHtml(subheading)}</p>
      <p class="mono-meta reveal">${escapeHtml(dateLabel)} · Généré par PMO Tool</p>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}

export function buildOverviewSlide(stats: ProjectStats, pageNum: number, pageTotal: number): string {
  const tiles = STATUS_LABELS.map(
    ({ key, label }) => `
      <div class="stat-tile reveal">
        <span class="stat-tile-count">${stats.countsByStatus[key]}</span>
        <span class="stat-tile-label">${label}</span>
      </div>`,
  ).join('');

  return `
  <section class="slide" style="--local-accent:${stats.project.color}">
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad">
      <p class="kicker reveal">Vue d'ensemble</p>
      <h2 class="display-title reveal">${escapeHtml(stats.project.name)}</h2>
      ${stats.project.description ? `<p class="project-desc reveal">${escapeHtml(stats.project.description)}</p>` : ''}
      <div class="overview-grid">
        <div class="stat-giant-block reveal">
          <span class="stat-giant">${stats.avgProgress}<span class="stat-giant-unit">%</span></span>
          <span class="stat-giant-caption">Avancement moyen · ${stats.done}/${stats.total} tâches terminées</span>
        </div>
        <div class="stat-tiles">${tiles}</div>
      </div>
      <p class="mono-meta reveal">${escapeHtml(stats.dateRangeLabel)}</p>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}

function riskColumn(title: string, tone: string, items: string[], emptyLabel: string): string {
  const body =
    items.length > 0
      ? `<ul class="risk-list">${items.map((i) => `<li class="risk-item">${i}</li>`).join('')}</ul>`
      : `<p class="risk-empty">${emptyLabel}</p>`;
  return `
    <div class="risk-col reveal" style="--risk-tone:${tone}">
      <p class="risk-col-title">${title}</p>
      ${body}
    </div>`;
}

export function buildRisksSlide(stats: ProjectStats, pageNum: number, pageTotal: number): string {
  const overdueItems = stats.overdueTop.map(
    (o) => `<span class="risk-item-title">${escapeHtml(o.title)}</span><span class="risk-item-meta">${o.daysLate} j de retard</span>`,
  );
  const upcomingItems = stats.upcomingTop.map(
    (u) => `<span class="risk-item-title">${escapeHtml(u.title)}</span><span class="risk-item-meta">${escapeHtml(u.label)}</span>`,
  );
  const blockingItems = stats.blockingTop.map(
    (b) => `<span class="risk-item-title">${escapeHtml(b.title)}</span><span class="risk-item-meta">bloque ${b.blockedCount}</span>`,
  );

  return `
  <section class="slide" style="--local-accent:${stats.project.color}">
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad">
      <p class="kicker reveal">Échéances &amp; risques</p>
      <h2 class="display-title reveal">${escapeHtml(stats.project.name)}</h2>
      <div class="risk-columns">
        ${riskColumn('En retard', '#e04f4f', overdueItems, 'Aucune tâche en retard.')}
        ${riskColumn('Échéances proches', '#e0a83f', upcomingItems, 'Rien dans les 7 prochains jours.')}
        ${riskColumn('Tâches bloquantes', '#8f6fe0', blockingItems, "Aucune tâche ne bloque d'autres tâches.")}
      </div>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}

export function buildCompactProjectSlide(stats: ProjectStats, pageNum: number, pageTotal: number): string {
  return `
  <section class="slide" style="--local-accent:${stats.project.color}">
    <div class="glow"></div>
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad">
      <p class="kicker reveal">${escapeHtml(stats.project.name)}</p>
      <div class="stat-giant-block reveal">
        <span class="stat-giant">${stats.avgProgress}<span class="stat-giant-unit">%</span></span>
        <span class="stat-giant-caption">${stats.done}/${stats.total} tâches terminées</span>
      </div>
      <div class="pill-row reveal">
        <span class="pill pill-danger">${stats.overdueCount} en retard</span>
        <span class="pill pill-warning">${stats.upcomingCount} à venir</span>
        <span class="pill pill-info">${stats.blockingTop.length} bloquante${stats.blockingTop.length > 1 ? 's' : ''}</span>
      </div>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}

export function buildComparisonSlide(
  allStats: ProjectStats[],
  density: 'low' | 'high',
  pageNum: number,
  pageTotal: number,
): string {
  const rows = allStats
    .map(
      (s) => `
      <div class="compare-row reveal">
        <span class="compare-dot" style="background:${s.project.color}"></span>
        <span class="compare-name">${escapeHtml(s.project.name)}</span>
        <span class="compare-bar-track">
          <span class="compare-bar-fill" style="width:${s.avgProgress}%;background:${s.project.color}"></span>
        </span>
        <span class="compare-pct">${s.avgProgress}%</span>
        ${
          density === 'high'
            ? `<span class="compare-meta">${s.done}/${s.total} tâches</span>
               <span class="compare-meta compare-meta-danger">${s.overdueCount} en retard</span>`
            : ''
        }
      </div>`,
    )
    .join('');

  return `
  <section class="slide">
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad">
      <p class="kicker reveal">Comparatif</p>
      <h2 class="display-title reveal">${allStats.length} projets</h2>
      <div class="compare-table">${rows}</div>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}

export function buildClosingSlide(accent: string, dateLabel: string, pageNum: number, pageTotal: number): string {
  return `
  <section class="slide title-slide" style="--local-accent:${accent}">
    <div class="glow"></div>
    <div class="grid-bg-overlay"></div>
    <div class="slide-pad title-pad">
      <p class="kicker reveal">Fin du rapport</p>
      <h1 class="display-huge reveal">Merci</h1>
      <p class="mono-meta reveal">${escapeHtml(dateLabel)} · PMO Tool</p>
    </div>
    ${pageFooter(pageNum, pageTotal)}
  </section>`;
}
