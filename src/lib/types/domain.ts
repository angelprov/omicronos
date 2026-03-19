export type Health = "HEALTHY" | "WATCH" | "AT_RISK" | "CRITICAL";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type DashboardKpi = {
  label: string;
  value: string;
  delta?: string;
  tone?: "neutral" | "good" | "risk";
};

export type RiskItem = {
  id: string;
  title: string;
  entity: string;
  reason: string;
  severity: Priority;
};

export type ClientSnapshot = {
  id: string;
  name: string;
  health: Health;
  mrr: number;
  openProjects: number;
  openTickets: number;
  aiSummary: string;
};

export type TaskItem = {
  id: string;
  title: string;
  project: string;
  dueIn: string;
  priority: Priority;
  assignee: string;
  status: "TODO" | "IN_PROGRESS" | "BLOCKED" | "REVIEW" | "DONE";
};

export type DealItem = {
  id: string;
  company: string;
  title: string;
  stage: string;
  value: number;
  staleDays: number;
};

export type AIRecommendation = {
  id: string;
  title: string;
  impact: "LOW" | "MEDIUM" | "HIGH";
  confidence: number;
  rationale: string;
  suggestedActions: string[];
};

export type AutomationRecipe = {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  lastRun: string;
};
