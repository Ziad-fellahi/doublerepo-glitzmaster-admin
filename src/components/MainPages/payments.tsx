"use client";

import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import { File, Eye, Download, Search, Filter } from "lucide-react";
import { useState } from "react";

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - replace with actual API call
  const payments = [...Array(10)].map((_, index) => ({
    id: index + 1,
    number: `PAY-${String(index + 1).padStart(6, "0")}`,
    school: `École Primaire Saint-Jean ${index + 1}`,
    amount: 249 + index * 50,
    status: index % 3 === 0 ? "paid" : index % 3 === 1 ? "pending" : "overdue",
    paidDate: "2024-08-28",
    dueDate: "2024-09-01",
  }));

  const statusLabels: Record<string, string> = {
    paid: "Payé",
    pending: "En attente",
    overdue: "En retard",
  };

  const statusColors: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    overdue: "bg-red-100 text-red-800",
  };

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.school.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === "all" || payment.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleExport = () => {
    // Implement CSV/PDF export
    console.log("Exporting payments...");
  };

  return (
    <section className="bg-white rounded-lg p-4 lg:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <TitleHeader
          title="Liste des paiements"
          subtitle="Gérez vos paiements avec notre plateforme"
        />
        <Button
          icon={<Download size={16} />}
          variant="secondary"
          size="md"
          onClick={handleExport}
        >
          Exporter
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un paiement..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          {[
            { key: "all", label: "Tous" },
            { key: "paid", label: "Payés" },
            { key: "pending", label: "En attente" },
            { key: "overdue", label: "En retard" },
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
        </div>
      </div>

      {/* Payments Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500">Chargement...</div>
        </div>
      ) : (
        <Table>
          <Table.Head>
            <Table.HeadCell>Numéro de paiement</Table.HeadCell>
            <Table.HeadCell>École</Table.HeadCell>
            <Table.HeadCell>Montant</Table.HeadCell>
            <Table.HeadCell>Statut du paiement</Table.HeadCell>
            <Table.HeadCell>Payé le</Table.HeadCell>
            <Table.HeadCell>Échéance</Table.HeadCell>
            <Table.HeadCell>Actions</Table.HeadCell>
          </Table.Head>
          <Table.Body>
            {filteredPayments.length === 0 ? (
              <Table.Row>
                <Table.Cell className="text-center py-8 text-gray-500">
                  Aucun paiement trouvé
                </Table.Cell>
              </Table.Row>
            ) : (
              filteredPayments.map((payment) => (
                <Table.Row key={payment.id} id={payment.id.toString()}>
                  <Table.Cell className="font-mono text-sm">
                    {payment.number}
                  </Table.Cell>
                  <Table.Cell>{payment.school}</Table.Cell>
                  <Table.Cell className="font-semibold">
                    {payment.amount} €
                  </Table.Cell>
                  <Table.Cell>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        statusColors[payment.status]
                      }`}
                    >
                      {statusLabels[payment.status]}
                    </span>
                  </Table.Cell>
                  <Table.Cell>{payment.paidDate}</Table.Cell>
                  <Table.Cell>{payment.dueDate}</Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-row gap-2">
                      <Button
                        icon={<File size={16} />}
                        size="sm"
                        variant="secondary"
                      >
                        Générer facture
                      </Button>
                      <Button
                        icon={<Eye size={16} />}
                        size="sm"
                        variant="ghost"
                      >
                        Voir
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      )}
    </section>
  );
}
