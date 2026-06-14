# Success Contract

This harness is designed to make an agent reach a high-quality expression-extension result whenever the target VRM contains enough expression material to support it.

## What A Successful Result Means

A successful run should produce:

- an extended VRM with a new filename,
- code-addressable expression names for available emotions, visemes, blinks, and derivable part controls,
- a manifest explaining source morphs, approximations, and unsupported items,
- structural verification,
- WebUI visual QA notes,
- at least three self-review passes.

## Important Limit

No repository can guarantee high-quality new expressions for every VRM in the world by fixed rules alone. Some models do not contain the morphs or geometry needed for specific expressions.

The guarantee this harness enforces is procedural:

1. the agent must inspect the model,
2. the agent must identify what can and cannot be derived,
3. the agent must write model-specific code rather than using a blind converter,
4. the agent must iterate through review gates until the output is either visually acceptable or honestly marked unsupported.

## Minimum Acceptable Outcome

If a model has weak source material, the minimum acceptable outcome is still useful:

- existing expressions are normalized and documented,
- safe aliases are added where possible,
- unsupported expressions are explicitly listed,
- the user can preview the model in WebUI,
- no unsupported geometry is fabricated.

## Quality Escalation Rule

If visual QA shows an expression below acceptable quality, the agent must choose one:

- improve the derivation,
- cap the recommended intensity,
- convert it to a WebUI/runtime recipe instead of a baked morph,
- remove it and mark it unsupported.
