import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const workspace = await requireWorkspace();
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) return ok([]);

  const [projects, tasks, tickets, organizations, deals, channels] = await Promise.all([
    db.project.findMany({
      where: { workspaceId: workspace.id, name: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { updatedAt: "desc" },
    }),
    db.task.findMany({
      where: { workspaceId: workspace.id, title: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { updatedAt: "desc" },
    }),
    db.ticket.findMany({
      where: { workspaceId: workspace.id, title: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { updatedAt: "desc" },
    }),
    db.organization.findMany({
      where: { workspaceId: workspace.id, name: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { updatedAt: "desc" },
    }),
    db.deal.findMany({
      where: { workspaceId: workspace.id, title: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { updatedAt: "desc" },
    }),
    db.chatChannel.findMany({
      where: { workspaceId: workspace.id, name: { contains: q, mode: "insensitive" } },
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const results = [
    ...projects.map((item) => ({ id: item.id, type: "Project", title: item.name, href: `/projects/${item.id}` })),
    ...tasks.map((item) => ({ id: item.id, type: "Task", title: item.title, href: "/projects" })),
    ...tickets.map((item) => ({ id: item.id, type: "Ticket", title: item.title, href: "/tickets" })),
    ...organizations.map((item) => ({ id: item.id, type: "Organization", title: item.name, href: "/crm" })),
    ...deals.map((item) => ({ id: item.id, type: "Deal", title: item.title, href: "/crm" })),
    ...channels.map((item) => ({ id: item.id, type: "Channel", title: `#${item.name}`, href: `/chat?channelId=${item.id}` })),
  ].slice(0, 15);

  return ok(results);
}
