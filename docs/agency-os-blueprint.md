# Agency OS Blueprint (v1)

## 1) Product Definition
Agency OS is an AI-native operating system for a digital agency: one workspace for CRM, project execution, ticketing, internal collaboration, and AI-driven strategy/operations.

### Primary jobs to be done
1. Capture and convert leads into deals.
2. Run client delivery with predictable project operations.
3. Keep work unblocked via ticketing + chat context.
4. Prioritize daily work from a command center.
5. Use OpenClaw AI to suggest, draft, and create actions.

### Roles
- **Owner Operator (MVP primary)**
- Account Manager (future)
- Project Manager (future)
- Specialist Contributor (future)
- Client Portal User (future, limited scope)

## 2) MVP Scope (production-usable)
- Auth + workspace + role model (owner-first)
- Dashboard: today, overdue, deadlines, at-risk clients, AI priorities
- CRM: contacts, organizations, pipeline, deals, notes, activities
- Clients: profile, service mix, health, open work, AI summary
- Projects: milestones, tasks, subtasks, kanban/list/calendar views (calendar partial in MVP)
- Tickets: triage workflow + comments + resolution trail
- Internal chat: channels, project/ticket linking, mentions, pinned messages
- AI strategy + next actions + task generation
- Basic automations: schedules + event triggers
- Audit logs + notifications + global search + command palette shell

## 3) Information Architecture
- Global shell:
  - Left nav: Dashboard, CRM, Clients, Projects, Tickets, Chat, AI, Automations, Settings
  - Topbar: global search, command palette, quick create, notifications
  - Right context panel: related entities + AI context hints

- Entity-first navigation:
  - Client is the parent intelligence object
  - Project is execution container
  - Ticket handles interruption/issue flow
  - Chat and notes are linked context objects, not isolated silos

## 4) Core Entities
- Workspaces / Users / Roles / Permissions
- CRM: Organizations, Contacts, Leads, Pipelines, Deals, Activities, Notes
- Delivery: Clients, Projects, Milestones, Tasks, Boards/Columns
- Support Ops: Tickets, TicketComments
- Collaboration: ChatChannels, ChatMessages
- AI: AISummaries, AIRecommendations, AIMemory
- Automation: Automations, AutomationRuns
- System: Notifications, SOP, AuditLog

## 5) System Architecture
- Frontend: Next.js App Router + TypeScript + Tailwind
- API layer: route handlers + server actions (incremental)
- Data: PostgreSQL + Prisma
- AI layer:
  - Context pack builder (client/project/deal/ticket)
  - Prompt orchestration service
  - Recommendation engine + confidence scoring
  - Write-action guardrails (approval for medium/high impact writes)
- Automation engine:
  - Trigger evaluator (schedule/event)
  - Action executor + idempotency key
  - Run logs and retry policy
- Real-time layer (phase 2): chat + notifications via websockets/SSE

## 6) Phased Implementation Roadmap
### Milestone A (done/started)
- App scaffold, Prisma foundation schema, architecture blueprint.

### Milestone B
- Auth/workspace bootstrap + role checks
- CRUD for CRM core entities
- Dashboard read models

### Milestone C
- Projects/tasks/kanban
- Tickets + comments
- Basic chat channels/messages

### Milestone D
- AI context service + recommendations endpoint
- AI task generation with approval workflow
- Weekly briefing automation

### Milestone E
- Search + command palette actions
- Notification center + activity feed
- Hardening: tests, audit coverage, validation, error states
