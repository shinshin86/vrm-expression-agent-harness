import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMAnimationLoaderPlugin, createVRMAnimationClip } from "@pixiv/three-vrm-animation";

export async function startIdleLoop(vrm, url = "/idle_loop.vrma") {
  try {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMAnimationLoaderPlugin(parser));
    const gltf = await loader.loadAsync(url);
    const anim = gltf.userData.vrmAnimations?.[0];
    if (!anim) return null;
    const clip = createVRMAnimationClip(anim, vrm);
    clip.tracks = clip.tracks.filter((t) => !t.name.endsWith(".weight"));
    const mixer = new THREE.AnimationMixer(vrm.scene);
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.play();
    return mixer;
  } catch (error) {
    console.warn("[idle] idle motion unavailable", error);
    return null;
  }
}
