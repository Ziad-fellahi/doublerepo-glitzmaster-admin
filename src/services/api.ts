/**
 * Configuration de base pour les appels API
 * À adapter selon la structure de ton backend
 */

import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Récupère le token d'authentification depuis les cookies
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return Cookies.get('token') || null;
}

/**
 * Récupère le message d'erreur détaillé du backend
 */
async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return (
      data.message ||
      data.error ||
      data.errors?.[0]?.message ||
      `Erreur serveur ${response.status}`
    );
  } catch {
    return `Erreur serveur ${response.status}`;
  }
}

/**
 * Construit les headers avec authentification si disponible
 */
function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Fonction générique pour les appels GET
 */
export async function apiGet<T>(endpoint: string): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response);
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    // Si le backend renvoie directement un tableau ou un objet (pas de wrapper { data })
    // on le retourne tel quel, sinon on extrait result.data
    if (Array.isArray(result)) {
      return result as T;
    }
    
    return (result.data || result) as T;
  } catch (error) {
    console.error(`GET ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Fonction générique pour les appels POST
 */
export async function apiPost<T>(endpoint: string, data: unknown): Promise<T> {
  try {
    console.log(`📤 POST ${endpoint}`, { payload: data });
    console.log(`   Champs du payload:`, Object.keys(data as object).join(', '));
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response);
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    if (Array.isArray(result)) {
      return result as T;
    }
    
    return (result.data || result) as T;
  } catch (error) {
    console.error(`POST ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Fonction générique pour les appels PATCH
 */
export async function apiPatch<T>(endpoint: string, data: unknown): Promise<T> {
  try {
    console.log(`🔧 PATCH ${endpoint}`, { payload: data });
    console.log(`   Champs du payload:`, Object.keys(data as object).join(', '));
    console.log(`   Vérification:`, {
      'has "name"': 'name' in (data as object),
      'has "nom"': 'nom' in (data as object),
      'has "prenom"': 'prenom' in (data as object),
    });

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response);
      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log('✅ PATCH SUCCESS:', result);
    
    if (Array.isArray(result)) {
      return result as T;
    }
    
    return (result.data || result) as T;
  } catch (error) {
    console.error(`PATCH ${endpoint} failed:`, error);
    throw error;
  }
}

/**
 * Fonction générique pour les appels DELETE
 */
export async function apiDelete<T>(endpoint: string): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response);
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    if (Array.isArray(result)) {
      return result as T;
    }
    
    return (result.data || result) as T;
  } catch (error) {
    console.error(`DELETE ${endpoint} failed:`, error);
    throw error;
  }
}

export { API_BASE_URL };
