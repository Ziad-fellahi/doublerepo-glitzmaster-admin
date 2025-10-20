import Image from "next/image";
import Button from "./Button";
import { Eye, Edit, Lock, MailIcon } from "lucide-react";
import ActionGroupButton from "./ButtonGroups";

export default function SchoolCard() {
  return (
    <div className="bg-gray-50 rounded-md p-4 shadow-xs flex lg:flex-row gap-2 lg:items-center justify-between flex-col">
      <Image
        src="/placeHolders/school.svg"
        alt=""
        width={80}
        height={80}
        className="rounded-md"
      />

      <div>
        <p className=" text-gray-500">Nom de l&apos;école</p>
        <p className="font-semibold">Govo Ermont</p>
      </div>

      <div>
        <p className=" text-gray-500">Adresse</p>
        <p className="font-semibold">123 Rue de la Paix, 75000 Paris</p>
      </div>

      <div>
        <p className=" text-gray-500">Téléphone</p>
        <p className="font-semibold">01 23 45 67 89</p>
      </div>

      <div>
        <p className=" text-gray-500">Contact Email</p>
        <p className="font-semibold">info@govoermont.fr</p>
      </div>

      <div>
        <p className=" text-gray-500">Site web</p>
        <p className="font-semibold">https://govoermont.fr</p>
      </div>

      <div>
        <p className=" text-gray-500">Status</p>
        <p className="font-semibold">Actif</p>
      </div>

      <div className="flex flex-row gap-2">
        <Button
          size="sm"
          icon={<Eye size={16} />}
          className="w-full"
          link="/school"
        >
          Voir
        </Button>
        <Button size="sm" icon={<Edit size={16} />} className="w-full">
          Modifier
        </Button>
        <ActionGroupButton
          actions={[
            {
              label: "Générer le access",
              variant: "success",
              icon: <MailIcon size={16} />,
              onClick: () => {
                console.log("Générer le QR Code");
              },
            },
            {
              label: "Bloquer",
              icon: <Lock size={16} />,
              onClick: () => {
                console.log("Bloquer");
              },
              variant: "danger",
            },
          ]}
        />
      </div>
    </div>
  );
}
