// The fleet's results as an animated dashboard: runs, tokens and minutes count up, then token share and adoption bars show where the spend went and what was kept
window.CracktroDeck.slide({
  id: "results",
  css: `
    .rs { display: grid; grid-template-rows: auto auto auto auto; gap: 22px; min-height: 0; }
    .rs-kpi { display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; }
    .rs-kpi div { padding: 16px 20px; border-radius: 14px; background: #161b22; border: 1px solid #30363d; }
    .rs-kpi b { display: block; font: 800 48px/1.05 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #e6edf3; font-variant-numeric: tabular-nums; }
    .rs-kpi span { display: block; margin-top: 6px; font-size: 19px; line-height: 1.3; color: #9198a1; }
    .rs-bar { display: grid; grid-template-columns: 210px 1fr; gap: 10px 18px; align-items: center; }
    .rs-leg { grid-column: 2; display: flex; flex-wrap: wrap; gap: 4px 22px; font: 500 17px var(--mono); color: #9198a1; }
    .rs-leg i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 8px; vertical-align: -1px; }
    .rs-bar > b { font: 600 19px var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .08em; }
    .rs-track { display: flex; height: 58px; border-radius: 10px; overflow: hidden; background: #0d1117; border: 1px solid #30363d; }
    .rs-seg { position: relative; height: 100%; width: 0; transition: width 1.1s cubic-bezier(.3,0,.2,1), opacity .4s; border-right: 2px solid #0d1117; overflow: hidden; white-space: nowrap; font: 600 16px/58px var(--mono); color: #0d1117; padding-left: 10px; box-sizing: border-box; }
    .rs.go .rs-seg { width: var(--w); }
    .rs[data-step="1"] .rs-tok .rs-seg:not(.hot) { opacity: .18; }
    .rs-call { margin: 0; font-size: 26px; color: #c9d1d9; opacity: 0; transition: opacity .4s; }
    .rs-call em { font-style: normal; color: #e3b341; }
    .rs[data-step="1"] .rs-call { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .rs-seg, .rs-call { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx, fmt, mtok, pct }) => {
    const T = DATA.totals, A = DATA.adoption, W = DATA.wf;
    const kpis = [
      [T.runs, n => fmt(n), "runs by 15 of 16 workflows"],
      [T.success, n => fmt(n), `succeeded (${pct(T.success, T.runs)}); ${DATA.outage.runs} lost to one install step`],
      [T.tokens, n => mtok(n), "tokens"],
      [T.minutes, n => fmt(n), "Actions minutes"],
      [A.accepted, n => fmt(n), `of ${A.items} outputs accepted; ${A.humanVerified} by a person`],
    ];
    const kEls = kpis.map(([, f, l]) => h("b", {}, f(0)));
    const kpi = h("div", { class: "rs-kpi" }, kpis.map(([, , l], i) => h("div", {}, kEls[i], h("span", {}, l))));
    const COL = { tasks: "#e3b341", reviewer: "#ab7df8", codex: "#58a6ff", repair: "#f0883e", clusters: "#3fb950", deepseek: "#79c0ff", pi: "#a5d6ff" };
    const wfs = Object.entries(W).sort((a, b) => b[1].tokens - a[1].tokens);
    const top = wfs.slice(0, 4);
    const rest = wfs.slice(4).reduce((a, [, w]) => a + w.tokens, 0);
    const short = { tasks: "Task Generator", reviewer: "Reviewer", codex: "Codex", repair: "Repair", clusters: "Clusters", deepseek: "DeepSeek" };
    const tokSegs = [...top.map(([k, w]) => [k, w.tokens, `${short[k] || k} ${pct(w.tokens, T.tokens)}`]), ["rest", rest, `${wfs.length - 4} others`]];
    const tok = h(
      "div",
      { class: "rs-track rs-tok", role: "img", "aria-label": "Token share: " + tokSegs.map(([, n, l]) => `${l} (${mtok(n)})`).join(", ") },
      tokSegs.map(([k, n, l]) => h("i", { class: "rs-seg" + (k === "tasks" ? " hot" : ""), style: `--w:${(100 * n) / T.tokens}%;background:${COL[k] || "#6e7681"}`, title: `${l}: ${fmt(n)} tokens` }, n / T.tokens >= 0.2 ? l : ""))
    );
    const leg = segs => h("div", { class: "rs-leg", "aria-hidden": "true" }, segs.map(([c, l]) => h("span", {}, h("i", { style: `background:${c}` }), l)));
    const adSegs = [
      ["accepted by a person", A.humanVerified, "#3fb950"],
      ["accepted, no human signal", A.accepted - A.humanVerified, "#2ea04366"],
      ["rejected", A.rejected, "#f85149"],
      ["pending", A.pending, "#e3b341"],
      ["unknown", A.unknown, "#6e7681"],
    ];
    const ad = h(
      "div",
      { class: "rs-track", role: "img", "aria-label": `${A.items} outputs: ` + adSegs.map(([l, n]) => `${n} ${l}`).join(", ") },
      adSegs.map(([l, n, c]) => h("i", { class: "rs-seg", style: `--w:${(100 * n) / A.items}%;background:${c}`, title: `${n} ${l}` }, n / A.items >= 0.15 ? `${n} ${l}` : ""))
    );
    const tg = W.tasks;
    const call = h("p", { class: "rs-call" }, "Task Generator spent ", em(`${pct(tg.tokens, T.tokens)} of all tokens`), ` (${mtok(tg.tokens)}) for ${tg.merged} merged pull requests and ${tg.samples} samples. The other 14 workflows that ran shared ${mtok(T.tokens - tg.tokens)}.`);
    const body = h("div", { class: "rs" }, kpi, h("div", { class: "rs-bar" }, h("b", {}, "Tokens"), tok, leg(tokSegs.slice(1).map(([k, n, l]) => [COL[k] || "#6e7681", `${l} · ${mtok(n)}`]))), h("div", { class: "rs-bar" }, h("b", {}, `${A.items} outputs`), ad, leg(adSegs.map(([l, n, c]) => [c, `${n} ${l}`]))), call);
    const st = steps(body, 1, i => i && sfx("thud"));
    const paint = u => kpis.forEach(([n, f], i) => (kEls[i].textContent = f(Math.round(n * u))));
    let t0 = null,
      live = true,
      done = false;
    const el = h("section", { class: "slide ct g-fleet" }, head("Fleet results", ["A month of agents: ", em(`${A.accepted} outputs kept`)], `${fmt(T.runs)} runs, ${mtok(T.tokens)} tokens and ${fmt(T.minutes)} Actions minutes. Most of the spend went to one workflow.`), body, measured());
    return {
      id: "results",
      group: "fleet",
      notes: `What: The whole fleet for the window. Counters, then where the tokens went, then what happened to the ${A.items} outputs adoption tracking saw.\nWhy: Success rate and acceptance are different questions. ${A.accepted} outputs were kept, ${A.humanVerified} with a person's action on record; ${A.rejected} were rejected, mostly reports closed by the next day's report. And one workflow, Task Generator, used most of the tokens.\nWhen: Last slide of the fleet band; → isolates Task Generator's share. Measured: ${fmt(T.runs)} runs, ${fmt(T.success)} successful, ${fmt(T.tokens)} tokens, ${fmt(T.minutes)} Actions minutes, ${T.hours} hours of run time; adoption ${A.accepted} accepted (${A.humanVerified} human-verified), ${A.rejected} rejected, ${A.pending} pending, ${A.unknown} unknown, ${A.zeroTouch} zero-touch (gh aw logs and gh aw logs adoption, November 8 to December 7, 2026).`,
      el,
      ...st,
      enter: dir => {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        done = false;
        body.classList.remove("go");
        st.enter(dir);
        if (!live) (paint(1), body.classList.add("go"));
      },
      tick: t => {
        if (!live || done) return;
        if (t0 === null) (t0 = t), requestAnimationFrame(() => body.classList.add("go"));
        const u = Math.min(1, (t - t0) / 1400);
        paint(1 - (1 - u) ** 3);
        if (u >= 1) (done = true), sfx("chime");
      },
      still: () => (paint(1), body.classList.add("go"), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: `Between November 8 and December 7, 2026, 15 of the 16 agentic workflows ran ${fmt(T.runs)} times: ${fmt(T.success)} succeeded, using ${fmt(T.tokens)} tokens and ${fmt(T.minutes)} Actions minutes. Adoption tracking saw ${A.items} outputs: ${A.accepted} accepted (${A.humanVerified} with a person's action), ${A.rejected} rejected, ${A.pending} pending and ${A.unknown} unknown. Task Generator used ${pct(tg.tokens, T.tokens)} of the tokens (gh aw logs).` },
          table("Tokens by workflow (gh aw logs)", ["Workflow", "Runs", "Successful", "Tokens"], wfs.map(([, w]) => [w.name, w.runs, w.ok, w.tokens])),
        ],
      },
    };
  },
});
