import type {
  AIRecommendation,
  AutomationRecipe,
  ClientSnapshot,
  DashboardKpi,
  DealItem,
  RiskItem,
  TaskItem,
} from "@/lib/types/domain";

export const dashboardKpis: DashboardKpi[] = [
  { label: "Monthly Revenue", value: "€3,420", delta: "+18%", tone: "good" },
  { label: "Pipeline Value", value: "€12,800", delta: "+2 deals", tone: "neutral" },
  { label: "Overdue Tasks", value: "9", delta: "-3 this week", tone: "risk" },
  { label: "At-Risk Clients", value: "2", delta: "need action", tone: "risk" },
];

export const topRisks: RiskItem[] = [
  {
    id: "risk-1",
    title: "Aegean Legal project stalled",
    entity: "Project",
    reason: "Milestone overdue by 6 days; no owner update in chat",
    severity: "HIGH",
  },
  {
    id: "risk-2",
    title: "Nexa Health lead cooling",
    entity: "Deal",
    reason: "No follow-up after proposal for 11 days",
    severity: "MEDIUM",
  },
  {
    id: "risk-3",
    title: "Landing page QA backlog",
    entity: "Ticket Queue",
    reason: "4 tickets in triage with missing acceptance criteria",
    severity: "MEDIUM",
  },
];

export const clients: ClientSnapshot[] = [
  {
    id: "cl_1",
    name: "Aegean Legal",
    health: "AT_RISK",
    mrr: 1200,
    openProjects: 2,
    openTickets: 3,
    aiSummary: "High value client, delivery slipping. Recover timeline in 48h.",
  },
  {
    id: "cl_2",
    name: "Nexa Health",
    health: "WATCH",
    mrr: 900,
    openProjects: 1,
    openTickets: 1,
    aiSummary: "Upsell opportunity on SEO + CRO after current sprint closes.",
  },
  {
    id: "cl_3",
    name: "Rize Studio",
    health: "HEALTHY",
    mrr: 700,
    openProjects: 1,
    openTickets: 0,
    aiSummary: "On track. Good candidate for testimonial request this month.",
  },
];

export const tasksDueToday: TaskItem[] = [
  {
    id: "t1",
    title: "Finalize homepage wireframe",
    project: "Aegean Website Revamp",
    dueIn: "Today 17:00",
    priority: "HIGH",
    assignee: "Angel",
    status: "IN_PROGRESS",
  },
  {
    id: "t2",
    title: "Write ad angle variants",
    project: "Nexa Q2 Lead Gen",
    dueIn: "Today 19:00",
    priority: "MEDIUM",
    assignee: "Angel",
    status: "TODO",
  },
  {
    id: "t3",
    title: "Client reporting deck",
    project: "Rize Monthly Retainer",
    dueIn: "Tomorrow",
    priority: "HIGH",
    assignee: "Angel",
    status: "TODO",
  },
];

export const deals: DealItem[] = [
  {
    id: "d1",
    company: "Nexa Health",
    title: "SEO + Website CRO Package",
    stage: "Proposal",
    value: 1800,
    staleDays: 11,
  },
  {
    id: "d2",
    company: "BlueDent",
    title: "Website Refresh",
    stage: "Negotiation",
    value: 1200,
    staleDays: 2,
  },
  {
    id: "d3",
    company: "Kappa Repairs",
    title: "Lead Funnel Setup",
    stage: "Qualified",
    value: 900,
    staleDays: 4,
  },
];

export const aiRecommendations: AIRecommendation[] = [
  {
    id: "ai_1",
    title: "Run stalled-project recovery on Aegean Legal",
    impact: "HIGH",
    confidence: 0.92,
    rationale:
      "Missing milestone, unresolved blockers, and no client update increase churn risk.",
    suggestedActions: [
      "Generate recovery plan",
      "Open internal priority ticket",
      "Draft client-facing status update",
    ],
  },
  {
    id: "ai_2",
    title: "Create follow-up sequence for stale proposal",
    impact: "HIGH",
    confidence: 0.88,
    rationale: "Deal >10 days stale after proposal with strong fit signals.",
    suggestedActions: [
      "Draft follow-up email",
      "Create call task for Friday",
      "Add objection checklist",
    ],
  },
  {
    id: "ai_3",
    title: "Template recurring monthly reporting workflow",
    impact: "MEDIUM",
    confidence: 0.83,
    rationale: "Repetitive reporting work consuming 3-4h weekly.",
    suggestedActions: ["Create SOP", "Create recurring tasks", "Auto-generate weekly brief"],
  },
];

export const automationRecipes: AutomationRecipe[] = [
  {
    id: "auto_1",
    name: "Weekly operator briefing",
    trigger: "Schedule • Every Monday 09:00",
    action: "Summarize risks, stale deals, and today priorities",
    enabled: true,
    lastRun: "2 days ago",
  },
  {
    id: "auto_2",
    name: "Overdue milestone escalator",
    trigger: "Event • Milestone overdue > 3 days",
    action: "Open ticket + assign owner + notify in #ops",
    enabled: true,
    lastRun: "6 hours ago",
  },
  {
    id: "auto_3",
    name: "Proposal follow-up suggester",
    trigger: "Schedule • Daily 10:30",
    action: "Detect stale deals and generate follow-up drafts",
    enabled: false,
    lastRun: "Never",
  },
];
