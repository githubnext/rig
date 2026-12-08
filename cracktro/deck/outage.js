// Two weeks of grey: one install step failed 90 runs before any agent started, then the fleet woke up
window.CracktroDeck.slide({
  id: "outage",
  css: `
    .ou { display: grid; grid-template-columns: 1fr 470px; gap: 56px; align-items: start; min-height: 0; }
    .ou svg { width: 100%; height: auto; overflow: visible; }
    .ou .ax { font: 500 17px var(--mono); fill: #8b949e; }
    .ou .bk { fill: #ffffff10; }
    .ou rect.s { fill: var(--ac); }
    .ou rect.f { fill: #6e7681; }
    .ou rect.o { fill: #f85149; transition: opacity .5s, fill .5s; }
    .ou[data-step="0"] rect.o { fill: #6e7681; }
    .ou .band { fill: #f8514914; stroke: #f8514966; stroke-dasharray: 6 6; opacity: 0; transition: opacity .6s; }
    .ou .bl { font: 600 22px var(--mono); fill: #ff7b72; opacity: 0; transition: opacity .6s; }
    .ou[data-step="1"] :is(.band, .bl), .ou[data-step="2"] :is(.band, .bl) { opacity: 1; }
    .ou-side { display: grid; gap: 16px; } .ou-side .ct-card { padding: 22px 28px; } .ou-side .ct-note { font-size: 21px; line-height: 1.35; margin: 4px 0 0; }
    .ou-side .ct-card { transition: opacity .5s, translate .5s; }
    .ou-side .ct-card:not(.on) { opacity: .18; }
    .ou-side .ct-num { font-size: 84px; }
    .ou-side .ct-num.red { color: #ff7b72; }
    .ou-key { display: flex; gap: 24px; margin-top: 14px; font: 500 19px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .ou-key i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 9px; vertical-align: -1px; }
    @media (prefers-reduced-motion: reduce) { .ou *, .ou-side .ct-card { transition: none !important; } }
  `,
  build: ({ h, head, em, card, at, DATA, measured, svg, table, steps, pct }) => {
    const D = DATA.daily;
    const out = D.filter(d => d[3] > 0);
    const after = D.filter(d => d[3] === 0);
    const sum = (rows, i) => rows.reduce((a, r) => a + r[i], 0);
    const beforeOk = sum(out, 1),
      beforeAll = beforeOk + sum(out, 2),
      afterOk = sum(after, 1),
      afterAll = afterOk + sum(after, 2);
    const X0 = 60,
      BW = 34,
      GAP = 8,
      Y0 = 560,
      K = 12;
    const max = Math.max(...D.map(d => d[1] + d[2]));
    const s = svg("", `0 0 ${X0 + D.length * (BW + GAP)} 640`, `Runs per day from November 8 to December 7, 2026. For the first ${out.length} days, ${DATA.outage.runs} runs failed at the "${DATA.outage.step}" step; from November 22 most days had between 7 and 29 successful runs.`);
    let m = `<rect class="band" x="${X0 - 6}" y="20" width="${out.length * (BW + GAP) + 4}" height="${Y0 - 14}" rx="10"/>`;
    m += `<text class="bl" x="${X0 + 8}" y="56">${DATA.outage.runs} runs failed at “${DATA.outage.step}”</text>`;
    D.forEach(([day, ok, fail, o], i) => {
      const x = X0 + i * (BW + GAP);
      let y = Y0;
      const seg = (n, cls) => {
        if (!n) return "";
        y -= n * K;
        return `<rect class="${cls}" x="${x}" y="${y}" width="${BW}" height="${n * K - 2}" rx="4"/>`;
      };
      m += seg(ok, "s") + seg(fail - o, "f") + seg(o, "o");
      if (i % 3 === 0) m += `<text class="ax" x="${x + BW / 2}" y="${Y0 + 34}" text-anchor="middle">${day}</text>`;
    });
    for (let v = 10; v <= max; v += 10) m += `<text class="ax" x="${X0 - 14}" y="${Y0 - v * K + 6}" text-anchor="end">${v}</text>`;
    s.innerHTML = m;
    const wrap = h(
      "div",
      { class: "ou" },
      h("div", {}, s, h("div", { class: "ou-key", "aria-hidden": "true" }, h("span", {}, h("i", { style: "background:var(--ac)" }), "succeeded"), h("span", {}, h("i", { style: "background:#6e7681" }), "failed"), h("span", {}, h("i", { style: "background:#f85149" }), "failed installing the CLI"))),
      h(
        "div",
        { class: "ou-side" },
        at(1, card(`${DATA.window[0].slice(5)} → 11-21`, null, h("div", { class: "ct-num red" }, pct(beforeOk, beforeAll)), h("p", { class: "ct-note" }, `${beforeOk} of ${beforeAll} runs succeeded. ${DATA.outage.runs} failed at “${DATA.outage.step}”, before any agent ran; Codex, with its own CLI, was the one success each day.`))),
        at(2, card("11-22 → 12-07", null, h("div", { class: "ct-num" }, pct(afterOk, afterAll)), h("p", { class: "ct-note" }, `${afterOk} of ${afterAll} runs succeeded once the install step recovered, and new workflows joined.`)))
      )
    );
    const el = h("section", { class: "slide ct g-intro" }, head("The month before the month", ["Two weeks of ", em("grey"), ", then the fleet woke up"], "For fourteen days, nearly every Copilot-engine run failed while installing its CLI. Most of this talk happens in the sixteen days after."), wrap, measured());
    const st = steps(wrap, 2);
    return {
      id: "outage",
      group: "intro",
      notes: `What: Runs per day across the window. The first fourteen days are almost all failures at one install step; from November 22 most runs succeed.\nWhy: Any per-workflow success rate in this talk is depressed by those two weeks, so each later slide says how much of its count is outage.\nWhen: Right after the context. Press → twice: first the outage band, then the comparison. Measured: ${DATA.outage.runs} runs failed at "${DATA.outage.step}" between November 8 and 21; ${beforeOk} of ${beforeAll} succeeded then, against ${afterOk} of ${afterAll} afterwards (gh aw logs).`,
      el,
      enter: st.enter,
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      reading: {
        blocks: [
          { type: "text", text: `${DATA.outage.runs} runs failed at "${DATA.outage.step}" between November 8 and 21, 2026. ${beforeOk} of ${beforeAll} runs succeeded in those days and ${afterOk} of ${afterAll} from November 22 to December 7.` },
          table("Runs per day (gh aw logs)", ["Day", "Successful", "Failed", "Failed at CLI install"], D.map(d => [d[0], d[1], d[2], d[3]])),
        ],
      },
    };
  },
});
