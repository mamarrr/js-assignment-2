# task-query-and-organization

## Purpose
Define deterministic task query behavior for listing, filtering, searching, and sorting persisted tasks.

## Requirements

### Requirement: Task listing with filter, search, and sort
The system SHALL provide task listing that supports filtering, searching, and sorting across persisted tasks.

#### Scenario: Filter tasks by category and status
- **WHEN** the user applies a category filter and status filter
- **THEN** the system returns only tasks matching both filter criteria

#### Scenario: Search tasks by text
- **WHEN** the user enters a search query
- **THEN** the system returns tasks whose title, description, or tags match the query

#### Scenario: Sort listed tasks
- **WHEN** the user selects sort by due date ascending
- **THEN** the system returns filtered/searched tasks ordered by earliest due date first

### Requirement: Query operations are composable
The system MUST apply search, filter, and sort criteria deterministically in one query flow.

#### Scenario: Combined query execution
- **WHEN** filter, search, and sort are all provided in one request
- **THEN** the system applies all criteria and returns a consistent, reproducible result set

