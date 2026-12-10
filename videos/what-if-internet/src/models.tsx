// Quaternius characters (Ultimate Animated Character Pack, licence: free use, files not redistributed: public/models is
// git-ignored). Every move is a real animation clip played at an exact frame, so nothing moves without a reason.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Anim = "Idle" | "Walk" | "Run" | "Jump" | "Victory" | "SitDown" | "StandUp" | "PickUp" | "Walk_Carry" | "Run_Carry"
  | "Punch" | "RecieveHit" | "Death" | "Defeat" | "Roll" | "SwordSlash" | "Shoot_OneHanded";

const cache = new Map<string, Promise<GLTF>>();
const done = new Map<string, GLTF>();
const load = (name: string) => {
  if (!cache.has(name)) cache.set(name, new GLTFLoader().loadAsync(staticFile(`models/${name}.gltf`)).then((g) => { done.set(name, g); return g; }));
  return cache.get(name)!;
};
/** Load every model the film uses before anything is drawn (holds the render until they are all in). */
export const usePreload = (names: string[]) => {
  const [ready, setReady] = useState(() => names.every((n) => done.has(n)));
  const [handle] = useState(() => (ready ? null : delayRender("models", { timeoutInMilliseconds: 180000 })));
  useEffect(() => { if (ready) return; Promise.all(names.map(load)).then(() => { setReady(true); }); }, [ready, names]);
  useEffect(() => { if (ready && handle !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); return () => cancelAnimationFrame(id); } }, [ready, handle]);
  return ready;
};

/** Skin tones we use (the files ship with near-black skin). */
export const SKIN = { deep: "#5a3420", brown: "#7a4a2b", warm: "#8d5524", tan: "#a8703f", light: "#c68642", fair: "#e0ac69" };

export type Cast = {
  model: string; pos?: [number, number, number]; rot?: number; skin?: string; scale?: number;
  /** animation steps: [anim, start frame (relative to the shot), loop?]. The last step whose start has passed plays. */
  play?: [Anim, number, boolean?][];
  /** move from pos to `to` between frames [a, b] (relative), e.g. walking in */
  to?: [number, number, number]; move?: [number, number];
  /** turn to `turnTo` (radians) between frames [a, b] */
  turnTo?: number; turn?: [number, number];
  tint?: Record<string, string>;
};

const ease = (t: number) => t * t * (3 - 2 * t);

export const Character: React.FC<Cast & { from: number }> = (c) => {
  const f = useCurrentFrame() - c.from;
  const { fps } = useVideoConfig();
  const gltf = done.get(c.model) ?? null;

  const inst = useMemo(() => {
    if (!gltf) return null;
    const root = skClone(gltf.scene) as THREE.Object3D;
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      m.material = ([] as THREE.Material[]).concat(m.material).map((mt) => {
        const x = (mt as THREE.MeshStandardMaterial).clone();
        if (/skin/i.test(x.name) && c.skin) x.color.set(c.skin);
        if (/^face$/i.test(x.name)) x.color.set("#141414");
        if (c.tint && c.tint[x.name]) x.color.set(c.tint[x.name]);
        x.roughness = 0.62;
        return x;
      }) as unknown as THREE.Material;
      if ((m.material as unknown as THREE.Material[]).length === 1) m.material = (m.material as unknown as THREE.Material[])[0];
    });
    const mixer = new THREE.AnimationMixer(root);
    return { root, mixer, clips: gltf.animations };
  }, [gltf, c.skin, c.tint]);

  if (!inst) return null;
  // which clip plays now
  const steps = c.play ?? [["Idle", 0, true]];
  let cur = steps[0];
  for (const s of steps) if (f >= s[1]) cur = s;
  const clip = inst.clips.find((k) => k.name === cur[0]) ?? inst.clips[0];
  inst.mixer.stopAllAction();
  const act = inst.mixer.clipAction(clip);
  act.reset(); act.play();
  const t = Math.max(0, f - cur[1]) / fps;
  const loop = cur[2] ?? (cur[0] === "Idle" || cur[0] === "Walk" || cur[0] === "Run" || cur[0] === "Walk_Carry" || cur[0] === "Run_Carry");
  act.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); act.clampWhenFinished = true;
  inst.mixer.setTime(loop ? t : Math.min(t, clip.duration - 0.001));

  let p = new THREE.Vector3(...(c.pos ?? [0, 0, 0]));
  if (c.to && c.move) p = p.lerp(new THREE.Vector3(...c.to), ease(Math.min(1, Math.max(0, (f - c.move[0]) / (c.move[1] - c.move[0])))));
  let ry = c.rot ?? 0;
  if (c.turnTo !== undefined && c.turn) ry = ry + (c.turnTo - ry) * ease(Math.min(1, Math.max(0, (f - c.turn[0]) / (c.turn[1] - c.turn[0]))));
  return <primitive object={inst.root} position={p} rotation={[0, ry, 0]} scale={c.scale ?? 1} />;
};
