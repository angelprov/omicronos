import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function GET() {
  const workspace = await requireWorkspace();

  const [events, audits, recs] = await Promise.all([
    db.aIEvent.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.auditLog.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.aIRecommendation.findMany({ where: { workspaceId: workspace.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  const stream = [
    ...events.map((e) => ({ at: e.createdAt, type: "ai_event", title: e.title, detail: e.detail ?? e.eventType })),
    ...audits.map((a) => ({ at: a.createdAt, type: "audit", title: `${a.entityType} ${a.action}`, detail: a.entityId })),
    ...recs.map((r) => ({ at: r.createdAt, type: "ai", title: r.title, detail: `${Math.round(r.confidence * 100)}% confidence` })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 40);

  return ok(stream);
}
