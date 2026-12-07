import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { roleLabels } from "@/lib/labels";
import { ROLES, getAllUsers } from "@/lib/users";
import { updateRole } from "./actions";

const messages: Record<string, { text: string; ok: boolean }> = {
  ok: { text: "Roli u ndryshua me sukses.", ok: true },
  self: { text: "Nuk mund ta ndryshoni rolin tuaj.", ok: false },
  last_admin: {
    text: "Duhet të mbetet të paktën një administrator.",
    ok: false,
  },
  not_found: { text: "Përdoruesi nuk ekziston.", ok: false },
  invalid: { text: "Kërkesë e pavlefshme.", ok: false },
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const admin = await requireRole(["admin"]);
  const { msg } = await searchParams;
  const users = await getAllUsers();

  const message =
    msg && Object.hasOwn(messages, msg) ? messages[msg] : undefined;

  return (
    <main className="wide">
      <h1>Përdoruesit dhe rolet</h1>
      <p>
        <Link href="/admin" className="back">
          ← Kthehu te paneli
        </Link>
      </p>

      {message &&
        (message.ok ? (
          <p role="status" className="notice">
            {message.text}
          </p>
        ) : (
          <p role="alert">{message.text}</p>
        ))}

      <table>
        <thead>
          <tr>
            <th>Emri</th>
            <th>Emaili</th>
            <th>Roli</th>
            <th>Regjistruar</th>
            <th>Ndrysho rolin</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>
                <span className={`badge badge-${u.role}`}>
                  {roleLabels[u.role]}
                </span>
              </td>
              <td>{u.createdAt.toLocaleDateString("sq-AL")}</td>
              <td>
                {u.id === admin.id ? (
                  <span className="muted">Ky jeni ju</span>
                ) : (
                  <form action={updateRole} className="inline-form">
                    <input type="hidden" name="userId" value={u.id} />
                    <select
                      name="role"
                      defaultValue={u.role}
                      aria-label="Roli i ri"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {roleLabels[r]}
                        </option>
                      ))}
                    </select>
                    <button type="submit">Ruaj</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
