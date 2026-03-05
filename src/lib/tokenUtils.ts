/**
 * Utilitaires pour l'authentification et les tokens
 */

import Cookies from "js-cookie";

/**
 * Extrait le token JWT depuis les cookies et le nettoie
 * @returns Token propre ou null
 */
export function getCleanToken(): string | null {
  const token = Cookies.get("token");
  if (!token) return null;
  return token.trim();
}

/**
 * Décode le token JWT et en extrait le rôle de l'utilisateur
 * @returns Rôle de l'utilisateur depuis le token, ou null
 */
export function getUserRoleFromToken(): string | null {
  try {
    const token = getCleanToken();
    if (!token) return null;

    // Décoder le JWT (payload est la partie centrale entre les deux points)
    const payload = token.split(".")[1];
    if (!payload) return null;

    const decodedPayload = JSON.parse(atob(payload));
    return decodedPayload.role || null;
  } catch (err) {
    console.error("Erreur lors du décodage du token:", err);
    return null;
  }
}

/**
 * Nettoie complètement les tokens et cookies (logout total)
 */
export function clearAllAuthData(): void {
  // Nettoyer les cookies
  Cookies.remove('token', { path: '/' });
  Cookies.remove('refresh_token', { path: '/' });
  
  // Nettoyer le localStorage
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  
  console.log('🔒 Tous les tokens et données d\'authentification ont été supprimés');
}
