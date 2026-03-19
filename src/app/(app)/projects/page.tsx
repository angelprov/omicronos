import Link from "next/link";
import { AuditTimeline } from "@/components/audit/audit-timeline";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import { createProjectAction, createTaskAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();

  const [clients, projects, tasks, auditItems] = await Promise.all([
    db.client.findMany({ where: { workspaceId: workspace.id }, include: { organization: true }, orderBy: { updatedAt: "desc" } }),
    db.project.findMany({
      where: { workspaceId: workspace.id },
      include: { client: { include: { organization: true } }, _count: { select: { tasks: true, tickets: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.task.findMany({ where: { workspaceId: workspace.id }, orderBy: { updatedAt: "desc" }, take: 10, include: { project: true } }),
    db.auditLog.findMany({
      where: { workspaceId: workspace.id, entityType: { in: ["Project", "Task", "Milestone", "Ticket"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Έργα" : "Projects"}</CardTitle>
        <CardDescription>{locale === "el" ? "Εκτέλεση με ορόσημα, εργασίες, εξαρτήσεις και συνδεδεμένο context" : "Execution layer with milestones, tasks, dependencies, and context links"}</CardDescription>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Create project</CardTitle>
          <form action={createProjectAction} className="mt-3 grid gap-2">
            <input name="name" required placeholder="Project name" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <select name="clientId" required className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="">Select client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.organization.name}
                </option>
              ))}
            </select>
            <input name="dueDate" type="datetime-local" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Create project</button>
          </form>
        </Card>

        <Card>
          <CardTitle>Quick add task</CardTitle>
          <form action={createTaskAction} className="mt-3 grid gap-2">
            <input name="title" required placeholder="Task title" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
            <select name="projectId" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <select name="priority" className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
              <option value="LOW">LOW</option>
            </select>
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Create task</button>
          </form>
        </Card>
      </div>

      <div className="space-y-3">
        {projects.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`}>
            <Card className="transition hover:border-zinc-400">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{project.name}</p>
                  <p className="text-xs text-zinc-500">{project.client.organization.name}</p>
                  <p className="text-xs text-zinc-500">{project._count.tasks} tasks • {project._count.tickets} tickets</p>
                </div>
                <div className="text-right text-xs text-zinc-500">
                  <p>{project.status}</p>
                  <p>{project.dueDate ? `Due ${project.dueDate.toLocaleDateString()}` : "No due date"}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardTitle>Latest tasks</CardTitle>
        <div className="mt-3 space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-lg border border-zinc-200 p-2 text-sm">
              <p className="font-medium">{task.title}</p>
              <p className="text-xs text-zinc-500">{task.project?.name ?? "No project"} • {task.status} • {task.priority}</p>
            </div>
          ))}
        </div>
      </Card>

      <AuditTimeline title="Project timeline" items={auditItems} />
    </div>
  );
}
