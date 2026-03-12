import { Suspense } from "react";
import PaymentsPage from "@/components/MainPages/payments";

export const dynamic = "force-dynamic";

export default function Payments() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>}>
      <PaymentsPage />
    </Suspense>
  );
}
