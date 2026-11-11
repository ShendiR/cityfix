import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getNotifications } from "@/lib/notifications";
import { markAllReadAction } from "./actions";

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await getNotifications(user.id);
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <main>
      <h1>Njoftimet</h1>

      {notifications.length === 0 ? (
        <p>Nuk keni njoftime.</p>
      ) : (
        <>
          {hasUnread && (
            <form action={markAllReadAction}>
              <button type="submit">Shëno të gjitha si të lexuara</button>
            </form>
          )}
          <ul className="notifications">
            {notifications.map((n) => (
              <li key={n.id} className={n.isRead ? "" : "unread"}>
                <Link href={`/reports/${n.reportId}`}>{n.message}</Link>
                <time dateTime={n.createdAt.toISOString()}>
                  {n.createdAt.toLocaleString("sq-AL")}
                </time>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
