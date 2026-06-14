# Prompt Template For Codex

```text
You are working inside the VRM Expression Agent Harness repository.
Use Japanese for user-facing responses if the user writes in Japanese.

Read these files first:
- AGENTS.md
- docs/agent-operating-manual.md
- harness/expression-targets.md
- harness/self-review-loop.md
- harness/definition-of-done.md

Target VRM:
<PATH_TO_USER_VRM>

Task:
Extend this VRM for AITuber-style code-driven facial expression control, following the harness exactly.

Required behavior:
- Do not use a blind universal converter.
- Inspect the VRM first and write INSPECTION.md.
- Identify VRM version, license, face mesh, expression clips, and morph target names.
- Classify desired expressions as already_available, aliasable, derivable, or unsupported.
- Write PLAN.md before derivation.
- Create model-specific scripts under workspaces/<model>/output/scripts/.
- Use existing morph target deltas and vertex positions only.
- Never overwrite the input VRM.
- Verify the generated VRM structurally.
- Generate EXPRESSIONS.md.
- Run the self-review loop at least three times and write SELF_REVIEW.md.
- Prepare the output for local WebUI preview.
- Evaluate the result with the event-driven WebUI, not only with raw sliders.
- Make the WebUI buttons `happy`, `angry`, `sad`, `relaxed`, `surprised`, `困り顔`, `ドヤ顔`, `ウインク`, `ぎょっ`, and the one-shot motions `笑い`, `ぷんぷん`, `うるうる` look natural when the model supports them.
- Document recommended preset intensities and one-shot motion recipes in EXPRESSIONS.md.
- Lower recommended intensities or mark expressions as experimental/unsupported if they look too strong or broken in WebUI.
- Assume webui/public/idle_loop.vrma is used for preview and check face and upper-body framing with that idle motion.

Expected output folder:
workspaces/<model>/output/
```
