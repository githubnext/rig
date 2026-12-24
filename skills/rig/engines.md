# Engines

Read when selecting or configuring an SDK adapter, tools, structured output,
model IDs, or lifecycle behavior. For launch commands, read
[Running programs](./runtime.md); for sidecar credentials and workflow setup,
read [Agentic Workflows](./agentic-workflows.md).

## Agent interface

Adapters implement the SDK-neutral interface:

```ts
interface Agent {
  ask(prompt: string, options?: {
    signal?: AbortSignal;
    outputSchema?: Record<string, unknown>;
  }): Promise<string>;
  close(): Promise<void>;
}
```

Register an `AgentFactory` with `configureAgent(factory)`. It receives the resolved
`model`, `systemMessage`, and tools; Rig retains its adapter across repair turns.

## Included engines

```ts
import { configureAgent, copilotEngine } from "rig";
import { anthropicEngine } from "rig/engines/anthropic";
import { antigravityEngine } from "rig/engines/antigravity";
import { codexEngine } from "rig/engines/codex";
import { deepseekEngine } from "rig/engines/deepseek";
import { geminiEngine } from "rig/engines/gemini";
import { piEngine } from "rig/engines/pi";

// Choose one factory:
configureAgent(antigravityEngine());
// Or: configureAgent(piEngine({ provider: "anthropic" }));
```

Without `configureAgent(...)`, selection follows this precedence:

| Setting | Engine |
|---|---|
| `COPILOT_SDK_URI` | Copilot |
| `RIG_ENGINE` set to `copilot`, `anthropic`, `antigravity` (or `agy`), `codex`, `deepseek`, or `gemini` | Explicit engine |
| `ANTHROPIC_API_KEY` | Anthropic |
| `OPENAI_API_KEY` | Codex |
| `GEMINI_API_KEY` or `GOOGLE_API_KEY` | Gemini |
| `DEEPSEEK_API_KEY` | DeepSeek Harness |
| None | Copilot at `localhost:7777` |

Auto-selection chooses an engine, not a model. Use a provider-supported model ID;
`"small"` is not portable.

### Choosing an integration

| Engine | Best fit | Tool execution |
|---|---|---|
| Copilot | Coding agents and GitHub Agentic Workflows | Runtime tools, Rig handlers, delegated Rig agents |
| Anthropic | Direct Claude API | SDK beta tool runner executes Rig handlers |
| Antigravity | Headless `agy` CLI | Runtime tools; no Rig handlers |
| Codex | OpenAI coding-agent CLI | Runtime tools; no Rig handlers |
| DeepSeek | Harness SDK with configurable profiles | Profile-provided runtime tools; no Rig handlers |
| Gemini | Headless Gemini CLI | Runtime tools; no Rig handlers |
| Pi | Multi-provider agent loops | Pi agent core executes Rig handlers |

Rig `agents` are Rig tools, so Antigravity, Codex, DeepSeek, and Gemini also reject delegated Rig agents.
Use TypeScript workflows to coordinate separate calls on those engines.
Anthropic and Pi need supplied handlers for shell/file operations: `p.*` intents
alone do not provide executable tools.

### Structured-output support

Native support depends on the adapter, not just the model:

| Engine | Native request | Limits and fallback |
|---|---|---|
| Copilot | Per-send `responseSchema` (preview) | Requires runtime response-format and originating-message correlation support; provider restrictions apply. |
| Anthropic | `output_config.format` via stable `jsonSchemaOutputFormat` | Compatible object roots only; see schema limits below. |
| Antigravity | Per-turn `--json-schema` | Rig validates the serialized `response` from the JSON envelope. |
| Codex | Per-turn `outputSchema` | SDK forwards the schema to its CLI; provider restrictions apply. |
| DeepSeek Harness | None in SDK run options | Direct DeepSeek API JSON modes are not Harness SDK options. |
| Gemini CLI | None in headless flags | `--output-format json` is a response envelope, not schema enforcement; Gemini API schema support is not exposed. |
| Pi | None in `streamSimple` | Typed tool arguments and output extensions are not native final-response schemas. |

Rig supplies the schema on every turn, including `repair()` retries for parse
or validation failures. Rig always validates the original schema. Engines without
native support use prompt schemas; native request errors propagate.

## Adapter configuration

- `copilotEngine(options)` accepts SDK client options (`runtime`, etc.) plus `server` and `workingDirectory`. It attaches over TCP by default; `--server` spawns a stdio runtime. String system messages append; SDK `append`, `replace`, and `customize` configs also work.
- Read [Image generation](./image-generation.md) for `generateImages()` and engine support.
- `piEngine({ provider, models? })` uses `@earendil-works/pi-agent-core` and requires a provider for model lookup.
- `anthropicEngine(options)` uses `@anthropic-ai/sdk` and accepts `maxTokens` and `maxIterations`. System messages may be strings or Anthropic text-block arrays.
- `antigravityEngine(options)` accepts `command` (default `agy`), `cwd`, extra CLI `args`, and `env` overrides merged into the process environment.
- `codexEngine(options)` uses `@openai/codex-sdk`, accepts thread options under `thread`, preserves its thread across repair turns, and maps Rig system messages to developer instructions.
- `deepseekEngine(options)` uses `@deepseek-ai/dsh-sdk-client` and retains one `DeepSeekHarness` subprocess and session per invocation. It accepts SDK options except `model`, which comes from the Rig agent: `provider`, `profile`, `patches`, `dshHome`, `dshBin`, workspace `cwd`, subprocess `processCwd`, `env`, token limits, reasoning effort, and lifecycle timeouts. `env`, when supplied, replaces the entire child environment rather than merging it. The launcher sets both cwd fields. The SDK resolves its same-version `@deepseek-ai/dsh` dependency unless `dshBin` names a compatible CLI JavaScript module; it is not a shell command.
- `geminiEngine(options)` accepts `command`, `cwd`, CLI `args`, environment variables, and `approvalMode`. It resumes the exact saved session, never `"latest"`.

### Provider-specific behavior

Sign in with [Antigravity CLI](https://antigravity.google/docs/cli/headless/)
(`agy`) before using `RIG_ENGINE=agy`. `small` uses the CLI default; other IDs
pass through `--model` (see `agy models`). Rig prepends `systemMessage` to the
first prompt and resumes by conversation ID. CLI permissions apply.

Copilot and Codex close fixed-property output objects with `additionalProperties: false`
before forwarding them to native structured output, including nested objects.
The original schema is not mutated. Explicit record schemas remain unchanged;
support for those schemas depends on the provider. Strict OpenAI structured
output requires an object root and every property listed in `required`; optional
fields are not automatically rewritten as nullable required fields because that
would change Rig's schema semantics. Provider rejection is surfaced to the caller.

Anthropic's native `output_config.format` is generally available and needs no
structured-output beta header; only the SDK tool runner remains beta.
Its native output helper closes object schemas and transforms unsupported
constraints into descriptions. Rig still validates the original schema.
Primitive enums (including mixed string, numeric, boolean, and null values) do
not require a declared type. Empty enums and object-valued enums are not promoted.
Records, unconstrained fields, and non-object roots remain
prompt-driven rather than silently narrowed. Native output requires a supporting
model.
Rig sends the full transcript without creating server-side message threads.
`npm test` exercises the direct SDK with a stub HTTP transport and no credentials.

Gemini prepends Rig `systemMessage` to the first user prompt, not the provider
system instruction. `env: { GEMINI_SYSTEM_MD: "/absolute/path/to/system.md" }`
**replaces** Gemini's built-in instructions. Prefer project `GEMINI.md` when
built-in tools and safety instructions should remain intact.

DeepSeek likewise prepends a string `systemMessage` to the first user prompt.
Use profile patches for provider-level instructions and runtime tools; Rig does
not modify the plugin tree. The SDK defaults to the `sdk` profile and
`deepseek-official` provider, which reads `DEEPSEEK_API_KEY`. Use a supported
model ID such as `deepseek-v4-flash`; Rig does not translate `small`.
Install the optional adapter dependency before use:

```bash
npm install --save-dev @deepseek-ai/dsh-sdk-client@0.3.0-rc.4
```

The repository includes this dependency; standalone skill installations do not.
The adapter checks the final
`turn/end` event and rejects model errors, blocked/aborted turns, and token-limit
termination rather than accepting partial assistant text. Transport failures
and cancellation close the runtime; subsequent asks on that adapter fail.

Copilot's Agentic Workflows provider settings come from
`GH_AW_COPILOT_SDK_MULTI_PROVIDER_JSON`: `model`, `providers` (each with `name`
and `baseUrl`), and `models` (each with `id` and `provider`).
Its resolved model can override the agent model. Invalid JSON or missing
required fields fail explicitly, not by falling back to another model.

## Lifecycle and permissions

Optional engines reject overlapping turns and pre-aborted requests. `close()`
aborts outstanding work, waits for settlement, and prevents later requests.
Conversations persist only within an invocation.
DeepSeek has no wire-level turn cancellation: aborting a turn reaps its entire
SDK-owned subprocess, and `close()` does the same even if initialization fails.
Copilot disconnects its session and stops its client even if session creation
fails; the external HTTP endpoint remains externally owned.

Copilot uses `approveAll`: use only in a trusted, appropriately sandboxed runtime
where managed settings permit it. Codex thread options and Gemini `approvalMode`
retain provider defaults unless configured. Anthropic and Pi handlers run in
the host process; the application must constrain their operations.
DeepSeek permissions and executable tools come from the selected Harness profile
and patches. Review its safety notice before enabling shell/filesystem plugins;
Rig does not add an approval bypass.

## Versions and official references

Keep stable versions instead of blindly following npm
`latest`, which can select alpha or nightly releases.
Copilot SDK 2.0.15 specifies Copilot CLI 1.0.128. The repository also pins
Anthropic SDK 1.22.0, Codex SDK and CLI 0.178.0, and Pi agent-core/AI 1.10.0.
Gemini CLI is an external prerequisite; its headless adapter has no SDK dependency.
DeepSeek Harness has no stable release yet, so the SDK and its runtime are
pinned together at 0.3.0-rc.4.

- Copilot: [structured output](https://github.com/microsoft/copilot-sdk/blob/main/nodejs/README.md#structured-output-preview), [message options](https://github.com/microsoft/copilot-sdk/blob/main/nodejs/src/types.ts).
- Anthropic: [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [stable schema helper](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/src/helpers/json-schema.ts), [tool runner](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/src/lib/tools/BetaToolRunner.ts).
- Codex: [structured output](https://github.com/openai/codex/blob/main/sdk/typescript/README.md#structured-output).
- DeepSeek: [Harness SDK](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/sdk/client/README.md), [protocol](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/sdk/protocol/README.md), [safety](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/SAFETY.md).
- Gemini: [headless mode](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/headless.md), [CLI flags](https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/config/config.ts), [system prompts](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/system-prompt.md).
- Pi: [agent core](https://github.com/earendil-works/pi/blob/main/packages/agent/README.md), [AI request types](https://github.com/earendil-works/pi/blob/main/packages/ai/src/types.ts).
