## Context

The current browser UI stores and renders tasks with category and priority associations, but saved task rows/cards do not consistently expose a human-readable priority label in the main list view. The proposal introduces explicit priority-label visibility and fallback behavior so users can quickly scan urgency without opening edit controls. Constraints remain unchanged: TypeScript strict mode, IndexedDB-backed async flows, and styling through external CSS.

## Goals / Non-Goals

**Goals:**
- Ensure every rendered saved task shows a clear priority label derived from its linked priority entity.
- Define deterministic fallback rendering when a task references a missing/deleted priority (e.g., `No priority`).
- Keep add/update/list flows behaviorally consistent so priority label updates appear immediately after persistence changes.
- Scope changes to existing UI/rendering and specification artifacts needed for implementation readiness.

**Non-Goals:**
- Redesigning category/priority CRUD UX or task form layout beyond what is necessary for label visibility.
- Changing Task domain schema or IndexedDB store structure.
- Introducing new filtering/sorting semantics tied to priority labels in this change.

## Decisions

1. **Render labels from authoritative priority records, not duplicated task text**  
   Priority labels will be resolved by matching `task.priorityId` (or equivalent existing priority reference) against the current priority collection before rendering.  
   - *Why:* avoids divergence between task snapshots and edited priority names.  
   - *Alternative considered:* persisting a copied priority name on each task. Rejected because it adds synchronization burden and migration complexity.

2. **Use explicit fallback label for unresolved references**  
   If no matching priority entity exists, UI renders a neutral fallback label (`No priority`) instead of blank text or throwing.  
   - *Why:* preserves UI stability and user comprehension during legacy data or referential edge cases.  
   - *Alternative considered:* hide label when unresolved. Rejected due to ambiguous meaning and poorer accessibility.

3. **Style via reusable badge/label class in existing stylesheet**  
   Add compact CSS class(es) in `src/styles/main.css` for consistent visual treatment (contrast, spacing, readable text).  
   - *Why:* maintains separation-of-concerns and consistent professional styling requirements.  
   - *Alternative considered:* inline style construction in UI render code. Rejected due to existing requirement to keep styling external.

4. **Specify requirements in both modified and new capability specs**  
   - Modify `task-ui-and-documentation` to require visible priority labels in task list renderings.
   - Add `task-priority-label-display` capability for label resolution/fallback semantics and acceptance scenarios.  
   - *Why:* keeps UI surface requirement and detailed label behavior both explicit and testable.

## Risks / Trade-offs

- **[Risk] Inconsistent existing data references** → **Mitigation:** require fallback rendering path and include scenario coverage for unresolved priority references.
- **[Risk] Visual clutter in compact task list UI** → **Mitigation:** use compact badge styling and avoid additional controls; display only one concise label.
- **[Trade-off] Runtime label lookup during rendering** → **Mitigation:** leverage already-loaded priority list/state; if needed, precompute id→name map during render cycle.

## Migration Plan

- No schema/data migration required.
- Rollout is additive UI/spec behavior: implement render + style updates, update docs/tests, then verify by creating/editing tasks with different priorities and with unresolved priority references.
- Rollback strategy: revert UI label rendering and related CSS/spec delta files for this change.

## Open Questions

- Should fallback text be `No priority` or `Unknown priority` for best UX consistency with current wording elsewhere?
- Should priority labels in list view include semantic color variants by priority level, or remain neutral text-only in this change?
