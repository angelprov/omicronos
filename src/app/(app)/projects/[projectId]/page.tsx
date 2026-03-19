import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { createProjectTaskAction, updateTaskStatusAction } from "./actions";

export const dynamic = "force-dynamic";

const columns: Array<{ key: "TODO" | "IN_PROGRESS" | "BLOCKED" | "REVIEW" | "DONE"; label: string }> = [
  { key: "TODO", label: "TODO" },
  { key: "IN_PROGRESS", label: "IN PROGRESS" },
  { key: "BLOCKED", label: "BLOCKED" },
  { key: "REVIEW", label: "REVIEW" },
  { key: "DONE", label: "DONE" },
];

export default async function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const workspace = await requireWorkspace();
  const { projectId } = await params;

  const project = await db.project.findFirst({
    where: { id: projectId, workspaceId: workspace.id },
    include: {
      client: { include: { organization: true } },
      tasks: { orderBy: { updatedAt: "desc" } },
      tickets: { orderBy: { updatedAt: "desc" }, take: 10 },
      milestones: { orderBy: { order: "asc" } },
    },
  });

  if (!project) {
    return (
      <Card>
        <CardTitle>Project not found</CardTitle>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{project.name}</CardTitle>
        <CardDescription>
          {project.client.organization.name} • {project.status} • {project.dueDate ? `Due ${project.dueDate.toLocaleDateString()}` : "No due date"}
        </CardDescription>
      </Card>

      <Card>
        <CardTitle>Quick add task</CardTitle>
        <form action={createProjectTaskAction} className="mt-3 flex gap-2">
          <input type="hidden" name="projectId" value={project.id} />
          <input name="title" placeholder="Task title" className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm" required />
          <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Add</button>
        </form>
      </Card>

      <div className="grid gap-4 xl:grid-cols-5">
        {columns.map((column) => (
          <Card key={column.key}>
            <CardTitle>{column.label}</CardTitle>
            <div className="mt-3 space-y-2">
              {project.tasks
                .filter((task) => task.status === column.key)
                .map((task) => (
                  <div key={task.id} className="rounded-lg border border-zinc-200 p-2 text-sm">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-zinc-500">{task.priority}</p>
                    <form action={updateTaskStatusAction} className="mt-2 grid grid-cols-2 gap-1">
                      <input type="hidden" name="taskId" value={task.id} />
                      <input type="hidden" name="projectId" value={project.id} />
                      {columns
                        .filter((c) => c.key !== column.key)
                        .slice(0, 2)
                        .map((target) => (
                          <button
                            key={target.key}
                            name="status"
                            value={target.key}
                            className="rounded border border-zinc-300 px-2 py-1 text-[10px] text-zinc-600"
                          >
                            → {target.label}
                          </button>
                        ))}
                    </form>
                  </div>
                ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Milestones</CardTitle>
          <div className="mt-3 space-y-2 text-sm">
            {project.milestones.length === 0 ? (
              <p className="text-zinc-500">No milestones yet</p>
            ) : (
              project.milestones.map((ms) => (
                <div key={ms.id} className="rounded-lg border border-zinc-200 p-2">
                  {ms.title}
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>Linked tickets</CardTitle>
          <div className="mt-3 space-y-2 text-sm">
            {project.tickets.length === 0 ? (
              <p className="text-zinc-500">No linked tickets</p>
            ) : (
              project.tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-lg border border-zinc-200 p-2">
                  <p className="font-medium">{ticket.title}</p>
                  <p className="text-xs text-zinc-500">{ticket.status} • {ticket.urgency}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
