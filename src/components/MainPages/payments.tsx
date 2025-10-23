import TitleHeader from "../TitleHeader";
import { Table } from "../Table";
import Button from "../Button";
import { File, Eye } from "lucide-react";

export default function PaymentsPage() {
  return (
    <section className="bg-white rounded-lg p-4 space-y-2">
      <TitleHeader
        title="Liste des paiments"
        subtitle="Gérez vos paiments avec notre plateforme"
      />

      <Table>
        <Table.Head>
          <Table.HeadCell>Numéro de paiment</Table.HeadCell>
          <Table.HeadCell>École</Table.HeadCell>
          <Table.HeadCell>Montant</Table.HeadCell>
          <Table.HeadCell>Statut du paiment</Table.HeadCell>
          <Table.HeadCell>Payé le</Table.HeadCell>
          <Table.HeadCell>Échéance</Table.HeadCell>
          <Table.HeadCell>Actions</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {[...Array(10)].map((_, index) => (
            <Table.Row key={index}>
              <Table.Cell>1</Table.Cell>
              <Table.Cell>École Primaire Saint-Jean</Table.Cell>
              <Table.Cell>249 €</Table.Cell>
              <Table.Cell>Payé</Table.Cell>
              <Table.Cell>2024-08-28</Table.Cell>
              <Table.Cell>2024-09-01</Table.Cell>
              <Table.Cell className="flex flex-row gap-2">
                <Button icon={<File size={16} />} size="sm">
                  Génerer le facture
                </Button>

                <Button icon={<Eye size={16} />} size="sm">
                  Voir le paiment
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </section>
  );
}
