## Context

The current application already includes domain models and async services for categories and priorities, and main task interactions are available in the browser UI. However, category and priority CRUD flows are not exposed through compact user-facing controls. The change must integrate new controls into the existing UI architecture with minimal layout impact while preserving existing task workflows and strict TypeScript/CSS separation.

## Goals / Non-Goals

**Goals:**
- Add compact UI controls for full Category CRUD behavior.
- Add compact UI controls for full Priority CRUD behavior.
- Reuse existing service-layer async operations and error handling patterns.
- Keep category/priority controls visually small and non-dominant in page layout.
- Maintain accessibility and predictable interaction feedback (success/error messages and list refresh).

**Non-Goals:**
- Re-architecting repositories, services, or domain entities.
- Introducing new storage backends or changing IndexedDB schema for this feature.
- Redesigning the full task UI layout beyond the minimum changes needed for compact management panels.
- Adding advanced bulk actions (mass edit/delete) for categories or priorities.

## Decisions

1. **Embed compact management panels into existing app layout instead of separate screens/modals.**  
   - **Rationale:** Minimal footprint is best achieved by inline, collapsible or tightly grouped sections adjacent to current controls. This avoids navigation overhead and keeps the app single-view.  
   - **Alternatives considered:**
     - Full-page management views: rejected due to larger UI footprint and context switching.
     - Modal-heavy flows: rejected as it introduces interaction overhead and can feel larger than compact inline controls.

2. **Use existing `categoryService` and `priorityService` as the only mutation/query interface from UI handlers.**  
   - **Rationale:** Preserves validation/integrity logic in the domain/service layer and avoids duplicated UI-side business rules.
   - **Alternatives considered:**
     - Direct repository calls from UI: rejected due to bypassing service safeguards and weaker layering.

3. **Use small, reusable UI primitives in `app.ts` for list-row actions (edit/delete) and quick-add inputs.**  
   - **Rationale:** A shared rendering pattern for both Category and Priority sections reduces code duplication and keeps controls visually consistent.
   - **Alternatives considered:**
     - Separate bespoke rendering logic per section: rejected because it increases maintenance and drift risk.

4. **Constrain styling updates to targeted classes in `main.css` dedicated to compact management blocks.**  
   - **Rationale:** Limits regression risk in existing task UI while enforcing small spacing, compact typography, and button sizing for new controls.
   - **Alternatives considered:**
     - Broad global style changes: rejected as risky and unnecessary for a scoped feature.

## Risks / Trade-offs

- **[Risk] Dense compact layout may reduce readability/clickability** → **Mitigation:** keep minimum interactive target sizes and clear spacing; test common viewport widths.
- **[Risk] Inline editing state complexity may cause stale UI after async operations** → **Mitigation:** centralize refresh flow after each mutation and reset transient edit state deterministically.
- **[Risk] Delete failures from referential integrity rules may feel unclear to users** → **Mitigation:** map service errors to concise inline messages near affected section.
- **[Trade-off] Minimal UI footprint limits explanatory text and affordances** → **Mitigation:** prioritize clear labels/placeholders and concise status messaging.

## Migration Plan

1. Add compact category and priority management UI blocks in [`src/ui/app.ts`](src/ui/app.ts).
2. Wire async CRUD handlers to existing category/priority services and existing app-level refresh/error mechanisms.
3. Add scoped compact-layout styles in [`src/styles/main.css`](src/styles/main.css).
4. Validate behavior with manual browser checks: create/update/delete success paths, blocked delete paths, and visual compactness.
5. Rollback strategy: revert UI and CSS changes for new compact blocks; no data migration required.

## Open Questions

- Should compact panels be always visible, or collapsed by default to save additional space?
- Should priority rows display only name or include value/color metadata in compact mode when available?
- Should management controls be shown to all users equally, or guarded by future role/permission requirements?
