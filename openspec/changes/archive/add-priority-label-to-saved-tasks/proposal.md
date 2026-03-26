## Why

Saved tasks currently do not show a clear priority label in the primary task list, which makes quick triage harder for users. Adding a visible priority label improves scanability and aligns the UI with the existing priority data model.

## What Changes

- Update task-list presentation so each saved task visibly shows its assigned priority label.
- Define behavior for tasks with missing/removed priority references so the UI remains clear and stable.
- Ensure add/update flows continue to persist priority assignment and immediately reflect the label in rendered task rows/cards.
- Update documentation and acceptance expectations for task list UI behavior.

## Capabilities

### New Capabilities
- `task-priority-label-display`: Defines consistent rendering and fallback behavior for priority labels in saved task views.

### Modified Capabilities
- `task-ui-and-documentation`: Extend task list UI requirements to explicitly require visible priority labels on saved tasks.

## Impact

- Affected specs: `openspec/specs/task-ui-and-documentation/spec.md` (modified), `openspec/changes/add-priority-label-to-saved-tasks/specs/task-priority-label-display/spec.md` (new).
- Likely affected code: `src/ui/app.ts`, task rendering helpers, and related CSS in `src/styles/main.css`.
- No backend/API dependency changes; behavior remains within existing TypeScript browser app and IndexedDB-backed data.
