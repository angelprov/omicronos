import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { buildContextPack } from "@/lib/services/ai/context-pack-builder";
import { generateRecommendations } from "@/lib/services/ai/recommendation-engine";

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as {
    scope?: "GLOBAL" | "CLIENT" | "PROJECT" | "DEAL" | "TICKET";
    scopeRefId?: string;
    objective?: string;
  };

  const scope = body.scope ?? "GLOBAL";
  const objective = body.objective?.trim() || "Improve execution velocity and reduce risk this week";

  const [openTasks, openTickets, staleDeals] = await Promise.all([
    db.task.count({
      where: {
        workspaceId: workspace.id,
        status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] },
      },
    }),
    db.ticket.count({
      where: {
        workspaceId: workspace.id,
        status: { in: ["OPEN", "TRIAGE", "IN_PROGRESS", "WAITING"] },
      },
    }),
    db.deal.count({
      where: {
        workspaceId: workspace.id,
        status: { in: ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION"] },
      },
    }),
  ]);

  const context = buildContextPack({
    scope,
    scopeRefId: body.scopeRefId,
    knownFacts: [
      `Open tasks: ${openTasks}`,
      `Open tickets: ${openTickets}`,
      `Active deals: ${staleDeals}`,
    ],
    activeRisks: [
      openTasks > 10 ? "Task load is high" : "Task load manageable",
      openTickets > 5 ? "Support queue pressure" : "Support queue stable",
    ],
    openActions: ["Prioritize top 3 actions", "Flag overdue commitments", "Propose follow-ups"],
  });

  const generated = generateRecommendations({ objective, context });

  const saved = await Promise.all(
    generated.map((item) =>
      db.aIRecommendation.create({
        data: {
          workspaceId: workspace.id,
          scope,
          scopeRefId: body.scopeRefId,
          title: item.title,
          rationale: item.rationale,
          actions: item.suggestedActions,
          confidence: item.confidence,
          status: "SUGGESTED",
        },
      }),
    ),
  );

  await Promise.all(
    saved.map((rec) =>
      db.aIMemory.create({
        data: {
          workspaceId: workspace.id,
          scope,
          scopeRefId: rec.id,
          memoryType: "recommendation_evidence",
          content: JSON.stringify(context.knownFacts),
          metadata: { recommendationId: rec.id },
        },
      }),
    ),
  );

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "AIRecommendation",
      entityId: saved[0]?.id ?? "bulk",
      action: "generated",
      changes: { scope, scopeRefId: body.scopeRefId, objective, count: saved.length },
    },
  });

  return ok(saved, { status: 201 });
}

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.aIRecommendation.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return ok(data);
}
