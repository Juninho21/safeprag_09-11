import type { Role } from './role';

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role?: Role;
  signature_type: string;
  tecnico_name?: string;
  tecnico_crea?: string;
  tecnico_phone?: string;
  tecnico_email?: string;
  signature?: string;
  tecnico_signature?: string;
  created_at?: string;
  updated_at?: string;
}