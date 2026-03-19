import { AuditTimeline } from "@/components/audit/audit-timeline";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();

  const [clients, auditItems] = await Promise.all([
    db.client.findMany({
      where: { workspaceId: workspace.id },
      include: {
        organization: true,
        _count: { select: { projects: true, tickets: true } },
        aiSummaries: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.auditLog.findMany({
      where: { workspaceId: workspace.id, entityType: { in: ["Client", "Project", "Ticket", "AIRecommendation"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Κέντρο ελέγχου πελατών" : "Client command center"}</CardTitle>
        <CardDescription>{locale === "el" ? "Υγεία πελάτη, ενεργή εργασία, φόρτος υποστήριξης και AI σύνοψη" : "Health, active work, support load, and AI account summary"}</CardDescription>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {clients.map((client) => (
          <Card key={client.id}>
            <div className="flex items-center justify-between">
              <CardTitle>{client.organization.name}</CardTitle>
              <span className="text-xs text-zinc-500">{client.health}</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-600">
              <p>Retainer: {client.retainerCents ? `€${(client.retainerCents / 100).toFixed(2)}` : "n/a"}</p>
              <p>Projects: {client._count.projects}</p>
              <p>Tickets: {client._count.tickets}</p>
            </div>
            <p className="mt-3 text-sm text-zinc-600">
              {client.aiSummaries[0]?.summary ?? "No AI summary yet. Generate first account summary in AI Workspace."}
            </p>
          </Card>
        ))}
      </div>

      <AuditTimeline title="Client timeline" items={auditItems} />
    </div>
  );
}
