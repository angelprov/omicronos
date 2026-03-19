import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getNotificationsReadModel } from "@/lib/services/notifications/read-model";
import { getLocale } from "@/lib/i18n";
import { markAllNotificationsReadAction, markNotificationReadAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const locale = await getLocale();
  const { items, unreadCount } = await getNotificationsReadModel();

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Κέντρο ειδοποιήσεων" : "Notification center"}</CardTitle>
        <CardDescription>{locale === "el" ? `Μη αναγνωσμένες: ${unreadCount}` : `Unread: ${unreadCount}`}</CardDescription>
        <form action={markAllNotificationsReadAction} className="mt-3">
          <button className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">Mark all as read</button>
        </form>
      </Card>

      <div className="space-y-3">
        {items.length === 0 ? (
          <Card>
            <p className="text-sm text-zinc-500">No notifications yet.</p>
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-zinc-600">{item.body ?? ""}</p>
                  <p className="text-xs text-zinc-500">{item.type} • {item.createdAt.toLocaleString()}</p>
                </div>
                {item.readAt ? (
                  <span className="text-xs text-zinc-500">Read</span>
                ) : (
                  <form action={markNotificationReadAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="rounded-lg border border-zinc-300 px-2 py-1 text-xs">Mark read</button>
                  </form>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
