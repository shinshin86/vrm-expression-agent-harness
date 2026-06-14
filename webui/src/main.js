import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const app = document.getElementById("app");
const statusEl = document.getElementById("status");
const slidersEl = document.getElementById("sliders");
const fileEl = document.getElementById("file");
const resetEl = document.getElementById("reset");
const blinkEl = document.getElementById("blink");
const speakEl = document.getElementById("speak");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16181d);
const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 20);
camera.position.set(0, 1.35, 1.2);

scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const key = new THREE.DirectionalLight(0xffffff, Math.PI * 0.7);
key.position.set(0.5, 1.5, 2.0);
scene.add(key);

let currentVrm = null;
let values = new Map();
let objectUrl = null;
let speakUntil = 0;
let speakWait = 0;
const clock = new THREE.Clock();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function setStatus(text) {
  statusEl.textContent = text;
}

function clearVrm() {
  if (currentVrm) scene.remove(currentVrm.scene);
  currentVrm = null;
  values.clear();
  slidersEl.innerHTML = "";
}

function frameVrm(vrm) {
  const head = vrm.humanoid?.getNormalizedBoneNode("head");
  if (head) {
    head.updateWorldMatrix(true, false);
    const pos = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
    camera.position.set(-0.1, pos.y - 0.03, pos.z + 1.0);
    camera.lookAt(pos.x - 0.1, pos.y - 0.03, pos.z);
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
  const val = document.createElement("span");
  val.textContent = "0.00";
  input.addEventListener("input", () => {
    const next = Number(input.value);
    values.set(name, next);
    val.textContent = next.toFixed(2);
  });
  row.append(label, input, val);
  slidersEl.appendChild(row);
}

async function loadVrmFromFile(file) {
  clearVrm();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  setStatus(`Loading ${file.name}...`);
  const gltf = await loader.loadAsync(objectUrl);
  const vrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  VRMUtils.combineSkeletons(gltf.scene);
  const metaVersion = String(vrm.meta?.metaVersion ?? vrm.meta?.version ?? vrm.meta?.specVersion ?? "");
  if (metaVersion === "0" || metaVersion === "0.0") {
    VRMUtils.rotateVRM0(vrm);
  }
  currentVrm = vrm;
  scene.add(vrm.scene);
  frameVrm(vrm);
  const names = vrm.expressionManager.expressions.map((e) => e.expressionName).sort();
  for (const name of names) addSlider(name);
  setStatus(`Ready: ${names.length} expressions`);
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

resetEl.addEventListener("click", () => {
  values = new Map([...values.keys()].map((name) => [name, 0]));
  for (const input of slidersEl.querySelectorAll("input")) input.value = "0";
  for (const span of slidersEl.querySelectorAll("span")) span.textContent = "0.00";
});

blinkEl.addEventListener("click", () => {
  if (values.has("blink")) values.set("blink", 1);
  setTimeout(() => values.has("blink") && values.set("blink", 0), 180);
});

speakEl.addEventListener("click", () => {
  speakUntil = performance.now() + 3000;
});

renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  if (currentVrm) {
    if (performance.now() < speakUntil) {
      speakWait -= dt;
      if (speakWait <= 0) {
        speakWait = 0.1;
        const visemes = ["aa", "ih", "ou", "ee", "oh"].filter((v) => values.has(v));
        const pick = visemes[(Math.random() * visemes.length) | 0];
        for (const v of visemes) values.set(v, v === pick ? 0.65 : 0);
      }
    }
    for (const [name, value] of values) {
      currentVrm.expressionManager.setValue(name, value);
    }
    currentVrm.expressionManager.update();
    currentVrm.update(dt);
  }
  renderer.render(scene, camera);
});
