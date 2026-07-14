# Project-local Copilot instructions for Task Board Lite

This file is only for the Task Board Lite project. It does not affect other repositories.

## Core rules

1. Keep the scope to the MVP. Do not introduce login, complex permissions, real-time collaboration, or other large features unless the user explicitly asks.
2. Team isolation is a non-negotiable requirement. The backend must be the source of truth for team-scoped data access.
3. Treat task status updates as a critical path. Frontend drag-and-drop must be backed by backend persistence and tests.
4. Prefer test-first development for backend and frontend behavior that affects team isolation or status transitions.
5. Keep documentation and code aligned. If behavior, interfaces, or startup steps change, update the relevant Markdown files.
6. Avoid hard-coded secrets. Use environment variables and placeholder values only.
7. Favor simple, explicit architecture over premature abstraction.

## Preferred implementation approach

- Frontend: React + Vite + TypeScript
- Backend: Python + FastAPI
- Database: SQLite for local development, PostgreSQL for deployment
- Testing: pytest for backend, Vitest + Testing Library for frontend
- CI/CD: GitHub Actions for automated test and build checks

## Delivery expectations

- The project must include a runnable MVP, a README, and at least one backend test and one frontend test.
- The design and implementation must clearly explain how team isolation and task status updates are handled.
- Any AI-generated code must be reviewed for correctness, scope, and reliability.
