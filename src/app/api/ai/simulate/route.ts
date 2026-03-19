import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as {
    prioritizeClientId?: string;
    priceIncreasePct?: number;
    automationBoostPct?: number;
  };

  const [clients, deals, tasks] = await Promise.all([
    db.client.findMany({ where: { workspaceId: workspace.id } }),
    db.deal.findMany({ where: { workspaceId: workspace.id } }),
    db.task.findMany({ where: { workspaceId: workspace.id, status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] } } }),
  ]);

  const currentRevenue = clients.reduce((sum, c) => sum + (c.retainerCents ?? 0), 0) / 100;
  const pipeline = deals.reduce((sum, d) => sum + (d.valueCents ?? 0), 0) / 100;
  const workload = tasks.length;

  const priceIncrease = (body.priceIncreasePct ?? 0) / 100;
  const automationBoost = (body.automationBoostPct ?? 0) / 100;
  const projectedRevenue = currentRevenue * (1 + priceIncrease);
  const projectedPipelineClose = pipeline * (0.25 + automationBoost);
  const projectedWorkload = Math.max(0, workload - Math.round(workload * automationBoost));

  return ok({
    current: { revenue: currentRevenue, pipeline, workload },
    projected: {
      revenue: Number(projectedRevenue.toFixed(2)),
      expectedClosedPipeline: Number(projectedPipelineClose.toFixed(2)),
      workload: projectedWorkload,
      prioritizedClientId: body.prioritizeClientId ?? null,
    },
  });
}
