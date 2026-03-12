/**
 * Service pour la gestion des utilisateurs administrateurs
 * Utilise l'API backend: /api/admin/users
 */

import { apiGet, apiPost, apiPatch, apiDelete } from './api';

type AdminRole = 'SUPER_ADMIN' | 'OWNER';
type AdminStatus = 'active' | 'unpaid' | 'pending';

interface RawAdminUser {
  _id?: unknown;
  id?: unknown;
  name?: unknown;
  fullName?: unknown;
  username?: unknown;
  pseudo?: unknown;
  prenom?: unknown;
  firstName?: unknown;
  firstname?: unknown;
  nom?: unknown;
  lastName?: unknown;
  lastname?: unknown;
  email?: unknown;
  mail?: unknown;
  emailAddress?: unknown;
  role?: unknown;
  roles?: unknown;
  type?: unknown;
  profile?: unknown;
  profil?: unknown;
  status?: unknown;
  statut?: unknown;
  lastLogin?: unknown;
  last_login?: unknown;
  derniere_connexion?: unknown;
  derniereConnexion?: unknown;
  lastConnexion?: unknown;
  last_connection?: unknown;
  createdAt?: unknown;
  created_at?: unknown;
  date_creation?: unknown;
  dateCreation?: unknown;
  created?: unknown;
  createdOn?: unknown;
}

interface WrappedListResponse<T> {
  data?: T[];
  users?: T[];
}

interface WrappedSingleResponse<T> {
  data?: T;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: AdminStatus;
  lastLogin: string;
  createdAt: string;
}

export interface CreateAdminUserPayload {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: AdminRole;
}

export interface UpdateAdminUserPayload {
  prenom?: string;
  nom?: string;
  email?: string;
  role?: AdminRole;
  status?: AdminStatus;
  subscriptionStatus?: 'active' | 'unpaid';
}

export interface AdminUsersStats {
  totalUsers: number;
  ownerCount: number;
  adminCount: number;
}

function normalizeRole(input: unknown): AdminRole {
  const rawValue = Array.isArray(input) ? input[0] : input;
  const stringValue = String(rawValue || '').trim();
  const value = stringValue
    .toUpperCase()
    .replace(/\s+/g, '_')
    .replace(/-+/g, '_');

  // Le backend accepte: SUPER_ADMIN, OWNER
  if (['SUPER_ADMIN', 'SUPERADMIN', 'SUPER'].includes(value)) return 'SUPER_ADMIN';
  if (['OWNER', 'PROPRIETAIRE', 'PROPRIO'].includes(value)) return 'OWNER';

  return 'OWNER';
}

function normalizeStatus(input: unknown): AdminStatus {
  const rawValue = Array.isArray(input) ? input[0] : input;
  const value = String(rawValue || '')
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/-+/g, '_');

  if (['active', 'actif', 'enabled'].includes(value)) return 'active';
  if (['unpaid', 'impaye', 'impayé'].includes(value)) return 'unpaid';
  if (['pending', 'en_attente', 'en attente'].includes(value)) return 'pending';

  return 'pending';
}

function toSafeString(value: unknown, fallback = ''): string {
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function mapAdminUser(user: RawAdminUser): AdminUser {
  const firstName = user.prenom || user.firstName || user.firstname;
  const lastName = user.nom || user.lastName || user.lastname;
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  const roleRaw = user.role || user.roles || user.type || user.profile || user.profil;
  const statusRaw = user.status || user.statut;

  return {
    id: toSafeString(user.id || user._id),
    name: toSafeString(user.name || user.fullName || fullName || user.username || user.pseudo),
    email: toSafeString(user.email || user.mail || user.emailAddress),
    role: normalizeRole(roleRaw),
    status: normalizeStatus(statusRaw),
    lastLogin: toSafeString(
      user.lastLogin ||
        user.last_login ||
        user.derniere_connexion ||
        user.derniereConnexion ||
        user.lastConnexion ||
        user.last_connection ||
        'N/A'
    ),
    createdAt: toSafeString(
      user.createdAt ||
        user.created_at ||
        user.date_creation ||
        user.dateCreation ||
        user.created ||
        user.createdOn ||
        'N/A'
    ),
  };
}

function toApiUpdatePayload(
  payload: UpdateAdminUserPayload
): Record<string, unknown> {
  const updatePayload: Record<string, unknown> = {};

  if (payload.prenom !== undefined) {
    updatePayload.prenom = payload.prenom;
  }

  if (payload.nom !== undefined) {
    updatePayload.nom = payload.nom;
  }

  if (payload.email !== undefined) {
    updatePayload.email = payload.email;
  }

  // Le backend accepte role: 'SUPER_ADMIN' | 'OWNER' selon UpdateAdminUserDto
  if (payload.role !== undefined) {
    updatePayload.role = payload.role; // Envoyer tel quel
  }

  // Le backend accepte status: 'Actif' | 'Impayé' | 'En Attente' selon UpdateAdminUserDto
  if (payload.status !== undefined) {
    const statusMap: Record<string, string> = {
      active: 'Actif',
      unpaid: 'Impayé',
      pending: 'En Attente',
    };
    updatePayload.status = statusMap[payload.status] || payload.status;
  }

  if (payload.subscriptionStatus !== undefined) {
    updatePayload.subscriptionStatus = payload.subscriptionStatus;
  }

  return updatePayload;
}

function toApiCreatePayload(
  payload: CreateAdminUserPayload
): Record<string, unknown> {
  const createPayload: Record<string, unknown> = {
    nom: payload.nom,
    prenom: payload.prenom,
    email: payload.email,
    password: payload.password,
    role: payload.role,
  };

  return createPayload;
}

/**
 * Récupère la liste de tous les utilisateurs administrateurs
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await apiGet<RawAdminUser[] | WrappedListResponse<RawAdminUser>>('/admin/users');
  const users = Array.isArray(response)
    ? response
    : response?.data || response?.users || [];

  return users.map((user) => mapAdminUser(user));
}

export async function getAdminUsersStats(): Promise<AdminUsersStats> {
  try {
    const response = await apiGet<
      | { totalUsers?: number; ownerCount?: number; adminCount?: number }
      | WrappedSingleResponse<{ totalUsers?: number; ownerCount?: number; adminCount?: number }>
    >('/admin/users/stats');
    const rawData = ('data' in response ? response.data : response) || {};
    const data = rawData as { totalUsers?: number; ownerCount?: number; adminCount?: number };

    return {
      totalUsers: Number(data.totalUsers || 0),
      ownerCount: Number(data.ownerCount || 0),
      adminCount: Number(data.adminCount || 0),
    };
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques admin:', error);
    return {
      totalUsers: 0,
      ownerCount: 0,
      adminCount: 0,
    };
  }
}

/**
 * Récupère un utilisateur administrateur spécifique
 */
export async function getAdminUserById(id: string): Promise<AdminUser> {
  const response = await apiGet<RawAdminUser | WrappedSingleResponse<RawAdminUser>>(
    `/admin/users/${id}`,
  );
  return mapAdminUser((response as WrappedSingleResponse<RawAdminUser>)?.data || (response as RawAdminUser));
}

/**
 * Crée un nouvel utilisateur administrateur
 */
export async function createAdminUser(payload: CreateAdminUserPayload): Promise<AdminUser> {
  const createPayload = toApiCreatePayload(payload);
  const response = await apiPost<RawAdminUser | WrappedSingleResponse<RawAdminUser>>(
    '/admin/users',
    createPayload,
  );
  return mapAdminUser((response as WrappedSingleResponse<RawAdminUser>)?.data || (response as RawAdminUser));
}

/**
 * Met à jour un utilisateur administrateur
 */
export async function updateAdminUser(
  id: string,
  payload: UpdateAdminUserPayload
): Promise<AdminUser> {
  const updatePayload = toApiUpdatePayload(payload);
  const response = await apiPatch<RawAdminUser | WrappedSingleResponse<RawAdminUser>>(
    `/admin/users/${id}`,
    updatePayload,
  );
  return mapAdminUser((response as WrappedSingleResponse<RawAdminUser>)?.data || (response as RawAdminUser));
}

/**
 * Supprime un utilisateur administrateur
 */
export async function deleteAdminUser(id: string): Promise<void> {
  await apiDelete<void>(`/admin/users/${id}`);
}

/**
 * Change le statut d'un utilisateur (actif, impayé, en attente)
 * Envoie UNIQUEMENT le statut pour éviter les conflits backend
 */
export async function changeAdminUserStatus(
  id: string,
  status: AdminStatus
): Promise<AdminUser> {
  const statusMap: Record<string, string> = {
    active: 'Actif',
    unpaid: 'Impayé',
    pending: 'En Attente',
  };
  const apiStatus = statusMap[status] || status;
  const response = await apiPatch<RawAdminUser | WrappedSingleResponse<RawAdminUser>>(
    `/admin/users/${id}`,
    { status: apiStatus },
  );
  return mapAdminUser((response as WrappedSingleResponse<RawAdminUser>)?.data || (response as RawAdminUser));
}

/**
 * Change le rôle d'un utilisateur admin
 * Envoie le rôle exactement comme le backend l'attend
 * Valeurs acceptées: 'SUPER_ADMIN' | 'OWNER'
 */
export async function changeAdminUserRole(
  id: string,
  role: AdminRole
): Promise<AdminUser> {
  const response = await apiPatch<RawAdminUser | WrappedSingleResponse<RawAdminUser>>(
    `/admin/users/${id}`,
    { role },
  );
  return mapAdminUser((response as WrappedSingleResponse<RawAdminUser>)?.data || (response as RawAdminUser));
}
