# Interview Kanban

A DB-backed Kanban board for practicing an AI-assisted technical screen. The app is intentionally small enough to extend quickly while still covering product judgment, persistence, API routes, validation, and UI polish.

## Setup

```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The Docker Postgres connection string is:

```txt
postgresql://interview:interview@127.0.0.1:55432/interview_kanban?schema=public
```

## Useful Commands

```bash
npm run lint
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

## Practice Prompts

- Add overdue due-date highlighting and explain the edge cases.
- Add optimistic UI when moving a task between columns.
- Add a compact activity log to each task.
- Add a filter for unassigned or overdue tasks.
- Improve the empty state for a first-time user.
- Add a confirmation step before deleting a task.
- Explain the data model and what you would change for teams or auth.
- Find and fix a deliberately introduced task update bug.

## Interview Focus

Use the project to practice guiding AI with clear constraints:

- define the user-facing behavior before asking for code
- keep schema and API changes small
- ask for acceptance checks
- review generated code for validation, error states, and accessibility
- run lint/build before calling the feature done
