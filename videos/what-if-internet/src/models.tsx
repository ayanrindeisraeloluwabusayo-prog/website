// Quaternius characters (Ultimate Animated Character Pack, licence: free use, files not redistributed: public/models is
// git-ignored). Every move is a real animation clip played at an exact frame, so nothing moves without a reason.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadUAL, ualReady, Retarget } from "./ual";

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
  const [ready, setReady] = useState(() => names.every((n) => done.has(n)) && ualReady());
  const [handle] = useState(() => (ready ? null : delayRender("models", { timeoutInMilliseconds: 180000 })));
  useEffect(() => { if (ready) return; Promise.all([...names.map(load), loadUAL()]).then(() => { setReady(true); }); }, [ready, names]);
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
  /** extra bone rotations (radians, applied on top of the animation), e.g. { "UpperArm.R": [x, y, z] } */
  pose?: Record<string, [number, number, number]>;
  /** prop held in the right hand */
  hold?: "phone" | "cash" | null;
  /** mouth shape; "talk" opens and closes */
  mouth?: "smile" | "o" | "flat" | "sad" | "talk" | null;
  /** mouth position tweak in head space */
  mouthAt?: [number, number, number];
  /** accessories on the head */
  wear?: ("headphones" | "glasses" | "cap")[];
  /** play this clip on the arms and head instead (e.g. sitting legs + standing arms holding a phone) */
  upper?: Anim;
  /** smooth library animations (86 clips): [clip, start frame, loop?]; moves blend into each other over 8 frames */
  ual?: [string, number, boolean?][];
  /** keep the cartoon's own legs (e.g. chair-sitting pose) and take only the upper body from the library */
  ualUpperOnly?: boolean;
  /** shake the head no */
  shake?: boolean;
  /** 0..1 mouth opening set from outside (talking in time with the voice) */
  mouthOpen?: number;
};
/** Ready-made poses (on top of the animation) */
export const POSE = {
  phone: { "UpperArm.R": [0.15, 0, 0.6], "LowerArm.R": [0, 0, 1.7], Head: [0.3, 0, 0] } as Record<string, [number, number, number]>,
  chairLegs: { "UpperLeg.L": [-1.7, 0, 0], "UpperLeg.R": [-1.7, 0, 0], "LowerLeg.L": [1.75, 0, 0], "LowerLeg.R": [1.75, 0, 0] } as Record<string, [number, number, number]>,
};
const accessory = (kind: string) => {
  const g = new THREE.Group(); const M = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, flatShading: true });
  if (kind === "headphones") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 8, 24, Math.PI), M("#15151a")); band.position.y = 0.75; g.add(band);
    for (const x of [-0.8, 0.8]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 12), M("#e63946")); cup.rotation.z = Math.PI / 2; cup.position.set(x, 0.62, 0.05); g.add(cup); }
  }
  if (kind === "glasses") {
    for (const x of [-0.24, 0.24]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 16), M("#111")); r.position.set(x, 0.7, 0.66); g.add(r); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), M("#111")); b.position.set(0, 0.72, 0.68); g.add(b);
  }
  if (kind === "cap") {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.74, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("#ff8a1f")); top.position.y = 0.72; top.scale.set(1.05, 0.75, 1.05); g.add(top);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 14, 1, false, -Math.PI / 2, Math.PI), M("#ff8a1f")); brim.position.set(0, 0.74, 0.62); g.add(brim);
  }
  return g;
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
    const bones: Record<string, THREE.Object3D> = {};
    root.traverse((o) => { if (o.name) bones[o.name.replace(/[.\s]/g, "")] = o; });
    // phone in the right fist
    const phone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.56, 0.05), new THREE.MeshStandardMaterial({ color: "#16161d", roughness: 0.35, metalness: 0.3 }));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.5), new THREE.MeshBasicMaterial({ color: "#8fd3ff" }));
    screen.position.z = 0.032; phone.add(body, screen); body.castShadow = true;
    const cash = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.08), new THREE.MeshStandardMaterial({ color: "#2f9e44", flatShading: true }));
    // mouth on the head
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), new THREE.MeshStandardMaterial({ color: "#3a1010", roughness: 0.6 }));
    const wear = (c.wear ?? []).map(accessory);
    if (bones["Head"]) wear.forEach((w) => bones["Head"].add(w));
    phone.rotation.y = Math.PI; // screen faces the holder
    // a hidden twin that plays the "upper" clip; its arm/head rotations are copied over
    const twin = skClone(gltf.scene) as THREE.Object3D; const tb: Record<string, THREE.Object3D> = {};
    twin.traverse((o) => { if (o.name) tb[o.name.replace(/[.\s]/g, "")] = o; });
    const tmix = new THREE.AnimationMixer(twin);
    const rt = new Retarget(root, gltf.animations.find((k) => k.name === "Idle"));
    return { root, mixer, clips: gltf.animations, bones, phone, screen, cash, mouth, tb, tmix, rt };
  }, [gltf, c.skin, c.tint, (c.wear ?? []).join()]);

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
  if (c.ual && c.ual.length) {
    let ci = 0; for (let i = 0; i < c.ual.length; i++) if (f >= c.ual[i][1]) ci = i;
    const [nm, st, lp] = c.ual[ci]; const isLoop = lp ?? /_Loop$/.test(nm);
    const prev = ci > 0 ? c.ual[ci - 1] : null; const w = prev ? Math.max(0, 1 - (f - st) / 8) : 0;
    if (!c.ualUpperOnly) inst.mixer.stopAllAction();
    inst.rt.apply(nm, Math.max(0, f - st) / fps, isLoop, prev && w > 0 ? { name: prev[0], t: (f - prev[1]) / fps, loop: prev[2] ?? /_Loop$/.test(prev[0]), w: w * w * (3 - 2 * w) } : undefined, c.ualUpperOnly);
  }
  if (c.upper) {
    const uc = inst.clips.find((k) => k.name === c.upper)!; inst.tmix.stopAllAction(); const ua = inst.tmix.clipAction(uc); ua.reset(); ua.play(); inst.tmix.setTime((f / fps) % uc.duration);
    for (const b of ["ShoulderR", "UpperArmR", "LowerArmR", "FistR", "ShoulderL", "UpperArmL", "LowerArmL", "FistL", "Head", "Neck"]) if (inst.bones[b] && inst.tb[b]) inst.bones[b].quaternion.copy(inst.tb[b].quaternion);
  }
  for (const [b, r] of Object.entries(c.pose ?? {})) { const bone = inst.bones[b.replace(/[.\s]/g, "")]; if (bone) bone.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2]))); }
  if (c.shake && inst.bones["Head"]) inst.bones["Head"].quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(f * 0.45) * 0.45, 0)));
  const fist = inst.bones["FistR"], head = inst.bones["Head"];
  if (fist) { for (const k of [inst.phone, inst.cash]) if (k.parent) k.parent.remove(k);
    if (c.hold === "phone") { fist.add(inst.phone); inst.phone.position.set(0, 0.26, 0.1); inst.phone.rotation.set(0, Math.PI, 0); inst.phone.scale.setScalar(1 / Math.max(0.001, fist.getWorldScale(new THREE.Vector3()).x) * (c.scale ?? 1) * 0.01 * 100); }
    if (c.hold === "cash") { fist.add(inst.cash); inst.cash.position.set(0, 0.3, 0.1); } }
  if (head) { if (inst.mouth.parent) inst.mouth.parent.remove(inst.mouth);
    if (c.mouth) { head.add(inst.mouth); const m = c.mouthAt ?? [0, 0.32, 0.62]; inst.mouth.position.set(m[0], m[1], m[2]);
      const open = c.mouth === "talk" ? (c.mouthOpen !== undefined ? 0.15 + 0.85 * c.mouthOpen : 0.25 + 0.75 * Math.abs(Math.sin(f * 0.9))) : c.mouth === "o" ? 1 : 0.2;
      const w = c.mouth === "o" ? 0.13 : c.mouth === "flat" ? 0.22 : 0.26;
      inst.mouth.scale.set(w, c.mouth === "smile" || c.mouth === "sad" ? 0.06 : 0.16 * open, 0.06);
      inst.mouth.rotation.set(0, 0, 0); } }

  let p = new THREE.Vector3(...(c.pos ?? [0, 0, 0]));
  if (c.to && c.move) p = p.lerp(new THREE.Vector3(...c.to), ease(Math.min(1, Math.max(0, (f - c.move[0]) / (c.move[1] - c.move[0])))));
  let ry = c.rot ?? 0;
  if (c.turnTo !== undefined && c.turn) ry = ry + (c.turnTo - ry) * ease(Math.min(1, Math.max(0, (f - c.turn[0]) / (c.turn[1] - c.turn[0]))));
  return <primitive object={inst.root} position={p} rotation={[0, ry, 0]} scale={c.scale ?? 1} />;
};
