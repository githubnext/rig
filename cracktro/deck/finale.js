// Coda: the interlude's rig returns; each next step, drawn from a measured gap, pulls one slack line taut
window.CracktroDeck.slide({
  id: "finale",
  css: `
    .fi { position: absolute; inset: 0; display: grid; align-content: center; gap: 30px; padding: 0 200px; }
    .fi-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
    .fi h2 { position: relative; margin: 0; font: 700 76px/1.08 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; text-wrap: balance; }
    .fi h2 em { font-style: normal; color: var(--ac); }
    .fi ol { position: relative; margin: 0; padding: 0; list-style: none; display: grid; gap: 14px; max-width: 1380px; }
    .fi li { display: grid; grid-template-columns: 56px 1fr; gap: 18px; align-items: baseline; padding: 14px 22px; border-radius: 14px; background: #0d1117d9; border: 1px solid #30363d; font: 500 28px/1.3 var(--sans); color: #6e7681; transition: color .4s, border-color .4s; }
    .fi li b { font: 800 30px var(--mono); color: #30363d; transition: color .4s; }
    .fi li small { display: block; font: 500 19px var(--mono); color: #6e7681; margin-top: 4px; }
    .fi li.on { color: #e6edf3; border-color: #ff9bce88; }
    .fi li.on b { color: #ff9bce; }
    .fi-link { position: relative; font: 500 24px var(--mono); color: #9198a1; }
    .fi-link a { color: var(--ac); }
    @media (prefers-reduced-motion: reduce) { .fi li, .fi li b { transition: none; } }
  `,
  build: ({ h, em, DATA, steps, sfx, fmt }) => {
    const { repair, reviewer } = DATA.wf;
    const T = DATA.totals;
    const next = [
      [`Let repair hand off what it cannot push`, `${repair.publishFail} pushes refused for want of the workflows permission; fallback-as-issue is false, so none reached the repository`],
      [`Review drafts, not merges`, `${reviewer.skipped} of ${reviewer.ran} reviews arrived after the merge; trigger on opened or on draft PRs`],
      [`Wire the hand-off`, `reports reached Copilot only when the maintainer assigned them: ${DATA.handoffs.length} times, ${DATA.handoffs.length} releases`],
      [`Schedule the sixteenth workflow`, `${T.defined} defined, ${T.ran} ran: the Gemini integration is dispatch-only and never ran; the other engines run daily`],
    ];
    const cv = h("canvas", { class: "fi-cv", width: 1920, height: 1080, "aria-hidden": "true" });
    const ctx = cv.getContext("2d");
    const lines = Array.from({ length: 13 }, (_, i) => ({ x0: 960 + (i - 6) * 22, x1: 180 + i * 130, slack: i % 3 === 1 ? 1 + ((i - 1) / 3) : 0, ph: i * 1.7 }));
    let shown = 0,
      pull = [0, 0, 0, 0, 0];
    const draw = t => {
      ctx.clearRect(0, 0, 1920, 1080);
      ctx.lineCap = "round";
      for (const l of lines) {
        const k = l.slack ? 1 - pull[l.slack] : 0;
        ctx.beginPath();
        ctx.moveTo(l.x0, -20);
        const sway = Math.sin(t / 900 + l.ph) * 120 * k;
        ctx.quadraticCurveTo((l.x0 + l.x1) / 2 + sway, 560 + (90 + Math.cos(t / 700 + l.ph) * 30) * k, l.x1, 1100);
        ctx.strokeStyle = k < 0.5 ? "#ff9bce40" : "#6e768140";
        ctx.lineWidth = k < 0.5 ? 3 : 2;
        ctx.stroke();
      }
    };
    const items = next.map(([a, b], i) => h("li", {}, h("b", {}, String(i + 1)), h("div", {}, a, h("small", {}, b))));
    const box = h(
      "div",
      { class: "fi" },
      h("h2", {}, `${fmt(T.runs)} runs taught one thing: `, em("tighten the lines")),
      h("ol", {}, items),
      h("div", { class: "fi-link" }, "Build your own: ", h("a", { href: "https://github.github.com/gh-aw/", target: "_blank", rel: "noopener" }, "github.github.com/gh-aw"))
    );
    const st = steps(box, next.length, i => {
      shown = i;
      items.forEach((li, k) => li.classList.toggle("on", k < i));
      if (i) sfx("chime");
    });
    let live = true,
      last = 0;
    const el = h("section", { class: "slide ct g-finale", role: "group", "aria-label": "Coda: four next steps, each from a measured gap. " + next.map(([a, b]) => `${a}: ${b}.`).join(" ") }, cv, box);
    return {
      id: "finale",
      group: "finale",
      notes: `What: The interlude's rig returns. Each → names one next step and pulls one slack line taut.\nWhy: Every step comes from a number already shown: refused repair pushes, reviews that arrived late, hand-offs that waited for a person, a dispatch-only workflow that never ran.\nWhen: Close the talk; four presses, then thanks. Measured: ${repair.publishFail} refused pushes, ${reviewer.skipped} of ${reviewer.ran} reviews dropped, ${DATA.handoffs.length} assigned reports, ${T.ran} of ${T.defined} workflows ran (gh aw logs, November 8 to December 7, 2026).`,
      el,
      ...st,
      enter: dir => {
        live = !window.CracktroDeck.reducedMotion();
        last = 0;
        st.enter(dir);
        pull = pull.map((_, k) => (k && k <= shown ? 1 : 0));
        draw(0);
      },
      tick: t => {
        const dt = last ? Math.min(64, t - last) : 16;
        last = t;
        pull = pull.map((p, k) => {
          const goal = k && k <= shown ? 1 : 0;
          return live ? p + (goal - p) * Math.min(1, dt / 260) : goal;
        });
        draw(live ? t : 0);
      },
      still: () => {
        live = false;
        shown = next.length;
        items.forEach(li => li.classList.add("on"));
        box.dataset.step = String(next.length);
        pull = pull.map((_, k) => (k ? 1 : 0));
        draw(0);
      },
      reading: {
        blocks: [{ type: "text", text: `What to change next, from the measurements: ${next.map(([a, b]) => `${a} (${b})`).join("; ")}. Agentic workflows documentation: https://github.github.com/gh-aw/.` }],
      },
    };
  },
});
