# Agency OS — Product + Architecture Master Plan

## Phase 1 — Product Definition

### Product vision
Agency OS is the operating system for a lean digital agency: one place to run sales, delivery, client operations, support, collaboration, and AI-driven decisioning.

### Core jobs to be done
1. Capture leads and move deals predictably.
2. Turn client promises into operational delivery plans.
3. Keep work moving with rapid blocker detection and ticket resolution.
4. Run daily operations from a command center with AI prioritization.
5. Convert AI strategy into concrete, trackable actions.

### Roles
- Owner (MVP default)
- Manager (future)
- Contributor (future)
- Client Portal User (future, restricted)

### MVP scope
- Auth, workspace, owner role
- Dashboard command center
- CRM (contacts, orgs, deals, pipeline)
- Client profiles + health
- Projects + tasks + kanban
- Tickets + comments
- Internal chat channels
- Notifications + audit trail
- AI recommendations + task generation
- Basic automation recipes
- Search + command palette shell

### Future scope
- Billing and profitability analytics
- Client portal with approvals
- Native integrations (email/calendar/ad platforms)
- Full automation builder UI with branching logic
- Multi-workspace and cross-team analytics

## Information architecture
- **Global shell**: sidebar nav, top command bar, contextual right panel
- **Main domains**: Dashboard, CRM, Clients, Projects, Tickets, Chat, AI Workspace, Automations, Settings
- **Context linking pattern**: every ticket/task/message can reference project/client/deal

## Feature map (MVP)
- CRM: stage pipeline, stale deal alerts, activity timeline
- Projects: task board, milestone timeline, dependency awareness
- Tickets: triage, ownership, resolution notes, audit
- Chat: channels linked to project/ticket context
- AI: recommendation cards, confidence score, suggested actions
- Automations: schedule/event triggers with run logs

---

## Phase 2 — System Architecture

### Stack
- Next.js App Router + TypeScript
- PostgreSQL + Prisma
- Tailwind UI system
- Background workers for automations
- AI abstraction service (model/provider agnostic)

### Module boundaries
- `crm-service`: leads, contacts, organizations, deals, pipelines
- `client-service`: client health, retainers, account context
- `project-service`: projects, milestones, tasks, dependencies
- `ticket-service`: triage, workflow, audit
- `chat-service`: channels, threads, mentions, pinned state
- `ai-service`: context packs, strategy generation, recommendation engine
- `automation-service`: trigger evaluation, execution, retries
- `notification-service`: in-app alerting and digest generation

### AI architecture
1. Context retrieval (client/project/deal/ticket packs)
2. Prompt orchestration (task-specific prompt contracts)
3. Recommendation scoring (confidence + impact)
4. Guardrails (known facts vs inferred suggestions)
5. Action gateway (approval checks for write actions)

### Automation architecture
- Trigger types: schedule, event, manual
- Action types: task creation, ticket creation, summaries, notifications
- Idempotency key per run boundary
- Run lifecycle: queued → running → success/failed
- Retry policy: exponential backoff for transient failures

### Permissions model
- RBAC at workspace + module + action layer
- Action classes:
  - Read
  - Write low-risk (auto)
  - Write medium/high (approval required)

### Event model
- Domain events:
  - `deal.stale_detected`
  - `milestone.overdue`
  - `ticket.escalated`
  - `project.blocked`
  - `ai.recommendation.created`
- Event bus consumed by automation and notification services

---

## Phase 3 — Data Model

Primary normalized entities:
- Identity: users, workspaces, roles, user_workspaces
- CRM: organizations, contacts, leads, pipelines, pipeline_stages, deals
- Delivery: clients, projects, milestones, boards, board_columns, tasks
- Collaboration: chat_channels, chat_messages, notes, activities
- Support: tickets, ticket_comments
- AI: ai_summaries, ai_recommendations, ai_memories
- Automations: automations, automation_runs
- System: notifications, sops, audit_logs

Recommended index priorities:
- `(workspaceId, updatedAt)` for major entities
- `(status, dueDate)` for tasks/tickets
- `(pipelineId, stageId)` for deals
- `(clientId, status)` for projects
- `(channelId, createdAt)` for chat messages

Status/enums defined in Prisma for: deal, project, task, ticket, automation run, recommendation lifecycle.

Audit model:
- `audit_logs` captures actor, entity type/id, action, before/after patch, timestamp

AI memory model:
- `ai_memories` stores scoped memory chunks by client/project/deal/ticket for context re-use

---

## Phase 4 — UX / Screens

### Sitemap
- `/dashboard`
- `/crm`
- `/clients`
- `/projects`
- `/projects/[projectId]`
- `/tickets`
- `/chat`
- `/ai`
- `/automations`
- `/settings`

### Layout model
- Sidebar = modules
- Main panel = operational workflow
- Right panel = quick actions + AI context

### Screen intentions
- Dashboard: operational triage + AI priority stack
- CRM: pipeline board + stale follow-up guidance
- Client profile: health + contract + active work + summary
- Project screen: kanban + milestone/timeline + linked tickets/chat
- AI workspace: strategy generation + recommendations + approval queue
- Automations: active recipes + run history + safety status

---

## Phase 5 — Build Plan

### Milestone 1 (completed in this iteration)
- App shell, navigation, core domain pages scaffold
- Dashboard with execution/risk/AI blocks
- Initial service abstractions for AI/automation
- Product and architecture documentation baseline

### Milestone 2
- Auth + workspace bootstrap
- Prisma migrations + seed data
- CRM CRUD with validation and activity logs

### Milestone 3
- Project/task/ticket CRUD + linking flows
- Kanban drag/drop + task dependencies
- Chat channel/message persistence and mentions

### Milestone 4
- AI context retrieval from live DB
- Recommendation API + approval queue
- Task/ticket generation from AI suggestions

### Milestone 5
- Automation job runner (cron/event)
- Notification center + digest jobs
- Search index + command palette actions

### Milestone 6
- Hardening: integration tests, role checks, audit coverage, error boundaries
- Performance pass and production deployment baseline

## Risks
- Scope creep from “all-in-one” ambition
- AI quality drift without strict context packs
- Real-time chat complexity too early

## Risk mitigation
- Keep v1 narrow but deep in core workflows
- Ship approval-gated AI writes by default
- Add real-time progressively (SSE first, websocket later)
