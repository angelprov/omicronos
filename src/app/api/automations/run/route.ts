import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { runDueAutomations } from "@/lib/services/automation/executor";
import { requirePermission } from "@/lib/auth/permissions";

export async function POST(request: Request) {
  const denied = requirePermission("automation.run");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as { event?: string };

  const results = await runDueAutomations(workspace.id, body.event);
  return ok({ executed: results.length, results });
}
