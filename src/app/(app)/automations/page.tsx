import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { getLocale } from "@/lib/i18n";
import { runAutomationsAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AutomationsPage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();

  const automations = await db.automation.findMany({
    where: { workspaceId: workspace.id },
    include: { runs: { orderBy: { startedAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Builder αυτοματισμών" : "Automation builder"}</CardTitle>
        <CardDescription>Trigger-based and scheduled workflows with AI-assisted actions</CardDescription>
      </Card>

      <Card>
        <CardTitle>Run automations</CardTitle>
        <form action={runAutomationsAction} className="mt-3 flex flex-wrap gap-2">
          <input name="event" placeholder="Optional event (e.g. project.overdue)" className="min-w-72 rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Execute due runs</button>
        </form>
      </Card>

      <div className="grid gap-3">
        {automations.map((automation) => {
          const lastRun = automation.runs[0];
          return (
            <Card key={automation.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{automation.name}</p>
                  <p className="text-xs text-zinc-500">{automation.triggerType}</p>
                </div>
                <p className="text-xs text-zinc-500">{automation.enabled ? "Enabled" : "Disabled"}</p>
              </div>
              <p className="mt-2 text-sm text-zinc-600">Trigger: {JSON.stringify(automation.triggerConfig)}</p>
              <p className="mt-1 text-sm text-zinc-600">Steps: {JSON.stringify(automation.stepsConfig)}</p>
              <p className="mt-1 text-xs text-zinc-500">
                Last run: {lastRun?.startedAt ? `${lastRun.status} at ${lastRun.startedAt.toLocaleString()}` : "Never"}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
