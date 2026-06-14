# Expression Targets

The target is not to force every expression into every model. The target is to create the best honest code-addressable expression set the model can support.

## Priority 1: Emotion-Like Runtime Names

- `neutral`
- `happy`
- `angry`
- `sad`
- `relaxed`
- `surprised`

Common VRM0 to three-vrm mappings:

- `Joy` preset often becomes `happy`
- `Angry` preset becomes `angry`
- `Sorrow` preset becomes `sad`
- `Fun` preset may become `relaxed`
- custom `Surprised` may need a lowercase `surprised` alias

## Priority 2: Visemes

- `aa`
- `ih`
- `ou`
- `ee`
- `oh`

These may already exist as VRM0 `a/i/u/e/o` presets and be mapped by runtime.

## Priority 3: Blink

- `blink`
- `blinkLeft`
- `blinkRight`
- optional aliases: `eyeBlinkLeft`, `eyeBlinkRight`

## Priority 4: ARKit-Like Part Controls

Useful if source morph material exists:

- `jawOpen`
- `mouthSmileLeft`
- `mouthSmileRight`
- `mouthFrownLeft`
- `mouthFrownRight`
- `mouthFunnel`
- `mouthPucker`
- `eyeWideLeft`
- `eyeWideRight`
- `eyeSquintLeft`
- `eyeSquintRight`
- `browInnerUp`
- `browOuterUpLeft`
- `browOuterUpRight`
- `browDownLeft`
- `browDownRight`

## Usually Unsupported Unless Explicit Source Exists

- `tongueOut`
- `cheekPuff`
- `cheekSquintLeft/Right`
- `noseSneerLeft/Right`
- `jawForward`
- `jawLeft`
- `jawRight`
- `mouthRollUpper/Lower`
- `mouthShrugUpper/Lower`

Mark these unsupported unless the model actually contains suitable geometry or morphs.
