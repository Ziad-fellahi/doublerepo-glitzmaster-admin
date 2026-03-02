/**
 * Service pour la gestion des utilisateurs administrateurs
 * Utilise l'API backend: /api/admin/users
 */

import { apiGet, apiPost, apiPatch, apiDelete } from './api';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'admin' | 'moderator' | 'viewer';
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: string;
  createdAt: string;
}

export interface CreateAdminUserPayload {
  name: string;
  email: string;
  password: string;
  role: 'SUPER_ADMIN' | 'admin' | 'moderator' | 'viewer';
}

export interface UpdateAdminUserPayload {
  name?: string;
  email?: string;
  role?: 'SUPER_ADMIN' | 'admin' | 'moderator' | 'viewer';
  status?: 'active' | 'inactive' | 'suspended';
}

/**
 * Récupère la liste de tous les utilisateurs administrateurs
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
  try {
    const users = await apiGet<AdminUser[]>('/api/admin/users');
    return users;
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs admin:', error);
    throw error;
  }
}

/**
 * Récupère un utilisateur administrateur spécifique
 */
export async function getAdminUserById(id: string): Promise<AdminUser> {
  try {
    const user = await apiGet<AdminUser>(`/api/admin/users/${id}`);
    return user;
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
    const newUser = await apiPost<AdminUser>('/api/admin/users', payload);
    return newUser;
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
    const updatedUser = await apiPatch<AdminUser>(`/api/admin/users/${id}`, payload);
    return updatedUser;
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
 * Change le statut d'un utilisateur (actif, inactif, suspendu)
 */
export async function changeAdminUserStatus(
  id: string,
  status: 'active' | 'inactive' | 'suspended'
): Promise<AdminUser> {
  try {
    const updatedUser = await updateAdminUser(id, { status });
    return updatedUser;
  } catch (error) {
    console.error(`Erreur lors du changement de statut de l'utilisateur ${id}:`, error);
    throw error;
  }
}

/**
 * Change le rôle d'un utilisateur admin
 */
export async function changeAdminUserRole(
  id: string,
  role: 'SUPER_ADMIN' | 'admin' | 'moderator' | 'viewer'
): Promise<AdminUser> {
  try {
    const updatedUser = await updateAdminUser(id, { role });
    return updatedUser;
  } catch (error) {
    console.error(`Erreur lors du changement de rôle de l'utilisateur ${id}:`, error);
    throw error;
  }
}
