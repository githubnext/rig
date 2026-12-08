// Rig: 506 measured workflow runs fly in from the dark and settle into a ring of thirty days around the name
window.CracktroDeck.slide({
  id: "title",
  css: `
    .ti-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ti-veil { position: absolute; inset: 0; background: radial-gradient(closest-side at 50% 50%, #0d1117f2 0, #0d1117c0 40%, #0d111700 72%); }
    .ti-sub { position: relative; line-height: 1.3; }
    .ti-cue { position: relative; margin-top: 18px; font: 500 24px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: #8b949e; }
  `,
  build: ({ h, letters, resetIndex, TITLE, DATA, measured, fmt }) => {
    resetIndex();
    const cv = h("canvas", { class: "ti-cv", width: 1920, height: 1080, "aria-hidden": "true" });
    const ctx = cv.getContext("2d");
    const runs = [];
    const days = DATA.daily.length;
    // Horizontal stretch keeps the centred text block clear of the ring.
    const SX = 1.85, SY = 0.94;
    DATA.daily.forEach(([, ok, fail], di) => {
      const n = ok + fail;
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + (2 * Math.PI * (di + (k + 0.5) / n)) / days;
        const r = 400 + (k % 5) * 15 + Math.floor(k / 5) * 4;
        const seed = Math.sin((di + 1) * 91.7 + k * 12.9) * 43758.5;
        const j = seed - Math.floor(seed);
        runs.push({ a, r, from: 1300 + j * 500, spin: (j - 0.5) * 1.4, delay: j * 900 + di * 22, ok: k < ok });
      }
    });
    const draw = u => {
      ctx.clearRect(0, 0, 1920, 1080);
      for (const p of runs) {
        const f = Math.max(0, Math.min(1, (u - p.delay) / 1500));
        const e = 1 - (1 - f) ** 3;
        const r = p.from + (p.r - p.from) * e,
          a = p.a + p.spin * (1 - e);
        ctx.globalAlpha = f === 0 ? 0 : p.ok ? 0.95 : 0.45;
        ctx.fillStyle = p.ok ? "#5fed83" : "#6e7681";
        ctx.beginPath();
        ctx.arc(960 + SX * r * Math.cos(a), 520 + SY * r * Math.sin(a), p.ok ? 5 : 4, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    let t0 = 0,
      done = false;
    const el = h(
      "section",
      { class: "slide ct g-title ct-title", role: "group", "aria-label": `Title: ${TITLE}. ${fmt(DATA.totals.runs)} agentic workflow runs over thirty days settle into a ring around the name; green dots succeeded, grey ones failed.` },
      cv,
      h("div", { class: "ti-veil", "aria-hidden": "true" }),
      h("div", { class: "kicker" }, "githubnext presents · a month of agentic workflows"),
      h("h1", {}, letters(TITLE, "l-grad")),
      h("p", { class: "ti-sub" }, "A TypeScript agent harness", h("br"), "whose ", h("em", {}, "own agents test, improve and repair it"), "."),
      h("div", { class: "ti-cue" }, "Press → to start"),
      measured("gh aw logs · one dot per run, clockwise by day · green = success")
    );
    const still = () => {
      draw(1e9);
      done = true;
    };
    return {
      id: "title",
      group: "title",
      notes:
        "What: The talk's title, Rig, inside a ring of every agentic workflow run in the window: one dot per run, clockwise from November 8 to December 7, green when it succeeded and grey when it failed.\nWhy: The ring is the talk in one picture: a small harness, a busy fleet of agents around it, and a lot of grey worth explaining.\nWhen: Open the talk here. Measured: 506 runs from gh aw logs, 209 successful, snapshot December 8, 2026.",
      el,
      enter() {
        t0 = 0;
        done = false;
        if (window.CracktroDeck.reducedMotion()) still();
      },
      tick(t) {
        if (done) return;
        if (window.CracktroDeck.reducedMotion()) return still();
        if (!t0) t0 = t;
        const u = t - t0;
        draw(u);
        if (u > 3000) done = true;
      },
      still,
    };
  },
});
