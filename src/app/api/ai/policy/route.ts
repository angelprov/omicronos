import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

const POLICY_KEY = "default";

const fallbackPolicy = JSON.stringify(
  {
    lowRisk: "auto",
    mediumRisk: "approval",
    highRisk: "approval+audit",
  },
  null,
  2,
);

export async function GET() {
  const workspace = await requireWorkspace();
  const policy = await db.aIPolicy.findUnique({
    where: { workspaceId_name: { workspaceId: workspace.id, name: POLICY_KEY } },
  });

  return ok(policy?.content ?? fallbackPolicy);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as { content?: string };
  const content = body.content ?? fallbackPolicy;

  const policy = await db.aIPolicy.upsert({
    where: { workspaceId_name: { workspaceId: workspace.id, name: POLICY_KEY } },
    update: { content },
    create: { workspaceId: workspace.id, name: POLICY_KEY, content },
  });

  await db.aIEvent.create({
    data: {
      workspaceId: workspace.id,
      eventType: "ai.policy.updated",
      title: "AI policy updated",
      detail: "Default policy was changed",
    },
  });

  return ok(policy);
}
