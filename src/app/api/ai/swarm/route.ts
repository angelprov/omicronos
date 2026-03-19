import { ok } from "@/lib/api/response";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { objective?: string };
  const objective = body.objective ?? "Increase weekly agency output";

  const strategyAgent = {
    agent: "Strategy",
    output: `Prioritize one high-impact client objective tied to ${objective}.`,
  };

  const opsAgent = {
    agent: "Operations",
    output: "Break objective into 3 milestones, assign due dates, and open blocker ticket thresholds.",
  };

  const salesAgent = {
    agent: "Sales",
    output: "Attach one pipeline follow-up sequence and one upsell checkpoint per active client.",
  };

  const merged = {
    plan: [
      "Define weekly north-star outcome",
      "Convert to milestones + task list",
      "Attach sales follow-up and risk checks",
      "Review progress in 48h",
    ],
  };

  return ok({ objective, swarm: [strategyAgent, opsAgent, salesAgent], merged });
}
