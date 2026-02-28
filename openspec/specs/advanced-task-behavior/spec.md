# advanced-task-behavior

## Purpose
Define advanced task behavior for recurrence, dependency awareness, and task statistics derived from stored task data.

## Requirements

### Requirement: Recurring task continuation
The system SHALL support recurring tasks and MUST create the next logical occurrence when a recurring task is marked completed.

#### Scenario: Complete daily recurring task
- **WHEN** a daily recurring task is marked completed
- **THEN** the system marks the current task completed and creates a new task occurrence for the next recurrence date

### Requirement: Dependency-aware task state
The system SHALL support task dependencies and MUST prevent invalid dependency graphs.

#### Scenario: Prevent cyclic dependencies
- **WHEN** a create or update request introduces a cycle in task dependencies
- **THEN** the system rejects the request with a dependency validation error

#### Scenario: Track blocked task status
- **WHEN** a task has at least one dependency that is not completed
- **THEN** the system marks or reports the task as blocked in query/statistics results

### Requirement: Task statistics generation
The system SHALL produce statistics derived from stored task data.

#### Scenario: Generate summary statistics
- **WHEN** statistics are requested
- **THEN** the system returns at least counts by status, priority, and category
