import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { getLocale } from "@/lib/i18n";
import { addTicketCommentAction, createTicketAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function TicketsPage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();

  const [tickets, projects, tasks] = await Promise.all([
    db.ticket.findMany({
      where: { workspaceId: workspace.id },
      include: {
        project: true,
        task: true,
        comments: { orderBy: { createdAt: "desc" }, take: 3 },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.project.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" } }),
    db.task.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, take: 100 }),
  ]);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Αιτήματα & εσωτερική επίλυση" : "Tickets & internal resolution"}</CardTitle>
        <CardDescription>{locale === "el" ? "Ουρά triage, ανάθεση υπεύθυνου και σημειώσεις επίλυσης για audit" : "Triage queue, owner assignment, and audit-ready closure notes"}</CardDescription>
      </Card>

      <Card>
        <CardTitle>Create ticket</CardTitle>
        <form action={createTicketAction} className="mt-3 grid gap-2 lg:grid-cols-2">
          <input name="title" placeholder="Ticket title" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
          <select name="urgency" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
          <select name="projectId" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            <option value="">No linked project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <select name="taskId" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            <option value="">No linked task</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
          <textarea name="description" placeholder="Description" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm lg:col-span-2" rows={3} />
          <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white lg:col-span-2">Create ticket</button>
        </form>
      </Card>

      <div className="space-y-3">
        {tickets.map((ticket) => (
          <Card key={ticket.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{ticket.title}</p>
                <p className="text-xs text-zinc-500">{ticket.id} • {ticket.status} • {ticket.urgency}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {ticket.project?.name ?? "No project"} • {ticket.task?.title ?? "No task"}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {ticket.comments.map((comment) => (
                <div key={comment.id} className="rounded-lg border border-zinc-200 p-2 text-sm text-zinc-700">
                  {comment.body}
                </div>
              ))}
            </div>

            <form action={addTicketCommentAction} className="mt-3 flex gap-2">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <input name="body" placeholder="Add comment..." className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
              <button className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">Post</button>
            </form>
          </Card>
        ))}
      </div>
    </div>
  );
}
