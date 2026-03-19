"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { ensureDefaultPipeline, requireWorkspace } from "@/lib/api/workspace";

export async function createOrganizationAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const name = String(formData.get("name") ?? "").trim();
  const website = String(formData.get("website") ?? "").trim() || undefined;
  const industry = String(formData.get("industry") ?? "").trim() || undefined;

  if (name.length < 2) return;

  const organization = await db.organization.create({
    data: { workspaceId: workspace.id, name, website, industry },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Organization",
      entityId: organization.id,
      action: "created",
      changes: { name, website, industry },
    },
  });

  revalidatePath("/crm");
}

export async function createDealAction(formData: FormData) {
  const workspace = await requireWorkspace();
  const pipeline = await ensureDefaultPipeline(workspace.id);

  const title = String(formData.get("title") ?? "").trim();
  const organizationId = String(formData.get("organizationId") ?? "").trim() || undefined;
  const valueCentsRaw = String(formData.get("valueCents") ?? "").trim();

  if (title.length < 3) return;

  const stageId = pipeline.stages[0]?.id;
  if (!stageId) return;

  const valueCents = valueCentsRaw ? Number(valueCentsRaw) : undefined;

  const deal = await db.deal.create({
    data: {
      workspaceId: workspace.id,
      pipelineId: pipeline.id,
      stageId,
      organizationId,
      title,
      valueCents: Number.isFinite(valueCents) ? valueCents : undefined,
      tags: [],
      status: "LEAD",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Deal",
      entityId: deal.id,
      action: "created",
      changes: { title, organizationId, valueCents },
    },
  });

  revalidatePath("/crm");
}
