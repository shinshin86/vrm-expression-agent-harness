const EMOTIONS = ["neutral", "happy", "angry", "sad", "relaxed", "surprised"];
const VISEMES = ["aa", "ih", "ou", "ee", "oh"];

export class ExpressionController {
  constructor(vrm, bus, onValue = null) {
    this.em = vrm.expressionManager;
    this.available = new Set(this.em.expressions.map((e) => e.expressionName));
    this.channels = new Map();
    this.onValue = onValue;

    this.autoBlink = true;
    this._blinkWait = 1 + Math.random() * 3;
    this._blinkT = null;
    this._speakUntil = 0;
    this._visemeWait = 0;

    bus.addEventListener("emote", (e) => this.emote(e.detail));
    bus.addEventListener("gesture", (e) => this.gesture(e.detail));
    bus.addEventListener("viseme", (e) =>
      this.set(e.detail.name, e.detail.weight ?? 1, e.detail.fadeMs ?? 60));
    bus.addEventListener("speak", (e) => {
      this._speakUntil = performance.now() + (e.detail?.durationMs ?? 3000);
    });
    bus.addEventListener("reset", () => this.reset());
  }

  _resolve(name) {
    if (Array.isArray(name)) return name.find((candidate) => this.available.has(candidate));
    return this.available.has(name) ? name : null;
  }

  _channel(name) {
    let ch = this.channels.get(name);
    if (!ch) {
      ch = { current: 0, target: 0, fadeMs: 150, holdUntil: null };
      this.channels.set(name, ch);
    }
    return ch;
  }

  set(rawName, intensity = 1, fadeMs = 150, holdMs = null) {
    const name = this._resolve(rawName);
    if (!name) {
      console.warn("[avatar] unknown expression:", rawName);
      return false;
    }
    const ch = this._channel(name);
    ch.target = Math.max(0, Math.min(1, intensity));
    ch.fadeMs = Math.max(1, fadeMs);
    ch.holdUntil = holdMs != null ? performance.now() + holdMs : null;
    return true;
  }

  emote({ name, intensity = 1, fadeMs = 250, holdMs = null }) {
    for (const e of EMOTIONS) {
      if (e !== name && this.channels.has(e)) this.set(e, 0, fadeMs);
    }
    if (name && name !== "neutral") this.set(name, intensity, fadeMs, holdMs);
  }

  gesture({ parts = [], fadeMs = 200, holdMs = null }) {
    for (const p of parts) {
      this.set(p.name, p.intensity ?? 1, p.fadeMs ?? fadeMs, p.holdMs ?? holdMs);
    }
  }

  reset(fadeMs = 200) {
    for (const name of this.available) this.set(name, 0, fadeMs);
  }

  update(dt) {
    const now = performance.now();

    let blinkW = null;
    if (this.autoBlink && this._blinkT == null) {
      this._blinkWait -= dt;
      if (this._blinkWait <= 0) {
        this._blinkT = 0;
        this._blinkWait = 1.5 + Math.random() * 4;
      }
    }
    if (this._blinkT != null) {
      this._blinkT += dt;
      const t = this._blinkT;
      if (t < 0.08) blinkW = t / 0.08;
      else if (t < 0.12) blinkW = 1;
      else if (t < 0.25) blinkW = 1 - (t - 0.12) / 0.13;
      else this._blinkT = null;
    }

    if (now < this._speakUntil) {
      this._visemeWait -= dt;
      if (this._visemeWait <= 0) {
        this._visemeWait = 0.09 + Math.random() * 0.08;
        const availableVisemes = VISEMES.filter((v) => this.available.has(v));
        const pick = availableVisemes[(Math.random() * availableVisemes.length) | 0];
        for (const v of availableVisemes) this.set(v, v === pick ? 0.35 + Math.random() * 0.55 : 0, 70);
      }
    } else if (this._speakUntil) {
      for (const v of VISEMES) this.set(v, 0, 120);
      this._speakUntil = 0;
    }

    for (const [name, ch] of this.channels) {
      if (ch.holdUntil != null && now >= ch.holdUntil) {
        ch.target = 0;
        ch.holdUntil = null;
      }
      const k = Math.min(1, (dt * 1000) / ch.fadeMs);
      ch.current += (ch.target - ch.current) * k;
      if (Math.abs(ch.current - ch.target) < 0.001) ch.current = ch.target;
      this.em.setValue(name, ch.current);
      this.onValue?.(name, ch.current);
    }

    const blinkName = this._resolve(["blink", "eyeBlinkLeft", "eyeBlinkRight"]);
    const manual = blinkName ? this.channels.get(blinkName) : null;
    if (blinkW != null && blinkName && (!manual || manual.target === 0)) {
      this.em.setValue(blinkName, Math.max(0, Math.min(1, blinkW)));
    }

    this.em.update();
  }
}
