import { debug, type AgentFactory } from "../rig.ts";
import { runJsonCli } from "./cli.ts";
import { agentLifecycle } from "./utils.ts";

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
  return ({ model, systemMessage, tools }) => {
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
          const output = await runJsonCli("Antigravity", command, [
            ...args,
            "--output-format", "json",
            ...(model === "small" ? [] : ["--model", model]),
            ...(outputSchema ? ["--json-schema", JSON.stringify(outputSchema)] : []),
            ...(conversationId ? ["--conversation", conversationId] : []),
            "-p", !conversationId && systemMessage ? `${systemMessage}\n\n${prompt}` : prompt,
          ], {
            ...(cwd !== undefined && { cwd }),
            env: { ...process.env, ...env },
            signal: turnSignal,
          });
          turnSignal.throwIfAborted();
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
