import { readTasks, writeTasks } from "../repositories/taskRepository.js";
import type { Task, TaskStatus } from "../types/task.js";

// Validate and normalize task description
function normalizeDescription(description: string): string {
    const normalized = description.trim();

    if (normalized.length === 0) {
        throw new Error("Task description cannot be empty.");
    }

    return normalized;
}

// Validate task ID
function validateTaskId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Task ID must be a positive integer.");
    }
}

// Generate the next task ID
function getNextId(tasks: Task[]): number {
    return tasks.reduce((maxId, task) => Math.max(maxId, task.id), 0) + 1;
}

// Add a new task
export async function addTask(description: string): Promise<Task> {
    const normalizedDescription = normalizeDescription(description);
    const tasks = await readTasks();

    const now = new Date().toISOString();

    const newTask: Task = {
        id: getNextId(tasks),
        description: normalizedDescription,
        status: "todo",
        createdAt: now,
        updatedAt: now,
    };

    tasks.push(newTask);
    await writeTasks(tasks);

    return newTask;
}

// Update an existing task
export async function updateTask(id: number, description: string): Promise<Task> {
    validateTaskId(id);

    const normalizedDescription = normalizeDescription(description);
    const tasks = await readTasks();

    const existingTask = tasks.find((task) => task.id === id);

    if (!existingTask) {
        throw new Error(`Task with ID ${id} was not found.`);
    }

    const updatedTask: Task = {
        ...existingTask,
        description: normalizedDescription,
        updatedAt: new Date().toISOString(),
    };

    const updatedTasks = tasks.map((task) => (task.id === id ? updatedTask : task));

    await writeTasks(updatedTasks);

    return updatedTask;
}

// Delete a task
export async function deleteTask(id: number): Promise<void> {
    validateTaskId(id);

    const tasks = await readTasks();
    const existingTask = tasks.find((task) => task.id === id);

    if (!existingTask) {
        throw new Error(`Task with ID ${id} was not found.`);
    }

    const remainingTasks = tasks.filter((task) => task.id !== id);

    await writeTasks(remainingTasks);
}

// Update task status
async function updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
    validateTaskId(id);

    const tasks = await readTasks();
    const existingTask = tasks.find((task) => task.id === id);

    if (!existingTask) {
        throw new Error(`Task with ID ${id} was not found.`);
    }

    const updatedTask: Task = {
        ...existingTask,
        status,
        updatedAt: new Date().toISOString(),
    };

    const updatedTasks = tasks.map((task) => (task.id === id ? updatedTask : task));

    await writeTasks(updatedTasks);

    return updatedTask;
}

// Mark task as in-progress
export async function markTaskInProgress(id: number): Promise<Task> {
    return updateTaskStatus(id, "in-progress");
}

// Mark task as done
export async function markTaskDone(id: number): Promise<Task> {
    return updateTaskStatus(id, "done");
}

// List tasks, optionally filtered by status
export async function listTasks(status?: TaskStatus): Promise<Task[]> {
    const tasks = await readTasks();

    if (status === undefined) {
        return tasks;
    }

    return tasks.filter((task) => task.status === status);
}
