import { AuditTimeline } from "@/components/audit/audit-timeline";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { ensureDefaultPipeline, requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import { createDealAction, createOrganizationAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function CrmPage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();
  const pipeline = await ensureDefaultPipeline(workspace.id);

  const [organizations, deals, auditItems] = await Promise.all([
    db.organization.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, take: 10 }),
    db.deal.findMany({
      where: { workspaceId: workspace.id },
      include: { organization: true, stage: true },
      orderBy: { updatedAt: "desc" },
      take: 25,
    }),
    db.auditLog.findMany({
      where: { workspaceId: workspace.id, entityType: { in: ["Organization", "Deal", "Contact", "Activity"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Pipeline CRM" : "CRM pipeline"}</CardTitle>
        <CardDescription>{locale === "el" ? "Ροή συμφωνιών με στάδια, γρήγορη προσθήκη και έλεγχο καθυστερήσεων" : "Deal flow with stage context, quick add, and stale follow-up focus"}</CardDescription>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Add organization</CardTitle>
          <form action={createOrganizationAction} className="mt-3 grid gap-2">
            <input name="name" placeholder="Company name" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
            <input name="website" placeholder="Website (optional)" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <input name="industry" placeholder="Industry (optional)" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Create organization</button>
          </form>
        </Card>

        <Card>
          <CardTitle>Add deal</CardTitle>
          <form action={createDealAction} className="mt-3 grid gap-2">
            <input name="title" placeholder="Deal title" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
            <select name="organizationId" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="">No organization linked</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
            <input name="valueCents" type="number" min={0} placeholder="Value in cents (e.g. 120000)" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Create deal in {pipeline.stages[0]?.name ?? "Lead"}</button>
          </form>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        {pipeline.stages.map((stage) => (
          <Card key={stage.id} className="min-h-72">
            <CardTitle>{stage.name}</CardTitle>
            <div className="mt-3 space-y-2">
              {deals
                .filter((d) => d.stageId === stage.id)
                .map((deal) => (
                  <div key={deal.id} className="rounded-lg border border-zinc-200 p-2">
                    <p className="text-sm font-medium">{deal.title}</p>
                    <p className="text-xs text-zinc-500">{deal.organization?.name ?? "Unlinked org"}</p>
                    <p className="text-xs text-zinc-500">{deal.valueCents ? `€${(deal.valueCents / 100).toFixed(2)}` : "No value yet"}</p>
                  </div>
                ))}
            </div>
          </Card>
        ))}
      </div>

      <AuditTimeline title="CRM timeline" items={auditItems} />
    </div>
  );
}
