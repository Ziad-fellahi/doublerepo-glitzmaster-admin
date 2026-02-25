"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";


export default function NewSchoolPage() {
const router = useRouter();
  const [loading, setLoading] = useState(false);

  // 2. La fonction de connexion au Backend
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("http://localhost:3000/api/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert("École créée !");
        router.push("/schools"); // Redirige vers la liste
      } else {
        alert("Erreur lors de la création");
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
    } finally {
      setLoading(false);
    }
  };
    
  return (
    <section className="space-y-6">
      <div className="bg-white rounded-lg p-4 lg:p-6">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Ajouter une ecole
            </h1>
            <p className="text-sm text-gray-500">
              Creez une nouvelle auto-ecole dans la plateforme.
            </p>
          </div>
          <Button link="/schools" variant="secondary" size="sm">
            Retour
          </Button>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="name">
              Nom de l'ecole
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Auto Ecole Govo"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="siret">
              Numero SIRET
            </label>
            <input
              id="siret"
              name="num_siret"
              type="text"
              placeholder="123 456 789 00012"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="contact@ecole.fr"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="phone">
              Telephone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="01 23 45 67 89"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="address">
              Adresse
            </label>
            <input
              id="address"
              name="address"
              type="text"
              placeholder="123 Rue de la Paix, 75000 Paris"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="Ville">
              Ville
            </label>
            <input
              id="Ville"
              name="Ville"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >

            </input>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700" htmlFor="plan">
              Plan
            </label>
            <select
              id="plan"
              name="plan_type"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ENGAGEMENT">Engagement</option>
              <option value="SANS_ENGAGEMENT">Sans engagement</option>
              <option value="NEED_TO_CONTACT">Besoin de contact</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-2 pt-2">
            <Button type="submit" variant="primary" size="md">
              Enregistrer
            </Button>
            <Button link="/schools" variant="secondary" size="md">
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
