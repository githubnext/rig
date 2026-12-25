import { Codex } from "@openai/codex-sdk";
import type { CodexOptions, ThreadOptions } from "@openai/codex-sdk";
import { debug, normalizeResponseSchema, traceInference } from "../rig.ts";
import type { AgentFactory, AgentOptions, ImageGenerator } from "../rig.ts";
import { agentLifecycle, imageObject, requestImageJson } from "./utils.ts";

const debugCreate = debug("engine:codex:create");
const debugAsk = debug("engine:codex:ask");
const debugResponse = debug("engine:codex:response");
const debugClose = debug("engine:codex:close");

export type CodexEngineOptions = CodexOptions & {
  thread?: Omit<ThreadOptions, "model">;
};

export function codexEngine(options: CodexEngineOptions = {}): AgentFactory {
  const { thread: threadOptions, ...clientOptions } = options;
  const createAgent: AgentFactory = (agentOptions: AgentOptions) => {
    if (agentOptions.tools && agentOptions.tools.length > 0) {
      throw new Error("codexEngine does not support Rig tools");
    }
    debugCreate({ model: agentOptions.model });
    const systemMessage = stringSystemMessage(agentOptions.systemMessage);
    const codex = new Codex({
      ...clientOptions,
      ...(systemMessage !== undefined && {
        config: {
          ...clientOptions.config,
          developer_instructions: systemMessage,
        },
      }),
    });
    const thread = codex.startThread({
      ...threadOptions,
      model: agentOptions.model,
    });
    const lifecycle = agentLifecycle("codexEngine");

    return {
      ask(prompt, askOptions = {}) {
        return lifecycle.run(askOptions.signal, async (signal) => {
          debugAsk({ model: agentOptions.model, prompt, structured: askOptions.outputSchema !== undefined });
          const turn = await thread.run(prompt, {
            signal,
            ...(askOptions.outputSchema !== undefined && { outputSchema: normalizeResponseSchema(askOptions.outputSchema) }),
          });
          if (turn.usage) {
            traceInference({
              engine: "codex",
              provider: "openai",
              model: agentOptions.model,
              id: thread.id ?? undefined,
              inputTokens: turn.usage.input_tokens,
              outputTokens: turn.usage.output_tokens,
              cacheReadTokens: turn.usage.cached_input_tokens,
              cacheWriteTokens: turn.usage.cache_write_input_tokens,
              reasoningTokens: turn.usage.reasoning_output_tokens,
              details: { scope: "turn" },
            });
          }
          const text = typeof turn.finalResponse === "string" ? turn.finalResponse : JSON.stringify(turn.finalResponse);
          debugResponse({ model: agentOptions.model, response: text });
          return text;
        });
      },
      async close() {
        debugClose({ model: agentOptions.model });
        await lifecycle.close();
      },
    };
  };
  const generate: ImageGenerator = async (prompt, { model = "gpt-image-2.5-flare", signal }) => {
    const key = options.apiKey ?? (options.env ?? process.env)["OPENAI_API_KEY"];
    if (!key?.trim()) throw new Error("Codex image generation requires an OpenAI API key (apiKey or OPENAI_API_KEY)");
    const body = imageObject(await requestImageJson("OpenAI", "https://api.openai.com/v1/images/generations",
      { Authorization: `Bearer ${key}` }, { model, prompt, output_format: "png" }, signal));
    const data = body?.["data"];
    return Array.isArray(data) ? data.map((entry: unknown) => {
      const base64 = imageObject(entry)?.["b64_json"];
      if (typeof base64 !== "string" || !base64.trim()) throw new Error("OpenAI returned invalid image data");
      return { type: "image", mimeType: "image/png", base64 };
    }) : [];
  };
  return Object.assign(createAgent, { generateImages: generate });
}

function stringSystemMessage(systemMessage: unknown): string | undefined {
  if (systemMessage === undefined) {
    return undefined;
  }
  if (typeof systemMessage !== "string") {
    throw new TypeError("codexEngine requires systemMessage to be a string");
  }
  return systemMessage;
}
