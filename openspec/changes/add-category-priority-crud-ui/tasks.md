## 1. UI Structure for Compact Management Panels

- [x] 1.1 Add compact Category and Priority management sections to [`src/ui/app.ts`](src/ui/app.ts) within the main page flow
- [x] 1.2 Add reusable render helpers for compact list rows and inline edit state handling for both entities
- [x] 1.3 Ensure management panels can refresh independently after async CRUD actions without full app reset

## 2. Category CRUD UI Wiring

- [x] 2.1 Implement compact create-category form submission bound to category service async create flow
- [x] 2.2 Implement category list rendering with inline edit controls (save/cancel) and async update flow
- [x] 2.3 Implement category delete action with async error handling for referential integrity violations and inline status messaging

## 3. Priority CRUD UI Wiring

- [x] 3.1 Implement compact create-priority form submission bound to priority service async create flow
- [x] 3.2 Implement priority list rendering with inline edit controls (save/cancel) and async update flow
- [x] 3.3 Implement priority delete action with async error handling for referential integrity violations and inline status messaging

## 4. Compact Styling and UX Feedback

- [x] 4.1 Add scoped compact-management styles in [`src/styles/main.css`](src/styles/main.css) for spacing, typography, and control sizes
- [x] 4.2 Ensure compact sections remain visually secondary to task workflows across common viewport sizes
- [x] 4.3 Standardize concise success/error feedback presentation for category and priority operations

## 5. Verification and Documentation Alignment

- [x] 5.1 Manually verify create/update/delete success and blocked-delete scenarios for category and priority panels
- [x] 5.2 Confirm no regressions in existing task UI commands after integrating compact management controls
- [x] 5.3 Update documentation/prompt evidence files if implementation introduces new user-facing behavior notes
