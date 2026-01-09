// @ts-nocheck
// ============================
// State management
// ============================
let todos = [];
let currentFilter = 'all';

// DOM elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const todoList = document.getElementById('todo-list');
const errorMessage = document.getElementById('error-message');
const filterButtons = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('empty-state');
const statsText = document.getElementById('stats-text');
const clearCompletedBtn = document.getElementById('clear-completed');

// ============================
// Initialize app
// ============================
function init() {
    loadTodosFromStorage();
    setMinDate();
    renderTodos();
    attachEventListeners();
}

// Set minimum date to today
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    dateInput.value = today;
}

// Load todos from localStorage
function loadTodosFromStorage() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        try {
            todos = JSON.parse(stored);
        } catch {
            todos = [];
        }
    }
}

// Save todos to localStorage
function saveTodosToStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// ============================
// Event listeners
// ============================
function attachEventListeners() {
    todoForm.addEventListener('submit', handleAddTodo);

    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);
}

// Handle form submission
function handleAddTodo(e) {
    e.preventDefault();

    const task = todoInput.value.trim();
    const date = dateInput.value;

    if (!task) {
        showError('Please enter a task');
        return;
    }

    if (!date) {
        showError('Please select a date');
        return;
    }

    const todo = {
        id: Date.now(),
        task,
        date,
        completed: false,
    };

    todos.unshift(todo);
    saveTodosToStorage();

    todoForm.reset();
    setMinDate();
    errorMessage.textContent = '';

    renderTodos();
}

// Show error
function showError(message) {
    errorMessage.textContent = message;
    setTimeout(() => {
        errorMessage.textContent = '';
    }, 3000);
}

// Handle filter change
function handleFilterChange(e) {
    currentFilter = e.currentTarget.dataset.filter;

    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');

    renderTodos();
}

// Get filtered todos
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// Render todos
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    updateCounts();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    todoList.innerHTML = filteredTodos.map(todo => createTodoHTML(todo)).join('');
    attachTodoItemListeners();
}

// Create todo HTML
function createTodoHTML(todo) {
    const completedClass = todo.completed ? 'completed' : '';
    const checked = todo.completed ? 'checked' : '';
    const formattedDate = formatDate(todo.date);

    return `
        <li class="todo-item ${completedClass}" data-id="${todo.id}">
            <div class="checkbox-wrapper">
                <input type="checkbox" class="todo-checkbox" data-id="${todo.id}" ${checked}>
            </div>
            <div class="todo-content">
                <div class="todo-text">${escapeHTML(todo.task)}</div>
                <div class="todo-date">${formattedDate}</div>
            </div>
            <button class="btn-delete" data-id="${todo.id}">Delete</button>
        </li>
    `;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
}

// Escape HTML
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Attach events to todo items
function attachTodoItemListeners() {
    const checkboxes = document.querySelectorAll('.todo-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleToggleComplete);
    });

    const deleteButtons = document.querySelectorAll('.btn-delete');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', handleDeleteTodo);
    });
}

// Toggle complete
function handleToggleComplete(e) {
    const id = Number(e.target.dataset.id);
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodosToStorage();
        renderTodos();
    }
}

// Delete todo with animation
function handleDeleteTodo(e) {
    const id = Number(e.target.dataset.id);
    const todoItem = e.target.closest('.todo-item');

    todoItem.style.animation = 'slideOut 0.3s ease';

    todoItem.addEventListener('animationend', () => {
        todos = todos.filter(t => t.id !== id);
        saveTodosToStorage();
        renderTodos();
    }, { once: true });
}

// Clear completed todos
function clearCompleted() {
    const hasCompleted = todos.some(todo => todo.completed);
    if (!hasCompleted) return;

    if (confirm('Are you sure you want to delete all completed tasks?')) {
        todos = todos.filter(todo => !todo.completed);
        saveTodosToStorage();
        renderTodos();
    }
}

// Update counts and stats
function updateCounts() {
    const allCount = todos.length;
    const activeCount = todos.filter(t => !t.completed).length;
    const completedCount = todos.filter(t => t.completed).length;

    document.getElementById('count-all').textContent = allCount;
    document.getElementById('count-active').textContent = activeCount;
    document.getElementById('count-completed').textContent = completedCount;
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
@keyframes slideOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(100%); }
}`;
document.head.appendChild(style);

// Initialize app on DOM load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}