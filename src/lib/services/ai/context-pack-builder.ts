export type ContextPack = {
  scope: "GLOBAL" | "CLIENT" | "PROJECT" | "DEAL" | "TICKET";
  scopeRefId?: string;
  knownFacts: string[];
  activeRisks: string[];
  openActions: string[];
  constraints: string[];
};

export function buildContextPack(input: {
  scope: ContextPack["scope"];
  scopeRefId?: string;
  knownFacts: string[];
  activeRisks?: string[];
  openActions?: string[];
  constraints?: string[];
}): ContextPack {
  return {
    scope: input.scope,
    scopeRefId: input.scopeRefId,
    knownFacts: input.knownFacts,
    activeRisks: input.activeRisks ?? [],
    openActions: input.openActions ?? [],
    constraints: input.constraints ?? ["Do not fabricate facts", "Mark inferred recommendations clearly"],
  };
}
