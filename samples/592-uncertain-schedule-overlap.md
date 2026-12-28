# 592 - Uncertain Schedule Overlap

```rig
import { agent, defineTool, p, s } from "rig";

const compareWindows = defineTool("compare_weather_windows", {
  description: "Compare all pairs of synthetic observer schedules using bounded endpoints.",
  parameters: s.object({}),
  handler: async () => {
    const windows = [
      { id: "rain", startMin: 0, startMax: 2, endMin: 8, endMax: 10 },
      { id: "wind", startMin: 3, startMax: 4, endMin: 9, endMax: 11 },
      { id: "cloud", startMin: 8, startMax: 10, endMin: 12, endMax: 14 },
      { id: "frost", startMin: 14, startMax: 15, endMin: 17, endMax: 18 },
    ];
    for (const w of windows) {
      if (!(w.startMin <= w.startMax && w.startMax < w.endMin && w.endMin <= w.endMax)) {
        throw new Error(`Invalid endpoint bounds for ${w.id}`);
      }
    }
    const pairs = [];
    for (let i = 0; i < windows.length; i++) {
      for (let j = i + 1; j < windows.length; j++) {
        const a = windows[i], b = windows[j];
        const possibleStart = Math.max(a.startMin, b.startMin);
        const possibleEnd = Math.min(a.endMax, b.endMax);
        const certainStart = Math.max(a.startMax, b.startMax);
        const certainEnd = Math.min(a.endMin, b.endMin);
        const status = certainStart < certainEnd ? "definitely-overlapping" as const
          : possibleStart < possibleEnd ? "possibly-overlapping" as const
          : "definitely-disjoint" as const;
        pairs.push({ a: a.id, b: b.id, possibleStart, possibleEnd, certainStart, certainEnd, status });
      }
    }
    return { windows, pairs };
  },
});

// Agent role: report all observer windows and their deterministic overlap classifications.
const report = agent({
  model: "small",
  tools: [compareWindows],
  instructions: p`Timeline: ${p.bash("printf 'Synthetic observer schedules use minutes from midnight.'")}
    Call compare_weather_windows once and return its complete result unchanged.
    Endpoint bounds are inclusive, independently selectable, and guarantee nonempty
    half-open windows [start,end). Touching endpoints never overlap. possibleStart
    and possibleEnd bound the union of possible pairwise intersections; certainStart
    and certainEnd bound the intersection common to every realization. A bound pair
    with start >= end denotes an empty intersection, not an interval to reorder.
    Report every pair, including definite, possible, and disjoint examples.`,
  output: s.object({
    windows: s.array(s.object({ id: s.string, startMin: s.int, startMax: s.int, endMin: s.int, endMax: s.int })),
    pairs: s.array(s.object({
      a: s.string, b: s.string, possibleStart: s.int, possibleEnd: s.int,
      certainStart: s.int, certainEnd: s.int,
      status: s.enum("definitely-overlapping", "possibly-overlapping", "definitely-disjoint"),
    })),
  }),
});

export default report;
```
