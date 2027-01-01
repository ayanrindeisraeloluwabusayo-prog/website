// 30 s test: "What if the internet went off for a whole week?" with the Mixamo character Aj as the host and centre of
// every shot. Free library movements (UAL) moved onto Aj, plus hand-aimed arms for the phone, blinking, talking mouths
// and shock faces from Aj's own face sheet. Voice B (Fenrir, plain read at 1.2x).
import { makeFigure, FigLook } from "./stickFigure";
import { makeToon, ToonLook } from "./toonFigure";
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { loadUAL, Retarget, MIXAMO_MAP } from "./ual";
import { Bedroom, Living, Street } from "./sets";
import { FONT } from "./cards";
import { WORDS_B } from "./speechB";
import { VOICE_ENV_B } from "./voiceEnvB";

const W = WORDS_B;
const F = (i: number) => W[i].at;
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const voice = (f: number) => VOICE_ENV_B[Math.max(0, Math.min(VOICE_ENV_B.length - 1, Math.round(f)))] ?? 0;

export let aj: THREE.Group | null = null; let ajP: Promise<void> | null = null;
// real Mixamo movements the owner downloaded (same skeleton as Aj: played directly, no transfer)
const MX = ["Idle", "Happy_Idle", "Sad_Idle", "Neutral_Idle", "Talking", "Talking_Phone_Pacing", "Sleeping_Idle", "Getting_Up", "Texting", "Surprised", "Shaking_Head_No", "Defeated", "Stand_To_Sit", "Sitting_Idle", "Sitting_Disapproval", "Walking", "Looking_Around", "Sitting_Talking", "Sitting_Laughing", "Terrified",
  "Lying_Down", "Knocked_Unconscious", "Push_Up", "Treading_Water", "Drinking", "Writing", "Searching_Pockets", "Picking_Up", "Relieved_Sigh", "Crying", "Sad_Walk", "Sneak_Walk", "Nervously_Look_Around", "Thinking", "Waving", "Sitting_Yell", "Sit_To_Stand", "Stunned", "Carrying", "Praying", "Walk_To_Stop", "Edge_Slip", "Putting_Down", "Waking",
  // cave film v2 (acting with props)
  "Crawling", "Low_Crawl", "Kneeling_Down", "Kneel", "Kneeling", "Crouching_Idle", "Rummaging", "Lifting", "Injured_Walk", "Dizzy_Idle", "Old_Man_Walk",
  "Holding_Idle", "Holding_Walk", "Injured_Hurting_Idle", "Falling_Down", "Ducking", "Injured_Wave_Idle", "Climbing_Up_Wall", "Hanging_Idle",
  "Sitting_Rubbing_Arm", "Sitting_Disbelief", "Yawn", "Breathing_Idle", "Opening_A_Lid", "Picking_Up_Object", "Pointing_Forward", "Standing_Up",
  "Look_Over_Shoulder", "Running", "Plant_A_Plant", "Crawl_Backwards", "Push", "Standing_Thumbs_Up", "Jogging_Stumble", "Counting", "Hit_Reaction",
  "Pointing", "Shrugging", "Head_Nod_Yes", "Driving", "Reaction", "Turning", "Looking_Right", "Cheering", "Clapping", "Jogging",
  // one-percent short
  "Victory", "Salute", "Quick_Informal_Bow", "Acknowledging", "Sitting", "Sitting_Cross", "Falling_Back_Death", "Hip_Hop_Dancing_Female"];
const OPTIONAL = new Set(MX.slice(MX.indexOf("Crawling")));
/** frames per second of the video Aj is drawn in (movements play at real speed either way) */
export let AJ_FPS = 30; export const setAjFps = (n: number) => { AJ_FPS = n; };
/** optional per-frame narration loudness for the talking mouth */
let ENV: number[] | null = null; export const setAjVoice = (e: number[] | null) => { ENV = e; };
const mxClips = new Map<string, THREE.AnimationClip>();
export const loadAj = () => (ajP ??= Promise.all([
  new FBXLoader().loadAsync(staticFile("models/Aj.fbx")).then((g) => { aj = g; }),
  ...MX.map((n) => new FBXLoader().loadAsync(staticFile(`models/anims/${n}.fbx`)).then((g) => { const c = g.animations[0]; if (c) { c.name = n; mxClips.set(n, c); } }).catch((e) => { if (!OPTIONAL.has(n)) throw e; })),
]).then(() => undefined));

/** another Mixamo character from public/models (plays the same movements) */
const extra = new Map<string, Promise<THREE.Group>>();
export const loadModel = (name: string) => { if (!extra.has(name)) extra.set(name, new FBXLoader().loadAsync(staticFile(`models/${name}.fbx`)).then((g) => { g.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) ([] as THREE.Material[]).concat(m.material).forEach((mt) => { if (!/Eyes|Brows|Mouth|Lash|Hair/.test(mt.name)) { mt.transparent = false; mt.opacity = 1; } }); if (x.name.startsWith("mixamorig1")) x.name = x.name.replace("mixamorig1", "mixamorig"); }); return g; })); return extra.get(name)!; };

// ---------------- Aj rig helpers ----------------
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3();
/** rotate the main bone in world space, then make its duplicate copies (Aj has several) match it exactly */
const rotateWorld = (bones: THREE.Object3D[], dq: THREE.Quaternion) => {
  const b = bones[0]; if (!b) return; b.parent!.getWorldQuaternion(qa); b.getWorldQuaternion(qb);
  b.quaternion.copy(qa.invert().multiply(dq.clone().multiply(qb))); b.updateMatrixWorld(true);
  const target = new THREE.Quaternion(); b.getWorldQuaternion(target);
  for (const d of bones.slice(1)) { d.parent!.getWorldQuaternion(qa); d.quaternion.copy(qa.invert().multiply(target)); d.updateMatrixWorld(true); }
};
const aim = (bones: THREE.Object3D[], child: THREE.Object3D, dir: THREE.Vector3, k = 1) => {
  if (!bones.length || k <= 0) return; bones[0].getWorldPosition(va); child.getWorldPosition(vb);
  const cur = vb.sub(va).normalize(); const dq = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize());
  rotateWorld(bones, new THREE.Quaternion().slerp(dq, k));
};
type Face = "talk" | "smile" | "shock" | "sad" | "flat" | "cool" | "angry" | "confused" | "sleep" | "wonder";
export type Act = {
  clip: string; t0: number; prev?: { clip: string; t0: number };
  pos: V3; rot: number;
  phone?: number;            // 0..1 hold the phone up in front of the face (right hand)
  phoneHigh?: number;        // 0..1 phone held up high, searching for signal
  phoneEar?: boolean;
  once?: boolean;            // play a Mixamo movement once and hold its last pose (no loop)        // phone shown in the hand only (the movement itself holds it to the ear)
  look?: number;             // extra head pitch (+ = look down)
  face?: Face; blinkOff?: number;
  hold?: Prop; holdL?: Prop;  // things in the right / left hand
  pack?: boolean;            // small backpack on his back
  drape?: boolean;           // the spare hoodie wrapped round his shoulders
  torch?: number;            // 0..1 torch beam on (needs hold or holdL "torch")
  bottle?: number;           // water left in the bottle 0..1
  hat?: "helmet" | "lamp" | "ranger" | "police" | "army" | "space" | "monk"; // on the head: miner's helmet, rescuer's helmet with a lamp, ranger hat
  blanket?: boolean;         // foil blanket round his shoulders
  tall?: number;             // whole-body size (1 = normal; 1.3 = the tall one)
  thin?: number;             // 1 = normal; 0.88 = weeks without food
  screen?: string;           // phone screen colour override (e.g. "#000000" when it dies)
  medal?: boolean;           // gold medal on a green ribbon round his neck
  towel?: boolean;           // a pink bath towel round the waist (morning in the compound)
  robe?: boolean;            // saffron monk robe (chest, skirt, sleeves, maroon sash)
  robeK?: number;            // robe and monk-hood size for models built in other units (1 = Aj)
};
export type Prop = "torch" | "bottle" | "bar" | "rock" | "hoodie" | "phone" | "bag" | "note" | "bank" | "cash" | "jollof" | "bowl" | "case" | "stick" | "mug" | "clock" | "book" | "box" | "pouch" | "charger" | "bible" | "gift" | "cone" | "coneUp";
// face sheet cells (column, row) on Aj's 10 x 10 facial map
const EYES: Record<string, [number, number]> = { open: [0, 0], blink: [2, 3], shock: [4, 8], happy: [2, 2], side: [2, 1] };
const MOUTH: Record<string, [number, number]> = { closed: [0, 0], small: [1, 5], mid: [0, 2], wide: [0, 3], o: [1, 2], sad: [0, 9], smile: [0, 4] };

/** the moody stickman look: Aj's skeleton and movements, drawn as thick chalk lines with a round head */
export type Stick = { fig?: FigLook | ToonLook; c?: string; glow?: string; glowI?: number; w?: number; head?: number; hood?: string; scarf?: string; hair?: string; mask?: boolean; eyes?: boolean };
export const Aj: React.FC<{ act: (g: number) => Act; start: number; model?: THREE.Group; ghost?: number; stick?: Stick }> = ({ act, start, model, ghost, stick }) => {
  const f = start + useCurrentFrame(); // absolute video frame
  const o = useMemo(() => {
    const r = skClone(model ?? aj!) as THREE.Object3D; let eyes: THREE.Texture | null = null, mouth: THREE.Texture | null = null;
    r.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      const mats = ([] as THREE.Material[]).concat(m.material).map((mt) => mt.clone());
      mats.forEach((mt) => { const s = mt as THREE.MeshPhongMaterial;
        if (s.map) { s.map = s.map.clone(); s.map.colorSpace = THREE.SRGBColorSpace; s.map.anisotropy = 8; s.map.needsUpdate = true; }
        if (s.color) s.color.set("#ffffff"); if ("shininess" in s) { s.shininess = 12; s.specular?.set("#333333"); }
        if (/Eyes|Brows|Mouth/.test(mt.name)) { s.alphaMap = null; s.transparent = true; s.alphaTest = 0.35; s.depthWrite = false; s.polygonOffset = true; s.polygonOffsetFactor = -6; s.polygonOffsetUnits = -6; m.renderOrder = 10; }
        if (/Eyes/.test(mt.name) && s.map) eyes = s.map; if (/Mouth/.test(mt.name) && s.map) mouth = s.map; s.needsUpdate = true; });
      m.material = Array.isArray(m.material) ? mats : mats[0]; });
    r.scale.setScalar(0.02 * ((model?.userData?.fit as number) ?? 1)); const g = new THREE.Group(); g.add(r); r.updateMatrixWorld(true);
    const rt = new Retarget(r, undefined, { map: MIXAMO_MAP, srcRef: "A_TPose", hips: "mixamorigHips" });
    const by = (n: string) => { const a: THREE.Object3D[] = []; r.traverse((x) => { if (x.name === n || x.name.replace(":", "") === n) a.push(x); }); return a; };
    const B = { ua: by("mixamorigRightArm"), fa: by("mixamorigRightForeArm"), hand: by("mixamorigRightHand"), fing: by("mixamorigRightHandMiddle1"), head: by("mixamorigHead"), neck: by("mixamorigNeck") };
    const phone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(18, 36, 2.2), new THREE.MeshStandardMaterial({ color: "#17171c", roughness: 0.3 }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(16, 33), new THREE.MeshBasicMaterial({ color: "#9fd8ff" })); scr.position.z = 1.15;
    phone.add(body, scr); phone.scale.setScalar(0.62); phone.position.set(0, 16, 7); phone.rotation.set(0.15, Math.PI, 0); if (B.hand[0]) B.hand[0].add(phone);
    const mixer = new THREE.AnimationMixer(r);
    const lhand = by("mixamorigLeftHand"), spine = by("mixamorigSpine2");
    const R = makeProps(), L = makeProps(); if (B.hand[0]) B.hand[0].add(R.root); if (lhand[0]) lhand[0].add(L.root);
    const pack = makePack(); const drape = makeDrape(); const foil = makeDrape("#c9ccd2", 0.3); if (spine[0]) { spine[0].add(pack); spine[0].add(drape); spine[0].add(foil); }
    const hats = makeHats(); if (B.head[0]) B.head[0].add(hats.root);
    const medal = new THREE.Group(); { const rib = new THREE.Mesh(new THREE.TorusGeometry(11, 1.1, 6, 24, Math.PI), std("#1e8a4a", 0.8)); rib.rotation.z = Math.PI; rib.position.set(0, 10, 0); medal.add(rib);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.2, 24), std("#e8b93a", 0.25, 0.85)); disc.rotation.x = Math.PI / 2; disc.position.set(0, -2, 0); medal.add(disc); }
    medal.position.set(0, 4, 13); medal.visible = false; if (spine[0]) spine[0].add(medal);
    const towel = new THREE.Mesh(new THREE.CylinderGeometry(19, 23, 46, 18, 1, true), std("#ff86b8", 0.95)); (towel.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; towel.castShadow = true;
    towel.position.set(0, -14, 0); towel.visible = false; const hipsB = by("mixamorigHips")[0]; if (hipsB) hipsB.add(towel);
    const robe: THREE.Object3D[] = []; { const RC = std("#e8892a", 0.92), SC = std("#8c2a1e", 0.9); RC.side = THREE.DoubleSide;
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(12, 17, 48, 20, 1, true), RC); skirt.position.set(0, -20, 0); skirt.scale.z = 1.1; if (hipsB) hipsB.add(skirt); robe.push(skirt);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12, 28, 20), RC); chest.position.set(0, -4, -1.5); chest.scale.z = 1.2; if (spine[0]) spine[0].add(chest); robe.push(chest);
      const sash = new THREE.Mesh(new THREE.TorusGeometry(12.5, 2.2, 8, 28), SC); sash.scale.z = 1.2; sash.position.set(0, -2, -1.5); sash.rotation.set(Math.PI / 2, 0.6, 0); if (spine[0]) spine[0].add(sash); robe.push(sash);
      ["mixamorigLeftArm", "mixamorigRightArm"].forEach((n) => { const b = by(n)[0]; if (!b) return; const sl = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 22, 12), RC); sl.position.set(0, 11, 0); b.add(sl); robe.push(sl); });
      robe.forEach((m) => { m.castShadow = true; m.visible = false; m.userData.s0 = m.scale.clone(); m.userData.p0 = m.position.clone(); }); }
    const sk = stick ? (stick.fig ? (() => { r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.visible = false; }); return stick.fig!.style === "toon" ? makeToon(stick.fig as ToonLook, by) : makeFigure(stick.fig as FigLook, by); })() : makeStick(r, stick, by)) : null;
    return { g, r, rt, B, phone, scr, mixer, R, L, pack, drape, foil, hats, medal, towel, robe, sk, eyes: eyes as THREE.Texture | null, mouth: mouth as THREE.Texture | null };
  }, []);
  const a = act(f);
  o.g.position.set(...a.pos); o.g.rotation.set(0, a.rot, 0); { const tk = a.tall ?? 1; o.g.scale.set((a.thin ?? 1) * tk, tk, (a.thin ?? 1) * tk); } o.g.updateMatrixWorld(true);
  const w = a.prev ? Math.max(0, 1 - (f - a.t0) / 10) : 0;
  if (a.clip.startsWith("mx:")) { // a real Mixamo movement
    const c = mxClips.get(a.clip.slice(3))!; o.mixer.stopAllAction(); const ac = o.mixer.clipAction(c); ac.reset(); ac.play();
    const tt = Math.max(0, f - a.t0) / AJ_FPS; o.mixer.setTime(a.once ? Math.min(tt, c.duration - 0.02) : tt % c.duration); o.r.updateMatrixWorld(true); o.rt.syncDups();
  } else {
    const same = a.prev && !a.prev.clip.startsWith("mx:");
    o.rt.apply(a.clip, Math.max(0, f - a.t0) / 30, true, same && a.prev && w > 0 ? { name: a.prev.clip, t: (f - a.prev.t0) / 30, loop: true, w } : undefined);
  }
  o.r.updateMatrixWorld(true);
  // arm aiming in Aj's own space (x = his left, y = up, z = forward)
  const C = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(o.g.quaternion);
  const ph = a.phone ?? 0, hi = a.phoneHigh ?? 0;
  if (ph > 0 && o.B.fa[0] && o.B.hand[0]) {
    aim(o.B.ua, o.B.fa[0], C(-0.18, -0.9, 0.4), ph); aim(o.B.fa, o.B.hand[0], C(0.35, 0.05, 0.94), ph);
    if (o.B.fing[0]) aim(o.B.hand, o.B.fing[0], C(0.15, 0.85, 0.35), ph);
  }
  if (hi > 0 && o.B.fa[0] && o.B.hand[0]) {
    aim(o.B.ua, o.B.fa[0], C(-0.25, 0.9, 0.25), hi); aim(o.B.fa, o.B.hand[0], C(-0.05, 1, 0.15), hi);
    if (o.B.fing[0]) aim(o.B.hand, o.B.fing[0], C(0, 1, 0.2), hi);
  }
  const look = (a.look ?? 0) + 0.32 * ph - 0.15 * hi;
  if (look) rotateWorld(o.B.head, new THREE.Quaternion().setFromAxisAngle(C(1, 0, 0).normalize(), look));
  o.phone.visible = (ph > 0.05 || hi > 0.05 || !!a.phoneEar || a.hold === "phone") && (!a.hold || a.hold === "phone");
  showProp(o.R, a.hold === "phone" ? undefined : a.hold, a); showProp(o.L, a.holdL, a);
  o.pack.visible = !!a.pack; o.drape.visible = !!a.drape; o.foil.visible = !!a.blanket;
  (Object.keys(o.hats.items) as string[]).forEach((k) => { o.hats.items[k].visible = a.hat === k; }); o.hats.lamp.intensity = a.hat === "lamp" ? 260 : 0;
  (o.scr.material as THREE.MeshBasicMaterial).color.set(a.screen ?? (a.face === "shock" || a.face === "sad" ? "#e5484d" : "#9fd8ff")); o.medal.visible = !!a.medal; o.towel.visible = !!a.towel; { const rk = a.robeK ?? 1; o.robe.forEach((m) => { m.visible = !!a.robe; m.scale.copy(m.userData.s0).multiplyScalar(rk); m.position.copy(m.userData.p0).multiplyScalar(rk); }); const mk = o.hats.items.monk; if (mk) mk.scale.setScalar(rk); }
  // face: blink, talk with the voice, expressions
  const p = (f + (a.blinkOff ?? 0)) % Math.round(97 * AJ_FPS / 30); const blink = p < 4;
  const face = a.face ?? "talk"; const v = ENV ? (ENV[Math.max(0, Math.min(ENV.length - 1, f))] ?? 0) : voice(f);
  const e = face === "shock" ? EYES.shock : blink ? EYES.blink : face === "smile" ? (f % 200 < 100 ? EYES.open : EYES.open) : EYES.open;
  const m = face === "shock" ? MOUTH.o : face === "sad" ? MOUTH.sad : face === "smile" ? MOUTH.smile : face === "flat" ? MOUTH.closed
    : v < 0.12 ? MOUTH.closed : v < 0.38 ? MOUTH.small : v < 0.7 ? MOUTH.mid : MOUTH.wide;
  if (o.eyes) o.eyes.offset.set(e[0] * 0.1, -e[1] * 0.1);
  if (o.mouth) o.mouth.offset.set(m[0] * 0.1, -m[1] * 0.1);
  if (ghost !== undefined) o.r.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.castShadow = false;
    ([] as THREE.Material[]).concat(m.material).forEach((mt) => { const s = mt as THREE.MeshPhongMaterial; s.transparent = true; s.opacity = ghost; s.depthWrite = false; if (s.emissive) s.emissive.set("#5f86c8"); }); });
  if (o.sk) { o.g.updateMatrixWorld(true); const sf = (o.sk as { setFace?: (e: Face, f: number) => void }).setFace; if (sf) sf(a.face ?? "cool", f + (a.blinkOff ?? 0)); o.sk.update(); return <><primitive object={o.g} /><primitive object={o.sk.root} /></>; }
  return <primitive object={o.g} />;
};

// ---------------- the stickman body (world space, rebuilt from the bones every frame) ----------------
const makeStick = (r: THREE.Object3D, st: Stick, by: (n: string) => THREE.Object3D[]) => {
  r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.visible = false; });
  const bone = (n: string) => by("mixamorig" + n)[0];
  const J = { hips: bone("Hips"), sp: bone("Spine2"), neck: bone("Neck"), head: bone("Head"), top: bone("HeadTop_End"),
    la: bone("LeftForeArm"), lh: bone("LeftHand"), lf: bone("LeftHandMiddle1"), ra: bone("RightForeArm"), rh: bone("RightHand"), rf: bone("RightHandMiddle1"),
    lk: bone("LeftLeg"), lan: bone("LeftFoot"), lt: bone("LeftToeBase"), rk: bone("RightLeg"), ran: bone("RightFoot"), rt: bone("RightToeBase") };
  const w = st.w ?? 0.075, HR = st.head ?? 0.3;
  const mat = new THREE.MeshStandardMaterial({ color: st.c ?? "#ece8dd", roughness: 0.55, emissive: st.glow ?? "#202020", emissiveIntensity: st.glowI ?? 0.35 });
  const root = new THREE.Group();
  const cyl = new THREE.CylinderGeometry(w, w, 1, 14), ball = new THREE.SphereGeometry(w, 14, 10);
  const seg = () => { const m = new THREE.Mesh(cyl, mat); m.castShadow = true; root.add(m); return m; };
  const dot = () => { const m = new THREE.Mesh(ball, mat); m.castShadow = true; root.add(m); return m; };
  const chains = [["hips", "neck"], ["sh", "la", "lh", "lf"], ["sh", "ra", "rh", "rf"], ["hips", "lk", "lan", "lt"], ["hips", "rk", "ran", "rt"]];
  const segs = chains.map((c) => c.slice(1).map(() => seg())); const dots = chains.map((c) => c.map(() => dot()));
  const head = new THREE.Group(); root.add(head);
  const hb = new THREE.Mesh(new THREE.SphereGeometry(HR, 32, 24), mat); hb.castShadow = true; head.add(hb);
  if (st.eyes !== false) { const em = new THREE.MeshBasicMaterial({ color: "#121212" }); [-1, 1].forEach((k) => { const e = new THREE.Mesh(new THREE.SphereGeometry(HR * 0.09, 10, 8), em); e.position.set(k * HR * 0.3, HR * 0.08, HR * 0.93); head.add(e); }); }
  if (st.hood) { const hm = new THREE.MeshStandardMaterial({ color: st.hood, roughness: 0.9, side: THREE.DoubleSide });
    const h = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.16, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hm); h.rotation.x = -0.55; h.position.set(0, HR * 0.05, -HR * 0.12); h.castShadow = true; head.add(h); }
  if (st.mask) { const mm = new THREE.Mesh(new THREE.BoxGeometry(HR * 0.62, HR * 0.34, HR * 0.3), new THREE.MeshStandardMaterial({ color: "#1b2330", roughness: 0.4, emissive: "#2f7fd8", emissiveIntensity: 0.35 })); mm.position.set(0, -HR * 0.38, HR * 0.86); head.add(mm); }
  if (st.hair) { const hm = new THREE.MeshStandardMaterial({ color: st.hair, roughness: 0.8 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.05, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), hm); cap.rotation.x = -0.35; head.add(cap);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.16, HR * 0.07, HR * 1.6, 10), hm); tail.position.set(0, -HR * 0.55, -HR * 1.0); tail.rotation.x = 0.35; head.add(tail); }
  let scarf: THREE.Group | null = null;
  if (st.scarf) { scarf = new THREE.Group(); const sm = new THREE.MeshStandardMaterial({ color: st.scarf, roughness: 0.85 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w * 2.2, w * 0.9, 10, 20), sm); ring.rotation.x = Math.PI / 2; scarf.add(ring);
    const end = new THREE.Mesh(new THREE.BoxGeometry(w * 1.6, HR * 1.3, w * 0.7), sm); end.position.set(w * 1.2, -HR * 0.6, w * 2.0); scarf.add(end); root.add(scarf); }
  const P = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  const up = new THREE.Vector3(0, 1, 0);
  const update = () => {
    const pos: Record<string, THREE.Vector3> = {}; (Object.keys(J) as (keyof typeof J)[]).forEach((k) => { if (J[k]) pos[k] = P(J[k]); });
    pos.sh = pos.sp.clone().lerp(pos.neck, 0.7);
    // hands: stop at the knuckles, feet: stop at the toes
    chains.forEach((c, ci) => { for (let i = 0; i < c.length; i++) { const a = pos[c[i]]; dots[ci][i].position.copy(a);
      if (i + 1 < c.length) { const b = pos[c[i + 1]]; const m = segs[ci][i]; const d = b.clone().sub(a); const L = d.length();
        m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(1e-4, L), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); } } });
    const hq = J.head.getWorldQuaternion(new THREE.Quaternion());
    const hd = pos.top.clone().sub(pos.head).normalize(); // the head sits right on top of the neck line
    head.position.copy(pos.neck).addScaledVector(hd, HR * 1.05); head.quaternion.copy(hq);
    if (scarf) { scarf.position.copy(pos.sh); scarf.quaternion.copy(J.neck.getWorldQuaternion(new THREE.Quaternion())); }
  };
  return { root, update };
};

// ---------------- props (sizes in hand-bone units; the phone above is 36 tall) ----------------
const std = (c: string, r = 0.6, m = 0, e?: string) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 1 } : {}) });
type Props = { root: THREE.Group; items: Record<Prop, THREE.Object3D>; beam: THREE.SpotLight; cone: THREE.Mesh; water: THREE.Mesh; lens: THREE.Mesh };
const makeProps = (): Props => {
  const root = new THREE.Group(); const items = {} as Record<Prop, THREE.Object3D>;
  const add = (k: Prop, o: THREE.Object3D) => { o.visible = false; root.add(o); items[k] = o; o.traverse((x) => { (x as THREE.Mesh).castShadow = true; }); };
  // torch: along the hand's length, pointing out past the fingers
  const t = new THREE.Group(); const tb = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.4, 34, 14), std("#2a2d33", 0.35, 0.6)); t.add(tb);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 4.2, 9, 14), std("#3a3e46", 0.3, 0.7)); head.position.y = 20; t.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(5, 16), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); lens.rotation.x = -Math.PI / 2; lens.position.y = 24.6; t.add(lens);
  const beam = new THREE.SpotLight("#fff2d2", 0, 30, 0.42, 0.55, 1.1); beam.position.y = 25; const tgt = new THREE.Object3D(); tgt.position.y = 400; t.add(beam, tgt); beam.target = tgt; 
  const cone = new THREE.Mesh(new THREE.ConeGeometry(70, 260, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3d0", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cone.rotation.x = Math.PI; cone.position.y = 25 + 130; t.add(cone); cone.castShadow = false;
  t.position.set(-1, 8, 3); add("torch", t);
  // water bottle (clear, with a water level)
  const b = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 44, 16), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.35, roughness: 0.1 })); b.add(glass);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 1, 16), new THREE.MeshStandardMaterial({ color: "#5fb0e8", transparent: true, opacity: 0.8, roughness: 0.1 })); b.add(water);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 6, 12), std("#2f7de1", 0.4)); cap.position.y = 25; b.add(cap);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(7.15, 7.15, 12, 16, 1, true), std("#ffffff", 0.7)); label.position.y = -2; b.add(label);
  b.position.set(0, 10, 4); add("bottle", b);
  // granola bar
  const bar = new THREE.Mesh(new THREE.BoxGeometry(9, 28, 3), std("#e2a33a", 0.5)); bar.position.set(0, 10, 4); add("bar", bar);
  // rock for scratching the wall
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 0), std("#8a8378", 0.95)); (rock.material as THREE.MeshStandardMaterial).flatShading = true; rock.position.set(0, 9, 4); add("rock", rock);
  // folded hoodie
  const hd = new THREE.Mesh(new THREE.BoxGeometry(30, 22, 9), std("#c0392b", 0.9)); hd.position.set(0, 12, 6); add("hoodie", hd);
  // small bag held by the strap
  const bg = new THREE.Group(); const bb = new THREE.Mesh(new THREE.BoxGeometry(30, 36, 16), std("#2e5d4b", 0.8)); bb.position.y = 26; bg.add(bb);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(6, 1.4, 6, 12), std("#1e3b30", 0.8)); strap.position.y = 6; bg.add(strap); add("bag", bg);
  // alms bowl held up in front
  const bw = new THREE.Mesh(new THREE.SphereGeometry(10, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std("#4a2a18", 0.5)); (bw.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; bw.position.set(0, 10, 8); add("bowl", bw);
  // suitcase hanging from the hand by its handle
  const sc = new THREE.Group(); const sb = new THREE.Mesh(new THREE.BoxGeometry(40, 50, 16), std("#7a2333", 0.55)); sb.position.y = -22; sc.add(sb);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(5, 1.4, 6, 12, Math.PI), std("#222", 0.4)); sh.position.y = 3; sc.add(sh);
  [-1, 1].forEach((k) => { const w = new THREE.Mesh(new THREE.BoxGeometry(2, 50, 16.4), std("#c9a24a", 0.4, 0.5)); w.position.set(k * 12, -22, 0); sc.add(w); }); sc.position.set(0, 6, 0); add("case", sc);
  // tall walking staff along the hand
  const st = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 150, 8), std("#7a5230", 0.8)); st.position.set(0, 8, 4); add("stick", st);
  // tea mug
  const mg = new THREE.Group(); const mb = new THREE.Mesh(new THREE.CylinderGeometry(5, 4.6, 11, 16), std("#f4f1ea", 0.4)); mg.add(mb);
  const mh = new THREE.Mesh(new THREE.TorusGeometry(3, 1, 6, 12), std("#f4f1ea", 0.4)); mh.position.set(5.5, 0, 0); mg.add(mh);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(4.6, 16), std("#7a4a22", 0.3)); tea.rotation.x = -Math.PI / 2; tea.position.y = 5.4; mg.add(tea); mg.position.set(0, 9, 6); add("mug", mg);
  // ice cream cone (waffle cone pointing down, two scoops on top); "cone" points along the fingers (for a raised hand),
  // "coneUp" is flipped so it stands upright in a relaxed, hanging hand
  const mkCone = () => { const g = new THREE.Group(); const wf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 15, 14), std("#d9a35a", 0.8)); wf.rotation.x = Math.PI; wf.position.y = -2; g.add(wf);
    const sc1 = new THREE.Mesh(new THREE.SphereGeometry(4.8, 16, 12), std("#ffb6d0", 0.5)); sc1.position.y = 7.5; g.add(sc1);
    const sc2 = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), std("#fff4e6", 0.5)); sc2.position.y = 13; g.add(sc2);
    const chy = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), std("#d4202a", 0.3)); chy.position.y = 17.6; g.add(chy); return g; };
  const ic = mkCone(); ic.position.set(0, 14, 6); add("cone", ic);
  const icuIn = mkCone(); icuIn.rotation.x = Math.PI; const icu = new THREE.Group(); icu.add(icuIn); icu.position.set(0, 10, -3); add("coneUp", icu);
  // twin-bell alarm clock held in the hand
  const ck = new THREE.Group(); const ckb = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 5, 24), std("#d4202a", 0.35)); ckb.rotation.x = Math.PI / 2; ck.add(ckb);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(7.6, 24), std("#f8f4ea", 0.5)); cf.position.z = 2.6; ck.add(cf);
  [-1, 1].forEach((k) => { const bl = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#c9ced6", 0.3, 0.7)); bl.position.set(k * 5.5, 8, 0); bl.rotation.z = -k * 0.5; ck.add(bl); });
  const hh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5, 0.4), std("#111", 0.5)); hh.position.set(0, 2.2, 2.9); ck.add(hh); const mh2 = new THREE.Mesh(new THREE.BoxGeometry(4, 0.8, 0.4), std("#111", 0.5)); mh2.position.set(1.8, 0, 2.9); ck.add(mh2);
  ck.position.set(0, 10, 7); add("clock", ck);
  // a book held open
  const bk = new THREE.Group(); [-1, 1].forEach((k) => { const pg = new THREE.Mesh(new THREE.BoxGeometry(11, 15, 1.2), std(k < 0 ? "#f4f1ea" : "#efeadc", 0.8)); pg.position.set(k * 5.6, 0, 0); pg.rotation.y = k * 0.25; bk.add(pg); });
  const cv2 = new THREE.Mesh(new THREE.BoxGeometry(23, 16, 0.6), std("#1e6bb8", 0.6)); cv2.position.z = -1; bk.add(cv2); bk.position.set(4, 8, 10); bk.rotation.x = -0.7; add("book", bk);
  // cardboard box carried in both hands (Carrying)
  const bx = new THREE.Mesh(new THREE.BoxGeometry(34, 24, 24), std("#b08a5a", 0.9)); bx.position.set(-14, 4, 8); add("box", bx);
  // phone pouch (small zipped case), phone charger (plug + cable), black Bible, wrapped gift
  const pu = new THREE.Mesh(new THREE.BoxGeometry(11, 18, 3), std("#2a2c30", 0.7)); pu.position.set(0, 10, 6); add("pouch", pu);
  const chg = new THREE.Group(); const cbx = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 7), std("#f4f4f2", 0.4)); chg.add(cbx);
  [-1.5, 1.5].forEach((x) => { const pin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3, 0.4), std("#c9ced6", 0.3, 0.8)); pin.position.set(x, 5, 0); chg.add(pin); });
  const cab = new THREE.Mesh(new THREE.TorusGeometry(6, 0.6, 6, 16, Math.PI * 1.4), std("#f4f4f2", 0.5)); cab.position.set(0, -7, 0); chg.add(cab); chg.position.set(0, 10, 6); add("charger", chg);
  const bbl = new THREE.Group(); const bcv = new THREE.Mesh(new THREE.BoxGeometry(14, 19, 4), std("#16171a", 0.6)); bbl.add(bcv);
  const cr1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8, 0.3), std("#e0b84a", 0.3, 0.8)); cr1.position.set(0, 1, 2.1); bbl.add(cr1); const cr2 = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 0.3), std("#e0b84a", 0.3, 0.8)); cr2.position.set(0, 3, 2.1); bbl.add(cr2);
  bbl.position.set(0, 10, 7); add("bible", bbl);
  const gf = new THREE.Group(); const gb = new THREE.Mesh(new THREE.BoxGeometry(20, 16, 20), std("#c8202a", 0.5)); gf.add(gb); const rb1 = new THREE.Mesh(new THREE.BoxGeometry(21, 16.4, 3), std("#e0b84a", 0.4)); gf.add(rb1);
  const rb2 = new THREE.Mesh(new THREE.BoxGeometry(3, 16.4, 21), std("#e0b84a", 0.4)); gf.add(rb2); gf.position.set(0, 8, 12); add("gift", gf);
  // folded paper note
  const note = new THREE.Mesh(new THREE.BoxGeometry(18, 24, 0.6), std("#f4efe2", 0.9)); note.position.set(0, 12, 4); add("note", note);
  // power bank (dark, four blue lights, yellow label)
  const pb = new THREE.Group(); const pbb = new THREE.Mesh(new THREE.BoxGeometry(24, 42, 9), std("#22252b", 0.35, 0.2)); pb.add(pbb);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(1.2, 10), new THREE.MeshBasicMaterial({ color: "#4dd8ff" })); l.position.set(-5.4 + i * 3.6, -13, 4.6); pb.add(l); }
  const pbl = new THREE.Mesh(new THREE.PlaneGeometry(15, 3.4), new THREE.MeshBasicMaterial({ color: "#ffd23f" })); pbl.position.set(0, 6, 4.6); pb.add(pbl);
  pb.position.set(0, 14, 7); add("bank", pb);
  // a fat stack of naira notes
  const cs = new THREE.Group(); const cb = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 8), std("#5fa86a", 0.8)); cs.add(cb);
  const band = new THREE.Mesh(new THREE.BoxGeometry(6, 16.4, 8.4), std("#f4efe2", 0.8)); cs.add(band); cs.position.set(0, 12, 6); add("cash", cs);
  // a clear takeaway pack of jollof rice (red lid tucked under)
  const jl = new THREE.Group(); const box = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 20), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, roughness: 0.1 })); jl.add(box);
  const rice = new THREE.Mesh(new THREE.BoxGeometry(24, 6, 18), std("#e2561c", 0.9)); rice.position.y = -1; jl.add(rice);
  jl.position.set(0, 12, 8); jl.rotation.x = 1.2; add("jollof", jl);
  add("phone", new THREE.Group());
  return { root, items, beam, cone, water, lens };
};
const makePack = () => { const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(30, 36, 16), std("#2e5d4b", 0.8)); g.add(body);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 4), std("#24493b", 0.8)); pocket.position.set(0, -8, -9); g.add(pocket);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(31, 6, 17), std("#24493b", 0.8)); lid.position.y = 18; g.add(lid);
  g.traverse((x) => { (x as THREE.Mesh).castShadow = true; }); g.position.set(0, 2, -13); g.scale.setScalar(0.55); g.visible = false; return g; };
const makeDrape = (col = "#c0392b", metal = 0) => { const g = new THREE.Group();
  const m = std(col, metal ? 0.25 : 0.95, metal); const back = new THREE.Mesh(new THREE.CylinderGeometry(15, 17, 26, 16, 1, true, Math.PI * 0.55, Math.PI * 0.9), m); back.material.side = THREE.DoubleSide; back.position.set(0, 8, 0);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); hood.position.set(0, 18, -12); hood.rotation.x = -1.1;
  g.add(back, hood); g.traverse((x) => { (x as THREE.Mesh).castShadow = true; }); g.visible = false; return g; };
const makeHats = () => { const root = new THREE.Group(); const items: Record<string, THREE.Object3D> = {};
  const dome = (c: string) => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(c, 0.4)); g.add(d);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 1.2, 20), std(c, 0.4)); brim.position.y = 0.3; g.add(brim); g.position.set(0, 12, 0); return g; };
  const helmet = dome("#f2c230"); items.helmet = helmet;
  const army = dome("#4b5a2a"); items.army = army;
  const space = new THREE.Group(); { const glass = new THREE.Mesh(new THREE.SphereGeometry(19, 24, 18), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.32, roughness: 0.02, metalness: 0.5, depthWrite: false, emissive: "#6fa8e8", emissiveIntensity: 0.15 }));
    glass.position.set(0, 4, 2); const ring = new THREE.Mesh(new THREE.TorusGeometry(13, 3, 10, 28), std("#f2f2f0", 0.5)); ring.rotation.x = Math.PI / 2; ring.position.set(0, -12, 1);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshBasicMaterial({ color: "#008751" })); flag.position.set(8, -10, 11); space.add(glass, ring); } items.space = space;
  const lampH = dome("#e8562a"); const lampBox = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 4, 12), std("#222", 0.4)); lampBox.rotation.x = Math.PI / 2; lampBox.position.set(0, 6, 12); lampH.add(lampBox);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 12), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); glow.position.set(0, 6, 14.1); lampH.add(glow); items.lamp = lampH;
  const lamp = new THREE.SpotLight("#fff6e0", 0, 30, 0.45, 0.5, 1.1); lamp.position.set(0, 6, 14); const tg = new THREE.Object3D(); tg.position.set(0, -40, 400); lampH.add(lamp, tg); lamp.target = tg;
  const ranger = new THREE.Group(); const crown = new THREE.Mesh(new THREE.CylinderGeometry(8, 10, 9, 16), std("#8a6a3a", 0.8)); crown.position.y = 4; const rb = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 1, 24), std("#8a6a3a", 0.8));
  ranger.add(crown, rb); ranger.position.set(0, 13, 0); items.ranger = ranger;
  const police = new THREE.Group(); const pc = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 11, 7, 20), std("#1b2a4a", 0.6)); pc.position.y = 4;
  const pb = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.2, 2, 20), std("#0d0f14", 0.4)); pb.position.y = 1.2; const vis = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 7), std("#0d0f14", 0.3)); vis.position.set(0, 0.6, 12);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 0.6), std("#e8c45a", 0.3)); badge.position.set(0, 4.5, 11.6); police.add(pc, pb, vis, badge); police.position.set(0, 12, 0); items.police = police;
  const monk = new THREE.Group(); { const h = new THREE.Mesh(new THREE.SphereGeometry(21, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), std("#d9782a", 0.9)); h.rotation.x = -0.3; h.position.set(0, 17, -3); (h.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; h.castShadow = true; monk.add(h); } items.monk = monk;
  Object.values(items).forEach((o) => { o.visible = false; root.add(o); }); return { root, items, lamp }; };
const showProp = (P: Props, k: Prop | undefined, a: Act) => {
  (Object.keys(P.items) as Prop[]).forEach((n) => { P.items[n].visible = n === k; });
  const on = k === "torch" ? (a.torch ?? 0) : 0; P.beam.intensity = 400 * on; P.cone.visible = on > 0.05; (P.cone.material as THREE.MeshBasicMaterial).opacity = 0.06 * on;
  (P.lens.material as THREE.MeshBasicMaterial).color.set(on > 0.3 ? "#fffbe8" : "#555"); P.beam.castShadow = false;
  const lvl = Math.max(0.02, Math.min(1, a.bottle ?? 0.5)); P.water.scale.y = 40 * lvl; P.water.position.y = -21 + 20 * lvl; P.water.visible = (a.bottle ?? 0.5) > 0.01;
};

// ---------------- camera ----------------
const Rig: React.FC<{ p: V3; l: V3; p2?: V3; l2?: V3; len: number }> = ({ p, l, p2, l2, len }) => {
  const f = useCurrentFrame(); const { camera } = useThree(); const t = ease(Math.min(1, f / len));
  camera.position.copy(new THREE.Vector3(...p).lerp(new THREE.Vector3(...(p2 ?? p)), t)); camera.lookAt(new THREE.Vector3(...l).lerp(new THREE.Vector3(...(l2 ?? l)), t)); return null;
};
const Canvas3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    {children}
    <directionalLight position={[2.5, 5, 6]} intensity={1.1} color="#ffe2c4" />
    <pointLight position={[-2.5, 4, 3]} intensity={6} distance={12} color="#9ff3ff" />
  </ThreeCanvas>
);

// ---------------- shots (Aj is in every one) ----------------
type SP = { start: number; len: number };
const S = (i: number) => F(i) - 2;
const Hook3D: React.FC<SP> = ({ start, len }) => (
  <Canvas3><Rig p={[0.4, 3.2, 10.5]} l={[0, 2.6, 0]} p2={[0.2, 3.1, 8.2]} len={len} /><Living />
    <Aj start={start} act={() => ({ clip: "mx:Talking", t0: start, pos: [0, 0, 0], rot: 0.1, face: "talk" })} /></Canvas3>
);
const WakeUp: React.FC<SP> = ({ start, len }) => {
  const up = F(11) + 6; const phoneAt = F(15); const gone = F(24);
  return <Canvas3><Rig p={[-1.5, 3.4, 9.5]} l={[-4.6, 1.6, 0]} p2={[-3.6, 3.3, 6.6]} l2={[-5.4, 2.6, 0]} len={len} /><Bedroom />
    <Aj start={start} act={(g) => {
      const P: V3 = [-5.6, 0, 0.2];
      if (g < up) return { clip: "mx:Sleeping_Idle", t0: start, pos: P, rot: 0.5, face: "flat", blinkOff: 50 };
      if (g < phoneAt) return { clip: "mx:Getting_Up", t0: up, once: true, pos: P, rot: 0.5, face: "flat" };
      if (g < gone) return { clip: "mx:Texting", t0: phoneAt, pos: P, rot: 0.5, phoneEar: true, face: "flat" };
      return { clip: "mx:Surprised", t0: gone, once: true, pos: P, rot: 0.5, face: "shock" }; }} /></Canvas3>;
};
const NotSlow: React.FC<SP> = ({ start, len }) => {
  const week = F(34);
  return <Canvas3><Rig p={[0.6, 3.3, 8.4]} l={[0, 2.6, 0]} p2={[0.3, 3.2, 7.0]} len={len} /><Living tv="static" />
    <Aj start={start} act={(g) => {
      if (g < week) return { clip: "mx:Shaking_Head_No", t0: start, pos: [0, 0, 0], rot: 0.15, face: g >= F(32) ? "shock" : "talk" };
      return { clip: "mx:Defeated", t0: week, once: true, pos: [0, 0, 0], rot: 0.15, face: "sad" }; }} /></Canvas3>;
};
const SEAT: V3 = [0, 0.55, -2.75];
const Couch: React.FC<SP> = ({ start, len }) => (
  <Canvas3><Rig p={[1.0, 3.2, 7.4]} l={[0, 2.3, -3.0]} p2={[0.5, 3.0, 6.0]} len={len} /><Living />
    <Aj start={start} act={(g) => { const sat = start + 40;
      if (g < sat) return { clip: "mx:Stand_To_Sit", t0: start, once: true, pos: SEAT, rot: 0, face: "smile" };
      if (g < F(60)) return { clip: "mx:Sitting_Idle", t0: sat, pos: SEAT, rot: 0, phone: ramp(g, sat, sat + 10), look: -0.28, face: "smile" };
      return { clip: "mx:Sitting_Idle", t0: F(60), pos: SEAT, rot: 0, phone: 0.8, look: -0.28, face: "flat" }; }} /></Canvas3>
);
const Follow: React.FC<{ x: (f: number) => number }> = ({ x }) => { const f = useCurrentFrame(); const { camera } = useThree(); const X = x(f);
  camera.position.set(X + 1.8, 3.2, 8.4 - Math.min(1, f / 150) * 1.6); camera.lookAt(X, 2.5, 0); return null; };
const Offline: React.FC<SP> = ({ start, len }) => {
  const stop = F(78); const X = (g: number) => -3 + (Math.min(g, stop) - start) * 0.04;
  return <Canvas3><Follow x={(f) => X(start + f)} /><Street />
    <Aj start={start} act={(g) => {
      if (g < stop) return { clip: "mx:Walking", t0: start, pos: [X(g), 0, 0], rot: Math.PI / 2, phoneHigh: 1, face: "flat" };
      if (g < stop + 40) return { clip: "mx:Surprised", t0: stop, once: true, pos: [X(g), 0, 0], rot: Math.PI / 2 - 1.2 * ramp(g, stop, stop + 12), face: "shock" };
      return { clip: "mx:Looking_Around", t0: stop + 40, pos: [X(g), 0, 0], rot: Math.PI / 2 - 1.2, face: "shock" }; }} /></Canvas3>;
};
const Silent: React.FC<SP> = ({ start, len }) => (
  <Canvas3><Rig p={[0.4, 3.0, 6.2]} l={[0, 2.4, -3.0]} p2={[0.2, 2.9, 5.0]} len={len} /><Living />
    <Aj start={start} act={(g) => g < F(94)
      ? { clip: "mx:Sitting_Idle", t0: start, pos: SEAT, rot: 0, phone: 1, look: -0.28, face: "flat" }
      : { clip: "mx:Sitting_Idle", t0: start, pos: SEAT, rot: 0, phone: 0.8, look: -0.28, face: "sad" }} /></Canvas3>
);

// ---------------- 2D ----------------
const stroke: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontStyle: "italic", letterSpacing: -1, paintOrder: "stroke fill", WebkitTextStroke: "16px #0d0d10", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.25))" } as React.CSSProperties;
const Hook: React.FC = () => { const f = useCurrentFrame();
  const w = (i: number): React.CSSProperties => ({ opacity: f >= W[i].at - 1 ? 1 : 0, display: "inline-block", marginRight: 18, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})` });
  return <>
    <div style={{ ...stroke, position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 110, color: "#ffe23b" }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ ...stroke, position: "absolute", top: 235, left: 0, right: 0, textAlign: "center", fontSize: 112, color: "#fff" }}><span style={w(2)}>the</span><span style={w(3)}>internet</span></div>
    <div style={{ ...stroke, position: "absolute", top: 1170, left: 40, right: 40, textAlign: "center", fontSize: 92, lineHeight: 1.05, color: "#fff" }}>
      {[4, 5, 6, 7].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}<span style={{ ...w(8), color: "#ffe23b" }}>whole</span><span style={{ ...w(9), color: "#ffe23b" }}>week?</span></div></>; };
const FIRST = 10;
const PHR: { a: number; b: number }[] = (() => { const o: { a: number; b: number }[] = []; let a = FIRST; for (let i = FIRST; i < W.length; i++) { if (/[.,?!:;"]$|\.\.\.$/.test(W[i].w) || i - a >= 4) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC = () => { const f = useCurrentFrame(); if (f < F(FIRST) - 2) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.18, color: "#ffe23b", transform: `scale(${interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.85, 1], clamp)})`,
    WebkitTextStroke: "8px #141414", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.55)" } as React.CSSProperties}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>; };
const Pill: React.FC<{ text: string; at: number; top?: number; bg?: string }> = ({ text, at, top = 150, bg = "#2f9e6a" }) => { const f = useCurrentFrame(); const k = ramp(f, at, at + 8);
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
    <div style={{ background: bg, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: "12px 30px", borderRadius: 12, border: "3px solid rgba(255,255,255,0.75)", transform: `scale(${0.8 + 0.2 * k})` }}>{text}</div></div>; };

export const AJ_FRAMES = 900;
const SHOTS: { a: number; b: number; C: React.FC<SP>; ui?: React.ReactNode }[] = [
  { a: 0, b: S(10), C: Hook3D },
  { a: S(10), b: S(26), C: WakeUp, ui: <Pill text="NO INTERNET ✗" at={F(24)} bg="#e5484d" /> },
  { a: S(26), b: S(43), C: NotSlow, ui: <><Pill text="NOT SLOW" at={F(26)} /><Pill text="NOT THE NETWORK" at={F(28)} top={228} bg="#7a5cc6" /><Pill text="COMPLETELY GONE" at={F(32)} top={306} bg="#e5484d" /></> },
  { a: S(43), b: S(70), C: Couch, ui: <><Pill text="RESTART 🔄" at={F(51)} /><Pill text="DATA OFF / ON" at={F(54)} top={228} bg="#7a5cc6" /><Pill text="SIM OUT, SIM IN" at={F(62)} top={306} bg="#e58a2b" /></> },
  { a: S(70), b: S(90), C: Offline, ui: <Pill text="THE WHOLE WORLD IS OFFLINE" at={F(78)} bg="#e5484d" /> },
  { a: S(90), b: AJ_FRAMES, C: Silent, ui: <Pill text="WHATSAPP: SILENT" at={F(92)} /> },
];
export const AjHost: React.FC = () => {
  const f = useCurrentFrame();
  const [ok, setOk] = useState(!!aj);
  const [h] = useState(() => (aj ? null : delayRender("aj")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < S(10) ? <Hook /> : null}
    <Caption />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [AJ_FRAMES - 12, AJ_FRAMES], [0, 1], clamp) }} />
    <Audio src={staticFile("media/voiceB.mp3")} volume={(x) => (x > AJ_FRAMES - 12 ? Math.max(0, (AJ_FRAMES - x) / 12) : 1)} />
    <Audio src={staticFile("music_ponpon.wav")} volume={(x) => 0.3 * Math.min(1, x / 6) * (x > AJ_FRAMES - 12 ? Math.max(0, (AJ_FRAMES - x) / 12) : 1)} />
    {SHOTS.slice(1).map((s, i) => <Sequence key={`w${i}`} from={s.a - 15} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>)}
  </AbsoluteFill>;
};
