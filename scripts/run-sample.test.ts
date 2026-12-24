/**
 * Run a rig sample with a stub Copilot SDK client that returns shape-conforming output.
 * Usage: npx vitest run scripts/run-sample.test.ts -- --sample 02
 *    or: npm run sample -- 02
 */
import { describe, it, expect, afterAll, beforeAll, beforeEach, vi } from "vitest";
import { readFileSync, readdirSync } from "fs";
import { mkdtemp, rm, writeFile } from "fs/promises";
import { resolve } from "path";
import { pathToFileURL } from "node:url";
import { Readable, Writable } from "stream";
import { execFile } from "child_process";
import { promisify } from "util";
import * as ts from "typescript/ast";
import { API } from "typescript/sync";
import { agent, configureAgent, copilotEngine, PromptBuilder, runLauncherCli, runWorkflow, toJsonSchema } from "rig";
import type { AgentFn, Workflow } from "rig";

const execFileAsync = promisify(execFile);

const mocks = vi.hoisted(() => {
  const approveAll = vi.fn();
  let sendAndWaitImpl: (request: { prompt: string }) => unknown | Promise<unknown> = async () => ({ text: "stub response" });
  const disconnectSession = vi.fn(async () => {});
  const stopClient = vi.fn(async () => []);
  const createSession = vi.fn(async () => ({
    sendAndWait: async (request: { prompt: string }) => {
      const response = await sendAndWaitImpl(request);
      return JSON.stringify(response);
    },
    disconnect: disconnectSession,
  }));
  const forTcp = vi.fn((host: string, port: number) => ({ kind: "tcp", host, port }));
  const forSpawnedStdio = vi.fn(() => ({ kind: "spawned-stdio" }));
  const CopilotClient = function () {
    return { createSession, stop: stopClient };
  };
  const setSendAndWaitImpl = (impl: (request: { prompt: string }) => unknown | Promise<unknown>) => {
    sendAndWaitImpl = impl;
  };
  return { approveAll, createSession, disconnectSession, stopClient, forTcp, forSpawnedStdio, CopilotClient, setSendAndWaitImpl };
});

vi.mock("@microsoft/copilot-sdk", () => ({
  approveAll: mocks.approveAll,
  CopilotClient: mocks.CopilotClient,
  RuntimeConnection: { forTcp: mocks.forTcp, forSpawnedStdio: mocks.forSpawnedStdio },
}));

vi.mock("rig/engines/anthropic", () => ({ anthropicEngine: () => copilotEngine() }));

function generateOutput(prompt: string): unknown {
  const match = prompt.match(/<output_schema>([\s\S]*?)<\/output_schema>/);
  if (!match) return { text: "stub response" };
  const schema = match[1].trim();
  try {
    return parseJsonSchema(JSON.parse(schema));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    // Backward compatibility with historical schema text format.
  }
  return parseTypeText(schema);
}

const ADDITIONAL_PROPERTIES_STUB_KEY_PREFIX = "example";

function nextAdditionalPropertiesStubKey(result: Record<string, unknown>): string {
  let key = ADDITIONAL_PROPERTIES_STUB_KEY_PREFIX;
  let suffix = 2;
  while (result[key] !== undefined) {
    key = `${ADDITIONAL_PROPERTIES_STUB_KEY_PREFIX}${suffix}`;
    suffix += 1;
  }
  return key;
}

function parseJsonSchema(schema: unknown): unknown {
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) return "stub";
  const node = schema as Record<string, unknown>;
  if (Array.isArray(node["enum"]) && node["enum"].length > 0) return node["enum"][0];
  if (node["nullable"] === true || node["type"] === "null") return null;
  if (Array.isArray(node["anyOf"]) && node["anyOf"].some((item) =>
    item && typeof item === "object" && item.type === "null")) return null;
  if (Array.isArray(node["oneOf"]) && node["oneOf"].length > 0) return parseJsonSchema(node["oneOf"][0]);
  if (Array.isArray(node["anyOf"]) && node["anyOf"].length > 0) return parseJsonSchema(node["anyOf"][0]);

  switch (node["type"]) {
    case "string":
      if (node["format"] === "uri") return "https://example.com";
      if (node["format"] === "date") return "2026-01-01";
      return "stub";
    case "number":
    case "integer":
      return 0;
    case "boolean":
      return true;
    case "array":
      return [];
    case "object": {
      const properties = node["properties"] && typeof node["properties"] === "object" && !Array.isArray(node["properties"])
        ? node["properties"] as Record<string, unknown>
        : {};
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(properties)) {
        result[key] = parseJsonSchema(value);
      }
      if (node["additionalProperties"]) {
        const fallbackKey = nextAdditionalPropertiesStubKey(result);
        result[fallbackKey] = parseJsonSchema(node["additionalProperties"]);
      }
      return result;
    }
    default:
      if (node["properties"] && typeof node["properties"] === "object" && !Array.isArray(node["properties"])) {
        const result: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(node["properties"] as Record<string, unknown>)) {
          result[key] = parseJsonSchema(value);
        }
        return result;
      }
      return "stub";
  }
}

function parseTypeText(text: string): unknown {
  text = text.trim();

  // Union/enum: "value1" | "value2" | ...
  if (text.includes("|") && !text.startsWith("{")) {
    const parts = text.split("|").map((s) => s.trim());
    // Pick first non-null
    for (const p of parts) {
      if (p === "null") continue;
      if (p.startsWith('"') && p.endsWith('"')) return p.slice(1, -1);
      if (p === "string") return "stub";
      if (p === "number") return 0;
      if (p === "boolean") return true;
      return p;
    }
    return null;
  }

  // Array: type[]
  if (text.endsWith("[]")) return [];

  // Primitives
  if (text === "string") return "stub";
  if (text === "number") return 0;
  if (text === "boolean") return true;
  if (text === "unknown") return null;

  // Object: { ... }
  if (text.startsWith("{")) {
    const inner = text.slice(1, text.lastIndexOf("}")).trim();
    if (!inner) return {};
    const result: Record<string, unknown> = {};
    const fields = splitFields(inner);
    for (const field of fields) {
      // [key: string]: type  (wildcard/record)
      const wildcardMatch = field.match(/^\[key:\s*string\]\s*:\s*([\s\S]+?);?\s*$/);
      if (wildcardMatch) {
        result["example"] = parseTypeText(wildcardMatch[1].replace(/;\s*$/, "").trim());
        continue;
      }
      // key?: type;  or  key: type;  (type may be multi-line for nested objects)
      const fieldMatch = field.match(/^(\w+)(\?)?\s*:\s*([\s\S]+?);?\s*$/);
      if (fieldMatch) {
        const [, key, , type] = fieldMatch;
        result[key] = parseTypeText(type.replace(/;\s*$/, "").trim());
      }
    }
    if (Object.keys(result).length === 0) return { text: "stub" };
    return result;
  }

  // Quoted literal
  if (text.startsWith('"') && text.endsWith('"')) return text.slice(1, -1);
  // Numeric literal
  if (/^\d+$/.test(text)) return Number(text);
  // Boolean literal
  if (text === "true") return true;
  if (text === "false") return false;

  return "stub";
}

function splitFields(inner: string): string[] {
  const fields: string[] = [];
  let depth = 0;
  let current = "";
  for (const line of inner.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    current += (current ? "\n" : "") + trimmed;
    depth += (trimmed.match(/\{/g) || []).length;
    depth -= (trimmed.match(/\}/g) || []).length;
    // A field is complete when we're back to depth 0 and line ends with ;
    if (depth <= 0 && (trimmed.endsWith(";") || trimmed.endsWith("}"))) {
      fields.push(current);
      current = "";
      depth = 0;
    }
  }
  if (current) fields.push(current);
  return fields;
}

// Determine which samples to run
const sampleDir = resolve(__dirname, "../src/samples");
const allFiles = readdirSync(sampleDir)
  .filter((f) => f.endsWith(".ts"))
  .sort();
const markdownDir = resolve(__dirname, "../samples");
const allMarkdownFiles = readdirSync(markdownDir)
  .filter((f) => /^\d+-.*\.md$/.test(f))
  .sort();

const filter = process.env["RIG_SAMPLE"];
const targets = filter
  ? allFiles.filter((f) => f.includes(filter))
  : allFiles;
const markdownTargets = filter
  ? allMarkdownFiles.filter((f) => f.includes(filter))
  : allMarkdownFiles;

function extractRigCode(markdown: string): string {
  const match = markdown.match(/```rig\n([\s\S]*?)\n```/);
  if (!match) throw new Error("Expected sample markdown to contain a ```rig code fence.");
  return match[1];
}

function withTypecheckModel(code: string): string {
  return code.replace(/model:\s*"[^"]+"/g, 'model: "typecheck"');
}

beforeEach(() => {
  configureAgent(copilotEngine());
  mocks.createSession.mockClear();
  mocks.setSendAndWaitImpl(async ({ prompt }) => generateOutput(prompt));
});

async function runMarkdownSample(code: string): Promise<unknown> {
  const directory = await mkdtemp(resolve(__dirname, ".tmp-rig-sample-run-"));
  const path = resolve(directory, "program.ts");
  try {
    await writeFile(path, code, "utf8");
    return await runWorkflow({
      meta: { name: "sample", description: "Invoke a sample with schema-conforming stub input" },
      body: async ({ call }) => {
        const { default: root }: { default: AgentFn | Workflow<unknown, unknown> | PromptBuilder | string } =
          await import(pathToFileURL(path).href);
        if (typeof root === "function") {
          return call(root, parseJsonSchema(toJsonSchema(root.inputSchema)));
        }
        if (typeof root === "string" || root instanceof PromptBuilder) {
          return call(agent({ instructions: root }), "");
        }
        return call.workflow(root, root.inputSchema ? parseJsonSchema(toJsonSchema(root.inputSchema)) : undefined);
      },
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

describe("samples", () => {
  for (const file of targets) {
    it(file, async () => {
      const start = performance.now();
      try {
        const name = file.slice(0, -3);
        await import(`../src/samples/${name}.ts`);
      } catch (e: any) {
        // Timeout/abort errors are expected for samples that test those features
        if (e?.message?.includes("Timed out") || e?.name === "AbortError") {
          // expected
        } else {
          throw e;
        }
      }
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(5000);
    });
  }
});

describe("markdown samples", () => {
  let parser: API;
  beforeAll(() => { parser = new API(); });
  afterAll(() => { parser[Symbol.dispose](); });
  if (markdownTargets.includes("168-test-fixture-generator.md")) {
    it("runs the fixture generator without input and writes fixture code", async () => {
      const code = extractRigCode(readFileSync(resolve(markdownDir, "168-test-fixture-generator.md"), "utf8"));
      let prompt = "";
      const result = { fixtureCode: "fixture code", imports: [], suggestedFileName: "fixture-output.ts" };
      mocks.setSendAndWaitImpl(async (request) => {
        prompt = request.prompt;
        return result;
      });
      const output: string[] = [];
      const stdout = new Writable({
        write(chunk, _encoding, callback) {
          output.push(chunk.toString());
          callback();
        },
      });

      await runLauncherCli([], {}, { stdin: Readable.from([code]), stdout });

      expect(JSON.parse(output.join(""))).toEqual(result);
      expect(prompt).toContain('Read file and return its contents as text: "scripts/sample-themes.ts"');
      expect(prompt).toContain('"seedThemes" as functionName');
      expect(prompt).toContain('write the value of output field "fixtureCode" to the file at path "fixture-output.ts"');
    });
  }

  if (markdownTargets.includes("85-dockerfile-security-audit.md")) {
    it("runs the Dockerfile audit without input and describes missing files", async () => {
      const code = extractRigCode(readFileSync(resolve(markdownDir, "85-dockerfile-security-audit.md"), "utf8"));
      let prompt = "";
      mocks.setSendAndWaitImpl(async (request) => {
        prompt = request.prompt;
        return { findings: [], dockerfileFound: false, passes: false };
      });
      const output: string[] = [];
      const stdout = new Writable({
        write(chunk, _encoding, callback) {
          output.push(chunk.toString());
          callback();
        },
      });

      await runLauncherCli([], {}, { stdin: Readable.from([code]), stdout });

      expect(JSON.parse(output.join(""))).toEqual({ findings: [], dockerfileFound: false, passes: false });
      expect(prompt).toContain('Read file and return its contents as text: "Dockerfile"');
      expect(prompt).toContain('If the file does not exist, return "# Dockerfile not found"');
      expect(prompt).toContain("set dockerfileFound and passes to false");
      expect(prompt).toContain("set dockerfileFound to true");
      expect(prompt).toContain("use checkSecurityPattern on each instruction line");
      expect(prompt).toContain("set passes to true only if there are no findings");
    });
  }

  for (const file of markdownTargets) {
    it(file, async () => {
      const code = extractRigCode(readFileSync(resolve(markdownDir, file), "utf8"));
      const runnableCode = withTypecheckModel(code);
      expect(code).toContain("export default");
      expect(code).toMatch(/\/\/ (?:Agent|Workflow) role:/);
      const consoleCalls: string[] = [];
      {
        using parsed = parser.createSourceFile(file, code, { scriptKind: ts.ScriptKind.TS });
        const source = parsed.sourceFile;
        function visit(node: ts.Node): void {
          if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
              node.expression.expression.getText(source) === "console" && node.expression.name.text === "log") {
            consoleCalls.push(node.getText(source));
          }
          node.forEachChild(visit);
        }
        visit(source);
      }
      expect(consoleCalls).toEqual([]);
      expect((code.match(/^import .* from "rig";$/gm) ?? [])).toHaveLength(1);
      expect(code).not.toMatch(/^await\s+\w+\(/m);

      const start = performance.now();
      const result = await runMarkdownSample(runnableCode);
      const elapsed = performance.now() - start;
      expect(elapsed).toBeLessThan(5000);
      expect(result).toBeDefined();
    });
  }
});

const TYPECHECK_TIMEOUT_MS = 120_000;

describe("markdown samples typecheck", () => {
  it("typechecks extracted rig programs with npx tsc", async () => {
    const typecheckDir = await mkdtemp(resolve(__dirname, ".tmp-rig-sample-typecheck-"));
    try {
      for (const file of markdownTargets) {
        const markdown = readFileSync(resolve(markdownDir, file), "utf8");
        const code = withTypecheckModel(extractRigCode(markdown));
        const tsFile = resolve(typecheckDir, file.replace(/\.md$/, ".ts"));
        await writeFile(tsFile, `${code}\n`, "utf8");
      }
      const tsconfigPath = resolve(typecheckDir, "tsconfig.json");
      await writeFile(
        tsconfigPath,
        JSON.stringify(
          {
            extends: "../../tsconfig.json",
            include: ["./*.ts"],
          },
          null,
          2,
        ),
      );

      await execFileAsync(
        "npx",
        ["tsc", "--project", tsconfigPath, "--pretty", "false"],
        {
          cwd: resolve(__dirname, ".."),
        },
      );
    } finally {
      await rm(typecheckDir, { recursive: true, force: true });
    }
  }, TYPECHECK_TIMEOUT_MS);
});
