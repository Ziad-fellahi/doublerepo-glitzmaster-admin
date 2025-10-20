import Button from "./Button";
import { Mail } from "lucide-react";

const UserPaiment = () => {
  return (
    <div className="bg-gray-50 rounded-md p-4 shadow-xs flex  gap-2 lg:items-center justify-between flex-col lg:flex-row">
      <div className="flex flex-col ">
        <p className="font-semibold">SEPTEMBER</p>
        <p className="text-gray-500">249 €</p>
      </div>

      <p>Payé</p>

      <div className="flex flex-row gap-2">
        <Button size="sm" icon={<Mail size={16} />} variant="warning">
          Relancer la demande
        </Button>
      </div>
    </div>
  );
};

export default UserPaiment;
