// ========================================
// TASKFLOW - UI CONTROLLER (DOM, Events & Rendering)
// Connects TaskManager & ThemeManager to the DOM
// ========================================

// 1. DOM Elements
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
const emptyMessage = document.getElementById("empty-message");
const emptyResetBtn = document.getElementById("empty-reset-btn");

// Dashboard counter elements
const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const progressCount = document.getElementById("progress-count");
const completedCount = document.getElementById("completed-count");

// Search, filter & sort elements
const searchInput = document.getElementById("search-input");
const filterToggle = document.getElementById("toggle-filters-btn");
const filterPanel = document.getElementById("filters-panel");
const filterStatusSelect = document.getElementById("filter-status");
const filterCategorySelect = document.getElementById("filter-category");
const filterPrioritySelect = document.getElementById("filter-priority");
const sortTasksSelect = document.getElementById("sort-tasks");
const resetFiltersBtn = document.getElementById("reset-filters");

// Delete confirmation modal elements
const deleteDialog = document.getElementById("delete-dialog");
const deleteTaskName = document.getElementById("delete-task-name");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");

// Theme toggle button
const themeToggleBtn = document.getElementById("theme-toggle-btn");

// 2. Connect Separate Classes
const taskManager = new TaskManager();
const themeManager = new ThemeManager({ toggleBtn: themeToggleBtn });

let pendingDeleteId = null;
let feedbackTimerId = null;

// 3. Formatting & UI Helpers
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
    }, type === "error" ? 6000 : 4000);
}

// 4. Form Validation & Mode Helpers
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
    const task = taskManager.getTaskById(taskId);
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

// 5. Filter & Reset Helpers
function getFilterCriteria() {
    return {
        searchQuery: searchInput.value,
        status: filterStatusSelect.value,
        category: filterCategorySelect.value,
        priority: filterPrioritySelect.value,
        sortBy: sortTasksSelect.value
    };
}

function resetFilters() {
    searchInput.value = "";
    filterStatusSelect.value = "All";
    filterCategorySelect.value = "All";
    filterPrioritySelect.value = "All";
    sortTasksSelect.value = "dueDate";
    displayTasks();
}

// 6. Delete Confirmation Dialog
function openDeleteDialog(taskId) {
    const task = taskManager.getTaskById(taskId);
    if (!task) {
        return;
    }

    pendingDeleteId = taskId;

    if (typeof deleteDialog.showModal === "function") {
        deleteTaskName.textContent = task.title;
        deleteDialog.showModal();
    } else if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
        handleDeleteTask(taskId);
        pendingDeleteId = null;
    }
}

function closeDeleteDialog() {
    pendingDeleteId = null;
    if (deleteDialog.open) {
        deleteDialog.close();
    }
}

function handleDeleteTask(taskId) {
    const deleted = taskManager.deleteTask(taskId);
    if (!deleted) {
        return;
    }

    const saveResult = taskManager.saveTasks();

    if (taskIdInput.value === taskId) {
        resetFormMode();
        setFormVisibility(false);
    }

    renderApp();
    if (saveResult.ok) {
        showFeedback(`Task "${deleted.title}" deleted.`);
    } else {
        showFeedback(`Task "${deleted.title}" deleted in this session, but ${saveResult.message}`, "error");
    }
}

// 7. DOM Rendering
function displayTasks() {
    const totalTasks = taskManager.getAllTasks().length;
    const visibleTasks = taskManager.getVisibleTasks(getFilterCriteria());

    taskList.innerHTML = "";

    if (visibleTasks.length === 0) {
        emptyState.hidden = false;
        if (totalTasks === 0) {
            emptyMessage.textContent = "No tasks available. Click \"+ Add Task\" to create your first task!";
            emptyResetBtn.hidden = true;
        } else {
            emptyMessage.textContent = "No tasks match your current search or filters.";
            emptyResetBtn.hidden = false;
        }
        return;
    }

    emptyState.hidden = true;

    visibleTasks.forEach(function (task) {
        const card = taskTemplate.content.cloneNode(true);
        const taskItem = card.querySelector(".task-item");
        taskItem.dataset.taskId = task.id;

        card.querySelector(".task-title").textContent = task.title;
        const overdue = isTaskOverdue(task);
        card.querySelector(".overdue-badge").hidden = !overdue;

        const descriptionEl = card.querySelector(".task-description");
        if (task.description) {
            descriptionEl.textContent = task.description;
            descriptionEl.hidden = false;
        } else {
            descriptionEl.textContent = "";
            descriptionEl.hidden = true;
        }

        const priorityEl = card.querySelector(".task-priority");
        priorityEl.textContent = `${task.priority} priority`;
        priorityEl.classList.add(getPriorityClass(task.priority));

        card.querySelector(".task-category").textContent = task.category;

        const dueContainer = card.querySelector(".task-due");
        dueContainer.classList.toggle("is-overdue", overdue);

        const dateElement = card.querySelector(".task-due-date");
        dateElement.textContent = formatDueDate(task.dueDate);
        dateElement.setAttribute("datetime", task.dueDate);

        const statusSelect = card.querySelector(".task-status-select");
        const statusLabel = card.querySelector(".status-label");
        const statusId = `status-${task.id}`;
        statusSelect.id = statusId;
        statusLabel.htmlFor = statusId;
        statusSelect.value = task.status;
        statusSelect.classList.add(getStatusClass(task.status));
        statusSelect.setAttribute("aria-label", `Status for ${task.title}`);

        card.querySelector(".edit-task-btn").setAttribute("aria-label", `Edit task: ${task.title}`);
        card.querySelector(".delete-task-btn").setAttribute("aria-label", `Delete task: ${task.title}`);

        taskList.appendChild(card);
    });
}

function updateDashboard() {
    const counts = taskManager.getSummaryCounts();
    totalCount.textContent = counts.total;
    pendingCount.textContent = counts.pending;
    progressCount.textContent = counts.inProgress;
    completedCount.textContent = counts.completed;
}

function renderApp() {
    displayTasks();
    updateDashboard();
}

// 8. Event Listeners
toggleFormBtn.addEventListener("click", function () {
    const isOpening = taskFormSection.hidden;
    if (isOpening) {
        setFormVisibility(true);
        titleInput.focus();
    } else {
        if (taskIdInput.value) {
            resetFormMode();
        }
        setFormVisibility(false);
    }
});

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const validatedData = validateTaskForm();
    if (!validatedData) {
        return;
    }

    const editingId = taskIdInput.value;
    if (editingId) {
        const updated = taskManager.updateTask(editingId, validatedData);
        if (!updated) {
            showFeedback("Could not find task to update.", "error");
            resetFormMode();
            setFormVisibility(false);
            return;
        }
        const saveResult = taskManager.saveTasks();
        renderApp();
        resetFormMode();
        setFormVisibility(false);
        if (saveResult.ok) {
            showFeedback(`Task "${updated.title}" updated.`);
        } else {
            showFeedback(`Task "${updated.title}" updated in this session, but ${saveResult.message}`, "error");
        }
    } else {
        const created = taskManager.addTask(validatedData);
        const saveResult = taskManager.saveTasks();
        renderApp();
        resetFormMode();
        setFormVisibility(false);
        if (saveResult.ok) {
            showFeedback(`Task "${created.title}" added.`);
        } else {
            showFeedback(`Task "${created.title}" added in this session, but ${saveResult.message}`, "error");
        }
    }
});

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
    setFormVisibility(false);
    showFeedback("Edit cancelled. No changes were saved.");
});

// Delegated card actions (Edit, Delete, Status)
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
    if (!taskItem) {
        return;
    }
    const updated = taskManager.updateTaskStatus(taskItem.dataset.taskId, statusSelect.value);
    if (updated) {
        const saveResult = taskManager.saveTasks();
        renderApp();
        if (saveResult.ok) {
            showFeedback(`Status for "${updated.title}" changed to ${updated.status}.`);
        } else {
            showFeedback(`Status changed in this session, but ${saveResult.message}`, "error");
        }
    }
});

// Search, filter, sort & reset listeners
searchInput.addEventListener("input", displayTasks);
filterStatusSelect.addEventListener("change", displayTasks);
filterCategorySelect.addEventListener("change", displayTasks);
filterPrioritySelect.addEventListener("change", displayTasks);
sortTasksSelect.addEventListener("change", displayTasks);
resetFiltersBtn.addEventListener("click", resetFilters);
emptyResetBtn.addEventListener("click", resetFilters);

filterToggle.addEventListener("click", function () {
    const isOpening = filterPanel.hidden;
    filterPanel.hidden = !isOpening;
    filterToggle.setAttribute("aria-expanded", String(isOpening));
});

// Delete modal listeners
confirmDeleteBtn.addEventListener("click", function () {
    const idToDelete = pendingDeleteId;
    closeDeleteDialog();
    if (idToDelete) {
        handleDeleteTask(idToDelete);
    }
});

cancelDeleteBtn.addEventListener("click", function () {
    closeDeleteDialog();
});

deleteDialog.addEventListener("cancel", function () {
    pendingDeleteId = null;
});

// 9. Initial Render
const loadResult = taskManager.loadTasks();
themeManager.init();
renderApp();

if (!loadResult.ok || loadResult.recovered) {
    showFeedback(loadResult.message, "error");
}
