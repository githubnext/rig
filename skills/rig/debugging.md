# Debug logging

Read when diagnosing launch, agent, workflow, or engine failures.

Set `RIG_DEBUG` to comma- or whitespace-separated categories. Each includes
its descendants; `*` matches all, and a leading `-` excludes a category.

```bash
RIG_DEBUG="engine,agent:turn,-engine:copilot:event" node skills/rig/rig.ts src/program.ts
```

Records are `rig.*` JSONL events on stderr, never the final stdout result.
Each record includes `created_at` from `Date.now()`: wall-clock milliseconds
since the Unix epoch.
Each record ends with a numeric `timestamp` from `performance.now()`: monotonic
milliseconds since the process time origin, with sub-millisecond precision.
Do not log credentials. For SDK credential handoff requirements, read
[Agentic Workflows](./agentic-workflows.md).

| Category | Emitted when |
|---|---|
| `launcher:start` | CLI starts, with script name and argv |
| `launcher:program` | Root resolves in file, stdin, or import mode |
| `launcher:typecheck` | Typechecking starts, passes, or fails |
| `launcher:result` | Root result is rendered to stdout |
| `agent:invoke` / `agent:turn` / `agent:response` | Agent call, turn prompt, raw response |
| `agent:parse` | Parse/validation outcome: `parse`, `validation`, `ok` |
| `agent:tools` | Tools registered on an agent |
| `agent:complete` / `agent:retry` / `agent:error` / `agent:failure` / `agent:close` | Agent lifecycle outcomes |
| `inference` | Every model inference call an engine reports, with agent attribution and token usage |
| `workflow:event` | Every workflow event: `run_start`, `phase_start`, `agent_start`, `log`, etc. |
| `engine:select` | Default engine selection |
| `engine:copilot:*` | Session create, event, ask, response, close |
| `engine:anthropic:*` / `engine:pi:*` | Engine create, ask, response, tool call, close |
| `engine:antigravity:*` / `engine:codex:*` / `engine:deepseek:*` / `engine:gemini:*` | Engine create, ask, response, close |

## Inference calls

`RIG_DEBUG=inference` writes one `rig.inference` record per model call:

```json
{"type":"rig.inference","data":{"workflow":"main","call":3,"phase":"review","agent":"reviewer","model":"small","turn":1,"engine":"copilot","id":"chatcmpl-1","inputTokens":1200,"outputTokens":80,"cacheReadTokens":900,"durationMs":1400,"stopReason":"stop"},"created_at":1798229598650,"timestamp":176.6}
```

Attribution fields come from the enclosing scope: `workflow`, workflow `call`
id, `phase`, `label`, `agent`, agent `model`, and agent `turn`. Call fields are
`engine`, `model`, `provider`, `id`, `inputTokens`, `outputTokens`,
`cacheReadTokens`, `cacheWriteTokens`, `reasoningTokens`, `totalTokens`,
`cost`, `durationMs`, `stopReason`, `requests`, and engine-specific `details`;
absent values are omitted. `inputTokens` includes cache reads and writes;
`outputTokens` includes reasoning tokens. `cost` uses the engine's unit.

| Engine | Granularity |
|---|---|
| Copilot | Each `assistant.usage` API call, including tool-loop follow-ups |
| Anthropic | Each tool-runner message |
| Pi | Each assistant message |
| DeepSeek | Each `assistant/message` step |
| Codex | One aggregate per turn (`details.scope: "turn"`) |
| Gemini | One aggregate per model per CLI call; `requests` counts API calls |
| Antigravity | One aggregate per CLI call |

`agent:complete` and `agent:failure` records, and `agent_done`, `agent_failed`,
`run_done`, and `run_failed` workflow events, include a `usage` total (`calls`,
`requests`, token sums, and `cost`/`durationMs` when reported) once any
inference was traced. Custom engines report calls with `traceInference(call)`;
use `inferenceTracer()` to capture attribution before callbacks that run
outside the `ask` call's async context.
