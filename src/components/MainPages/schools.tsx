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

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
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
        const response = await fetch("http://localhost:4000/api/schools", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setSchools(data); // On met les écoles dans le state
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

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg p-4 lg:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <TitleHeader
            title="Gestion des Écoles"
            subtitle="Gérez vos écoles avec notre plateforme"
          />
          <div className="flex gap-2">
            <Button link="/schools/new" icon={<Plus size={16} />} variant="primary" size="md">
              Ajouter une École
            </Button>
            <Button icon={<Download size={16} />} variant="secondary" size="md" onClick={handleExport}>
              Exporter
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-linear-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Écoles</span>
              <SchoolIcon size={20} className="text-blue-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{isLoading ? "-" : totalSchools}</span>
            </div>
          </div>

          <div className="bg-linear-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Écoles Actives</span>
              <Users size={20} className="text-green-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{isLoading ? "-" : activeSchools}</span>
            </div>
          </div>

          <div className="bg-linear-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">En Attente</span>
              <Users size={20} className="text-purple-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{isLoading ? "-" : pendingSchools}</span>
            </div>
          </div>

          <div className="bg-linear-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Bloquées</span>
              <CreditCard size={20} className="text-orange-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{isLoading ? "-" : blockedSchools}</span>
            </div>
          </div>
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
              <span className="text-sm text-gray-600 font-medium">Filtres:</span>
            </div>
            
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="ACTIF">Actif</option>
              <option value="EN_ATTENTE">En Attente</option>
              <option value="BLOQUÉ">Bloqué</option>
            </select>
            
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
              Ajouter une École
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