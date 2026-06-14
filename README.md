# VRM Expression Agent Harness

![VRM Expression Agent Harness demo](docs/assets/vrm-expression-demo-logo.jpg)

A documentation-first harness for using Codex or Claude Code to extend VRM facial expressions model by model, then verify the result in a local WebUI.

[日本語版 README](README.ja.md)

This repository is **not** a universal batch converter. It is a set of agent instructions, checklists, prompt templates, review gates, and a preview WebUI that helps an AI coding agent do what works in a successful model-specific expression extension workflow: inspect the actual VRM internals, reason about available morph material, write model-specific transformation code, verify the result, and document exactly what changed.

## Who This Is For

Use this if you have a VRM file and want a coding agent to add code-addressable expressions for AITuber-style control, such as:

- emotion presets: `happy`, `angry`, `sad`, `relaxed`, `surprised`
- visemes: `aa`, `ih`, `ou`, `ee`, `oh`
- blinks: `blink`, `blinkLeft`, `blinkRight`
- ARKit-like parts: `jawOpen`, `mouthSmileLeft/Right`, `mouthFrownLeft/Right`, `eyeWideLeft/Right`, `browInnerUp`, etc.

The agent should derive only what the model can support from existing morph targets and geometry. If a model lacks source material, the agent must say so instead of inventing unsupported expressions.

## Quick Start

1. Clone this repository.

```sh
git clone <this-repo-url>
cd vrm-expression-agent-harness
```

2. Put your VRM somewhere local, but do not commit it. Example:

```sh
mkdir -p workspaces/my-model/input
cp /path/to/your-avatar.vrm workspaces/my-model/input/avatar.vrm
```

3. Open this repository in Codex or Claude Code.

4. Paste this prompt to the agent, replacing the path.

```text
You are working inside the VRM Expression Agent Harness repository.
Read AGENTS.md first, then follow docs/agent-operating-manual.md exactly.

Target VRM:
workspaces/my-model/input/avatar.vrm

Goal:
Create an AITuber-friendly extended VRM with code-addressable expressions, following the model-specific workflow:
- inspect the VRM without mutating it,
- identify VRM version, license metadata, face mesh, existing expression clips, and morph target names,
- classify desired expressions as already available, aliasable, derivable, or unsupported,
- write a model-specific script only after inspection,
- derive new morphs only from existing morph target deltas and vertex positions,
- never overwrite the input VRM,
- verify GLB/VRM structure,
- generate an expression manifest,
- run at least three self-review passes using harness/self-review-loop.md,
- prepare the output so I can load it in webui/ and inspect all expressions,
- evaluate the result with the event-driven WebUI, not only with raw sliders,
- make the WebUI buttons `happy`, `angry`, `sad`, `relaxed`, `surprised`, `困り顔`, `ドヤ顔`, `ウインク`, `ぎょっ`, and the one-shot motions `笑い`, `ぷんぷん`, `うるうる` look natural when the model supports them,
- document recommended preset intensities and any one-shot motion recipes in EXPRESSIONS.md,
- lower recommended intensities or mark expressions as experimental/unsupported if they look too strong or broken in WebUI,
- assume webui/public/idle_loop.vrma is used for the preview and check the face and upper-body framing with that idle motion.

Expected outputs under workspaces/my-model/output/:
- avatar_extended.vrm
- EXPRESSIONS.md
- INSPECTION.md
- PLAN.md
- VERIFY.md
- SELF_REVIEW.md
- scripts used for this specific model
- preset and motion notes in EXPRESSIONS.md
```

5. After the agent finishes, preview the generated VRM.

```sh
cd webui
npm install
npm run dev
```

Open the URL shown by Vite. Use the file picker, or `?model=/models/avatar_extended.vrm`, to load `workspaces/my-model/output/avatar_extended.vrm`. The default screen is an AITuber-style event demo with `emote`, `gesture`, `speak`, and one-shot animation buttons. Raw sliders are tucked under the QA section for detailed checks.

The WebUI bundles an idle VRMA motion so avatars do not stay in a T-pose or arms-out pose during preview. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution.

## What The Agent Must Do

The agent must not run a blind converter. It must inspect the model and create a model-specific plan. The required process is documented here:

- [AGENTS.md](AGENTS.md)
- [docs/agent-operating-manual.md](docs/agent-operating-manual.md)
- [docs/success-contract.md](docs/success-contract.md)
- [harness/self-review-loop.md](harness/self-review-loop.md)
- [harness/definition-of-done.md](harness/definition-of-done.md)

## Why This Is Documentation-First

VRM files share a format, but expression quality depends on model-specific facts: morph names, available source shapes, mesh layout, coordinate conventions, existing clips, and license constraints. A fixed program can easily overfit one VRoid-style model and fail on another.

This harness standardizes the **thinking and review process**, not a single conversion algorithm.

## Repository Contents

```text
AGENTS.md                         Agent contract
harness/                          Mandatory review gates and checklists
docs/                             Detailed workflow, success contract, and derivation guidance
docs/prompts/                     Ready-to-paste prompts for Codex and Claude Code
templates/                        Output report and manifest templates
webui/                            Local expression preview UI
THIRD_PARTY_NOTICES.md            Third-party asset attribution
```

## Public Repository Safety

Do not commit user VRM files, generated VRM files, raw agent logs, local absolute paths, or private screenshots. See [docs/publication-safety.md](docs/publication-safety.md).
