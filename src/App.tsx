import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DevicesPage from './pages/DevicesPage';
import LocationsPage from './pages/LocationsPage';
import MetricsPage from './pages/MetricsPage';
import AlertsPage from './pages/AlertsPage';
import UsersPage from './pages/UsersPage';

type Page = 'dashboard' | 'devices' | 'locations' | 'metrics' | 'alerts' | 'users';

function AppInner() {
  const { session, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [alertCount, setAlertCount] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Cargando sistema...</p>
        </div>
      </div>
    );
  }

  if (!session) return <LoginPage />;

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage} alertCount={alertCount}>
      {currentPage === 'dashboard' && <DashboardPage />}
      {currentPage === 'devices' && <DevicesPage />}
      {currentPage === 'locations' && <LocationsPage />}
      {currentPage === 'metrics' && <MetricsPage />}
      {currentPage === 'alerts' && <AlertsPage onCountChange={setAlertCount} />}
      {currentPage === 'users' && <UsersPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
