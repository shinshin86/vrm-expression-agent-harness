import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import { ExpressionController } from "./expression-controller.js";
import { startIdleLoop } from "./idle.js";
import { buildAnims } from "./oneshot-anims.js";

const app = document.getElementById("app");
const status = document.getElementById("status");
const fileEl = document.getElementById("file");
const emotionsEl = document.getElementById("emotions");
const gesturesEl = document.getElementById("gestures");
const animsEl = document.getElementById("anims");
const slidersEl = document.getElementById("sliders");

const bus = new EventTarget();
const emit = (type, detail = {}) =>
  bus.dispatchEvent(new CustomEvent(type, { detail }));

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1d24);

const camera = new THREE.PerspectiveCamera(
  30, window.innerWidth / window.innerHeight, 0.1, 20);

scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const key = new THREE.DirectionalLight(0xffffff, Math.PI * 0.6);
key.position.set(0.5, 1.5, 2);
scene.add(key);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let vrm = null;
let controller = null;
let mixer = null;
let objectUrl = null;
let animToken = 0;
const sliderControls = new Map();

const avatar = {
  events: bus,
  controller: null,
  vrm: null,
  ready: false,
  emote: (name, intensity = 1, opts = {}) => emit("emote", { name, intensity, ...opts }),
  gesture: (parts, opts = {}) => emit("gesture", { parts, ...opts }),
  viseme: (name, weight = 1) => emit("viseme", { name, weight }),
  speak: (durationMs = 3000) => emit("speak", { durationMs }),
  reset: () => emit("reset"),
  runAnim: (label) => runAnim(label),
};
window.avatar = avatar;

const EMOTION_BUTTONS = ["neutral", "happy", "angry", "sad", "relaxed", "surprised"];
const GESTURES = {
  "困り顔": [
    { name: "browInnerUp", intensity: 0.9 },
    { name: "mouthFrownLeft", intensity: 0.4 },
    { name: "mouthFrownRight", intensity: 0.4 },
  ],
  "ドヤ顔": [
    { name: "mouthSmileLeft", intensity: 1.0 },
    { name: "browOuterUpLeft", intensity: 0.7 },
  ],
  "ウインク": [
    { name: ["eyeBlinkRight", "blinkRight", "blink"], intensity: 1.0, holdMs: 900 },
    { name: "mouthSmileLeft", intensity: 0.6, holdMs: 900 },
    { name: "mouthSmileRight", intensity: 0.6, holdMs: 900 },
  ],
  "ぎょっ": [
    { name: "eyeWideLeft", intensity: 0.7 },
    { name: "eyeWideRight", intensity: 0.7 },
    { name: "jawOpen", intensity: 0.4 },
    { name: "browInnerUp", intensity: 0.6 },
  ],
};

function setStatus(text) {
  status.textContent = text;
}

function setButtonsDisabled(disabled) {
  document.querySelectorAll("#panel button").forEach((button) => {
    button.disabled = disabled;
  });
}

function syncSlider(name, value) {
  const control = sliderControls.get(name);
  if (!control) return;
  control.input.value = String(value);
  control.value.textContent = value.toFixed(2);
}

function addSlider(name) {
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
  input.addEventListener("input", () => controller?.set(name, Number(input.value), 80));
  row.append(label, input, value);
  slidersEl.appendChild(row);
  sliderControls.set(name, { input, value });
}

function renderUiButtons() {
  emotionsEl.innerHTML = "";
  for (const name of EMOTION_BUTTONS) {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => avatar.emote(name, name === "neutral" ? 0 : 0.9);
    emotionsEl.appendChild(button);
  }

  gesturesEl.innerHTML = "";
  for (const [label, parts] of Object.entries(GESTURES)) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => { avatar.reset(); avatar.gesture(parts); };
    gesturesEl.appendChild(button);
  }

  animsEl.innerHTML = "";
  for (const label of Object.keys(ANIMS)) {
    const button = document.createElement("button");
    button.textContent = `▶ ${label}`;
    button.onclick = () => runAnim(label);
    animsEl.appendChild(button);
  }

  document.getElementById("speak").onclick = () => avatar.speak(4000);
  document.getElementById("reset").onclick = () => { animToken++; avatar.reset(); };
}

const ANIMS = buildAnims((name, value) => controller?.set(name, value, 120));

async function runAnim(label) {
  if (!controller || !ANIMS[label]) return;
  const token = ++animToken;
  avatar.reset();
  await ANIMS[label](() => token === animToken);
  if (token === animToken) avatar.reset();
}

function frameFace(nextVrm) {
  const head = nextVrm.humanoid?.getNormalizedBoneNode("head");
  if (!head) {
    camera.position.set(0, 1.35, 1.2);
    camera.lookAt(0, 1.35, 0);
    return;
  }
  const headPos = new THREE.Vector3();
  head.updateWorldMatrix(true, false);
  headPos.setFromMatrixPosition(head.matrixWorld);
  camera.position.set(-0.2, headPos.y - 0.03, headPos.z + 0.8);
  camera.lookAt(headPos.x - 0.2, headPos.y - 0.03, headPos.z);
}

function clearAvatar() {
  animToken++;
  if (mixer) mixer.stopAllAction();
  mixer = null;
  if (vrm) scene.remove(vrm.scene);
  vrm = null;
  controller = null;
  avatar.controller = null;
  avatar.vrm = null;
  avatar.ready = false;
  sliderControls.clear();
  slidersEl.innerHTML = "";
  setButtonsDisabled(true);
}

function shouldRotateVrm0(nextVrm) {
  const version = String(
    nextVrm.meta?.metaVersion ?? nextVrm.meta?.version ?? nextVrm.meta?.specVersion ?? "");
  return version === "0" || version === "0.0";
}

async function loadVrmFromSource(sourceUrl, label) {
  clearAvatar();
  setStatus(`loading ${label}...`);
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  const gltf = await loader.loadAsync(sourceUrl);
  const nextVrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  VRMUtils.combineSkeletons(gltf.scene);
  if (shouldRotateVrm0(nextVrm)) VRMUtils.rotateVRM0(nextVrm);
  scene.add(nextVrm.scene);

  vrm = nextVrm;
  frameFace(vrm);
  controller = new ExpressionController(vrm, bus, syncSlider);
  avatar.controller = controller;
  avatar.vrm = vrm;
  avatar.ready = true;

  const names = [...controller.available].sort();
  for (const name of names) addSlider(name);
  mixer = await startIdleLoop(vrm);

  setButtonsDisabled(false);
  setStatus(`ready — ${controller.available.size} expressions`);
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
    setStatus(`load failed: ${error.message}`);
  }
});

const wsUrl = new URLSearchParams(location.search).get("ws");
if (wsUrl) {
  const ws = new WebSocket(wsUrl);
  ws.onmessage = (ev) => {
    try {
      const message = JSON.parse(ev.data);
      if (message.type) emit(message.type, message);
    } catch (error) {
      console.warn("[avatar] bad ws message", error);
    }
  };
  ws.onopen = () => console.log("[avatar] ws connected:", wsUrl);
}

renderUiButtons();
setButtonsDisabled(true);

const modelParam = new URLSearchParams(location.search).get("model");
if (modelParam) {
  loadVrmFromSource(modelParam, modelParam).catch((error) => {
    console.error(error);
    setStatus(`load failed: ${error.message}`);
  });
} else {
  setStatus("VRM ファイルを選択するか ?model=/models/avatar_extended.vrm を指定してください");
}

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  if (mixer) mixer.update(dt);
  if (controller) controller.update(dt);
  if (vrm) vrm.update(dt);
  renderer.render(scene, camera);
});
