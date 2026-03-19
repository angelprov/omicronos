import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

const MODE_MEMORY_TYPE = "operator_mode";

export async function GET() {
  const workspace = await requireWorkspace();
  const mode = await db.aIMemory.findFirst({
    where: { workspaceId: workspace.id, scope: "GLOBAL", memoryType: MODE_MEMORY_TYPE },
    orderBy: { createdAt: "desc" },
  });

  return ok({ mode: mode?.content ?? "Advisor", options: ["Advisor", "Closer", "Delivery Manager", "Risk Sentinel"] });
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as { mode?: string };
  const mode = body.mode ?? "Advisor";

  await db.aIMemory.create({
    data: {
      workspaceId: workspace.id,
      scope: "GLOBAL",
      memoryType: MODE_MEMORY_TYPE,
      content: mode,
      metadata: { source: "api/ai/mode" },
    },
  });

  return ok({ mode });
}
