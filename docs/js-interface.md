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

The WebUI in this repository is intentionally generic:

- user loads a local VRM through a file picker,
- expressions are discovered from the loaded VRM,
- each expression gets a slider,
- the user compares results against `EXPRESSIONS.md`.

Model-specific composite presets may be added by the agent inside the user's workspace when useful, but they should not be hard-coded as universal behavior.
