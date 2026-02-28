# category-priority-management

## Purpose
Define category and priority management with asynchronous CRUD operations and referential integrity against task data.

## Requirements

### Requirement: Category CRUD management
The system SHALL provide create, read, update, and delete operations for Category entities using asynchronous persistence, and SHALL expose these operations through browser UI controls for end users.

#### Scenario: Create category
- **WHEN** a user submits a valid new category name
- **THEN** the system stores the category and returns it with a unique identifier

#### Scenario: Update category
- **WHEN** a user updates an existing category with valid values
- **THEN** the system persists the changes and returns the updated category

#### Scenario: Delete unused category
- **WHEN** a user deletes a category that is not referenced by any task
- **THEN** the system removes the category and it is no longer available for task assignment

#### Scenario: Manage category via browser UI
- **WHEN** a user performs create, update, or delete actions from category management controls in the browser UI
- **THEN** the system executes the corresponding asynchronous category operation and updates the visible category list to reflect the result

### Requirement: Priority CRUD management
The system SHALL provide create, read, update, and delete operations for Priority entities using asynchronous persistence, and SHALL expose these operations through browser UI controls for end users.

#### Scenario: Create priority
- **WHEN** a user submits a valid new priority definition
- **THEN** the system stores and returns the new priority with a unique identifier

#### Scenario: Update priority
- **WHEN** a user updates an existing priority with valid values
- **THEN** the system persists the changes and returns the updated priority

#### Scenario: Delete unused priority
- **WHEN** a user deletes a priority that is not referenced by any task
- **THEN** the system removes the priority and it is no longer available for task assignment

#### Scenario: Manage priority via browser UI
- **WHEN** a user performs create, update, or delete actions from priority management controls in the browser UI
- **THEN** the system executes the corresponding asynchronous priority operation and updates the visible priority list to reflect the result

### Requirement: Referential integrity for category and priority deletion
The system MUST enforce referential integrity between Task records and Category/Priority domains during delete operations, including when deletes are initiated from browser UI controls.

#### Scenario: Prevent deleting referenced category
- **WHEN** a delete request targets a category that is referenced by one or more tasks
- **THEN** the system rejects the delete with a validation error describing the active references

#### Scenario: Prevent deleting referenced priority
- **WHEN** a delete request targets a priority that is referenced by one or more tasks
- **THEN** the system rejects the delete with a validation error describing the active references

#### Scenario: Show delete integrity error in UI
- **WHEN** a user attempts to delete a referenced category or priority from the browser UI
- **THEN** the UI presents a concise validation error and keeps existing list data unchanged

