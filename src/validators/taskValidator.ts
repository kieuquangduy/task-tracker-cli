import type { Task, TaskStatus } from "../types/task.js";

export function isTaskStatus(value: unknown): value is TaskStatus {
    return value === "todo" || value === "in-progress" || value === "done";
}
export function isTask(value: unknown): value is Task {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const task = value as Record<string, unknown>;

    return (
        typeof task.id === "number" &&
        Number.isInteger(task.id) &&
        typeof task.description === "string" &&
        isTaskStatus(task.status) &&
        typeof task.createdAt === "string" &&
        typeof task.updateAt === "string"
    );
}
export function isTaskArray(value: unknown): value is Task[] {
    return Array.isArray(value) && value.every(isTask);
}
