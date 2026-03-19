import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createContactSchema } from "@/lib/validation/schemas";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.contact.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: { organization: true },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createContactSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const contact = await db.contact.create({
    data: {
      workspaceId: workspace.id,
      ...parsed.data,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Contact",
      entityId: contact.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(contact, { status: 201 });
}
