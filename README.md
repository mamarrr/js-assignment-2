## Task Manager (TypeScript + IndexedDB)

A browser-based task manager built with TypeScript, Vite, and IndexedDB.

### Features

- Task CRUD with persistent IndexedDB storage
- Category and priority domain management with referential integrity checks
- Validation for title, due date (`YYYY-MM-DD`), tags, and recurrence
- Dependency-aware tasks with cycle prevention and blocked-state evaluation
- Recurring task support with next-occurrence materialization on completion
- Query pipeline for filter + search + sort
- Visible priority label on each saved task card, with `No priority` fallback when assignment is missing or unresolved
- Statistics panel (counts by status, plus grouped priority/category counts in service)
- External CSS styling (no inline style logic)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build production bundle:

```bash
npm run build
```

4. Preview production build:

```bash
npm run preview
```

## Usage

1. Open the app in the browser.
2. Use **Add Task** form to create tasks.
3. Optionally assign category/priority, tags, dependencies, and recurrence.
4. Use query controls to search, filter, and sort tasks.
5. Use compact **Reference Data** panels (collapsed by default) to create, edit, and delete categories and priorities inline.
6. Use task actions to toggle status, complete recurring tasks, or delete tasks.
7. Each saved task shows a priority label in task metadata; if no priority is assigned or the linked priority record is unavailable, the UI shows `No priority`.
8. View high-level status counts in the statistics panel.

## Project Structure

- `src/domain` — domain models, types, validation, and errors
- `src/repositories` — generic IndexedDB persistence + domain repositories
- `src/services` — business logic for tasks, categories, priorities
- `src/ui` — browser UI orchestration
- `src/utils` — reusable generic and date utilities
- `src/styles` — stylesheet assets

## Vps link

mamarr-js-assignment-2.proxy.itcollege.ee
