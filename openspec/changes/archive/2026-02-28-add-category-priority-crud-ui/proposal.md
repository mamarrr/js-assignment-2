## Why

Category and priority entities already support asynchronous CRUD in the domain and persistence layers, but users currently lack direct browser controls to manage them. A compact UI for these operations is needed now so category/priority administration can be done inline without consuming significant page space.

## What Changes

- Add a minimal, space-efficient browser UI section for Category CRUD operations (create, list, edit, delete).
- Add a minimal, space-efficient browser UI section for Priority CRUD operations (create, list, edit, delete).
- Integrate category/priority UI actions with existing async services and display operation results/errors.
- Update UI layout and styling rules to keep category/priority management visually compact and non-intrusive within the existing page.

## Capabilities

### New Capabilities
- `compact-category-priority-ui`: Provide dedicated, minimal-footprint UI interactions for managing category and priority records.

### Modified Capabilities
- `category-priority-management`: Extend requirements to cover user-facing browser UI behavior for existing category and priority CRUD flows.
- `task-ui-and-documentation`: Extend task manager UI requirements to include compact layout constraints and interaction patterns for category/priority CRUD controls.

## Impact

- Affected specs: `category-priority-management`, `task-ui-and-documentation`, and new `compact-category-priority-ui`.
- Affected code areas: [`src/ui/app.ts`](src/ui/app.ts), [`src/styles/main.css`](src/styles/main.css), and potentially UI wiring in [`src/main.ts`](src/main.ts).
- No new external dependencies or API surface expected; change primarily affects front-end behavior and presentation.
