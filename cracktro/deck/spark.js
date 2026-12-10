// Interlude: two lines side by side; narrowing one job pulls its line taut, then a review hangs on both
window.CracktroDeck.slide({
  id: "spark",
  css: `
    .sp-fig { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; }
    .sp-svg { width: 100%; max-width: 1640px; height: auto; overflow: visible; }
    .sp-svg .panel { font: 600 30px var(--sans); fill: #9198a1; transition: fill .4s; }
    .sp-svg .peg { fill: #30363d; stroke: #9198a1; stroke-width: 3; }
    .sp-svg .pl { font: 500 24px var(--sans); fill: #c9d1d9; text-anchor: middle; }
    .sp-svg .line { fill: none; stroke: #6e7681; stroke-width: 4; stroke-linecap: round; transition: stroke .4s, stroke-width .4s; }
    .sp-svg .floor { stroke: #30363d; stroke-width: 2; stroke-dasharray: 6 8; }
    .sp-svg .wt rect { fill: #151b23; stroke: #9198a1; stroke-width: 2; }
    .sp-svg .wt text { font: 600 22px var(--sans); fill: #e6edf3; text-anchor: middle; }
    .sp-svg .wt, .sp-svg .out { opacity: 0; transition: opacity .5s; }
    .sp-svg .out { font: 500 25px var(--sans); fill: #c9d1d9; text-anchor: middle; }
    .sp-svg .out tspan.k { font-weight: 700; }
    .sp-fig[data-step="1"] .L .line, .sp-fig[data-step="2"] .L .line { stroke: var(--ac); stroke-width: 6; }
    .sp-fig[data-step="1"] .L .panel, .sp-fig[data-step="2"] .L .panel { fill: var(--ac); }
    .sp-fig[data-step="2"] .wt, .sp-fig[data-step="2"] .out { opacity: 1; transition-delay: .2s; }
    .sp-fig[data-step="2"] .L .wt rect { stroke: var(--ac); }
    .sp-fig[data-step="2"] .L .out tspan.k { fill: var(--ac); }
    @media (prefers-reduced-motion: reduce) { .sp-svg .line, .sp-svg .panel, .sp-svg .wt, .sp-svg .out { transition: none; } }
  `,
  build: ({ h, head, em, measured, steps }) => {
    const NS = "http://www.w3.org/2000/svg";
    const s = (tag, attrs = {}, ...kids) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      for (const c of kids) n.append(c);
      return n;
    };
    const Y = 120, FLOOR = 520, WH = 58, WW = 150;
    // Per step: sag of the line's lowest point below its pegs, for the narrow (L) and open (R) job.
    const SAG = [
      [150, 150],
      [6, 190],
      [30, FLOOR - WH - Y],
    ];
    const pegLabels = [
      [["task", "result"], ["task", "result"]],
      [["one file", "one job"], ["whole repo", "open brief"]],
      [["one file", "one job"], ["whole repo", "open brief"]],
    ];
    const panel = (cls, x0, x1, title, outKey, outRest) => {
      const mid = (x0 + x1) / 2;
      const line = s("path", { class: "line" });
      const p0 = s("text", { class: "pl", x: x0, y: Y - 34 });
      const p1 = s("text", { class: "pl", x: x1, y: Y - 34 });
      const wt = s("g", { class: "wt" }, s("rect", { x: -WW / 2, y: 0, width: WW, height: WH, rx: 8 }), s("text", { x: 0, y: 37 }, "a review"));
      const out = s("text", { class: "out", x: mid, y: FLOOR + 56 }, s("tspan", { class: "k" }, outKey), s("tspan", {}, outRest));
      const g = s("g", { class: cls },
        s("text", { class: "panel", x: mid, y: Y - 92, "text-anchor": "middle" }, title),
        line, wt,
        s("circle", { class: "peg", cx: x0, cy: Y, r: 12 }), s("circle", { class: "peg", cx: x1, cy: Y, r: 12 }),
        p0, p1, out);
      const set = (sag, labels) => {
        line.setAttribute("d", `M ${x0} ${Y} Q ${mid} ${Y + 2 * sag} ${x1} ${Y}`);
        wt.setAttribute("transform", `translate(${mid} ${Y + sag})`);
        p0.textContent = labels[0];
        p1.textContent = labels[1];
      };
      return { g, set, title: t => (g.querySelector(".panel").textContent = t) };
    };
    const L = panel("L", 110, 710, "", "Holds: ", "a small diff someone can check");
    const R = panel("R", 930, 1530, "", "On the floor: ", "a long report to read");
    const titles = [["Agent A", "Agent B"], ["Narrow job", "Open brief"], ["Narrow job", "Open brief"]];
    const svg = s("svg", { class: "sp-svg", viewBox: "0 -10 1640 620", "aria-hidden": "true" },
      s("line", { class: "floor", x1: 40, x2: 1600, y1: FLOOR, y2: FLOOR }), L.g, R.g);
    const fig = h("div", { class: "sp-fig", role: "img" }, svg);

    let cur = SAG[0].slice(), raf = 0;
    const draw = (sags, i) => {
      L.set(sags[0], pegLabels[i][0]);
      R.set(sags[1], pegLabels[i][1]);
    };
    const go = (i, animate) => {
      cancelAnimationFrame(raf);
      const from = cur.slice(), to = SAG[i];
      L.title(titles[i][0]);
      R.title(titles[i][1]);
      if (!animate) {
        cur = to.slice();
        return draw(cur, i);
      }
      const t0 = performance.now(), D = 900;
      const ease = u => 1 - Math.pow(1 - u, 3);
      const frame = now => {
        const u = ease(Math.min(1, (now - t0) / D));
        cur = from.map((f, k) => f + (to[k] - f) * u);
        draw(cur, i);
        if (u < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const ledes = [
      "Picture each agent as a line strung between a task and its result.",
      "Narrow the job to one file and one task and the line pulls taut; leave the brief open and it hangs slack.",
      "Hang a review on each: the taut line holds it up, the slack one lets it drop to the floor.",
    ];
    const header = head("Interlude · a working picture", ["Give each agent ", em("one file and one job")], ledes[0]);
    const lede = header.querySelector(".ct-lede");
    const describe = i => `Illustration, no data. ${ledes.slice(0, i + 1).join(" ")}`;
    let animate = false;
    const st = steps(fig, 2, i => {
      lede.textContent = ledes[i];
      fig.setAttribute("aria-label", describe(i));
      go(i, animate && !window.CracktroDeck.reducedMotion());
    });
    const el = h("section", { class: "slide ct g-spark" }, header, fig, measured("a metaphor for scope, not measured data", true));
    return {
      id: "spark",
      group: "spark",
      notes:
        "What: An interlude and an illustrative metaphor, not data. Two agents are lines between a task and a result. Step 1 narrows one job to one file and one task, and its line pulls taut while the open brief stays slack. Step 2 hangs a review on both: the taut line holds a small diff someone can check; the slack one drops a long report on the floor.\nWhy: It gives the audience one picture to carry into the bands: scope is what makes an agent's output checkable. It makes no claim about merge rates; the following bands show what the workflows actually produced.\nWhen: Between the setting band and Rig tests itself. Press → twice: first the taut and slack lines, then the review. Keep it short.",
      el,
      describe: i => describe(i),
      enter(dir) {
        animate = false;
        st.enter(dir);
        animate = true;
      },
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      reading: {
        blocks: [
          { type: "text", text: "Illustrative metaphor, no data. Two agents are drawn as lines strung between a task and its result. The narrow job (one file, one task) pulls its line taut; the open brief (whole repository) hangs slack. When a review is hung on each, the taut line holds a small diff someone can check, and the slack line drops a long report to read. The picture makes no claim about merge rates; the following bands show what the workflows actually produced." },
        ],
      },
      still() {
        animate = false;
        go(st.i, false);
        animate = true;
      },
    };
  },
});
