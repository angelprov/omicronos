import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/permissions";

type Params = Promise<{ id: string }>;

export async function POST(_: Request, { params }: { params: Params }) {
  const denied = requirePermission("ai.approve");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const { id } = await params;

  const recommendation = await db.aIRecommendation.findFirst({
    where: { id, workspaceId: workspace.id },
  });

  if (!recommendation) return fail("Recommendation not found", 404);

  const actions = Array.isArray(recommendation.actions)
    ? recommendation.actions.map((a) => String(a))
    : [];

  // Medium/high confidence recommendations require explicit approval (this endpoint).
  // On approval, convert suggested actions into operational tasks.
  for (const action of actions) {
    await db.task.create({
      data: {
        workspaceId: workspace.id,
        title: `AI: ${action}`,
        description: `Generated from recommendation ${recommendation.id}`,
        priority: recommendation.confidence >= 0.85 ? "HIGH" : "MEDIUM",
        createdById: process.env.MVP_USER_ID ?? "owner_seed",
      },
    });
  }

  const updated = await db.aIRecommendation.update({
    where: { id: recommendation.id },
    data: { status: "APPROVED" },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "AIRecommendation",
      entityId: updated.id,
      action: "approved",
      changes: { actionsCreated: actions.length },
    },
  });

  return ok(updated);
}
