// Create Release as a measured chart that folds into its evidence: seven dispatches, six releases of almost identical cost, because the agent only computes one version number
window.CracktroDeck.slide({
  id: "release-train",
  css: `
    .rt .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rt-bar { fill: var(--ac); transform-box: fill-box; transform-origin: 50% 100%; transition: transform .7s cubic-bezier(.6,0,.3,1), opacity .5s; }
    .rt-bar.f { fill: #f85149; }
    .rt-ax { stroke: #30363d; stroke-width: 2; }
    .rt-tk { font: 500 17px var(--mono); fill: #6e7681; text-anchor: middle; }
    .rt-v { font: 700 22px var(--mono); fill: #e6edf3; text-anchor: middle; }
    .rt-n { font: 500 17px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rt-chart text, .rt-ax { transition: opacity .5s; }
    .rt-flow { opacity: 0; transition: opacity .5s .3s; pointer-events: none; }
    .rt[data-step="1"] .rt-chart text, .rt[data-step="1"] .rt-ax { opacity: 0; }
    .rt[data-step="1"] .rt-bar { transform: translate(var(--dx), -40px) scale(.12, .12); opacity: 0; }
    .rt[data-step="1"] .rt-flow { opacity: 1; pointer-events: auto; }
    .rt-sub { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rt-ver { font: 800 30px var(--mono); fill: var(--ac); text-anchor: middle; }
    @media (prefers-reduced-motion: reduce) { .rt-bar, .rt-flow, .rt-chart text, .rt-ax { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx, fmt }) => {
    const aw = window.CracktroDeck.aw;
    const w = DATA.wf.release;
    const runs = w.perRun;
    const ok = runs.filter(r => r[2]);
    const avg = Math.round(ok.reduce((a, r) => a + r[2], 0) / ok.length);
    const X0 = 200, X1 = 1480, Y0 = 380, HMAX = 250, MAXT = 10000;
    const bx = i => X0 + (i + 0.5) * ((X1 - X0) / runs.length);
    const AGX = 820;
    const bars = runs
      .map((r, i) => {
        const hgt = r[2] ? (r[2] / MAXT) * HMAX : 6;
        return `<rect class="rt-bar${r[2] ? "" : " f"}" style="--dx:${AGX - bx(i)}px" x="${bx(i) - 46}" y="${Y0 - hgt}" width="92" height="${hgt}" rx="6"/>` + `<text class="rt-v" x="${bx(i)}" y="${Y0 - hgt - 14}">${r[1] || "failed"}</text>` + `<text class="rt-n" x="${bx(i)}" y="${Y0 - hgt - 40}">${r[2] ? fmt(r[2]) : "0"}</text>` + `<text class="rt-tk" x="${bx(i)}" y="${Y0 + 30}">${r[0]}</text>`;
      })
      .join("");
    const chart = `<g class="rt-chart"><line class="rt-ax" x1="${X0 - 20}" y1="${Y0}" x2="${X1 + 20}" y2="${Y0}"/>${bars}<text class="rt-tk" x="${X0 - 40}" y="${Y0 - HMAX}" text-anchor="end">10k</text><text class="rt-tk" x="${X0 - 40}" y="${Y0}" text-anchor="end">0</text></g>`;
    const FY = 230;
    const flow =
      `<g class="rt-flow">` +
      aw.edges(
        [
          ["rt-e0", `M 216 ${FY} L 404 ${FY}`, "b", "workflow_dispatch", 310, FY - 24],
          ["rt-e1", `M 496 ${FY} L 704 ${FY}`, "b", "build passed", 600, FY - 24],
          ["rt-e2", `M 936 ${FY} L 1134 ${FY}`, "p", "version", 1060, FY - 24],
          ["rt-e3", `M 1226 ${FY} L 1404 ${FY}`, "b", "contents: write", 1315, FY - 24],
        ],
        { prefix: "rtA" }
      ) +
      aw.box({ id: "rt-who", x: 170, y: FY, icon: "person", evidence: { kind: "yaml", title: "Create Release: a maintainer presses the button", file: ".github/workflows/create-release.md", first: 8, lines: ["on:","  roles: [admin, maintain]","  workflow_dispatch:","    inputs:","      bump:","        description: \"Semver bump type\"","        required: true","        type: choice","        options: [patch, minor, major]","        default: patch"], mark: [9,10,16,17], note: "Only admins and maintainers can dispatch it, choosing patch, minor or major.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L8-L17" } }) +
      aw.box({ id: "rt-build", x: 450, y: FY, icon: "check", evidence: { kind: "yaml", title: "Create Release: the build runs before the agent", file: ".github/workflows/create-release.md", first: 40, lines: ["steps:","  - name: Install dependencies","    run: npm ci","  - name: Typecheck","    run: npm run typecheck","  - name: Test","    run: npm test","  - name: Validate skill manifest","    env:","      GH_TOKEN: ${{ github.token }}","    run: gh skills publish --dry-run"], mark: [42,44,46,50], note: "npm ci, typecheck, tests and a dry-run publish are plain steps. The agent starts only if they pass.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L40-L50" } }) +
      aw.agent({ id: "rt-agent", x: AGX, y: FY, w: 220, label: "release", engine: "copilot", evidence: { kind: "markdown", title: "Create Release: the agent's whole job", file: ".github/workflows/create-release.md", first: 78, lines: ["## Task","","This is a **${{ github.event.inputs.bump }}** release. The build has already passed. Your job is to determine the next version and create the release.","","### Step 1 — Determine the latest published version","","Run both commands and use whichever returns a higher version:","","```bash","git fetch --tags","git tag -l 'v[0-9]*.[0-9]*.[0-9]*' | sort -V | tail -n 1","```","","```bash","gh release list --json tagName --jq '[.[].tagName | select(test(\"^v[0-9]+\\\\.[0-9]+\\\\.[0-9]+$\"))] | sort | last // empty'","```","","Take the greater of the two values as `PREVIOUS_TAG`. If both are empty, use `v0.0.0`.","","### Step 2 — Compute the next version","","Note the previous tag determined above. Then compute the next semver version by applying a **${{ github.event.inputs.bump }}** bump:","- `patch`: increment the patch number (e.g. `v1.2.3` → `1.2.4`)"], mark: [80,88,92,99], note: "Read the latest tag, apply the bump, emit one version.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L78-L100" } }) +
      aw.box({ id: "rt-job", x: 1180, y: FY, icon: "lock", evidence: { kind: "yaml", title: "Create Release: a custom safe-output job publishes", file: ".github/workflows/create-release.md", first: 51, lines: ["safe-outputs:","  threat-detection: false","  jobs:","    create-release:","      description: \"Push a git tag and publish a GitHub release using gh skills publish\"","      runs-on: ubuntu-latest","      inputs:","        version:","          description: \"Computed version without the v prefix (e.g. 1.2.3)\"","          required: true","          type: string","      permissions:","        contents: write","      steps:","        - uses: actions/checkout@v7.0.1","          with:","            fetch-depth: 0","        - name: Create tag and publish release","          env:","            GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}","          run: |","            VERSION=$(jq -r 'first(.items[] | select(.type == \"create_release\")) | .version' \"$GH_AW_AGENT_OUTPUT\")","            git config user.name \"github-actions[bot]\"","            git config user.email \"github-actions[bot]@users.noreply.github.com\"","            gh skills publish --tag \"v${VERSION}\""], mark: [52,63,72,75], note: "Only this job holds contents: write. It reads the version from the agent output and runs gh skills publish.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L51-L75" } }) +
      aw.box({ id: "rt-tag", x: 1450, y: FY, icon: "tag", tooltip: { title: `${ok.length} releases`, text: ok.map(r => `${r[1]} on ${r[0]}`).join("\n") } }) +
      `<text class="rt-sub" x="${AGX}" y="${FY + 80}">1 turn · ~${fmt(avg)} tokens</text>` +
      `<text class="rt-ver" x="1450" y="${FY + 84}">${ok[ok.length - 1][1]}</text>` +
      `</g>`;
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 430", label: `Create Release ran ${runs.length} times. ${ok.length} runs each used about ${fmt(avg)} tokens in one turn and published ${ok[0][1]} to ${ok[ok.length - 1][1]}; one failed at agent startup. The flow: a maintainer dispatches, plain steps build and test, the agent computes the version, and a separate job with write access publishes.` }, `<defs>${aw.arrows("rtA")}</defs>` + chart + flow);
    const body = h("div", { class: "rt" }, fsvg);
    const st = steps(body, 1, i => i && sfx("merge"));
    const el = h(
      "section",
      { class: "slide ct g-ops" },
      head("Create Release", ["Six releases, ", em("six identical bills")], `About ${fmt(avg)} tokens and one turn each: the build is plain steps, the agent picks a version number, and another job publishes it.`),
      body,
      measured()
    );
    return {
      id: "release-train",
      group: "ops",
      notes: `What: Tokens per Create Release run, one bar per dispatch, labelled with the version it published. Then the bars fold into the flow that explains them.\nWhy: The bars are flat because the agent's job is tiny. Typecheck, tests and a dry-run publish run as ordinary steps first; the agent reads the latest tag, applies the bump and hands one string to a separate job that alone can write. It is the opposite design from the task generator.\nWhen: Last slide of the "Rig keeps itself running" band; → folds the chart into the flow. Measured: ${runs.length} runs, ${ok.length} releases ${ok[0][1]} to ${ok[ok.length - 1][1]} between November 24 and 29, ${fmt(w.tokens)} tokens in all, every run dispatched by pelikhan (gh aw logs, November 8 to December 7, 2026).`,
      el,
      ...st,
      still: () => (body.dataset.step = "1"),
      reading: {
        blocks: [
          { type: "text", text: `Create Release ran ${runs.length} times between November 24 and 29, 2026, each dispatched by a maintainer. ${ok.length} runs published ${ok[0][1]} to ${ok[ok.length - 1][1]}, each in one agent turn and about ${fmt(avg)} tokens; one failed at agent startup. The build runs as plain steps before the agent, and a separate safe-output job with contents: write publishes the release (gh aw logs).` },
          table("Create Release runs (gh aw logs)", ["Day", "Release", "Tokens"], runs.map(r => [r[0], r[1] || "failed: agent startup", r[2]])),
        ],
      },
    };
  },
});
