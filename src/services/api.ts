/**
 * Configuration de base pour les appels API
 * À adapter selon la structure de ton backend
 */

import Cookies from 'js-cookie';

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

function resolveApiUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }

  const normalizedEndpoint = endpoint.replace(/^\/+/, '');
  return `${API_BASE_URL}/${normalizedEndpoint}`;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Intercepteur de réponse centralisé pour les erreurs 401
 * Gère les sessions expirées en redirigeant immédiatement vers login
 */
function handleUnauthorized(): Promise<never> {
  // Nettoyage des données de session
  Cookies.remove('token');
  Cookies.remove('refresh_token');
  localStorage.removeItem('user_prenom');
  localStorage.removeItem('user_nom');
  localStorage.removeItem('authToken'); // Pour compatibilité avec les anciens tokens
  
  // Redirection forcée immédiate
  window.location.href = '/login';
  
  // Retourner une Promise qui ne se résout jamais pour bloquer l'exécution
  return new Promise(() => {});
}

/**
 * Vérifie la réponse et gère les erreurs 401
 * @param response La réponse HTTP à vérifier
 * @returns Promise<never> si 401, sinon retourne la réponse
 */
async function checkResponse(response: Response): Promise<Response> {
  if (response.status === 401) {
    return handleUnauthorized();
  }
  return response;
}

/**
 * Récupère le token d'authentification depuis les cookies
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return Cookies.get('token') || localStorage.getItem('authToken') || null;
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
    const response = await fetch(resolveApiUrl(endpoint), {
      method: 'GET',
      headers: getHeaders(),
    });

    await checkResponse(response);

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

    await checkResponse(response);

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
    const jsonBody = JSON.stringify(data);
    const resolvedUrl = resolveApiUrl(endpoint);
    console.log('🔄 PATCH REQUEST:', {
      endpoint,
      resolvedUrl,
      data,
      body: jsonBody,
      headers: getHeaders(),
    });
    console.log(`🔧 PATCH ${endpoint}`, { payload: data });
    console.log(`   Champs du payload:`, Object.keys(data as object).join(', '));
    console.log(`   Vérification:`, {
      'has "name"': 'name' in (data as object),
      'has "nom"': 'nom' in (data as object),
      'has "prenom"': 'prenom' in (data as object),
    });

    const response = await fetch(resolvedUrl, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    console.log('📥 PATCH RESPONSE STATUS:', response.status, response.statusText);

    await checkResponse(response);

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
    const response = await fetch(resolveApiUrl(endpoint), {
      method: 'DELETE',
      headers: getHeaders(),
    });

    await checkResponse(response);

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

export const api = {
  get: apiGet,
  post: apiPost,
  patch: apiPatch,
  delete: apiDelete,
};

export { API_BASE_URL, checkResponse, handleUnauthorized };
