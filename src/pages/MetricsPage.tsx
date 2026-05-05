import { useEffect, useState } from 'react';
import { Plus, Activity, Trash2, X, Save, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase, Metric, MetricType, Device } from '../lib/supabase';

type MetricRow = Metric & { devices?: Device; metric_types?: MetricType };

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [metricTypes, setMetricTypes] = useState<MetricType[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ device_id: '', metric_type_id: '', value: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterDevice, setFilterDevice] = useState('all');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    const [mRes, mtRes, dRes] = await Promise.all([
      supabase.from('metrics').select('*, devices(name, ip_address), metric_types(name, unit, warning_threshold, critical_threshold)')
        .order('recorded_at', { ascending: false }).limit(200),
      supabase.from('metric_types').select('*').order('name'),
      supabase.from('devices').select('id, name, ip_address').order('name'),
    ]);
    setMetrics((mRes.data || []) as MetricRow[]);
    setMetricTypes(mtRes.data || []);
    setDevices((dRes.data || []) as Device[]);
    setLoading(false);
  }

  async function handleSave() {
    if (!form.device_id || !form.metric_type_id || !form.value) {
      setError('Todos los campos son requeridos.');
      return;
    }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('metrics').insert({
      device_id: form.device_id,
      metric_type_id: form.metric_type_id,
      value: parseFloat(form.value),
    });
    if (error) { setError('Error al registrar la metrica.'); setSaving(false); return; }
    setSaving(false);
    setShowModal(false);
    setForm({ device_id: '', metric_type_id: '', value: '' });
    loadAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta metrica?')) return;
    await supabase.from('metrics').delete().eq('id', id);
    loadAll();
  }

  const filtered = metrics.filter(m => {
    const matchDev = filterDevice === 'all' || m.device_id === filterDevice;
    const matchType = filterType === 'all' || m.metric_type_id === filterType;
    return matchDev && matchType;
  });

  function getValueStatus(metric: MetricRow) {
    const mt = metric.metric_types;
    if (!mt) return 'normal';
    if (mt.critical_threshold !== null && metric.value >= mt.critical_threshold) return 'critical';
    if (mt.warning_threshold !== null && metric.value >= mt.warning_threshold) return 'warning';
    return 'normal';
  }

  function valueColor(status: string) {
    if (status === 'critical') return 'text-red-400';
    if (status === 'warning') return 'text-amber-400';
    return 'text-emerald-400';
  }

  // Summary per metric type
  const summary = metricTypes.map(mt => {
    const related = metrics.filter(m => m.metric_type_id === mt.id);
    if (related.length === 0) return null;
    const avg = related.reduce((a, b) => a + b.value, 0) / related.length;
    const max = Math.max(...related.map(m => m.value));
    const status = mt.critical_threshold && max >= mt.critical_threshold ? 'critical' :
                   mt.warning_threshold && max >= mt.warning_threshold ? 'warning' : 'normal';
    return { mt, avg, max, count: related.length, status };
  }).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Metricas</h1>
          <p className="text-sm text-slate-400 mt-0.5">{metrics.length} registros de metricas</p>
        </div>
        <button
          onClick={() => { setShowModal(true); setError(''); }}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Registrar Metrica
        </button>
      </div>

      {/* Summary cards */}
      {summary.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {summary.slice(0, 8).map(s => s && (
            <div key={s.mt.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500 truncate">{s.mt.name}</p>
              <div className="flex items-end gap-1 mt-1">
                <span className={`text-xl font-bold ${valueColor(s.status)}`}>{s.avg.toFixed(1)}</span>
                <span className="text-xs text-slate-500 mb-0.5">{s.mt.unit}</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">Max: {s.max.toFixed(1)} | {s.count} registros</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filterDevice} onChange={e => setFilterDevice(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-red-500">
          <option value="all">Todos los dispositivos</option>
          {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-red-500">
          <option value="all">Todos los tipos</option>
          {metricTypes.map(mt => <option key={mt.id} value={mt.id}>{mt.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Activity size={40} className="mb-3 opacity-30" />
          <p className="text-sm">No hay metricas registradas</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-500">
                <th className="text-left px-5 py-3 font-medium">Dispositivo</th>
                <th className="text-left px-5 py-3 font-medium">Tipo de Metrica</th>
                <th className="text-right px-5 py-3 font-medium">Valor</th>
                <th className="text-left px-5 py-3 font-medium">Estado</th>
                <th className="text-left px-5 py-3 font-medium">Registrado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filtered.map(metric => {
                const status = getValueStatus(metric);
                const mt = metric.metric_types;
                return (
                  <tr key={metric.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-5 py-3 text-slate-200 font-medium">
                      {(metric as any).devices?.name || '—'}
                      {(metric as any).devices?.ip_address && (
                        <span className="text-slate-500 text-xs ml-2">{(metric as any).devices.ip_address}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-400">{mt?.name || '—'}</td>
                    <td className={`px-5 py-3 text-right font-bold ${valueColor(status)}`}>
                      {metric.value}{mt?.unit ? ` ${mt.unit}` : ''}
                    </td>
                    <td className="px-5 py-3">
                      {status === 'critical' && <span className="text-xs px-2 py-0.5 rounded-full bg-red-400/10 text-red-400 font-medium">Critico</span>}
                      {status === 'warning' && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 font-medium">Advertencia</span>}
                      {status === 'normal' && <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 font-medium">Normal</span>}
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">
                      {new Date(metric.recorded_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleDelete(metric.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-900/50 text-slate-400 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-slate-100">Registrar Metrica</h2>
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
                <label className="text-xs text-slate-400 mb-1 block">Dispositivo *</label>
                <select value={form.device_id} onChange={e => setForm({ ...form, device_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                  <option value="">Seleccionar dispositivo...</option>
                  {devices.map(d => <option key={d.id} value={d.id}>{d.name}{d.ip_address ? ` (${d.ip_address})` : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Tipo de Metrica *</label>
                <select value={form.metric_type_id} onChange={e => setForm({ ...form, metric_type_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                  <option value="">Seleccionar tipo...</option>
                  {metricTypes.map(mt => <option key={mt.id} value={mt.id}>{mt.name} ({mt.unit})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Valor *</label>
                <input type="number" step="0.01" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                {form.metric_type_id && (() => {
                  const mt = metricTypes.find(m => m.id === form.metric_type_id);
                  if (!mt) return null;
                  return (
                    <p className="text-xs text-slate-500 mt-1">
                      Umbral advertencia: {mt.warning_threshold ?? '—'}{mt.unit} | Critico: {mt.critical_threshold ?? '—'}{mt.unit}
                    </p>
                  );
                })()}
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-800">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-red-900 text-white text-sm font-medium rounded-lg transition-colors">
                <Save size={14} />
                {saving ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
