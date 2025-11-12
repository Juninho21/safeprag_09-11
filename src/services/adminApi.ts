import { auth } from '../config/firebase';

const API_BASE = import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:4000';

async function getToken(): Promise<string> {
  const user = auth?.currentUser;
  if (!user) throw new Error('Usuário não autenticado');
  return await user.getIdToken();
}

export interface AdminUser {
  uid: string;
  email?: string;
  displayName?: string;
  disabled?: boolean;
  role?: 'admin' | 'controlador' | 'cliente';
}

export async function listUsers(limit = 100): Promise<AdminUser[]> {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/admin/users?limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Falha ao listar usuários: ${res.status}`);
  const data = await res.json();
  return (data.users || []).map((u: any) => ({
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    disabled: u.disabled,
    role: u.customClaims?.role,
  }));
}

export async function createUser(payload: { email: string; password: string; displayName?: string; role?: AdminUser['role']; }): Promise<AdminUser> {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Falha ao criar usuário: ${res.status}`);
  const data = await res.json();
  return { uid: data.uid, email: data.email, displayName: data.displayName, role: data.role };
}

export async function updateUserRole(uid: string, role: AdminUser['role']): Promise<void> {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/admin/users/${uid}/role`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw new Error(`Falha ao atualizar papel: ${res.status}`);
}

export async function deleteUser(uid: string): Promise<void> {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/admin/users/${uid}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Falha ao excluir usuário: ${res.status}`);
}