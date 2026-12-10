// Create Release as a measured bar chart with a zoom lens: seven dispatches, six releases whose token bills look identical from zero and sit 270 tokens apart up close, because the agent only computes one version number
window.CracktroDeck.slide({
  id: "release-train",
  css: `
    .rt .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rt-flow { transition: opacity .5s; }
    .rt-bar { fill: #6e7681; transform-box: fill-box; transform-origin: 50% 100%; transform: scaleY(0); transition: transform .7s cubic-bezier(.3,1.2,.4,1); transition-delay: calc(var(--i) * 70ms); }
    .rt-bar.f { fill: none; stroke: #9198a1; stroke-width: 2; stroke-dasharray: 6 5; }
    .rt-ax { stroke: #6e7681; stroke-width: 2; }
    .rt-grid { stroke: #30363d; stroke-width: 1.5; stroke-dasharray: 4 6; }
    .rt-tk { font: 500 17px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rt-tk.e { text-anchor: end; }
    .rt-cap { font: 600 19px var(--mono); fill: #c9d1d9; }
    .rt-v { font: 700 19px var(--mono); fill: #e6edf3; text-anchor: middle; }
    .rt-ver { font: 600 17px var(--mono); fill: #c9d1d9; text-anchor: middle; }
    .rt-day { font: 500 15px var(--mono); fill: #6e7681; text-anchor: middle; }
    .rt-band { fill: none; stroke: var(--ac); stroke-width: 2.5; stroke-dasharray: 7 5; }
    .rt-con { stroke: var(--ac); stroke-width: 1.5; stroke-dasharray: 4 6; opacity: .7; }
    .rt-lens { fill: rgba(22, 27, 34, .55); stroke: var(--ac); stroke-width: 2; }
    .rt-lt { font: 800 30px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: var(--ac); }
    .rt-ls { font: 500 16px var(--mono); fill: #9198a1; }
    .rt-rl { stroke: var(--ac); stroke-width: 1.5; stroke-dasharray: 5 5; opacity: .8; }
    .rt-dot { fill: var(--ac); }
    .rt-dv { font: 700 17px var(--mono); fill: #e6edf3; text-anchor: middle; }
    .rt-sub { font: 600 19px var(--mono); fill: var(--ac); text-anchor: middle; }
    .rt-out { font: 800 24px var(--mono); fill: var(--ac); text-anchor: middle; }
    .ct .rt [data-at]:not(.on) { opacity: 0; }
    .rt[data-step="1"] .rt-bar, .rt[data-step="2"] .rt-bar, .rt[data-step="3"] .rt-bar { transform: none; }
    .rt[data-step="1"] .rt-flow, .rt[data-step="2"] .rt-flow { opacity: .45; }
    @media (prefers-reduced-motion: reduce) { .rt-bar, .rt-flow { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx, fmt, at }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.release;
    const runs = w.perRun;
    const ok = runs.filter(r => r[2]);
    const lo = Math.min(...ok.map(r => r[2])), hi = Math.max(...ok.map(r => r[2]));
    const spread = hi - lo, pctSpread = Math.round((100 * spread) / lo);
    const first = ok[0][1], last = ok[ok.length - 1][1];
    const X0 = 140, X1 = 980, Y0 = 520, HMAX = 300, MAXT = 10000;
    const slot = (X1 - X0) / runs.length;
    const bx = i => X0 + (i + 0.5) * slot;
    const by = v => Y0 - (v / MAXT) * HMAX;
    const ZLO = 8650, ZHI = 9000, LY0 = 520, LY1 = 240, LX0 = 1140, LX1 = 1610, LAX = 1210;
    const ly = v => LY0 - ((v - ZLO) / (ZHI - ZLO)) * (LY0 - LY1);
    const lx = i => 1262 + i * 62;
    const bars = runs.map((r, i) => {
      const y = r[2] ? by(r[2]) : Y0 - 8;
      return [
        s("rect", { class: `rt-bar${r[2] ? "" : " f"}`, style: `--i:${i}`, x: bx(i) - 34, y, width: 68, height: Y0 - y, rx: 4 }),
        at(1, s("text", { class: "rt-v", x: bx(i), y: r[2] ? by(ZHI) - 14 : Y0 - 20 }, r[2] ? fmt(r[2]) : "0")),
        at(1, s("text", { class: "rt-ver", x: bx(i), y: Y0 + 28 }, r[1] || "failed")),
        s("text", { class: "rt-day", x: bx(i), y: Y0 + 50 }, r[0]),
      ];
    });
    const chart = s(
      "g",
      { class: "rt-chart" },
      s("text", { class: "rt-cap", x: X0 - 110, y: 196 }, `Tokens per run · ${runs.length} dispatches`),
      s("line", { class: "rt-grid", x1: X0 - 10, y1: by(MAXT), x2: X1 + 10, y2: by(MAXT) }),
      s("text", { class: "rt-tk e", x: X0 - 22, y: by(MAXT) + 6 }, "10k"),
      s("text", { class: "rt-tk e", x: X0 - 22, y: Y0 + 6 }, "0"),
      s("line", { class: "rt-ax", x1: X0 - 10, y1: Y0, x2: X1 + 10, y2: Y0 }),
      bars
    );
    const lens = at(
      2,
      s(
        "g",
        { class: "rt-zoom" },
        s("rect", { class: "rt-band", x: X0 - 8, y: by(ZHI), width: X1 - X0 + 16, height: by(ZLO) - by(ZHI) }),
        s("line", { class: "rt-con", x1: X1 + 8, y1: by(ZHI), x2: LX0, y2: 160 }),
        s("line", { class: "rt-con", x1: X1 + 8, y1: by(ZLO), x2: LX0, y2: 545 }),
        s("rect", { class: "rt-lens", x: LX0, y: 160, width: LX1 - LX0, height: 385, rx: 12 }),
        s("text", { class: "rt-lt", x: LX0 + 22, y: 202 }, `${fmt(spread)} tokens apart`),
        s("text", { class: "rt-ls", x: LX0 + 22, y: 228 }, `zoomed axis: ${fmt(ZLO)} to ${fmt(ZHI)} tokens`),
        s("line", { class: "rt-rl", x1: LAX, y1: ly(hi), x2: LX1 - 14, y2: ly(hi) }),
        s("line", { class: "rt-rl", x1: LAX, y1: ly(lo), x2: LX1 - 14, y2: ly(lo) }),
        s("text", { class: "rt-tk e", x: LAX - 8, y: ly(hi) + 6 }, fmt(hi)),
        s("text", { class: "rt-tk e", x: LAX - 8, y: ly(lo) + 6 }, fmt(lo)),
        s("line", { class: "rt-ax", x1: LAX, y1: LY1 + 4, x2: LAX, y2: LY0 + 2 }),
        ok.map((r, i) => [s("circle", { class: "rt-dot", cx: lx(i), cy: ly(r[2]), r: 9 }), s("text", { class: "rt-dv", x: lx(i), y: ly(r[2]) - 18 }, fmt(r[2]))]),
        s("text", { class: "rt-ls", x: LX0 + 22, y: 537 }, `${ok.length} releases in order · ${pctSpread}% of the lowest bill`)
      )
    );
    const FY = 64;
    const flow = s(
      "g",
      { class: "rt-flow" },
      aw.edges(
        [
          ["rt-e0", `M 216 ${FY} L 404 ${FY}`, "b", "workflow_dispatch", 310, FY - 24],
          ["rt-e1", `M 496 ${FY} L 770 ${FY}`, "b", "build passed", 633, FY - 24],
          ["rt-e2", `M 1048 ${FY} L 1134 ${FY}`, "p", "version", 1091, FY - 24],
          ["rt-e3", `M 1226 ${FY} L 1404 ${FY}`, "b", "contents: write", 1315, FY - 24],
        ],
        { prefix: "rtA" }
      ),
      aw.box({ id: "rt-who", x: 170, y: FY, icon: "person", evidence: { kind: "yaml", title: "Create Release: a maintainer presses the button", file: ".github/workflows/create-release.md", first: 8, lines: ["on:","  roles: [admin, maintain]","  workflow_dispatch:","    inputs:","      bump:","        description: \"Semver bump type\"","        required: true","        type: choice","        options: [patch, minor, major]","        default: patch"], mark: [9,10,16,17], note: "Only admins and maintainers can dispatch it, choosing patch, minor or major.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L8-L17" } }),
      aw.box({ id: "rt-build", x: 450, y: FY, icon: "check", evidence: { kind: "yaml", title: "Create Release: the build runs before the agent", file: ".github/workflows/create-release.md", first: 40, lines: ["steps:","  - name: Install dependencies","    run: npm ci","  - name: Typecheck","    run: npm run typecheck","  - name: Test","    run: npm test","  - name: Validate skill manifest","    env:","      GH_TOKEN: ${{ github.token }}","    run: gh skills publish --dry-run"], mark: [42,44,46,50], note: "npm ci, typecheck, tests and a dry-run publish are plain steps. The agent starts only if they pass.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L40-L50" } }),
      aw.agent({ id: "rt-agent", x: 820, y: FY, w: 220, label: "release", engine: "copilot", evidence: { kind: "markdown", title: "Create Release: the agent's whole job", file: ".github/workflows/create-release.md", first: 78, lines: ["## Task","","This is a **${{ github.event.inputs.bump }}** release. The build has already passed. Your job is to determine the next version and create the release.","","### Step 1 — Determine the latest published version","","Run both commands and use whichever returns a higher version:","","```bash","git fetch --tags","git tag -l 'v[0-9]*.[0-9]*.[0-9]*' | sort -V | tail -n 1","```","","```bash","gh release list --json tagName --jq '[.[].tagName | select(test(\"^v[0-9]+\\\\.[0-9]+\\\\.[0-9]+$\"))] | sort | last // empty'","```","","Take the greater of the two values as `PREVIOUS_TAG`. If both are empty, use `v0.0.0`.","","### Step 2 — Compute the next version","","Note the previous tag determined above. Then compute the next semver version by applying a **${{ github.event.inputs.bump }}** bump:","- `patch`: increment the patch number (e.g. `v1.2.3` → `1.2.4`)"], mark: [80,88,92,99], note: "Read the latest tag, apply the bump, emit one version.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L78-L100" } }),
      aw.box({ id: "rt-job", x: 1180, y: FY, icon: "lock", evidence: { kind: "yaml", title: "Create Release: a custom safe-output job publishes", file: ".github/workflows/create-release.md", first: 51, lines: ["safe-outputs:","  threat-detection: false","  jobs:","    create-release:","      description: \"Push a git tag and publish a GitHub release using gh skills publish\"","      runs-on: ubuntu-latest","      inputs:","        version:","          description: \"Computed version without the v prefix (e.g. 1.2.3)\"","          required: true","          type: string","      permissions:","        contents: write","      steps:","        - uses: actions/checkout@v7.0.1","          with:","            fetch-depth: 0","        - name: Create tag and publish release","          env:","            GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}","          run: |","            VERSION=$(jq -r 'first(.items[] | select(.type == \"create_release\")) | .version' \"$GH_AW_AGENT_OUTPUT\")","            git config user.name \"github-actions[bot]\"","            git config user.email \"github-actions[bot]@users.noreply.github.com\"","            gh skills publish --tag \"v${VERSION}\""], mark: [52,63,72,75], note: "Only this job holds contents: write. It reads the version from the agent output and runs gh skills publish.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L51-L75" } }),
      aw.box({ id: "rt-tag", x: 1450, y: FY, icon: "tag", tooltip: { title: `${ok.length} releases`, text: ok.map(r => `${r[1]} on ${r[0]}`).join("\n") } }),
      at(3, s("text", { class: "rt-sub", x: 820, y: FY + 64 }, "1 turn: read the last tag, apply the bump")),
      at(3, s("text", { class: "rt-out", x: 1450, y: FY + 66 }, `${first} → ${last}`))
    );
    const ALT = [
      `Create Release ran ${runs.length} times between November 24 and 29, 2026. The flow: a maintainer dispatches it, plain steps build and test, the agent computes a version, and a separate job with write access publishes. The token chart below is still empty, on a scale from 0 to 10,000 tokens.`,
      `Bar chart of tokens per run, from zero. ${ok.length} successful runs, ${first} to ${last}, each used between ${fmt(lo)} and ${fmt(hi)} tokens, so the bars look the same height; one run failed at agent startup with 0 tokens.`,
      `A zoom lens on the bar tops, axis ${fmt(ZLO)} to ${fmt(ZHI)} tokens, spreads the ${ok.length} releases apart: lowest ${fmt(lo)}, highest ${fmt(hi)}, a spread of ${fmt(spread)} tokens or ${pctSpread}% of the lowest bill.`,
      `Why the bills are steady: each release took one agent turn, because the agent only reads the last tag and applies the bump to publish ${first} through ${last}; the build and the publishing job are plain steps around it.`,
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 580", label: ALT[0] }, s("defs", {}, aw.arrows("rtA")), flow, chart, lens);
    const body = h("div", { class: "rt" }, fsvg);
    const st = steps(body, 3, i => {
      fsvg.setAttribute("aria-label", ALT[i]);
      if (i) sfx(["", "tick", "chime", "merge"][i]);
    });
    const el = h(
      "section",
      { class: "slide ct g-ops" },
      head("Create Release", ["Six releases, ", em(`all within ${fmt(spread)} tokens`)], `${runs.length} dispatches, ${ok.length} releases, one agent turn each: ${fmt(lo)} to ${fmt(hi)} tokens per release.`),
      body,
      measured()
    );
    return {
      id: "release-train",
      group: "ops",
      notes: `What: Tokens per Create Release run, one bar per dispatch from zero, labelled with the version it published; then a zoom lens on the bar tops; then the flow that explains it.\nWhy: From zero the six bills look identical. Up close they range from ${fmt(lo)} to ${fmt(hi)} tokens, ${fmt(spread)} apart (${pctSpread}%), each in one agent turn. Typecheck, tests and a dry-run publish run as ordinary steps first; the agent reads the latest tag, applies the bump and hands one string to a separate job that alone can write. It is the opposite design from the task generator.\nWhen: Last slide of the "Rig keeps itself running" band; → bars, → zoom, → why. Measured: ${runs.length} runs, ${ok.length} releases ${first} to ${last} between November 24 and 29, ${fmt(w.tokens)} tokens in all, one turn per successful run, every run dispatched by a maintainer (gh aw logs, November 8 to December 7, 2026). The lens axis is truncated at ${fmt(ZLO)} and says so.`,
      el,
      ...st,
      still: () => st.enter(-1),
      reading: {
        blocks: [
          { type: "text", text: `Create Release ran ${runs.length} times between November 24 and 29, 2026, each dispatched by a maintainer. ${ok.length} runs published ${first} to ${last}, each in one agent turn, using between ${fmt(lo)} and ${fmt(hi)} tokens: a spread of ${fmt(spread)} tokens, ${pctSpread}% of the lowest. One run failed at agent startup. The build runs as plain steps before the agent, and a separate safe-output job with contents: write publishes the release (gh aw logs).` },
          table("Create Release runs (gh aw logs)", ["Day", "Release", "Tokens"], runs.map(r => [r[0], r[1] || "failed: agent startup", r[2]])),
        ],
      },
    };
  },
});
