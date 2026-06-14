# Mandatory Self-Review Loop

The agent must run at least three self-review passes and write the result to `SELF_REVIEW.md`.

## Pass 1: Plan Review

Before writing derivation code, check:

- Did I identify the correct face mesh with evidence?
- Did I classify every target expression?
- Am I relying on source morphs that actually exist?
- Did I avoid unsupported geometry?
- Is the output path different from input?

If any answer is weak, revise `PLAN.md`.

## Pass 2: Structural Review

After derivation, check:

- Does the GLB reload?
- Are chunks aligned?
- Are accessors and bufferViews in bounds?
- Do all face mesh primitives have aligned target counts and targetNames?
- Are expression clip binds valid?
- Do split components numerically reconstruct the source morph where expected?

If any check fails, fix the script and regenerate.

## Pass 3: Visual Review

In WebUI, check:

- each added expression at 0.25, 0.5, 1.0,
- event-driven WebUI buttons such as `happy`, `angry`, `sad`, `relaxed`, `surprised`, `困り顔`, `ドヤ顔`, `ウインク`, and `ぎょっ`,
- one-shot motions such as `笑い`, `ぷんぷん`, and `うるうる` when supported,
- important combinations,
- blink + emotion interaction,
- viseme + emotion interaction,
- face and upper-body framing while `webui/public/idle_loop.vrma` is playing,
- whether recommended intensity should be capped below 1.0.

If a shape is bad, either remove it, lower the recommended intensity, or mark it experimental.

## Pass 4: Asset And License Review

Before final response, check:

- reports use project-relative paths where possible,
- generated reports contain only relevant model and workflow facts,
- source and generated VRM/VRMA/GLB files are handled according to the user's intent and the model license,
- license constraints are reported.

## Required SELF_REVIEW.md Format

Use `templates/self-review-template.md`.
