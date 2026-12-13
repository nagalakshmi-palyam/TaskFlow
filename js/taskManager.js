// ========================================
// TASKFLOW - TASK MANAGER CLASS
// Handles task array state, CRUD, search, filtering, sorting & counts
// ========================================

class TaskManager {
    constructor(initialTasks = []) {
        this.tasks = Array.isArray(initialTasks) ? [...initialTasks] : [];
        this.idSequence = 0;
        this.priorityRank = {
            High: 1,
            Medium: 2,
            Low: 3
        };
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
