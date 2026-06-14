# Prompt Template For Claude Code

```text
Please act as a glTF/VRM and three-vrm expert.
This repository is a documentation-first harness for model-specific VRM expression extension.

Before coding, read:
- AGENTS.md
- docs/agent-operating-manual.md
- harness/expression-targets.md
- harness/self-review-loop.md

Target VRM:
<PATH_TO_USER_VRM>

Goal:
Create an extended VRM with AITuber-friendly code-addressable expressions, using the repository workflow, adapted to this model's actual internals.

Constraints:
- Do not overwrite the input file.
- Do not invent unsupported geometry.
- Use existing morph target deltas and vertex positions as source material.
- If an expression is unsupported, say so clearly.
- Write model-specific scripts, not a universal converter.
- Verify GLB/VRM structure.
- Generate INSPECTION.md, PLAN.md, EXPRESSIONS.md, VERIFY.md, SELF_REVIEW.md.
- Run at least three self-review passes.
- Evaluate the generated VRM in the event-driven WebUI, not only with raw sliders.
- Make the WebUI buttons `happy`, `angry`, `sad`, `relaxed`, `surprised`, `困り顔`, `ドヤ顔`, `ウインク`, `ぎょっ`, and the one-shot motions `笑い`, `ぷんぷん`, `うるうる` look natural when the model supports them.
- Document recommended preset intensities and one-shot motion recipes in EXPRESSIONS.md.
- Lower recommended intensities or mark expressions as experimental/unsupported if they look too strong or broken in WebUI.
- Assume webui/public/idle_loop.vrma is used for preview and check face and upper-body framing with that idle motion.
```
