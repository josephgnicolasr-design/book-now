type LogLevel = "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: unknown;
  timestamp: string;
}

function log(level: LogLevel, message: string, data?: unknown): void {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(data !== undefined && { data }),
  };

  const prefix = `[${entry.timestamp}] [${level.toUpperCase()}]`;

  if (level === "error") {
    console.error(prefix, message, data ?? "");
  } else if (level === "warn") {
    console.warn(prefix, message, data ?? "");
  } else {
    console.log(prefix, message, data ?? "");
  }
}

export const logger = {
  info:  (message: string, data?: unknown) => log("info",  message, data),
  warn:  (message: string, data?: unknown) => log("warn",  message, data),
  error: (message: string, data?: unknown) => log("error", message, data),
};
