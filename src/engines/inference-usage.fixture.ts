import { runWorkflow, workflow } from "rig";
import type { InferenceUsage, WorkflowEvent } from "rig";

export async function inferenceUsage(body: () => Promise<unknown>): Promise<InferenceUsage | undefined> {
  const events: WorkflowEvent[] = [];
  await runWorkflow(workflow({ meta: { name: "usage", description: "usage" }, body }), { onEvent: (event) => events.push(event) });
  const done = events.find((event) => event.type === "run_done");
  return done?.type === "run_done" ? done.usage : undefined;
}
