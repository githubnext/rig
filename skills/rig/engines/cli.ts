import { spawn } from "node:child_process";

export function runJsonCli(
  name: string,
  command: string,
  args: string[],
  options: { cwd?: string; env: NodeJS.ProcessEnv; signal: AbortSignal },
  format: "json" | "stream-json" = "json",
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options);
    let stdout = "";
    let stderr = "";
    let processError: unknown;
    let killTimer: NodeJS.Timeout | undefined;
    const forceKill = () => {
      killTimer = setTimeout(() => child.kill("SIGKILL"), 5_000);
      killTimer.unref();
    };
    options.signal.addEventListener("abort", forceKill, { once: true });
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });
    child.once("error", (error) => {
      processError = error;
    });
    child.once("close", (code) => {
      options.signal.removeEventListener("abort", forceKill);
      if (killTimer) {
        clearTimeout(killTimer);
      }
      if (options.signal.aborted) {
        reject(options.signal.reason);
        return;
      }
      if (processError) {
        reject(processError);
        return;
      }
      const exitError = stderr.trim() || `${name} CLI exited with code ${code}`;
      let output: unknown;
      try {
        output = format === "stream-json"
          ? stdout.trim().split(/\r?\n/).map((line): unknown => JSON.parse(line))
          : JSON.parse(stdout);
      } catch {
        reject(new Error(code === 0 ? `${name} CLI returned invalid JSON` : exitError));
        return;
      }
      if (code !== 0) {
        const error = output && typeof output === "object" && "error" in output && output.error;
        reject(new Error(typeof error === "string" && error ? error : exitError));
        return;
      }
      resolve(output);
    });
    child.stdin.end();
  });
}
