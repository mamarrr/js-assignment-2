# task-validation-and-domain-model

## Purpose
Define strict TypeScript domain modeling and task input validation constraints before persistence.

## Requirements

### Requirement: Strictly typed class-based domain model
The system SHALL define class-based TypeScript domain models for Task, Category, and Priority, and MUST compile under strict TypeScript mode.

#### Scenario: Construct valid task domain object
- **WHEN** valid task attributes are supplied to the Task model
- **THEN** the model instance is created with strongly typed fields for id, title, description, status, priority, category, dueDate, and tags

### Requirement: Input validation for task constraints
The system MUST validate task input before persistence, including title presence, due date format, and tags constraints.

#### Scenario: Reject missing title
- **WHEN** a create or update request contains an empty title
- **THEN** the system rejects the request with a validation error

#### Scenario: Reject invalid due date format
- **WHEN** a create or update request contains a due date that is not null and not in YYYY-MM-DD format
- **THEN** the system rejects the request with a validation error

#### Scenario: Reject invalid tags
- **WHEN** a create or update request contains tags that are not an array of non-empty strings
- **THEN** the system rejects the request with a validation error
