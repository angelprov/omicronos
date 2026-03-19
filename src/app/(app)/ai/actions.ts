"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { buildContextPack } from "@/lib/services/ai/context-pack-builder";
import { generateRecommendations } from "@/lib/services/ai/recommendation-engine";

export async function generateRecommendationsAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const objective = String(formData.get("objective") ?? "").trim() || "Improve execution velocity this week";
  const scope = (String(formData.get("scope") ?? "GLOBAL").trim() || "GLOBAL") as
    | "GLOBAL"
    | "CLIENT"
    | "PROJECT"
    | "DEAL"
    | "TICKET";

  const [openTasks, openTickets, activeDeals] = await Promise.all([
    db.task.count({ where: { workspaceId: workspace.id, status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] } } }),
    db.ticket.count({ where: { workspaceId: workspace.id, status: { in: ["OPEN", "TRIAGE", "IN_PROGRESS", "WAITING"] } } }),
    db.deal.count({ where: { workspaceId: workspace.id, status: { in: ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION"] } } }),
  ]);

  const context = buildContextPack({
    scope,
    knownFacts: [`Open tasks: ${openTasks}`, `Open tickets: ${openTickets}`, `Active deals: ${activeDeals}`],
    activeRisks: [openTasks > 10 ? "High task load" : "Task load under control"],
    openActions: ["Prioritize top actions", "Reduce blockers", "Close stale deals"],
  });

  const generated = generateRecommendations({ objective, context });

  const saved = await Promise.all(
    generated.map((rec) =>
      db.aIRecommendation.create({
        data: {
          workspaceId: workspace.id,
          scope,
          title: rec.title,
          rationale: rec.rationale,
          actions: rec.suggestedActions,
          confidence: rec.confidence,
        },
      }),
    ),
  );

  await Promise.all(
    saved.map((rec) =>
      db.aIMemory.create({
        data: {
          workspaceId: workspace.id,
          scope,
          scopeRefId: rec.id,
          memoryType: "recommendation_evidence",
          content: JSON.stringify(context.knownFacts),
          metadata: { recommendationId: rec.id },
        },
      }),
    ),
  );

  await db.aIEvent.create({
    data: {
      workspaceId: workspace.id,
      eventType: "ai.recommendation.generated",
      title: "AI recommendations generated",
      detail: `${saved.length} recommendations created`,
    },
  });

  revalidatePath("/ai");
  revalidatePath("/dashboard");
}

export async function approveRecommendationAction(formData: FormData) {
  const workspace = await requireWorkspace();
  const recommendationId = String(formData.get("recommendationId") ?? "").trim();
  if (!recommendationId) return;

  const recommendation = await db.aIRecommendation.findFirst({
    where: { id: recommendationId, workspaceId: workspace.id },
  });
  if (!recommendation) return;

  const actions = Array.isArray(recommendation.actions)
    ? recommendation.actions.map((a) => String(a))
    : [];

  for (const action of actions) {
    await db.task.create({
      data: {
        workspaceId: workspace.id,
        title: `AI: ${action}`,
        description: `Approved from recommendation ${recommendation.id}`,
        priority: recommendation.confidence >= 0.85 ? "HIGH" : "MEDIUM",
        createdById: process.env.MVP_USER_ID ?? "owner_seed",
      },
    });
  }

  await db.aIRecommendation.update({
    where: { id: recommendation.id },
    data: { status: "APPROVED" },
  });

  await db.aIEvent.create({
    data: {
      workspaceId: workspace.id,
      eventType: "ai.recommendation.approved",
      title: "Recommendation approved",
      detail: `${actions.length} tasks created`,
    },
  });

  await db.notification.create({
    data: {
      workspaceId: workspace.id,
      userId: process.env.MVP_USER_ID ?? "owner_seed",
      type: "AI_RECOMMENDATION",
      title: "AI recommendation approved",
      body: `${actions.length} tasks created from recommendation`,
    },
  });

  revalidatePath("/ai");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
}

export async function rejectRecommendationAction(formData: FormData) {
  const workspace = await requireWorkspace();
  const recommendationId = String(formData.get("recommendationId") ?? "").trim();
  if (!recommendationId) return;

  const recommendation = await db.aIRecommendation.findFirst({
    where: { id: recommendationId, workspaceId: workspace.id },
  });
  if (!recommendation) return;

  await db.aIRecommendation.update({
    where: { id: recommendation.id },
    data: { status: "REJECTED" },
  });

  await db.aIEvent.create({
    data: {
      workspaceId: workspace.id,
      eventType: "ai.recommendation.rejected",
      title: "Recommendation rejected",
      detail: recommendation.id,
    },
  });

  await db.notification.create({
    data: {
      workspaceId: workspace.id,
      userId: process.env.MVP_USER_ID ?? "owner_seed",
      type: "AI_RECOMMENDATION",
      title: "AI recommendation rejected",
      body: `Recommendation ${recommendation.id} was rejected`,
    },
  });

  revalidatePath("/ai");
  revalidatePath("/dashboard");
}
