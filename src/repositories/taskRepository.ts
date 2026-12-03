import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Task } from "../types/task.js";
import { isTaskArray } from "../validators/taskValidator.js";

const TASKS_FILE = join(process.cwd(), "tasks.json");

export async function readTasks(): Promise<Task[]> {
    try {
        const content = await readFile(TASKS_FILE, "utf-8");
        const data: unknown = JSON.parse(content);
        if (!isTaskArray(data)) {
            throw new Error("Invalid tasks.json: expected an array.");
        }
        return data;
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            await writeTasks([]);
            return [];
        }
        throw error;
    }
}

export async function writeTasks(tasks: Task[]): Promise<void> {
    const content = JSON.stringify(tasks, null, 2);
    await writeFile(TASKS_FILE, content, "utf-8");
}
