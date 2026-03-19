# Agency OS System Architecture (MVP+)

## Module Boundaries
- `src/modules/crm` (contacts, orgs, leads, deals, activities)
- `src/modules/clients` (client profile, health, account intelligence)
- `src/modules/projects` (projects, milestones, tasks, boards)
- `src/modules/tickets` (triage, ownership, resolution)
- `src/modules/chat` (channels, messages, mentions)
- `src/modules/ai` (context, prompts, recommendations, summaries)
- `src/modules/automations` (triggers, runs, policies)
- `src/modules/core` (auth, permissions, audit, notifications)

## AI Orchestration Model
1. **Context Retrieval Layer**
   - Builds context packs by scope (workspace/client/project/deal/ticket)
   - Pulls structured facts + recent timeline + unresolved risks
2. **Prompt Orchestrator**
   - Uses intent templates (strategy, diagnosis, planning, summarization)
   - Injects guardrails: known facts vs inferred assumptions
3. **Action Suggestion Engine**
   - Produces machine-readable `actions[]` with confidence score
   - Classifies: `read-only`, `approval-required`, `safe-auto`
4. **Execution Layer**
   - Approval queue for medium/high impact writes
   - Auto execution only for low-risk bounded actions
5. **Memory Layer**
   - Stores compact structured memory records in `AIMemory`
   - Summaries and recommendations archived for later retrieval

## Automation Architecture
- Trigger types: schedule, event, manual
- Event examples:
  - `task.overdue.detected`
  - `project.milestone.stalled`
  - `deal.stale.7d`
  - `client.health.downgraded`
- Run pipeline:
  1. trigger matched
  2. idempotency key generated
  3. context pack built
  4. AI or deterministic steps executed
  5. run logs + outcomes persisted

## Real-time Model (Phase 2)
- Chat and notifications via websocket/SSE
- Event bus fan-out from domain events to realtime adapters

## Permissions Model
- Workspace role-based with policy gates:
  - owner/admin/member/client
- Per-resource checks: read/write/delete + AI execute approval
- Audit on all write actions and automation executions
