// Timed cues on the deck's stepper and slide clock. Load after runtime.js.
(() => {
  const deck = window.CracktroDeck;

  function create(scenes, { el, describe, finishOnNext = false, render } = {}) {
    if (!Array.isArray(scenes) || !scenes.length) throw new Error("CracktroScenes: include at least the opening scene");
    if (typeof render !== "function") throw new Error("CracktroScenes: render must be a function");
    if (typeof finishOnNext !== "boolean") throw new Error("CracktroScenes: finishOnNext must be a boolean");
    const timeline = Array.from(scenes, (scene, step) => {
      if (!scene || typeof scene !== "object" || Array.isArray(scene)) throw new Error(`CracktroScenes: expected a cue map at step ${step}`);
      let end = 0;
      const cues = Object.entries(scene).map(([name, cue]) => {
        const { delay = 0, duration } = cue ?? {};
        if (!Number.isFinite(delay) || delay < 0 || !Number.isFinite(duration) || duration < 0 || !Number.isFinite(delay + duration))
          throw new Error(`CracktroScenes: step ${step} cue "${name}" needs finite nonnegative delay and duration`);
        end = Math.max(end, delay + duration);
        return { name, delay, duration };
      });
      return { cues, end };
    });

    let step, start, elapsed;
    function paint(time) {
      if (time === elapsed) return;
      elapsed = time;
      const progress = Object.create(null);
      for (const { name, delay, duration } of timeline[step].cues)
        progress[name] = time < delay ? 0 : duration === 0 ? 1 : Math.min(1, (time - delay) / duration);
      render(step, progress);
    }
    const finish = () => paint(timeline[step].end);
    const steps = deck.stepper(timeline.length - 1, {
      el, describe,
      onStep(i, total, { direction, instant }) {
        step = i;
        start = deck.now();
        elapsed = undefined;
        if (instant || direction < 0 || deck.reducedMotion()) finish();
        else paint(0);
      },
    });
    function remaining() {
      const { end } = timeline[step];
      if (elapsed === end || deck.reducedMotion()) return 0;
      return Math.max(0, end - Math.max(0, deck.now() - start));
    }
    return {
      ...steps,
      remaining,
      tick(t) {
        const { end } = timeline[step];
        if (elapsed === end) return;
        if (deck.reducedMotion()) finish();
        else paint(Math.max(0, Math.min(end, t - start)));
      },
      onNext() {
        if (finishOnNext && remaining() > 0) {
          finish();
          return true;
        }
        return steps.onNext();
      },
    };
  }

  window.CracktroScenes = { create };
})();
