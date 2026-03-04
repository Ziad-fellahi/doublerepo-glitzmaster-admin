"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TitleHeader from "../TitleHeader";
import Button from "../Button";
import { ArrowLeft, Mail, Phone, School, Building2 } from "lucide-react";
import {
  getAdminUserById,
  type AdminUser,
} from "@/services/adminUsers";
import Cookies from "js-cookie";

interface AdminUserDetailPageProps {
  userId: string;
}

interface UserSchool {
  _id: string;
  name: string;
}

interface UserDetailData extends AdminUser {
  phone?: string;
  schools?: (UserSchool | string)[];
  schoolDetails?: Map<string, UserSchool>;
}

export default function AdminUserDetailPage({ userId }: AdminUserDetailPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<UserDetailData | null>(null);

  useEffect(() => {
    if (!userId) return;

    const loadUser = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = Cookies.get("token");
        
        // Récupérer les infos utilisateur du service normal
        const userData = await getAdminUserById(userId);
        
        // Essayer de récupérer les écoles associées (optionnel)
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        let schoolsData: (UserSchool | string)[] = [];
        
        // Premier essai: endpoint dédié aux écoles
        try {
          const schoolsRes = await fetch(
            `${API_BASE_URL}/api/admin/users/${userId}/schools`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          
          if (schoolsRes.ok) {
            const result = await schoolsRes.json();
            console.log("📚 Réponse écoles endpoint /schools:", result);
            
            // Gérer plusieurs formats possibles
            if (Array.isArray(result)) {
              schoolsData = result;
            } else if (result.data && Array.isArray(result.data)) {
              schoolsData = result.data;
            } else if (result.schools && Array.isArray(result.schools)) {
              schoolsData = result.schools;
            }
          } else {
            console.log(`❌ Endpoint /schools retourne ${schoolsRes.status}, essai endpoint utilisateur...`);
          }
        } catch (schoolErr) {
          console.log("❌ Erreur réseau endpoint /schools");
        }
        
        // Second essai: récupérer depuis l'endpoint utilisateur si pas encore trouvé
        if (!schoolsData || schoolsData.length === 0) {
          try {
            const userRes = await fetch(
              `${API_BASE_URL}/api/admin/users/${userId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            
            if (userRes.ok) {
              const response = await userRes.json();
              console.log("👤 RÉPONSE API COMPLÈTE:", response);
              console.log("👤 Clés disponibles:", Object.keys(response));
              
              // Les données sont dans la clé "data"
              const fullUserData = response.data || response;
              console.log("👤 DONNÉES UTILISATEUR (après extraction):", fullUserData);
              console.log("👤 Clés dans data:", Object.keys(fullUserData));
              
              // Utiliser le champ ownedSchools from API response
              schoolsData = fullUserData.ownedSchools || [];
              
              console.log("🔎 Écoles trouvées dans endpoint utilisateur:", schoolsData);
            }
          } catch (err) {
            console.log("❌ Impossiblede récupérer l'utilisateur complet:", err);
          }
        }
        
        console.log("✅ Écoles trouvées:", schoolsData);
        
        // Si pas d'écoles trouvées, vérifier dans userData aussi
        if (!schoolsData || schoolsData.length === 0) {
          const userDataAsAny = userData as any;
          const alternativeSchools = userDataAsAny.ownedSchools || [];
          
          if (alternativeSchools && alternativeSchools.length > 0) {
            console.log("✅ Écoles trouvées dans userData:", alternativeSchools);
            schoolsData = alternativeSchools;
          }
        }
        
        // Si les écoles ne contiennent que des IDs, les fetch pour avoir les noms complets
        const schoolDetails = new Map<string, UserSchool>();
        const schoolIds = schoolsData
          .filter(school => typeof school === 'string')
          .map(school => school as string);
        
        // Fetch full school details for each ID
        if (schoolIds.length > 0) {
          console.log("🔄 Fetching school details for IDs:", schoolIds);
          
          try {
            const allSchoolsRes = await fetch(
              `${API_BASE_URL}/api/admin/schools`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            
            if (allSchoolsRes.ok) {
              const allSchoolsData = await allSchoolsRes.json();
              const allSchools = (allSchoolsData.data || allSchoolsData.schools || allSchoolsData || []);
              console.log("📚 All schools fetched:", allSchools);
              
              // Build map from all schools
              const allSchoolsArray = Array.isArray(allSchools) ? allSchools : Object.values(allSchools);
              for (const school of allSchoolsArray) {
                const schoolId = (school as any)._id || (school as any).id;
                const schoolName = (school as any).name || (school as any).nom || (school as any).schoolName;
                if (schoolId && schoolName) {
                  schoolDetails.set(schoolId, {
                    _id: schoolId,
                    name: schoolName,
                  });
                  console.log(`✅ Mapped school ${schoolId}: ${schoolName}`);
                }
              }
            } else {
              console.log(`❌ Failed to fetch schools: ${allSchoolsRes.status}`);
            }
          } catch (err) {
            console.log("❌ Error fetching schools:", err);
          }
        }
        
        setUser({
          ...userData,
          schools: schoolsData,
          schoolDetails: schoolDetails,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erreur de chargement";
        setError(message);
        console.error("❌ Erreur chargement utilisateur:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [userId]);

  const nameParts = user?.name?.split(" ") || [];
  const prenom = nameParts[0] || "";
  const nom = nameParts.slice(1).join(" ") || "";

  return (
    <section className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
        >
          <ArrowLeft size={18} />
          Retour
        </button>
      </div>

      <TitleHeader
        title="Détails du Compte"
        subtitle="Informations de l'utilisateur administrateur"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">Chargement...</div>
      ) : user ? (
        <div className="space-y-6">
          {/* Informations Personnelles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Informations Personnelles
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Prénom */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">
                  Prénom
                </label>
                <p className="text-base text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">
                  {prenom}
                </p>
              </div>

              {/* Nom */}
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">
                  Nom
                </label>
                <p className="text-base text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">
                  {nom}
                </p>
              </div>

              {/* Email */}
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
                  <Mail size={16} />
                  Email
                </label>
                <p className="text-base text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">
                  {user.email}
                </p>
              </div>

              {/* Téléphone */}
              {user.phone && (
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
                    <Phone size={16} />
                    Numéro de Téléphone
                  </label>
                  <p className="text-base text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">
                    {user.phone}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Auto-Écoles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <School size={20} />
              Auto-Écoles Affiliées
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                <p className="text-sm text-indigo-600 font-medium">Nombre d'auto-écoles</p>
                <p className="text-3xl font-bold text-indigo-900">
                  {user.schools?.length || 0}
                </p>
              </div>
            </div>

            {user.schools && user.schools.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium mb-3">Liste des auto-écoles :</p>
                {user.schools.map((schoolItem, index) => {
                  // Handle both string IDs and full objects
                  const isString = typeof schoolItem === 'string';
                  const schoolId = isString ? schoolItem : (schoolItem as any)._id;
                  
                  // Try to get full school details, fallback to generic name
                  const schoolDetail = user.schoolDetails?.get(schoolId);
                  const displayName = schoolDetail?.name || (isString ? `École ${index + 1}` : (schoolItem as any).name);
                  
                  return (
                    <div
                      key={schoolId}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                    >
                      <Building2 size={18} className="text-indigo-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-900">{displayName}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 bg-gray-50 rounded-lg">
                <Building2 size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Aucune auto-école affiliée</p>
              </div>
            )}
          </div>

          {/* Rôle et Statut */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Rôle et Statut
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">
                  Rôle
                </label>
                <div className="px-4 py-3 bg-gray-50 rounded-lg">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      user.role === "SUPER_ADMIN"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-indigo-100 text-indigo-800"
                    }`}
                  >
                    {user.role === "SUPER_ADMIN" ? "Super Admin" : "Propriétaire"}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">
                  Statut
                </label>
                <div className="px-4 py-3 bg-gray-50 rounded-lg">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      user.status === "active"
                        ? "bg-green-100 text-green-800"
                        : user.status === "inactive"
                        ? "bg-gray-100 text-gray-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {user.status === "active"
                      ? "Actif"
                      : user.status === "inactive"
                      ? "Inactif"
                      : "Suspendu"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-gray-50 rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-600 mb-1">Créé le</p>
                <p className="text-gray-900 font-medium">{user.createdAt}</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Dernière connexion</p>
                <p className="text-gray-900 font-medium">{user.lastLogin || "Jamais"}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="primary"
              onClick={() => router.push(`/admin/users/${userId}/edit`)}
            >
              Modifier les informations
            </Button>
            <Button variant="secondary" link="/admin/users">
              Retour à la liste
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
