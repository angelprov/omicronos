import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";

export async function requireWorkspace() {
  const session = getSessionUser();

  const ws = await db.workspace.findUnique({ where: { id: session.workspaceId } });
  if (ws) return ws;

  return db.workspace.create({
    data: {
      id: session.workspaceId,
      name: "Agency OS Workspace",
      slug: "agency-os-workspace",
    },
  });
}

export async function ensureDefaultPipeline(workspaceId: string) {
  const existing = await db.pipeline.findFirst({
    where: { workspaceId, isDefault: true },
    include: { stages: { orderBy: { order: "asc" } } },
  });

  if (existing) return existing;

  return db.pipeline.create({
    data: {
      workspaceId,
      name: "Default Sales Pipeline",
      isDefault: true,
      stages: {
        create: [
          { key: "LEAD", name: "Lead", order: 1 },
          { key: "QUALIFIED", name: "Qualified", order: 2 },
          { key: "PROPOSAL", name: "Proposal", order: 3 },
          { key: "NEGOTIATION", name: "Negotiation", order: 4 },
          { key: "WON", name: "Won", order: 5 },
        ],
      },
    },
    include: { stages: { orderBy: { order: "asc" } } },
  });
}
