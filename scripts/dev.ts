// Cross-platform Bun monorepo dev launcher: runs Python FastAPI + Next.js (Bun) together.
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const isWin = process.platform === "win32";
const venvPython = join(
  "backend",
  ".venv",
  isWin ? "Scripts" : "bin",
  isWin ? "python.exe" : "python"
);
const pythonCmd = existsSync(venvPython) ? resolve(venvPython) : "python";

console.log("🚀 Starting Ralahami Backend (FastAPI + Google ADK) on :8000...");
const backend = Bun.spawn([pythonCmd, "-m", "uvicorn", "app.main:app", "--reload", "--port", "8000"], {
  cwd: "backend",
  stdout: "inherit",
  stderr: "inherit",
});

console.log("🚀 Starting Ralahami Frontend (Next.js 15 on Bun) on :3000...");
const frontend = Bun.spawn(["bun", "run", "dev"], {
  cwd: "frontend",
  stdout: "inherit",
  stderr: "inherit",
});

const shutdown = () => {
  backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await Promise.all([backend.exited, frontend.exited]);
