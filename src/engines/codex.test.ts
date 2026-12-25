import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const run = vi.fn();
  const startThread = vi.fn(() => ({ run }));
  const constructor = vi.fn();
  const Codex = function (this: unknown, options: unknown) {
    constructor(options);
    return { startThread };
  };
  return { run, startThread, constructor, Codex };
});

vi.mock("@openai/codex-sdk", () => ({ Codex: mocks.Codex }));

import { configureAgent, defineTool, generateImages, s, toJsonSchema } from "rig";
import { codexEngine } from "rig/engines/codex";
import { inferenceUsage } from "./inference-usage.fixture.ts";

beforeEach(() => {
  mocks.constructor.mockReset();
  mocks.startThread.mockClear();
  mocks.run.mockReset();
  mocks.run.mockResolvedValue({ finalResponse: "codex response" });
});

it("generates images through the OpenAI Image API without opening a Codex thread", async () => {
  const fetch = vi.fn(async () => Response.json({ data: [{ b64_json: "YWJj" }] }));
  vi.stubGlobal("fetch", fetch);
  try {
    configureAgent(codexEngine({ apiKey: "test-key" }));
    const signal = new AbortController().signal;
    await expect(generateImages("Paper airplane", { model: "test-image", signal })).resolves.toEqual([
      { type: "image", mimeType: "image/png", base64: "YWJj" },
    ]);
    expect(fetch).toHaveBeenCalledWith("https://api.openai.com/v1/images/generations", expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer test-key" },
      body: JSON.stringify({ model: "test-image", prompt: "Paper airplane", output_format: "png" }),
      signal,
    }));
    expect(mocks.constructor).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(generateImages("Paper airplane")).rejects.toThrow("OpenAI image generation failed (HTTP 403)");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("creates a Codex thread and preserves its conversation", async () => {
  const signal = new AbortController().signal;
  const runtimeAgent = await codexEngine({
    apiKey: "test-key",
    config: { show_raw_agent_reasoning: true },
    thread: {
      workingDirectory: "/workspace",
      approvalPolicy: "never",
    },
  })({
    model: "gpt-5-codex",
    systemMessage: "Be concise.",
  });

  await expect(runtimeAgent.ask("first", { signal })).resolves.toBe("codex response");
  await expect(runtimeAgent.ask("second")).resolves.toBe("codex response");

  expect(mocks.constructor).toHaveBeenCalledWith({
    apiKey: "test-key",
    config: {
      show_raw_agent_reasoning: true,
      developer_instructions: "Be concise.",
    },
  });
  expect(mocks.startThread).toHaveBeenCalledOnce();
  expect(mocks.startThread).toHaveBeenCalledWith({
    model: "gpt-5-codex",
    workingDirectory: "/workspace",
    approvalPolicy: "never",
  });
  const firstSignal = mocks.run.mock.calls[0]![1].signal as AbortSignal;
  const secondSignal = mocks.run.mock.calls[1]![1].signal as AbortSignal;
  expect(firstSignal).not.toBe(signal);
  expect(firstSignal.aborted).toBe(false);
  expect(secondSignal.aborted).toBe(false);
});

it("uses Codex defaults when optional configuration is absent", async () => {
  const runtimeAgent = await codexEngine()({ model: "gpt-5-codex" });

  await runtimeAgent.ask("hello");

  expect(mocks.constructor).toHaveBeenCalledWith({});
  expect(mocks.startThread).toHaveBeenCalledWith({ model: "gpt-5-codex" });
});

it("forwards output schemas to Codex and stringifies structured responses", async () => {
  const runtimeAgent = await codexEngine()({ model: "gpt-5-codex" });
  const outputSchema = {
    type: "object",
    properties: {
      summary: { type: "string" },
    },
    required: ["summary"],
    additionalProperties: false,
  } as const;
  mocks.run.mockResolvedValueOnce({ finalResponse: { summary: "done" } });

  await expect(runtimeAgent.ask("summarize", { outputSchema })).resolves.toBe(JSON.stringify({ summary: "done" }));

  expect(mocks.run).toHaveBeenCalledWith(
    "summarize",
    expect.objectContaining({
      signal: expect.any(AbortSignal),
      outputSchema,
    }),
  );
});

it("sets native output schemas per turn without leaking them into later text turns", async () => {
  const runtimeAgent = await codexEngine()({ model: "small" });
  const first = { type: "object", properties: { answer: { type: "string" } } };
  const second = { type: "object", properties: { count: { type: "number" } } };

  await runtimeAgent.ask("first", { outputSchema: first });
  await runtimeAgent.ask("repair", { outputSchema: second });
  await runtimeAgent.ask("text");

  expect(mocks.run.mock.calls.map(([, options]) => options.outputSchema)).toEqual([
    { ...first, additionalProperties: false },
    { ...second, additionalProperties: false },
    undefined,
  ]);
  expect(mocks.startThread).toHaveBeenCalledOnce();
});

it("closes Rig object schemas recursively without mutating them or changing record semantics", async () => {
  const runtimeAgent = await codexEngine()({ model: "small" });
  const outputSchema = toJsonSchema(s.object({
    result: s.object({ decision: s.enum("approve", "reject") }),
    judgments: s.array(s.object({ reason: s.string })),
    metadata: s.record(s.object({ value: s.string })),
  }));
  const original = structuredClone(outputSchema);

  await runtimeAgent.ask("judge", { outputSchema });

  expect(mocks.run.mock.calls[0]![1].outputSchema).toEqual({
    ...original,
    additionalProperties: false,
    properties: {
      result: {
        type: "object", properties: { decision: { type: "string", enum: ["approve", "reject"] } },
        required: ["decision"], additionalProperties: false,
      },
      judgments: {
        type: "array", items: {
          type: "object", properties: { reason: { type: "string" } },
          required: ["reason"], additionalProperties: false,
        },
      },
      metadata: {
        type: "object", additionalProperties: {
          type: "object", properties: { value: { type: "string" } },
          required: ["value"], additionalProperties: false,
        },
      },
    },
  });
  expect(outputSchema).toEqual(original);
});

it("rejects non-string system messages", () => {
  const factory = codexEngine();

  expect(() => factory({ model: "gpt-5-codex", systemMessage: [] }))
    .toThrow("codexEngine requires systemMessage to be a string");
});

it("rejects Rig tools because the Codex SDK does not support custom tools", () => {
  const factory = codexEngine();
  const tool = defineTool("echo", { handler: () => "ok" });

  expect(() => factory({ model: "gpt-5-codex", tools: [tool] }))
    .toThrow("codexEngine does not support Rig tools");
});

it("forwards caller cancellation to an active Codex turn", async () => {
  mocks.run.mockImplementationOnce((_prompt, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => reject(options.signal.reason), { once: true });
  }));
  const runtimeAgent = await codexEngine()({ model: "gpt-5-codex" });
  const controller = new AbortController();
  const result = runtimeAgent.ask("hello", { signal: controller.signal });

  controller.abort(new Error("cancelled"));

  await expect(result).rejects.toThrow("cancelled");
});

it("aborts and waits for active Codex turns when closed", async () => {
  let turnSignal: AbortSignal | undefined;
  mocks.run.mockImplementationOnce((_prompt, options) => new Promise((_resolve, reject) => {
    turnSignal = options.signal;
    options.signal.addEventListener("abort", () => reject(options.signal.reason), { once: true });
  }));
  const runtimeAgent = await codexEngine()({ model: "gpt-5-codex" });
  const result = runtimeAgent.ask("hello");

  await runtimeAgent.close();

  await expect(result).rejects.toThrow("Agent closed");
  expect(turnSignal?.aborted).toBe(true);
  await expect(runtimeAgent.ask("after close")).rejects.toThrow("Agent closed");
});

it("does not start a pre-aborted Codex turn", async () => {
  const runtimeAgent = await codexEngine()({ model: "small" });
  const controller = new AbortController();
  controller.abort(new Error("cancelled"));

  await expect(runtimeAgent.ask("hello", { signal: controller.signal })).rejects.toThrow("cancelled");
  expect(mocks.run).not.toHaveBeenCalled();
});

it("traces Codex turn usage", async () => {
  mocks.run.mockResolvedValueOnce({
    finalResponse: "codex response",
    usage: { input_tokens: 10, cached_input_tokens: 4, cache_write_input_tokens: 1, output_tokens: 6, reasoning_output_tokens: 2 },
  });
  const runtimeAgent = await codexEngine()({ model: "small" });

  await expect(inferenceUsage(() => runtimeAgent.ask("hello"))).resolves.toEqual({
    calls: 1, requests: 1, inputTokens: 10, outputTokens: 6, cacheReadTokens: 4, cacheWriteTokens: 1, reasoningTokens: 2,
  });
});
