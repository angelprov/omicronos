export type AutomationTrigger =
  | { kind: "SCHEDULE"; cron: string }
  | { kind: "EVENT"; event: string; filter?: Record<string, string> };

export type AutomationAction =
  | { kind: "CREATE_TASK"; payload: Record<string, unknown> }
  | { kind: "CREATE_TICKET"; payload: Record<string, unknown> }
  | { kind: "GENERATE_SUMMARY"; payload: Record<string, unknown> }
  | { kind: "NOTIFY"; payload: Record<string, unknown> };

export type AutomationDefinition = {
  id: string;
  workspaceId: string;
  name: string;
  trigger: AutomationTrigger;
  actions: AutomationAction[];
  enabled: boolean;
};

export function evaluateTrigger(
  definition: Pick<AutomationDefinition, "enabled" | "trigger">,
  incomingEvent?: string,
) {
  if (!definition.enabled) return false;
  if (definition.trigger.kind === "SCHEDULE") return true;
  return definition.trigger.event === incomingEvent;
}

export function createIdempotencyKey(automationId: string, runBoundary: string) {
  return `${automationId}:${runBoundary}`;
}
