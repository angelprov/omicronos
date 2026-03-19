import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const workspace = await requireWorkspace();
  const { searchParams } = new URL(request.url);
  const layer = searchParams.get("layer") ?? "short_term";

  const items = await db.aIMemory.findMany({
    where: { workspaceId: workspace.id, memoryType: layer },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return ok(items);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as {
    layer?: string;
    content?: string;
    scope?: "GLOBAL" | "CLIENT" | "PROJECT" | "DEAL" | "TICKET";
    scopeRefId?: string;
  };

  const item = await db.aIMemory.create({
    data: {
      workspaceId: workspace.id,
      memoryType: body.layer ?? "short_term",
      content: body.content ?? "",
      scope: body.scope ?? "GLOBAL",
      scopeRefId: body.scopeRefId,
    },
  });

  return ok(item, { status: 201 });
}
