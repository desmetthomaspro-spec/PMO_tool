import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ProjectPage } from './pages/ProjectPage';
import { GlobalGanttPage } from './pages/GlobalGanttPage';
import { PresentationPage } from './pages/PresentationPage';
import { WorkloadPage } from './pages/WorkloadPage';
import { ReportsPage } from './pages/ReportsPage';
import { TrashHistoryPage } from './pages/TrashHistoryPage';

function App() {
  return (
    <AppProvider>
      {/* HashRouter: GitHub Pages has no server-side rewrite, so a
          BrowserRouter deep link (e.g. /projects/xyz) would 404 on refresh. */}
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects/:projectId" element={<ProjectPage />} />
            <Route path="/gantt" element={<GlobalGanttPage />} />
            <Route path="/charge" element={<WorkloadPage />} />
            <Route path="/rapports" element={<ReportsPage />} />
            <Route path="/presentation" element={<PresentationPage />} />
            <Route path="/corbeille" element={<TrashHistoryPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}

export default App;
