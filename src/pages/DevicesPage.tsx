import { useEffect, useState } from 'react';
import { Plus, Search, Server, Pencil, Trash2, X, Save, AlertCircle, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { supabase, Device, DeviceType, Location } from '../lib/supabase';

type DeviceRow = Device & { device_types?: DeviceType; locations?: Location };
type FormState = Omit<Device, 'id' | 'created_at' | 'updated_at' | 'last_seen'>;

const EMPTY_FORM: FormState = {
  name: '', hostname: '', ip_address: '', mac_address: '',
  device_type_id: null, location_id: null, status: 'unknown',
  manufacturer: '', model: '', serial_number: '', os: '', os_version: '',
  description: '', is_critical: false,
};

export default function DevicesPage() {
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    const [devRes, typeRes, locRes] = await Promise.all([
      supabase.from('devices').select('*, device_types(name, icon), locations(name)').order('created_at', { ascending: false }),
      supabase.from('device_types').select('*').order('name'),
      supabase.from('locations').select('*').order('name'),
    ]);
    setDevices((devRes.data || []) as DeviceRow[]);
    setDeviceTypes(typeRes.data || []);
    setLocations(locRes.data || []);
    setLoading(false);
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditing(null);
    setError('');
    setShowModal(true);
  }

  function openEdit(device: DeviceRow) {
    setForm({
      name: device.name, hostname: device.hostname, ip_address: device.ip_address,
      mac_address: device.mac_address, device_type_id: device.device_type_id,
      location_id: device.location_id, status: device.status,
      manufacturer: device.manufacturer, model: device.model,
      serial_number: device.serial_number, os: device.os, os_version: device.os_version,
      description: device.description, is_critical: device.is_critical,
    });
    setEditing(device.id);
    setError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('El nombre del dispositivo es requerido.'); return; }
    setSaving(true);
    setError('');
    if (editing) {
      const { error } = await supabase.from('devices').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing);
      if (error) { setError('Error al actualizar el dispositivo.'); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('devices').insert(form);
      if (error) { setError('Error al crear el dispositivo.'); setSaving(false); return; }
    }
    setSaving(false);
    setShowModal(false);
    loadAll();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este dispositivo? Se eliminaran todas sus metricas y alertas asociadas.')) return;
    await supabase.from('devices').delete().eq('id', id);
    loadAll();
  }

  const filtered = devices.filter(d => {
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ip_address.includes(search) || d.hostname.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || d.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusInfo = (status: string) => {
    switch (status) {
      case 'online': return { color: 'text-emerald-400', bg: 'bg-emerald-400/10', dot: 'bg-emerald-500', label: 'En linea' };
      case 'offline': return { color: 'text-slate-400', bg: 'bg-slate-400/10', dot: 'bg-slate-500', label: 'Sin conexion' };
      case 'warning': return { color: 'text-amber-400', bg: 'bg-amber-400/10', dot: 'bg-amber-500', label: 'Advertencia' };
      case 'critical': return { color: 'text-red-400', bg: 'bg-red-400/10', dot: 'bg-red-500', label: 'Critico' };
      default: return { color: 'text-slate-500', bg: 'bg-slate-500/10', dot: 'bg-slate-600', label: 'Desconocido' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Dispositivos</h1>
          <p className="text-sm text-slate-400 mt-0.5">{devices.length} dispositivos registrados</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Nuevo Dispositivo
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, IP u hostname..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-red-500"
        >
          <option value="all">Todos los estados</option>
          <option value="online">En linea</option>
          <option value="offline">Sin conexion</option>
          <option value="warning">Advertencia</option>
          <option value="critical">Critico</option>
          <option value="unknown">Desconocido</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Server size={40} className="mb-3 opacity-30" />
          <p className="text-sm">No se encontraron dispositivos</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(device => {
            const si = statusInfo(device.status);
            return (
              <div key={device.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${si.dot} ${device.status === 'online' ? 'animate-pulse' : ''}`} />
                    <h3 className="font-semibold text-slate-100 truncate">{device.name}</h3>
                    {device.is_critical && (
                      <AlertTriangle size={12} className="text-amber-400 flex-shrink-0" title="Dispositivo critico" />
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(device)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => handleDelete(device.id)} className="p-1.5 rounded hover:bg-red-900/50 text-slate-400 hover:text-red-400 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-slate-500">
                  {device.ip_address && <p><span className="text-slate-400">IP:</span> {device.ip_address}</p>}
                  {device.hostname && <p><span className="text-slate-400">Host:</span> {device.hostname}</p>}
                  <p><span className="text-slate-400">Tipo:</span> {(device as any).device_types?.name || '—'}</p>
                  <p><span className="text-slate-400">Ubicacion:</span> {(device as any).locations?.name || '—'}</p>
                  {device.os && <p><span className="text-slate-400">OS:</span> {device.os} {device.os_version}</p>}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-800">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${si.color} ${si.bg}`}>
                    {si.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-slate-100">{editing ? 'Editar Dispositivo' : 'Nuevo Dispositivo'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200"><X size={18} /></button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-sm text-red-400">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-slate-400 mb-1 block">Nombre *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Hostname</label>
                  <input value={form.hostname} onChange={e => setForm({ ...form, hostname: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Direccion IP</label>
                  <input value={form.ip_address} onChange={e => setForm({ ...form, ip_address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">MAC Address</label>
                  <input value={form.mac_address} onChange={e => setForm({ ...form, mac_address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Estado</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Device['status'] })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="unknown">Desconocido</option>
                    <option value="online">En linea</option>
                    <option value="offline">Sin conexion</option>
                    <option value="warning">Advertencia</option>
                    <option value="critical">Critico</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Tipo de Dispositivo</label>
                  <select value={form.device_type_id || ''} onChange={e => setForm({ ...form, device_type_id: e.target.value || null })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="">Seleccionar...</option>
                    {deviceTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Ubicacion</label>
                  <select value={form.location_id || ''} onChange={e => setForm({ ...form, location_id: e.target.value || null })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                    <option value="">Seleccionar...</option>
                    {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Fabricante</label>
                  <input value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Modelo</label>
                  <input value={form.model} onChange={e => setForm({ ...form, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Sistema Operativo</label>
                  <input value={form.os} onChange={e => setForm({ ...form, os: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Version OS</label>
                  <input value={form.os_version} onChange={e => setForm({ ...form, os_version: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-400 mb-1 block">Descripcion</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500 resize-none" />
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="is_critical" checked={form.is_critical}
                    onChange={e => setForm({ ...form, is_critical: e.target.checked })}
                    className="w-4 h-4 accent-red-600 rounded" />
                  <label htmlFor="is_critical" className="text-sm text-slate-300">Dispositivo critico (requiere monitoreo prioritario)</label>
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
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
