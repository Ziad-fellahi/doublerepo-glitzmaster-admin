import TitleHeader from "../TitleHeader";
import SchoolPaiment from "../SchoolPaiment";

export default function PaymentsPage() {
  return (
    <section className="bg-white rounded-lg p-4 space-y-2">
      <TitleHeader
        title="Liste des paiments"
        subtitle="Gérez vos paiments avec notre plateforme"
      />

      {[...Array(10)].map((_, index) => (
        <SchoolPaiment
          key={index}
          payment={{
            id: "PAY-001",
            schoolName: "École Primaire Saint-Jean",
            amount: 249,
            currency: "€",
            status: "paid",
            month: "SEPTEMBER",
            dueDate: "2024-09-01",
            paidDate: "2024-08-28",
          }}
        />
      ))}
    </section>
  );
}
