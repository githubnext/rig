import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";

const workflowsDirectory = new URL("../.github/workflows/", import.meta.url);
const workflows = readdirSync(workflowsDirectory).filter((name: string) => name.endsWith(".md"));
const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const ghAwVersion = readFileSync(new URL("copilot-setup-steps.yml", workflowsDirectory), "utf8")
  .match(/^\s+version: (v\d+\.\d+\.\d+)$/m)?.[1];

function workflowVersion(name: string): string {
  const source = readFileSync(new URL(name, workflowsDirectory), "utf8");
  const match = source.match(/^engine:\n  id: ([^\n]+)\n  version: "([^"]+)"/m);
  expect(match, `${name} must explicitly pin its engine CLI`).not.toBeNull();
  return match![2]!;
}

it.each(workflows)("keeps %s engine pins and compiled installations synchronized", name => {
  const compiled = readFileSync(new URL(name.replace(/\.md$/, ".lock.yml"), workflowsDirectory), "utf8");
  const metadata = JSON.parse(compiled.split("\n")[0]!.replace("# gh-aw-metadata: ", ""));
  const manifest = JSON.parse(compiled.split("\n")[1]!.replace("# gh-aw-manifest: ", ""));
  const version = workflowVersion(name);
  expect(ghAwVersion).toBeDefined();
  expect(metadata.compiler_version).toBe(ghAwVersion);
  for (const container of manifest.containers) {
    if (container.digest === undefined) {
      expect(container.image).toMatch(/@sha256:[a-f0-9]{64}$/);
    } else {
      expect(container.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(container.pinned_image).toBe(`${container.image}@${container.digest}`);
    }
  }
  expect(metadata.engine_versions[metadata.agent_id]).toBe(version);
  if (metadata.agent_id === "copilot") {
    const source = readFileSync(new URL(name, workflowsDirectory), "utf8");
    const sdk = source.includes("copilot-sdk: true");
    expect(version).toBe(workflowVersion(sdk ? "rig-skill-integration.md" : "daily-rig-header.md"));
    expect(compiled).toContain(`install_copilot_cli.sh" ${version}`);
  } else {
    const packages: Record<string, string> = {
      codex: "@openai/codex",
      gemini: "@google/gemini-cli",
      pi: "@earendil-works/pi-coding-agent",
      "deepseek-harness": "@deepseek-ai/dsh",
    };
    expect(packages[metadata.agent_id]).toBeDefined();
    expect(compiled).toContain(`${packages[metadata.agent_id]}@${version}`);
  }
});

it("uses the configured Alpine pin for the action failure repair MCP server and download", () => {
  const config = JSON.parse(readFileSync(new URL("aw.json", workflowsDirectory), "utf8"));
  const pin = config.container_pins["alpine:latest"];
  const image = `${pin.image}@${pin.digest}`;
  const compiled = readFileSync(new URL("action-failure-repair.lock.yml", workflowsDirectory), "utf8");
  const manifest = JSON.parse(compiled.split("\n")[1]!.replace("# gh-aw-manifest: ", ""));
  expect(pin.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
  expect(manifest.containers).toContainEqual({ image });
  expect(compiled).toContain(`"container": "${image}"`);
  const download = compiled.split("\n").find((line: string) => line.includes("download_docker_images.sh"));
  expect(download?.split(" ")).toContain(image);
});

it.each(workflows)("enforces the three-day engine and npm cooldowns in %s", name => {
  const source = readFileSync(new URL(name, workflowsDirectory), "utf8");
  const compiled = readFileSync(new URL(name.replace(/\.md$/, ".lock.yml"), workflowsDirectory), "utf8");
  const engine = source.match(/^engine:\n((?:[ \t]+[^\n]*\n)+)/m)?.[1];
  expect(engine).toMatch(/^  cooldown: 3$/m);
  for (const content of [source, compiled]) {
    const env = content.match(/^env:\n((?:[ \t]+[^\n]*\n)+)/m)?.[1];
    expect(env).toMatch(/^  NPM_CONFIG_MIN_RELEASE_AGE: ["']3["']$/m);
    expect(content).not.toMatch(/^\s+NPM_CONFIG_MIN_RELEASE_AGE: ["']?0["']?$/m);
  }
});

it.each(["../.npmrc", "../skills/rig/.npmrc"])("enforces the three-day cooldown in %s", path => {
  const config = readFileSync(new URL(path, import.meta.url), "utf8");
  expect(config).toMatch(/^min-release-age=3$/m);
  expect(config).not.toContain("min-release-age-exclude");
});

it("keeps the shared DeepSeek engine aligned with the integration workflow", () => {
  expect(workflowVersion("shared/deepseek-harness.md")).toBe(workflowVersion("rig-skill-integration-deepseek.md"));
});

it.each([
  ["codex", "@openai/codex-sdk"],
  ["codex", "@openai/codex"],
  ["pi", "@earendil-works/pi-agent-core"],
  ["pi", "@earendil-works/pi-ai"],
  ["deepseek", "@deepseek-ai/dsh-sdk-client"],
])("matches the %s workflow CLI to the locked %s runtime", (engine, packageName) => {
  expect(lock.packages[`node_modules/${packageName}`].version)
    .toBe(workflowVersion(`rig-skill-integration-${engine}.md`));
});

it("keeps the standalone Copilot SDK aligned with the repository SDK", () => {
  const skill = JSON.parse(readFileSync(new URL("../skills/rig/package.json", import.meta.url), "utf8"));
  expect(skill.dependencies["@microsoft/copilot-sdk"])
    .toBe(lock.packages["node_modules/@microsoft/copilot-sdk"].version);
});

it.each([
  "@anthropic-ai/sdk",
  "@deepseek-ai/dsh-sdk-client",
  "@earendil-works/pi-agent-core",
  "@earendil-works/pi-ai",
  "@microsoft/copilot-sdk",
  "@openai/codex-sdk",
])("pins %s to the tested lockfile version", packageName => {
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  expect(manifest.devDependencies[packageName]).toBe(lock.packages[`node_modules/${packageName}`].version);
});
