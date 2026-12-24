import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  test: {
    server: {
      deps: {
        // Keep ESM imports and require() on Node's shared CommonJS cache.
        external: [/\/packages\/source-map-compat\//],
      },
    },
  },
  resolve: {
    alias: [
      { find: /^rig$/, replacement: resolve(import.meta.dirname, "skills/rig/rig.ts") },
      { find: /^rig\/globals$/, replacement: resolve(import.meta.dirname, "skills/rig/globals.ts") },
      { find: /^rig\/launch-tool$/, replacement: resolve(import.meta.dirname, "skills/rig/launch-tool.ts") },
      { find: /^rig\/engines\/anthropic$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/anthropic.ts") },
      { find: /^rig\/engines\/antigravity$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/antigravity.ts") },
      { find: /^rig\/engines\/codex$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/codex.ts") },
      { find: /^rig\/engines\/deepseek$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/deepseek.ts") },
      { find: /^rig\/engines\/gemini$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/gemini.ts") },
      { find: /^rig\/engines\/pi$/, replacement: resolve(import.meta.dirname, "skills/rig/engines/pi.ts") },
      { find: /^rig\/(.*)$/, replacement: resolve(import.meta.dirname, "src/$1") },
    ],
  },
});
