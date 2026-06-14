# Agent Operating Manual

This is the canonical workflow. Do not skip steps.

## Phase 0: Workspace Setup

Create a model-specific workspace:

```text
workspaces/<model-name>/
  input/
  output/
    scripts/
```

Use project-relative paths in reports whenever possible.

## Phase 1: Non-Destructive Inspection

Write and run an inspection script for the target model. The script should parse GLB/VRM directly and report:

- GLB header and chunks,
- VRM version: VRM 0.x `VRM` extension or VRM 1.0 `VRMC_vrm`,
- license metadata,
- meshes, primitives, vertex counts,
- target counts and target names,
- nodes referencing meshes,
- VRM0 BlendShapeGroups or VRM1 expressions,
- candidate face mesh and why it is likely the face.

Save the result as `INSPECTION.md` plus any machine-readable JSON useful for later scripts.

## Phase 2: Expression Classification

Use `harness/expression-targets.md` and classify each target expression.

Do not proceed until you have a written `PLAN.md` explaining:

- source morphs to reuse,
- source morphs to split,
- left/right orientation evidence,
- unsupported expressions and why,
- expected new morph count and new clip count.

## Phase 3: Model-Specific Derivation

Only after Phase 2, write a model-specific derivation script. It may use Python, Node.js, or another appropriate local tool, but it must be specific to the inspected model.

Allowed derivation patterns:

- alias an existing morph as a code-facing expression,
- split an existing morph into left/right using vertex coordinates and an observed orientation reference,
- split a brow-like morph into inner and outer components,
- combine existing morph deltas only when the combination is explicitly justified and verified visually.

Disallowed:

- inventing tongue, cheek, nose, or jaw-forward geometry without model source material,
- silently guessing face mesh or left/right orientation,
- overwriting the source file.

## Phase 4: Structural Verification

Verify:

- GLB header length and chunk alignment,
- JSON and BIN chunks reload,
- accessor and bufferView bounds,
- buffer byte lengths,
- all primitives in the face mesh have aligned target counts and target names,
- new expression clips bind to valid morph indices,
- source binary was preserved when your method claims append-only behavior,
- split components sum back to the source morph when applicable.

Write `VERIFY.md`.

## Phase 5: WebUI Preview

Load the generated VRM in `webui/`. Test every expression listed in `EXPRESSIONS.md`.

Capture in `SELF_REVIEW.md`:

- which expressions look good,
- which are approximate,
- which are visually weak,
- which should be removed or reduced in recommended intensity.

## Phase 6: Final Packaging

Ensure the output folder contains all required artifacts and no private logs. Give the user exact local preview instructions.
