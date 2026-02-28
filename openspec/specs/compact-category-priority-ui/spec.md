# compact-category-priority-ui

## Purpose
Define compact browser UI panels for category and priority CRUD so management controls remain available without dominating task workflow space.

## Requirements

### Requirement: Compact category management panel
The system SHALL provide a compact category management panel in the browser UI that supports create, list, update, and delete operations without taking substantial page space.

#### Scenario: Create category from compact panel
- **WHEN** a user submits a valid category name in the compact category panel
- **THEN** the system creates the category asynchronously and refreshes the category list in the same compact panel

#### Scenario: Edit category inline in compact panel
- **WHEN** a user updates an existing category through compact inline controls
- **THEN** the system persists the update asynchronously and displays the updated category in the compact list

#### Scenario: Delete category from compact panel
- **WHEN** a user triggers delete for a category in the compact panel
- **THEN** the system attempts asynchronous deletion and shows a concise success or validation error message within the panel

### Requirement: Compact priority management panel
The system SHALL provide a compact priority management panel in the browser UI that supports create, list, update, and delete operations without taking substantial page space.

#### Scenario: Create priority from compact panel
- **WHEN** a user submits a valid priority entry in the compact priority panel
- **THEN** the system creates the priority asynchronously and refreshes the priority list in the same compact panel

#### Scenario: Edit priority inline in compact panel
- **WHEN** a user updates an existing priority through compact inline controls
- **THEN** the system persists the update asynchronously and displays the updated priority in the compact list

#### Scenario: Delete priority from compact panel
- **WHEN** a user triggers delete for a priority in the compact panel
- **THEN** the system attempts asynchronous deletion and shows a concise success or validation error message within the panel

### Requirement: Compact layout constraints for management controls
The system MUST render category and priority management controls in a compact layout with restrained spacing and sizing so these controls remain visually secondary to the main task workflow.

#### Scenario: Compact management controls on load
- **WHEN** the application UI is rendered
- **THEN** category and priority CRUD controls appear in compact sections that avoid large spacing, oversized typography, or full-width dominance
