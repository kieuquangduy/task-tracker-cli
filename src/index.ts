import { readTasks, writeTasks } from "./repositories/taskRepository.js";

async function main(): Promise<void> {
    const tasks = await readTasks();

    console.log("Current tasks:", tasks);

    await writeTasks(tasks);
}

main().catch((error: unknown) => {
    console.error("Application error:", error);
    process.exitCode = 1;
});
