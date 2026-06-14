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
```
