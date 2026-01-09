import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, "../../logs");

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, {
    recursive: true,
  });
}

class logger {
  constructor(moduleName) {
    this.moduleName = moduleName;
  }

  log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      module: this.moduleName,
      message,
      ...data,
    };

    const logString = JSON.stringify(logEntry);
    console.log(
      `[${level.toUpperCase()}] ${this.moduleName}: ${message}`,
      data
    );

    const logFile = path.join(logsDir, `${level}.log`);
    fs.appendFileSync(logFile, logString + "\n");

    const allLogFile = path.join(logsDir, "combined.log");
    fs.appendFileSync(allLogFile, logString + "\n");
  }
  info(message, data) {
    this.log("info", message, data);
  }

  error(message, data) {
    this.log("error", message, data);
  }

  warn(message, data) {
    this.log("warn", message, data);
  }

  debug(message, data) {
    if (process.env.NODE_ENV === "development") {
      this.log("debug", message, data);
    }
  }
}
const createLogger = (moduleName) => new Logger(moduleName); // Capital L

export default createLogger;
