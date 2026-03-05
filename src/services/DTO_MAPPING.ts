/**
 * ===================================================================
 * DTO MAPPING & COHERENCE VALIDATION
 * ===================================================================
 * 
 * Ce fichier documente la cohérence entre les interfaces TypeScript
 * et les DTOs attendus par le backend pour les appels API.
 * 
 * À JOUR le: 2026-03-05
 * ===================================================================
 */

/**
 * FORGOT PASSWORD FLOW
 * ===================================================================
 */

// Frontend Interface: ForgotPasswordDto
// Fichier: src/services/authService.ts
export interface ForgotPasswordDtoMapping {
  // ✅ INTERFACE FRONTEND
  frontend: {
    interface: 'ForgotPasswordDto',
    keys: ['email'],
    example: { email: 'user@example.com' }
  },
  
  // ✅ DTO BACKEND
  backend: {
    dto: 'ForgotPasswordDto (NestJS)',
    fields: {
      email: { type: 'string', required: true, description: 'Email de l\'utilisateur' }
    }
  },

  // ✅ ENDPOINT API
  api: {
    method: 'POST',
    endpoint: '/api/auth/forgot-password',
    function: 'requestPasswordReset(email: string)'
  },

  // ✅ VALIDATION
  validation: {
    clésEnvoyées: ['email'],
    cohérence: '✅ COMPLETE - Les clés correspondent exactement'
  }
}

/**
 * RESET PASSWORD FLOW
 * ===================================================================
 */

// Frontend Interface: ConfirmResetPasswordData (RENOMMÉE depuis ResetPasswordData)
// Fichier: src/services/authService.ts
export interface ConfirmResetPasswordDataMapping {
  // ✅ INTERFACE FRONTEND
  frontend: {
    interface: 'ConfirmResetPasswordData',
    keys: ['token', 'password'],
    example: { 
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      password: 'NewPassword123!'
    }
  },
  
  // ✅ DTO BACKEND
  backend: {
    dto: 'ConfirmResetPasswordDto (NestJS)',
    fields: {
      token: { type: 'string', required: true, description: 'Token de réinitialisation reçu par email' },
      password: { type: 'string', required: true, description: 'Nouveau mot de passe' }
    }
  },

  // ✅ ENDPOINT API
  api: {
    method: 'POST (ou PATCH selon implémentation)',
    endpoint: '/api/auth/reset-password',
    function: 'confirmPasswordReset(token: string, password: string)'
  },

  // ✅ VALIDATION
  validation: {
    clésEnvoyées: ['token', 'password'],
    cohérence: '✅ COMPLETE - Les clés correspondent exactement',
    notes: 'La clé "password" (non "nouveau_password" ou "newPassword")'
  }
}

/**
 * CHANGE PASSWORD (UTILISATEUR EXISTANT)
 * ===================================================================
 * 
 * Pour changer le mot de passe d'un utilisateur authentifié (admin):
 * Endpoint: PATCH /api/admin/users/{userId}/password
 * Clé: { password: string }
 * 
 * Fichier: src/app/(dashboard)/schools/[id]/users/[userid]/password/page.tsx
 * Envoie: JSON.stringify({ password: values.password })
 * ✅ COHÉRENT - clés correctes
 */
export interface ChangePasswordDataMapping {
  frontend: {
    keys: ['password'],
    example: { password: 'NewPassword123!' }
  },
  api: {
    endpoint: '/api/admin/users/{userId}/password',
    method: 'PATCH'
  },
  validation: {
    clésEnvoyées: ['password'],
    cohérence: '✅ COMPLETE'
  }
}

/**
 * RESUME DE COHERENCE
 * ===================================================================
 * 
 * ✅ ForgotPasswordDto
 *    - Frontend: email
 *    - Backend: email
 *    - Fonction: requestPasswordReset()
 * 
 * ✅ ConfirmResetPasswordData (anciennement ResetPasswordData)
 *    - Frontend: token, password
 *    - Backend: token, password
 *    - Fonction: confirmPasswordReset(token, password)
 *    - NOTE: NOT nouveau_password or newPassword
 * 
 * ✅ Change Password Endpoint
 *    - Frontend: password
 *    - Backend: password
 *    - Endpoint: /api/admin/users/{userId}/password
 * 
 * ===================================================================
 * VALIDATION STATUS: ✅ TOUS LES DTOs COHERENTS
 * ===================================================================
 */
