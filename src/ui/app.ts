import { CategoryRepository } from '../repositories/categoryRepository';
import { PriorityRepository } from '../repositories/priorityRepository';
import { TaskRepository } from '../repositories/taskRepository';
import { CategoryService } from '../services/categoryService';
import { PriorityService } from '../services/priorityService';
import { TaskService } from '../services/taskService';
import { Task } from '../domain/models/Task';
import type { CreateTaskInput, TaskQuery, TaskStatus } from '../domain/types';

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

  private appElement: HTMLElement;
  private taskForm!: HTMLFormElement;
  private taskList!: HTMLElement;
  private statisticsPanel!: HTMLElement;
  private searchInput!: HTMLInputElement;
  private statusFilter!: HTMLSelectElement;
  private categoryFilter!: HTMLSelectElement;
  private sortField!: HTMLSelectElement;
  private sortDirection!: HTMLSelectElement;

  public constructor(appElement: HTMLElement) {
    this.appElement = appElement;
  }

  public async init(): Promise<void> {
    this.renderLayout();
    await this.ensureSeedData();
    await this.renderFilterOptions();
    this.registerEvents();
    await this.refresh();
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
  }

  private async refresh(): Promise<void> {
    await this.renderFilterOptions();
    await this.refreshTasks();
    await this.refreshStatistics();
  }

  private async refreshTasks(): Promise<void> {
    const tasks = await this.taskService.list(this.query);
    this.taskList.innerHTML = tasks.length ? '' : '<p class="empty">No tasks found.</p>';

    for (const task of tasks) {
      this.taskList.appendChild(this.renderTaskCard(task));
    }
  }

  private renderTaskCard(task: Task): HTMLElement {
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

  private async ensureSeedData(): Promise<void> {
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
    const message = error instanceof Error ? error.message : 'Unknown error.';
    window.alert(message);
  }
}

