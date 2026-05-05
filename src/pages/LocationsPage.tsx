import { useEffect, useState } from 'react';
import { Plus, MapPin, Pencil, Trash2, X, Save, AlertCircle, Building } from 'lucide-react';
import { supabase, Location } from '../lib/supabase';

type FormState = Omit<Location, 'id' | 'created_at'>;
const EMPTY_FORM: FormState = { name: '', building: '', floor: '', room: '', description: '' };

export default function LocationsPage() {
  const [locations, setLocations] = useState<(Location & { device_count?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadLocations(); }, []);

  async function loadLocations() {
    setLoading(true);
    const { data } = await supabase
      .from('locations')
      .select('*, devices(id)')
      .order('name');

    const mapped = (data || []).map((l: any) => ({
      ...l,
      device_count: l.devices?.length || 0,
    }));
    setLocations(mapped);
    setLoading(false);
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditing(null);
    setError('');
    setShowModal(true);
  }

  function openEdit(loc: Location) {
    setForm({ name: loc.name, building: loc.building, floor: loc.floor, room: loc.room, description: loc.description });
    setEditing(loc.id);
    setError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('El nombre de la ubicacion es requerido.'); return; }
    setSaving(true);
    setError('');
    if (editing) {
      const { error } = await supabase.from('locations').update(form).eq('id', editing);
      if (error) { setError('Error al actualizar la ubicacion.'); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('locations').insert(form);
      if (error) { setError('Error al crear la ubicacion.'); setSaving(false); return; }
    }
    setSaving(false);
    setShowModal(false);
    loadLocations();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta ubicacion? Los dispositivos en esta ubicacion quedaran sin ubicacion asignada.')) return;
    await supabase.from('locations').delete().eq('id', id);
    loadLocations();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Ubicaciones</h1>
          <p className="text-sm text-slate-400 mt-0.5">{locations.length} ubicaciones registradas en el hospital</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Nueva Ubicacion
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : locations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <MapPin size={40} className="mb-3 opacity-30" />
          <p className="text-sm">No hay ubicaciones registradas</p>
          <p className="text-xs mt-1">Cree ubicaciones para organizar los dispositivos del hospital</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {locations.map(loc => (
            <div key={loc.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin size={14} className="text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-slate-100 truncate">{loc.name}</h3>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(loc)} className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => handleDelete(loc.id)} className="p-1.5 rounded hover:bg-red-900/50 text-slate-400 hover:text-red-400 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-500">
                {loc.building && (
                  <div className="flex items-center gap-1.5">
                    <Building size={11} />
                    <span>Edificio: <span className="text-slate-400">{loc.building}</span></span>
                  </div>
                )}
                {loc.floor && <p>Piso: <span className="text-slate-400">{loc.floor}</span></p>}
                {loc.room && <p>Sala/Cuarto: <span className="text-slate-400">{loc.room}</span></p>}
                {loc.description && <p className="text-slate-500 truncate">{loc.description}</p>}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  <span className="text-slate-300 font-medium">{loc.device_count}</span> dispositivo{loc.device_count !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-slate-100">{editing ? 'Editar Ubicacion' : 'Nueva Ubicacion'}</h2>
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
                <label className="text-xs text-slate-400 mb-1 block">Nombre *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="UCI - Unidad de Cuidados Intensivos"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Edificio</label>
                  <input value={form.building} onChange={e => setForm({ ...form, building: e.target.value })}
                    placeholder="Edificio Principal"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Piso</label>
                  <input value={form.floor} onChange={e => setForm({ ...form, floor: e.target.value })}
                    placeholder="Piso 3"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Sala / Cuarto</label>
                <input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })}
                  placeholder="Sala 301"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Descripcion</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2} placeholder="Descripcion adicional de la ubicacion..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500 resize-none" />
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
