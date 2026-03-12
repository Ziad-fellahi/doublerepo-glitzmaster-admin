"use client";

import TitleHeader from "../TitleHeader";
import SchoolCard from "../SchoolCard";
import Button from "../Button";
import { Plus, Search, Download, Filter, Grid3x3, List, Users, CreditCard, MapPin, School as SchoolIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import Cookies from "js-cookie";

// Interface correspondant au schéma Mongoose du backend
interface School {
  _id: string;
  name: string;
  num_siret: string;
  adresse: string;
  ville: string;
  code_postal: string;
  plan_type: "ENGAGEMENT" | "SANS_ENGAGEMENT" | "NEED_TO_CONTACT";
  payment_status: "ACTIF" | "EN_ATTENTE" | "BLOQUÉ";
  sepaMandate: {
    rum: string | null;
    status: "PENDING" | "VALID" | "REVOKED";
  };
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

type SchoolStatusFilter = "all" | "ACTIF" | "EN_ATTENTE" | "BLOQUÉ";

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<SchoolStatusFilter>("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [villeFilter, setVilleFilter] = useState<string>("all");

  // Récupération des écoles depuis le backend NestJS
  useEffect(() => {
    const fetchSchools = async () => {
      const token = Cookies.get("token");

      if (!token) {
        setIsLoading(false);
        toast.error("Non autorisé", { description: "Veuillez vous connecter." });
        return;
      }

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/schools`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setSchools(data); 
        } else {
          toast.error("Erreur", { description: "Impossible de charger les écoles." });
        }
      } catch (error) {
        console.error("Erreur de fetch:", error);
        toast.error("Erreur réseau", { description: "Le serveur est injoignable." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchools();
  }, []); // Le tableau vide [] signifie que ça tourne 1 fois au chargement de la page

  // Filtrage des écoles
  const filteredSchools = schools.filter((school) => {
    const matchesSearch =
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.adresse.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.num_siret.includes(searchQuery);
      
    const matchesPaymentStatus = 
      paymentStatusFilter === "all" || school.payment_status === paymentStatusFilter;
    
    const matchesVille = villeFilter === "all" || school.ville === villeFilter;
    
    return matchesSearch && matchesPaymentStatus && matchesVille;
  });

  // Statistiques calculées depuis les données
  const totalSchools = schools.length;
  const activeSchools = schools.filter(s => s.payment_status === "ACTIF").length;
  const pendingSchools = schools.filter(s => s.payment_status === "EN_ATTENTE").length;
  const blockedSchools = schools.filter(s => s.payment_status === "BLOQUÉ").length;

  // Listes uniques pour les filtres
  const uniqueVilles = Array.from(new Set(schools.map((s) => s.ville).filter(Boolean)));

  const handleExport = () => {
    toast("Exportation", { description: "Fonctionnalité d'exportation à venir." });
  };

  const getStatCardClass = (filter: SchoolStatusFilter, baseClass: string, activeClass: string) => {
    const isDefaultTotalActive = paymentStatusFilter === "all" && filter === "all";
    const isExplicitFilterActive = paymentStatusFilter !== "all" && paymentStatusFilter === filter;
    const isActive = isDefaultTotalActive || isExplicitFilterActive;

    if (isActive) {
      return `${baseClass} ${activeClass} scale-105 border-2 shadow-inner`;
    }

    if (paymentStatusFilter === "all") {
      return filter === "all"
        ? `${baseClass} hover:-translate-y-1 hover:shadow-lg`
        : `${baseClass} opacity-80 grayscale-[0.15] hover:-translate-y-1 hover:shadow-lg`;
    }

    return `${baseClass} opacity-75 grayscale-[0.2] hover:-translate-y-1 hover:shadow-lg`;
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <TitleHeader
            title="Gestion des Auto-Écoles"
            subtitle="Ajoutez des Auto-Écoles, filtrez par statut et ville, puis consultez les détails et modifiez les informations"
          />
          <div className="flex gap-2">
            <Button link="/schools/new" icon={<Plus size={16} />} variant="primary" size="md">
              Ajouter une Auto-École
            </Button>
            <Button icon={<Download size={16} />} variant="secondary" size="md" onClick={handleExport}>
              Exporter
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <button
            type="button"
            onClick={() => setPaymentStatusFilter("all")}
            className={getStatCardClass(
              "all",
              "p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-blue-500 shadow-[0_0_15px_-3px_rgba(59,130,246,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-blue-600 shadow-sm"><SchoolIcon size={20}/></div>
            <div>
              <p className="text-xs text-blue-700 font-bold uppercase">Total Auto-écoles</p>
              <p className="text-xl font-black text-blue-900">
                {isLoading ? "..." : totalSchools}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentStatusFilter("ACTIF")}
            className={getStatCardClass(
              "ACTIF",
              "p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-green-500 shadow-[0_0_15px_-3px_rgba(34,197,94,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-green-600 shadow-sm"><Users size={20}/></div>
            <div>
              <p className="text-xs text-green-700 font-bold uppercase">Auto-Écoles actives</p>
              <p className="text-xl font-black text-green-900">
                {isLoading ? "..." : activeSchools}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentStatusFilter("EN_ATTENTE")}
            className={getStatCardClass(
              "EN_ATTENTE",
              "p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-yellow-500 shadow-[0_0_15px_-3px_rgba(234,179,8,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-yellow-600 shadow-sm"><Users size={20}/></div>
            <div>
              <p className="text-xs text-yellow-700 font-bold uppercase">En attente</p>
              <p className="text-xl font-black text-yellow-900">
                {isLoading ? "..." : pendingSchools}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentStatusFilter("BLOQUÉ")}
            className={getStatCardClass(
              "BLOQUÉ",
              "p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4 text-left transition-all duration-200 cursor-pointer",
              "border-red-500 shadow-[0_0_15px_-3px_rgba(239,68,68,0.45)]"
            )}
          >
            <div className="p-2 bg-white rounded-lg text-red-600 shadow-sm"><CreditCard size={20}/></div>
            <div>
              <p className="text-xs text-red-700 font-bold uppercase">Bloquées</p>
              <p className="text-xl font-black text-red-900">
                {isLoading ? "..." : blockedSchools}
              </p>
            </div>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par nom, adresse, SIRET..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Button
                icon={<List size={16} />}
                size="sm"
                variant={viewMode === "list" ? "primary" : "secondary"}
                onClick={() => setViewMode("list")}
                title="Vue liste"
              />
              <Button
                icon={<Grid3x3 size={16} />}
                size="sm"
                variant={viewMode === "grid" ? "primary" : "secondary"}
                onClick={() => setViewMode("grid")}
                title="Vue grille"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-gray-500" />
              <span className="text-sm text-gray-600 font-medium">Ville:</span>
            </div>

            <select
              value={villeFilter}
              onChange={(e) => setVilleFilter(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Toutes les villes</option>
              {uniqueVilles.map((ville) => (
                <option key={ville} value={ville}>
                  {ville}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {!isLoading && `${filteredSchools.length} école${filteredSchools.length > 1 ? "s" : ""} trouvée${filteredSchools.length > 1 ? "s" : ""}`}
      </div>

      {/* Schools List/Grid */}
      {isLoading ? (
        <div className="bg-white rounded-lg p-12 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
          <div className="text-gray-500">Chargement de vos écoles...</div>
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="bg-white rounded-lg p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <MapPin size={48} className="text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg mb-2">Aucune école trouvée</p>
          <p className="text-gray-400 text-sm mb-4">
            {searchQuery || villeFilter !== "all" || paymentStatusFilter !== "all"
              ? "Essayez de modifier vos filtres de recherche"
              : "Commencez par ajouter votre première école"}
          </p>
          {!searchQuery && villeFilter === "all" && paymentStatusFilter === "all" && (
            <Button link="/schools/new" icon={<Plus size={16} />} variant="primary" size="md">
              Ajouter une Auto-École
            </Button>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "flex flex-col gap-2"}>
          {filteredSchools.map((school) => (
            <SchoolCard key={school._id} school={school} />
          ))}
        </div>
      )}
    </section>
  );
}