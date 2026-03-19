import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { evaluateTrigger } from "@/lib/services/automation/engine";

export async function runDueAutomations(workspaceId: string, incomingEvent?: string) {
  const automations = await db.automation.findMany({
    where: { workspaceId, enabled: true },
    orderBy: { createdAt: "asc" },
  });

  const results: Array<{ automationId: string; status: "SUCCESS" | "FAILED"; runId: string }> = [];

  for (const automation of automations) {
    const definition = {
      id: automation.id,
      workspaceId: automation.workspaceId,
      name: automation.name,
      trigger: automation.triggerConfig as { kind: "SCHEDULE" | "EVENT"; cron?: string; event?: string },
      actions: automation.stepsConfig as Array<{ kind: string; payload: Record<string, unknown> }>,
      enabled: automation.enabled,
    };

    const shouldRun = evaluateTrigger(
      {
        ...definition,
        trigger:
          definition.trigger.kind === "SCHEDULE"
            ? { kind: "SCHEDULE", cron: definition.trigger.cron ?? "* * * * *" }
            : { kind: "EVENT", event: definition.trigger.event ?? "manual" },
      },
      incomingEvent,
    );

    if (!shouldRun) continue;

    const run = await db.automationRun.create({
      data: {
        automationId: automation.id,
        status: "RUNNING",
        startedAt: new Date(),
        logs: { event: incomingEvent ?? null, actions: [] } as Prisma.InputJsonValue,
      },
    });

    try {
      const actionLogs: Array<Record<string, unknown>> = [];

      for (const action of definition.actions) {
        if (action.kind === "CREATE_TICKET") {
          const payload = action.payload as { title?: string; projectId?: string; urgency?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" };
          if (payload.title) {
            const project = payload.projectId
              ? await db.project.findFirst({ where: { id: payload.projectId, workspaceId } })
              : null;

            await db.ticket.create({
              data: {
                workspaceId,
                title: payload.title,
                projectId: project?.id,
                clientId: project?.clientId,
                urgency: payload.urgency ?? "MEDIUM",
                ownerId: process.env.MVP_USER_ID ?? "owner_seed",
              },
            });
            actionLogs.push({ kind: action.kind, status: "created_ticket", title: payload.title });
          }
        }

        if (action.kind === "GENERATE_SUMMARY") {
          const payload = action.payload as { title?: string; summary?: string; projectId?: string; clientId?: string };
          await db.aISummary.create({
            data: {
              title: payload.title ?? "Automation summary",
              summary: payload.summary ?? "Automated summary generated",
              model: "system-automation",
              projectId: payload.projectId,
              clientId: payload.clientId,
            },
          });
          actionLogs.push({ kind: action.kind, status: "created_summary" });
        }
      }

      await db.automationRun.update({
        where: { id: run.id },
        data: {
          status: "SUCCESS",
          finishedAt: new Date(),
          logs: { event: incomingEvent ?? null, actions: actionLogs } as Prisma.InputJsonValue,
        },
      });

      await db.notification.create({
        data: {
          workspaceId,
          userId: process.env.MVP_USER_ID ?? "owner_seed",
          type: "AI_RECOMMENDATION",
          title: `Automation executed: ${automation.name}`,
          body: `Run ${run.id} completed successfully`,
        },
      });

      await db.aIEvent.create({
        data: {
          workspaceId,
          eventType: "automation.run.success",
          title: `Automation success: ${automation.name}`,
          detail: run.id,
        },
      });

      results.push({ automationId: automation.id, status: "SUCCESS", runId: run.id });
    } catch (error) {
      await db.automationRun.update({
        where: { id: run.id },
        data: {
          status: "FAILED",
          finishedAt: new Date(),
          logs: { error: error instanceof Error ? error.message : "unknown" } as Prisma.InputJsonValue,
        },
      });

      await db.aIEvent.create({
        data: {
          workspaceId,
          eventType: "automation.run.failed",
          title: `Automation failed: ${automation.name}`,
          detail: run.id,
        },
      });

      results.push({ automationId: automation.id, status: "FAILED", runId: run.id });
    }
  }

  return results;
}
