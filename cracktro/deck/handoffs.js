// The fleet's hand-offs as a relay timeline: four agent-filed reports each became a Copilot agent pull request, a merge and a release, with the maintainer passing the baton at every step
window.CracktroDeck.slide({
  id: "handoffs",
  css: `
    .ho { display: grid; grid-template-rows: auto auto; gap: 18px; min-height: 0; }
    .ho .fm-svg { width: 100%; height: auto; overflow: visible; }
    .ho-ax { stroke: #30363d; stroke-width: 2; }
    .ho-grid { stroke: #21262d; stroke-width: 1; }
    .ho-tk { font: 500 16px var(--mono); fill: #6e7681; text-anchor: middle; }
    .ho-row { font: 700 21px var(--mono); fill: #e6edf3; text-anchor: end; }
    .ho-sub { font: 500 16px var(--mono); fill: #9198a1; text-anchor: end; }
    .ho-a { fill: #58a6ff55; }
    .ho-b { fill: #ab7df8; }
    .ho-c { fill: var(--ac); }
    .ho-v { font: 800 22px var(--mono); fill: var(--ac); opacity: 0; transition: opacity .3s; }
    .ho-v.on { opacity: 1; }
    .ho-pr { font: 600 15px var(--mono); fill: #0d1117; pointer-events: none; }
    .ho-head { stroke: #e3b341; stroke-width: 2; stroke-dasharray: 6 6; }
    .ho-key { font: 500 16px var(--mono); fill: #9198a1; }
    .ho-out { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; opacity: 0; transform: translateY(14px); transition: opacity .4s, transform .4s; }
    .ho[data-step="1"] .ho-out { opacity: 1; transform: none; }
    .ho-out div { padding: 14px 18px; border-radius: 12px; background: #161b22; border: 1px solid #30363d; }
    .ho-out b { display: block; font: 800 34px/1.1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #e6edf3; }
    .ho-out span { display: block; margin-top: 6px; font-size: 19px; line-height: 1.3; color: #9198a1; }
    @media (prefers-reduced-motion: reduce) { .ho-out, .ho-v { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const aw = window.CracktroDeck.aw;
    const rows = DATA.handoffs;
    const T = s => Date.parse(`2026-${s.replace(" ", "T")}:00Z`) / 36e5;
    const hrs = rows.map(r => {
      const t0 = T(r[2]);
      return { r, pr: T(r[4]) - t0, merge: T(r[5]) - t0, rel: T(r[7]) - t0, gap: Math.round((T(r[7]) - T(r[5])) * 60) };
    });
    const WF = { bench: "Decomposition Benchmark", sampler: "Sample Report", tasks: "Task Generator" };
    const MAXH = 24, X0 = 330, X1 = 1540, Y0 = 210, DY = 66;
    const xh = v => X0 + (X1 - X0) * (v / MAXH);
    const FY = 80;
    const legend =
      `<defs>${aw.arrows("hoA")}</defs>` +
      aw.edges(
        [
          ["ho-e0", `M 376 ${FY} L 604 ${FY}`, "b", "maintainer assigns Copilot", 490, FY - 26],
          ["ho-e1", `M 696 ${FY} L 944 ${FY}`, "p", "pull request", 820, FY - 26],
          ["ho-e2", `M 1036 ${FY} L 1264 ${FY}`, "b", "merge, then dispatch", 1150, FY - 26],
        ],
        { prefix: "hoA" }
      ) +
      aw.box({ id: "ho-issue", x: 330, y: FY, icon: "issue", evidence: { kind: "yaml", title: "Daily Rig Sample Report: the agent may only file an issue", file: ".github/workflows/daily-rig-sampler.md", first: 36, lines: ["safe-outputs:","  create-issue:","    title-prefix: \"[rig-sampler] \"","    labels: [automation, ai-agent]","    close-older-issues: true","    expires: 7d"], mark: [37,38,40,41], note: "Its one write is a labelled report issue that closes older reports and expires in seven days. What happens next is up to people.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-sampler.md?plain=1#L36-L41" } }) +
      aw.box({ id: "ho-copilot", x: 650, y: FY, icon: "branch", tooltip: { title: "Copilot agent", text: "Each report was assigned to Copilot, which opened a copilot/ branch and a pull request that says Fixes #<report>." } }) +
      aw.box({ id: "ho-merge", x: 990, y: FY, icon: "merge", tooltip: { title: "The maintainer merges", text: "Every pull request in this chain was merged by the maintainer." } }) +
      aw.box({ id: "ho-tag", x: 1310, y: FY, icon: "tag", tooltip: { title: "Create Release", text: "A maintainer-dispatched release followed each merge within an hour." } }) +
      `<rect class="ho-a" x="1380" y="${FY - 30}" width="26" height="14" rx="3"/><text class="ho-key" x="1414" y="${FY - 18}">report open</text>` +
      `<rect class="ho-b" x="1380" y="${FY - 6}" width="26" height="14" rx="3"/><text class="ho-key" x="1414" y="${FY + 6}">PR open</text>` +
      `<rect class="ho-c" x="1380" y="${FY + 18}" width="26" height="14" rx="3"/><text class="ho-key" x="1414" y="${FY + 30}">released</text>`;
    const YB = Y0 + rows.length * DY - 24;
    const ticks = [0, 4, 8, 12, 16, 20, 24].map(v => `<line class="ho-grid" x1="${xh(v)}" y1="${Y0 - 40}" x2="${xh(v)}" y2="${YB}"/><text class="ho-tk" x="${xh(v)}" y="${YB + 26}">${v} h</text>`).join("");
    const bars = hrs
      .map(({ r }, i) => {
        const y = Y0 + i * DY;
        return `<text class="ho-row" x="${X0 - 24}" y="${y + 2}">#${r[0]} → #${r[3]}</text><text class="ho-sub" x="${X0 - 24}" y="${y + 22}">${WF[r[1]]}</text>` + `<rect class="ho-a" id="ho-a${i}" x="${X0}" y="${y - 18}" height="32" width="0" rx="4"/>` + `<rect class="ho-b" id="ho-b${i}" y="${y - 18}" height="32" width="0" rx="4"/>` + `<rect class="ho-c" id="ho-c${i}" y="${y - 18}" height="32" width="0" rx="2"/>` + `<text class="ho-v" id="ho-v${i}" y="${y + 6}">${r[6]}</text>`;
      })
      .join("");
    const markup = legend + ticks + `<line class="ho-ax" x1="${X0}" y1="${YB}" x2="${X1}" y2="${YB}"/>` + bars + `<line class="ho-head" id="ho-head" x1="${X0}" y1="${Y0 - 40}" x2="${X0}" y2="${YB}"/>`;
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 " + (YB + 40), label: `Four reports filed by agents became releases: ${hrs.map(({ r, rel }) => `issue #${r[0]} to Copilot pull request #${r[3]} to ${r[6]} in ${rel.toFixed(1)} hours`).join("; ")}. A maintainer assigned, merged and released each one.` }, markup);
    const $ = id => fsvg.querySelector("#" + id);
    const els = hrs.map((_, i) => ({ a: $("ho-a" + i), b: $("ho-b" + i), c: $("ho-c" + i), v: $("ho-v" + i) }));
    const headLine = $("ho-head");
    const draw = now => {
      hrs.forEach((o, i) => {
        const e = els[i];
        const at = Math.min(now, o.pr);
        e.a.setAttribute("width", Math.max(0, xh(at) - X0));
        e.b.setAttribute("x", xh(o.pr));
        e.b.setAttribute("width", Math.max(0, xh(Math.min(now, o.merge)) - xh(o.pr)) * (now > o.pr ? 1 : 0));
        const done = now >= o.rel;
        e.c.setAttribute("x", xh(o.merge));
        e.c.setAttribute("width", done ? Math.max(8, xh(o.rel) - xh(o.merge)) : 0);
        e.v.setAttribute("x", xh(o.rel) + 16);
        e.v.classList.toggle("on", done);
      });
      headLine.setAttribute("x1", xh(now));
      headLine.setAttribute("x2", xh(now));
    };
    const CYCLE = 9000;
    let t0 = null,
      fired = 0,
      live = true;
    const out = h(
      "div",
      { class: "ho-out" },
      h("div", {}, h("b", {}, `${rows.length} of ${rows.length}`), h("span", {}, "reports that people acted on became releases")),
      h("div", {}, h("b", {}, `${Math.min(...hrs.map(o => o.rel)).toFixed(1)}–${Math.max(...hrs.map(o => o.rel)).toFixed(1)} h`), h("span", {}, "from the agent's report to a published release")),
      h("div", {}, h("b", {}, `${Math.min(...hrs.map(o => o.gap))}–${Math.max(...hrs.map(o => o.gap))} min`), h("span", {}, "from merge to the next release")),
      h("div", {}, h("b", {}, `${DATA.merged.aw + DATA.merged.copilotAgent} of ${DATA.merged.total}`), h("span", {}, `merged PRs were written by agents: ${DATA.merged.aw} by workflows, ${DATA.merged.copilotAgent} by Copilot`))
    );
    const body = h("div", { class: "ho" }, fsvg, out);
    const st = steps(body, 1, i => i && sfx("chime"));
    const el = h("section", { class: "slide ct g-fleet" }, head("Fleet hand-offs", ["Reports became releases ", em("through a person")], "No workflow triggers another. The maintainer passed the baton four times: assign, merge, release."), body, measured("gh aw logs, gh issue view, gh pr view, gh release list"));
    return {
      id: "handoffs",
      group: "fleet",
      notes: `What: Four relays on one clock, hours since an agent filed its report. Blue: the report waits for someone to assign it. Purple: a Copilot agent pull request is open. Green: merge to release.\nWhy: The fleet has no workflow that triggers another. The hand-offs that worked went through the maintainer: he assigned the accepted reports to Copilot, merged the fixes and dispatched Create Release. The reviewer fired on #949 too, and its review was dropped because the merge came first.\nWhen: Opens the fleet band; → shows the totals. Measured: ${hrs.map(({ r, rel, gap }) => `#${r[0]} → #${r[3]} → ${r[6]} in ${rel.toFixed(1)} h, release ${gap} min after merge`).join("; ")}. ${DATA.merged.total} PRs merged in the window: ${DATA.merged.aw} from workflow safe outputs, ${DATA.merged.copilotAgent} Copilot agent, ${DATA.merged.human} people, ${DATA.merged.dependabot} Dependabot (gh aw logs, gh issue view, gh pr view and gh release list, November 8 to December 7, 2026).`,
      el,
      ...st,
      enter: dir => {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        fired = 0;
        st.enter(dir);
        if (!live) draw(MAXH);
      },
      tick: t => {
        if (!live) return;
        if (t0 === null) t0 = t;
        const u = ((t - t0) % CYCLE) / CYCLE;
        const now = Math.min(MAXH, u * MAXH * 1.15);
        draw(now);
        const n = hrs.filter(o => now >= o.rel).length;
        if (n > fired) sfx("chime");
        fired = n;
      },
      still: () => (draw(MAXH), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: `No workflow in this repository triggers another. Four reports filed by agents became releases because the maintainer assigned them to Copilot, merged the fix and dispatched Create Release. Of ${DATA.merged.total} pull requests merged between November 8 and December 7, 2026, ${DATA.merged.aw} came from workflow safe outputs and ${DATA.merged.copilotAgent} from the Copilot agent.` },
          table("Report to release (UTC)", ["Report", "Workflow", "Filed", "Copilot PR", "Opened", "Merged", "Release", "Published"], rows.map(r => [`#${r[0]}`, WF[r[1]], r[2], `#${r[3]}`, r[4], r[5], r[6], r[7]])),
        ],
      },
    };
  },
});
