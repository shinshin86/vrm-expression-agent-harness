# WebUI Preview

The WebUI is a local visual QA surface. It does not convert VRM files.

## Run

```sh
cd webui
npm install
npm run dev
```

Open the Vite URL and use the file picker to load the generated VRM.

## What To Check

- all expressions listed in `EXPRESSIONS.md`,
- expression intensity at 0.25, 0.5, 1.0,
- important composite recipes,
- blink with emotions,
- visemes with emotions,
- whether the face breaks at high weights.

## Result

Record findings in `SELF_REVIEW.md`.
