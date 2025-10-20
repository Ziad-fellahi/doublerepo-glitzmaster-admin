import TitleHeader from "../TitleHeader";
import SchoolCard from "../SchoolCard";

export default function SchoolsPage() {
  return (
    <section className="bg-white rounded-lg p-4 space-y-2">
      <TitleHeader
        title="Liste des écoles"
        subtitle="Gérez vos écoles avec notre plateforme"
      />

      <div className="flex flex-col gap-2 pb-20">
        {[...Array(10)].map((_, index) => (
          <SchoolCard key={index} />
        ))}
      </div>
    </section>
  );
}
