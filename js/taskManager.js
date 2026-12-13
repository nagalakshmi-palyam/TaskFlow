// ========================================
// TASKFLOW - TASK MANAGER CLASS
// Handles task array state, CRUD, search, filtering, sorting & counts
// ========================================

class TaskManager {
    constructor(initialTasks = [], storageKey = "taskflow-tasks") {
        this.tasks = Array.isArray(initialTasks) ? [...initialTasks] : [];
        this.storageKey = storageKey;
        this.idSequence = 0;
        this.priorityRank = {
            High: 1,
            Medium: 2,
            Low: 3
        };
    }

    isValidTaskRecord(item) {
        if (!item || typeof item !== "object") {
            return false;
        }
        const validCategories = ["Work", "Study", "Personal"];
        const validPriorities = ["Low", "Medium", "High"];
        const validStatuses = ["Pending", "In Progress", "Completed"];

        return (
            typeof item.id === "string" &&
            item.id.trim().length > 0 &&
            typeof item.title === "string" &&
            item.title.trim().length >= 3 &&
            item.title.trim().length <= 80 &&
            typeof item.dueDate === "string" &&
            item.dueDate.trim().length > 0 &&
            validCategories.includes(item.category) &&
            validPriorities.includes(item.priority) &&
            validStatuses.includes(item.status)
        );
    }

    saveTasks() {
        try {
            const serialized = JSON.stringify(this.tasks);
            localStorage.setItem(this.storageKey, serialized);
            return { ok: true };
        } catch (error) {
            return {
                ok: false,
                error: error,
                message: "Could not save tasks to browser storage."
            };
        }
    }

    loadTasks() {
        let raw = null;
        try {
            raw = localStorage.getItem(this.storageKey);
        } catch (error) {
            this.tasks = [];
            return {
                ok: false,
                recovered: false,
                error: error,
                message: "Could not access browser storage. Tasks will not persist across reloads."
            };
        }

        // Missing data on first visit is normal
        if (raw === null) {
            this.tasks = [];
            return { ok: true, recovered: false };
        }

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (error) {
            this.tasks = [];
            return {
                ok: true,
                recovered: true,
                error: error,
                message: "Saved task data was corrupted and could not be parsed. Started with an empty task list."
            };
        }

        if (!Array.isArray(parsed)) {
            this.tasks = [];
            return {
                ok: true,
                recovered: true,
                message: "Saved task data had an invalid format. Started with an empty task list."
            };
        }

        const validTasks = parsed
            .filter(item => this.isValidTaskRecord(item))
            .map(item => ({
                id: item.id.trim(),
                title: item.title.trim(),
                description: typeof item.description === "string" ? item.description.trim().slice(0, 300) : "",
                category: item.category,
                priority: item.priority,
                dueDate: item.dueDate.trim(),
                status: item.status
            }));

        this.tasks = validTasks;

        if (validTasks.length !== parsed.length) {
            return {
                ok: true,
                recovered: true,
                message: "Some invalid saved tasks were skipped while loading."
            };
        }

        return { ok: true, recovered: false };
    }

    createTaskId() {
        this.idSequence += 1;
        return `task-${Date.now()}-${this.idSequence}`;
    }

    getAllTasks() {
        return [...this.tasks];
    }

    getTaskById(taskId) {
        return this.tasks.find(task => task.id === taskId) || null;
    }

    addTask(taskData) {
        const newTask = {
            id: this.createTaskId(),
            title: taskData.title,
            description: taskData.description,
            category: taskData.category,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
            status: taskData.status
        };

        this.tasks.push(newTask);
        return newTask;
    }

    updateTask(taskId, taskData) {
        const existingTask = this.getTaskById(taskId);
        if (!existingTask) {
            return null;
        }

        existingTask.title = taskData.title;
        existingTask.description = taskData.description;
        existingTask.category = taskData.category;
        existingTask.priority = taskData.priority;
        existingTask.dueDate = taskData.dueDate;
        existingTask.status = taskData.status;

        return existingTask;
    }

    deleteTask(taskId) {
        const targetTask = this.getTaskById(taskId);
        if (!targetTask) {
            return null;
        }

        this.tasks = this.tasks.filter(task => task.id !== taskId);
        return targetTask;
    }

    updateTaskStatus(taskId, newStatus) {
        const task = this.getTaskById(taskId);
        if (!task) {
            return null;
        }

        task.status = newStatus;
        return task;
    }

    getVisibleTasks({
        searchQuery = "",
        status = "All",
        category = "All",
        priority = "All",
        sortBy = "dueDate"
    } = {}) {
        const query = searchQuery.trim().toLowerCase();

        // filter() creates a new array without mutating this.tasks
        const filtered = this.tasks.filter(task => {
            const titleMatch = task.title.toLowerCase().includes(query);
            const descMatch = (task.description || "").toLowerCase().includes(query);
            const matchesSearch = query === "" || titleMatch || descMatch;

            const matchesStatus = status === "All" || task.status === status;
            const matchesCategory = category === "All" || task.category === category;
            const matchesPriority = priority === "All" || task.priority === priority;

            return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
        });

        return this.sortTasks(filtered, sortBy);
    }

    sortTasks(taskList, sortBy = "dueDate") {
        // Clone before sorting so the source array is never mutated in place
        const copy = [...taskList];

        copy.sort((a, b) => {
            if (sortBy === "priority") {
                const rankDiff = (this.priorityRank[a.priority] || 99) - (this.priorityRank[b.priority] || 99);
                if (rankDiff !== 0) {
                    return rankDiff;
                }
                return (a.dueDate || "").localeCompare(b.dueDate || "");
            }

            const dateDiff = (a.dueDate || "").localeCompare(b.dueDate || "");
            if (dateDiff !== 0) {
                return dateDiff;
            }
            return (this.priorityRank[a.priority] || 99) - (this.priorityRank[b.priority] || 99);
        });

        return copy;
    }

    getSummaryCounts() {
        let pending = 0;
        let inProgress = 0;
        let completed = 0;

        this.tasks.forEach(task => {
            if (task.status === "Pending") {
                pending += 1;
            } else if (task.status === "In Progress") {
                inProgress += 1;
            } else if (task.status === "Completed") {
                completed += 1;
            }
        });

        return {
            total: this.tasks.length,
            pending: pending,
            inProgress: inProgress,
            completed: completed
        };
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = TaskManager;
}
