const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function buildAnims(setExpr) {
  return {
    "笑い": async (alive) => {
      setExpr("happy", 0.9);
      for (let i = 0; i < 8 && alive(); i++) {
        setExpr("aa", i % 2 ? 0.45 : 0.12);
        await sleep(130);
      }
      setExpr("aa", 0);
      await sleep(500);
      if (!alive()) return;
      setExpr("happy", 0);
      setExpr("relaxed", 0.4);
      await sleep(700);
    },
    "ぷんぷん": async (alive) => {
      setExpr("angry", 0.9);
      setExpr("browDownLeft", 0.5);
      setExpr("browDownRight", 0.5);
      for (let i = 0; i < 3 && alive(); i++) {
        setExpr("mouthPucker", 0.75);
        await sleep(280);
        setExpr("mouthPucker", 0.25);
        await sleep(220);
      }
      if (!alive()) return;
      await sleep(600);
    },
    "うるうる": async (alive) => {
      for (let v = 0.2; v <= 0.9 && alive(); v += 0.175) {
        setExpr("sad", v);
        setExpr("browInnerUp", v);
        await sleep(180);
      }
      for (let i = 0; i < 3 && alive(); i++) {
        setExpr("blink", 1);
        await sleep(110);
        setExpr("blink", 0);
        await sleep(140);
      }
      if (!alive()) return;
      setExpr("mouthFrownLeft", 0.5);
      setExpr("mouthFrownRight", 0.5);
      await sleep(1200);
    },
  };
}
