// Rig: 506 measured workflow runs fly in around the name, sort into the agents that test, improve and repair Rig, then show how few succeeded
window.CracktroDeck.slide({
  id: "title",
  css: `
    .ti-dots { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .ti-dots circle { fill: #8b949e; opacity: .55; transform: translate(var(--x0), var(--y0)); transition: transform 1s cubic-bezier(.3,0,.2,1) calc(var(--d) * var(--dk, .25)), fill .5s, opacity .5s; }
    .ti:not([data-s="0"]) .ti-dots circle { transform: translate(var(--x1), var(--y1)); }
    .ti[data-s="1"] .ti-dots circle, .ti[data-s="2"] .ti-dots circle.ok, .ti[data-s="3"] .ti-dots circle.ok.ti-rp { fill: var(--ac); opacity: .95; }
    .ti[data-s="2"] .ti-dots circle:not(.ok), .ti[data-s="3"] .ti-dots circle.ti-rp:not(.ok) { fill: #6e7681; opacity: .4; }
    .ti[data-s="3"] .ti-dots circle:not(.ti-rp) { fill: #6e7681; opacity: .18; }
    .ti.ti-fly .ti-dots circle { transform: translate(var(--xf), var(--yf)); opacity: 0; transition: none; }
    .ti.ti-intro { --dk: 1; }
    .ti.ti-jump .ti-dots circle, .ti.ti-jump .ti-lbl, .ti.ti-jump .ti-tag2, .ti.ti-jump .ti-stat span { transition: none; }
    .ti-veil { position: absolute; inset: 0; background: radial-gradient(ellipse 560px 400px at 50% 47%, #0d1117e6 0, #0d1117b0 55%, #0d111700 100%); }
    .ti .kicker, .ti h1, .ti p, .ti-stat, .ti-cue { position: relative; }
    .ti .ti-tag { line-height: 1.3; }
    .ti-tag2 { display: block; transition: opacity .5s; }
    .ti[data-s="0"] .ti-tag2 { opacity: 0; }
    .ti-tag2 em { transition: color .5s; }
    .ti:is([data-s="2"], [data-s="3"]) .ti-tag2 em { color: inherit; }
    .ti-stat { display: grid; height: 36px; font: 500 26px/36px var(--mono); letter-spacing: .06em; color: #c9d1d9; }
    .ti-stat span { grid-area: 1 / 1; transition: opacity .45s; }
    .ti-stat b { color: var(--ac); font-weight: 600; }
    .ti-stat span:not(.start) { opacity: 0; }
    .ti:is([data-s="2"], [data-s="3"]) .ti-stat .start, .ti:not([data-s="2"]) .ti-stat .mid, .ti:not([data-s="3"]) .ti-stat .end { opacity: 0; }
    .ti[data-s="2"] .ti-stat .mid, .ti[data-s="3"] .ti-stat .end { opacity: 1; }
    .ti-cue { transition: opacity .4s; }
    .ti:not([data-s="0"]) .ti-cue { opacity: 0; }
    .ti-cue { margin-top: 6px; font: 500 22px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: #8b949e; }
    .ti-lbl { position: absolute; left: 0; top: 0; width: 360px; display: grid; justify-items: center; gap: 6px; text-align: center; transform: translate(calc(var(--lx) - 180px), calc(var(--ly) - 40px)); transition: opacity .5s .35s; }
    .ti-lbl i { font-style: normal; display: none; }
    .ti-lbl b { font: 700 30px/1 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: #e6edf3; transition: color .5s; }
    .ti-lbl span { font: 500 21px/1.25 var(--mono); color: #9198a1; }
    .ti-lbl .end { display: none; }
    .ti[data-s="0"] .ti-lbl { opacity: 0; transition: none; }
    .ti:is([data-s="1"], [data-s="2"]) .ti-lbl b, .ti[data-s="3"] .ti-lbl.ti-rp b { color: var(--ac); }
    .ti:is([data-s="2"], [data-s="3"]) .ti-lbl .start { display: none; }
    .ti:is([data-s="2"], [data-s="3"]) .ti-lbl :is(.end, i) { display: inline; }
    .ti[data-s="3"] .ti-lbl:not(.ti-rp) { opacity: .35; transition: opacity .5s; }
    @media (prefers-reduced-motion: reduce) { .ti-dots circle, .ti-lbl, .ti-tag2, .ti-stat span { transition: none; } }
  `,
  build: ({ h, letters, resetIndex, TITLE, DATA, measured, fmt, sfx, table }) => {
    resetIndex();
    const W = DATA.wf;
    // Author's grouping of the 15 workflows that ran, by what they do to Rig.
    const GROUPS = [
      ["test", ["integration", "codex", "deepseek", "pi", "bench"]],
      ["improve", ["sampler", "summarizer", "claude", "header", "tasks", "miner", "reviewer", "clusters", "release"]],
      ["repair", ["repair"]],
    ].map(([name, keys]) => ({ name, keys, runs: keys.reduce((a, k) => a + W[k].runs, 0), ok: keys.reduce((a, k) => a + W[k].ok, 0) }));
    const RUNS = GROUPS.reduce((a, g) => a + g.runs, 0), OK = GROUPS.reduce((a, g) => a + g.ok, 0);
    const FLOWS = GROUPS.reduce((a, g) => a + g.keys.length, 0);
    if (RUNS !== DATA.totals.runs || OK !== DATA.totals.success || FLOWS !== DATA.totals.ran) throw new Error("title: workflow groups drifted from DATA.totals");

    const CX = 960, CY = 500, RX = 840, RY = 430, ROWS = 2, GAP = (8 * Math.PI) / 180;
    const pt = (a, row) => {
      const k = 1 + row * 0.04;
      return [CX + RX * k * Math.cos(a), CY + RY * k * Math.sin(a)];
    };
    const slotsOf = n => Math.ceil(n / ROWS);
    const SLOTS = GROUPS.reduce((a, g) => a + slotsOf(g.runs), 0);
    const unit = (2 * Math.PI - GAP * GROUPS.length) / SLOTS;
    // Repair sits centred at the bottom; test and improve follow clockwise from the left.
    const repair = GROUPS[2];
    let a0 = Math.PI / 2 - (slotsOf(repair.runs) * unit) / 2 + slotsOf(repair.runs) * unit + GAP;
    const dots = [];
    const labels = [];
    for (const gi of [0, 1, 2]) {
      const g = GROUPS[gi], slots = slotsOf(g.runs);
      for (let k = 0; k < g.runs; k++) dots.push({ a1: a0 + (Math.floor(k / ROWS) + 0.5) * unit, row: k % ROWS, ok: k < g.ok, g: gi });
      const mid = a0 + (slots * unit) / 2;
      labels.push({ g, x: CX + RX * 0.74 * Math.cos(mid), y: CY + RY * 0.74 * Math.sin(mid) });
      a0 += slots * unit + GAP;
    }
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ti-dots");
    svg.setAttribute("viewBox", "0 0 1920 1080");
    svg.setAttribute("aria-hidden", "true");
    const ringSlots = Math.ceil(dots.length / ROWS);
    dots.forEach((d, i) => {
      const a = dots[0].a1 - unit / 2 + (2 * Math.PI * (Math.floor(i / ROWS) + 0.5)) / ringSlots;
      const [x0, y0] = pt(a, d.row), [x1, y1] = pt(d.a1, d.row);
      const seed = Math.sin((i + 1) * 91.7) * 43758.5, j = seed - Math.floor(seed);
      const fa = a + (j - 0.5) * 1.2, fr = 1.7 + j * 0.6;
      const c = document.createElementNS(svgNS, "circle");
      c.setAttribute("r", "5");
      c.setAttribute("class", [d.ok && "ok", d.g === 2 && "ti-rp"].filter(Boolean).join(" "));
      c.setAttribute(
        "style",
        `--x0:${x0.toFixed(1)}px;--y0:${y0.toFixed(1)}px;--x1:${x1.toFixed(1)}px;--y1:${y1.toFixed(1)}px;--xf:${(CX + RX * fr * Math.cos(fa)).toFixed(1)}px;--yf:${(CY + RY * fr * Math.sin(fa)).toFixed(1)}px;--d:${Math.round(j * 900 + (i / dots.length) * 500)}ms`
      );
      svg.append(c);
    });
    const pct = g => `${Math.round((100 * g.ok) / g.runs)}%`;
    const lbls = labels.map(({ g, x, y }) =>
      h(
        "div",
        { class: g === repair ? "ti-lbl ti-rp" : "ti-lbl", style: `--lx:${x.toFixed(0)}px;--ly:${y.toFixed(0)}px` },
        h("b", {}, g.name, h("i", {}, ` · ${pct(g)}`)),
        h("span", { class: "start" }, `${g.keys.length} workflow${g.keys.length > 1 ? "s" : ""} · ${fmt(g.runs)} runs`),
        h("span", { class: "end" }, `${fmt(g.ok)} of ${fmt(g.runs)} succeeded`)
      )
    );
    const lost = RUNS - OK;
    const el = h(
      "section",
      { class: "slide ct g-title ct-title ti", role: "group", "data-s": "0" },
      svg,
      h("div", { class: "ti-veil", "aria-hidden": "true" }),
      ...lbls.map(l => (l.setAttribute("aria-hidden", "true"), l)),
      h("div", { class: "kicker" }, "githubnext presents"),
      h("h1", {}, letters(TITLE, "l-grad")),
      h("p", { class: "ti-tag" }, "A TypeScript harness for typed agents", h("span", { class: "ti-tag2" }, "whose ", h("em", {}, "own agents test, improve and repair it"), ".")),
      h(
        "div",
        { class: "ti-stat" },
        h("span", { class: "start" }, `${fmt(RUNS)} agent runs · ${FLOWS} workflows · 30 days`),
        h("span", { class: "mid" }, h("b", {}, `${fmt(OK)} of ${fmt(RUNS)}`), " runs succeeded"),
        h("span", { class: "end" }, "Repair, the busiest workflow: ", h("b", {}, `${fmt(repair.ok)} of ${fmt(repair.runs)}`), " succeeded. Why?")
      ),
      h("div", { class: "ti-cue" }, "Press → to start"),
      measured("gh aw logs · roles: author’s grouping · success = clean finish")
    );
    const N = 3;
    const say = [
      `Title: ${TITLE}, a TypeScript harness for typed agents. ${fmt(RUNS)} agentic workflow runs from ${FLOWS} workflows over thirty days fly in as a ring of dots around the name.`,
      `The ring sorts into three lit arcs by what each workflow does to Rig, and the thesis lands: Rig's own agents test it (${GROUPS[0].keys.length} workflows, ${GROUPS[0].runs} runs), improve it (${GROUPS[1].keys.length} workflows, ${GROUPS[1].runs} runs) and repair it (one workflow, ${GROUPS[2].runs} runs).`,
      `Only successful runs stay lit: ${OK} of ${RUNS} succeeded. Test ${GROUPS[0].ok} of ${GROUPS[0].runs} (${pct(GROUPS[0])}), improve ${GROUPS[1].ok} of ${GROUPS[1].runs} (${pct(GROUPS[1])}), repair ${GROUPS[2].ok} of ${GROUPS[2].runs} (${pct(GROUPS[2])}).`,
      `Everything dims except repair, the busiest workflow: ${repair.ok} of its ${repair.runs} runs succeeded. Why is the question the talk answers; the other ${lost} failed runs are the story.`,
    ];
    let i = 0,
      introUntil = 0;
    const paint = (jump = false) => {
      el.dataset.s = String(i);
      el.classList.toggle("ti-jump", jump || window.CracktroDeck.reducedMotion());
      el.setAttribute("aria-label", say.slice(0, i + 1).join(" "));
    };
    const still = () => {
      i = N;
      el.classList.remove("ti-fly", "ti-intro");
      paint(true);
    };
    return {
      id: "title",
      group: "title",
      notes:
        `What: The talk's title, Rig, inside a ring of every agentic workflow run in the window, one dot per run. Three presses: the ring sorts into lit arcs for the workflows that test Rig, improve it and repair it as the thesis lands; only successful runs stay lit, with each group's success rate; then everything dims except repair.\nWhy: Rig's own repository is its busiest user, and the closing frame poses the talk's question: ${OK} of ${RUNS} runs succeeded, and repair, the busiest single workflow, succeeded only ${GROUPS[2].ok} times in ${GROUPS[2].runs} runs.\nWhen: Open the talk here. Measured: ${RUNS} runs from gh aw logs across the ${FLOWS} workflows that ran, snapshot ${DATA.snapshot}. The test, improve and repair grouping is the author's reading of each workflow's job; success means the run concluded successfully, not that its output was useful.`,
      el,
      describe: step => say[step],
      enter(dir) {
        i = dir < 0 ? N : 0;
        el.classList.remove("ti-fly", "ti-intro");
        if (dir >= 0 && i === 0 && !window.CracktroDeck.reducedMotion()) {
          el.classList.add("ti-fly", "ti-intro");
          paint();
          void el.offsetWidth;
          requestAnimationFrame(() => el.classList.remove("ti-fly"));
          introUntil = performance.now() + 2600;
        } else paint(true);
      },
      tick() {
        if (introUntil && performance.now() > introUntil) {
          introUntil = 0;
          el.classList.remove("ti-intro");
        }
      },
      steps: () => [i, N],
      onNext() {
        if (i >= N) return false;
        i++;
        el.classList.remove("ti-fly", "ti-intro");
        paint();
        sfx(i === N ? "thud" : "tick");
        return true;
      },
      onPrev() {
        if (i <= 0) return false;
        i--;
        el.classList.remove("ti-fly", "ti-intro");
        paint();
        return true;
      },
      still,
      reading: {
        blocks: [
          { type: "text", text: `Rig is a TypeScript harness for typed agents whose own agents test, improve and repair it. Measured from gh aw logs, ${DATA.window.join(" to ")} UTC, snapshot ${DATA.snapshot}: ${fmt(RUNS)} runs across the ${FLOWS} agentic workflows that ran, of which ${fmt(OK)} succeeded. The grouping by job is the author's reading of each workflow; success means the run concluded successfully, not that its output was useful.` },
          table("Runs by what each workflow does to Rig", ["Group", "Workflows", "Runs", "Succeeded"], GROUPS.map(g => [g.name, g.keys.map(k => W[k].name).join(", "), fmt(g.runs), fmt(g.ok)])),
        ],
      },
    };
  },
});
