import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createTicketCommentSchema } from "@/lib/validation/schemas";

type Params = Promise<{ ticketId: string }>;

export async function POST(request: Request, { params }: { params: Params }) {
  const workspace = await requireWorkspace();
  const { ticketId } = await params;

  const ticket = await db.ticket.findFirst({ where: { id: ticketId, workspaceId: workspace.id } });
  if (!ticket) return fail("Ticket not found", 404);

  const json = await request.json().catch(() => null);
  const parsed = createTicketCommentSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const comment = await db.ticketComment.create({
    data: {
      ticketId,
      body: parsed.data.body,
      authorId: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "TicketComment",
      entityId: comment.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(comment, { status: 201 });
}
