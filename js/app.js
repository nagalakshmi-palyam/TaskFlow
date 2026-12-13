// ========================================
// TASKFLOW - APPLICATION JAVASCRIPT
// Stage 3: Task CRUD, Validation & DOM Rendering
// ========================================

// 1. Get DOM elements
const taskFormSection = document.getElementById("task-form-section");
const toggleFormBtn = document.getElementById("toggle-form-btn");
const formHeading = document.getElementById("form-heading");

const taskForm = document.getElementById("task-form");
const taskIdInput = document.getElementById("task-id");
const titleInput = document.getElementById("task-title");
const descriptionInput = document.getElementById("task-description");
const categoryInput = document.getElementById("task-category");
const priorityInput = document.getElementById("task-priority");
const dueDateInput = document.getElementById("task-due-date");
const statusInput = document.getElementById("task-status");

const titleError = document.getElementById("title-error");
const descriptionError = document.getElementById("description-error");
const dueDateError = document.getElementById("due-date-error");

const saveTaskBtn = document.getElementById("save-task-btn");
const clearFormBtn = document.getElementById("clear-form-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const feedbackBanner = document.getElementById("feedback-banner");
const taskList = document.getElementById("task-list");
const taskTemplate = document.getElementById("task-card-template");
const emptyState = document.getElementById("empty-state");

// Dashboard counter elements
const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const progressCount = document.getElementById("progress-count");
const completedCount = document.getElementById("completed-count");

// Delete confirmation modal elements
const deleteDialog = document.getElementById("delete-dialog");
const deleteTaskName = document.getElementById("delete-task-name");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");

// Filter panel toggle elements
const filterToggle = document.getElementById("toggle-filters-btn");
const filterPanel = document.getElementById("filters-panel");

// Theme toggle elements
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeLabel = themeToggleBtn.querySelector(".theme-label");
const sunIcon = themeToggleBtn.querySelector(".theme-icon-sun");
const moonIcon = themeToggleBtn.querySelector(".theme-icon-moon");
const THEME_STORAGE_KEY = "taskflow-theme";

// 2. Application state (single source of truth)
let tasks = [];
let idSequence = 0;
let pendingDeleteId = null;
let feedbackTimerId = null;

// 3. Helper functions
function createTaskId() {
    idSequence += 1;
    return `task-${Date.now()}-${idSequence}`;
}

function getLocalTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDueDate(isoDate) {
    if (!isoDate) {
        return "";
    }
    const parts = isoDate.split("-");
    if (parts.length !== 3) {
        return isoDate;
    }
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const date = new Date(year, month, day);

    if (Number.isNaN(date.getTime())) {
        return isoDate;
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function isTaskOverdue(task) {
    if (!task.dueDate || task.status === "Completed") {
        return false;
    }
    return task.dueDate < getLocalTodayIso();
}

function getStatusClass(status) {
    if (status === "In Progress") {
        return "status-progress";
    }
    if (status === "Completed") {
        return "status-completed";
    }
    return "status-pending";
}

function getPriorityClass(priority) {
    if (priority === "High") {
        return "priority-high";
    }
    if (priority === "Low") {
        return "priority-low";
    }
    return "priority-medium";
}

function showFeedback(message, type = "success") {
    if (feedbackTimerId) {
        clearTimeout(feedbackTimerId);
    }
    feedbackBanner.textContent = message;
    feedbackBanner.classList.remove("feedback-success", "feedback-error");
    feedbackBanner.classList.add(type === "error" ? "feedback-error" : "feedback-success");
    feedbackBanner.hidden = false;

    feedbackTimerId = setTimeout(function () {
        feedbackBanner.hidden = true;
    }, 4000);
}

// 4. Validation helpers
function setFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message;
    if (message) {
        inputEl.setAttribute("aria-invalid", "true");
    } else {
        inputEl.removeAttribute("aria-invalid");
    }
}

function clearFormErrors() {
    setFieldError(titleInput, titleError, "");
    setFieldError(descriptionInput, descriptionError, "");
    setFieldError(dueDateInput, dueDateError, "");
}

function validateTaskForm() {
    clearFormErrors();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const dueDate = dueDateInput.value.trim();

    let firstInvalidField = null;

    if (title.length === 0) {
        setFieldError(titleInput, titleError, "Title is required and cannot be blank spaces.");
        firstInvalidField = titleInput;
    } else if (title.length < 3 || title.length > 80) {
        setFieldError(titleInput, titleError, "Title must be between 3 and 80 characters.");
        firstInvalidField = titleInput;
    }

    if (description.length > 300) {
        setFieldError(descriptionInput, descriptionError, "Description must be 300 characters or fewer.");
        if (!firstInvalidField) {
            firstInvalidField = descriptionInput;
        }
    }

    if (!dueDate) {
        setFieldError(dueDateInput, dueDateError, "Please choose a due date.");
        if (!firstInvalidField) {
            firstInvalidField = dueDateInput;
        }
    }

    if (firstInvalidField) {
        firstInvalidField.focus();
        return null;
    }

    return {
        title: title,
        description: description,
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dueDate,
        status: statusInput.value
    };
}

// 5. Form mode helpers (Add vs. Edit)
function setFormVisibility(isVisible) {
    taskFormSection.hidden = !isVisible;
    toggleFormBtn.setAttribute("aria-expanded", String(isVisible));
}

function resetFormMode() {
    taskIdInput.value = "";
    taskForm.reset();
    clearFormErrors();
    formHeading.textContent = "Add New Task";
    saveTaskBtn.textContent = "Add Task";
    cancelEditBtn.hidden = true;
    clearFormBtn.hidden = false;
}

function startEditTask(taskId) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) {
        return;
    }

    clearFormErrors();
    setFormVisibility(true);

    taskIdInput.value = task.id;
    titleInput.value = task.title;
    descriptionInput.value = task.description;
    categoryInput.value = task.category;
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate;
    statusInput.value = task.status;

    formHeading.textContent = "Edit Task";
    saveTaskBtn.textContent = "Save Changes";
    cancelEditBtn.hidden = false;
    clearFormBtn.hidden = true;

    titleInput.focus();
}

// 6. CRUD operations on the tasks array
function addTask(taskData) {
    const newTask = {
        id: createTaskId(),
        title: taskData.title,
        description: taskData.description,
        category: taskData.category,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        status: taskData.status
    };

    tasks.push(newTask);
    displayTasks();
    updateDashboard();
    resetFormMode();
    showFeedback(`Task "${newTask.title}" added.`);
}

function updateTask(taskId, taskData) {
    const existingTask = tasks.find(item => item.id === taskId);
    if (!existingTask) {
        showFeedback("Could not find task to update.", "error");
        resetFormMode();
        return;
    }

    existingTask.title = taskData.title;
    existingTask.description = taskData.description;
    existingTask.category = taskData.category;
    existingTask.priority = taskData.priority;
    existingTask.dueDate = taskData.dueDate;
    existingTask.status = taskData.status;

    displayTasks();
    updateDashboard();
    resetFormMode();
    showFeedback(`Task "${existingTask.title}" updated.`);
}

function deleteTask(taskId) {
    const targetTask = tasks.find(item => item.id === taskId);
    if (!targetTask) {
        return;
    }

    tasks = tasks.filter(item => item.id !== taskId);

    // If the deleted task was currently open in edit mode, exit edit mode cleanly
    if (taskIdInput.value === taskId) {
        resetFormMode();
    }

    displayTasks();
    updateDashboard();
    showFeedback(`Task "${targetTask.title}" deleted.`);
}

function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) {
        return;
    }

    task.status = newStatus;
    displayTasks();
    updateDashboard();
    showFeedback(`Status for "${task.title}" changed to ${newStatus}.`);
}

// 7. Delete confirmation dialog helpers
function openDeleteDialog(taskId) {
    const task = tasks.find(item => item.id === taskId);
    if (!task) {
        return;
    }

    pendingDeleteId = taskId;

    if (typeof deleteDialog.showModal === "function") {
        deleteTaskName.textContent = task.title;
        deleteDialog.showModal();
    } else if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
        deleteTask(taskId);
        pendingDeleteId = null;
    }
}

function closeDeleteDialog() {
    pendingDeleteId = null;
    if (deleteDialog.open) {
        deleteDialog.close();
    }
}

// 8. DOM Rendering (derived from tasks array)
function displayTasks() {
    taskList.innerHTML = "";
    emptyState.hidden = tasks.length !== 0;

    tasks.forEach(function (task) {
        const card = taskTemplate.content.cloneNode(true);
        const taskItem = card.querySelector(".task-item");
        taskItem.dataset.taskId = task.id;

        // Title and overdue indicator
        card.querySelector(".task-title").textContent = task.title;
        const overdue = isTaskOverdue(task);
        card.querySelector(".overdue-badge").hidden = !overdue;

        // Optional description (collapsed when empty)
        const descriptionEl = card.querySelector(".task-description");
        if (task.description) {
            descriptionEl.textContent = task.description;
            descriptionEl.hidden = false;
        } else {
            descriptionEl.textContent = "";
            descriptionEl.hidden = true;
        }

        // Priority badge, category, and formatted due date
        const priorityEl = card.querySelector(".task-priority");
        priorityEl.textContent = `${task.priority} priority`;
        priorityEl.classList.add(getPriorityClass(task.priority));

        card.querySelector(".task-category").textContent = task.category;

        const dueContainer = card.querySelector(".task-due");
        dueContainer.classList.toggle("is-overdue", overdue);

        const dateElement = card.querySelector(".task-due-date");
        dateElement.textContent = formatDueDate(task.dueDate);
        dateElement.setAttribute("datetime", task.dueDate);

        // Inline status selector
        const statusSelect = card.querySelector(".task-status-select");
        const statusLabel = card.querySelector(".status-label");
        const statusId = `status-${task.id}`;
        statusSelect.id = statusId;
        statusLabel.htmlFor = statusId;
        statusSelect.value = task.status;
        statusSelect.classList.add(getStatusClass(task.status));
        statusSelect.setAttribute("aria-label", `Status for ${task.title}`);

        // Accessible labels on icon buttons
        card.querySelector(".edit-task-btn").setAttribute("aria-label", `Edit task: ${task.title}`);
        card.querySelector(".delete-task-btn").setAttribute("aria-label", `Delete task: ${task.title}`);

        taskList.appendChild(card);
    });
}

function updateDashboard() {
    totalCount.textContent = tasks.length;

    pendingCount.textContent = tasks.filter(
        task => task.status === "Pending"
    ).length;

    progressCount.textContent = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    completedCount.textContent = tasks.filter(
        task => task.status === "Completed"
    ).length;
}

// 9. Event Listeners
toggleFormBtn.addEventListener("click", function () {
    setFormVisibility(taskFormSection.hidden);
});

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const validatedData = validateTaskForm();
    if (!validatedData) {
        return;
    }

    const editingId = taskIdInput.value;
    if (editingId) {
        updateTask(editingId, validatedData);
    } else {
        addTask(validatedData);
    }
});

// Clear field-specific error as soon as the user edits the input
titleInput.addEventListener("input", function () {
    if (titleError.textContent) {
        setFieldError(titleInput, titleError, "");
    }
});

descriptionInput.addEventListener("input", function () {
    if (descriptionError.textContent) {
        setFieldError(descriptionInput, descriptionError, "");
    }
});

dueDateInput.addEventListener("input", function () {
    if (dueDateError.textContent) {
        setFieldError(dueDateInput, dueDateError, "");
    }
});

clearFormBtn.addEventListener("click", function () {
    clearFormErrors();
});

cancelEditBtn.addEventListener("click", function () {
    resetFormMode();
    showFeedback("Edit cancelled. No changes were saved.");
});

// Event delegation on #task-list for Edit, Delete, and Status changes
taskList.addEventListener("click", function (event) {
    const editBtn = event.target.closest(".edit-task-btn");
    if (editBtn) {
        const taskItem = editBtn.closest(".task-item");
        if (taskItem) {
            startEditTask(taskItem.dataset.taskId);
        }
        return;
    }

    const deleteBtn = event.target.closest(".delete-task-btn");
    if (deleteBtn) {
        const taskItem = deleteBtn.closest(".task-item");
        if (taskItem) {
            openDeleteDialog(taskItem.dataset.taskId);
        }
    }
});

taskList.addEventListener("change", function (event) {
    const statusSelect = event.target.closest(".task-status-select");
    if (!statusSelect) {
        return;
    }
    const taskItem = statusSelect.closest(".task-item");
    if (taskItem) {
        updateTaskStatus(taskItem.dataset.taskId, statusSelect.value);
    }
});

// Delete modal buttons & Escape-key cancellation
confirmDeleteBtn.addEventListener("click", function () {
    const idToDelete = pendingDeleteId;
    closeDeleteDialog();
    if (idToDelete) {
        deleteTask(idToDelete);
    }
});

cancelDeleteBtn.addEventListener("click", function () {
    closeDeleteDialog();
});

deleteDialog.addEventListener("cancel", function () {
    pendingDeleteId = null;
});

// Open and close filter panel
filterToggle.addEventListener("click", function () {
    const isOpening = filterPanel.hidden;
    filterPanel.hidden = !isOpening;
    filterToggle.setAttribute("aria-expanded", String(isOpening));
});

// Theme switching
function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";
    const isLight = nextTheme === "light";

    document.documentElement.dataset.theme = nextTheme;
    themeToggleBtn.setAttribute("aria-pressed", String(isLight));
    themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark theme" : "Switch to light theme"
    );
    themeLabel.textContent = isLight ? "Dark Mode" : "Light Mode";
    sunIcon.hidden = isLight;
    moonIcon.hidden = !isLight;
}

function loadSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "light" || savedTheme === "dark") {
            applyTheme(savedTheme);
            return;
        }
    } catch (error) {
        // Ignore storage read errors and fall back to default theme
    }
    applyTheme(document.documentElement.dataset.theme);
}

themeToggleBtn.addEventListener("click", function () {
    const currentTheme = document.documentElement.dataset.theme;
    const nextTheme = currentTheme === "light" ? "dark" : "light";
    applyTheme(nextTheme);

    try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
        // Ignore storage write errors; theme still updates for the session
    }
});

// 10. Initial render
loadSavedTheme();
displayTasks();
updateDashboard();
