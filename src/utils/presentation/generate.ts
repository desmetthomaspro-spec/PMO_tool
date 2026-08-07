import type { Project, Task } from '../../types';
import { escapeHtml } from './escape';
import { computeProjectStats } from './stats';
import { THEME_CSS } from './theme';
import { VIEWPORT_BASE_CSS } from './viewportBase';
import {
  buildClosingSlide,
  buildCompactProjectSlide,
  buildComparisonSlide,
  buildOverviewSlide,
  buildRisksSlide,
  buildTitleSlide,
} from './slides';

export type PresentationDensity = 'low' | 'high';

export interface GeneratePresentationOptions {
  density: PresentationDensity;
  dateLabel: string;
}

const DECK_CONTROLLER_JS = `
class SlidePresentation {
    constructor() {
        this.slides = Array.from(document.querySelectorAll('.slide'));
        this.currentSlide = 0;
        this.stage = document.getElementById('deckStage');
        this.counterEl = document.getElementById('deckCounter');
        this.setupStageScale();
        this.setupKeyboardNav();
        this.setupTouchNav();
        this.setupWheelNav();
        this.setupButtons();
        this.showSlide(0);
    }

    setupStageScale() {
        const scale = () => {
            const factor = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
            const x = (window.innerWidth - 1920 * factor) / 2;
            const y = (window.innerHeight - 1080 * factor) / 2;
            this.stage.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + factor + ')';
        };
        scale();
        window.addEventListener('resize', scale);
    }

    setupKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) {
                e.preventDefault();
                this.next();
            } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
                e.preventDefault();
                this.prev();
            } else if (e.key === 'Home') {
                this.showSlide(0);
            } else if (e.key === 'End') {
                this.showSlide(this.slides.length - 1);
            }
        });
    }

    setupTouchNav() {
        let startX = 0;
        window.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
        window.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 60) { dx < 0 ? this.next() : this.prev(); }
        }, { passive: true });
    }

    setupWheelNav() {
        let locked = false;
        window.addEventListener('wheel', (e) => {
            if (locked) return;
            if (Math.abs(e.deltaY) < 12) return;
            locked = true;
            e.deltaY > 0 ? this.next() : this.prev();
            setTimeout(() => { locked = false; }, 500);
        }, { passive: true });
    }

    setupButtons() {
        document.getElementById('deckPrev')?.addEventListener('click', () => this.prev());
        document.getElementById('deckNext')?.addEventListener('click', () => this.next());
    }

    next() { this.showSlide(this.currentSlide + 1); }
    prev() { this.showSlide(this.currentSlide - 1); }

    showSlide(index) {
        this.currentSlide = Math.max(0, Math.min(index, this.slides.length - 1));
        this.slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === this.currentSlide);
            slide.classList.toggle('visible', i === this.currentSlide);
        });
        if (this.counterEl) {
            this.counterEl.textContent = String(this.currentSlide + 1).padStart(2, '0') + ' / ' + String(this.slides.length).padStart(2, '0');
        }
    }
}

window.addEventListener('DOMContentLoaded', () => new SlidePresentation());
`;

export function generatePresentationHtml(
  projects: Project[],
  tasksByProjectId: Map<string, Task[]>,
  options: GeneratePresentationOptions,
): string {
  const { density, dateLabel } = options;
  const allStats = projects.map((p) => computeProjectStats(p, tasksByProjectId.get(p.id) ?? []));
  const primaryAccent = projects[0]?.color ?? '#d4a574';

  const titleHeading = projects.length === 1 ? projects[0].name : `${projects.length} projets`;
  const titleSub =
    projects.length === 1
      ? "Point d'avancement"
      : projects.map((p) => p.name).join(' · ');

  const slides: string[] = [];
  slides.push(buildTitleSlide(titleHeading, titleSub, dateLabel, primaryAccent, 0, 0));

  for (const stats of allStats) {
    if (density === 'high') {
      slides.push(buildOverviewSlide(stats, 0, 0));
      slides.push(buildRisksSlide(stats, 0, 0));
    } else {
      slides.push(buildCompactProjectSlide(stats, 0, 0));
    }
  }

  if (allStats.length > 1) {
    slides.push(buildComparisonSlide(allStats, density, 0, 0));
  }

  slides.push(buildClosingSlide(primaryAccent, dateLabel, 0, 0));

  // Patch in real page numbers now that we know the total count.
  const total = slides.length;
  const numberedSlides = slides.map((html, i) =>
    html.replace(
      /<div class="page-number reveal">\d{2} \/ \d{2}<\/div>/,
      `<div class="page-number reveal">${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div>`,
    ),
  );
  numberedSlides[0] = numberedSlides[0].replace('class="slide title-slide"', 'class="slide title-slide active visible"');

  const docTitle =
    projects.length === 1 ? `${projects[0].name} — Rapport de projet` : `${projects.length} projets — Rapport de projet`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(docTitle)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<!-- Loaded non-blocking (media=print swapped to all on load): a stalled/offline
     font request must never delay DOMContentLoaded, since any script after a
     pending <link rel=stylesheet> is held back until it resolves — that would
     silently break stage scaling and slide navigation on a slow network. -->
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"></noscript>
<style>
/* === VIEWPORT BASE (mandatory fixed 16:9 stage, from frontend-slides skill) === */
${VIEWPORT_BASE_CSS}

/* === DECK THEME === */
${THEME_CSS}
</style>
</head>
<body>
  <div class="deck-viewport">
    <main class="deck-stage" id="deckStage">
      ${numberedSlides.join('\n')}
    </main>
  </div>

  <div class="deck-controls">
    <button class="deck-nav-btn" id="deckPrev" aria-label="Diapositive précédente">‹</button>
    <span class="deck-counter" id="deckCounter">01 / ${String(total).padStart(2, '0')}</span>
    <button class="deck-nav-btn" id="deckNext" aria-label="Diapositive suivante">›</button>
  </div>

  <script>
${DECK_CONTROLLER_JS}
  </script>
</body>
</html>`;
}
