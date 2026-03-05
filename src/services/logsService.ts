/**
 * Service pour la gestion des logs d'activité (frontend)
 */

import { api } from './api';

/**
 * Interface pour un log d'activité
 */
export interface ActivityLog {
  _id: string;
  action: string;
  actionType?: string;
  entityType: string;
  entityId: string;
  desc: string;
  targetName?: string;
  authorName?: string;
  userId: string;
  userName: string;
  school: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Récupère tous les logs d'activité
 */
export async function getLogs(limit?: number): Promise<ActivityLog[]> {
  try {
    const query = typeof limit === 'number' && limit > 0 ? `?limit=${Math.floor(limit)}` : '';
    const response = await api.get<ActivityLog[]>(`/api/logs${query}`);
    return Array.isArray(response) ? response : [];
  } catch (error) {
    console.error('Erreur lors de la récupération des logs:', error);
    return [];
  }
}
