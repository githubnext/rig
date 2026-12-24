import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const markdown = readFileSync(new URL("../.github/workflows/daily-rig-task-generator.md", import.meta.url), "utf8");
const lock = readFileSync(new URL("../.github/workflows/daily-rig-task-generator.lock.yml", import.meta.url), "utf8");

describe("Daily Rig Task Generator workflow", () => {
  it("writes repository samples and their catalog without modifying the skill", () => {
    expect(markdown).toContain('allowed-files:\n      - "samples/*.md"');
    expect(markdown).toContain("`samples/README.md`");
    expect(markdown).toContain("`samples/retirements.json`");
    expect(lock).toContain('\\"allowed_files\\":[\\"samples/*.md\\"]');
    expect(markdown).not.toContain("skills/rig/samples");
    expect(lock).not.toContain("skills/rig/samples");
  });

  it("samples only numbered Markdown programs from the repository collection", () => {
    const sampler = readFileSync(new URL("../.github/workflows/daily-rig-sampler.md", import.meta.url), "utf8");
    expect(sampler).toContain('readdir("samples")');
    expect(sampler).toContain('.filter((name) => /^\\d+-.*\\.md$/.test(name))');
    expect(sampler).toContain('resolve("samples")');
    expect(sampler).not.toContain("skills/rig/samples");
  });

  it("installs dependencies on the runner before starting the firewalled agent", () => {
    expect(markdown).toContain("steps:\n  - name: Install dependencies\n    run: npm ci");
    const installation = lock.indexOf("name: Install dependencies");
    const execution = lock.indexOf("name: Execute GitHub Copilot CLI");
    expect(installation).toBeGreaterThan(-1);
    expect(execution).toBeGreaterThan(installation);
    expect(lock.slice(installation, execution)).toContain("run: npm ci");
  });

  it("uses preinstalled dependencies without weakening the agent firewall or TLS", () => {
    const prompt = markdown.slice(markdown.indexOf("\n---\n") + "\n---\n".length);
    expect(prompt).toContain("Do not reinstall them\ninside the agent firewall");
    expect(prompt).not.toContain("npm ci");
    expect(prompt).toContain("npm run sample:check");
    expect(markdown).toContain("allowed: [defaults, github, node]");
    expect(markdown).toContain("strict: true");
    expect(markdown).not.toMatch(/strict-ssl|NODE_TLS_REJECT_UNAUTHORIZED/);
  });
});
