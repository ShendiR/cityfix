import { requireRole } from "@/lib/auth";

export default async function AdminPage() {
  const user = await requireRole(["admin"]);

  return (
    <main>
      <h1>Paneli i administratorit</h1>
      <p>Mirë se vini, {user.fullName}.</p>
    </main>
  );
}
