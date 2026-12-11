
// ========================================
// TASKFLOW - APPLICATION JAVASCRIPT
// Step 1: Add and Display Tasks
// ========================================


// 1. Get HTML elements
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const taskTemplate = document.getElementById("task-card-template");
const emptyState = document.getElementById("empty-state");


// 2. Get dashboard counter elements
const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const progressCount = document.getElementById("progress-count");
const completedCount = document.getElementById("completed-count");


// 3. Store tasks temporarily in an array
let tasks = [];
let idSequence = 0;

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


// 4. Listen for form submission
taskForm.addEventListener("submit", function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Get values from the form
    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-description").value.trim();
    const category = document.getElementById("task-category").value;
    const priority = document.getElementById("task-priority").value;
    const dueDate = document.getElementById("task-due-date").value;
    const status = document.getElementById("task-status").value;

    // Create a task object
    const newTask = {
        id: createTaskId(),
        title: title,
        description: description,
        category: category,
        priority: priority,
        dueDate: dueDate,
        status: status
    };

    // Add task to array
    tasks.push(newTask);

    // Display tasks
    displayTasks();

    // Update dashboard numbers
    updateDashboard();

    // Clear form
    taskForm.reset();

    // Show confirmation
    console.log("Task added successfully!");
});


// 5. Display tasks on the page
function displayTasks() {

    // Clear previously displayed cards
    taskList.innerHTML = "";

    // Show or hide empty state
    emptyState.hidden = tasks.length !== 0;

    // Create a card for every task
    tasks.forEach(function (task) {

        // Clone the HTML template
        const card = taskTemplate.content.cloneNode(true);
        const taskItem = card.querySelector(".task-item");
        taskItem.dataset.taskId = task.id;

        // Fill in title and overdue badge
        card.querySelector(".task-title").textContent = task.title;
        const overdue = isTaskOverdue(task);
        card.querySelector(".overdue-badge").hidden = !overdue;

        // Show optional description only when present
        const descriptionEl = card.querySelector(".task-description");
        if (task.description) {
            descriptionEl.textContent = task.description;
            descriptionEl.hidden = false;
        } else {
            descriptionEl.textContent = "";
            descriptionEl.hidden = true;
        }

        // Fill in priority badge label, category, and formatted due date
        const priorityEl = card.querySelector(".task-priority");
        priorityEl.textContent = `${task.priority} priority`;
        priorityEl.classList.add(getPriorityClass(task.priority));

        card.querySelector(".task-category").textContent = task.category;

        const dueContainer = card.querySelector(".task-due");
        dueContainer.classList.toggle("is-overdue", overdue);

        const dateElement = card.querySelector(".task-due-date");
        dateElement.textContent = formatDueDate(task.dueDate);
        dateElement.setAttribute("datetime", task.dueDate);

        // Configure bottom-left status control with semantic color class
        const statusSelect = card.querySelector(".task-status-select");
        const statusLabel = card.querySelector(".status-label");
        const statusId = `status-${task.id}`;
        statusSelect.id = statusId;
        statusLabel.htmlFor = statusId;
        statusSelect.value = task.status;
        statusSelect.classList.add(getStatusClass(task.status));

        statusSelect.addEventListener("change", function (event) {
            task.status = event.target.value;
            displayTasks();
            updateDashboard();
        });

        // Accessible labels on icon buttons
        const editBtn = card.querySelector(".edit-task-btn");
        const deleteBtn = card.querySelector(".delete-task-btn");
        editBtn.setAttribute("aria-label", `Edit task: ${task.title}`);
        deleteBtn.setAttribute("aria-label", `Delete task: ${task.title}`);

        // Add card to task list
        taskList.appendChild(card);
    });
}


// 6. Update dashboard counters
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


// 7. Open and close filter panel
const filterToggle = document.getElementById("toggle-filters-btn");
const filterPanel = document.getElementById("filters-panel");

filterToggle.addEventListener("click", function () {

    const isOpening = filterPanel.hidden;

    filterPanel.hidden = !isOpening;

    filterToggle.setAttribute(
        "aria-expanded",
        String(isOpening)
    );
});
