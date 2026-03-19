"use server";

import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/api/workspace";
import { runDueAutomations } from "@/lib/services/automation/executor";

export async function runAutomationsAction(formData: FormData) {
  const workspace = await requireWorkspace();
  const event = String(formData.get("event") ?? "").trim() || undefined;

  await runDueAutomations(workspace.id, event);

  revalidatePath("/automations");
  revalidatePath("/dashboard");
  revalidatePath("/tickets");
}
