import { useEffect, useState } from 'react';
import { Plus, Bell, Trash2, X, Save, AlertCircle, CheckCircle, Clock, Filter } from 'lucide-react';
import { supabase, Alert, AlertSeverity, Device, MetricType } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

type AlertRow = Alert & { devices?: Device; alert_severities?: AlertSeverity; metric_types?: MetricType };

export default function AlertsPage({ onCountChange }: { onCountChange?: (n: number) => void }) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [severities, setSeverities] = useState<AlertSeverity[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [metricTypes, setMetricTypes] = useState<MetricType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('active');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', device_id: '', severity_id: '', metric_type_id: '', value: '', threshold: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    const [aRes, sRes, dRes, mtRes] = await Promise.all([
      supabase.from('alerts').select('*, devices(name, ip_address), alert_severities(name, level, color), metric_types(name, unit)')
        .order('created_at', { ascending: false }),
      supabase.from('alert_severities').select('*').order('level'),
      supabase.from('devices').select('id, name, ip_address').order('name'),
      supabase.from('metric_types').select('*').order('name'),
    ]);
    const alertList = (aRes.data || []) as AlertRow[];
    setAlerts(alertList);
    setSeverities(sRes.data || []);
    setDevices((dRes.data || []) as Device[]);
    setMetricTypes(mtRes.data || []);
    const activeCount = alertList.filter(a => a.status === 'active').length;
    onCountChange?.(activeCount);
    setLoading(false);
  }

  async function handleSave() {
    if (!form.title.trim() || !form.severity_id) {
      setError('El titulo y la severidad son requeridos.');
      return;
    }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('alerts').insert({
      title: form.title,
      message: form.message,
      device_id: form.device_id || null,
      severity_id: form.severity_id || null,
      metric_type_id: form.metric_type_id || null,
      value: form.value ? parseFloat(form.value) : null,
      threshold: form.threshold ? parseFloat(form.threshold) : null,
      status: 'active',
    });
    if (error) { setError('Error al crear la alerta.'); setSaving(false); return; }
    setSaving(false);
    setShowModal(false);
    setForm({ title: '', message: '', device_id: '', severity_id: '', metric_type_id: '', value: '', threshold: '' });
    loadAll();
  }

  async function acknowledge(id: string) {
    await supabase.from('alerts').update({
      status: 'acknowledged',
      acknowledged_by: user?.id,
      acknowledged_at: new Date().toISOString(),
    }).eq('id', id);
    loadAll();
  }

  async function resolve(id: string) {
    await supabase.from('alerts').update({
      status: 'resolved',
      resolved_at: new Date().toISOString(),
    }).eq('id', id);
    loadAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta alerta?')) return;
    await supabase.from('alerts').delete().eq('id', id);
    loadAll();
  }

  const filtered = filterStatus === 'all' ? alerts : alerts.filter(a => a.status === filterStatus);

  const counts = {
    all: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  function sevBg(color: string) {
    return `${color}20`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Alertas</h1>
          <p className="text-sm text-slate-400 mt-0.5">{counts.active} alertas activas de {counts.all} totales</p>
        </div>
        <button
          onClick={() => { setShowModal(true); setError(''); }}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Nueva Alerta
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'active', 'acknowledged', 'resolved'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${filterStatus === s
              ? 'bg-red-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
          >
            {s === 'all' ? 'Todas' : s === 'active' ? 'Activas' : s === 'acknowledged' ? 'Revisadas' : 'Resueltas'}
            <span className="ml-1.5 text-xs opacity-70">({counts[s]})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <CheckCircle size={40} className="mb-3 text-emerald-500 opacity-50" />
          <p className="text-sm">No hay alertas en esta categoria</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(alert => {
            const sev = alert.alert_severities;
            const sevColor = sev?.color || '#6b7280';
            return (
              <div key={alert.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors group"
                style={{ borderLeftWidth: '3px', borderLeftColor: alert.status === 'active' ? sevColor : '#334155' }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: sevBg(sevColor) }}>
                    <Bell size={14} style={{ color: sevColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-100">{alert.title}</h3>
                      {sev && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ color: sevColor, backgroundColor: sevBg(sevColor) }}>
                          {sev.name}
                        </span>
                      )}
                      <StatusBadge status={alert.status} />
                    </div>
                    {alert.message && <p className="text-sm text-slate-400 mt-1">{alert.message}</p>}
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                      {(alert as any).devices && (
                        <span>Dispositivo: <span className="text-slate-400">{(alert as any).devices.name}</span></span>
                      )}
                      {(alert as any).metric_types && (
                        <span>Metrica: <span className="text-slate-400">{(alert as any).metric_types.name}</span></span>
                      )}
                      {alert.value !== null && (
                        <span>Valor: <span className="text-slate-400">{alert.value}</span></span>
                      )}
                      {alert.threshold !== null && (
                        <span>Umbral: <span className="text-slate-400">{alert.threshold}</span></span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(alert.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {alert.status === 'active' && (
                      <button onClick={() => acknowledge(alert.id)}
                        className="px-2.5 py-1.5 text-xs bg-amber-600/20 hover:bg-amber-600/40 text-amber-400 rounded-lg transition-colors font-medium">
                        Revisar
                      </button>
                    )}
                    {(alert.status === 'active' || alert.status === 'acknowledged') && (
                      <button onClick={() => resolve(alert.id)}
                        className="px-2.5 py-1.5 text-xs bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 rounded-lg transition-colors font-medium">
                        Resolver
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(alert.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-900/50 text-slate-400 hover:text-red-400 transition-all"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-slate-100">Nueva Alerta</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-sm text-red-400">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Titulo *</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="CPU al 95% en servidor principal"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Mensaje</label>
                <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  rows={2} placeholder="Descripcion detallada de la alerta..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Severidad *</label>
                  <select value={form.severity_id} onChange={e => setForm({ ...form, severity_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="">Seleccionar...</option>
                    {severities.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Dispositivo</label>
                  <select value={form.device_id} onChange={e => setForm({ ...form, device_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="">Ninguno</option>
                    {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Tipo Metrica</label>
                  <select value={form.metric_type_id} onChange={e => setForm({ ...form, metric_type_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="">Ninguna</option>
                    {metricTypes.map(mt => <option key={mt.id} value={mt.id}>{mt.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Valor detectado</label>
                  <input type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-800">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-red-900 text-white text-sm font-medium rounded-lg transition-colors">
                <Save size={14} />
                {saving ? 'Guardando...' : 'Crear Alerta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return <span className="text-xs px-2 py-0.5 rounded-full bg-red-400/10 text-red-400 font-medium">Activa</span>;
  if (status === 'acknowledged') return <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 font-medium">Revisada</span>;
  return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 font-medium">Resuelta</span>;
}
