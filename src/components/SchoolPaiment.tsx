import Button from "./Button";
import { Eye, File } from "lucide-react";

interface PaymentData {
  id: string;
  schoolName: string;
  amount: number;
  currency?: string;
  status: "paid" | "pending" | "overdue" | "cancelled";
  month: string;
  dueDate?: string;
  paidDate?: string;
}

interface SchoolPaimentProps {
  payment: PaymentData;
  onRemind?: () => void;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const SchoolPaiment = ({ payment }: SchoolPaimentProps) => {
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "paid":
        return <span className="text-green-600 font-medium">Payé</span>;
      case "pending":
        return <span className="text-yellow-600 font-medium">En attente</span>;
      case "overdue":
        return <span className="text-red-600 font-medium">En retard</span>;
      case "cancelled":
        return <span className="text-gray-600 font-medium">Annulé</span>;
      default:
        return <span className="text-gray-600 font-medium">{status}</span>;
    }
  };

  return (
    <div className="rounded-md p-4 flex flex-row gap-4 items-center justify-between bg-gray-50">
      {/* Payment ID and School Info */}
      <div className="flex flex-col min-w-[200px]">
        <p className="text-xs text-gray-500">{payment.id}</p>
        <p className="font-semibold text-lg">{payment.schoolName}</p>
      </div>

      {/* Amount */}
      <div className="flex flex-col items-end min-w-[100px]">
        <p className="text-xs text-gray-500">Montant</p>
        <p className="font-bold text-lg">
          {payment.amount} {payment.currency || "€"}
        </p>
      </div>

      {/* Status */}
      <div className="flex flex-col items-center min-w-[120px]">
        <p className="text-xs text-gray-500 mb-1">Statut</p>
        {getStatusDisplay(payment.status)}
      </div>

      <div className="flex flex-col items-start min-w-[120px]">
        <p className="text-xs text-gray-500 mb-1">Payé le</p>
        <p className="font-bold text-lg">{payment.paidDate}</p>
      </div>

      <div className="flex flex-col items-start min-w-[120px]">
        <p className="text-xs text-gray-500 mb-1">Échéance</p>
        <p className="font-bold text-lg">{payment.dueDate}</p>
      </div>

      {/* Actions */}
      <div className="flex flex-row gap-2">
        <Button icon={<File size={16} />} size="sm">
          Génerer le facture
        </Button>

        <Button icon={<Eye size={16} />} size="sm">
          Voir le paiment
        </Button>
      </div>
    </div>
  );
};

export default SchoolPaiment;
