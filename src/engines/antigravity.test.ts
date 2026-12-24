import { expect, it } from "vitest";
import { antigravityEngine } from "rig/engines/antigravity";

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
