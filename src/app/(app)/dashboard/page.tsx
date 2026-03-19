import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getDashboardReadModel } from "@/lib/services/dashboard/read-model";
import { getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [data, locale] = await Promise.all([getDashboardReadModel(), getLocale()]);

  return (
    <div className="space-y-4">
      <KpiGrid items={data.kpis} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardTitle>{locale === "el" ? "Σειρά εκτέλεσης για σήμερα" : "Today&apos;s execution queue"}</CardTitle>
          <CardDescription>What to do first, based on urgency + client impact</CardDescription>
          <div className="mt-4 space-y-3">
            {data.tasks.length === 0 ? (
              <p className="text-sm text-zinc-500">No active tasks yet.</p>
            ) : (
              data.tasks.map((task) => (
                <div key={task.id} className="rounded-xl border border-zinc-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{task.title}</p>
                    <span className="text-xs text-zinc-500">{task.priority}</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {task.project} • {task.dueIn} • {task.status}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>Risks / blockers</CardTitle>
          <CardDescription>Items likely to hurt retention or delivery</CardDescription>
          <div className="mt-4 space-y-3">
            {data.risks.length === 0 ? (
              <p className="text-sm text-zinc-500">No active risks detected.</p>
            ) : (
              data.risks.map((risk) => (
                <div key={risk.id} className="rounded-xl border border-zinc-200 p-3">
                  <p className="font-medium">{risk.title}</p>
                  <p className="text-xs text-zinc-500">{risk.reason}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Pipeline snapshot</CardTitle>
          <CardDescription>Deals that need follow-up attention</CardDescription>
          <div className="mt-4 space-y-3">
            {data.deals.length === 0 ? (
              <p className="text-sm text-zinc-500">No deals yet.</p>
            ) : (
              data.deals.map((deal) => (
                <div key={deal.id} className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{deal.company}</p>
                    <p className="text-xs text-zinc-500">
                      {deal.stage} • {deal.title}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">€{deal.value}</p>
                    <p className="text-xs text-zinc-500">{deal.staleDays}d stale</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>OpenClaw priority recommendations</CardTitle>
          <CardDescription>AI-native operating guidance (approval-aware actions)</CardDescription>
          <div className="mt-4 space-y-3">
            {data.recommendations.length === 0 ? (
              <p className="text-sm text-zinc-500">No recommendations yet. Generate in AI Workspace.</p>
            ) : (
              data.recommendations.map((rec) => (
                <div key={rec.id} className="rounded-xl border border-zinc-200 p-3">
                  <p className="font-medium">{rec.title}</p>
                  <p className="text-xs text-zinc-500">
                    {Math.round(rec.confidence * 100)}% confidence • {rec.rationale}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
