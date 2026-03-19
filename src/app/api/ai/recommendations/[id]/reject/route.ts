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

  const updated = await db.aIRecommendation.update({
    where: { id: recommendation.id },
    data: { status: "REJECTED" },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "AIRecommendation",
      entityId: updated.id,
      action: "rejected",
      changes: {},
    },
  });

  return ok(updated);
}
