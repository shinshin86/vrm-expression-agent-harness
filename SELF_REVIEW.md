# Repository Self Review

This review covers the redesign from a program-first MVP to a documentation-first AI agent harness.

## Pass 1: Scope Review

Finding: The previous Python CLI MVP could imply that this repository is a universal batch converter.

Fix: Removed the Python package, schema, tests, and conversion examples. Reframed the repository as instructions, checklists, prompt templates, review gates, and WebUI preview.

## Pass 2: Residual Old-Design Review

Finding: Some old CLI-oriented docs still referenced `vrm-harness inspect`, `plan-template`, `derive`, and `verify`.

Fix: Deleted those docs and added `docs/success-contract.md`, clarifying that success is achieved through model-specific agent work and review gates, not a fixed converter.

## Pass 3: User Onboarding Review

Finding: The README needed a copy-paste prompt that a cloned-repo user can immediately give to Codex or Claude Code.

Fix: Added Quick Start instructions, workspace layout, exact prompt text, expected outputs, and WebUI preview steps.

## Pass 4: WebUI Review

Finding: The preview app should demonstrate the event-driven avatar controls while staying separate from conversion work.

Fix: WebUI loads a local VRM via file picker or `?model=...`, exposes `emote`, `gesture`, `speak`, and one-shot animation buttons, and keeps detailed sliders in a folded QA section.

## Pass 5: Asset And License Review

Finding: The repository should include only reusable harness files, the WebUI, and properly attributed third-party assets.

Fix: `.gitignore` excludes local workspaces and generated model assets. The bundled idle motion is attributed in `THIRD_PARTY_NOTICES.md`.

## Remaining Risk

No documentation harness can guarantee high-quality new expressions for every VRM regardless of source material. The repository now makes that explicit and forces the agent to either improve, cap intensity, convert to runtime recipe, remove, or mark unsupported expressions during self-review.
