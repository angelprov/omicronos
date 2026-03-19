import type { AIRecommendation } from "@/lib/types/domain";
import type { ContextPack } from "./context-pack-builder";

export type RecommendationRequest = {
  objective: string;
  context: ContextPack;
};

export function generateRecommendations(request: RecommendationRequest): AIRecommendation[] {
  const riskWeighted = request.context.activeRisks.length > 0;

  return [
    {
      id: crypto.randomUUID(),
      title: `Prioritize: ${request.objective}`,
      impact: riskWeighted ? "HIGH" : "MEDIUM",
      confidence: riskWeighted ? 0.9 : 0.78,
      rationale: [
        "Uses current project/deal/ticket context",
        `Known facts: ${request.context.knownFacts.slice(0, 2).join("; ") || "none"}`,
      ].join(" • "),
      suggestedActions: [
        "Create actionable checklist",
        "Assign owner + due date",
        "Schedule follow-up review",
      ],
    },
  ];
}

export function requiresApproval(actionType: "READ" | "WRITE_LOW" | "WRITE_MEDIUM" | "WRITE_HIGH") {
  return actionType === "WRITE_MEDIUM" || actionType === "WRITE_HIGH";
}
