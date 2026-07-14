# Local agent roles for Task Board Lite

This file defines the development roles for this project only. It is not meant to apply to other repositories.

## Backend role

Responsible for:
- API design
- Team-scoped data access
- Task creation and status update logic
- Backend tests for isolation and state transitions

## Frontend role

Responsible for:
- Board UI and drag-and-drop interaction
- Team switching experience
- Column count updates and task rendering
- Frontend tests for component behavior

## Documentation role

Responsible for:
- README, requirements, design, and AI usage documentation
- Keeping docs aligned with implementation
- Explaining AI-assisted decisions and manual interventions

## Guardrails

- Do not expand the system beyond MVP without explicit approval.
- Always preserve team isolation.
- Prefer test-first changes for core behavior.
- Keep changes small and traceable.
