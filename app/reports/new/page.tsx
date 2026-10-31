import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import ReportForm from "./ReportForm";

export default async function NewReportPage() {
  await requireRole(["citizen"]);
  const categories = await getCategories();

  return (
    <main>
      <h1>Raporto një problem</h1>
      <ReportForm categories={categories} />
    </main>
  );
}
