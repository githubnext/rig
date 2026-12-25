# 591 - Travel Rounded Reconciliation

```rig
import { agent, p, s } from "rig";

// Agent role: compare rounded travel distances without selecting a preferred source.
const reconcileDistances = agent({
  model: "small",
  instructions: p`Reconcile these synthetic travel distances in kilometres:
${p.bash("printf 'route,sourceA,sourceB\nHarbor-Hill,12.3,12.34\nPark-Museum,7.0,7.1\nAirport-Center,25.0,25.3\nLake-Station,8.25,\n'")}

Return one row per route. Preserve each reported value as a string, including trailing zeroes. Precision is its number of decimal places. For value v with d decimal places, its rounding interval is [v - 0.5*10^-d, v + 0.5*10^-d): lower bound included, upper bound excluded. Return exact decimal bounds as strings. Two intervals are compatible only when their intersection is nonempty: max(lower bounds) < min(upper bounds). Intervals that merely touch are conflicting. If either source is absent, use null for that entire source observation and status single-source. Do not select a winner or produce a resolved distance. Return only the declared output.`,
  output: s.object({
    rows: s.array(s.object({
      route: s.string,
      sourceA: s.nullable(s.object({
        value: s.string,
        precision: s.int,
        lowerBound: s.string,
        upperBound: s.string,
      })),
      sourceB: s.nullable(s.object({
        value: s.string,
        precision: s.int,
        lowerBound: s.string,
        upperBound: s.string,
      })),
      status: s.enum("compatible", "conflicting", "single-source"),
    })),
  }),
});

export default reconcileDistances;
```
