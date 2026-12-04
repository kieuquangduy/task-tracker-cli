export interface ParsedCommand {
    command: string;
    args: string[];
}

export function parseArgs(argv: string[]): ParsedCommand {
    const [command, ...args] = argv;

    if (!command) {
        throw new Error("Command is required");
    }

    return {
        command,
        args,
    };
}
