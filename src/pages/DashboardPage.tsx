import { useEffect, useState } from 'react';
import { Server, MapPin, Activity, Bell, AlertTriangle, CheckCircle, Clock, Wifi, WifiOff, TrendingUp } from 'lucide-react';
import { supabase, Device, Alert, Metric } from '../lib/supabase';

type Stats = {
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  criticalDevices: number;
  warningDevices: number;
  activeAlerts: number;
  criticalAlerts: number;
  totalLocations: number;
  recentMetrics: number;
};

type RecentAlert = Alert & { devices?: Device };

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalDevices: 0, onlineDevices: 0, offlineDevices: 0, criticalDevices: 0,
    warningDevices: 0, activeAlerts: 0, criticalAlerts: 0, totalLocations: 0, recentMetrics: 0
  });
  const [recentAlerts, setRecentAlerts] = useState<RecentAlert[]>([]);
  const [criticalDevices, setCriticalDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    const [devRes, alertRes, locRes, metricRes] = await Promise.all([
      supabase.from('devices').select('status, is_critical'),
      supabase.from('alerts').select('*, devices(name, ip_address), alert_severities(name, color, level)').order('created_at', { ascending: false }).limit(5),
      supabase.from('locations').select('id', { count: 'exact', head: true }),
      supabase.from('metrics').select('id', { count: 'exact', head: true }),
    ]);

    const devices = devRes.data || [];
    const s: Stats = {
      totalDevices: devices.length,
      onlineDevices: devices.filter(d => d.status === 'online').length,
      offlineDevices: devices.filter(d => d.status === 'offline').length,
      criticalDevices: devices.filter(d => d.status === 'critical').length,
      warningDevices: devices.filter(d => d.status === 'warning').length,
      activeAlerts: (alertRes.data || []).filter(a => a.status === 'active').length,
      criticalAlerts: 0,
      totalLocations: locRes.count || 0,
      recentMetrics: metricRes.count || 0,
    };

    const alerts = (alertRes.data || []) as RecentAlert[];
    s.criticalAlerts = alerts.filter(a => (a.alert_severities as any)?.level >= 3 && a.status === 'active').length;

    setStats(s);
    setRecentAlerts(alerts);

    const { data: critDev } = await supabase
      .from('devices')
      .select('*, device_types(name), locations(name)')
      .in('status', ['critical', 'offline'])
      .limit(4);
    setCriticalDevices((critDev || []) as Device[]);
    setLoading(false);
  }

  const statusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-emerald-400 bg-emerald-400/10';
      case 'offline': return 'text-slate-400 bg-slate-400/10';
      case 'warning': return 'text-amber-400 bg-amber-400/10';
      case 'critical': return 'text-red-400 bg-red-400/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  const statusDot = (status: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-500';
      case 'offline': return 'bg-slate-500';
      case 'warning': return 'bg-amber-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-slate-600';
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const uptime = stats.totalDevices > 0 ? Math.round((stats.onlineDevices / stats.totalDevices) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Panel de Control</h1>
        <p className="text-sm text-slate-400 mt-0.5">Vision general del estado de la infraestructura TI</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Server} label="Total Dispositivos" value={stats.totalDevices} sub="registrados" color="blue" />
        <StatCard icon={Wifi} label="En Linea" value={stats.onlineDevices} sub={`${uptime}% disponibilidad`} color="emerald" />
        <StatCard icon={WifiOff} label="Fuera de Linea" value={stats.offlineDevices} sub="sin respuesta" color="slate" />
        <StatCard icon={AlertTriangle} label="Alertas Activas" value={stats.activeAlerts} sub={`${stats.criticalAlerts} criticas`} color="red" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Dispositivos Criticos" value={stats.criticalDevices} color="red" />
        <MiniStat label="En Advertencia" value={stats.warningDevices} color="amber" />
        <MiniStat label="Ubicaciones" value={stats.totalLocations} color="blue" />
        <MiniStat label="Metricas Registradas" value={stats.recentMetrics} color="emerald" />
      </div>

      {/* Uptime bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-400" />
            <span className="text-sm font-medium text-slate-200">Disponibilidad General</span>
          </div>
          <span className="text-lg font-bold text-emerald-400">{uptime}%</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${uptime >= 90 ? 'bg-emerald-500' : uptime >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
            style={{ width: `${uptime}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-1.5">
          <span>0%</span>
          <span>100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
            <Bell size={15} className="text-red-400" />
            <h2 className="text-sm font-semibold text-slate-200">Alertas Recientes</h2>
          </div>
          {recentAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-500">
              <CheckCircle size={28} className="mb-2 text-emerald-500" />
              <p className="text-sm">Sin alertas recientes</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentAlerts.map(alert => {
                const sev = (alert as any).alert_severities;
                const sevColor = sev?.color || '#6b7280';
                return (
                  <div key={alert.id} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-800/50 transition-colors">
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: sevColor }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-200 font-medium truncate">{alert.title}</p>
                      <p className="text-xs text-slate-500 truncate">{(alert as any).devices?.name || 'Sistema'}</p>
                    </div>
                    <AlertBadge status={alert.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Critical Devices */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
            <AlertTriangle size={15} className="text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-200">Dispositivos con Problemas</h2>
          </div>
          {criticalDevices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-500">
              <CheckCircle size={28} className="mb-2 text-emerald-500" />
              <p className="text-sm">Todos los dispositivos operan normalmente</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {criticalDevices.map(device => (
                <div key={device.id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-800/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot(device.status)}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{device.name}</p>
                    <p className="text-xs text-slate-500">{device.ip_address || 'Sin IP'} — {(device as any).locations?.name || 'Sin ubicacion'}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(device.status)}`}>
                    {device.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: typeof Server; label: string; value: number; sub: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    emerald: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    red: 'text-red-400 bg-red-400/10 border-red-400/20',
    slate: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    amber: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  };
  const iconColors: Record<string, string> = {
    blue: 'text-blue-400', emerald: 'text-emerald-400', red: 'text-red-400', slate: 'text-slate-400', amber: 'text-amber-400'
  };
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          <p className="text-xs text-slate-500 mt-1">{sub}</p>
        </div>
        <div className={`p-2.5 rounded-lg ${colors[color]}`}>
          <Icon size={18} className={iconColors[color]} />
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'text-blue-400', emerald: 'text-emerald-400', red: 'text-red-400', amber: 'text-amber-400', slate: 'text-slate-400'
  };
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex items-center justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-lg font-bold ${colors[color] || 'text-white'}`}>{value}</span>
    </div>
  );
}

function AlertBadge({ status }: { status: string }) {
  if (status === 'active') return <span className="text-xs px-2 py-0.5 rounded-full bg-red-400/10 text-red-400 font-medium flex-shrink-0">Activa</span>;
  if (status === 'acknowledged') return <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 font-medium flex-shrink-0">Revisada</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 font-medium flex-shrink-0">Resuelta</span>;
}
