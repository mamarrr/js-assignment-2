## 1. Project Setup and Structure

- [x] 1.1 Create and verify folder structure for domain models, repositories, services, UI, and utilities under `src/`
- [x] 1.2 Configure/confirm strict TypeScript settings and build scripts in project configuration
- [x] 1.3 Add base app bootstrap wiring between HTML entrypoint and TypeScript application initialization

## 2. Domain Models and Validation

- [x] 2.1 Implement class-based domain models for Task, Category, and Priority with typed fields
- [x] 2.2 Define status/priority/category types or enums and shared task interfaces
- [x] 2.3 Implement validation for title, dueDate (`YYYY-MM-DD` or null), and tags array constraints
- [x] 2.4 Add typed domain/service error classes for validation and dependency violations

## 3. IndexedDB Persistence Layer

- [x] 3.1 Implement IndexedDB initialization with versioned schema and object stores for tasks/categories/priorities
- [x] 3.2 Implement a generic base CRUD repository abstraction for shared IndexedDB persistence behavior
- [x] 3.3 Implement repository methods for task create/read/update/delete operations using the generic base abstraction
- [x] 3.4 Implement repository methods for category and priority create/read/update/delete operations using the generic base abstraction
- [x] 3.5 Implement repository query helpers for list retrieval and constrained filtering input
- [x] 3.6 Add consistent async error handling wrappers for transaction/request failures in the shared base repository path

## 4. Service Layer and Core Task Operations

- [x] 4.1 Implement TaskService create/update flows that run validation before persistence
- [x] 4.2 Implement list/delete/get-by-id operations through repository abstraction
- [x] 4.3 Implement composable query pipeline for filter + search + sort behavior
- [x] 4.4 Implement at least three generic utility functions (e.g., `groupBy<T>`, `sortBy<T>`, date helper)
- [x] 4.5 Implement CategoryService and PriorityService CRUD flows with typed validation/errors
- [x] 4.6 Enforce referential integrity checks before deleting category/priority referenced by tasks
- [x] 4.7 Keep recurrence, dependency checks, and query composition in domain-specific layers outside the generic base repository

## 5. Advanced Task Behavior

- [x] 5.1 Implement recurring-task metadata handling and next-occurrence materialization on completion
- [x] 5.2 Implement dependency graph validation to prevent cyclic dependencies
- [x] 5.3 Implement blocked-task evaluation for unresolved dependencies
- [x] 5.4 Implement statistics aggregation (minimum counts by status, priority, and category)

## 6. UI Features and Styling

- [x] 6.1 Build task form and list UI flows for add/list/update/delete actions
- [x] 6.2 Add UI controls for filter, search, and sort and wire them to service query methods
- [x] 6.3 Render blocked/recurring/dependency-relevant task indicators in the list view
- [x] 6.4 Implement professional styling in separate CSS file(s) and ensure no inline style logic replaces them

## 7. Documentation and Delivery Artifacts

- [x] 7.1 Create/update `README.md` with setup, run, and usage instructions
- [x] 7.2 Create/update `prompts.md` with user-written AI prompts used during development
- [x] 7.3 Validate end-to-end feature checklist against spec requirements and fix remaining gaps
- [x] 7.4 Run final build/type checks and ensure strict-mode TypeScript compliance
