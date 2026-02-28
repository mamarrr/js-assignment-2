## MODIFIED Requirements

### Requirement: Browser UI for task commands
The system SHALL provide a browser UI that enables add, list, update, delete, filter, and search command flows for tasks, SHALL include compact category and priority CRUD controls integrated into the same UI, and SHALL display a visible priority label on each saved task in list views.

#### Scenario: Add task from UI
- **WHEN** a user submits a valid add form in the UI
- **THEN** the task is persisted and the visible task list updates to include the new task

#### Scenario: Update and delete task from UI
- **WHEN** a user edits or deletes an existing task through UI controls
- **THEN** the persisted task data changes accordingly and the visible list reflects the operation result

#### Scenario: Access category and priority CRUD controls from main UI
- **WHEN** a user opens the task manager interface
- **THEN** category and priority CRUD controls are available without leaving the main page context

#### Scenario: Saved task shows priority label
- **WHEN** the task list renders a saved task entry
- **THEN** the UI shows a visible priority label for that task using its assigned priority or configured fallback
