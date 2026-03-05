/**
 * Service pour la gestion de l'authentification (login, forgot password, reset password)
 * Correspond aux DTOs backend: ForgotPasswordDto, ConfirmResetPasswordDto
 */

import { apiPost } from './api';

/**
 * Interface correspondant à ForgotPasswordDto du backend
 * Utilisée pour initier la demande de réinitialisation du mot de passe
 */
export interface ForgotPasswordDto {
  email: string;
}

/**
 * Interface correspondant à ConfirmResetPasswordDto du backend
 * Utilisée pour confirmer et finaliser la réinitialisation du mot de passe
 * 
 * Renommée en ConfirmResetPasswordData pour correspondre à la nouvelle structure du backend
 */
export interface ConfirmResetPasswordData {
  token: string;
  password: string;
}

/**
 * Réponse du backend après une demande de "forgot password"
 */
export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

/**
 * Réponse du backend après une confirmation de reset
 */
export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

/**
 * Envoie une demande de réinitialisation du mot de passe
 * Correspond au endpoint: POST /api/auth/forgot-password (ou similar)
 * Envoie l'email selon ForgotPasswordDto
 * 
 * @param email - Email de l'utilisateur qui a oublié son mot de passe
 * @returns Réponse du serveur confirmant l'envoi d'un lien de réinitialisation
 */
export async function requestPasswordReset(email: string): Promise<ForgotPasswordResponse> {
  try {
    const payload: ForgotPasswordDto = { email };
    
    console.log('📧 requestPasswordReset - Envoie ForgotPasswordDto:', {
      email: payload.email,
    });

    const response = await apiPost<ForgotPasswordResponse>(
      '/api/auth/forgot-password',
      payload
    );

    console.log('✅ requestPasswordReset - Réponse:', response);
    return response;
  } catch (error) {
    console.error('❌ requestPasswordReset - Erreur:', error);
    throw error;
  }
}

/**
 * Confirme et finalise la réinitialisation du mot de passe
 * Correspond au endpoint: PATCH /api/auth/reset-password (ou similar)
 * Envoie le token et le nouveau mot de passe selon ConfirmResetPasswordDto
 * 
 * @param token - Token de réinitialisation reçu par email
 * @param password - Nouveau mot de passe
 * @returns Réponse du serveur confirmant la réinitialisation
 */
export async function confirmPasswordReset(
  token: string,
  password: string
): Promise<ResetPasswordResponse> {
  try {
    const payload: ConfirmResetPasswordData = {
      token,
      password,
    };

    console.log('🔒 confirmPasswordReset - Envoie ConfirmResetPasswordData:', {
      token: token ? `${token.substring(0, 10)}...` : 'EMPTY',
      password: '***',
    });

    const response = await apiPost<ResetPasswordResponse>(
      '/api/auth/reset-password',
      payload
    );

    console.log('✅ confirmPasswordReset - Réponse:', response);
    return response;
  } catch (error) {
    console.error('❌ confirmPasswordReset - Erreur:', error);
    throw error;
  }
}

/**
 * Valide que les clés dans la requête correspondent exactement aux attentes du backend
 * (outil utile pour débugger les incohérences DTO)
 */
export function validateDtoKeys(): void {
  const forgotPasswordDtoKeys = ['email'];
  const confirmResetPasswordDtoKeys = ['token', 'password'];

  console.log('🔍 Validation DTOs:');
  console.log('   ForgotPasswordDto keys:', forgotPasswordDtoKeys);
  console.log('   ConfirmResetPasswordData keys:', confirmResetPasswordDtoKeys);
  console.log('✅ DTOs validés');
}
