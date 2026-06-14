import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import { VRMAnimationLoaderPlugin, createVRMAnimationClip } from "@pixiv/three-vrm-animation";

const app = document.getElementById("app");
const statusEl = document.getElementById("status");
const slidersEl = document.getElementById("sliders");
const presetButtonsEl = document.getElementById("presetButtons");
const motionButtonsEl = document.getElementById("motionButtons");
const captionEl = document.getElementById("caption");
const fileEl = document.getElementById("file");
const resetEl = document.getElementById("reset");
const blinkEl = document.getElementById("blink");
const speakEl = document.getElementById("speak");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x17191f);
const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 20);
camera.position.set(0, 1.35, 1.2);

scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const key = new THREE.DirectionalLight(0xffffff, Math.PI * 0.7);
key.position.set(0.5, 1.5, 2.0);
scene.add(key);

let currentVrm = null;
let idleMixer = null;
let values = new Map();
let controls = new Map();
let objectUrl = null;
let speakUntil = 0;
let speakWait = 0;
let blinkT = null;
let blinkWait = 1.5;
let runToken = 0;
const clock = new THREE.Clock();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PRESETS = [
  ["Neutral", []],
  ["Happy", [["happy", 0.9]]],
  ["Relaxed", [["relaxed", 0.65], ["mouthSmileLeft", 0.25], ["mouthSmileRight", 0.25]]],
  ["Angry", [["angry", 0.85], ["browDownLeft", 0.35], ["browDownRight", 0.35]]],
  ["Sad", [["sad", 0.85], ["browInnerUp", 0.45], ["mouthFrownLeft", 0.35], ["mouthFrownRight", 0.35]]],
  ["Surprised", [["surprised", 0.95], ["Surprised", 0.95], ["eyeWideLeft", 0.45], ["eyeWideRight", 0.45], ["jawOpen", 0.28]]],
  ["Worried", [["browInnerUp", 0.85], ["mouthFrownLeft", 0.42], ["mouthFrownRight", 0.42]]],
  ["Smug", [["mouthSmileLeft", 0.95], ["browOuterUpLeft", 0.62], ["relaxed", 0.25]]],
  ["Wink", [["eyeBlinkRight", 1], ["blinkRight", 1], ["mouthSmileLeft", 0.55], ["mouthSmileRight", 0.55]]],
  ["Deadpan", [["blink", 0.45], ["mouthFrownLeft", 0.2], ["mouthFrownRight", 0.2]]],
];

const MOTIONS = {
  Laugh: async (alive) => {
    applyParts([["happy", 0.9]]);
    for (let i = 0; i < 8 && alive(); i++) {
      setExpr("aa", i % 2 ? 0.48 : 0.12);
      await sleep(130);
    }
    setExpr("aa", 0);
    await sleep(450);
    if (!alive()) return;
    applyParts([["happy", 0], ["relaxed", 0.45]]);
    await sleep(700);
  },
  Pout: async (alive) => {
    applyParts([["angry", 0.85], ["browDownLeft", 0.5], ["browDownRight", 0.5]]);
    for (let i = 0; i < 3 && alive(); i++) {
      setExpr("mouthPucker", 0.75);
      await sleep(280);
      setExpr("mouthPucker", 0.25);
      await sleep(220);
    }
    await sleep(450);
  },
  Teary: async (alive) => {
    for (let v = 0.2; v <= 0.9 && alive(); v += 0.175) {
      applyParts([["sad", v], ["browInnerUp", v]]);
      await sleep(180);
    }
    for (let i = 0; i < 3 && alive(); i++) {
      setExpr("blink", 1);
      await sleep(110);
      setExpr("blink", 0);
      await sleep(140);
    }
    applyParts([["mouthFrownLeft", 0.48], ["mouthFrownRight", 0.48]]);
    await sleep(850);
  },
  "Surprise Beat": async (alive) => {
    applyParts([["surprised", 1], ["Surprised", 1], ["eyeWideLeft", 0.55], ["eyeWideRight", 0.55], ["jawOpen", 0.35]]);
    await sleep(650);
    if (!alive()) return;
    applyParts([["jawOpen", 0], ["relaxed", 0.35]]);
    await sleep(700);
  },
};

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function setStatus(text) {
  statusEl.textContent = text;
}

function showCaption(text, sticky = false) {
  captionEl.textContent = text;
  captionEl.classList.add("show");
  if (!sticky) setTimeout(() => captionEl.classList.remove("show"), 1200);
}

function hasExpr(name) {
  return values.has(name);
}

function firstAvailable(names) {
  return names.find((name) => hasExpr(name));
}

function setExpr(name, value) {
  if (!name || !hasExpr(name)) return false;
  const next = Math.max(0, Math.min(1, value));
  values.set(name, next);
  const control = controls.get(name);
  if (control) {
    control.input.value = String(next);
    control.value.textContent = next.toFixed(2);
  }
  return true;
}

function applyParts(parts) {
  for (const [rawName, value] of parts) {
    if (Array.isArray(rawName)) setExpr(firstAvailable(rawName), value);
    else setExpr(rawName, value);
  }
}

function resetValues() {
  runToken++;
  captionEl.classList.remove("show");
  for (const name of values.keys()) setExpr(name, 0);
}

function clearVrm() {
  runToken++;
  if (idleMixer) idleMixer.stopAllAction();
  idleMixer = null;
  if (currentVrm) scene.remove(currentVrm.scene);
  currentVrm = null;
  values.clear();
  controls.clear();
  slidersEl.innerHTML = "";
  presetButtonsEl.innerHTML = "";
  motionButtonsEl.innerHTML = "";
}

function frameVrm(vrm) {
  const head = vrm.humanoid?.getNormalizedBoneNode("head");
  if (head) {
    head.updateWorldMatrix(true, false);
    const pos = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
    camera.position.set(-0.12, pos.y - 0.04, pos.z + 1.05);
    camera.lookAt(pos.x - 0.12, pos.y - 0.04, pos.z);
  } else {
    camera.position.set(0, 1.35, 1.2);
    camera.lookAt(0, 1.35, 0);
  }
}

function addSlider(name) {
  values.set(name, 0);
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("label");
  label.textContent = name;
  label.title = name;
  const input = document.createElement("input");
  input.type = "range";
  input.min = "0";
  input.max = "1";
  input.step = "0.01";
  input.value = "0";
  const value = document.createElement("span");
  value.textContent = "0.00";
  input.addEventListener("input", () => setExpr(name, Number(input.value)));
  row.append(label, input, value);
  slidersEl.appendChild(row);
  controls.set(name, { input, value });
}

function renderPresetButtons() {
  for (const [label, parts] of PRESETS) {
    const button = document.createElement("button");
    button.textContent = label;
    if (label === "Happy") button.className = "primary";
    button.onclick = () => {
      resetValues();
      applyParts(parts);
      showCaption(label);
    };
    presetButtonsEl.appendChild(button);
  }
}

function renderMotionButtons() {
  for (const [label, run] of Object.entries(MOTIONS)) {
    const button = document.createElement("button");
    button.textContent = `▶ ${label}`;
    button.onclick = async () => {
      const token = ++runToken;
      resetValues();
      showCaption(label, true);
      await run(() => token === runToken);
      if (token === runToken) {
        resetValues();
        captionEl.classList.remove("show");
      }
    };
    motionButtonsEl.appendChild(button);
  }
}

async function startIdleLoop(vrm) {
  try {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMAnimationLoaderPlugin(parser));
    const gltf = await loader.loadAsync("/idle_loop.vrma");
    const animation = gltf.userData.vrmAnimations?.[0];
    if (!animation) throw new Error("No VRM animation found in idle_loop.vrma");
    const clip = createVRMAnimationClip(animation, vrm);
    clip.tracks = clip.tracks.filter((track) => !track.name.endsWith(".weight"));
    idleMixer = new THREE.AnimationMixer(vrm.scene);
    const action = idleMixer.clipAction(clip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.play();
  } catch (error) {
    console.warn("[webui] idle motion unavailable", error);
  }
}

async function loadVrmFromSource(sourceUrl, label) {
  clearVrm();
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  setStatus(`Loading ${label}...`);
  const gltf = await loader.loadAsync(sourceUrl);
  const vrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  VRMUtils.combineSkeletons(gltf.scene);
  const metaVersion = String(vrm.meta?.metaVersion ?? vrm.meta?.version ?? vrm.meta?.specVersion ?? "");
  if (metaVersion === "0" || metaVersion === "0.0") VRMUtils.rotateVRM0(vrm);
  currentVrm = vrm;
  scene.add(vrm.scene);
  frameVrm(vrm);
  const names = vrm.expressionManager.expressions.map((e) => e.expressionName).sort();
  for (const name of names) addSlider(name);
  renderPresetButtons();
  renderMotionButtons();
  await startIdleLoop(vrm);
  setStatus(`Ready: ${names.length} expressions`);
}

async function loadVrmFromFile(file) {
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  await loadVrmFromSource(objectUrl, file.name);
}

fileEl.addEventListener("change", async () => {
  const file = fileEl.files?.[0];
  if (!file) return;
  try {
    await loadVrmFromFile(file);
  } catch (error) {
    console.error(error);
    setStatus(`Load failed: ${error.message}`);
  }
});

const modelParam = new URLSearchParams(window.location.search).get("model");
if (modelParam) {
  loadVrmFromSource(modelParam, modelParam).catch((error) => {
    console.error(error);
    setStatus(`Load failed: ${error.message}`);
  });
}

resetEl.addEventListener("click", () => resetValues());

blinkEl.addEventListener("click", () => {
  setExpr(firstAvailable(["blink", "eyeBlinkLeft"]), 1);
  setTimeout(() => setExpr(firstAvailable(["blink", "eyeBlinkLeft"]), 0), 180);
});

speakEl.addEventListener("click", () => {
  speakUntil = performance.now() + 3000;
});

renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  if (currentVrm) {
    if (idleMixer) idleMixer.update(dt);

    let autoBlink = null;
    if (blinkT == null) {
      blinkWait -= dt;
      if (blinkWait <= 0) {
        blinkT = 0;
        blinkWait = 1.5 + Math.random() * 4;
      }
    }
    if (blinkT != null) {
      blinkT += dt;
      if (blinkT < 0.08) autoBlink = blinkT / 0.08;
      else if (blinkT < 0.12) autoBlink = 1;
      else if (blinkT < 0.25) autoBlink = 1 - (blinkT - 0.12) / 0.13;
      else blinkT = null;
    }

    if (performance.now() < speakUntil) {
      speakWait -= dt;
      if (speakWait <= 0) {
        speakWait = 0.1;
        const visemes = ["aa", "ih", "ou", "ee", "oh"].filter((name) => values.has(name));
        const pick = visemes[(Math.random() * visemes.length) | 0];
        for (const name of visemes) setExpr(name, name === pick ? 0.65 : 0);
      }
    } else if (speakUntil) {
      for (const name of ["aa", "ih", "ou", "ee", "oh"]) setExpr(name, 0);
      speakUntil = 0;
    }

    for (const [name, value] of values) currentVrm.expressionManager.setValue(name, value);
    const blinkName = firstAvailable(["blink", "eyeBlinkLeft"]);
    if (autoBlink != null && blinkName && (values.get(blinkName) ?? 0) === 0) {
      currentVrm.expressionManager.setValue(blinkName, autoBlink);
    }
    currentVrm.expressionManager.update();
    currentVrm.update(dt);
  }
  renderer.render(scene, camera);
});
