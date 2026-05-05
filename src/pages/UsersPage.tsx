import { useEffect, useState } from 'react';
import { Users, Pencil, X, Save, AlertCircle, Shield, UserCheck, Eye } from 'lucide-react';
import { supabase, UserProfile, Role } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

type UserRow = UserProfile & { roles?: Role };

export default function UsersPage() {
  const { profile: myProfile } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [form, setForm] = useState({ full_name: '', phone: '', department: '', role_id: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    const [uRes, rRes] = await Promise.all([
      supabase.from('users').select('*, roles(*)').order('created_at', { ascending: false }),
      supabase.from('roles').select('*').order('name'),
    ]);
    setUsers((uRes.data || []) as UserRow[]);
    setRoles(rRes.data || []);
    setLoading(false);
  }

  function openEdit(user: UserRow) {
    setEditing(user);
    setForm({
      full_name: user.full_name,
      phone: user.phone,
      department: user.department,
      role_id: user.role_id || '',
      is_active: user.is_active,
    });
    setError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.full_name.trim()) { setError('El nombre es requerido.'); return; }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('users').update({
      full_name: form.full_name,
      phone: form.phone,
      department: form.department,
      role_id: form.role_id || null,
      is_active: form.is_active,
      updated_at: new Date().toISOString(),
    }).eq('id', editing!.id);
    if (error) { setError('Error al actualizar el usuario.'); setSaving(false); return; }
    setSaving(false);
    setShowModal(false);
    loadAll();
  }

  function roleIcon(roleName: string | undefined) {
    if (roleName === 'admin') return <Shield size={13} className="text-red-400" />;
    if (roleName === 'technician') return <UserCheck size={13} className="text-blue-400" />;
    return <Eye size={13} className="text-slate-400" />;
  }

  function roleBadgeStyle(roleName: string | undefined) {
    if (roleName === 'admin') return 'text-red-400 bg-red-400/10';
    if (roleName === 'technician') return 'text-blue-400 bg-blue-400/10';
    return 'text-slate-400 bg-slate-400/10';
  }

  const isAdmin = myProfile?.roles?.name === 'admin';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Usuarios</h1>
        <p className="text-sm text-slate-400 mt-0.5">{users.length} usuarios registrados en el sistema</p>
      </div>

      {/* Role legend */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Shield size={13} className="text-red-400" />
          <span>Administrador — acceso completo</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <UserCheck size={13} className="text-blue-400" />
          <span>Tecnico — gestion operacional</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Eye size={13} className="text-slate-400" />
          <span>Visualizador — solo lectura</span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Users size={40} className="mb-3 opacity-30" />
          <p className="text-sm">No hay usuarios registrados</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-500">
                <th className="text-left px-5 py-3 font-medium">Usuario</th>
                <th className="text-left px-5 py-3 font-medium">Rol</th>
                <th className="text-left px-5 py-3 font-medium">Departamento</th>
                <th className="text-left px-5 py-3 font-medium">Estado</th>
                <th className="text-left px-5 py-3 font-medium">Registro</th>
                {isAdmin && <th className="px-5 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-700/50 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-red-200">
                          {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-200">
                          {user.full_name || 'Sin nombre'}
                          {user.id === myProfile?.id && (
                            <span className="ml-1.5 text-xs text-slate-500">(Yo)</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`flex items-center gap-1.5 w-fit text-xs px-2 py-0.5 rounded-full font-medium ${roleBadgeStyle(user.roles?.name)}`}>
                      {roleIcon(user.roles?.name)}
                      {user.roles?.name || 'sin rol'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-xs">{user.department || '—'}</td>
                  <td className="px-5 py-3">
                    {user.is_active
                      ? <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 font-medium">Activo</span>
                      : <span className="text-xs px-2 py-0.5 rounded-full bg-slate-400/10 text-slate-400 font-medium">Inactivo</span>
                    }
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">
                    {new Date(user.created_at).toLocaleDateString('es-CO')}
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3">
                      <button
                        onClick={() => openEdit(user)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
                      >
                        <Pencil size={13} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {showModal && editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-slate-100">Editar Usuario</h2>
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
                <label className="text-xs text-slate-400 mb-1 block">Nombre completo *</label>
                <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Telefono</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Departamento</label>
                  <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Rol</label>
                <select value={form.role_id} onChange={e => setForm({ ...form, role_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-red-500">
                  <option value="">Sin rol</option>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name} — {r.description}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_active_edit" checked={form.is_active}
                  onChange={e => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-red-600" />
                <label htmlFor="is_active_edit" className="text-sm text-slate-300">Usuario activo</label>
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
