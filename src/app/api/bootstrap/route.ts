import { ok } from "@/lib/api/response";
import { db } from "@/lib/db";

export async function POST() {
  const role = await db.role.upsert({
    where: { key: "owner" },
    update: {},
    create: { key: "owner", name: "Owner", permissions: { all: true } },
  });

  const workspace = await db.workspace.upsert({
    where: { slug: "agency-os-workspace" },
    update: {},
    create: { id: process.env.MVP_WORKSPACE_ID ?? "ws_seed", name: "Agency OS Workspace", slug: "agency-os-workspace" },
  });

  const user = await db.user.upsert({
    where: { email: process.env.MVP_USER_EMAIL ?? "owner@agencyos.local" },
    update: {},
    create: {
      id: process.env.MVP_USER_ID ?? "owner_seed",
      email: process.env.MVP_USER_EMAIL ?? "owner@agencyos.local",
      name: process.env.MVP_USER_NAME ?? "Owner",
    },
  });

  await db.userWorkspace.upsert({
    where: { userId_workspaceId: { userId: user.id, workspaceId: workspace.id } },
    update: { roleId: role.id },
    create: { userId: user.id, workspaceId: workspace.id, roleId: role.id },
  });

  return ok({ workspaceId: workspace.id, userId: user.id, role: role.key });
}
