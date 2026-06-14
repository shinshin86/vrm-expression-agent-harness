# Derivation Patterns

These are patterns for an agent to consider after inspection. They are not commands to apply blindly.

## Alias Clip

Use when an existing morph already represents a desired control, but the runtime-facing name should be clearer.

Examples:

- mouth `A` shape -> approximate `jawOpen`
- mouth `O` shape -> approximate `mouthFunnel`
- mouth `U` shape -> approximate `mouthPucker`
- existing unilateral blink -> `eyeBlinkLeft` / `eyeBlinkRight`

State approximations in `EXPRESSIONS.md`.

## Left/Right Split

Use when a source morph is symmetric and vertex positions can separate sides.

Required evidence:

- a source morph with meaningful deltas,
- a base POSITION accessor,
- an orientation reference when available, such as a left-eye-close morph,
- a validation that left + right approximates the source morph.

Recommended method:

- compute source delta positions and normals,
- infer character-left from an existing unilateral morph,
- use smoothstep around X=0 rather than a hard cut,
- write both components as new morph targets,
- verify component sum error.

## Inner / Outer Brow Split

Use when a brow-up source morph affects inner and outer brow regions.

Recommended method:

- use absolute X distance from center,
- keep inner weight high near center,
- split remaining outer delta into left and right,
- verify inner + outerLeft + outerRight approximates the original.

## Composite Expressions

A composite can be represented in the WebUI or manifest as a recipe rather than baked into the VRM.

Example:

```json
{
  "name": "worried",
  "parts": [
    { "name": "browInnerUp", "intensity": 0.8 },
    { "name": "mouthFrownLeft", "intensity": 0.4 },
    { "name": "mouthFrownRight", "intensity": 0.4 }
  ]
}
```

Prefer recipes when baking a new morph is unnecessary.
