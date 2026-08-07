import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 transition-colors ${
    isActive ? 'bg-accent-soft text-accent-strong' : 'text-muted hover:bg-surface-hover hover:text-fg'
  }`;

export function Layout() {
  const [theme, toggleTheme] = useTheme();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 font-display font-semibold text-fg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="4" rx="1" />
                <rect x="3" y="10" width="11" height="4" rx="1" />
                <rect x="3" y="16" width="14" height="4" rx="1" />
              </svg>
            </span>
            PMO Tool
          </NavLink>
          <div className="flex items-center gap-2">
            <nav className="flex items-center gap-1 text-sm font-medium">
              <NavLink to="/" end className={navLinkClass}>
                Projets
              </NavLink>
              <NavLink to="/gantt" className={navLinkClass}>
                Gantt global
              </NavLink>
              <NavLink to="/presentation" className={navLinkClass}>
                Présentation
              </NavLink>
            </nav>
            <button
              type="button"
              onClick={toggleTheme}
              className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-fg"
              aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
              title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4" />
                  <path
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 bg-canvas">
        <Outlet />
      </main>
    </div>
  );
}
