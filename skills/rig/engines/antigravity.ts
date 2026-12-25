import { isAbsolute } from "node:path";
import { debug, traceInference, type AgentFactory, type ImageGenerator } from "../rig.ts";
import { runJsonCli } from "./cli.ts";
import { agentLifecycle, imageObject } from "./utils.ts";

const debugCreate = debug("engine:antigravity:create");
const debugAsk = debug("engine:antigravity:ask");
const debugResponse = debug("engine:antigravity:response");
const debugClose = debug("engine:antigravity:close");

export type AntigravityEngineOptions = {
  command?: string;
  cwd?: string;
  args?: string[];
  env?: NodeJS.ProcessEnv;
};

export function antigravityEngine(options: AntigravityEngineOptions = {}): AgentFactory {
  const { command = "agy", cwd, args = [], env } = options;
  function run(model: string, format: "json" | "stream-json", flags: string[], signal: AbortSignal) {
    return runJsonCli("Antigravity", command, [
      ...args,
      "--output-format", format,
      ...(model === "small" ? [] : ["--model", model]),
      ...flags,
    ], {
      ...(cwd !== undefined && { cwd }),
      env: { ...process.env, ...env },
      signal,
    }, format);
  }
  const createAgent: AgentFactory = ({ model, systemMessage, tools }) => {
    if (tools?.length) {
      throw new Error("antigravityEngine does not support Rig tools");
    }
    if (systemMessage !== undefined && typeof systemMessage !== "string") {
      throw new TypeError("antigravityEngine requires systemMessage to be a string");
    }
    debugCreate({ model, command, cwd });
    const lifecycle = agentLifecycle("antigravityEngine");
    let conversationId: string | undefined;

    return {
      ask(prompt, { signal, outputSchema } = {}) {
        return lifecycle.run(signal, async (turnSignal) => {
          debugAsk({ model, prompt, conversationId });
          const output = await run(model, "json", [
            ...(outputSchema ? ["--json-schema", JSON.stringify(outputSchema)] : []),
            ...(conversationId ? ["--conversation", conversationId] : []),
            "-p", !conversationId && systemMessage ? `${systemMessage}\n\n${prompt}` : prompt,
          ], turnSignal);
          turnSignal.throwIfAborted();
          traceUsage(model, output);
          const { id, response } = parseResult(output);
          conversationId = id;
          debugResponse({ model, conversationId, response });
          return response;
        });
      },
      async close() {
        debugClose({ model, conversationId });
        await lifecycle.close();
      },
    };
  };
  const generate: ImageGenerator = async (prompt, { model = "small", signal = new AbortController().signal }) => {
    const schema = {
      type: "object",
      properties: { paths: { type: "array", items: { type: "string" } } },
      required: ["paths"],
    };
    const events = await run(model, "stream-json", [
      "--json-schema", JSON.stringify(schema),
      "-p", `Use only the built-in generate_image tool. Return the absolute paths of the images it generated, or an empty list if unavailable. Image prompt:\n${prompt}`,
    ], signal);
    if (!Array.isArray(events)) throw new Error("Antigravity CLI returned an invalid image stream");
    const result = imageObject(events.at(-1));
    traceUsage(model, result?.["result"]);
    const { id, response } = parseResult(result?.["event"] === "result" ? result["result"] : undefined);
    const outputs: string[] = [];
    for (const event of events) {
      const update = imageObject(event);
      if (update?.["event"] !== "step_update") continue;
      const step = imageObject(update["step_update"]);
      if (step?.["conversation_id"] !== id || step["state"] !== "DONE" || step["step_type"] !== "tool") continue;
      const tool = imageObject(step["tool_info"]);
      if (tool?.["name"] !== "generate_image") continue;
      const error = imageObject(tool["error"]);
      if (error) throw new Error(`Antigravity image generation failed: ${error["message"] ?? "tool error"}`);
      if (typeof tool["output"] === "string") outputs.push(tool["output"]);
    }
    const paths = imageObject(JSON.parse(response))?.["paths"];
    if (!Array.isArray(paths)) throw new Error("Antigravity returned invalid image paths");
    return paths.map((path: unknown) => {
      if (typeof path !== "string" || !isAbsolute(path) || !outputs.some(output => reportsPath(output, path))) {
        throw new Error("Antigravity returned an unconfirmed image path");
      }
      return { type: "file", path };
    });
  };
  return Object.assign(createAgent, { generateImages: generate });
}

function traceUsage(model: string, output: unknown): void {
  const result = imageObject(output);
  const usage = imageObject(result?.["usage"]);
  if (!usage) {
    return;
  }
  const count = (source: Record<string, unknown> | undefined, key: string) =>
    typeof source?.[key] === "number" ? source[key] : undefined;
  const seconds = count(result, "duration_seconds");
  const turns = count(result, "num_turns");
  traceInference({
    engine: "antigravity",
    provider: "google",
    model,
    id: typeof result?.["conversation_id"] === "string" && result["conversation_id"] ? result["conversation_id"] : undefined,
    inputTokens: count(usage, "input_tokens"),
    outputTokens: count(usage, "output_tokens"),
    cacheReadTokens: count(usage, "cache_read_tokens"),
    reasoningTokens: count(usage, "thinking_tokens"),
    totalTokens: count(usage, "total_tokens"),
    durationMs: seconds === undefined ? undefined : seconds * 1000,
    stopReason: typeof result?.["status"] === "string" ? result["status"] : undefined,
    ...(turns !== undefined && { details: { turns } }),
  });
}

function reportsPath(output: string, path: string): boolean {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[\\s"'(\`])${escaped}(?=$|[\\s"')\`])`).test(output);
}

function parseResult(output: unknown) {
  if (output && typeof output === "object" && "status" in output && typeof output.status === "string") {
    if (output.status !== "SUCCESS") {
      throw new Error("error" in output && typeof output.error === "string" && output.error
        ? output.error
        : `Antigravity CLI request ended with status ${output.status}`);
    }
    if ("conversation_id" in output && typeof output.conversation_id === "string" && output.conversation_id.trim()
      && "response" in output && typeof output.response === "string") {
      return { id: output.conversation_id, response: output.response };
    }
  }
  throw new Error("Antigravity CLI returned an invalid response envelope");
}
