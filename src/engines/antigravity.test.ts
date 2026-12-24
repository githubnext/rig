import { resolve } from "node:path";
import { expect, it } from "vitest";
import { configureAgent, generateImages } from "rig";
import { antigravityEngine } from "rig/engines/antigravity";

it("only returns image paths confirmed by the current conversation's generate_image tool", async () => {
  const path = resolve("paper airplane.png");
  const engine = antigravityEngine({
    command: process.execPath,
    env: { IMAGE_PATH: path },
    args: ["-e", `
      const args = process.argv.slice(1);
      const path = process.env.IMAGE_PATH;
      const prompt = args[args.indexOf("-p") + 1];
      if (args[1] !== "stream-json" || args[3] !== "custom-model" || !prompt.includes("generate_image")) process.exit(1);
      const emit = (event, payload) => console.log(JSON.stringify({ event, [event]: payload }));
      emit("step_update", {
        conversation_id: prompt.endsWith("stale") ? "old" : "current", state: "DONE", step_type: "tool",
        tool_info: { name: "generate_image", output: "Saved to: " + path + (prompt.endsWith("prefix") ? ".bak" : "") },
      });
      emit("result", {
        status: "SUCCESS", conversation_id: "current", response: JSON.stringify({ paths: [path] }),
      });
    `, "--"],
  });
  configureAgent(engine);
  const options = { model: "custom-model" };
  await expect(generateImages("paper airplane", options)).resolves.toEqual([{ type: "file", path }]);
  await expect(generateImages("stale", options)).rejects.toThrow("unconfirmed image path");
  await expect(generateImages("prefix", options)).rejects.toThrow("unconfirmed image path");
});

it("uses agy headless JSON and resumes the exact conversation with a per-turn schema", async () => {
  const runtime = await antigravityEngine({
    command: process.execPath,
    args: ["-e", `
      console.log(JSON.stringify({
        status: "SUCCESS",
        conversation_id: "saved",
        response: JSON.stringify({ args: process.argv.slice(1), env: process.env.TEST_AGY }),
      }));
    `, "--"],
    env: { TEST_AGY: "configured" },
  })({ model: "custom-model", systemMessage: "Be concise." });
  const common = ["--output-format", "json", "--model", "custom-model"];
  expect(JSON.parse(await runtime.ask("first"))).toEqual({
    args: [...common, "-p", "Be concise.\n\nfirst"],
    env: "configured",
  });
  const outputSchema = { type: "object" };
  expect(JSON.parse(await runtime.ask("repair", { outputSchema })).args).toEqual([
    ...common, "--json-schema", JSON.stringify(outputSchema), "--conversation", "saved", "-p", "repair",
  ]);
  await runtime.close();
});

it.each([
  [{ status: "ERROR", error: "invalid model" }, 1, "invalid model"],
  [{ status: "WAITING", response: "partial" }, 0, "WAITING"],
  [{ status: "SUCCESS", response: "missing id" }, 0, "invalid response envelope"],
] as const)("rejects unsuccessful or malformed agy results: %j", async (output, code, message) => {
  const runtime = await antigravityEngine({
    command: process.execPath,
    args: ["-e", `console.log(JSON.stringify(${JSON.stringify(output)})); process.exitCode = ${code}`, "--"],
  })({ model: "small" });
  await expect(runtime.ask("test")).rejects.toThrow(message);
  await runtime.close();
});
