'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createAdminUser } from '@/services/adminUsers';

interface CreateAdminUserForm {
  prenom: string;
  nom: string;
  email: string;
  password: string;
  role: 'SUPER_ADMIN' | 'OWNER';
}

export default function AdminUserAddPage() {
  const router = useRouter();

  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    main.style.overflow = 'hidden';
    return () => { main.style.overflow = ''; };
  }, []);

  const [formData, setFormData] = useState<CreateAdminUserForm>({
    prenom: '',
    nom: '',
    email: '',
    password: '',
    role: 'OWNER',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof CreateAdminUserForm, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Validate required fields
      if (!formData.prenom.trim()) {
        setError('Le prénom est requis');
        setIsLoading(false);
        return;
      }
      if (!formData.nom.trim()) {
        setError('Le nom est requis');
        setIsLoading(false);
        return;
      }
      if (!formData.email.trim()) {
        setError('L\'email est requis');
        setIsLoading(false);
        return;
      }
      if (!formData.password.trim()) {
        setError('Le mot de passe est requis');
        setIsLoading(false);
        return;
      }

      // ✅ Validation stricte : nom et prenom doivent être des chaînes non vides
      const nomTrimmed = formData.nom.trim();
      const prenomTrimmed = formData.prenom.trim();
      
      if (!prenomTrimmed || typeof prenomTrimmed !== 'string') {
        setError('Le prénom doit être une chaîne de caractères valide');
        setIsLoading(false);
        return;
      }
      
      if (!nomTrimmed || typeof nomTrimmed !== 'string') {
        setError('Le nom doit être une chaîne de caractères valide');
        setIsLoading(false);
        return;
      }

      const payload = {
        prenom: formData.prenom.trim(),
        nom: formData.nom.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        role: formData.role,
      };

      console.log('🔄 CREATE USER REQUEST - Vérification du payload:', {
        nom: payload.nom,
        prenom: payload.prenom,
        email: payload.email,
        password: '***',
        role: payload.role,
      });
      console.log('📤 Payload complet avant envoi:', JSON.stringify(payload, (key, value) => key === 'password' ? '***' : value, 2));

      const result = await createAdminUser(payload);

      console.log('✅ CREATE USER SUCCESS:', result);

      // Redirect to admin users list
      router.push('/admin/users');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création de l\'utilisateur';
      console.error('❌ CREATE USER ERROR:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Background Gradient */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-50">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-200 via-white to-blue-200" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-9rem)]">
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Ajouter un Utilisateur</h1>
            <p className="text-gray-600 mt-2">Remplissez le formulaire pour créer un nouvel utilisateur administrateur</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-2">
                  Prénom <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="prenom"
                  type="text"
                  placeholder="Jean"
                  value={formData.prenom}
                  onChange={(e) => handleChange('prenom', e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
              <div>
                <Label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nom"
                  type="text"
                  placeholder="Dupont"
                  value={formData.nom}
                  onChange={(e) => handleChange('nom', e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="jean.dupont@example.com"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            {/* Password Field */}
            <div>
              <Label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Mot de Passe <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Entrez un mot de passe sécurisé"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                disabled={isLoading}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Min 8 caractères recommandés</p>
            </div>

            {/* Role Field */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Rôle <span className="text-red-500">*</span>
                </Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) => handleChange('role', e.target.value as 'SUPER_ADMIN' | 'OWNER')}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="SUPER_ADMIN">🛡️ Super Admin</option>
                  <option value="OWNER">👤 Propriétaire</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 rounded-lg transition-colors"
              >
                {isLoading ? 'Création en cours...' : 'Créer l\'utilisateur'}
              </Button>
              <Button
                type="button"
                onClick={() => router.push('/admin/users')}
                disabled={isLoading}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 rounded-lg transition-colors"
              >
                Annuler
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
