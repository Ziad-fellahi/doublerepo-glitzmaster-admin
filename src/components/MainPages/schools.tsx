"use client";

import TitleHeader from "../TitleHeader";
import SchoolCard from "../SchoolCard";
import Button from "../Button";
import { Plus, Search, Download, Filter, Grid3x3, List, TrendingUp, Users, CreditCard, MapPin, School } from "lucide-react";
import { useState } from "react";

interface School {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  status: "active" | "inactive" | "suspended";
  students: number;
  payments: number;
  revenue: number;
  region: string;
  createdAt: string;
}

export default function SchoolsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [regionFilter, setRegionFilter] = useState<string>("all");

  // Mock data - replace with actual API call
  const schools: School[] = [...Array(10)].map((_, index) => ({
    id: index + 1,
    name: `Auto École ${index === 0 ? "Govo Ermont" : `Saint-Jean ${index}`}`,
    address: `123 Rue de la Paix, ${75000 + index} Paris`,
    phone: `01 ${20 + index} ${30 + index} ${40 + index} ${50 + index}`,
    email: `contact@ecole${index + 1}.fr`,
    website: `https://ecole${index + 1}.fr`,
    status: index % 3 === 0 ? "active" : index % 3 === 1 ? "inactive" : "suspended",
    students: 50 + index * 10,
    payments: 120 + index * 15,
    revenue: 15000 + index * 2000,
    region: index % 3 === 0 ? "Île-de-France" : index % 3 === 1 ? "Provence" : "Auvergne",
    createdAt: `2024-${String((index % 12) + 1).padStart(2, "0")}-15`,
  }));

  const filteredSchools = schools.filter((school) => {
    const matchesSearch =
      school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedFilter === "all" || school.status === selectedFilter;
    const matchesRegion = regionFilter === "all" || school.region === regionFilter;
    return matchesSearch && matchesStatus && matchesRegion;
  });

  // Statistics
  const totalSchools = schools.length;
  const activeSchools = schools.filter((s) => s.status === "active").length;
  const totalStudents = schools.reduce((sum, s) => sum + s.students, 0);
  const totalRevenue = schools.reduce((sum, s) => sum + s.revenue, 0);

  const uniqueRegions = Array.from(new Set(schools.map((s) => s.region)));

  const handleExport = () => {
    // Implement CSV/PDF export
    console.log("Exporting schools...");
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg p-4 lg:p-6">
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
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Écoles</span>
              <School size={20} className="text-blue-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{totalSchools}</span>
              <span className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp size={12} />
                +12%
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Écoles Actives</span>
              <Users size={20} className="text-green-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{activeSchools}</span>
              <span className="text-xs text-gray-500">
                {Math.round((activeSchools / totalSchools) * 100)}%
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Étudiants</span>
              <Users size={20} className="text-purple-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">{totalStudents.toLocaleString()}</span>
              <span className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp size={12} />
                +8%
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Revenus Total</span>
              <CreditCard size={20} className="text-orange-600" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">€{totalRevenue.toLocaleString()}</span>
              <span className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp size={12} />
                +15%
              </span>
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
                placeholder="Rechercher par nom, adresse, email..."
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
            {[
              { key: "all", label: "Toutes" },
              { key: "active", label: "Actives" },
              { key: "inactive", label: "Inactives" },
              { key: "suspended", label: "Suspendues" },
            ].map((filter) => (
              <Button
                key={filter.key}
                size="sm"
                onClick={() => setSelectedFilter(filter.key)}
                variant={selectedFilter === filter.key ? "primary" : "secondary"}
              >
                {filter.label}
              </Button>
            ))}
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Toutes les régions</option>
              {uniqueRegions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {filteredSchools.length} école{filteredSchools.length > 1 ? "s" : ""} trouvée{filteredSchools.length > 1 ? "s" : ""}
      </div>

      {/* Schools List/Grid */}
      {isLoading ? (
        <div className="bg-white rounded-lg p-12 flex items-center justify-center">
          <div className="text-gray-500">Chargement...</div>
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="bg-white rounded-lg p-12 flex flex-col items-center justify-center text-center">
          <MapPin size={48} className="text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg mb-2">Aucune école trouvée</p>
          <p className="text-gray-400 text-sm mb-4">
            {searchQuery || selectedFilter !== "all" || regionFilter !== "all"
              ? "Essayez de modifier vos filtres de recherche"
              : "Commencez par ajouter une école"}
          </p>
          {!searchQuery && selectedFilter === "all" && regionFilter === "all" && (
            <Button icon={<Plus size={16} />} variant="primary" size="md">
              Ajouter une École
            </Button>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "flex flex-col gap-2"}>
          {filteredSchools.map((school) => (
            <SchoolCard key={school.id} school={school} />
          ))}
        </div>
      )}
    </section>
  );
}
