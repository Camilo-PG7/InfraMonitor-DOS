import { useState } from 'react';
import {
  LayoutDashboard, Server, MapPin, Activity, Bell, Users,
  LogOut, Menu, X, ChevronRight, Shield, Database, Wifi,
  AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type Page = 'dashboard' | 'devices' | 'locations' | 'metrics' | 'alerts' | 'users';

type Props = {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
  alertCount?: number;
};

import { ReactNode } from 'react';

const navItems: { id: Page; label: string; icon: typeof Server }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'devices', label: 'Dispositivos', icon: Server },
  { id: 'locations', label: 'Ubicaciones', icon: MapPin },
  { id: 'metrics', label: 'Metricas', icon: Activity },
  { id: 'alerts', label: 'Alertas', icon: Bell },
  { id: 'users', label: 'Usuarios', icon: Users },
];

export default function Layout({ currentPage, onNavigate, children, alertCount = 0 }: Props) {
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-16'} flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800 min-h-[72px]">
          <div className="flex-shrink-0 w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <Shield size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white leading-tight">HUSRT Monitor</p>
              <p className="text-xs text-slate-400 leading-tight">Infraestructura TI</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors relative group
                  ${active
                    ? 'bg-red-600/20 text-red-400 border-r-2 border-red-500'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
              >
                <Icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span>{label}</span>}
                {id === 'alerts' && alertCount > 0 && (
                  <span className={`${sidebarOpen ? 'ml-auto' : 'absolute top-2 right-2'} bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold`}>
                    {alertCount > 99 ? '99+' : alertCount}
                  </span>
                )}
                {!sidebarOpen && (
                  <div className="absolute left-16 bg-slate-800 text-slate-100 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 border border-slate-700">
                    {label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Toggle */}
        <div className="border-t border-slate-800 p-4 space-y-3">
          {sidebarOpen && profile && (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-red-700 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">
                  {profile.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="overflow-hidden min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">{profile.full_name || 'Usuario'}</p>
                <p className="text-xs text-slate-500 truncate">{profile.roles?.name || 'viewer'}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={signOut}
              className="flex items-center gap-2 text-slate-400 hover:text-red-400 text-xs transition-colors"
              title="Cerrar sesion"
            >
              <LogOut size={15} />
              {sidebarOpen && <span>Salir</span>}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="ml-auto text-slate-500 hover:text-slate-300 transition-colors"
            >
              {sidebarOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-[72px] border-b border-slate-800 bg-slate-900 flex items-center px-6 gap-4 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ChevronRight size={14} />
            <span className="text-slate-200 font-medium capitalize">
              {navItems.find(n => n.id === currentPage)?.label}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sistema operativo
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock size={12} />
              <span>{new Date().toLocaleDateString('es-CO', { weekday: 'short', day: '2-digit', month: 'short' })}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950">
          {children}
        </div>
      </main>
    </div>
  );
}

export { AlertTriangle, CheckCircle, Database, Wifi };
