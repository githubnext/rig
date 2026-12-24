# Image generation

Call `generateImages(prompt, { model?, signal? })` from `rig`. It uses the
configured engine (or Rig's usual engine selection), without running a normal
`agent()` invocation. It returns a nonempty array of `GeneratedImage`:

- `{ type: "image", mimeType, base64 }`: decode with `Buffer.from(base64, "base64")`.
- `{ type: "file", path }`: a file saved by the provider; for a remote runtime
  the path belongs to that runtime, not necessarily your local machine.

```ts
import { generateImages } from "rig";

const images = await generateImages("An app icon of a paper airplane on blue");
```

| Engine | Implementation | Requirements and model selection |
| --- | --- | --- |
| Antigravity | [Headless `agy`](https://antigravity.google/docs/cli/headless/) returns file paths confirmed by completed `generate_image` tool calls. | Sign in with `agy` and allow the built-in tool. `model` selects the chat model (`small` uses the CLI default); Antigravity selects the image model. |
| Copilot | [Native image tool][copilot] in a dedicated session with only that tool enabled. Returns inline bytes when available, otherwise a tool-reported saved path. | Eligible Copilot account, compatible runtime, and policy approval. `model` selects the session's chat model (default `small`); the runtime selects the image model. No BYOK for image generation. |
| Codex | [OpenAI Image API][openai], no Codex CLI invocation. The [native Codex tool][codex] exists, but the pinned TypeScript SDK exposes a tool-call item without the image payload. | OpenAI `apiKey` or `OPENAI_API_KEY`; a Codex subscription login alone isn't sufficient. `model` defaults to `gpt-image-2.5-flare`. |
| Gemini | [Gemini Interactions API][gemini], no CLI invocation or [Nano Banana extension][extension] required. | `GOOGLE_API_KEY` or `GEMINI_API_KEY`; CLI login alone isn't sufficient. `model` defaults to `gemini-nano-banana-3`. |
| Pi | Pi's `Models.generateImages`, using the configured provider's image-model catalog and authentication. | Pass `model` or configure `piEngine({ provider, imageModel })`; the provider must support image generation. |
| Anthropic | Unsupported by the direct SDK. [Claude's built-in visuals][claude] are HTML or SVG, not native raster generation. | Configure an image-capable engine or supply an image provider to a custom engine. |
| DeepSeek | Unsupported by the [DeepSeek Harness SDK][deepseek]. Vision input and externally installed tools do not expose a native image-generation result. | Configure an image-capable engine or supply an image provider to a custom engine. |

Failures, cancellation, and empty results reject. Rig does not retry or switch
to another provider or chat automatically. Custom factories can implement the
optional `AgentFactory.generateImages` method using the exported `ImageGenerator`
type.

## Copilot images inside ordinary chat

For image generation during an ordinary `agent()` invocation, opt in with
`configureAgent(copilotEngine({ imageGeneration: { enabled: true } }))` and ask
the agent to report the saved path. Ordinary agent calls still return their
regular text or structured output, not image bytes. The standalone
`generateImages()` call enables the tool for its dedicated session unless the
engine was configured with `enabled: false`.

Copilot saves images in its session-state `images` directory when available.
Use `imageGeneration.saveToDisk: false` to suppress these saves or
`imageGeneration.watermark: true` to request a visible "Made with AI" label.
Copilot bills image generation separately.

[copilot]: https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/image-generation
[openai]: https://developers.openai.com/api/docs/guides/image-generation
[codex]: https://github.com/openai/skills/tree/main/skills/.system/imagegen
[gemini]: https://ai.google.dev/gemini-api/docs/image-generation
[extension]: https://github.com/gemini-cli-extensions/nanobanana
[claude]: https://support.claude.com/en/articles/9002504-can-claude-produce-images
[deepseek]: https://deepseekagent.io/guides/deepseek-harness
