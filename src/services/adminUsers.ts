/**
 * Service pour la gestion des utilisateurs administrateurs
 * Utilise l'API backend: /api/admin/users
 */

import { apiGet, apiPost, apiPatch, apiDelete } from './api';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OWNER';
  status: 'active' | 'unpaid' | 'pending';
  lastLogin: string;
  createdAt: string;
}

export interface CreateAdminUserPayload {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: 'SUPER_ADMIN' | 'OWNER';
}

export interface UpdateAdminUserPayload {
  prenom?: string;
  nom?: string;
  email?: string;
  role?: 'SUPER_ADMIN' | 'OWNER';
  status?: 'active' | 'unpaid' | 'pending';
  subscriptionStatus?: 'active' | 'unpaid';
}

export interface AdminUsersStats {
  totalUsers: number;
  ownerCount: number;
  adminCount: number;
}

function normalizeRole(input: unknown): AdminUser['role'] {
  const rawValue = Array.isArray(input) ? input[0] : input;
  const stringValue = String(rawValue || '').trim();
  const value = stringValue
    .toUpperCase()
    .replace(/\s+/g, '_')
    .replace(/-+/g, '_');

  console.log('🔄 normalizeRole:', { input, stringValue, value });

  // Le backend accepte: SUPER_ADMIN, OWNER
  if (['SUPER_ADMIN', 'SUPERADMIN', 'SUPER'].includes(value)) return 'SUPER_ADMIN';
  if (['OWNER', 'PROPRIETAIRE', 'PROPRIO'].includes(value)) return 'OWNER';

  console.warn('⚠️ normalizeRole: Rôle non reconnu:', input, '-> Par défaut: OWNER');
  return 'OWNER';
}

function normalizeStatus(input: unknown): AdminUser['status'] {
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

function mapAdminUser(user: Record<string, unknown>): AdminUser {
  const firstName = user.prenom || user.firstName || user.firstname;
  const lastName = user.nom || user.lastName || user.lastname;
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  const roleRaw = user.role || user.roles || user.type || user.profile || user.profil;
  const statusRaw = user.status || user.statut;

  console.log('🔍 mapAdminUser DEBUG:', { 
    id: user.id || user._id, 
    name: user.name || fullName,
    roleRaw,
    statusRaw 
  });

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

function toApiRole(role?: UpdateAdminUserPayload['role']): string | undefined {
  if (!role) return undefined;
  return role; // Déjà en format API (SUPER_ADMIN | OWNER)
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

  console.log('✅ toApiUpdatePayload - INPUT:', JSON.stringify(payload, null, 2));
  console.log('✅ toApiUpdatePayload - OUTPUT:', JSON.stringify(updatePayload, null, 2));
  console.log('🟢 Champs envoyés au backend: [' + Object.keys(updatePayload).join(', ') + ']');
  return updatePayload;
}

function toApiCreatePayload(
  payload: CreateAdminUserPayload
): Record<string, unknown> {
  console.log('🔄 FUNCTION CALLED: toApiCreatePayload - timestamp:', new Date().toISOString());
  const createPayload: Record<string, unknown> = {
    nom: payload.nom,
    prenom: payload.prenom,
    email: payload.email,
    password: payload.password,
    role: payload.role,
  };

  console.log('📤 CREATE PAYLOAD INPUT:', JSON.stringify(payload, (key, value) => key === 'password' ? '***' : value, 2));
  console.log('📤 CREATE PAYLOAD OUTPUT:', JSON.stringify(createPayload, (key, value) => key === 'password' ? '***' : value, 2));
  return createPayload;
}

/**
 * Récupère la liste de tous les utilisateurs administrateurs
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
  try {
    const response = await apiGet<any>('/api/admin/users');
    // Mapper _id de MongoDB vers id
    const users = Array.isArray(response) ? response : response?.data || [];

    return users.map((user: Record<string, unknown>) => mapAdminUser(user));
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs admin:', error);
    throw error;
  }
}

export async function getAdminUsersStats(): Promise<AdminUsersStats> {
  try {
    const response = await apiGet<any>('/api/admin/users/stats');
    const data = response?.data || response || {};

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
  try {
    const user = await apiGet<any>(`/api/admin/users/${id}`);
    return mapAdminUser(user);
  } catch (error) {
    console.error(`Erreur lors de la récupération de l'utilisateur admin ${id}:`, error);
    throw error;
  }
}

/**
 * Crée un nouvel utilisateur administrateur
 */
export async function createAdminUser(payload: CreateAdminUserPayload): Promise<AdminUser> {
  try {
    console.log('DEBUG: createAdminUser received payload:', {
      nom: payload.nom,
      prenom: payload.prenom,
      email: payload.email,
      password: '***',
      role: payload.role,
    });
    const createPayload = toApiCreatePayload(payload);
    console.log('DEBUG: createAdminUser sending to API:', {
      ...createPayload,
      password: '***',
    });
    const newUser = await apiPost<any>('/api/admin/users', createPayload);
    return mapAdminUser(newUser);
  } catch (error) {
    console.error('Erreur lors de la création d\'un utilisateur admin:', error);
    throw error;
  }
}

/**
 * Met à jour un utilisateur administrateur
 */
export async function updateAdminUser(
  id: string,
  payload: UpdateAdminUserPayload
): Promise<AdminUser> {
  try {
    console.log('🔄 updateAdminUser - Payload reçu du formulaire:', JSON.stringify(payload, null, 2));
    const updatePayload = toApiUpdatePayload(payload);
    console.log('🔄 updateAdminUser - Payload transformé pour API:', JSON.stringify(updatePayload, null, 2));
    console.log('🔴 Vérification: has field "name"?', 'name' in updatePayload);
    console.log('🟢 Vérification: has field "nom"?', 'nom' in updatePayload);
    console.log('🟢 Vérification: has field "prenom"?', 'prenom' in updatePayload);
    const updatedUser = await apiPatch<any>(
      `/api/admin/users/${id}`,
      updatePayload
    );
    return mapAdminUser(updatedUser);
  } catch (error) {
    console.error(`Erreur lors de la mise à jour de l'utilisateur admin ${id}:`, error);
    throw error;
  }
}

/**
 * Supprime un utilisateur administrateur
 */
export async function deleteAdminUser(id: string): Promise<void> {
  try {
    await apiDelete<void>(`/api/admin/users/${id}`);
  } catch (error) {
    console.error(`Erreur lors de la suppression de l'utilisateur admin ${id}:`, error);
    throw error;
  }
}

/**
 * Change le statut d'un utilisateur (actif, impayé, en attente)
 * Envoie UNIQUEMENT le statut pour éviter les conflits backend
 */
export async function changeAdminUserStatus(
  id: string,
  status: 'active' | 'unpaid' | 'pending'
): Promise<AdminUser> {
  try {
    const statusMap: Record<string, string> = {
      active: 'Actif',
      unpaid: 'Impayé',
      pending: 'En Attente',
    };
    const apiStatus = statusMap[status] || status;
    const updatedUser = await apiPatch<any>(
      `/api/admin/users/${id}`,
      { status: apiStatus }
    );
    return mapAdminUser(updatedUser);
  } catch (error) {
    console.error(`Erreur lors du changement de statut de l'utilisateur ${id}:`, error);
    throw error;
  }
}

/**
 * Change le rôle d'un utilisateur admin
 * Envoie le rôle exactement comme le backend l'attend
 * Valeurs acceptées: 'SUPER_ADMIN' | 'OWNER'
 */
export async function changeAdminUserRole(
  id: string,
  role: 'SUPER_ADMIN' | 'OWNER'
): Promise<AdminUser> {
  try {
    // Le backend accepte EXACTEMENT: SUPER_ADMIN ou OWNER (avec ou sans underscore)
    console.log('🔄 CHANGE ROLE: Envoi du rôle -', { id, role });
    const updatedUser = await apiPatch<any>(
      `/api/admin/users/${id}`,
      { role } // role: 'SUPER_ADMIN' ou 'OWNER'
    );
    console.log('✅ CHANGE ROLE: Succès -', updatedUser);
    return mapAdminUser(updatedUser);
  } catch (error) {
    console.error('❌ CHANGE ROLE ERROR:', error);
    console.error(`Erreur lors du changement de rôle de l'utilisateur ${id}:`, error);
    throw error;
  }
}
