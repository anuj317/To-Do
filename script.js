const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const todoList = document.getElementById('todo-list');
const taskCount = document.getElementById('task-count');
const filterButtons = document.querySelectorAll('.filter-button');
const clearCompletedButton = document.getElementById('clear-completed');
const themeToggle = document.getElementById('theme-toggle');

const storedTasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
const storedTheme = localStorage.getItem('todoTheme') || 'light';
let tasks = storedTasks;
let currentFilter = 'all';
let currentTheme = storedTheme;

function saveTasks() {
  localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function getFilteredTasks() {
  if (currentFilter === 'active') {
    return tasks.filter((task) => !task.done);
  }

  if (currentFilter === 'completed') {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

function getActiveCount() {
  return tasks.filter((task) => !task.done).length;
}

function updateControls() {
  const activeCount = getActiveCount();
  taskCount.textContent = `${activeCount} active task${activeCount === 1 ? '' : 's'}`;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle('active', isActive);
  });
}

function renderTasks() {
  const visibleTasks = getFilteredTasks();
  todoList.innerHTML = '';

  if (tasks.length === 0) {
    todoList.innerHTML = '<li class="todo-item"><span>Your to-do list is empty. Add a task above.</span></li>';
    updateControls();
    return;
  }

  if (visibleTasks.length === 0) {
    const message = currentFilter === 'active'
      ? 'No active tasks. Add something new.'
      : 'No completed tasks yet.';

    todoList.innerHTML = `<li class="todo-item"><span>${message}</span></li>`;
    updateControls();
    return;
  }

  visibleTasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `todo-item ${task.done ? 'completed' : ''}`;

    const text = document.createElement('span');
    text.textContent = task.text;
    text.title = task.text;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'complete';
    toggleButton.textContent = task.done ? 'Undo' : 'Done';
    toggleButton.addEventListener('click', () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    });

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
      const updatedText = prompt('Edit task:', task.text);
      if (updatedText === null) return;
      const trimmed = updatedText.trim();
      if (!trimmed) return;
      task.text = trimmed;
      saveTasks();
      renderTasks();
    });

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove';
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', () => {
      item.classList.add('removing');
      setTimeout(() => {
        tasks = tasks.filter((current) => current.id !== task.id);
        saveTasks();
        renderTasks();
      }, 220);
    });

    actions.append(toggleButton, editButton, removeButton);
    item.append(text, actions);
    todoList.appendChild(item);
    requestAnimationFrame(() => item.classList.add('animate'));
  });

  updateControls();
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.push({ id: Date.now(), text: trimmed, done: false });
  saveTasks();
  renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
}

function applyTheme(theme) {
  document.body.classList.toggle('theme-dark', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

function saveTheme(theme) {
  localStorage.setItem('todoTheme', theme);
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
  saveTheme(currentTheme);
}

themeToggle.addEventListener('click', toggleTheme);

applyTheme(currentTheme);

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = '';
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearCompletedButton.addEventListener('click', clearCompleted);

renderTasks();
