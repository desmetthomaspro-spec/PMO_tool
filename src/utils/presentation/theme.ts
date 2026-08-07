/**
 * Custom "Ledger" theme for generated project-report decks: dark ink
 * background, editorial serif display type paired with a monospace for
 * data/dates (distinct from the app's own UI font stack), per-project
 * accent colors reused from the app's project palette, subtle structural
 * grid + glow atmosphere. Built to satisfy the frontend-slides skill's
 * "avoid generic AI aesthetics" guidance (no Inter/Roboto, no default
 * indigo/purple-on-white).
 */
export const THEME_CSS = `
:root {
    --bg-ink: #0b0f14;
    --bg-ink-2: #131920;
    --text-primary: #f3ede1;
    --text-secondary: #9aa3ad;
    --text-tertiary: #5f6b76;
    --hairline: rgba(243, 237, 225, 0.12);
    --stage-bg: var(--bg-ink);
    --slide-bg: var(--bg-ink);

    --font-display: 'Fraunces', 'Iowan Old Style', serif;
    --font-body: 'Work Sans', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;

    --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body { font-family: var(--font-body); }

.slide-pad {
    position: absolute;
    inset: 0;
    padding: 100px 140px;
    display: flex;
    flex-direction: column;
}

.title-pad { justify-content: center; }

.grid-bg-overlay {
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(rgba(243, 237, 225, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(243, 237, 225, 0.035) 1px, transparent 1px);
    background-size: 64px 64px;
    pointer-events: none;
}

.glow {
    position: absolute;
    width: 1000px;
    height: 1000px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--local-accent, #d4a574) 0%, transparent 70%);
    opacity: 0.22;
    filter: blur(90px);
    top: -320px;
    right: -220px;
    pointer-events: none;
}

.kicker {
    font-family: var(--font-mono);
    font-size: 22px;
    letter-spacing: 6px;
    text-transform: uppercase;
    color: var(--local-accent, #d4a574);
    margin-bottom: 24px;
}

.display-huge {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 168px;
    line-height: 0.98;
    letter-spacing: -2px;
    color: var(--text-primary);
}

.title-sub {
    font-family: var(--font-body);
    font-size: 34px;
    color: var(--text-secondary);
    margin-top: 28px;
    max-width: 1200px;
}

.mono-meta {
    font-family: var(--font-mono);
    font-size: 20px;
    color: var(--text-tertiary);
    margin-top: 48px;
    letter-spacing: 1px;
}

.display-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 72px;
    letter-spacing: -1px;
    color: var(--text-primary);
    padding-left: 28px;
    border-left: 6px solid var(--local-accent, #d4a574);
    margin: 4px 0 36px;
}

.project-desc {
    font-family: var(--font-body);
    font-size: 26px;
    color: var(--text-secondary);
    max-width: 1400px;
    margin-bottom: 36px;
}

.overview-grid {
    display: flex;
    align-items: center;
    gap: 110px;
    margin-top: 12px;
    flex: 1;
}

.stat-giant-block { display: flex; flex-direction: column; gap: 14px; }

.stat-giant {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 220px;
    line-height: 0.9;
    color: var(--local-accent, #d4a574);
}

.stat-giant-unit { font-size: 90px; opacity: 0.7; margin-left: 6px; }

.stat-giant-caption {
    font-family: var(--font-mono);
    font-size: 22px;
    color: var(--text-secondary);
    letter-spacing: 0.5px;
}

.stat-tiles { display: flex; gap: 28px; flex-wrap: wrap; }

.stat-tile {
    background: var(--bg-ink-2);
    border: 1px solid var(--hairline);
    border-radius: 16px;
    padding: 28px 34px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 180px;
}

.stat-tile-count { font-family: var(--font-display); font-size: 56px; color: var(--text-primary); }

.stat-tile-label {
    font-family: var(--font-mono);
    font-size: 15px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: var(--text-tertiary);
}

.risk-columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 48px; margin-top: 16px; flex: 1; }

.risk-col {
    background: var(--bg-ink-2);
    border-top: 4px solid var(--risk-tone, var(--local-accent));
    border-radius: 6px;
    padding: 36px 34px;
}

.risk-col-title {
    font-family: var(--font-mono);
    text-transform: uppercase;
    letter-spacing: 2px;
    font-size: 17px;
    color: var(--risk-tone, var(--local-accent));
    margin-bottom: 26px;
}

.risk-list { list-style: none; display: flex; flex-direction: column; gap: 20px; }

.risk-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 18px;
    border-bottom: 1px solid var(--hairline);
}

.risk-item-title { font-family: var(--font-body); font-size: 22px; color: var(--text-primary); display: block; }
.risk-item-meta { font-family: var(--font-mono); font-size: 15px; color: var(--text-tertiary); display: block; margin-top: 2px; }
.risk-empty { font-family: var(--font-body); color: var(--text-tertiary); font-size: 20px; font-style: italic; }

.pill-row { display: flex; gap: 20px; margin-top: 56px; flex-wrap: wrap; }

.pill {
    font-family: var(--font-mono);
    font-size: 19px;
    padding: 14px 28px;
    border-radius: 999px;
    border: 1px solid var(--hairline);
    color: var(--text-primary);
}
.pill-danger { border-color: rgba(224, 79, 79, 0.5); color: #ff8f8f; }
.pill-warning { border-color: rgba(224, 168, 63, 0.5); color: #f0c987; }
.pill-info { border-color: rgba(143, 111, 224, 0.5); color: #c3b0f7; }

.compare-table { display: flex; flex-direction: column; gap: 24px; margin-top: 30px; }

.compare-row {
    display: grid;
    grid-template-columns: 24px 320px 1fr 90px auto auto;
    align-items: center;
    gap: 28px;
    padding-bottom: 22px;
    border-bottom: 1px solid var(--hairline);
}

.compare-dot { width: 20px; height: 20px; border-radius: 50%; }
.compare-name { font-family: var(--font-body); font-size: 27px; color: var(--text-primary); }
.compare-bar-track { height: 14px; background: var(--bg-ink-2); border-radius: 999px; overflow: hidden; }
.compare-bar-fill { display: block; height: 100%; border-radius: 999px; }
.compare-pct { font-family: var(--font-mono); font-size: 23px; color: var(--text-primary); text-align: right; }
.compare-meta { font-family: var(--font-mono); font-size: 16px; color: var(--text-tertiary); }
.compare-meta-danger { color: #ff8f8f; }

.page-number {
    position: absolute;
    bottom: 56px;
    right: 140px;
    font-family: var(--font-mono);
    font-size: 16px;
    letter-spacing: 2px;
    color: var(--text-tertiary);
}

/* === Reveal animations (staggered on .slide.visible) === */
.reveal {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.6s var(--ease-out-expo), transform 0.6s var(--ease-out-expo);
}
.slide.visible .reveal { opacity: 1; transform: translateY(0); }

.slide-pad > .reveal:nth-child(1) { transition-delay: 0.05s; }
.slide-pad > .reveal:nth-child(2) { transition-delay: 0.15s; }
.slide-pad > .reveal:nth-child(3) { transition-delay: 0.25s; }
.slide-pad > .reveal:nth-child(4) { transition-delay: 0.35s; }
.slide-pad > .reveal:nth-child(5) { transition-delay: 0.45s; }

.stat-tiles .reveal:nth-child(1) { transition-delay: 0.2s; }
.stat-tiles .reveal:nth-child(2) { transition-delay: 0.28s; }
.stat-tiles .reveal:nth-child(3) { transition-delay: 0.36s; }
.stat-tiles .reveal:nth-child(4) { transition-delay: 0.44s; }

.risk-columns .reveal:nth-child(1) { transition-delay: 0.2s; }
.risk-columns .reveal:nth-child(2) { transition-delay: 0.3s; }
.risk-columns .reveal:nth-child(3) { transition-delay: 0.4s; }

.compare-table .reveal:nth-child(1) { transition-delay: 0.1s; }
.compare-table .reveal:nth-child(2) { transition-delay: 0.18s; }
.compare-table .reveal:nth-child(3) { transition-delay: 0.26s; }
.compare-table .reveal:nth-child(4) { transition-delay: 0.34s; }
.compare-table .reveal:nth-child(5) { transition-delay: 0.42s; }
.compare-table .reveal:nth-child(6) { transition-delay: 0.5s; }

/* === Deck chrome (outside the stage) === */
.deck-controls {
    display: flex;
    align-items: center;
    gap: 18px;
    font-family: var(--font-mono);
    color: var(--text-secondary, #cbd5e1);
    background: rgba(11, 15, 20, 0.7);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 10px 18px;
}
.deck-nav-btn {
    all: unset;
    cursor: pointer;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: #f3ede1;
    transition: background 0.2s;
}
.deck-nav-btn:hover { background: rgba(255, 255, 255, 0.15); }
.deck-counter { font-size: 14px; letter-spacing: 1px; min-width: 54px; text-align: center; }
`;
