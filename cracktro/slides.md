# Rig slide list

Ordered slides of the Rig talk, linked by stable Id (`#<id>`), never by position. Format: one `###` section
`<Heading> {#<id>}` per slide, then `####` fields Notes (optional: `illustrative`), Summary, Keywords, Captions,
Reading (optional; `deck` when the slide supplies `reading.blocks`), Visualization (optional, agent-only).
Band headers are generated from `BANDS` in deck.js; they are listed too, with a Summary starting `Band header (<band>):`.
Add, remove or move a section together with its `deck/<id>.js` file and its `<script>` tag in index.html.

### Rig's own agents test, improve and repair it {#title}

#### Summary

Title slide: Rig is a TypeScript harness for typed agents whose own agentic workflows test it, improve it and repair it, and the talk asks what stops their runs from succeeding.

#### Keywords

rig, typed agents, agent harness, TypeScript, gh-aw, agentic workflows, run ring, test, improve, repair, success rate, unit chart

#### Captions

- Welcome! Today's story is Rig, a small TypeScript harness for typed agents. Before any code, what's this ring of dots around the name?
- Every dot is one agentic workflow run in Rig's own repository over the past month. No sample data, just the project's logs.
- So what are those runs actually doing to Rig?
- Sorted by job, three groups fall out: agents that test Rig, agents that improve it, and one that repairs failed workflows. The harness is its own first customer.
- Nice. And did they actually work?
- Fewer than half did. Count a run as a success only when it finishes cleanly, and most of the ring goes grey.
- What about the repair agent, the busiest one?
- It barely lights up, about one run in seven. Why is what the rest of this talk is about.

#### Reading

deck

#### Visualization

slide-type: title
analytical-intent: part-to-whole, comparison
narrative-pattern: reveal
techniques: unit-chart
composition: single
animation: morph, progressive-reveal
devices: direct-labels, highlight

#### Rank

total: 78.8
scores: thesis 2, arc 3, focus 2, encoding 2, evidence 2, voice 3, memorability 3
fingerprint: b9ff98c84681
rubric: 1
ranked: 2026-12-17
why: The ring makes one success in seven memorable, but the oversized name dwarfs the finding. Faint arcs make rates hard to compare, and the measured logs lack a Show evidence link.
fix: Use a directly labeled unit chart with three aligned rows and highlight Repair on the final reveal. Title: “Only 21 of 150 runs of Rig’s GitHub repair workflow finished cleanly.”

### What is Rig {#what-is-rig}

#### Summary

Band header (What is Rig): stop parsing prose. An illustrative mechanism contrasts a bare prompt's free text with a Rig agent's schema-checked value or clear error, then releases to the four chapters: install the skill, 13 of 16 workflows install Rig or may edit it, only a matching reply gets through, and programs grow without losing contracts.

#### Keywords

introduction, basics, overview, harness, typed agent, checked value, schema, structured output, illustrative mechanism

#### Captions

- Host: What does a bare prompt hand back to your code?
- Builder: Prose. Something like "Sure, looks like a bug", and now your code has to dig the answer out of a sentence. This is an illustrative shape, not a recorded run.
- Host: And the same request through Rig?
- Builder: It comes back as a Triage value that already passed its schema check. If the reply is still wrong after a repair, your code gets an error, never a guess. That orange box is the whole point.
- Host: So where does this part go from here?
- Builder: Four chapters. You install the instructions and get the harness; 13 of 16 workflows in this repository install Rig or may edit it; only a reply that matches the declared shape reaches your code; and a program can grow while every contract still holds.

#### Reading

[
  {
    "type": "text",
    "text": "Stop parsing prose. A labelled illustrative mechanism, not a measured run, sets two calls side by side. A bare prompt, triage issue #42, returns free text such as Sure, looks like a bug, which code must parse. The same issue through a Rig agent returns a Triage value that passed its schema check, or a clear error after a repair attempt; the accented box marks that checked value. The release lists the four chapters in order: “Install the instructions. Get the harness.”; “13 of 16 workflows install Rig or may edit it”; “Only a reply that matches reaches your code”; and “Grow the program. Keep every contract.” The source line says these are illustrative shapes, not recorded output, and that measured evidence lives in each chapter."
  }
]

#### Visualization

slide-type: header
analytical-intent: comparison
narrative-pattern: contrast
techniques: custom:illustrative-call-contrast
composition: single
animation: progressive-reveal
devices: annotation, highlight, direct-labels

#### Rank

total: 84.8
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 2
fingerprint: d8520502553a
rubric: 1
ranked: 2026-12-17
why: The same issue yields prose or a checked Triage value. The four chapter cards compete with that contrast and introduce a count before its source.
fix: “Rig returns a checked triage result or an error” — use juxtaposition and fade the chapter cards until the error path lands.

### Install the instructions. Get the harness. {#rig-skill}

#### Summary

Rig distributes construction guidance and executable harness code together as an agent skill. A coding agent reads the instructions, writes a program and launches it through the bundled runtime; SDK dependencies and engine access are provisioned separately.

#### Keywords

agent skill, gh skill install, SKILL.md, focused references, run.ts, launcher, harness, coding agent, samples

#### Captions

- A checked value sounds useful. How does a coding agent learn to build one?
- Give it the skill. The entry point routes it to the guidance for this task, rather than asking it to digest the whole reference library.
- And after it has written a program, is that where the documentation stops?
- No. The manual ships with the machine. The launcher and the code that checks the answer arrive together. This sketch leaves the program body out; the next example will show the actual contract.
- Does that install make the environment ready to call a model?
- It copies files, not dependencies or credentials. Provision those separately. Now, who uses that same skill in this repository?

#### Reading

deck

#### Visualization

slide-type: diagram
analytical-intent: flow
narrative-pattern: journey, reveal
techniques: custom:skill-folder-trace, code-listing
composition: single
animation: progressive-reveal
devices: highlight, evidence-drill

#### Rank

total: 89.4
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 3, voice 3, memorability 3
fingerprint: c9441f1b0ea0
rubric: 1
ranked: 2026-12-17
why: The manual and machine payoff makes the bundle memorable, but the installed-folder outline encloses review.ts even though the agent writes it elsewhere.
fix: “One skill installs both guidance and runtime” — use a flow diagram with separate folder and workspace boundaries for review.ts.

### 13 of 16 workflows install Rig or may edit it {#rig-in-workflows}

#### Summary

The agents in Rig's own repository are Rig users: most of its agentic workflows install the Rig skill the way any user would, and a few more list Rig's files in their pull-request allow-lists.

#### Keywords

skill install, skills frontmatter, gh skill install, allowed-files, safe outputs, workflow frontmatter, run_rig, launcher, dogfooding, unit chart

#### Captions

- So who actually installs that skill?
- Start with every workflow in this repository, one tile each, names only. Before I sort them, guess how many touch Rig at all.
- Which ones install it?
- Ten. Seven list it under skills in their frontmatter, three run gh skill install. Three more never install it, but their pull-request allow-lists name Rig's own files, so they may edit it.
- So the blank in the title is thirteen?
- Thirteen of sixteen, by configuration. And five of those installers are Rig testing itself: each runs a three-judge test through a different engine adapter. Rig's own agents are its users, so what do they actually write?

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole, comparison
narrative-pattern: reveal, transformation
techniques: unit-chart, big-number
composition: single
animation: morph, progressive-reveal
devices: predict-reveal, direct-labels, highlight, perspective, evidence-drill

#### Rank

total: 92.4
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 3, voice 2, memorability 3
fingerprint: a2bd657b2925
rubric: 1
ranked: 2026-12-17
why: Sorting named tiles rewards the prediction, and the pinned configuration count is explicit. Calling all 13 users blurs permission to edit with installation.
fix: “10 of 16 workflows install Rig; five use it to test itself” — use a predict-reveal unit chart and bracket the five tests within the installers.

### Only a reply that matches reaches your code {#rig-agent}

#### Summary

A Rig agent declares an output schema, and Rig checks every model reply against it: a reply that is not JSON or breaks the schema throws an AgentError, and only a matching reply comes back as a typed value; repair() can re-ask up to maxTurns before throwing.

#### Keywords

agent(), s.object, s.enum, output schema, analyzeResponse, AgentError, invalid JSON, validation failed, repair, maxTurns, typed value

#### Captions

- So what does a Rig program look like?
- One file. The part that matters is the output block: that is the promise the model has to keep before anything comes back.
- Watch three replies hit it. Chatty prose bounces. Valid JSON with a made-up risk level bounces too. Only the third one gets through, and that's the one your code ever sees.
- Note what it checks: shape, not truth. Rig can't tell you the risk is right, only that it's one you planned for. Repair just buys a few more tries.

#### Reading

deck

#### Visualization

slide-type: code
analytical-intent: flow
narrative-pattern: contrast
techniques: code-listing, flow-diagram
composition: juxtaposed
animation: progressive-reveal
devices: highlight, evidence-drill

#### Rank

total: 90.9
scores: thesis 3, arc 3, focus 1, encoding 3, evidence 3, voice 3, memorability 3
fingerprint: a668c1805bf6
rubric: 1
ranked: 2026-12-17
why: Rejecting valid JSON with an invalid risk makes shape versus truth click, but the full program, diagnostics and retry note crowd the decisive enum comparison.
fix: “Rig rejects valid JSON when risk falls outside your enum” — use progressive reveal and highlight severe beside the allowed values; move full errors to an evidence drill.

### Grow the program. Keep every contract. {#rig-parts}

#### Summary

As a Rig program grows from one agent into a workflow with delegated specialists, addons and a chosen engine, every agent keeps its own typed input and schema-checked output, so composition adds capability without removing a check.

#### Keywords

s.*, schema helpers, prompt intents, p.bash, subagents, workflow, call, pipeline, parallel, addons, steering, engines, defineTool, samples

#### Captions

- Once one agent is not enough, what changes in how you build?
- Less than you might expect. The orchestration is ordinary TypeScript you already know, and a specialist is offered to the model, not wired in by hand.
- Doesn't all that machinery dilute the guarantee you started with?
- That is the surprise: the guarantee grows with the program. A bad reply is caught at the agent that produced it, before it can poison the next step. Let's earn that, one runnable program at a time.

#### Reading

deck

#### Visualization

slide-type: diagram
analytical-intent: hierarchy
narrative-pattern: accumulation, reveal
techniques: illustration
composition: single
animation: progressive-reveal, morph
devices: annotation, direct-labels, highlight

#### Rank

total: 81.8
scores: thesis 3, arc 2, focus 3, encoding 2, evidence 3, voice 2, memorability 2
fingerprint: b7dc6fb8d27d
rubric: 1
ranked: 2026-12-17
why: Repeated ports suggest a shared rule, but their labels disappear and the detached specialist leaves the narrated failure boundary hard to locate.
fix: “Each agent catches malformed replies before the next call” — use a flow diagram with a dashed delegation link and highlight one failed output at its port.

### Know what's guaranteed {#rig-samples}

#### Summary

Band header (samples): each catalog sample adds one capability and marks a boundary. A declared output schema guarantees a matching value or an error, and explicit awaits guarantee order; prompt intents and registered specialists only request shell work and specialist calls from the model and engine. The samples declare different schemas, and a prompt-only form declares none.

#### Keywords

samples, catalog, guarantee, request, output schema, validation, prompt intents, p.bash, specialist, agents, await, delegation, boundary

#### Captions

- Host: Three samples, three new capabilities. Which parts can my code actually count on?
- Builder: Start with the output schema. A reply that fits comes back as a value; one that doesn't throws. What it can't promise is that the review is right.
- Host: And asking for git diff?
- Builder: Rig writes that request into the prompt. Whether git ever runs is up to the engine's tools and permissions.
- Host: Then specialists. If I list a researcher, does it get called?
- Builder: Only if the model chooses. Await it yourself and research comes first, every time. The await is your code's promise; the agents list is the model's choice.

#### Reading

[
  {
    "type": "text",
    "text": "Each catalog sample adds one capability, and the ledger sorts what it declares into what the program can count on and what it only asks the model or engine to do. The third row is the peak: the same researcher and planner appear in both columns. The release keeps the ledger and adds the three chapter headings. Sources: 02-review-git-diff (TypeScript and Markdown), src/samples/36-subagent-delegation.ts, and skills/rig/rig.ts at a pinned commit; an illustrative mechanism, not a measured run. A matching shape does not make a review correct."
  },
  {
    "type": "table",
    "caption": "Guaranteed versus only requested",
    "columns": [
      "Sample",
      "Guaranteed",
      "Only requested"
    ],
    "rows": [
      [
        "Declare a shape (sample 02, TypeScript)",
        "output: s.object(…) returns a matching value or throws an error",
        "a correct review"
      ],
      [
        "Add context (sample 02, Markdown)",
        "p.bash(\"git diff --stat\") becomes an instruction in the prompt",
        "git diff runs, if the engine's tools and permissions allow"
      ],
      [
        "Add a specialist (sample 36, TypeScript)",
        "await researcher(…) completes before the planner receives research",
        "agents: { researcher, planner } lets the model call either specialist, or neither"
      ]
    ]
  }
]

#### Visualization

slide-type: header
analytical-intent: comparison
narrative-pattern: contrast, reveal
techniques: table, custom:guarantee-ledger
composition: single
animation: progressive-reveal
devices: direct-labels, highlight, evidence-drill

#### Rank

total: 63.6
scores: thesis 2, arc 2, focus 1, encoding 2, evidence 3, voice 2, memorability 1
fingerprint: eae7142c4f97
rubric: 1
ranked: 2026-12-17
why: The ledger previews all three lessons twice, with navigation and repeated titles competing for space. The distinction between registering and calling a specialist gets buried.
fix: “Trust the review’s shape, not its verdict” — Use a two-column comparison table with one highlighted row at a time; drop the duplicate lesson titles.

### Declare the shape. Get checked data. {#sample-contract}

#### Summary

A runnable adaptation of catalog sample 02 traces its output schema to a checked review result; a reply with a string where an optional number belongs throws instead of returning unchecked data. Shape validation does not establish review correctness.

#### Keywords

agent, s.object, s.array, s.optional, s.number, s.string, typed input, typed output, await, reviewDiff, sample 02, AgentError, validation

#### Captions

- Where would you start if another part of your program needs to consume the answer?
- With the output contract. When the reply matches, await gives the caller an object, and the summary is ready to use.
- What if the model writes a word where a line number should be?
- That reply never becomes the result. Without repair installed, the call throws a validation error. Optional means you can leave the line out, not change its type.
- So the shape is checked, but the review could still be wrong?
- Exactly. Now let's replace that literal diff with a request for real workspace context.

#### Reading

deck

#### Visualization

slide-type: code
analytical-intent: flow
narrative-pattern: contrast, reveal
techniques: code-listing, custom:checked-return
composition: juxtaposed
animation: progressive-reveal
devices: evidence-drill

#### Rank

total: 89.4
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 3, voice 3, memorability 3
fingerprint: b75d86ae7076
rubric: 1
ranked: 2026-12-17
why: The optional line number makes a memorable failure case, but the passing reply has no findings, so readers cannot compare the same field directly.
fix: “An optional line number still has to be a number” — Use juxtaposed code listings with aligned highlights on 12 and "twelve" in otherwise identical findings.

### Request shell work without running it {#sample-intents}

#### Summary

Catalog sample 02 puts p.bash requests inside one runnable prompt template. Rig renders those intents into prompt instructions; execution belongs to the engine's tools and permissions, not template construction. This prompt-only program declares no output schema.

#### Keywords

p, prompt template, p.bash, intent, request, execution boundary, permissions, Markdown, sample 02, git diff

#### Captions

- How does the reviewer get the state of the workspace?
- The catalog's prompt-only form asks for git diff and git status. Watch the first request leave the program as words, not as command output.
- Does the template run those commands itself?
- No. That is the boundary: the template requests; the engine's tools execute, if allowed. There is no local shell hidden inside the interpolation. And unlike the previous checked contract, this tiny form declares no output schema.

#### Reading

deck

#### Visualization

slide-type: code
analytical-intent: flow
narrative-pattern: transformation
techniques: custom:request-execution-boundary, code-listing
composition: juxtaposed
animation: progressive-reveal
devices: annotation, direct-labels, evidence-drill

#### Rank

total: 80.3
scores: thesis 2, arc 3, focus 2, encoding 2, evidence 3, voice 2, memorability 3
fingerprint: f3c73ae93009
rubric: 1
ranked: 2026-12-17
why: Seeing git diff turn into words clarifies p.bash, but the title suggests no execution at all and the single arrow suggests an inevitable tool call.
fix: “p.bash writes a request; the engine may run it” — Use a branching flow diagram with direct labels for tool execution and no execution.

### Await research when order matters. {#sample-compose}

#### Summary

A runnable adaptation of TypeScript catalog sample 36 shares the same typed researcher and planner between optional model-driven delegation and explicit awaited calls. Registering specialists makes them available; awaiting research before passing its result to the planner makes that successful handoff a prerequisite.

#### Keywords

agents, researcher, planner, subagent, delegation, composition, await, prerequisite, checked result, sample 36, TypeScript

#### Captions

- Host: The template requests context. Who decides whether a specialist gets called?
- Builder: Here are the same researcher and planner in both views. Registering them gives the root model a choice of tools, not an obligation to call either one.
- Host: But what if planning needs the research result?
- Builder: Follow that result through the explicit await. The researcher must return successfully before its object reaches the planner. If research throws, the sequence stops there.
- Host: So naming a specialist doesn't make it a prerequisite?
- Builder: Exactly. Available is not required. Use delegation for optional help, and ordinary TypeScript when that handoff must happen first.

#### Reading

deck

#### Visualization

slide-type: code
analytical-intent: comparison
narrative-pattern: contrast, reveal
techniques: code-listing, custom:optional-required-handoff
composition: juxtaposed
animation: progressive-reveal
devices: highlight, direct-labels, evidence-drill
continuity: The band keeps runnable catalog code visible; this release contrasts two call sites over identical shared definitions, rather than repeating the previous intent-to-execution boundary.

#### Rank

total: 71.2
scores: thesis 3, arc 2, focus 1, encoding 2, evidence 2, voice 3, memorability 2
fingerprint: f08196f277fe
rubric: 1
ranked: 2026-12-17
why: Shared definitions dominate the first frame and shrink the decisive call sites. Only the narration explains that failed research stops planning.
fix: “Use await to block planning until research succeeds” — Juxtapose the two call sites, highlight the shared result, and annotate the stopping point on error.

### The setting {#the-setting}

#### Summary

Band header (The setting): a run count is not a verdict. One scale of downloaded runs splits into three disjoint parts: one repair workflow with few successful conclusions, every other workflow, and the accented runs that failed at the CLI install step before any agent started. A muted coda names the manual-only workflow that sits outside the count.

#### Keywords

context, run count, denominator, decomposition, repair loop, failure stage, CLI outage, manual dispatch, inventory, proportional bars

#### Captions

- Host: Does a busy fleet mean its automation is working?
- Builder: Not by itself. Here are 506 downloaded runs with artifacts on one scale. Watch what that one number is made of.
- Host: Where do the runs go?
- Builder: Almost a third, 150, are one repair workflow, and only 21 of those ended in a successful run conclusion. That's one in seven, and even those aren't verified repairs.
- Host: And the rest?
- Builder: 266 come from the 14 other workflows that ran. That leaves 90, nearly a fifth of the total, that failed installing the Copilot CLI in the first two weeks. None of them ever reached an agent, yet every one counts as activity.
- Host: So what does 506 really say?
- Builder: It hides at least 90 runs with no agent and 129 repair runs without a success, and it can't see the manual-only Gemini test at all, because nobody started it. The next three chapters open each of those.

#### Reading

[
  {
    "type": "text",
    "text": "A run count is not a verdict. Bars on one scale start with 506 downloaded workflow runs with artifacts, not every Actions run. They split into three disjoint parts that sum to 506, each drawn where the previous one ends. Action Failure Repair has 150 runs, 30 percent of the total; 21 ended in a successful run conclusion, which is not a verified repair. The 14 other workflows that ran account for 266 runs, 53 percent, excluding the Copilot CLI install failures. The accented peak is the last 90 runs, 18 percent: they failed at the Install GitHub Copilot CLI step across 8 workflows, none of them Repair, during the first 14 days, so no agent started. The release reads: 506 runs hide at least 90 that never reached an agent and 129 repair runs without a success. A muted coda adds what the count cannot show: the Gemini integration test, 1 of 16 workflows, is manual dispatch only and had 0 runs. Three chapter cards then appear, each level with the part it opens: “15 of 16 workflows ran; nobody started the 16th” beside the total, “One repair loop outran every other workflow” beside Repair, and “90 runs failed before any agent started” beside the 90. Sources: gh aw logs and workflow frontmatter, November 8 to December 7, 2026 UTC; snapshot December 8, 2026. Show evidence opens the downloaded-run denominator, outage count and repair subset; each chapter provides its own detailed evidence."
  }
]

#### Visualization

slide-type: header
analytical-intent: part-to-whole
narrative-pattern: contextualization, reveal
techniques: bar-chart, custom:proportional-decomposition
composition: single
animation: progressive-reveal
devices: annotation, direct-labels, highlight, evidence-drill

#### Rank

total: 65.2
scores: thesis 3, arc 2, focus 1, encoding 2, evidence 2, voice 2, memorability 1
fingerprint: c72ae081d369
rubric: 1
ranked: 2026-12-17
why: The header gives away all three reveals. Splitting 506 by workflow and failure stage at once makes it hard to see that the 90 came from the other workflows.
fix: “506 runs don’t mean 506 agent starts” — use a single stacked bar with direct labels, highlighting only the 90 known installation failures.

### One repair loop outran every other workflow {#context}

#### Summary

One repair loop ran about three times as often as the next workflow, 29.6% of the downloaded workflow runs, yet only 21 of its 150 runs succeeded: activity is not impact.

#### Keywords

runs, repair, denominator, unit chart, workflow volume, gh aw logs, show evidence

#### Captions

- How busy was the fleet?
- We downloaded 506 runs with artifacts, one cell each, one row per workflow. That's the denominator here, not every Actions run.
- Which workflow was busiest?
- Action Failure Repair, in green: 29.6 percent of downloaded runs, about three times the next workflow, the Skills Reviewer.
- All that repair activity. Did it work?
- Mostly not. Only 21 of those 150 runs succeeded. Busy isn't fixed. First, let's see the outage that shaped this month.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: ranking, part-to-whole
narrative-pattern: contextualization, reveal
techniques: unit-chart, big-number
composition: single
animation: progressive-reveal
devices: highlight, direct-labels, perspective, evidence-drill

#### Rank

total: 71.2
scores: thesis 2, arc 2, focus 2, encoding 2, evidence 3, voice 2, memorability 2
fingerprint: 2e99482fc909
rubric: 1
ranked: 2026-12-17
why: The ranked rows show volume well, but the giant 29.6% overshadows the surprise: only 21 runs succeeded. A successful run still doesn’t prove a fix.
fix: “Repair ran 150 times but logged only 21 successes” — use a progressive unit-chart reveal to highlight those 21 cells in the longest row.

### 90 runs failed before any agent started {#outage}

#### Summary

An install step, not the agents, failed most runs in the window's first two weeks, so every later success rate carries that outage and the recovery that followed is not a like-for-like gain.

#### Keywords

outage, CLI install failure, Install GitHub Copilot CLI, runs per day, success rate, recovery, stacked bar, timeline, gh aw logs, show evidence, Codex

#### Captions

- Host: Why is the start of the window almost all failures?
- Builder: Ninety runs never reached the agent. The install step broke first.
- Host: So nothing we built was even being tested?
- Builder: Only Codex, because it ships its own CLI. That is the one success you see each day.
- Host: Then when I quote a success rate later, what am I quoting?
- Builder: A month with that hole in it. The rebound is real, but new workflows arrived at the same time, so don't read it as us getting better.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: temporal, comparison
narrative-pattern: anomaly
techniques: stacked-bar, timeline, big-number
composition: single
animation: progressive-reveal
devices: annotation, highlight, direct-labels, evidence-drill

#### Rank

total: 87.9
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 3
fingerprint: 64314feb7b1d
rubric: 1
ranked: 2026-12-17
why: The orange streak and lone daily Codex success make the install failure memorable. The narration implies only Codex was tested, though 34 other failures remain unexplained.
fix: “CLI installation stopped 90 of the first 138 runs” — directly label the other 34 failures on the stacked timeline and describe Codex as the only daily success.

### 15 of 16 workflows ran; nobody started the 16th {#inventory}

#### Summary

Rig's sixteen agentic workflows do three jobs, improving Rig, running the repository and testing Rig; every scheduled and event-driven one started in the month, and the one idle workflow is a manual-only test nobody dispatched.

#### Keywords

inventory, workflows, jobs, triggers, engines, Codex, Copilot, DeepSeek, Pi, Gemini, idle, manual dispatch

#### Captions

- Who is actually in this fleet?
- Half of it tests Rig, five of those running the same skill test on different engines. The rest try to improve Rig or keep the repository running.
- So does anything start them, or do they wait for us?
- Fourteen start themselves, on a clock or a pull request, and every one of them fired. The Gemini test needs someone to start it and nobody did, so if its result matters, it needs a schedule or an owner.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: temporal, comparison
narrative-pattern: overview-to-detail, anomaly
techniques: calendar-heatmap, small-multiples
composition: juxtaposed
animation: progressive-reveal
devices: highlight, annotation, direct-labels, predict-reveal, evidence-drill

#### Rank

total: 71.2
scores: thesis 3, arc 2, focus 1, encoding 2, evidence 2, voice 3, memorability 2
fingerprint: a10ea10d3541
rubric: 1
ranked: 2026-12-17
why: Sixteen calendars and trigger tags crowd out the telling comparison across columns: both workflows need a person, yet Release ran seven times and Gemini never ran.
fix: “Nobody triggered the manual Gemini test” — use paired calendar small multiples for Gemini and Release, with the 14 automatic workflows summarized in one line.

### Give each agent one file and one job {#spark}

#### Notes

illustrative

#### Summary

Interlude, illustrative: picture each agent as a line between a task and its result; a narrow job pulls it taut enough to hold a review, an open brief leaves it slack.

#### Keywords

interlude, metaphor, rigging, scope, focus, review, illustrative

#### Captions

- Before the numbers, one picture to carry through the talk. It is a metaphor, not data.
- Narrow the job and the line goes taut. Hang a review on it and it holds; the open brief drops its report on the floor. The next bands check whether the real runs look like this.

#### Reading

deck

#### Visualization

slide-type: concept
techniques: illustration
composition: juxtaposed
animation: staged-transition
devices: direct-labels, highlight, annotation

#### Rank

total: 73.7
scores: thesis 3, arc 1, focus 2, encoding 2, evidence -, voice 3, memorability 3
fingerprint: de1baaf3645c
rubric: 1
ranked: 2026-12-17
why: Both outcomes are printed before the briefs are revealed, so the falling review is memorable but the second step only explains a verdict we already know.
fix: “Give each Rig agent one file and one review task” — use a staged transition: label the scopes first, hang identical reviews on the lines, then reveal the diff and report as the slack line hits the floor.

### Rig tests itself {#rig-tests-itself}

#### Summary

Band header (Rig tests itself): a green check isn't a read receipt. A staircase places each chapter at the strongest signal it shows: plain Node checks, filed issues (2 of 32 benchmark runs filed one, neither with a comparison), and a maintainer's action on 2 of 14 tracked sample reports. None of those signals proves readership.

#### Keywords

tests, integration tests, engines, benchmarks, reports, filed issues, maintainer action, evidence staircase

#### Captions

- Host: Does a green check tell us anyone read the result?
- Builder: No. Start on the lowest stair: plain Node checks one fixture across engines. That establishes a test result, not a reader.
- Host: And the middle stair?
- Builder: Output. Only 2 of 32 benchmark runs filed an issue, and neither issue holds a comparison. The digests were filed too, whether anyone opened them or not. Filing proves delivery.
- Host: So what makes Human action the peak?
- Builder: A maintainer marked 2 of 14 tracked sample reports completed. That's a stronger signal than delivery, but even that action isn't a read receipt. Keep that gap in mind as we open the integration test.

#### Reading

[
  {
    "type": "text",
    "text": "The staircase places each chapter at the strongest evidence it shows; stair heights order signal types, not quantities. Check: Models vote; code judges the test, and One fixture, four engines: only Codex ran green from day one, use plain Node checks on the same fixture. Output: a strip of 32 benchmark runs marks the 2 that filed an issue; neither issue contains a comparison. Its evidence lists 14 CLI-install failures, issues 896 and 901, and 30 runs without a benchmark issue. The chapters are The agent exited cleanly. No report followed, and Filing is proven. Reading is unknown. Human action is the accented peak: a strip of 14 tracked sample reports marks the 2 a maintainer closed as completed, under the chapter A person got to 2 of 14 tracked reports first. Source: gh aw logs adoption, November 24 to December 7, 2026 UTC, snapshot December 8; earlier reports are outside this denominator. The release adds: closing an issue, by bot or by hand, doesn't prove it was read. Overall sources: gh aw logs, Actions and issues, November 8 to December 7, 2026 UTC."
  }
]

#### Visualization

slide-type: header
narrative-pattern: contrast
techniques: custom:evidence-staircase, unit-chart
composition: single
animation: progressive-reveal
devices: direct-labels, highlight, evidence-drill

#### Rank

total: 68.2
scores: thesis 3, arc 2, focus 1, encoding 2, evidence 2, voice 2, memorability 2
fingerprint: 6c1116c8ad00
rubric: 1
ranked: 2026-12-17
why: The staircase makes the evidence hierarchy clear, but five chapter links compete with the two counts and send readers from chapter 21 back to 20.
fix: “Rig can verify a test pass, not a reader” — use a progressive-reveal staircase with one directly labelled example per step and move navigation below it.

### Models vote; code judges the test {#run-flow}

#### Summary

In Rig's integration test the models only press run and vote: Rig's code counts the three judges' votes, the driver saves the result and a plain Node post-step decides pass or fail, so no model grades the test.

#### Keywords

integration test, three judges, run_rig, driver, result.json, post-step, assert, noop, read-only, Copilot SDK, budget.spent, majority verdict, boundary map

#### Captions

- Host: Rig is a model harness. So who decides whether its test passed?
- Builder: Not a model. The agent is one, but it only presses run, once, with the fixture unchanged.
- Host: Then where do the models get a say?
- Builder: Three small judges each cast one vote. Rig's code counts them, and the driver writes the file.
- Host: And the agent's own answer?
- Builder: Cut off. A plain Node step reads the file and decides. The one hollow ✕ is a day the agent crashed before Node could check.

#### Reading

deck

#### Visualization

slide-type: diagram
analytical-intent: flow
narrative-pattern: reveal
techniques: flow-diagram, swimlane, unit-chart
composition: sequential
animation: progressive-reveal
devices: highlight, annotation, direct-labels, evidence-drill

#### Rank

total: 86.4
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 3, voice 2, memorability 3
fingerprint: f78ccd180d33
rubric: 1
ranked: 2026-12-17
why: The crossed-out reply makes the trust boundary memorable. Tiny threshold text and a separate run history distract from what Node actually checks.
fix: “Node checks result.json, not the agent’s reply” — use a swimlane with the vote threshold beside the file and highlight only the path into Node.

### One fixture, four engines: only Codex ran green from day one {#engine-race}

#### Summary

The same integration test on four engines isolates the engine: identical fixtures and asserts mean a red lane is an engine or harness problem.

#### Keywords

engine comparison, Codex, Copilot SDK, DeepSeek, Pi, pass rate, race, lanes

#### Captions

- What happens when four engines take the same test?
- Only Codex stayed green from the start. The others went red through the outage, and Pi kept failing at the asserts.
- So Rig was not the problem?
- The fixture and checks are identical, so a red lane points at the engine or harness.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: comparison, temporal
narrative-pattern: contrast
techniques: calendar-heatmap, small-multiples
composition: juxtaposed
animation: progressive-reveal
devices: direct-labels, evidence-drill

#### Rank

total: 68.2
scores: thesis 2, arc 2, focus 3, encoding 2, evidence 2, voice 1, memorability 2
fingerprint: 6f64318e3439
rubric: 1
ranked: 2026-12-17
why: The first fortnight stands out, but 30 daily cells sit beside 31 Codex runs. The narration implies the shared fixture rules out Rig without showing failure causes.
fix: “Only Codex passed on each of the first 14 days” — use calendar-heatmap small multiples with separate labels for daily last results and all-run totals.

### The agent exited cleanly. No report followed. {#decomp-bench}

#### Summary

The decomposition benchmark separates three signals: an agent can exit cleanly without filing its report, and a filed report can still contain no comparison.

#### Keywords

decomposition benchmark, missing terminal safe output, Actions artifacts, manual dispatch, report, exit code, show evidence

#### Captions

- After the CLI outage, did the benchmark finally give us a winner?
- The two issues tell us why it couldn't: one hit a TLS error; the other never picked a task.
- Then the agent driver returned zero on all 16 later runs, but the expected output never arrived. What did Actions count?
- It marked those workflows as failed. If you need a comparison, check both that an issue exists and what it actually contains.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: temporal, part-to-whole
narrative-pattern: reveal
techniques: timeline, unit-chart
composition: single
animation: progressive-reveal
devices: direct-labels, annotation, evidence-drill

#### Rank

total: 84.8
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 2, voice 3, memorability 3
fingerprint: f9495a40bf2d
rubric: 1
ranked: 2026-12-17
why: The exit-zero reversal gives developers a concrete check to add. Checkmarks on the two empty comparisons suggest success until the fine print explains them.
fix: “32 benchmark runs produced no comparison” — use an annotated unit chart with issue icons for filings and a separate row for usable comparisons.

### A person got to 2 of 14 tracked reports first {#sample-report}

#### Summary

Each daily sample report auto-closes the one before it, so most closures are the workflow tidying up; the human signal is the rare report a maintainer completed before the next one arrived.

#### Keywords

sample runner, close-older-issues, adoption, denominator, not planned, completed, untracked, issue triage, unit chart

#### Captions

- The benchmark showed that filing isn't a result. This reporter files after every successful run, so does anyone act on what it files?
- Sixteen landed. Adoption tracking only starts on November 24, so fourteen is the honest denominator; the first two have no recorded outcome.
- Watch the arcs: each new report shuts yesterday's as not planned. Eleven of the fourteen went that way, and the newest was still open at the snapshot.
- But the chain skips twice. A maintainer completed those two before the next report could close them. Two of fourteen.
- And both turned into a merged Copilot pull request and a release. Rare, but a real human signal. Keep that bar in mind for the digests.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole, temporal
narrative-pattern: anomaly
techniques: unit-chart, custom:supersede-arcs
composition: single
animation: staged-transition, morph
devices: highlight, direct-labels, annotation, evidence-drill

#### Rank

total: 78.8
scores: thesis 2, arc 3, focus 2, encoding 2, evidence 2, voice 3, memorability 3
fingerprint: d48a83211aeb
rubric: 1
ranked: 2026-12-17
why: The two breaks in automatic closure lead to actual releases, but the final regrouping hides when they happened and relegates the release links to tiny type.
fix: “Two of 14 tracked reports led to releases” — retain chronological order in the unit chart and directly label the two broken arcs with PR and version.

### Filing is proven. Reading is unknown. {#summaries}

#### Summary

The digest passes the creation test, but its evidence stops there: no tracked summary was recorded as completed, and use, the band's real question, was not measured.

#### Keywords

file summarizer, subagents, fan-out, digest, adoption, recorded closure, readership unknown, evidence staircase, show evidence

#### Captions

- The sample reports had a human signal. Does the file-by-file digest leave one?
- Sixteen digests filed. Fifteen reached the adoption list, and the history does not say why one is missing.
- Completion is where use would first show up. Watch the tracked bar fall away: not one is recorded as completed.
- This workflow is set to auto-close and expire old reports, so a closure cannot answer the band's question. Reading is simply blank in this record.
- That is unknown, not a verdict that nobody read them. Proving use needs a signal this record does not contain.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole, comparison
narrative-pattern: reveal
techniques: bar-chart, funnel
composition: juxtaposed
animation: progressive-reveal
devices: direct-labels, annotation, evidence-drill
continuity: the preceding sample-report unit chart asks who closed each report; this staircase measures how far the digests got through filed, tracked, completed and used, with the completion bar collapsing to zero and the use rung left unmeasured

#### Rank

total: 78.8
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 2, voice 2, memorability 2
fingerprint: 30c18431b2bc
rubric: 1
ranked: 2026-12-17
why: Zero completions versus unknown readership is a useful distinction, but a full-width hatched bar can look like 16 readers and the closing line repeats the header.
fix: “All 15 tracked digests closed as not planned; readership went unmeasured” — use a horizontal bar chart for counts and put the missing readership signal in an unscaled callout.

### Rig improves itself {#rig-improves-itself}

#### Summary

Band header (Rig improves itself): Rig's own agents work on Rig itself, and each improvement loop is limited somewhere different: missing tools, its own change gate, a waiting review, or the token cost of what merges.

#### Keywords

pull requests, improvements, code changes, merges, samples, review, change gate, token cost, missing tools

#### Captions

- If agents work on Rig itself, does every change just flow from a scheduled run into main?
- Three of these four do get work merged. But each loop is throttled somewhere else, and that's the interesting part.
- Throttled where?
- One never had the tools to start. One holds itself back by design most days. One waits on a single open review. And the one that merges the most also burns most of the tokens.
- So what should we judge them by?
- What lands, and what it costs to land. First up, the fixer that one open pull request paused.

#### Visualization

slide-type: header

#### Rank

total: 53
scores: thesis 2, arc 2, focus 2, encoding 1, evidence 1, voice 1, memorability 2
fingerprint: 69a056301e62
rubric: 1
ranked: 2026-12-17
why: The stage map puts token cost at merge. Narration credits deliberate restraint and a review pause where the case studies report missing history and only a coincident gap.
fix: “Judge Rig’s agents by what lands and what it costs” — use a comparison matrix with separate columns for observed outcomes and possible limits.

### Seven patches merged in hours; one took 151.9h {#claude-compat}

#### Summary

Small compatibility patches can merge quickly; a long review wait can coincide with a gap in recorded runs under an open-PR gate.

#### Keywords

Claude compatibility, skip-if-match, merge time, review throughput, small patches, show evidence

#### Captions

- Host: Which agent patches get through review? Builder: This daily audit proposes one bounded Claude-compatibility fix at a time.
- Host: Do the patches land? Builder: All eight detailed PRs merged. Seven took under four hours. That is a measured cohort, not a claim about every output.
- Host: And the eighth? Builder: A patch of just twenty added lines and one deleted line took 151.9 hours to merge. It finally landed late on December seventh.
- Host: What does the wait change? Builder: Six dates have no recorded run while that patch awaited merge, consistent with the open-PR gate. We did not audit each skip decision, or prove review was untouched. Should a maintenance run always propose a patch?

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: temporal, comparison
narrative-pattern: anomaly, overview-to-detail
techniques: timeline, table
composition: single
animation: staged-transition
devices: annotation, evidence-drill, direct-labels

#### Rank

total: 89.4
scores: thesis 3, arc 3, focus 2, encoding 2, evidence 3, voice 3, memorability 3
fingerprint: ba81dbc3671f
rubric: 1
ranked: 2026-12-17
why: The six empty dates make the wait tangible without asserting causation, but the seven short durations require reading tiny labels.
fix: “Seven patches merged in under four hours; one waited six days” — use a timeline with a directly labelled fast-cohort inset above the run strip.

### All three patches merged. Four noops need an audit. {#header-chain}

#### Summary

A header-maintenance agent can deliver merged improvements without a PR every day, but its noops need auditing: missing history is not proof that a change gate worked.

#### Keywords

rig.ts header, change gate, ratio, last-analyzed, shallow checkout, noop, merged proposals, show evidence

#### Captions

- Does every daily maintenance run need to produce a patch? This one keeps the API summary at the top of rig.ts current.
- Only three of nine recorded runs proposed a change. The other six ended without a pull request.
- And all three proposals merged. That's acceptance of the output, not proof of fast or untouched review.
- But four of those six noops reported missing history. Audit why an agent stopped before calling its restraint a success. What does a more prolific generator cost?

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: flow
narrative-pattern: reveal
techniques: funnel, stacked-bar
composition: single
animation: progressive-reveal

#### Rank

total: 92.4
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 3, voice 3, memorability 2
fingerprint: 00776bfe946f
rubric: 1
ranked: 2026-12-17
why: The aligned bars trace every proposal to merge, but purple still highlights those successes when the story turns to four unexplained skips.
fix: “Four skipped updates reported missing Git history” — use a staged stacked bar that shifts the accent from merged PRs to the missing-history segment.

### 2% of runs spent 69% of the fleet's tokens {#task-generator}

#### Summary

One sample-generating workflow ran a small share of the fleet's runs but spent most of its tokens; its pull requests merged, so the price of each merged sample is the open question.

#### Keywords

task generator, token cost, token share, samples, cost per merged sample, spend concentration

#### Captions

- Twelve runs out of five hundred. How much of the token bill can that be?
- Sixty-nine percent. Each run expands up to ten tasks through a subagent and typechecks every program; on average one of its runs costs as much as ninety-three runs of the rest.
- Did its pull requests get merged, like the compatibility and header fixes?
- Four of five, carrying twenty-one samples. Acceptance was never the problem; the open question is the price, about one point three million tokens per merged sample.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole, comparison
narrative-pattern: contrast, reveal
techniques: stacked-bar, unit-chart
composition: juxtaposed
animation: staged-transition
devices: highlight, direct-labels, annotation, evidence-drill

#### Rank

total: 87.9
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 3
fingerprint: 10729c485a6d
rubric: 1
ranked: 2026-12-18
why: The widening purple share makes the token imbalance unmistakable, then the PR groups show what merged. The dated MEASURED footer answers the flag, but no Show evidence is detected, several ratios compete, and ‘acceptance was never the problem’ overstates four merges with one PR still open.
fix: Use stacked-bar direct labels under ‘Rig’s sample generator used 69% of tokens in just 2% of runs’; move the per-run means into Show evidence and let the final reveal emphasize tokens per merged sample.

### The guardrail worked. The improvement loop did not. {#rule-miner}

#### Summary

A lint-rule miner obeyed its stop-without-evidence guardrail, but reported missing tools kept the improvement loop from producing rules.

#### Keywords

ESLint rule miner, MCP tools, gh CLI, toolset, noop, missing capability

#### Captions

- What does the expensive sample generator leave behind for another agent to learn from?
- This miner is meant to turn recurring code mistakes from the Task Generator and Sampler logs into a safely autofixable lint rule. Six of eight runs completed successfully; two hit a CLI-install outage.
- But every successful run reported that the required Actions tools were missing. The prompt explicitly ruled out the gh fallback.
- Zero rules: all six successful runs stopped with noop, and none of the eight runs produced a PR. These are the agents' reports, not an independent tool probe.
- So did the guardrail fail?
- No. It refused to invent evidence. That is safe behavior, not a working improvement loop. Across these agents, judge the changes that land, not just the runs that finish.

#### Reading

deck

#### Visualization

slide-type: code
analytical-intent: comparison
narrative-pattern: contrast
techniques: code-listing, unit-chart
composition: juxtaposed
animation: progressive-reveal
devices: annotation, direct-labels, evidence-drill

#### Rank

total: 95.5
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 3, voice 3, memorability 3
fingerprint: b714bad27292
rubric: 1
ranked: 2026-12-17
why: Changing OK to NOOP makes the difference between successful execution and useful output unmistakable. The proxy and byte limit distract from the stop condition.
fix: “Six runs succeeded without producing a lint rule” — use code highlighting on the stop condition as the six unit-chart cells flip to NOOP.

### Rig keeps itself running {#rig-keeps-itself-running}

#### Summary

Band header (Rig keeps itself running): permissions, triggers, feedback and scope set each operations loop's outcome: a missing permission refuses one fix, a ready-for-review trigger loses the race to the merge, reports with no verdict cannot pick a winning strategy, and a narrow scope keeps every release's cost steady.

#### Keywords

operations, repair, review, release, maintenance, permission, trigger, feedback, scope

#### Captions

- Four agents keep Rig running: one repairs, one reviews, one reports and one releases. Each does its own part.
- So does their work land?
- Mostly not as planned. One fix was refused nine times, almost every review was dropped, and seven strategies produced no winner. Only the releases stayed steady.
- What decided that?
- The setup around each agent: a permission, a trigger, missing feedback, and a deliberately narrow scope. First up, the repair loop that diagnosed the failure and still could not land its fix.

#### Visualization

slide-type: header

#### Rank

total: 53
scores: thesis 2, arc 1, focus 1, encoding 2, evidence 2, voice 2, memorability 1
fingerprint: 91d620d78b97
rubric: 1
ranked: 2026-12-17
why: The table gives away every outcome before the question lands, then repeats the four agent names in navigation without singling out the release exception.
fix: “Three Rig workflows hit obstacles; releases stayed predictable” — use progressive reveal by column, highlighting the release row last.

### Every refused repair lacked one permission {#repair-loop}

#### Summary

A repair agent's fixes to workflow files were refused at push because its token lacked the workflows permission, so it proposed the same model-pin fix over and over while only its code and test fixes merged.

#### Keywords

action failure repair, workflows permission, push refused, safe outputs, model pin, unit chart, repair loop

#### Captions

- Host: Every two hours an agent picks a failed run and pushes a fix. How many of its fixes actually landed? Builder: Over a month it pushed eighteen repairs, and three were merged by a person.
- Host: And the other fifteen? Did reviewers say no? Builder: Nobody reviewed them. Each one was refused at the push, before a pull request existed, so the next run simply tried again.
- Host: Tried again with what? Builder: Mostly the same thing. Nine of those fifteen were one fix, pinning the model in the decomposition benchmark, refused nine times.
- Host: So why could that one never land? Builder: Every refusal says the same thing: no workflows permission. All fifteen edited a workflow file, and the three merges edited code and tests. A loop is only as strong as its narrowest permission.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole
narrative-pattern: reveal
techniques: unit-chart, flow-diagram
composition: single
animation: progressive-reveal, morph
devices: annotation, direct-labels, highlight, evidence-drill

#### Rank

total: 92.4
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 3, voice 2, memorability 3
fingerprint: 36077adb0005
rubric: 1
ranked: 2026-12-17
why: The nine identical refusals and return arrow explain repeated work vividly, but calling all 18 attempts pushes suggests branches actually reached GitHub.
fix: “GitHub blocked 15 of 18 repair attempts before review” — use direct labels on the flow diagram to distinguish attempted pushes from created PRs.

### 36 of 39 outputs arrived after the PR closed {#reviewer}

#### Summary

An automated reviewer that starts when a pull request is marked ready loses the race to the PR closing, so almost all of its reviews arrive after the PR has closed and are dropped; the trigger, not the reviewer, is wrong.

#### Keywords

PR reviewer, ready_for_review, merge race, stale review, trigger timing, safe outputs, unit chart

#### Captions

- Host: This agent starts reviewing the moment a pull request is marked ready. So who finishes first, the review or the pull request? Builder: The pull request, by a mile. Almost every time, the pull request had closed within ninety seconds.
- Host: And the review? Builder: A typical run needs about twelve minutes, so the median run ends more than ten minutes after that ninety-second mark.
- Host: So were those reviews wasted? Builder: Of the thirty-nine runs that wrote one, thirty-six were dropped as obsolete and three posted. The trigger is the problem. The workflow already has a slash command, so start it when someone asks, not when the pull request is marked ready.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: comparison, part-to-whole
narrative-pattern: contrast, reveal
techniques: bar-chart, unit-chart
composition: single
animation: playhead, progressive-reveal
devices: annotation, direct-labels, highlight, evidence-drill

#### Rank

total: 95.5
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 3, voice 3, memorability 3
fingerprint: 361b82695cc1
rubric: 1
ranked: 2026-12-18
why: The shared clock distinguishes the 90-second bound from the median run, and the crossed squares make 36 discarded reviews tangible. The title, subtitle and chart annotation repeat the trigger change.
fix: Use progressive reveal and direct labels: reserve the trigger change for the final title, “Run the reviewer on request with /matt,” and replace the repeated subtitle with “Only 3 of 39 completed reviews posted.”

### Seven strategies, zero verdicts, no winner {#pr-clusters}

#### Summary

A pull-request clustering report tries a new strategy each day; output variety alone does not tell maintainers which strategy helped.

#### Keywords

PR clusters, clustering strategy, dot plot, report, variety, feedback

#### Captions

- Host: The reviewer's comments arrived after the merge. Does this report get any feedback at all? Builder: Let's check. This workflow writes a new clustering strategy every morning; take the seven December reports that each cover 49 merged PRs.
- Host: What changes from day to day? Builder: Each dot is one report's cluster count on the same scale from zero, and the dots refuse to line up.
- Host: Which day stands out? Builder: December 5: only six clusters, because just 26 of 49 PRs were classified. The coverage column keeps that visible, so a short answer cannot pass for a complete one.
- Host: So which strategy helped? Builder: Nobody has said. On the same seven days, the sample report got a verdict six times and the file summarizer seven, but these cluster reports none. Without a verdict, variety cannot pick a winner. Next, the release workflow keeps the agent's decision deliberately narrow.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: comparison, distribution
narrative-pattern: reveal
techniques: dot-plot, bar-chart, unit-chart
composition: single
animation: progressive-reveal
devices: direct-labels, annotation, highlight, evidence-drill

#### Rank

total: 72.7
scores: thesis 3, arc 2, focus 2, encoding 2, evidence 2, voice 2, memorability 2
fingerprint: 65b06d692960
rubric: 1
ranked: 2026-12-17
why: The empty verdict column makes the feedback gap clear, but the final plot loses the 26/49 coverage caveat and the caption treats incomplete coverage as the proven cause of fewer clusters.
fix: “No one rated any of the seven PR grouping strategies” — keep a direct label on the Dec 5 dot for 26/49 classified and link the verdict counts to an evidence drill.

### Six releases, all within 270 tokens {#release-train}

#### Summary

The release workflow keeps the agent's job tiny, choosing a version number between plain build steps and a separate publishing job, so every release costs about the same and takes one agent turn.

#### Keywords

create release, version bump, semver, publish, tokens, token spread, one turn, minimal agent

#### Captions

- Seven release dispatches. What did each one cost?
- From zero, every successful bar stands at the same height, close to nine thousand tokens.
- Zoom in on the tops and they spread from 8,697 to 8,967 tokens: 270 apart, a three percent wobble.
- It stays that steady because the agent does one thing in one turn: read the last tag and apply the bump. Plain steps build first, and a separate job alone publishes.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: distribution, comparison
narrative-pattern: overview-to-detail, reveal
techniques: bar-chart, strip-plot, flow-diagram
composition: nested
animation: progressive-reveal
devices: annotation, direct-labels, reference-line, perspective, evidence-drill

#### Rank

total: 75.8
scores: thesis 1, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 3
fingerprint: 45dfa43965c5
rubric: 1
ranked: 2026-12-17
why: “Within 270 tokens” sounds like a per-release budget, not the spread around 8,800; the zoom clarifies the difference but six runs cannot establish why usage stayed steady.
fix: “Token use varied by just 3% across six releases” — use an overview-to-detail strip plot with a range bracket and label version selection as the agent’s only task.

### The fleet {#the-fleet}

#### Summary

Band header (The fleet): a finished run does not prove useful work. Hand-offs, publish-time checks and adoption records answer different questions about what happens to an output.

#### Keywords

fleet, hand-offs, guardrails, results, adoption, authority, timing, ownership

#### Captions

- Host: What does a finished run actually tell us about the fleet?
- Builder: That execution ended. The chapters ask harder questions: was someone there to take the output forward, and could it be published?
- Host: Where does that leave the evidence of value?
- Builder: Adoption tracking kept thirty-one of eighty-five outputs from November twenty-fourth to December seventh. That is the peak distinction: a record of acceptance, not proof that the work was read or useful.
- Host: So these are not stages of one funnel.
- Builder: Right. Open the chapters for their separate populations and limits: the wait for a person, the publishing checks, then what was kept.

#### Reading

deck

#### Visualization

slide-type: header
analytical-intent: comparison
narrative-pattern: contrast, reveal
techniques: custom:evidence-receipts, stacked-bar, big-number
composition: juxtaposed
animation: progressive-reveal
devices: direct-labels, annotation, highlight, evidence-drill

#### Rank

total: 66.7
scores: thesis 3, arc 2, focus 2, encoding 1, evidence 2, voice 3, memorability 1
fingerprint: 08157e732786
rubric: 1
ranked: 2026-12-17
why: The finished-run receipt sets up a useful distinction, but three equal text links bury the acceptance count and repeat the chapters without a memorable visual contrast.
fix: “A finished GitHub run tells you nothing about adoption” — juxtapose the completion receipt with a big-number 31 of 85 tracked outputs accepted; label the populations separately.

### Agents worked minutes; hand-offs waited hours for a person {#handoffs}

#### Summary

No workflow triggers another: every hand-off from an agent's report to a fix and a release went through the maintainer, and the agents' own work was a small fraction of the elapsed time.

#### Keywords

hand-off, relay, baton, swimlane, assign to Copilot, merge, Create Release, human in the loop, elapsed time

#### Captions

- Host: Does the fleet hold together on its own? Does any workflow pass its work straight to another?
- Builder: None does. Follow one report: the agent files it, the maintainer assigns Copilot, Copilot fixes it, the maintainer merges and starts the release. Three moves by a person, every time.
- Host: Four reports made that whole trip. Where did the hours go?
- Builder: Copilot needed two to seven minutes per fix, and each release run took four. Add it up and the agents held the baton for thirty-six minutes. The maintainer held it for almost fifty hours.
- Host: So a faster agent would barely move the clock.
- Builder: Thirty-six minutes, at most. The pace is set at the hand-off, which is also where someone decides what ships.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: flow, part-to-whole
narrative-pattern: journey, contextualization
techniques: swimlane, timeline, stacked-bar
composition: juxtaposed
animation: progressive-reveal, ambient
devices: direct-labels, annotation, perspective, evidence-drill

#### Rank

total: 84.8
scores: thesis 3, arc 2, focus 1, encoding 3, evidence 3, voice 3, memorability 3
fingerprint: f75040079e61
rubric: 1
ranked: 2026-12-17
why: The tiny agent segments make the speed limit striking, but the full swimlane, four timelines, interval labels and total compete from the first frame.
fix: “Instant agents would save just 36 minutes across four releases” — progressively reveal one swimlane, then the four timelines, ending on the aggregate stacked bar.

### Guardrails checked authority, not usefulness {#guardrails}

#### Summary

Permissions and freshness checks can block a useful diagnosis without judging its value; blocked attempts are neither distinct fixes nor proof of useful work.

#### Keywords

guardrails, permissions, safe outputs, read-only, workflow protection, stale reviews, repeated repairs, maintainer dispatch

#### Captions

- Host: The hand-offs went through a person. What stopped an agent write before it could even get that far?
- Builder: Take the benchmark model pin. The repair configuration allowed workflow edits, but GitHub still required the token's workflows permission. Fifteen pushes were refused in total; nine repeated that one repair, not nine different fixes.
- Host: The reviewer hit a different boundary. Its pull request had already merged. Safe outputs dropped thirty-six of thirty-nine output-producing runs as obsolete; three delivered. That is a freshness check, not a count of read-only runs or maintainer dispatches.
- Builder: The model pin shows that a useful diagnosis can be stopped. It does not show that every blocked fix or late review was useful. These gates judge authority and timing; the next question is which outputs people actually kept.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: flow
narrative-pattern: contrast, contextualization
techniques: data-comic, big-number
composition: panels
animation: progressive-reveal
devices: direct-labels, annotation, evidence-drill

#### Rank

total: 69.7
scores: thesis 2, arc 2, focus 2, encoding 2, evidence 2, voice 3, memorability 2
fingerprint: 33f173f1be58
rubric: 1
ranked: 2026-12-17
why: The matched rows explain two different checks, but the title misses freshness and equally prominent 15 and 36 invite comparison of pushes with runs.
fix: “GitHub blocked a workflow edit and a merged PR made a review obsolete” — use paired data-comic panels with direct labels for 9 of 15 pushes and 36 of 39 runs.

### 31 of 85 outputs were kept; most rejections were yesterday's reports {#results}

#### Summary

About a third of the agent outputs that adoption tracking saw were kept, most with a person's action on record; most rejections were daily reports superseded by the next day's report, not rejected fixes.

#### Keywords

results, acceptance, adoption, kept outputs, rejected reports, human signal, unit chart, outcomes, show evidence

#### Captions

- Host: The guardrails decided what could be published. Of what did get out, which outputs did people actually keep?
- Builder: Adoption tracking began on November twenty-fourth and saw eighty-five agent outputs. Split by status: thirty-one accepted, thirty-three rejected, fifteen pending, six unknown.
- Host: Thirty-three rejections sounds like a lot of bad work.
- Builder: Mostly it isn't. Twenty-six were daily Sample Report and File Summarizer issues, closed as not planned once the next day's report replaced them. Yesterday's digest, not a rejected fix.
- Host: So what did the fleet keep?
- Builder: Thirty-one of eighty-five, about a third, and twenty-one of those have a person's action on record. That is the fleet's yield, counted by what people kept rather than by runs.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: part-to-whole, comparison
narrative-pattern: overview-to-detail, reveal
techniques: unit-chart
composition: single
animation: staged-transition
devices: direct-labels, annotation, highlight, evidence-drill

#### Rank

total: 87.9
scores: thesis 3, arc 3, focus 2, encoding 3, evidence 2, voice 2, memorability 3
fingerprint: d667721f74ae
rubric: 1
ranked: 2026-12-17
why: Striking out superseded reports changes how readers interpret rejection, but the large one-in-three callout repeats the title and downplays that only 21 acceptances show human action.
fix: “Rig logged 31 acceptances; 26 of 33 rejections were replaced reports” — annotate the struck units directly on the unit chart and mark the 21 documented human actions.

### A finished run is not a finished hand-off {#finale}

#### Summary

Coda: useful repository action needs a hand-off beyond the agent's output. The historical review gap grounds a design question about authority, timing and ownership, not a claim that a particular fix was tested.

#### Keywords

hand-off, coda, synthesis, authority, timing, ownership, stale reviews, evidence

#### Captions

- Host: What does this month leave us with?
- Builder: A distinction between producing work and getting it used. Thirty-six of thirty-nine output-producing review runs lost their outputs because the pull request had already closed. That is the gap in the middle.
- Host: So the lesson is not simply to run more agents?
- Builder: Right. Ask who can act on the output, and when. Permissions, review timing and human assignment made that question concrete here. The evidence links keep those observations separate; they do not prove an earlier trigger or an automated hand-off would fix them. Thanks for watching.

#### Reading

deck

#### Visualization

slide-type: data
analytical-intent: flow
narrative-pattern: reveal
techniques: custom:handoff-gap
composition: single
animation: progressive-reveal
devices: direct-labels, annotation, evidence-drill

#### Rank

total: 93.9
scores: thesis 3, arc 3, focus 3, encoding 2, evidence 3, voice 3, memorability 3
fingerprint: 3357b818fe18
rubric: 1
ranked: 2026-12-17
why: The gap between output and action makes the 36 lost reviews memorable. The dated logs and caveat support the takeaway, but the dashed line leaves PR closure implicit in the flow.
fix: “Plan who can act on a Rig review before the PR closes.” Use progressive reveal and direct labels to mark PR closure on a timeline, then place the 36 late reviews beyond it.
