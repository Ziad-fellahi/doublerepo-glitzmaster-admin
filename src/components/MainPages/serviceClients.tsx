import TitleHeader from "../TitleHeader";
import Button from "../Button";
import { Phone, Mail } from "lucide-react";
import Image from "next/image";

enum ContactStatus {
  New = "NEW",
  NoResponse = "NO_RESPONSE",
  InProcess = "IN_PROCESS",
  Completed = "COMPLETED",
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "NEW":
      return "bg-blue-100 text-blue-800 ";
    case ContactStatus.NoResponse:
      return "bg-red-100 text-red-800 ";
    case ContactStatus.Completed:
      return "bg-green-100 text-green-800 ";
    default:
      return "bg-gray-100 text-gray-800 ";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case ContactStatus.New:
      return "Nouveau";
    case ContactStatus.NoResponse:
      return "Sans réponse";
    case ContactStatus.InProcess:
      return "En cours";
    case ContactStatus.Completed:
      return "Résolu";
    default:
      return status;
  }
};

const getIssueLabel = (issue: string) => {
  switch (issue) {
    case "APP_ISSUE":
      return "Problème d'application";
    case "PAYMENT_ISSUE":
      return "Problème de paiement";
    case "ACCOUNT_ISSUE":
      return "Problème de compte";
    default:
      return issue;
  }
};

export default function ServiceClientsPage() {
  return (
    <section className="bg-white rounded-lg p-4 space-y-2">
      <TitleHeader
        title="Liste des service clients"
        subtitle="Gérez vos service clients avec notre plateforme"
      />
      {[...Array(10)].map((_, index) => (
        <div
          key={index}
          className="bg-white  rounded-lg border border-gray-200 d p-4 "
        >
          <div className="flex flex-col gap-2">
            {/* Header with status and date */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    "NEW"
                  )} whitespace-nowrap`}
                >
                  {getStatusLabel("NEW")}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-600  whitespace-nowrap">
                  {getIssueLabel("APP_ISSUE")}
                </span>
              </div>
              <div className="text-xs text-gray-500 ">2025-01-01</div>
            </div>

            {/* User info */}
            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-100  rounded-md p-2 w-fit">
              <div className="w-8 h-8 bg-blue-100  rounded-md flex items-center justify-center">
                <Image
                  width={32}
                  height={32}
                  src={`/placeHolders/school.svg`}
                  alt="avatar"
                  className="w-full h-full rounded-md"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900  capitalize">
                  Géne Gautier
                </span>
                <span className="text-xs text-gray-500 ">
                  gauthier@gmail.com
                </span>
              </div>
            </div>

            {true && (
              <div className="bg-gray-50  rounded-md p-2">
                <h3 className="text-sm font-medium text-orange-500 dark:text-orange-400 ">
                  Note : Résolu le 2025-01-01
                </h3>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap ">
              {/* appele eleve if tele */}

              <Button icon={<Phone size={16} />} variant="secondary" size="sm">
                Appeler
              </Button>

              <Button
                icon={<Mail size={16} />}
                variant="secondary"
                size="sm"
                type="button"
                link={`mailto:gauthier@gmail.com?subject=Réponse à votre demande de support&body=Bonjour, je vous réponds à votre demande de support.`}
              >
                Répondre par email
              </Button>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
