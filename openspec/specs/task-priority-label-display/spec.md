# task-priority-label-display

## Purpose
Define consistent saved-task priority label rendering behavior, including fallback semantics when references are missing.

## Requirements

### Requirement: Visible priority label for each saved task
The system SHALL display a priority label for every task shown in saved task list views.

#### Scenario: Render label from assigned priority
- **WHEN** a saved task with a valid priority reference is rendered in the task list
- **THEN** the UI shows the priority name as a visible label on that task item

#### Scenario: Update reflected after priority reassignment
- **WHEN** a user updates an existing task and assigns a different priority
- **THEN** the refreshed task list shows the updated priority label for that task

### Requirement: Fallback label for unresolved priority reference
The system MUST render a deterministic fallback label when a task cannot be matched to an existing priority record.

#### Scenario: Missing priority entity fallback
- **WHEN** a saved task references a priority identifier that is not present in current priority records
- **THEN** the UI renders the task with the fallback label `No priority` instead of blank or error output

#### Scenario: Null or empty priority fallback
- **WHEN** a saved task has no assigned priority reference
- **THEN** the UI renders the fallback label `No priority`

