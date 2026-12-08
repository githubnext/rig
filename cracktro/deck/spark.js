// Interlude: a rig of lines, the taut ones carry load and the slack ones only flap
window.CracktroDeck.slide({
  id: "spark",
  css: `
    .sp { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; gap: 34px; padding: 0 220px; }
    .sp-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
    .sp p { position: relative; margin: 0; font: 700 74px/1.12 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; text-wrap: balance; }
    .sp p em { font-style: normal; color: var(--ac); }
    .sp .q { position: relative; font: 500 34px/1.35 var(--sans); color: #c9d1d9; max-width: 1180px; margin: 0 auto; text-wrap: balance; opacity: 0; translate: 0 16px; transition: opacity .8s 1.2s, translate .8s 1.2s; }
    .slide.active .sp .q { opacity: 1; translate: 0 0; }
    @media (prefers-reduced-motion: reduce) { .sp .q { transition: none; } }
  `,
  build: ({ h }) => {
    const cv = h("canvas", { class: "sp-cv", width: 1920, height: 1080, "aria-hidden": "true" });
    const ctx = cv.getContext("2d");
    // Lines from a mast at the top to the deck at the bottom; the taut ones are straight, the slack ones sway.
    const lines = Array.from({ length: 13 }, (_, i) => ({ x0: 960 + (i - 6) * 22, x1: 180 + i * 130, taut: i % 3 !== 1, ph: i * 1.7 }));
    const draw = t => {
      ctx.clearRect(0, 0, 1920, 1080);
      ctx.lineCap = "round";
      for (const l of lines) {
        ctx.beginPath();
        ctx.moveTo(l.x0, -20);
        const sway = l.taut ? 0 : Math.sin(t / 900 + l.ph) * 120;
        const mx = (l.x0 + l.x1) / 2 + sway,
          my = 560 + (l.taut ? 0 : 90 + Math.cos(t / 700 + l.ph) * 30);
        ctx.quadraticCurveTo(mx, my, l.x1, 1100);
        ctx.strokeStyle = l.taut ? "#ff9bce55" : "#6e768155";
        ctx.lineWidth = l.taut ? 3 : 2;
        ctx.stroke();
      }
    };
    let live = true;
    const el = h(
      "section",
      { class: "slide ct g-spark", role: "group", "aria-label": "Interlude: a rig of lines. The taut ones carry load; the slack ones sway." },
      cv,
      h("div", { class: "sp" }, h("p", {}, "A taut line ", h("em", {}, "carries the load"), ". A slack one only makes noise."), h("div", { class: "q" }, "Give an agent a narrow job and a short leash, and its work lands. Give it the whole sky, and it writes reports."))
    );
    return {
      id: "spark",
      group: "spark",
      notes:
        "What: An interlude. Lines run from a mast to the deck; the taut ones hold still, the slack ones sway.\nWhy: It is the talk's idea before any numbers: the agents scoped to one file and a small patch got merged, while the broad ones produced reports that were closed.\nWhen: Pause here before the workflow bands; no data on this slide.",
      el,
      enter() {
        live = !window.CracktroDeck.reducedMotion();
        draw(0);
      },
      tick(t) {
        if (live) draw(t);
      },
      still() {
        live = false;
        draw(0);
      },
    };
  },
});
