/**
 * ===================================================================
 * EXEMPLE D'UTILISATION: Service d'Authentification
 * ===================================================================
 * 
 * Démontre comment utiliser les fonctions de "forgot password" et
 * "reset password" avec la cohérence des DTOs validée.
 */

import { 
  requestPasswordReset, 
  confirmPasswordReset,
  ForgotPasswordDto,
  ConfirmResetPasswordData,
  validateDtoKeys
} from '@/services/authService';

/**
 * EXEMPLE 1: Demander une réinitialisation du mot de passe
 * Utilise ForgotPasswordDto
 */
async function exampleForgotPassword() {
  try {
    console.log('📧 Étape 1: Envoi de la demande "forgot password"');
    
    // Préparation du payload selon ForgotPasswordDto
    const email = "user@example.com";
    
    // Appel au backend avec la clé correcte: "email"
    const response = await requestPasswordReset(email);
    
    console.log('✅ Réponse du serveur:', response);
    // Réponse attendue: { success: true, message: "Un lien de réinitialisation a été envoyé à votre email" }
    
  } catch (error) {
    console.error('❌ Erreur lors de la demande de réinitialisation:', error);
  }
}

/**
 * EXEMPLE 2: Confirmer la réinitialisation du mot de passe
 * Utilise ConfirmResetPasswordData (anciennement ResetPasswordData)
 */
async function exampleResetPassword() {
  try {
    console.log('🔒 Étape 2: Confirmer la réinitialisation');
    
    // Typage correct selon ConfirmResetPasswordData
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."; // Reçu par email
    const newPassword = "NewSecurePassword123!";
    
    // Appel au backend avec les clés correctes: "token" et "password" (NOT nouveau_password)
    const response = await confirmPasswordReset(token, newPassword);
    
    console.log('✅ Réponse du serveur:', response);
    // Réponse attendue: { success: true, message: "Mot de passe réinitialisé avec succès" }
    
  } catch (error) {
    console.error('❌ Erreur lors de la confirmation:', error);
  }
}

/**
 * EXEMPLE 3: Validation des clés DTO (pour débugger)
 */
function exampleValidateDtos() {
  console.log('🔍 Vérification de la cohérence des DTOs...');
  validateDtoKeys();
  console.log('✅ Les clés correspondent au backend!');
}

/**
 * ===================================================================
 * COHERENCE CHECKING MATRIX
 * ===================================================================
 * 
 * ✅ FORGOT PASSWORD
 *    Frontend Interface: ForgotPasswordDto
 *    Keys Expected: ['email']
 *    Backend DTO: ForgotPasswordDto
 *    Backend Fields: email (string, required)
 *    Status: ✅ COHERENT
 * 
 * ✅ RESET PASSWORD
 *    Frontend Interface: ConfirmResetPasswordData
 *    Keys Expected: ['token', 'password']
 *    Backend DTO: ConfirmResetPasswordDto
 *    Backend Fields: token (string), password (string) - NOT "nouveau_password"
 *    Status: ✅ COHERENT
 * 
 * ===================================================================
 * HOW TO USE IN YOUR COMPONENTS
 * ===================================================================
 * 
 * 1. Import les functions:
 *    import { requestPasswordReset, confirmPasswordReset } from '@/services/authService';
 * 
 * 2. Call requestPasswordReset lors du formulaire "Forgot Password":
 *    const response = await requestPasswordReset(userEmail);
 * 
 * 3. Call confirmPasswordReset lors du formulaire de confirmation:
 *    const response = await confirmPasswordReset(resetToken, newPassword);
 * 
 * ===================================================================
 */

// Export pour utilisation
export type { ForgotPasswordDto, ConfirmResetPasswordData };
