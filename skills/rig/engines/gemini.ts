import { randomUUID } from "node:crypto";
import { runJsonCli } from "./cli.ts";
import { debug, traceInference } from "../rig.ts";
import type { AgentFactory, GeneratedImage, ImageGenerator } from "../rig.ts";
import { agentLifecycle, imageObject, requestImageJson } from "./utils.ts";

const debugCreate = debug("engine:gemini:create");
const debugAsk = debug("engine:gemini:ask");
const debugResponse = debug("engine:gemini:response");
const debugClose = debug("engine:gemini:close");

export type GeminiEngineOptions = {
  command?: string;
  cwd?: string;
  args?: string[];
  env?: NodeJS.ProcessEnv;
  approvalMode?: "default" | "auto_edit" | "yolo" | "plan";
};

type GeminiOutput = {
  session_id?: string;
} & ({
  response: string;
  error?: undefined;
} | {
  response?: string;
  error: { message?: string };
});

export function geminiEngine(options: GeminiEngineOptions = {}): AgentFactory {
  const {
    command = "gemini",
    cwd,
    args: extraArgs = [],
    env,
    approvalMode,
  } = options;

  const createAgent: AgentFactory = (agentOptions) => {
    if (agentOptions.tools && agentOptions.tools.length > 0) {
      throw new Error("geminiEngine does not support Rig tools");
    }
    debugCreate({ model: agentOptions.model, command, ...(cwd !== undefined && { cwd }) });
    const systemMessage = stringSystemMessage(agentOptions.systemMessage);
    const lifecycle = agentLifecycle("geminiEngine");
    let sessionId: string | undefined;

    return {
      ask(prompt, askOptions = {}) {
        return lifecycle.run(askOptions.signal, async (signal) => {
          debugAsk({ model: agentOptions.model, prompt, resumed: sessionId !== undefined });
          const nextSessionId = sessionId ?? randomUUID();
          const fullPrompt = sessionId === undefined && systemMessage
            ? `${systemMessage}\n\n${prompt}`
            : prompt;
          const cliArgs = [
            ...extraArgs,
            "--model",
            agentOptions.model,
            "--output-format",
            "json",
            ...(approvalMode ? ["--approval-mode", approvalMode] : []),
            ...(sessionId ? ["--resume", sessionId] : ["--session-id", nextSessionId]),
            "--prompt",
            fullPrompt,
          ];
          const output = await runJsonCli("Gemini", command, cliArgs, {
            ...(cwd !== undefined && { cwd }),
            env: { ...process.env, ...env },
            signal,
          });
          signal.throwIfAborted();
          traceGeminiStats(output, sessionId ?? nextSessionId);
          if (!isGeminiOutput(output)) {
            throw new Error("Gemini CLI returned an invalid response envelope");
          }
          if (output.error !== undefined) {
            throw new Error(output.error.message ?? "Gemini CLI request failed");
          }
          sessionId = output.session_id ?? nextSessionId;
          const text = output.response;
          debugResponse({ model: agentOptions.model, session: sessionId, response: text });
          return text;
        });
      },
      async close() {
        debugClose({ model: agentOptions.model, session: sessionId });
        await lifecycle.close();
      },
    };
  };
  const generate: ImageGenerator = async (prompt, { model = "gemini-nano-banana-3", signal }) => {
    const key = env?.["GOOGLE_API_KEY"] ?? env?.["GEMINI_API_KEY"] ?? process.env["GOOGLE_API_KEY"] ?? process.env["GEMINI_API_KEY"];
    if (!key?.trim()) throw new Error("Gemini image generation requires GOOGLE_API_KEY or GEMINI_API_KEY");
    const body = imageObject(await requestImageJson("Gemini", "https://generativelanguage.googleapis.com/v1beta/interactions",
      { "x-goog-api-key": key, "Api-Revision": "2026-05-20" },
      { model, input: [{ type: "text", text: prompt }], store: false }, signal));
    const steps = body?.["steps"];
    const images: GeneratedImage[] = [];
    if (!Array.isArray(steps)) return images;
    for (const step of steps as unknown[]) {
      const output = imageObject(step);
      const content = output?.["content"];
      if (output?.["type"] !== "model_output" || !Array.isArray(content)) continue;
      for (const block of content as unknown[]) {
        const part = imageObject(block);
        if (part?.["type"] !== "image") continue;
        const mimeType = part["mime_type"];
        const base64 = part["data"];
        if (typeof mimeType !== "string" || typeof base64 !== "string") throw new Error("Gemini returned invalid image data");
        images.push({ type: "image", mimeType, base64 });
      }
    }
    return images;
  };
  return Object.assign(createAgent, { generateImages: generate });
}

function traceGeminiStats(output: unknown, session: string): void {
  const models = imageObject(imageObject(imageObject(output)?.["stats"])?.["models"]);
  for (const [model, value] of Object.entries(models ?? {})) {
    const stats = imageObject(value);
    const api = imageObject(stats?.["api"]);
    const tokens = imageObject(stats?.["tokens"]);
    const count = (source: Record<string, unknown> | undefined, key: string) =>
      typeof source?.[key] === "number" ? source[key] : undefined;
    const candidates = count(tokens, "candidates");
    const thoughts = count(tokens, "thoughts");
    traceInference({
      engine: "gemini",
      provider: "google",
      model,
      inputTokens: count(tokens, "prompt") ?? count(tokens, "input"),
      outputTokens: candidates === undefined && thoughts === undefined ? undefined : (candidates ?? 0) + (thoughts ?? 0),
      cacheReadTokens: count(tokens, "cached"),
      reasoningTokens: thoughts,
      totalTokens: count(tokens, "total"),
      durationMs: count(api, "totalLatencyMs"),
      requests: count(api, "totalRequests"),
      details: { session, ...(count(api, "totalErrors") && { errors: count(api, "totalErrors") }), ...(count(tokens, "tool") && { toolTokens: count(tokens, "tool") }) },
    });
  }
}

function isGeminiOutput(value: unknown): value is GeminiOutput {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const output = value as Record<string, unknown>;
  if (output["session_id"] !== undefined
    && (typeof output["session_id"] !== "string" || output["session_id"].length === 0)) {
    return false;
  }
  const error = output["error"];
  if (error !== undefined) {
    return error !== null && typeof error === "object" && !Array.isArray(error)
      && (!("message" in error) || typeof error.message === "string");
  }
  return typeof output["response"] === "string";
}

function stringSystemMessage(systemMessage: unknown): string | undefined {
  if (systemMessage === undefined) {
    return undefined;
  }
  if (typeof systemMessage !== "string") {
    throw new TypeError("geminiEngine requires systemMessage to be a string");
  }
  return systemMessage;
}
