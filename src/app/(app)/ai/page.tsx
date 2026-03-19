import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";
import { getLocale } from "@/lib/i18n";
import {
  approveRecommendationAction,
  generateRecommendationsAction,
  rejectRecommendationAction,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function AIWorkspacePage() {
  const workspace = await requireWorkspace();
  const locale = await getLocale();
  const [recommendations, evidence] = await Promise.all([
    db.aIRecommendation.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.aIMemory.findMany({
      where: { workspaceId: workspace.id, memoryType: "recommendation_evidence" },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const evidenceByRec = new Map(evidence.map((e) => [e.scopeRefId ?? "", e.content]));
  const approvalQueue = recommendations.filter((r) => r.status === "SUGGESTED").sort((a, b) => b.confidence - a.confidence);

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>{locale === "el" ? "Χώρος στρατηγικής AI" : "AI strategy workspace"}</CardTitle>
        <CardDescription>
          Context-aware recommendations, strategy generation, and approval-gated action execution
        </CardDescription>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Generate recommendations</CardTitle>
          <form action={generateRecommendationsAction} className="mt-3 space-y-2">
            <select name="scope" className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="GLOBAL">GLOBAL</option>
              <option value="CLIENT">CLIENT</option>
              <option value="PROJECT">PROJECT</option>
              <option value="DEAL">DEAL</option>
              <option value="TICKET">TICKET</option>
            </select>
            <textarea
              name="objective"
              rows={4}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              placeholder="Objective (e.g. Recover stalled delivery and improve client health this week)"
            />
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">
              Generate now
            </button>
          </form>
        </Card>

        <Card>
          <CardTitle>Prompt shortcuts</CardTitle>
          <div className="mt-3 space-y-2 text-sm text-zinc-600">
            <p>• Generate 30-day action plan for selected client</p>
            <p>• Detect delivery risks across all active projects</p>
            <p>• Propose upsell opportunities from service-utilization gaps</p>
            <p>• Build weekly operator briefing</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardTitle>Approval queue</CardTitle>
        <CardDescription>{approvalQueue.length} items pending review</CardDescription>
        <div className="mt-3 space-y-2">
          {approvalQueue.length === 0 ? (
            <p className="text-sm text-zinc-500">Queue is clear.</p>
          ) : (
            approvalQueue.slice(0, 5).map((rec) => (
              <div key={`queue-${rec.id}`} className="rounded-lg border border-zinc-200 p-2">
                <p className="text-sm font-medium">{rec.title}</p>
                <p className="text-xs text-zinc-500">{Math.round(rec.confidence * 100)}% confidence • {rec.scope}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <CardTitle>AI-first modules now available</CardTitle>
        <div className="mt-3 space-y-1 text-sm text-zinc-600">
          <p>• Operator Modes API: /api/ai/mode</p>
          <p>• Live Copilot Timeline API: /api/ai/timeline</p>
          <p>• Risk Radar API: /api/ai/risk-radar</p>
          <p>• Simulation API: /api/ai/simulate</p>
          <p>• Natural Language Command API: /api/ai/command</p>
          <p>• Multi-agent Swarm API: /api/ai/swarm</p>
          <p>• Memory Layers API: /api/ai/memory</p>
          <p>• Policy Engine API: /api/ai/policy</p>
          <p>• Goal Graph API: /api/goals</p>
        </div>
      </Card>

      <Card>
        <CardTitle>Recommendation log</CardTitle>
        <div className="mt-3 space-y-3">
          {recommendations.length === 0 ? (
            <p className="text-sm text-zinc-500">No recommendations yet.</p>
          ) : (
            recommendations.map((rec) => (
              <div key={rec.id} className="rounded-xl border border-zinc-200 p-3">
                <p className="font-medium">{rec.title}</p>
                <p className="text-xs text-zinc-500">
                  Scope: {rec.scope} • Confidence: {Math.round(rec.confidence * 100)}% • Status: {rec.status}
                </p>
                <p className="mt-1 text-sm text-zinc-600">{rec.rationale}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Evidence: {evidenceByRec.get(rec.id) ?? "No evidence recorded"}
                </p>

                {rec.status === "SUGGESTED" ? (
                  <div className="mt-3 flex gap-2">
                    <form action={approveRecommendationAction}>
                      <input type="hidden" name="recommendationId" value={rec.id} />
                      <button className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white">Approve + create tasks</button>
                    </form>
                    <form action={rejectRecommendationAction}>
                      <input type="hidden" name="recommendationId" value={rec.id} />
                      <button className="rounded-lg border border-zinc-300 px-3 py-2 text-xs">Reject</button>
                    </form>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
