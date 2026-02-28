import { CategoryRepository } from '../repositories/categoryRepository';
import { PriorityRepository } from '../repositories/priorityRepository';
import { TaskRepository } from '../repositories/taskRepository';
import { Category } from '../domain/models/Category';
import { Priority } from '../domain/models/Priority';
import { CategoryService } from '../services/categoryService';
import { PriorityService } from '../services/priorityService';
import { TaskService } from '../services/taskService';
import { Task } from '../domain/models/Task';
import type { CreateTaskInput, TaskQuery, TaskStatus } from '../domain/types';
import { resolvePriorityLabel, runPriorityLabelChecks } from './priorityLabel';

const DEFAULT_PRIORITIES: Array<{ name: string; level: number }> = [
  { name: 'Low', level: 1 },
  { name: 'Medium', level: 2 },
  { name: 'High', level: 3 },
];

export class App {
  private readonly taskRepository = new TaskRepository();
  private readonly categoryRepository = new CategoryRepository();
  private readonly priorityRepository = new PriorityRepository();

  private readonly taskService = new TaskService(this.taskRepository);
  private readonly categoryService = new CategoryService(this.categoryRepository, this.taskRepository);
  private readonly priorityService = new PriorityService(this.priorityRepository, this.taskRepository);

  private query: TaskQuery = { sortBy: 'createdAt', sortDirection: 'desc' };
  private prioritiesById = new Map<string, Priority>();

  private appElement: HTMLElement;
  private taskForm!: HTMLFormElement;
  private taskList!: HTMLElement;
  private statisticsPanel!: HTMLElement;
  private searchInput!: HTMLInputElement;
  private statusFilter!: HTMLSelectElement;
  private categoryFilter!: HTMLSelectElement;
  private sortField!: HTMLSelectElement;
  private sortDirection!: HTMLSelectElement;
  private categoryForm!: HTMLFormElement;
  private priorityForm!: HTMLFormElement;
  private categoryList!: HTMLElement;
  private priorityList!: HTMLElement;
  private categoryStatus!: HTMLElement;
  private priorityStatus!: HTMLElement;

  private categoryEditId: string | null = null;
  private priorityEditId: string | null = null;

  public constructor(appElement: HTMLElement) {
    this.appElement = appElement;
  }

  public async init(): Promise<void> {
    this.renderLayout();
    await this.ensureSeedData();
    await this.renderFilterOptions();
    this.registerEvents();
    await this.refresh();
    await this.refreshCategories();
    await this.refreshPriorities();
  }

  private renderLayout(): void {
    this.appElement.innerHTML = `
      <div class="layout">
        <header class="header">
          <h1>Task Manager</h1>
          <p>TypeScript + IndexedDB task planning dashboard</p>
        </header>

        <section class="panel">
          <h2>Add Task</h2>
          <form id="task-form" class="task-form">
            <label>Title <input name="title" required maxlength="120" /></label>
            <label>Description <textarea name="description" rows="2"></textarea></label>
            <div class="grid-2">
              <label>Due Date <input name="dueDate" type="date" /></label>
              <label>Tags (comma separated) <input name="tags" /></label>
            </div>
            <div class="grid-3">
              <label>Category <select name="categoryId"><option value="">None</option></select></label>
              <label>Priority <select name="priorityId"><option value="">None</option></select></label>
              <label>Depends on Task ID(s) <input name="dependencies" placeholder="id1,id2" /></label>
            </div>
            <div class="grid-3">
              <label>Recurring
                <select name="recurrenceFrequency">
                  <option value="">No</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
              <label>Every N intervals <input name="recurrenceInterval" type="number" min="1" value="1" /></label>
              <div class="actions inline-end"><button type="submit">Create Task</button></div>
            </div>
          </form>
        </section>

        <section class="panel">
          <h2>Task Query</h2>
          <div class="grid-5">
            <label>Search <input id="search-input" placeholder="title, description, tags" /></label>
            <label>Status
              <select id="status-filter">
                <option value="">All</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label>Category <select id="category-filter"><option value="">All</option></select></label>
            <label>Sort By
              <select id="sort-field">
                <option value="createdAt">Created</option>
                <option value="updatedAt">Updated</option>
                <option value="dueDate">Due Date</option>
                <option value="title">Title</option>
                <option value="status">Status</option>
              </select>
            </label>
            <label>Direction
              <select id="sort-direction">
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </label>
          </div>
        </section>

        <section class="panel compact-management-panel">
          <h2>Reference Data</h2>
          <div class="compact-management-grid">
            <details class="compact-management" id="category-management">
              <summary>Categories</summary>
              <div class="compact-management-body">
                <form id="category-form" class="compact-form">
                  <input name="name" placeholder="New category" maxlength="80" required />
                  <button type="submit">Add</button>
                </form>
                <p id="category-status" class="compact-status" aria-live="polite"></p>
                <div id="category-list" class="compact-list"></div>
              </div>
            </details>

            <details class="compact-management" id="priority-management">
              <summary>Priorities</summary>
              <div class="compact-management-body">
                <form id="priority-form" class="compact-form compact-form-priority">
                  <input name="name" placeholder="New priority" maxlength="80" required />
                  <input name="level" type="number" min="1" value="1" required />
                  <button type="submit">Add</button>
                </form>
                <p id="priority-status" class="compact-status" aria-live="polite"></p>
                <div id="priority-list" class="compact-list"></div>
              </div>
            </details>
          </div>
        </section>

        <section class="panel">
          <h2>Statistics</h2>
          <div id="statistics"></div>
        </section>

        <section class="panel">
          <h2>Tasks</h2>
          <div id="task-list" class="task-list"></div>
        </section>
      </div>
    `;

    this.taskForm = this.appElement.querySelector('#task-form') as HTMLFormElement;
    this.taskList = this.appElement.querySelector('#task-list') as HTMLElement;
    this.statisticsPanel = this.appElement.querySelector('#statistics') as HTMLElement;
    this.searchInput = this.appElement.querySelector('#search-input') as HTMLInputElement;
    this.statusFilter = this.appElement.querySelector('#status-filter') as HTMLSelectElement;
    this.categoryFilter = this.appElement.querySelector('#category-filter') as HTMLSelectElement;
    this.sortField = this.appElement.querySelector('#sort-field') as HTMLSelectElement;
    this.sortDirection = this.appElement.querySelector('#sort-direction') as HTMLSelectElement;
    this.categoryForm = this.appElement.querySelector('#category-form') as HTMLFormElement;
    this.priorityForm = this.appElement.querySelector('#priority-form') as HTMLFormElement;
    this.categoryList = this.appElement.querySelector('#category-list') as HTMLElement;
    this.priorityList = this.appElement.querySelector('#priority-list') as HTMLElement;
    this.categoryStatus = this.appElement.querySelector('#category-status') as HTMLElement;
    this.priorityStatus = this.appElement.querySelector('#priority-status') as HTMLElement;
  }

  private registerEvents(): void {
    this.taskForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(this.taskForm);

      const frequency = String(formData.get('recurrenceFrequency') ?? '');
      const interval = Number(formData.get('recurrenceInterval') ?? 1);

      const payload: CreateTaskInput = {
        title: String(formData.get('title') ?? ''),
        description: String(formData.get('description') ?? ''),
        dueDate: String(formData.get('dueDate') || '') || null,
        tags: String(formData.get('tags') ?? '')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        categoryId: String(formData.get('categoryId') || '') || null,
        priorityId: String(formData.get('priorityId') || '') || null,
        dependencies: String(formData.get('dependencies') ?? '')
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
        recurrence: frequency
          ? {
              frequency: frequency as 'daily' | 'weekly' | 'monthly',
              interval,
            }
          : null,
      };

      try {
        await this.taskService.create(payload);
        this.taskForm.reset();
        await this.refresh();
      } catch (error) {
        this.showError(error);
      }
    });

    const onQueryChange = async (): Promise<void> => {
      this.query = {
        ...this.query,
        search: this.searchInput.value,
        status: (this.statusFilter.value || undefined) as TaskStatus | undefined,
        categoryId: this.categoryFilter.value || undefined,
        sortBy: this.sortField.value as TaskQuery['sortBy'],
        sortDirection: this.sortDirection.value as TaskQuery['sortDirection'],
      };

      await this.refreshTasks();
    };

    this.searchInput.addEventListener('input', () => {
      void onQueryChange();
    });

    this.statusFilter.addEventListener('change', () => {
      void onQueryChange();
    });

    this.categoryFilter.addEventListener('change', () => {
      void onQueryChange();
    });

    this.sortField.addEventListener('change', () => {
      void onQueryChange();
    });

    this.sortDirection.addEventListener('change', () => {
      void onQueryChange();
    });

    this.categoryForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(this.categoryForm);
      const name = String(formData.get('name') ?? '');

      try {
        await this.categoryService.create(name);
        this.categoryForm.reset();
        this.categoryEditId = null;
        await this.refreshCategories();
        await this.renderFilterOptions();
        this.setStatus(this.categoryStatus, 'Category created.', 'success');
      } catch (error) {
        this.setStatus(this.categoryStatus, this.toErrorMessage(error), 'error');
      }
    });

    this.priorityForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(this.priorityForm);
      const name = String(formData.get('name') ?? '');
      const level = Number(formData.get('level') ?? 1);

      try {
        await this.priorityService.create(name, level);
        this.priorityForm.reset();
        this.priorityEditId = null;
        await this.refreshPriorities();
        await this.renderFilterOptions();
        this.setStatus(this.priorityStatus, 'Priority created.', 'success');
      } catch (error) {
        this.setStatus(this.priorityStatus, this.toErrorMessage(error), 'error');
      }
    });
  }

  private async refresh(): Promise<void> {
    await this.renderFilterOptions();
    await this.refreshTasks();
    await this.refreshStatistics();
  }

  private async refreshTasks(): Promise<void> {
    const priorities = await this.priorityService.list();
    this.prioritiesById = new Map(priorities.map((priority) => [priority.id, priority]));

    const tasks = await this.taskService.list(this.query);
    this.taskList.innerHTML = tasks.length ? '' : '<p class="empty">No tasks found.</p>';

    for (const task of tasks) {
      this.taskList.appendChild(this.renderTaskCard(task));
    }
  }

  private renderTaskCard(task: Task): HTMLElement {
    const priorityLabel = resolvePriorityLabel(task.priorityId, this.prioritiesById);

    const card = document.createElement('article');
    card.className = 'task-card';
    card.innerHTML = `
      <div class="card-header">
        <h3>${task.title}</h3>
        <span class="status status-${task.status}">${task.status}</span>
      </div>
      <p>${task.description || 'No description provided.'}</p>
      <ul class="meta">
        <li><strong>ID:</strong> ${task.id}</li>
        <li><strong>Due:</strong> ${task.dueDate ?? '—'}</li>
        <li>
          <strong>Priority:</strong>
          <span class="priority-label${priorityLabel.isFallback ? ' priority-label-fallback' : ''}">${priorityLabel.label}</span>
        </li>
        <li><strong>Tags:</strong> ${task.tags.join(', ') || '—'}</li>
        <li><strong>Dependencies:</strong> ${task.dependencies.join(', ') || '—'}</li>
      </ul>
      <div class="badges">
        ${task.blocked ? '<span class="badge blocked">Blocked</span>' : ''}
        ${task.recurrence ? `<span class="badge recurring">Recurring (${task.recurrence.frequency}/${task.recurrence.interval})</span>` : ''}
        ${task.dependencies.length > 0 ? '<span class="badge dependency">Has Dependencies</span>' : ''}
      </div>
      <div class="actions">
        <button data-action="toggle-status">Toggle Status</button>
        <button data-action="complete">Complete (+ recur)</button>
        <button data-action="delete" class="danger">Delete</button>
      </div>
    `;

    card.querySelector('[data-action="toggle-status"]')?.addEventListener('click', async () => {
      const nextStatus: TaskStatus =
        task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'todo';

      try {
        await this.taskService.update(task.id, { status: nextStatus });
        await this.refresh();
      } catch (error) {
        this.showError(error);
      }
    });

    card.querySelector('[data-action="complete"]')?.addEventListener('click', async () => {
      try {
        await this.taskService.completeTask(task.id);
        await this.refresh();
      } catch (error) {
        this.showError(error);
      }
    });

    card.querySelector('[data-action="delete"]')?.addEventListener('click', async () => {
      try {
        await this.taskService.delete(task.id);
        await this.refresh();
      } catch (error) {
        this.showError(error);
      }
    });

    return card;
  }

  private async refreshStatistics(): Promise<void> {
    const statistics = await this.taskService.getStatistics();
    this.statisticsPanel.innerHTML = `
      <div class="stats-grid">
        <div><strong>Total:</strong> ${statistics.total}</div>
        <div><strong>Todo:</strong> ${statistics.byStatus.todo}</div>
        <div><strong>In Progress:</strong> ${statistics.byStatus.in_progress}</div>
        <div><strong>Completed:</strong> ${statistics.byStatus.completed}</div>
      </div>
    `;
  }

  private async renderFilterOptions(): Promise<void> {
    const categories = await this.categoryService.list();
    const priorities = await this.priorityService.list();

    const categorySelect = this.taskForm.querySelector('select[name="categoryId"]') as HTMLSelectElement;
    const prioritySelect = this.taskForm.querySelector('select[name="priorityId"]') as HTMLSelectElement;

    categorySelect.innerHTML = '<option value="">None</option>';
    this.categoryFilter.innerHTML = '<option value="">All</option>';
    for (const category of categories) {
      categorySelect.insertAdjacentHTML('beforeend', `<option value="${category.id}">${category.name}</option>`);
      this.categoryFilter.insertAdjacentHTML('beforeend', `<option value="${category.id}">${category.name}</option>`);
    }

    prioritySelect.innerHTML = '<option value="">None</option>';
    for (const priority of priorities.sort((a, b) => a.level - b.level)) {
      prioritySelect.insertAdjacentHTML(
        'beforeend',
        `<option value="${priority.id}">${priority.name} (L${priority.level})</option>`,
      );
    }
  }

  private async refreshCategories(): Promise<void> {
    const categories = await this.categoryService.list();
    categories.sort((left, right) => left.name.localeCompare(right.name));

    this.categoryList.innerHTML = '';
    if (categories.length === 0) {
      this.categoryList.innerHTML = '<p class="empty">No categories.</p>';
      return;
    }

    for (const category of categories) {
      this.categoryList.appendChild(this.renderCategoryRow(category));
    }
  }

  private async refreshPriorities(): Promise<void> {
    const priorities = await this.priorityService.list();
    priorities.sort((left, right) => (left.level === right.level ? left.name.localeCompare(right.name) : left.level - right.level));

    this.priorityList.innerHTML = '';
    if (priorities.length === 0) {
      this.priorityList.innerHTML = '<p class="empty">No priorities.</p>';
      return;
    }

    for (const priority of priorities) {
      this.priorityList.appendChild(this.renderPriorityRow(priority));
    }
  }

  private renderCategoryRow(category: Category): HTMLElement {
    const { row, content, actions } = this.createCompactRow();
    const isEditing = this.categoryEditId === category.id;

    if (isEditing) {
      const nameInput = document.createElement('input');
      nameInput.value = category.name;
      nameInput.maxLength = 80;
      nameInput.className = 'compact-inline-input';
      content.appendChild(nameInput);

      actions.appendChild(
        this.createCompactActionButton('Save', async () => {
          try {
            await this.categoryService.update(category.id, nameInput.value);
            this.categoryEditId = null;
            await this.refreshCategories();
            await this.renderFilterOptions();
            this.setStatus(this.categoryStatus, 'Category updated.', 'success');
          } catch (error) {
            this.setStatus(this.categoryStatus, this.toErrorMessage(error), 'error');
          }
        }),
      );

      actions.appendChild(
        this.createCompactActionButton('Cancel', () => {
          this.categoryEditId = null;
          void this.refreshCategories();
        }, 'muted'),
      );
    } else {
      content.textContent = category.name;

      actions.appendChild(
        this.createCompactActionButton('Edit', () => {
          this.categoryEditId = category.id;
          void this.refreshCategories();
        }, 'muted'),
      );

      actions.appendChild(
        this.createCompactActionButton('Delete', async () => {
          try {
            await this.categoryService.delete(category.id);
            if (this.categoryEditId === category.id) {
              this.categoryEditId = null;
            }
            await this.refreshCategories();
            await this.renderFilterOptions();
            this.setStatus(this.categoryStatus, 'Category deleted.', 'success');
          } catch (error) {
            this.setStatus(this.categoryStatus, this.toErrorMessage(error), 'error');
          }
        }, 'danger'),
      );
    }

    return row;
  }

  private renderPriorityRow(priority: Priority): HTMLElement {
    const { row, content, actions } = this.createCompactRow();
    const isEditing = this.priorityEditId === priority.id;

    if (isEditing) {
      const nameInput = document.createElement('input');
      nameInput.value = priority.name;
      nameInput.maxLength = 80;
      nameInput.className = 'compact-inline-input';

      const levelInput = document.createElement('input');
      levelInput.type = 'number';
      levelInput.min = '1';
      levelInput.value = String(priority.level);
      levelInput.className = 'compact-inline-input compact-inline-level';

      content.append(nameInput, levelInput);

      actions.appendChild(
        this.createCompactActionButton('Save', async () => {
          try {
            await this.priorityService.update(priority.id, nameInput.value, Number(levelInput.value));
            this.priorityEditId = null;
            await this.refreshPriorities();
            await this.renderFilterOptions();
            this.setStatus(this.priorityStatus, 'Priority updated.', 'success');
          } catch (error) {
            this.setStatus(this.priorityStatus, this.toErrorMessage(error), 'error');
          }
        }),
      );

      actions.appendChild(
        this.createCompactActionButton('Cancel', () => {
          this.priorityEditId = null;
          void this.refreshPriorities();
        }, 'muted'),
      );
    } else {
      content.textContent = `${priority.name} (L${priority.level})`;

      actions.appendChild(
        this.createCompactActionButton('Edit', () => {
          this.priorityEditId = priority.id;
          void this.refreshPriorities();
        }, 'muted'),
      );

      actions.appendChild(
        this.createCompactActionButton('Delete', async () => {
          try {
            await this.priorityService.delete(priority.id);
            if (this.priorityEditId === priority.id) {
              this.priorityEditId = null;
            }
            await this.refreshPriorities();
            await this.renderFilterOptions();
            this.setStatus(this.priorityStatus, 'Priority deleted.', 'success');
          } catch (error) {
            this.setStatus(this.priorityStatus, this.toErrorMessage(error), 'error');
          }
        }, 'danger'),
      );
    }

    return row;
  }

  private createCompactRow(): { row: HTMLElement; content: HTMLElement; actions: HTMLElement } {
    const row = document.createElement('div');
    row.className = 'compact-row';

    const content = document.createElement('div');
    content.className = 'compact-row-content';

    const actions = document.createElement('div');
    actions.className = 'compact-row-actions';

    row.append(content, actions);
    return { row, content, actions };
  }

  private createCompactActionButton(
    label: string,
    handler: () => void | Promise<void>,
    variant: 'default' | 'muted' | 'danger' = 'default',
  ): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `compact-action compact-action-${variant}`;
    button.textContent = label;
    button.addEventListener('click', () => {
      void handler();
    });
    return button;
  }

  private setStatus(target: HTMLElement, message: string, kind: 'success' | 'error'): void {
    target.textContent = message;
    target.classList.remove('compact-status-success', 'compact-status-error');
    target.classList.add(kind === 'success' ? 'compact-status-success' : 'compact-status-error');
  }

  private toErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown error.';
  }

  private async ensureSeedData(): Promise<void> {
    runPriorityLabelChecks();

    const priorities = await this.priorityService.list();
    if (priorities.length === 0) {
      for (const priority of DEFAULT_PRIORITIES) {
        await this.priorityService.create(priority.name, priority.level);
      }
    }

    const categories = await this.categoryService.list();
    if (categories.length === 0) {
      await this.categoryService.create('Personal');
      await this.categoryService.create('Work');
    }
  }

  private showError(error: unknown): void {
    const message = this.toErrorMessage(error);
    window.alert(message);
  }
}

