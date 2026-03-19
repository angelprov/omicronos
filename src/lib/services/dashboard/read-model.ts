import { startOfDay } from "date-fns";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function getDashboardReadModel() {
  const workspace = await requireWorkspace();
  const now = new Date();
  const todayStart = startOfDay(now);

  const [
    clients,
    tasksDueSoon,
    overdueTasksCount,
    deals,
    openTickets,
    projects,
    aiRecommendations,
  ] = await Promise.all([
    db.client.findMany({ where: { workspaceId: workspace.id }, include: { organization: true } }),
    db.task.findMany({
      where: {
        workspaceId: workspace.id,
        status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] },
      },
      include: { project: true },
      orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }],
      take: 12,
    }),
    db.task.count({
      where: {
        workspaceId: workspace.id,
        status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] },
        dueDate: { lt: now },
      },
    }),
    db.deal.findMany({
      where: { workspaceId: workspace.id },
      include: { organization: true, stage: true },
      orderBy: { updatedAt: "asc" },
      take: 8,
    }),
    db.ticket.count({
      where: { workspaceId: workspace.id, status: { in: ["OPEN", "TRIAGE", "IN_PROGRESS", "WAITING"] } },
    }),
    db.project.findMany({
      where: { workspaceId: workspace.id },
      include: { client: { include: { organization: true } }, tickets: true },
      orderBy: { updatedAt: "asc" },
      take: 15,
    }),
    db.aIRecommendation.findMany({
      where: { workspaceId: workspace.id, status: "SUGGESTED" },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const revenue = clients.reduce((sum, c) => sum + (c.retainerCents ?? 0), 0);
  const pipelineValue = deals.reduce((sum, d) => sum + (d.valueCents ?? 0), 0);
  const atRiskClients = clients.filter((c) => ["AT_RISK", "CRITICAL"].includes(c.health)).length;

  const taskQueue = tasksDueSoon.map((task) => ({
    id: task.id,
    title: task.title,
    project: task.project?.name ?? "No project",
    dueIn: task.dueDate ? task.dueDate.toLocaleString() : "No due date",
    priority: task.priority,
    status: task.status,
  }));

  const risks: Array<{ id: string; title: string; reason: string; severity: "HIGH" | "MEDIUM" | "LOW" }> = [];

  for (const project of projects) {
    const isOverdue = project.dueDate && project.dueDate < now && ["ACTIVE", "BLOCKED", "REVIEW"].includes(project.status);
    if (isOverdue) {
      risks.push({
        id: `project:${project.id}`,
        title: `${project.name} is overdue`,
        reason: `Project due date passed with status ${project.status}`,
        severity: project.status === "BLOCKED" ? "HIGH" : "MEDIUM",
      });
    }
  }

  for (const deal of deals) {
    const staleDays = Math.floor((now.getTime() - deal.updatedAt.getTime()) / (1000 * 60 * 60 * 24));
    if (staleDays >= 7 && deal.status !== "WON" && deal.status !== "LOST") {
      risks.push({
        id: `deal:${deal.id}`,
        title: `${deal.title} is stale`,
        reason: `No update in ${staleDays} days (${deal.stage.name})`,
        severity: staleDays >= 14 ? "HIGH" : "MEDIUM",
      });
    }
  }

  const todayTasks = taskQueue.filter((t) => {
    const parsed = new Date(t.dueIn);
    return !Number.isNaN(parsed.valueOf()) && parsed >= todayStart && parsed < new Date(todayStart.getTime() + 86400000);
  }).length;

  return {
    kpis: [
      { label: "Retainer Revenue", value: `€${(revenue / 100).toFixed(2)}` },
      { label: "Pipeline Value", value: `€${(pipelineValue / 100).toFixed(2)}` },
      { label: "Overdue Tasks", value: String(overdueTasksCount) },
      { label: "At-Risk Clients", value: String(atRiskClients) },
      { label: "Open Tickets", value: String(openTickets) },
      { label: "Tasks Due Today", value: String(todayTasks) },
    ],
    deals: deals.map((deal) => ({
      id: deal.id,
      company: deal.organization?.name ?? "Unlinked org",
      title: deal.title,
      stage: deal.stage.name,
      value: deal.valueCents ? deal.valueCents / 100 : 0,
      staleDays: Math.floor((now.getTime() - deal.updatedAt.getTime()) / (1000 * 60 * 60 * 24)),
    })),
    tasks: taskQueue,
    risks: risks.slice(0, 8),
    recommendations: aiRecommendations,
  };
}
