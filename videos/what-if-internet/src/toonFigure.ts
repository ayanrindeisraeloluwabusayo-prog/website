// The owner's toon stickman (inspired by the round-head 3D stickman look the owner sent, our own design, no brand logos):
// a big round matte head with an expressive cartoon face (eye whites, pupils, moving lids with lashes, thick brows, mouth),
// a thin neck, chunky cartoon hands with five fingers, and real clothes that change with the scene.
// Drawn from Aj's skeleton every frame, so every Mixamo movement works.
import * as THREE from "three";
import { buildPart, Cap } from "./smoothBody";
const CACHE = new Map<string, THREE.BufferGeometry>();

export type Outfit = "pajamas" | "hoodie" | "tee" | "none";
export type ToonLook = { style: "toon"; body?: "smooth" | "parts"; skin?: "black" | "white"; outfit?: Outfit; top?: string; bottom?: string; shoe?: string; stripe?: string };
export type Expr = "cool" | "talk" | "smile" | "shock" | "sad" | "flat" | "angry" | "confused" | "sleep" | "wonder";

const UP = new THREE.Vector3(0, 1, 0);
type EX = { lid: number; slant: number; by: [number, number]; bt: [number, number]; pup: number; mouth: "smirk" | "o" | "flat" | "frown" | "smile" | "small" };
const EXPR: Record<Expr, EX> = {
  cool: { lid: 0.0, slant: 0, by: [0.02, -0.005], bt: [0.12, -0.05], pup: 1, mouth: "smirk" },
  flat: { lid: -0.55, slant: 0, by: [0, 0], bt: [0.05, 0.05], pup: 1, mouth: "flat" },
  talk: { lid: -0.6, slant: 0, by: [0.01, 0.01], bt: [0.05, 0.05], pup: 1, mouth: "small" },
  smile: { lid: -0.45, slant: 0, by: [0.02, 0.02], bt: [0.1, 0.1], pup: 1, mouth: "smile" },
  shock: { lid: -1.65, slant: 0, by: [0.06, 0.06], bt: [-0.12, -0.12], pup: 0.72, mouth: "o" },
  wonder: { lid: -1.35, slant: 0, by: [0.045, 0.045], bt: [-0.06, -0.06], pup: 1.1, mouth: "small" },
  confused: { lid: -0.5, slant: 0, by: [0.055, -0.012], bt: [0.18, -0.2], pup: 1, mouth: "flat" },
  angry: { lid: 0.25, slant: -0.38, by: [-0.02, -0.02], bt: [-0.42, -0.42], pup: 0.9, mouth: "frown" },
  sad: { lid: 0.28, slant: 0.32, by: [0.03, 0.03], bt: [0.38, 0.38], pup: 1, mouth: "frown" },
  sleep: { lid: 1.5, slant: 0, by: [-0.01, -0.01], bt: [0.05, 0.05], pup: 1, mouth: "flat" },
};

const stripes = (a: string, b: string, n = 10) => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d")!;
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect((i * 256) / n, 0, 256 / n + 1, 64); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };

export const makeToon = (look: ToonLook, by: (n: string) => THREE.Object3D[]) => {
  const bone = (n: string) => by("mixamorig" + n)[0] as THREE.Object3D | undefined;
  const black = (look.skin ?? "black") === "black";
  const SK = new THREE.MeshStandardMaterial({ color: black ? "#1a1a1e" : "#ededed", roughness: black ? 0.38 : 0.5, metalness: 0.05, emissive: black ? "#0a0a10" : "#2a2a2a", emissiveIntensity: 1 });
  const outfit = look.outfit ?? "pajamas"; const smooth = (look.body ?? "smooth") === "smooth"; const shirt = outfit !== "none";
  const topC = look.top ?? (outfit === "pajamas" ? "#64759c" : outfit === "hoodie" ? "#1c1d22" : "#e9e9e6");
  const botC = look.bottom ?? (outfit === "pajamas" ? "#56668c" : "#17181c");
  const TOP = new THREE.MeshStandardMaterial({ color: topC, roughness: 0.92, emissive: topC, emissiveIntensity: 0.08 });
  const BOT = outfit === "pajamas" ? new THREE.MeshStandardMaterial({ map: stripes(botC, look.stripe ?? "#8fa0c6"), roughness: 0.95, emissive: "#202838", emissiveIntensity: 0.25 }) : new THREE.MeshStandardMaterial({ color: botC, roughness: 0.9, emissive: botC, emissiveIntensity: 0.08 });
  const TRIM = new THREE.MeshStandardMaterial({ color: outfit === "pajamas" ? "#c9cfdc" : "#2c2e35", roughness: 0.8 });
  const SHOE = new THREE.MeshStandardMaterial({ color: look.shoe ?? "#ecebe6", roughness: 0.55 });
  const SOLE = new THREE.MeshStandardMaterial({ color: "#f6f6f2", roughness: 0.7 });
  const root = new THREE.Group(); const ups: (() => void)[] = [];
  const pos: Record<string, THREE.Vector3> = {};
  const P = (n: string) => pos[n];
  const Q = (n: string) => { const b = bone(n); return b ? b.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion(); };
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root) => { const x = new THREE.Mesh(g, m); x.castShadow = true; parent.add(x); return x; };
  const NAMES = ["Hips", "Spine", "Spine1", "Spine2", "Neck", "Head", "HeadTop_End"];
  for (const s of ["Left", "Right"]) { NAMES.push(`${s}Arm`, `${s}ForeArm`, `${s}Hand`, `${s}UpLeg`, `${s}Leg`, `${s}Foot`, `${s}ToeBase`, `${s}Toe_End`, `${s}HandMiddle1`);
    for (const f of ["Thumb", "Index", "Middle", "Ring", "Pinky"]) for (let i = 1; i <= 4; i++) NAMES.push(`${s}Hand${f}${i}`); }
  const B = Object.fromEntries(NAMES.map((n) => [n, bone(n)]));
  const limb = (a: string, b: string, ra: number, rb: number, m: THREE.Material, k = 1, from = 0) => {
    const x = mesh(new THREE.CylinderGeometry(rb, ra, 1, 20, 1, false), m);
    ups.push(() => { const pa = P(a), pb = P(b); if (!pa || !pb) { x.visible = false; return; } const d = pb.clone().sub(pa); const s = pa.clone().addScaledVector(d, from), e = pa.clone().addScaledVector(d, k);
      const dd = e.clone().sub(s); x.position.copy(s).addScaledVector(dd, 0.5); x.scale.set(1, Math.max(1e-4, dd.length()), 1); x.quaternion.setFromUnitVectors(UP, dd.normalize()); });
    return x;
  };
  const ball = (b: string, r: number, m: THREE.Material) => { const x = mesh(new THREE.SphereGeometry(r, 18, 14), m); ups.push(() => { const p = P(b); if (p) x.position.copy(p); else x.visible = false; }); return x; };
  const pod = (a: string, b: string, rx: number, rz: number, m: THREE.Material, len = 1, at = 0.5, ref?: string) => {
    const x = mesh(new THREE.SphereGeometry(1, 24, 18), m);
    ups.push(() => { const pa = P(a), pb = P(b); if (!pa || !pb) { x.visible = false; return; } const d = pb.clone().sub(pa); x.position.copy(pa).addScaledVector(d, at); x.scale.set(rx, (d.length() * len) / 2, rz);
      if (ref) x.quaternion.copy(Q(ref)); else x.quaternion.setFromUnitVectors(UP, d.normalize()); }); return x; };
  // body frame (right, up, forward) for things placed on the front or the sides
  const F = { right: new THREE.Vector3(), up: new THREE.Vector3(), fwd: new THREE.Vector3() };

  if (smooth) {
    // one smooth skinned body (the master sheet), soft clothes over it, gloved hands, chunky shoes
    const sides = ["Left", "Right"]; const KEY = `${look.skin}`;
    const body: Cap[] = [
      // the torso's shape is one long smooth piece; the spine bones only decide how it bends
      { a: "Hips", b: "Spine2", ra: 0.128, rb: 0.14, from: -0.08, weight: false }, { a: "Spine2", b: "Neck", ra: 0.14, rb: 0.07, k: 0.92, weight: false },
      { a: "Hips", b: "Spine", ra: 0.13, rb: 0.13, shape: false }, { a: "Spine", b: "Spine1", ra: 0.13, rb: 0.13, shape: false }, { a: "Spine1", b: "Spine2", ra: 0.13, rb: 0.13, shape: false }, { a: "Spine2", b: "Neck", ra: 0.13, rb: 0.07, shape: false }, { a: "Neck", b: "Head", ra: 0.05, rb: 0.046, k: 1.15 },
      ...sides.flatMap((s) => [
        { a: `${s}Shoulder`, b: `${s}Arm`, ra: 0.075, rb: 0.068, from: 0.25 }, { a: `${s}Arm`, b: `${s}ForeArm`, ra: 0.066, rb: 0.052 }, { a: `${s}ForeArm`, b: `${s}Hand`, ra: 0.052, rb: 0.04 },
        { a: "Hips", b: `${s}UpLeg`, ra: 0.12, rb: 0.105, bone: "Hips" }, { a: `${s}UpLeg`, b: `${s}Leg`, ra: 0.092, rb: 0.064 }, { a: `${s}Leg`, b: `${s}Foot`, ra: 0.064, rb: 0.05 },
        ...(outfit === "pajamas" ? [{ a: `${s}Foot`, b: `${s}Toe_End`, ra: 0.055, rb: 0.045, from: -0.1, k: 1.0 }] : []) ]) ];
    root.add(buildPart(body, by, SK, 0.016, 0.035, CACHE, "body" + KEY + outfit));
    for (const s of sides) {
      const hand: Cap[] = [{ a: `${s}ForeArm`, b: `${s}Hand`, ra: 0.042, rb: 0.04, from: 0.86 }, { a: `${s}Hand`, b: `${s}HandMiddle1`, ra: 0.06, rb: 0.058, k: 0.95 },
        { a: `${s}Hand`, b: `${s}HandIndex1`, ra: 0.055, rb: 0.05, bone: `${s}Hand` }, { a: `${s}Hand`, b: `${s}HandPinky1`, ra: 0.052, rb: 0.045, bone: `${s}Hand` },
        ...["Thumb", "Index", "Middle", "Ring", "Pinky"].flatMap((fn) => { const r = fn === "Thumb" ? 0.036 : fn === "Pinky" ? 0.026 : 0.031;
          return [{ a: `${s}Hand${fn}1`, b: `${s}Hand${fn}2`, ra: r, rb: r * 0.96 }, { a: `${s}Hand${fn}2`, b: `${s}Hand${fn}3`, ra: r * 0.96, rb: r * 0.92 }, { a: `${s}Hand${fn}3`, b: `${s}Hand${fn}4`, ra: r * 0.92, rb: r * 0.9 }]; })];
      root.add(buildPart(hand, by, SK, 0.0075, 0.022, CACHE, "hand" + s + KEY));
      // a chunky rounded trainer: a high rounded upper, a round toe, a thick flat-ish sole
      const shoe: Cap[] = [{ a: `${s}Foot`, b: `${s}Toe_End`, ra: 0.105, rb: 0.1, from: -0.12, k: 0.82, bone: `${s}Foot` },
        { a: `${s}Foot`, b: `${s}Toe_End`, ra: 0.1, rb: 0.105, from: -0.16, k: 0.9, dy: -0.07, bone: `${s}Foot` },
        { a: `${s}Leg`, b: `${s}Foot`, ra: 0.075, rb: 0.095, from: 0.84, k: 1.0, bone: `${s}Foot` }];
      if (outfit !== "pajamas") root.add(buildPart(shoe, by, SHOE, 0.014, 0.05, CACHE, "shoe" + s));
    }
    if (shirt) {
      const t = outfit === "hoodie" ? 0.05 : 0.032; const longSleeve = outfit !== "tee";
      const top: Cap[] = [{ a: "Hips", b: "Spine", ra: 0.135 + t, rb: 0.12 + t, from: -0.25 }, { a: "Spine", b: "Spine1", ra: 0.11 + t, rb: 0.115 + t }, { a: "Spine1", b: "Spine2", ra: 0.118 + t, rb: 0.135 + t },
        { a: "Spine2", b: "Neck", ra: 0.135 + t, rb: 0.08 + t * 0.6, k: 0.75 },
        ...sides.flatMap((s) => [{ a: `${s}Shoulder`, b: `${s}Arm`, ra: 0.075 + t, rb: 0.068 + t, from: 0.25 }, { a: `${s}Arm`, b: `${s}ForeArm`, ra: 0.066 + t, rb: 0.056 + t, k: longSleeve ? 1 : 0.5 },
          ...(longSleeve ? [{ a: `${s}ForeArm`, b: `${s}Hand`, ra: 0.056 + t, rb: 0.05 + t, k: 0.84 }] : [])])];
      root.add(buildPart(top, by, TOP, 0.02, 0.07, CACHE, "top" + outfit));
      const tb = outfit === "pajamas" ? 0.045 : 0.05;
      const bot: Cap[] = [{ a: "Hips", b: "Spine", ra: 0.14 + tb, rb: 0.125 + tb * 0.6, k: 0.55 },
        ...sides.flatMap((s) => [{ a: "Hips", b: `${s}UpLeg`, ra: 0.125 + tb, rb: 0.11 + tb, bone: "Hips" }, { a: `${s}UpLeg`, b: `${s}Leg`, ra: 0.095 + tb, rb: 0.075 + tb },
          { a: `${s}Leg`, b: `${s}Foot`, ra: 0.075 + tb, rb: 0.07 + tb, k: outfit === "pajamas" ? 0.9 : 0.84 }])];
      root.add(buildPart(bot, by, BOT, 0.02, 0.06, CACHE, "bot" + outfit));
      const collar = mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 24), TRIM); collar.castShadow = false;
      const buttons = outfit === "pajamas" ? [0, 1, 2].map(() => mesh(new THREE.SphereGeometry(0.02, 10, 8), TRIM)) : [];
      ups.push(() => { const hp = P("Hips"), nk = P("Neck"); collar.position.copy(nk).addScaledVector(F.up, -0.06); collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), F.up);
        buttons.forEach((b, i) => { const tt = [0.42, 0.6, 0.78][i]; b.position.copy(hp).lerp(nk, tt).addScaledVector(F.fwd, 0.118 + t + 0.03 * tt); }); });
    }
  } else {
  // ---- clothes on the torso ----
  if (shirt) {
    limb("Hips", "Neck", outfit === "hoodie" ? 0.27 : 0.235, outfit === "hoodie" ? 0.3 : 0.26, TOP, 0.98, -0.1);
    pod("Spine2", "Neck", outfit === "hoodie" ? 0.36 : 0.32, 0.22, TOP, 1.7, 0.3, "Spine2");
    limb("Hips", "Spine", 0.235, 0.24, BOT, 1.4, -0.3);             // waistband
    const collar = mesh(new THREE.TorusGeometry(0.085, 0.028, 10, 24), TRIM); collar.castShadow = false;
    const buttons = outfit === "pajamas" ? [0.25, 0.45, 0.65].map(() => mesh(new THREE.SphereGeometry(0.022, 10, 8), TRIM)) : [];
    const strings = outfit === "hoodie" ? [-1, 1].map(() => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), TRIM)) : [];
    const pocket = outfit === "hoodie" ? mesh(new THREE.BoxGeometry(0.36, 0.17, 0.05), TOP) : null;
    const hood = outfit === "hoodie" ? mesh(new THREE.TorusGeometry(0.17, 0.08, 12, 24), TOP) : null;
    const tq = new THREE.Quaternion(); const m4 = new THREE.Matrix4();
    ups.push(() => { const hp = P("Hips"), nk = P("Neck"); m4.makeBasis(F.right.clone().negate(), F.up, F.fwd); tq.setFromRotationMatrix(m4);
      collar.position.copy(nk).addScaledVector(F.up, -0.02); collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), F.up);
      buttons.forEach((b, i) => { const t = [0.35, 0.55, 0.75][i]; const r = 0.235 + 0.025 * t; b.position.copy(hp).lerp(nk, t).addScaledVector(F.fwd, r + 0.005); });
      strings.forEach((s, i) => { s.position.copy(nk).addScaledVector(F.up, -0.2).addScaledVector(F.right, (i ? 1 : -1) * 0.07).addScaledVector(F.fwd, 0.29); s.quaternion.setFromUnitVectors(UP, F.up); });
      if (pocket) { pocket.position.copy(hp).lerp(nk, 0.3).addScaledVector(F.fwd, 0.26); pocket.quaternion.copy(tq); }
      if (hood) { hood.position.copy(nk).addScaledVector(F.fwd, -0.18).addScaledVector(F.up, -0.04); hood.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), F.up.clone().multiplyScalar(0.6).add(F.fwd.clone().multiplyScalar(-0.8)).normalize()); }
    });
  }
  limb("Neck", "Head", 0.05, 0.046, SK, 1.0, -0.1);                  // the thin neck

  for (const s of ["Left", "Right"]) {
    // arms: sleeves (long for pajamas / hoodie, short for a tee) and the thin arm showing below
    if (outfit === "tee") { limb(`${s}Arm`, `${s}ForeArm`, 0.13, 0.115, TOP, 0.55); limb(`${s}Arm`, `${s}ForeArm`, 0.05, 0.046, SK); limb(`${s}ForeArm`, `${s}Hand`, 0.046, 0.042, SK); ball(`${s}ForeArm`, 0.048, SK); }
    else if (shirt) { limb(`${s}Arm`, `${s}ForeArm`, 0.125, 0.1, TOP); limb(`${s}ForeArm`, `${s}Hand`, 0.1, outfit === "hoodie" ? 0.095 : 0.085, TOP, 0.84); ball(`${s}ForeArm`, 0.1, TOP); ball(`${s}Arm`, 0.125, TOP);
      const cuff = limb(`${s}ForeArm`, `${s}Hand`, 0.088, 0.09, TRIM, 0.88, 0.8); void cuff; limb(`${s}ForeArm`, `${s}Hand`, 0.045, 0.045, SK, 1.0, 0.8); }
    else { limb(`${s}Arm`, `${s}ForeArm`, 0.05, 0.046, SK); limb(`${s}ForeArm`, `${s}Hand`, 0.046, 0.042, SK); ball(`${s}ForeArm`, 0.048, SK); }
    // chunky cartoon hand: a palm and five rounded fingers
    pod(`${s}Hand`, `${s}HandMiddle1`, 0.1, 0.055, SK, 1.35, 0.55, `${s}Hand`);
    for (const fn of ["Thumb", "Index", "Middle", "Ring", "Pinky"]) { const r = fn === "Thumb" ? 0.038 : fn === "Pinky" ? 0.028 : 0.034;
      limb(`${s}Hand${fn}1`, `${s}Hand${fn}2`, r, r, SK); limb(`${s}Hand${fn}2`, `${s}Hand${fn}3`, r, r * 0.95, SK); limb(`${s}Hand${fn}3`, `${s}Hand${fn}4`, r * 0.95, r * 0.9, SK);
      ball(`${s}Hand${fn}2`, r, SK); ball(`${s}Hand${fn}3`, r * 0.97, SK); ball(`${s}Hand${fn}4`, r * 0.92, SK); }
    // legs: loose trousers to the ankle (wider for pajamas), the thin ankle, feet or trainers
    limb(`${s}UpLeg`, `${s}Leg`, 0.165, 0.14, BOT); limb(`${s}Leg`, `${s}Foot`, 0.14, outfit === "pajamas" ? 0.14 : 0.13, BOT, 0.92); ball(`${s}Leg`, 0.14, BOT); ball(`${s}UpLeg`, 0.165, BOT);
    limb(`${s}Leg`, `${s}Foot`, 0.045, 0.045, SK, 1.04, 0.85);
    if (outfit === "pajamas" || outfit === "none") { pod(`${s}Foot`, `${s}Toe_End`, 0.085, 0.06, SK, 1.25, 0.55); }
    else { // chunky trainer: a white upper, a thick sole, a dark heel panel (no logos)
      pod(`${s}Foot`, `${s}Toe_End`, 0.12, 0.1, SHOE, 1.35, 0.55); const sole = pod(`${s}Foot`, `${s}Toe_End`, 0.13, 0.05, SOLE, 1.45, 0.55);
      ups.push(() => { sole.position.y = Math.max(0.03, sole.position.y - 0.06); });
      pod(`${s}Foot`, `${s}Toe_End`, 0.121, 0.08, new THREE.MeshStandardMaterial({ color: "#2a2b30", roughness: 0.6 }), 0.6, 0.15); }
  }

  }
  // ---- the head and face ----
  const { head, HR, setFace, applyFace } = makeFace(black, SK); root.add(head);
  const key = new THREE.PointLight("#dfe6ff", black ? 2.6 : 1.4, 3.2, 1.6); const rim = new THREE.PointLight("#8fb4ff", black ? 5 : 2.5, 3.5, 1.5); root.add(key, rim);
  const placeLights = () => { const h = head.position; key.position.copy(h).addScaledVector(F.fwd, 1.3).addScaledVector(F.up, 0.5).addScaledVector(F.right, 0.4); rim.position.copy(h).addScaledVector(F.fwd, -1.0).addScaledVector(F.up, 0.7).addScaledVector(F.right, -0.6); };
  ups.unshift(() => { for (const n of NAMES) { const b = B[n]; if (b) pos[n] = b.getWorldPosition(pos[n] ?? new THREE.Vector3()); }
    const la = pos.LeftArm, ra = pos.RightArm; if (la && ra) F.right.copy(ra).sub(la).normalize();
    F.up.copy(pos.Neck).sub(pos.Hips).normalize(); F.fwd.copy(F.up).cross(F.right).normalize(); F.right.copy(F.fwd).cross(F.up).normalize(); });
  ups.push(() => { const ph = pos.Head, pt = pos.HeadTop_End; if (!ph || !pt) return; const d = pt.clone().sub(ph).normalize(); head.position.copy(ph).addScaledVector(d, HR * 0.68); head.quaternion.copy(Q("Head")); applyFace(); placeLights(); });
  return { root, update: () => ups.forEach((u) => u()), setFace };
};

/** the toon head and moving face (eye whites, pupils, lids with lashes, brows, mouth); shared by the coded and the master figure */
export const makeFace = (black: boolean, SK: THREE.Material) => {
  const LID = black ? SK : new THREE.MeshStandardMaterial({ color: "#d2d2d4", roughness: 0.5 });
  const DARK = new THREE.MeshStandardMaterial({ color: black ? "#050506" : "#18181b", roughness: 0.6 });
  const BROW = new THREE.MeshStandardMaterial({ color: black ? "#26262c" : "#1d1d20", roughness: 0.45 });
  const WHITE = new THREE.MeshStandardMaterial({ color: "#f8f8f6", roughness: 0.25, emissive: "#ffffff", emissiveIntensity: 0.55 });
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => { const x = new THREE.Mesh(g, m); x.castShadow = true; parent.add(x); return x; };
  const HR = 0.44; const head = new THREE.Group();
  mesh(new THREE.SphereGeometry(HR, 40, 30), SK, head);
  const eyes = [-1, 1].map((k) => {
    const g = new THREE.Group(); g.position.set(k * 0.12, 0.03, 0); g.rotation.y = k * 0.24; head.add(g);
    const e = new THREE.Group(); e.position.z = HR * 0.8; g.add(e);
    const wh = mesh(new THREE.SphereGeometry(1, 24, 18), WHITE, e); wh.scale.set(0.14, 0.098, 0.072); wh.castShadow = false;
    const pup = mesh(new THREE.SphereGeometry(1, 16, 12), DARK, e); pup.castShadow = false;
    const glint = mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), e); glint.castShadow = false;
    const lidG = new THREE.Group(); e.add(lidG);
    const lid = mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), LID, lidG); lid.scale.set(0.144, 0.102, 0.078); lid.castShadow = false;
    const edge = mesh(new THREE.TorusGeometry(1, 0.08, 6, 24, Math.PI), DARK, lidG); edge.scale.set(0.144, 0.078, 0.12); edge.rotation.x = Math.PI / 2; edge.rotation.z = 0; edge.castShadow = false;
    // three lashes at the outer corner
    [0.25, 0.5, 0.75].map((t, i) => { const a = (k > 0 ? 0 : Math.PI) + (k > 0 ? 1 : -1) * t * 0.9; const l = mesh(new THREE.ConeGeometry(0.009, 0.05 + 0.01 * i, 6), DARK, lidG);
      l.position.set(Math.cos(a) * 0.144, 0.005, Math.sin(a) * 0.078 + 0.004); l.rotation.set(0.5, 0, -k * (0.9 + 0.25 * i)); l.castShadow = false; return l; });
    const brow = mesh(new THREE.CapsuleGeometry(0.018, 0.16, 6, 12), BROW, g); brow.rotation.z = Math.PI / 2; brow.castShadow = false;
    return { k, e, wh, pup, glint, lidG, brow };
  });
  const mouth = new THREE.Group(); mouth.position.set(0.02, -0.12, 0); mouth.rotation.x = 0.28; head.add(mouth);
  const mO = new THREE.Group(); mO.position.z = HR * 0.975; mouth.add(mO);
  const smileArc = mesh(new THREE.TorusGeometry(0.075, 0.013, 8, 20, Math.PI * 0.55), DARK, mO); smileArc.castShadow = false;
  const oMouth = mesh(new THREE.SphereGeometry(1, 16, 12), DARK, mO); oMouth.castShadow = false;

  let expr: Expr = "cool"; let blink = 0;
  const setFace = (ex: Expr, frame: number, talkV = 0) => { expr = ex; const p = (frame + 50) % 101; blink = ex === "sleep" ? 0 : p < 2 ? 1 : p < 4 ? 0.5 : 0; void talkV; };
  const applyFace = () => { const E = EXPR[expr];
    eyes.forEach(({ k, wh, pup, glint, lidG, brow }, i) => {
      const lid = Math.min(1.5, E.lid + (1.5 - E.lid) * blink);
      lidG.rotation.set(lid, 0, k * E.slant);
      const ps = 0.07 * E.pup; pup.scale.set(ps, ps * 1.12, 0.026); const py = expr === "sleep" ? -0.01 : -0.012; pup.position.set(-k * 0.014, py, 0.05); glint.position.set(-k * 0.014 + 0.02, py + 0.026, 0.085);
      wh.visible = true; void i;
      { const yy = 0.062 + E.by[k > 0 ? 1 : 0]; brow.position.set(0, yy, Math.sqrt(HR * HR - (yy + 0.04) ** 2) - 0.005); } brow.rotation.set(-0.35, 0, Math.PI / 2 + k * E.bt[k > 0 ? 1 : 0]);
    });
    const m = E.mouth; smileArc.visible = m === "smirk" || m === "smile" || m === "frown" || m === "flat"; oMouth.visible = m === "o" || m === "small";
    if (m === "smile") { smileArc.rotation.set(0, 0, Math.PI * 1.225); smileArc.scale.set(1, 1, 1); smileArc.position.set(0, 0.04, 0); }
    if (m === "smirk") { smileArc.rotation.set(0, 0, Math.PI * 1.3); smileArc.scale.set(0.85, 0.6, 1); smileArc.position.set(0.02, 0.03, 0); }
    if (m === "frown") { smileArc.rotation.set(0, 0, Math.PI * 0.225); smileArc.scale.set(0.8, 0.6, 1); smileArc.position.set(0, -0.06, 0); }
    if (m === "flat") { smileArc.rotation.set(0, 0, Math.PI * 1.225); smileArc.scale.set(0.7, 0.15, 1); smileArc.position.set(0, 0.012, 0); }
    if (m === "o") oMouth.scale.set(0.045, 0.06, 0.02); if (m === "small") oMouth.scale.set(0.03, 0.022, 0.015);
  };
  return { head, HR, setFace, applyFace };
};
