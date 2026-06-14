# JavaScript Interface Guidance

The WebUI and future runtime integrations should treat the extended VRM as the source of truth. JavaScript should call expression names; it should not modify the VRM file.

## Expected Runtime Surface

Agents should aim to make expressions callable through three-vrm style APIs:

```js
vrm.expressionManager.setValue("happy", 0.8);
vrm.expressionManager.setValue("mouthSmileLeft", 1.0);
vrm.expressionManager.update();
```

## Event API Shape For Demos

A demo may expose this event shape:

```js
avatar.emote("happy", 0.9);
avatar.gesture([{ name: "browInnerUp", intensity: 1.0 }]);
avatar.viseme("aa", 0.7);
avatar.speak(3000);
avatar.reset();
```

## WebUI Requirement

The WebUI in this repository should stay close to the original AITuber demo:

- user loads a local VRM through a file picker,
- expressions are discovered from the loaded VRM,
- the main UI exposes `emote`, `gesture`, `speak`, and one-shot animation buttons,
- `window.avatar` exposes the same event-style API shown above,
- sliders exist only as a folded QA surface,
- the user compares button behavior and detailed sliders against `EXPRESSIONS.md`.

Model-specific work should focus on making the VRM support these runtime calls.
The demo UI may include stable, broadly useful recipes such as `困り顔`,
`ドヤ顔`, `ウインク`, and `ぎょっ`, but the conversion work remains
model-specific and inspection-driven.
