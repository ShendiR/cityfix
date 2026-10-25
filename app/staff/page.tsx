import { requireRole } from "@/lib/auth";

export default async function StaffPage() {
  const user = await requireRole(["staff", "admin"]);

  return (
    <main>
      <h1>Paneli i stafit</h1>
      <p>Mirë se vini, {user.fullName}.</p>
    </main>
  );
}
