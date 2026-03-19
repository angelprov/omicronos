import { ok } from "@/lib/api/response";
import { getDashboardReadModel } from "@/lib/services/dashboard/read-model";

export async function GET() {
  const model = await getDashboardReadModel();
  const prioritized = model.risks
    .map((r) => ({ ...r, score: r.severity === "HIGH" ? 90 : r.severity === "MEDIUM" ? 65 : 40 }))
    .sort((a, b) => b.score - a.score);

  return ok({ risks: prioritized, generatedAt: new Date().toISOString() });
}
