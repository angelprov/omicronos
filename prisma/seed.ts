import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const role = await prisma.role.upsert({
    where: { key: "owner" },
    update: {},
    create: { key: "owner", name: "Owner", permissions: { all: true } },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "agency-os-workspace" },
    update: {},
    create: { id: "ws_seed", slug: "agency-os-workspace", name: "Agency OS Workspace" },
  });

  const user = await prisma.user.upsert({
    where: { email: "owner@agencyos.local" },
    update: {},
    create: { id: "owner_seed", email: "owner@agencyos.local", name: "Owner" },
  });

  await prisma.userWorkspace.upsert({
    where: { userId_workspaceId: { userId: user.id, workspaceId: workspace.id } },
    update: { roleId: role.id },
    create: { userId: user.id, workspaceId: workspace.id, roleId: role.id },
  });

  const pipeline = await prisma.pipeline.upsert({
    where: { id: "pipeline_seed" },
    update: {},
    create: { id: "pipeline_seed", workspaceId: workspace.id, name: "Default Sales Pipeline", isDefault: true },
  });

  const stages = [
    { id: "stg_lead", key: "LEAD", name: "Lead", order: 1 },
    { id: "stg_qualified", key: "QUALIFIED", name: "Qualified", order: 2 },
    { id: "stg_proposal", key: "PROPOSAL", name: "Proposal", order: 3 },
    { id: "stg_negotiation", key: "NEGOTIATION", name: "Negotiation", order: 4 },
    { id: "stg_won", key: "WON", name: "Won", order: 5 },
  ] as const;

  for (const stage of stages) {
    await prisma.pipelineStage.upsert({
      where: { id: stage.id },
      update: {},
      create: { ...stage, pipelineId: pipeline.id },
    });
  }

  const org = await prisma.organization.upsert({
    where: { id: "org_aegean" },
    update: {},
    create: {
      id: "org_aegean",
      workspaceId: workspace.id,
      name: "Aegean Legal",
      website: "https://example.com",
      industry: "Legal",
    },
  });

  const client = await prisma.client.upsert({
    where: { organizationId: org.id },
    update: {},
    create: {
      workspaceId: workspace.id,
      organizationId: org.id,
      serviceMix: ["Web Design", "SEO"],
      retainerCents: 120000,
      billingStatus: "active",
      health: "WATCH",
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "proj_seed" },
    update: {},
    create: {
      id: "proj_seed",
      workspaceId: workspace.id,
      clientId: client.id,
      name: "Website Revamp",
      status: "ACTIVE",
      tags: ["delivery"],
    },
  });

  await prisma.automation.upsert({
    where: { id: "auto_weekly_summary" },
    update: {},
    create: {
      id: "auto_weekly_summary",
      workspaceId: workspace.id,
      name: "Weekly operator summary",
      triggerType: "SCHEDULE",
      triggerConfig: { kind: "SCHEDULE", cron: "0 9 * * 1" },
      stepsConfig: [
        {
          kind: "GENERATE_SUMMARY",
          payload: {
            title: "Weekly operator briefing",
            summary: "Auto-generated weekly briefing ready for review.",
            clientId: client.id,
          },
        },
      ],
      enabled: true,
    },
  });

  await prisma.automation.upsert({
    where: { id: "auto_overdue_escalation" },
    update: {},
    create: {
      id: "auto_overdue_escalation",
      workspaceId: workspace.id,
      name: "Overdue project escalation",
      triggerType: "EVENT",
      triggerConfig: { kind: "EVENT", event: "project.overdue" },
      stepsConfig: [
        {
          kind: "CREATE_TICKET",
          payload: {
            title: "Escalation: review overdue project",
            projectId: project.id,
            urgency: "HIGH",
          },
        },
      ],
      enabled: true,
    },
  });

  console.log("✅ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
