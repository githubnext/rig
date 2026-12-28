# 593 - Language Budget Review

```rig
import { agent, p, s, workflow } from "rig";

const moduleSchema = s.object({ id: s.string, minutes: s.int, value: s.int });
const selection = s.object({ chosenIds: s.array(s.string), totalMinutes: s.int, totalValue: s.int });

// Agent role: propose a value-maximizing set of indivisible practice modules.
const proposer = agent({
  name: "module-proposer", model: "small",
  input: s.object({ modules: s.array(moduleSchema), budget: s.int }),
  output: selection,
  instructions: p`Choose a subset within the budget maximizing total value. Each module may be chosen at most once. Break value ties by the lexicographically smallest comma-joined list of sorted IDs. Return sorted IDs and exact totals.
${p.bash("printf '%s' 'Synthetic language practice measurements'")}`,
});

// Agent role: independently audit feasibility and optimality against all subsets.
const reviewer = agent({
  name: "selection-reviewer", model: "large",
  input: s.object({ modules: s.array(moduleSchema), budget: s.int, proposal: selection }),
  output: s.object({
    verdict: s.enum("optimal", "needs_revision"),
    betterAlternative: s.nullable(selection), evidence: s.array(s.string),
  }),
  instructions: p`Independently enumerate all subsets, including the empty set. Check the proposal's IDs, uniqueness, totals and budget. Maximize value; break ties by the lexicographically smallest comma-joined list of sorted IDs. Return needs_revision for any invalid or non-winning proposal, with the winning selection as betterAlternative; otherwise return optimal and null. Evidence must compare alternatives and explain why value-per-minute greedy can fail.`,
});

// Workflow role: propose a bounded selection and independently review it.
const languageBudgetReview = workflow({
  meta: { name: "language-budget-review", description: "Audit discrete language practice value maximization", phases: ["Propose", "Review"] },
  body: async ({ call, phase }) => {
    const modules = [
      { id: "A", minutes: 6, value: 12 },
      { id: "B", minutes: 5, value: 9 },
      { id: "C", minutes: 5, value: 9 },
    ];
    const budget = 10;
    phase("Propose");
    const proposal = await call(proposer, { modules, budget });
    if (!proposal) throw new Error("Proposal failed");
    phase("Review");
    const review = await call(reviewer, { modules, budget, proposal });
    if (!review) throw new Error("Review failed");
    return { ...proposal, reviewerVerdict: review.verdict, betterAlternative: review.betterAlternative, evidence: review.evidence };
  },
});
export default languageBudgetReview;
```
