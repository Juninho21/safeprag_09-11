import React, { useEffect, useState } from 'react';
import { listUsers, createUser, updateUserRole, deleteUser, AdminUser } from '../../services/adminApi';
import { auth } from '../../config/firebase';
import { Modal } from '../Modal';
import { X } from 'lucide-react';
import { Button } from '../ui/button';
import { RequireRole } from '../Auth/RequireRole';
import { useToast, ToastBar } from '../../contexts/ToastContext';

const ROLES: AdminUser['role'][] = ['admin', 'controlador', 'cliente'];

export default function AdminUsers() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('cliente');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteUid, setPendingDeleteUid] = useState<string | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<AdminUser | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (e: any) {
      setError(e?.message || 'Erro ao listar usuários');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!email || !password) {
        setError('Informe email e senha temporária');
        setLoading(false);
        return;
      }
      await createUser({ email, password, displayName, role });
      setEmail('');
      setPassword('');
      setDisplayName('');
      setRole('cliente');
      await refresh();
      notify('Usuário criado com sucesso', 'success');
    } catch (e: any) {
      setError(e?.message || 'Erro ao criar usuário');
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(uid: string, newRole: AdminUser['role']) {
    setLoading(true);
    setError(null);
    try {
      await updateUserRole(uid, newRole);
      await refresh();
      notify('Função atualizada com sucesso', 'success');
    } catch (e: any) {
      setError(e?.message || 'Erro ao atualizar papel');
    } finally {
      setLoading(false);
    }
  }

  function openDeleteConfirm(user: AdminUser) {
    if (!user?.uid) return;
    const currentUid = auth?.currentUser?.uid;
    if (currentUid === user.uid) {
      setError('Você não pode excluir o seu próprio usuário.');
      return;
    }
    setPendingDeleteUid(user.uid);
    setPendingDeleteUser(user);
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!pendingDeleteUid) return;
    setLoading(true);
    setError(null);
    try {
      await deleteUser(pendingDeleteUid);
      setConfirmOpen(false);
      setPendingDeleteUid(null);
      setPendingDeleteUser(null);
      await refresh();
    } catch (e: any) {
      setError(e?.message || 'Erro ao excluir usuário');
    } finally {
      setLoading(false);
    }
  }

  return (
    <RequireRole allow={["admin"]}>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-4">
          <h2 className="text-lg font-semibold mb-4">Cadastrar novo usuário</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input className="border rounded px-3 py-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="border rounded px-3 py-2" type="text" placeholder="Nome (opcional)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <input className="border rounded px-3 py-2" type="password" placeholder="Senha temporária" value={password} onChange={(e) => setPassword(e.target.value)} />
            <select className="border rounded px-3 py-2" value={role || 'cliente'} onChange={(e) => setRole(e.target.value as AdminUser['role'])}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <Button type="submit" className="w-full sm:w-auto">Criar</Button>
            </div>
          </form>
          <p className="text-xs text-gray-500 mt-2">A senha é temporária; recomende ao usuário alterá-la após o primeiro acesso.</p>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Usuários</h2>
            <ToastBar />
          </div>
          {loading && <div className="text-gray-600">Carregando...</div>}
          {error && <div className="text-red-600">{error}</div>}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Nome</th>
                  <th className="py-2 pr-4">Função</th>
                  <th className="py-2 pr-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.uid} className="border-b">
                    <td className="py-2 pr-4">{u.email || '-'}</td>
                    <td className="py-2 pr-4">{u.displayName || '-'}</td>
                    <td className="py-2 pr-4">
                      <select className="border rounded px-2 py-1" value={u.role || 'cliente'} onChange={(e) => handleRoleChange(u.uid, e.target.value as AdminUser['role'])}>
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-3">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openDeleteConfirm(u)}
                          disabled={auth?.currentUser?.uid === u.uid}
                          title={auth?.currentUser?.uid === u.uid ? 'Você não pode excluir seu próprio usuário' : 'Excluir usuário'}
                        >
                          Excluir
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal de confirmação de exclusão */}
        <Modal isOpen={confirmOpen} onRequestClose={() => { setConfirmOpen(false); setPendingDeleteUid(null); setPendingDeleteUser(null); }}>
          <div className="p-4 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-semibold text-gray-900">Excluir Usuário</h2>
              <button 
                onClick={() => { setConfirmOpen(false); setPendingDeleteUid(null); setPendingDeleteUser(null); }} 
                className="text-gray-400 hover:text-gray-600"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <p className="text-sm text-gray-700">
                Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.
              </p>
              {pendingDeleteUser && (
                <p className="text-sm text-gray-800 mt-2">
                  {pendingDeleteUser.email || pendingDeleteUser.displayName || pendingDeleteUser.uid}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline"
                onClick={() => { setConfirmOpen(false); setPendingDeleteUid(null); setPendingDeleteUser(null); }}
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive"
                onClick={confirmDelete}
              >
                Excluir
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </RequireRole>
  );
}