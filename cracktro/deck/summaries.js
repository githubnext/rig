// A stack of daily summary issues, each stamped closed by the next; beside it, four facts about what the month of summaries cost and who read them
window.CracktroDeck.slide({
  id: "summaries",
  css: `
    .su { display: grid; grid-template-columns: 820px 1fr; gap: 70px; min-height: 0; align-items: center; }
    .su .fm-svg { width: 100%; height: auto; overflow: visible; }
    .su-fig { position: relative; height: 500px; }
    .su-fig .sh { position: absolute; left: calc(var(--i) * 22px); top: calc(var(--i) * 16px); width: 480px; padding: 18px 22px; border-radius: 14px; background: #161b22; border: 1px solid #30363d; box-shadow: 0 10px 30px #0008; font: 500 18px/1.35 var(--mono); color: #8b949e; }
    .su-fig .sh b { display: block; font: 600 20px var(--sans); color: #c9d1d9; margin-bottom: 6px; }
    .su-fig .sh s { position: absolute; right: 16px; top: 14px; padding: 3px 10px; border-radius: 999px; text-decoration: none; font: 600 15px var(--mono); color: #f0f6fc; background: #6e7681; }
    .su-fig .sh.top { border-color: var(--ac); }
    .su-f { display: grid; gap: 22px; margin: 0; padding: 0; list-style: none; counter-reset: f; }
    .su-f li { display: grid; grid-template-columns: 200px 1fr; gap: 26px; align-items: baseline; padding-bottom: 18px; border-bottom: 1px solid #ffffff14; }
    .su-f li b { font: 800 60px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: var(--ac); font-variant-numeric: tabular-nums; }
    .su-f li span { font-size: 27px; line-height: 1.3; color: #c9d1d9; }
  `,
  build: ({ h, head, em, DATA, measured, table, mtok, fmt }) => {
    const aw = window.CracktroDeck.aw;
    const w = DATA.wf.summarizer;
    const tracked = w.reports.length;
    const show = w.reports.slice(-8);
    const nodes = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 820 110", label: "Daily Rig File Summarizer: a Copilot agent runs a Rig program that summarizes each source file and files one issue." },
      `<defs>${aw.arrows("suA")}</defs>` +
        aw.edges([["su-e", "M 330 55 L 600 55", "p", "create-issue", 465, 34]], { prefix: "suA" }) +
        aw.agent({ id: "su-agent", x: 50, y: 55, w: 240, label: "per-file Rig", engine: "copilot", tooltip: { title: "One subagent per file", text: "A Rig program gives each TypeScript source file to a file-summarizer subagent through the Copilot SDK, then synthesizes one project summary." } }) +
        aw.box({ id: "su-issue", x: 650, y: 55, icon: "issue", evidence: { kind: "yaml", title: "Daily Rig File Summarizer: its one safe output", file: ".github/workflows/daily-rig-file-summarizer.md", first: 37, lines: ["safe-outputs:","  create-issue:","    title-prefix: \"[rig-summarizer] \"","    labels: [automation, ai-agent]","    close-older-issues: true","    expires: 7d"], mark: [38,39,41], note: "One issue per run with this prefix. close-older-issues closes the previous summary as not planned when the next one lands.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-file-summarizer.md?plain=1#L37-L42" } })
    );
    const fig = h(
      "div",
      { class: "su-fig", role: "img", "aria-label": `A stack of the last ${show.length} summary issues; each is stamped closed, not planned.` },
      show.map(([n, d, s], i) => h("div", { class: "sh" + (i === show.length - 1 ? " top" : ""), style: `--i:${i}`, "aria-hidden": "true" }, h("b", {}, `#${n} · [rig-summarizer]`), `Project summary · ${d}`, h("s", {}, s === "rejected" ? "not planned" : s)))
    );
    const facts = [
      [String(w.issues), `summary issues from ${w.runs} runs, one a day once the CLI install outage lifted`],
      [`${tracked}/${tracked}`, "tracked summaries closed as not planned by the next day's issue"],
      ["0", "summaries accepted: none closed as completed in the adoption data"],
      [mtok(w.tokens), `tokens for the month, about ${fmt(Math.round(w.tokens / w.ok / 100) * 100)} per report`],
    ];
    const el = h(
      "section",
      { class: "slide ct g-selftest" },
      head("Daily Rig File Summarizer", ["A digest ", em("only its successor"), " closed"], "Rig fans out one subagent per file and files a daily summary. Nobody acted on one."),
      h("div", { class: "su" }, h("div", {}, nodes, fig), h("ul", { class: "su-f" }, facts.map(([b, s]) => h("li", {}, h("b", {}, b), h("span", {}, s))))),
      measured()
    );
    return {
      id: "summaries",
      group: "selftest",
      notes: `What: The last ${show.length} summary issues stacked, each closed by the next, and four facts about the month.\nWhy: A passing run is not the same as a used result. This is the cheapest output-producing workflow in the fleet and also the one with the least human signal; that is a question to ask, not a failure.\nWhen: Closes the "Rig tests itself" band and answers its question: the engines run, and almost nobody reads the reports. Measured: ${w.issues} issues from ${w.runs} runs, ${tracked} of ${tracked} tracked issues closed as not planned, ${mtok(w.tokens)} tokens (gh aw logs, November 8 to December 7, 2026).`,
      el,
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig File Summarizer ran ${w.runs} times between November 8 and December 7, 2026 and filed ${w.issues} issues using ${fmt(w.tokens)} tokens. All ${tracked} issues tracked from November 24 were closed as not planned when the next summary arrived; none shows a human action (gh aw logs adoption).` },
          table("File summary issues (gh aw logs adoption)", ["Issue", "Day", "Status"], w.reports.map(([n, d, s]) => [`#${n}`, d, s])),
        ],
      },
    };
  },
});
