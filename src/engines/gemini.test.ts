import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  spawn: vi.fn(),
  randomUUID: vi.fn(() => "new-session"),
}));

vi.mock("node:child_process", () => ({ spawn: mocks.spawn }));
vi.mock("node:crypto", () => ({ randomUUID: mocks.randomUUID }));

import { agent, configureAgent, defineTool, generateImages, repair, s } from "rig";
import { geminiEngine } from "rig/engines/gemini";
import { inferenceUsage } from "./inference-usage.fixture.ts";

type MockChild = EventEmitter & {
  stdin: PassThrough;
  stdout: PassThrough;
  stderr: PassThrough;
  kill: ReturnType<typeof vi.fn>;
};

function childProcess(): MockChild {
  const child = new EventEmitter() as MockChild;
  child.stdin = new PassThrough();
  child.stdout = new PassThrough();
  child.stderr = new PassThrough();
  child.kill = vi.fn();
  return child;
}

function respond(child: MockChild, output: unknown, code = 0): void {
  queueMicrotask(() => {
    child.stdout.end(JSON.stringify(output));
    child.emit("close", code);
  });
}

beforeEach(() => {
  mocks.spawn.mockReset();
  mocks.randomUUID.mockClear();
});

it("returns all image blocks from Gemini Interactions without launching the CLI", async () => {
  const fetch = vi.fn(async () => Response.json({ steps: [
    { type: "user_input", content: [{ type: "image", mime_type: "image/png", data: "aW5wdXQ=" }] },
    { type: "model_output", content: [{ type: "text", text: "Here are the images" }, { type: "image", mime_type: "image/png", data: "YWJj" }] },
    { type: "model_output", content: [{ type: "image", mime_type: "image/jpeg", data: "ZGVm" }] },
  ] }));
  vi.stubGlobal("fetch", fetch);
  try {
    configureAgent(geminiEngine({ env: { GEMINI_API_KEY: "test-key" } }));
    await expect(generateImages("Paper airplanes")).resolves.toEqual([
      { type: "image", mimeType: "image/png", base64: "YWJj" },
      { type: "image", mimeType: "image/jpeg", base64: "ZGVm" },
    ]);
    expect(fetch).toHaveBeenCalledWith("https://generativelanguage.googleapis.com/v1beta/interactions", expect.objectContaining({
      headers: { "Content-Type": "application/json", "x-goog-api-key": "test-key", "Api-Revision": "2026-05-20" },
      body: JSON.stringify({ model: "gemini-nano-banana-3", input: [{ type: "text", text: "Paper airplanes" }], store: false }),
    }));
    expect(mocks.spawn).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(Response.json({ steps: [{ type: "model_output", content: [{ type: "text", text: "No image." }] }] }));
    await expect(generateImages("Paper airplane")).rejects.toThrow("Image generation returned no images");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("starts and resumes a Gemini CLI session", async () => {
  mocks.spawn
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { session_id: "saved-session", response: "first response" });
      return child;
    })
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { session_id: "saved-session", response: "second response" });
      return child;
    });
  const runtimeAgent = await geminiEngine()({
    model: "gemini-test",
    systemMessage: "Be concise.",
  });

  await expect(runtimeAgent.ask("first")).resolves.toBe("first response");
  await expect(runtimeAgent.ask("second")).resolves.toBe("second response");

  expect(mocks.spawn.mock.calls[0]![1]).toEqual([
    "--model",
    "gemini-test",
    "--output-format",
    "json",
    "--session-id",
    "new-session",
    "--prompt",
    "Be concise.\n\nfirst",
  ]);
  expect(mocks.spawn.mock.calls[1]![1]).toEqual([
    "--model",
    "gemini-test",
    "--output-format",
    "json",
    "--resume",
    "saved-session",
    "--prompt",
    "second",
  ]);
});

it("forwards Gemini CLI process options", async () => {
  mocks.spawn.mockImplementationOnce(() => {
    const child = childProcess();
    respond(child, { response: "ok" });
    return child;
  });
  const runtimeAgent = await geminiEngine({
    command: "/opt/bin/gemini",
    cwd: "/workspace",
    args: ["--sandbox"],
    env: { GEMINI_API_KEY: "test-key" },
    approvalMode: "plan",
  })({ model: "gemini-test" });

  await runtimeAgent.ask("hello");

  expect(mocks.spawn).toHaveBeenCalledWith(
    "/opt/bin/gemini",
    [
      "--sandbox",
      "--model",
      "gemini-test",
      "--output-format",
      "json",
      "--approval-mode",
      "plan",
      "--session-id",
      "new-session",
      "--prompt",
      "hello",
    ],
    expect.objectContaining({
      cwd: "/workspace",
      env: expect.objectContaining({ GEMINI_API_KEY: "test-key" }),
      signal: expect.any(AbortSignal),
    }),
  );
});

it("uses prompt schemas and Rig repair rather than treating JSON envelopes as schema enforcement", async () => {
  mocks.spawn
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { session_id: "saved-session", response: "not JSON" });
      return child;
    })
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { session_id: "saved-session", response: '{"count":2}' });
      return child;
    });
  configureAgent(geminiEngine());
  const count = agent({
    model: "small",
    instructions: "Count.",
    output: s.object({ count: s.int }),
    addons: [repair()],
  });

  await expect(count("")).resolves.toEqual({ count: 2 });

  expect(mocks.spawn).toHaveBeenCalledTimes(2);
  const firstArgs = mocks.spawn.mock.calls[0]![1] as string[];
  const repairArgs = mocks.spawn.mock.calls[1]![1] as string[];
  expect(firstArgs[firstArgs.indexOf("--prompt") + 1]).toContain("<output_schema>");
  expect(repairArgs[repairArgs.indexOf("--prompt") + 1]).toContain("previous response");
  expect(repairArgs).toContain("--resume");
  expect(repairArgs).toContain("saved-session");
});

it("reports CLI and JSON response errors", async () => {
  mocks.spawn
    .mockImplementationOnce(() => {
      const child = childProcess();
      queueMicrotask(() => {
        child.stderr.end("authentication failed");
        child.emit("close", 1);
      });
      return child;
    })
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { error: { message: "request failed" } });
      return child;
    });
  const runtimeAgent = await geminiEngine()({ model: "gemini-test" });

  await expect(runtimeAgent.ask("first")).rejects.toThrow("authentication failed");
  await expect(runtimeAgent.ask("second")).rejects.toThrow("request failed");
});

it("rejects unsupported agent options", () => {
  const tool = defineTool("echo", { handler: () => "ok" });

  expect(() => geminiEngine()({ model: "gemini-test", tools: [tool] }))
    .toThrow("geminiEngine does not support Rig tools");
  expect(() => geminiEngine()({ model: "gemini-test", systemMessage: [] }))
    .toThrow("geminiEngine requires systemMessage to be a string");
});

it("aborts an active Gemini CLI process when closed", async () => {
  let processSignal: AbortSignal | undefined;
  mocks.spawn.mockImplementationOnce((_command, _args, options) => {
    const child = childProcess();
    processSignal = options.signal;
    options.signal.addEventListener("abort", () => {
      child.emit("error", options.signal.reason);
      queueMicrotask(() => child.emit("close", null));
    }, { once: true });
    return child;
  });
  const runtimeAgent = await geminiEngine()({ model: "gemini-test" });
  const result = runtimeAgent.ask("hello");

  await runtimeAgent.close();

  await expect(result).rejects.toThrow("Agent closed");
  expect(processSignal?.aborted).toBe(true);
  await expect(runtimeAgent.ask("after close")).rejects.toThrow("Agent closed");
});

it("does not spawn for a pre-aborted turn", async () => {
  const runtimeAgent = await geminiEngine()({ model: "gemini-test" });
  const controller = new AbortController();
  controller.abort(new Error("cancelled"));

  await expect(runtimeAgent.ask("hello", { signal: controller.signal }))
    .rejects.toThrow("cancelled");
  expect(mocks.spawn).not.toHaveBeenCalled();
});

it("closes stdin so headless Gemini does not wait for piped input", async () => {
  const child = childProcess();
  mocks.spawn.mockReturnValueOnce(child);
  child.stdin.once("finish", () => respond(child, { response: "ok" }));
  const runtimeAgent = await geminiEngine()({ model: "small" });

  await expect(runtimeAgent.ask("hello")).resolves.toBe("ok");
  expect(child.stdin.writableEnded).toBe(true);
});

it("completes a real headless subprocess that waits for stdin EOF", async () => {
  const { spawn } = await vi.importActual<typeof import("node:child_process")>("node:child_process");
  mocks.spawn.mockImplementation(spawn);
  const runtimeAgent = await geminiEngine({
    command: process.execPath,
    args: [
      "--input-type=module",
      "-e",
      'process.stdin.resume(); process.stdin.once("end", () => console.log(JSON.stringify({ response: "stdin closed" })));',
      "--",
    ],
  })({ model: "small" });

  try {
    await expect(runtimeAgent.ask("hello", { signal: AbortSignal.timeout(2_000) })).resolves.toBe("stdin closed");
  } finally {
    await runtimeAgent.close();
  }
});

it.each([null, [], {}, { response: 42 }, { response: "ok", session_id: "" }, { error: "failed" }])(
  "rejects malformed Gemini JSON envelopes: %j",
  async (output) => {
    mocks.spawn.mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, output);
      return child;
    });
    const runtimeAgent = await geminiEngine()({ model: "small" });

    await expect(runtimeAgent.ask("hello")).rejects.toThrow("invalid response envelope");
  },
);

it("does not resume a session returned by a failed Gemini request", async () => {
  mocks.spawn
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { session_id: "failed-session", error: { message: "request failed" } });
      return child;
    })
    .mockImplementationOnce(() => {
      const child = childProcess();
      respond(child, { response: "ok" });
      return child;
    });
  const runtimeAgent = await geminiEngine()({ model: "small" });

  await expect(runtimeAgent.ask("first")).rejects.toThrow("request failed");
  await expect(runtimeAgent.ask("retry")).resolves.toBe("ok");
  expect(mocks.spawn.mock.calls[1]![1]).toContain("--session-id");
  expect(mocks.spawn.mock.calls[1]![1]).not.toContain("--resume");
});

it("traces per-model Gemini CLI stats", async () => {
  mocks.spawn.mockImplementationOnce(() => {
    const child = childProcess();
    respond(child, {
      session_id: "saved-session",
      response: "ok",
      stats: { models: {
        "gemini-pro": { api: { totalRequests: 2, totalErrors: 0, totalLatencyMs: 900 }, tokens: { prompt: 100, candidates: 20, total: 135, cached: 40, thoughts: 15, tool: 0 } },
        "gemini-flash": { api: { totalRequests: 1, totalLatencyMs: 100 }, tokens: { prompt: 10, candidates: 2 } },
      } },
    });
    return child;
  });
  const runtimeAgent = await geminiEngine()({ model: "gemini-pro" });

  await expect(inferenceUsage(() => runtimeAgent.ask("hello"))).resolves.toEqual({
    calls: 2, requests: 3, inputTokens: 110, outputTokens: 37, cacheReadTokens: 40, cacheWriteTokens: 0, reasoningTokens: 15, durationMs: 1000,
  });
});
