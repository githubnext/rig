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

An `AgentFactory` receives the resolved `model`, `systemMessage`, and tools.
Register it with `configureAgent(factory)`. Rig creates one adapter per
invocation and preserves it across repair turns.

## Included engines

```ts
import { configureAgent, copilotEngine } from "rig";
import { anthropicEngine } from "rig/engines/anthropic";
import { codexEngine } from "rig/engines/codex";
import { deepseekEngine } from "rig/engines/deepseek";
import { geminiEngine } from "rig/engines/gemini";
import { piEngine } from "rig/engines/pi";

configureAgent(copilotEngine());
// Alternatives:
configureAgent(piEngine({ provider: "anthropic" }));
configureAgent(anthropicEngine());
configureAgent(codexEngine());
configureAgent(deepseekEngine());
configureAgent(geminiEngine());
```

Without `configureAgent(...)`, selection follows this precedence:

| Setting | Engine |
|---|---|
| `COPILOT_SDK_URI` | Copilot |
| `RIG_ENGINE` set to `copilot`, `anthropic`, `codex`, `deepseek`, or `gemini` | Explicit engine |
| `ANTHROPIC_API_KEY` | Anthropic |
| `OPENAI_API_KEY` | Codex |
| `GEMINI_API_KEY` or `GOOGLE_API_KEY` | Gemini |
| `DEEPSEEK_API_KEY` | DeepSeek Harness |
| None | Copilot at `localhost:7777` |

Choose a model ID supported by the provider; `"small"` is not portable.
Auto-selection chooses an engine, not a replacement model.

### Choosing an integration

| Engine | Best fit | Tool execution | Output enforcement |
|---|---|---|---|
| Copilot | Coding agents and GitHub Agentic Workflows | Runtime tools, Rig handlers, delegated Rig agents | SDK `responseSchema`, then Rig validation |
| Anthropic | Direct Claude API with application-owned tools | SDK beta tool runner executes Rig handlers; no built-in shell/filesystem tools | Native `output_config.format` for compatible object schemas, then Rig validation |
| Codex | OpenAI coding-agent CLI inside a repository | Runtime tools; no in-process Rig handlers | SDK `outputSchema`, then Rig validation |
| DeepSeek | DeepSeek Harness SDK with a configurable plugin profile | Profile-provided runtime tools; no in-process Rig handlers | Prompt schema and Rig validation/repair |
| Gemini | Installed Gemini CLI in headless JSON mode | Runtime tools; no in-process Rig handlers | Prompt schema and Rig validation/repair |
| Pi | Multi-provider, application-owned agent loops | Pi agent core executes Rig handlers; no built-in shell/filesystem tools | Prompt schema and Rig validation/repair |

Rig `agents` are Rig tools, so Codex, DeepSeek, and Gemini also reject delegated Rig agents.
Use TypeScript workflows to coordinate separate calls on those engines.
Anthropic and Pi need supplied handlers for shell/file operations: `p.*` intents
alone do not provide executable tools.

### Structured-output support

Reviewed against the current official SDK/CLI documentation on 2026-11-29.
Native support is an adapter capability, not just a model capability:

| Engine | Native request | Limits and fallback |
|---|---|---|
| Copilot | Per-send `responseSchema` (preview) | Requires a runtime supporting response formats and originating-message correlation. Strict provider schema restrictions still apply. |
| Anthropic | `output_config.format` with the stable `jsonSchemaOutputFormat` helper | Compatible object roots only; primitive enums can omit `type`. Unsupported shapes stay prompt-driven. The tool runner remains beta. |
| Codex | Per-turn `outputSchema` | The SDK supplies the schema to its CLI runtime; strict provider schema restrictions still apply. |
| DeepSeek Harness | None in the SDK run options | Prompt schema plus Rig validation/repair; direct DeepSeek API JSON modes are not Harness SDK options. |
| Gemini CLI | None in documented headless flags | `--output-format json` selects a response envelope, not a model output schema. Gemini API schema support is not exposed by this CLI adapter. |
| Pi | None in the agent's `streamSimple` interface | Prompt schema plus Rig validation/repair; typed tool arguments and structured-output extensions are not native final-response schemas. |

Rig always validates the original output schema, even with native enforcement,
and `repair()` can recover parsing or validation failures. Native request errors
propagate; adapters do not retry by silently disabling enforcement. Schemas are
supplied for each ask, including repair turns, not stored as session defaults.
Do not invent schema flags or replace agentic runtimes with direct text-generation
APIs to obtain structured output: that would lose their tool loops.

## Adapter configuration

- `copilotEngine(options)` accepts SDK client options (`runtime`, etc.) plus `server` and `workingDirectory`. It attaches over TCP by default; `--server` spawns a stdio runtime. String system messages append; SDK `append`, `replace`, and `customize` configs also work.
- `piEngine({ provider, models? })` uses `@earendil-works/pi-agent-core` and requires a provider for model lookup.
- `anthropicEngine(options)` uses `@anthropic-ai/sdk`, reads `ANTHROPIC_API_KEY`, and accepts `maxTokens` and `maxIterations`. System messages may be strings or Anthropic text-block arrays. Compatible object outputs use `output_config.format` through the stable SDK JSON Schema helper; other shapes remain prompt-driven.
- `codexEngine(options)` uses `@openai/codex-sdk`, accepts thread options under `thread`, preserves its thread across repair turns, maps Rig system messages to developer instructions, and forwards structured output schemas. Like Copilot, it closes fixed-property objects with `additionalProperties: false`, including nested objects, without changing record schemas. It rejects Rig tools because its SDK does not expose custom tool registration.
- `deepseekEngine(options)` uses `@deepseek-ai/dsh-sdk-client` and retains one `DeepSeekHarness` subprocess and session per invocation. It accepts SDK options except `model`, which comes from the Rig agent: `provider`, `profile`, `patches`, `dshHome`, `dshBin`, workspace `cwd`, subprocess `processCwd`, `env`, token limits, reasoning effort, and lifecycle timeouts. `env`, when supplied, replaces the entire child environment rather than merging it. The launcher sets both cwd fields. The SDK resolves its same-version `@deepseek-ai/dsh` dependency unless `dshBin` names a compatible CLI JavaScript module; it is not a shell command.
- `geminiEngine(options)` accepts `command`, `cwd`, CLI `args`, environment variables, and `approvalMode`. It resumes the exact saved session, never `"latest"`, and rejects Rig tools because the CLI does not expose registration.

Prefer official stateful SDK/agent loops over spawning a CLI per turn when
available. Codex's SDK wraps its CLI; retain its `Thread`. Gemini's stable
headless CLI is preferable to experimental ACP or internal imports; it runs
one process per turn and closes unused stdin.

### Provider-specific behavior

Copilot closes fixed-property output objects with `additionalProperties: false`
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
model; provider errors propagate without retrying with weakened enforcement.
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
npm install --save-dev @deepseek-ai/dsh-sdk-client@0.2.0-rc.2
```

The repository already includes this dependency; standalone skill installations
do not. Structured output stays prompt-driven. The adapter checks the final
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
Conversations persist only within an invocation, including repair turns.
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

Structured-output review: 2026-11-29. Keep stable versions instead of blindly following npm
`latest`, which can select alpha or nightly releases.
Repository dependencies reviewed here are Copilot SDK 2.0.0, Anthropic SDK
1.8.0, Codex SDK 0.169.0, and Pi agent-core/AI 1.5.2. Gemini CLI is an external
prerequisite; its headless adapter has no SDK dependency.
DeepSeek Harness is a developer preview: the SDK and its runtime are pinned to
0.2.0-rc.2 rather than the older SDK `latest` tag or unreleased alpha sources.
Anthropic calls the API directly, not Claude Code. No dependency upgrades are
needed for these structured-output integrations.

- [Copilot structured output](https://github.com/microsoft/copilot-sdk/blob/main/nodejs/README.md#structured-output-preview) and [message options](https://github.com/microsoft/copilot-sdk/blob/main/nodejs/src/types.ts) — per-send response schemas, runtime requirements, and provider restrictions.
- [Anthropic structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [stable JSON Schema helper](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/src/helpers/json-schema.ts), and [tool runner](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/src/lib/tools/BetaToolRunner.ts) — native format and schema transformation; the tool loop remains beta.
- [Codex structured output](https://github.com/openai/codex/blob/main/sdk/typescript/README.md#structured-output) — per-turn schema and JSON final response.
- [DeepSeek Harness TypeScript SDK](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.0-rc.2/packages/sdk/client/README.md), [SDK protocol](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.0-rc.2/packages/sdk/protocol/README.md), and [safety notice](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.0-rc.2/SAFETY.md) — stateful sessions, launch options, cancellation limits, runtime safety.
- [Gemini headless mode](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/headless.md), [CLI flags](https://github.com/google-gemini/gemini-cli/blob/main/packages/cli/src/config/config.ts), and [system prompts](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/system-prompt.md) — response envelopes, session resume, prompt overrides.
- [Pi agent core](https://github.com/earendil-works/pi/blob/main/packages/agent/README.md) and [AI request types](https://github.com/earendil-works/pi/blob/main/packages/ai/src/types.ts) — models, prompting, cancellation, and the schema-free simple stream interface.
