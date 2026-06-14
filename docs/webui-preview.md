# WebUI Preview

The WebUI is a local visual QA and demo surface. It does not convert VRM files.
It includes `public/idle_loop.vrma` so avatars can be previewed with a relaxed
idle pose instead of an arms-out pose. See `THIRD_PARTY_NOTICES.md`.

## Run

```sh
cd webui
npm install
npm run dev
```

Open the Vite URL and use the file picker, or `?model=/models/avatar_extended.vrm`,
to load the generated VRM. The default surface is an AITuber-style event demo:
`emote`, `gesture`, `speak`, and one-shot animation buttons. Detailed sliders
are available under the QA section.

## What To Check

- the `emote`, `gesture`, `speak`, and one-shot motion buttons,
- all expressions listed in `EXPRESSIONS.md`,
- expression intensity at 0.25, 0.5, 1.0,
- important composite recipes,
- blink with emotions,
- visemes with emotions,
- whether the face breaks at high weights.

## Result

Record findings in `SELF_REVIEW.md`.
