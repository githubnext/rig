import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const abort = vi.fn();
  const prompt = vi.fn();
  const waitForIdle = vi.fn();
  const state = { messages: [] as unknown[] };
  const constructor = vi.fn();
  const Agent = function (this: unknown, options: unknown) {
    constructor(options);
    return { abort, prompt, waitForIdle, state };
  };
  return { abort, prompt, waitForIdle, state, constructor, Agent };
});

vi.mock("@earendil-works/pi-agent-core", () => ({ Agent: mocks.Agent }));

import { agent, configureAgent, defineTool, generateImages, repair, s } from "rig";
import type { Models } from "@earendil-works/pi-ai";
import { piEngine } from "rig/engines/pi";
import { inferenceUsage } from "./inference-usage.fixture.ts";

beforeEach(() => {
  mocks.abort.mockReset();
  mocks.prompt.mockReset();
  mocks.waitForIdle.mockReset();
  mocks.waitForIdle.mockResolvedValue(undefined);
  mocks.constructor.mockReset();
  mocks.state.messages = [{ role: "assistant", content: [{ type: "text", text: "pi response" }] }];
  delete (mocks.state as { errorMessage?: string }).errorMessage;
});

it("selects a Pi image model separately from chat and returns only image output", async () => {
  const model = { id: "image-override" };
  const generate = vi.fn().mockResolvedValue({ stopReason: "stop", output: [
    { type: "text", text: "Generated" },
    { type: "image", mimeType: "image/webp", data: "YWJj" },
  ] });
  const models = { getModelOfType: vi.fn(() => model), generateImages: generate };
  configureAgent(piEngine({ provider: "test", imageModel: "image-default", models: models as unknown as Models }));
  const signal = new AbortController().signal;

  await expect(generateImages("Paper airplane", { model: "image-override", signal })).resolves.toEqual([
    { type: "image", mimeType: "image/webp", base64: "YWJj" },
  ]);
  expect(models.getModelOfType).toHaveBeenCalledWith("image", "test", "image-override");
  expect(generate).toHaveBeenCalledWith(model, { input: [{ type: "text", text: "Paper airplane" }] }, { signal });
  expect(mocks.constructor).not.toHaveBeenCalled();
  generate.mockResolvedValueOnce({ stopReason: "error", errorMessage: "Provider refused generation" });
  await expect(generateImages("Paper airplane")).rejects.toThrow("Provider refused generation");
  expect(models.getModelOfType).toHaveBeenLastCalledWith("image", "test", "image-default");
});

it("creates a pi-agent with the configured model, system prompt, and tools", async () => {
  const model = { id: "test-model" };
  const models = {
    getModel: vi.fn(() => model),
    streamSimple: vi.fn(),
  };
  const handler = vi.fn(async ({ value }: { value: string }) => ({ echoed: value }));
  const tool = defineTool("echo", {
    description: "Echo a value",
    parameters: s.object({ value: s.string }),
    handler,
  });

  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({
    model: "test-model",
    systemMessage: "Be concise.",
    tools: [tool],
  });
  const result = await runtimeAgent.ask("hello");

  expect(models.getModel).toHaveBeenCalledWith("test", "test-model");
  expect(mocks.constructor).toHaveBeenCalledWith(expect.objectContaining({
    initialState: expect.objectContaining({
      model,
      systemPrompt: "Be concise.",
      tools: [expect.objectContaining({ name: "echo", label: "echo", description: "Echo a value" })],
    }),
  }));
  expect(mocks.prompt).toHaveBeenCalledWith("hello");
  expect(result).toBe("pi response");

  const options = mocks.constructor.mock.calls[0]![0] as any;
  await expect(options.initialState.tools[0].execute("call-1", { value: "ok" })).resolves.toEqual({
    content: [{ type: "text", text: "{\"echoed\":\"ok\"}" }],
    details: { echoed: "ok" },
  });
  expect(handler).toHaveBeenCalledWith({ value: "ok" });
});

it("aborts and waits for the pi-agent when closed", async () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({ model: "test-model" });

  await runtimeAgent.close();

  expect(mocks.abort).not.toHaveBeenCalled();
  expect(mocks.waitForIdle).toHaveBeenCalledOnce();
  await expect(runtimeAgent.ask("after close")).rejects.toThrow("Agent closed");
});

it("uses prompt schemas and Rig repair without injecting a structured-output tool", async () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  mocks.prompt
    .mockImplementationOnce(async () => {
      mocks.state.messages = [{ role: "assistant", content: [{ type: "text", text: "not JSON" }] }];
    })
    .mockImplementationOnce(async () => {
      mocks.state.messages = [{ role: "assistant", content: [{ type: "text", text: '{"count":2}' }] }];
    });
  configureAgent(piEngine({ provider: "test", models: models as any }));
  const count = agent({
    model: "small",
    instructions: "Count.",
    output: s.object({ count: s.int }),
    addons: [repair()],
  });

  await expect(count("")).resolves.toEqual({ count: 2 });

  expect(mocks.constructor).toHaveBeenCalledOnce();
  expect(mocks.constructor.mock.calls[0]![0].initialState.tools).toEqual([]);
  expect(mocks.prompt).toHaveBeenCalledTimes(2);
  expect(mocks.prompt.mock.calls[0]![0]).toContain("<output_schema>");
  expect(mocks.prompt.mock.calls[1]![0]).toContain("previous response");
  expect(mocks.waitForIdle).toHaveBeenCalledOnce();
});

it("propagates pi-agent provider failures", async () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({ model: "test-model" });
  (mocks.state as { errorMessage?: string }).errorMessage = "provider failed";

  await expect(runtimeAgent.ask("hello")).rejects.toThrow("provider failed");
});

it("aborts an in-flight pi-agent prompt", async () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({ model: "test-model" });
  const controller = new AbortController();
  mocks.prompt.mockImplementation(async () => controller.abort(new Error("cancelled")));

  await expect(runtimeAgent.ask("hello", { signal: controller.signal })).rejects.toThrow("cancelled");
  expect(mocks.abort).toHaveBeenCalledOnce();
});

it("rejects non-string pi-agent system messages", () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  const factory = piEngine({ provider: "test", models: models as any });

  expect(() => factory({ model: "test-model", systemMessage: [] as any }))
    .toThrow("piEngine requires systemMessage to be a string");
});

it("rejects unknown pi-agent models", () => {
  const models = { getModel: vi.fn(() => undefined), streamSimple: vi.fn() };
  const factory = piEngine({ provider: "test", models: models as any });

  expect(() => factory({ model: "missing" })).toThrow("Unknown pi-agent model: test/missing");
});

it("aborts and waits for an active pi-agent prompt on close", async () => {
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  let finish: (() => void) | undefined;
  mocks.prompt.mockImplementationOnce(() => new Promise<void>((resolve) => { finish = resolve; }));
  mocks.abort.mockImplementationOnce(() => finish?.());
  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({ model: "small" });
  const result = runtimeAgent.ask("hello");

  await runtimeAgent.close();

  await expect(result).rejects.toThrow("Agent closed");
  expect(mocks.abort).toHaveBeenCalledOnce();
  expect(mocks.waitForIdle).toHaveBeenCalledOnce();
});

it("traces usage for every assistant message produced by a prompt", async () => {
  const assistant = (input: number) => ({
    role: "assistant",
    provider: "test",
    model: "test-model",
    content: [{ type: "text", text: "pi response" }],
    usage: { input, output: 4, cacheRead: 2, cacheWrite: 1, reasoning: 3, totalTokens: input + 7, cost: { total: 0.5 } },
    stopReason: "stop",
  });
  mocks.prompt.mockImplementation(async () => {
    mocks.state.messages.push(assistant(10), { role: "toolResult", content: [] }, assistant(20));
  });
  const models = { getModel: vi.fn(() => ({ id: "test-model" })), streamSimple: vi.fn() };
  const runtimeAgent = await piEngine({ provider: "test", models: models as any })({ model: "test-model" });

  await expect(inferenceUsage(() => runtimeAgent.ask("hello"))).resolves.toEqual({
    calls: 2, requests: 2, inputTokens: 36, outputTokens: 8, cacheReadTokens: 4, cacheWriteTokens: 2, reasoningTokens: 6, cost: 1,
  });
});
