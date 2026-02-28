## Context

The change introduces a full browser-based task management utility built with TypeScript, HTML, and CSS, with persistent client-side storage in IndexedDB. Current project scaffolding exists, but detailed technical direction is required to ensure strict-mode TypeScript, class-based domain boundaries, async error-handled operations, and advanced features (recurrence, dependencies, statistics) are implemented coherently.

Constraints include no pure JavaScript source files, separate CSS assets, and assignment deliverables requiring prompts evidence and usage documentation. Since multiple modules are involved (domain models, persistence, services, UI, and documentation), a shared architecture is necessary before implementation.

## Goals / Non-Goals

**Goals:**
- Define a modular architecture for domain entities, storage repository, application services, command/query handling, and UI rendering.
- Establish IndexedDB access strategy with typed records, versioning, and robust async error handling.
- Specify validation flow and normalization rules for `title`, `dueDate`, and `tags`.
- Define recurrence and task-dependency processing rules to prevent invalid execution states (e.g., cyclic dependencies).
- Define a consistent UI state/update strategy for add/list/update/delete/filter/search/sort operations.
- Ensure outputs include required documentation artifacts and prompt logging.

**Non-Goals:**
- Building backend APIs or multi-user synchronization.
- Implementing authentication/authorization.
- Supporting offline sync conflict resolution across devices.
- Building advanced visualization dashboards beyond required task statistics.

## Decisions

1. **Layered class-based architecture**
   - Decision: Split implementation into domain classes, repository layer, service layer, and UI/controller layer.
   - Rationale: Keeps business logic independent from storage and DOM concerns, improving testability and maintainability under strict TypeScript.
   - Alternatives considered:
     - Single-file procedural app: faster initially but difficult to evolve with recurrence/dependency complexity.
     - Heavy framework approach: unnecessary for assignment scope and adds tooling complexity.

2. **IndexedDB abstraction via repository pattern**
   - Decision: Implement a `TaskRepository` (and related repositories as needed) wrapping IndexedDB operations behind typed async methods.
   - Rationale: Centralizes persistence logic and error translation, avoids IndexedDB API leakage into UI and services.
   - Alternatives considered:
     - Direct IndexedDB calls in UI handlers: simpler to start but error-prone and hard to refactor.
     - LocalStorage fallback: insufficient for structured querying and scalable task data.

3. **Domain modeling with explicit value objects/enums**
   - Decision: Use classes/interfaces for `Task`, `Category`, `Priority`, and enums/unions for status/priority identifiers.
   - Rationale: Enforces type-safe contracts and clear domain boundaries; aligns with assignment requirement to use classes.
   - Alternatives considered:
     - Loose object maps: weaker validation and higher runtime error risk.

4. **Validation at service boundary before persistence**
   - Decision: Add dedicated validation utilities executed in create/update service methods; reject invalid input with typed errors.
   - Rationale: Ensures consistent constraints regardless of UI entry point and keeps repository focused on persistence.
   - Alternatives considered:
     - UI-only validation: can be bypassed and duplicates logic.
     - Repository-level validation only: mixes domain policy with storage concerns.

5. **Dependency graph checks for task relationships**
   - Decision: Represent dependencies as task ID arrays and validate acyclic graph on create/update.
   - Rationale: Prevents impossible completion flows and enables future statistics on blocked tasks.
   - Alternatives considered:
     - Allow cycles and resolve at runtime: leads to inconsistent states and complex edge handling.

6. **Recurrence materialization strategy**
   - Decision: Store recurrence metadata on tasks and materialize next occurrence when a recurring task is completed.
   - Rationale: Avoids pre-generating large task sets while keeping user-visible behavior predictable.
   - Alternatives considered:
     - Pre-generate future instances: simpler queries but risks data bloat and stale schedules.

7. **UI orchestration with state-driven rendering helpers**
   - Decision: Keep lightweight in-memory state (current filters/search/sort selection) and re-render list from service query results.
   - Rationale: Minimizes DOM mutation bugs and supports command-like operations consistently.
   - Alternatives considered:
     - Manual incremental DOM updates per action: harder to keep consistent with multiple query modes.

8. **Utilities strategy (minimum three generic helpers)**
   - Decision: Implement generic helpers such as `groupBy<T>()`, `sortBy<T>()`, and `safeParseDate()`/`isValidDateString()`.
   - Rationale: Satisfies assignment requirement while improving reuse across statistics, sorting, and validation.

9. **Documentation and prompt evidence integration**
   - Decision: Maintain user prompt log in `prompts.md` and produce comprehensive usage details in README.
   - Rationale: Meets deliverable requirements and supports traceability of AI-assisted development.

## Risks / Trade-offs

- **[Risk] IndexedDB API complexity and browser-specific quirks** → Mitigation: Encapsulate all DB operations in repository, define consistent transaction/error wrappers, and keep schema minimal.
- **[Risk] Dependency cycle detection adds algorithmic complexity** → Mitigation: Use DFS-based cycle validation with clear unit-level checks in service logic.
- **[Risk] Recurrence behavior ambiguity (e.g., due dates across months)** → Mitigation: Document recurrence rules explicitly in specs and implement deterministic date rules.
- **[Risk] UI scope creep from "professional looking" styling requirement** → Mitigation: Define bounded UI component set and CSS style guide early.
- **[Risk] Tight coupling between command actions and UI controls** → Mitigation: Route all operations through service APIs and reuse query interfaces for list/filter/search/sort.
- **[Risk] Limited time for both implementation and documentation** → Mitigation: Align tasks file to produce implementation in dependency order and reserve final step for README/prompts verification.

## Migration Plan

- Introduce/confirm project folder structure for domain, repositories, services, UI, and utilities.
- Implement core models and validation utilities first, then repository with IndexedDB schema initialization.
- Implement service layer (CRUD, query, recurrence, dependency checks, statistics).
- Integrate service methods with UI command handlers and rendering.
- Add/complete CSS styling in separate stylesheet(s).
- Verify strict TypeScript compliance and build checks.
- Finalize README and prompts evidence updates.

Rollback strategy: if any advanced feature destabilizes core flow, temporarily disable that feature behind service-level guard while preserving CRUD + persistence baseline, then reintroduce incrementally.

## Open Questions

- What recurrence frequencies are mandatory (daily/weekly/monthly/custom interval)?
- Should task dependencies be limited to same category or allow cross-category links?
- What exact statistics are expected (counts by status/priority/category, overdue counts, completion trends)?
- Should search include tags and description by default, or title-only with optional extended mode?
