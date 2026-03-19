import Link from "next/link";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { getLocale, t } from "@/lib/i18n";

export async function NotificationBadge() {
  const workspace = await requireWorkspace();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";
  const locale = await getLocale();

  const unread = await db.notification.count({
    where: { workspaceId: workspace.id, userId, readAt: null },
  });

  return (
    <Link href="/notifications" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-600">
      {unread > 0 ? `${unread} ${t(locale, "alerts")}` : t(locale, "No alerts")}
    </Link>
  );
}
