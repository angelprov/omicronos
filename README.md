# Agency OS

AI-native operating system for a lean digital agency.

## What exists now

- Next.js + TypeScript application shell
- Core module navigation:
  - Dashboard
  - CRM
  - Clients
  - Projects
  - Tickets
  - Chat
  - AI Workspace
  - Automations
  - Settings
- Initial operational screens with realistic mock data
- Prisma schema covering CRM, project ops, tickets, chat, AI, automations, audit logs
- AI/automation service scaffolding:
  - Context pack builder
  - Recommendation engine
  - Automation trigger evaluation

## Documentation

- `docs/agency-os-master-plan.md` → full phased product + architecture plan
- `docs/agency-os-blueprint.md` → concise blueprint snapshot
- `docs/system-architecture.md` → architecture summary

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Next build steps (priority order)

1. Auth + workspace bootstrap
2. Prisma migrations + seed scripts
3. CRUD APIs for CRM / projects / tasks / tickets
4. AI recommendation API with approval workflow
5. Automation runner with run logs
6. Notification center + global search
7. End-to-end tests for critical flows

## Suggested environment

Create `.env`:

```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/agency_os"
```
