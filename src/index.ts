import { parseArgs } from "./cli/parseArgs.js";

import {
    addTask,
    deleteTask,
    listTasks,
    markTaskDone,
    markTaskInProgress,
    updateTask,
} from "./services/taskService.js";

import type { TaskStatus } from "./types/task.js";
import { isTaskStatus } from "./validators/taskValidator.js";

function parseId(value: string): number {
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Task ID must be a positive integer");
    }
    return id;
}

function validateArgumentCount(args: string[], expectedCount: number): void {
    if (args.length !== expectedCount) {
        throw new Error(`Expected ${expectedCount} argument(s), but received ${args.length}.`);
    }
}

async function handleCommand(command: string, args: string[]): Promise<void> {
    switch (command) {
        case "add": {
            validateArgumentCount(args, 1);

            const task = await addTask(args[0]!);
            console.log("Task added successfully:", task);
            break;
        }

        case "update": {
            validateArgumentCount(args, 2);

            const id = parseId(args[0]!);
            const task = await updateTask(id, args[1]!);

            console.log("Task updated successfully:", task);
            break;
        }

        case "delete": {
            validateArgumentCount(args, 1);

            const id = parseId(args[0]!);
            await deleteTask(id);

            console.log(`Task ${id} deleted successfully.`);
            break;
        }

        case "mark-in-progress": {
            validateArgumentCount(args, 1);

            const id = parseId(args[0]!);
            const task = await markTaskInProgress(id);

            console.log("Task marked as in-progress:", task);
            break;
        }

        case "mark-done": {
            validateArgumentCount(args, 1);

            const id = parseId(args[0]!);
            const task = await markTaskDone(id);

            console.log("Task marked as done:", task);
            break;
        }

        case "list": {
            if (args.length > 1) {
                throw new Error("List accepts at most one status argument.");
            }

            let status: TaskStatus | undefined;

            if (args.length === 1) {
                const requestedStatus = args[0]!;

                if (!isTaskStatus(requestedStatus)) {
                    throw new Error("Invalid status. Use: todo, in-progress, or done.");
                }

                status = requestedStatus;
            }

            const tasks = await listTasks(status);

            if (tasks.length === 0) {
                console.log("No tasks found.");
                break;
            }

            console.table(tasks);
            break;
        }

        default:
            throw new Error(`Unknown command: ${command}`);
    }
}

async function main(): Promise<void> {
    const argv = process.argv.slice(2);
    const { command, args } = parseArgs(argv);

    await handleCommand(command, args);
}

main().catch((error: unknown) => {
    if (error instanceof Error) {
        console.error("Error:", error.message);
    } else {
        console.error("An unexpected error occurred.");
    }

    process.exitCode = 1;
});
