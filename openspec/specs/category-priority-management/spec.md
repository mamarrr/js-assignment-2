# category-priority-management

## Purpose
Define category and priority management with asynchronous CRUD operations and referential integrity against task data.

## Requirements

### Requirement: Category CRUD management
The system SHALL provide create, read, update, and delete operations for Category entities using asynchronous persistence.

#### Scenario: Create category
- **WHEN** a user submits a valid new category name
- **THEN** the system stores the category and returns it with a unique identifier

#### Scenario: Update category
- **WHEN** a user updates an existing category with valid values
- **THEN** the system persists the changes and returns the updated category

#### Scenario: Delete unused category
- **WHEN** a user deletes a category that is not referenced by any task
- **THEN** the system removes the category and it is no longer available for task assignment

### Requirement: Priority CRUD management
The system SHALL provide create, read, update, and delete operations for Priority entities using asynchronous persistence.

#### Scenario: Create priority
- **WHEN** a user submits a valid new priority definition
- **THEN** the system stores and returns the new priority with a unique identifier

#### Scenario: Update priority
- **WHEN** a user updates an existing priority with valid values
- **THEN** the system persists the changes and returns the updated priority

#### Scenario: Delete unused priority
- **WHEN** a user deletes a priority that is not referenced by any task
- **THEN** the system removes the priority and it is no longer available for task assignment

### Requirement: Referential integrity for category and priority deletion
The system MUST enforce referential integrity between Task records and Category/Priority domains during delete operations.

#### Scenario: Prevent deleting referenced category
- **WHEN** a delete request targets a category that is referenced by one or more tasks
- **THEN** the system rejects the delete with a validation error describing the active references

#### Scenario: Prevent deleting referenced priority
- **WHEN** a delete request targets a priority that is referenced by one or more tasks
- **THEN** the system rejects the delete with a validation error describing the active references

