// The owner's master stickman (videos/what-if-backwards/model, made with TRELLIS from the owner's sheet), rigged by us:
// Aj's own Mixamo skeleton (public/models/Aj.fbx) is fitted inside the model at the joints measured on it (bones keep
// their angles, only turned and lengthened), the body is skinned to those bones with our own weights, the hands are our bendy gloved hands
// (the model's hands were one solid lump), and the head is our sphere head with the moving face from toonFigure.ts.
// Moves: Aj's own Mixamo clips, played straight on his bones (fingers too).
// Clothes per scene: "pajamas" (top, striped bottoms, felt slippers) or "none" (the plain master look with trainers).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { buildPart, Cap } from "./smoothBody";
import { makeFace, Expr } from "./toonFigure";

type V3 = [number, number, number];
const SC = 3.7; // the model is 1 unit tall; our sets are built for a figure about 3.7 units tall
/** model units (feet at y = -0.5, facing +z, its left at +x) -> rig space (feet on y = 0) */
const P = (x: number, y: number, z: number) => new THREE.Vector3(x * SC, (y + 0.5) * SC, z * SC);

// ---------------- the skeleton (joints measured on the model with cross-sections) ----------------
type J = { n: string; p: THREE.Vector3; parent?: string };
const FING = ["Thumb", "Index", "Middle", "Ring", "Pinky"] as const;
const joints = (): J[] => {
  const j: J[] = [
    { n: "Hips", p: P(0, -0.03, -0.005) }, { n: "Spine", p: P(0, 0.02, -0.006), parent: "Hips" }, { n: "Spine1", p: P(0, 0.07, -0.01), parent: "Spine" },
    { n: "Spine2", p: P(0, 0.12, -0.016), parent: "Spine1" }, { n: "Neck", p: P(0, 0.185, -0.022), parent: "Spine2" }, { n: "Head", p: P(0, 0.225, -0.02), parent: "Neck" },
    { n: "HeadTop_End", p: P(0, 0.5, -0.015), parent: "Head" },
  ];
  for (const k of [1, -1]) { const s = k > 0 ? "Left" : "Right"; const X = (x: number) => x * k;
    j.push({ n: `${s}Shoulder`, p: P(X(0.022), 0.165, -0.025), parent: "Spine2" }, { n: `${s}Arm`, p: P(X(0.068), 0.148, -0.03), parent: `${s}Shoulder` },
      { n: `${s}ForeArm`, p: P(X(0.108), 0.042, -0.055), parent: `${s}Arm` }, { n: `${s}Hand`, p: P(X(0.142), -0.062, -0.024), parent: `${s}ForeArm` });
    // our cartoon glove (rig units): down the arm line, palm toward the body, thumb forward
    const W = j[j.length - 1].p; const down = new THREE.Vector3(0.18 * k, -1, 0.02).normalize(); const inw = new THREE.Vector3(-k, -0.18, 0).normalize(); const fwd = new THREE.Vector3(0, 0, 1);
    const at = (d: number, f: number, i: number) => W.clone().addScaledVector(down, d * SC).addScaledVector(fwd, f * SC).addScaledVector(inw, i * SC);
    const base: Record<string, THREE.Vector3> = { Thumb: at(0.022, 0.022, 0.012), Index: at(0.068, 0.021, 0), Middle: at(0.073, 0.0, 0), Ring: at(0.069, -0.019, 0), Pinky: at(0.061, -0.035, 0) };
    for (const f of FING) {
      const len = f === "Thumb" ? [0.024, 0.021, 0.017] : f === "Pinky" ? [0.02, 0.016, 0.014] : f === "Middle" ? [0.027, 0.021, 0.017] : [0.025, 0.02, 0.016];
      const dirs = f === "Thumb" ? [new THREE.Vector3().addScaledVector(fwd, 0.75).addScaledVector(down, 0.6).addScaledVector(inw, 0.2), new THREE.Vector3().addScaledVector(fwd, 0.55).addScaledVector(down, 0.8).addScaledVector(inw, 0.3), new THREE.Vector3().addScaledVector(fwd, 0.35).addScaledVector(down, 0.85).addScaledVector(inw, 0.45)]
        : [0.1, 0.3, 0.5].map((c) => down.clone().addScaledVector(inw, c).addScaledVector(fwd, f === "Index" ? 0.05 : f === "Pinky" ? -0.06 : f === "Ring" ? -0.03 : 0));
      let p = base[f]; let par = `${s}Hand`;
      for (let i = 1; i <= 4; i++) { const n = `${s}Hand${f}${i}`; j.push({ n, p: p.clone(), parent: par }); par = n; if (i < 4) p = p.clone().addScaledVector(dirs[i - 1].normalize(), len[i - 1] * SC); }
    }
    j.push({ n: `${s}UpLeg`, p: P(X(0.04), -0.045, 0), parent: "Hips" }, { n: `${s}Leg`, p: P(X(0.062), -0.215, -0.018), parent: `${s}UpLeg` },
      { n: `${s}Foot`, p: P(X(0.09), -0.405, -0.04), parent: `${s}Leg` }, { n: `${s}ToeBase`, p: P(X(0.104), -0.465, 0.075), parent: `${s}Foot` },
      { n: `${s}Toe_End`, p: P(X(0.108), -0.47, 0.168), parent: `${s}ToeBase` });
  }
  return j;
};
const CHILD: Record<string, string> = { Hips: "Spine", Spine: "Spine1", Spine1: "Spine2", Spine2: "Neck", Neck: "Head", Head: "HeadTop_End" };
for (const s of ["Left", "Right"]) { Object.assign(CHILD, { [`${s}Shoulder`]: `${s}Arm`, [`${s}Arm`]: `${s}ForeArm`, [`${s}ForeArm`]: `${s}Hand`, [`${s}Hand`]: `${s}HandMiddle1`,
  [`${s}UpLeg`]: `${s}Leg`, [`${s}Leg`]: `${s}Foot`, [`${s}Foot`]: `${s}ToeBase`, [`${s}ToeBase`]: `${s}Toe_End` });
  for (const f of FING) for (let i = 1; i <= 3; i++) CHILD[`${s}Hand${f}${i}`] = `${s}Hand${f}${i + 1}`; }

// ---------------- loading ----------------
let bodyGeo: THREE.BufferGeometry | null = null; let ajFbx: THREE.Group | null = null;
/** Aj's own Mixamo movements (public/models/anims, downloaded with tools/mixamo/mixamo_dl.py): played straight on his bones */
export const MASTER_CLIPS = ["Sleeping_Idle", "Thinking", "Kneeling_Down", "Kneeling", "Standing_Up", "Neutral_Idle", "Idle", "Waving", "Talking", "Texting", "Surprised",
  "Picking_Up", "Sitting_Idle", "Walking", "Pointing", "Shrugging", "Crying", "Terrified", "Looking_Around", "Head_Nod_Yes", "Shaking_Head_No", "Clapping"];
const mxRaw = new Map<string, THREE.AnimationClip>();
let loading: Promise<void> | null = null;
export const loadMaster = () => (loading ??= Promise.all([
  new GLTFLoader().loadAsync(staticFile("media/backwards/stickman-body.glb")).then((g) => { g.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !bodyGeo) { m.updateWorldMatrix(true, false); bodyGeo = m.geometry.clone().applyMatrix4(m.matrixWorld); } }); }),
  new FBXLoader().loadAsync(staticFile("models/Aj.fbx")).then((g) => { ajFbx = g; }),
  ...MASTER_CLIPS.map((n) => new FBXLoader().loadAsync(staticFile(`models/anims/${n}.fbx`)).then((g) => { const c = g.animations[0]; if (c) mxRaw.set(n, c); }).catch(() => undefined)),
]).then(() => undefined));
export const useMasterReady = () => {
  const [ok, setOk] = useState(!!bodyGeo); const [h] = useState(() => (bodyGeo ? null : delayRender("master", { timeoutInMilliseconds: 240000 })));
  useEffect(() => { if (!ok) loadMaster().then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};

// ---------------- skin weights for the model's body ----------------
const segDist = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => { const ab = b.clone().sub(a); const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
const BODY_BONES = ["Hips", "Spine", "Spine1", "Spine2", "Neck", ...["Left", "Right"].flatMap((s) => [`${s}Shoulder`, `${s}Arm`, `${s}ForeArm`, `${s}Hand`, `${s}UpLeg`, `${s}Leg`, `${s}Foot`, `${s}ToeBase`])];
const weightCache = new Map<string, { si: Uint16Array; sw: Float32Array }>();
const skinBody = (geo: THREE.BufferGeometry, bonePos: Record<string, THREE.Vector3>, idx: (n: string) => number, key: string) => {
  const hit = weightCache.get(key); if (hit) return hit;
  const pos = geo.getAttribute("position"); const n = pos.count; const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const p = new THREE.Vector3();
  const segs = BODY_BONES.map((b) => ({ b, a: bonePos[b], e: bonePos[CHILD[b]] }));
  const S = 0.014 * SC; // how soft the bend is across a joint
  for (let v = 0; v < n; v++) { p.fromBufferAttribute(pos, v); const side = p.x > 0.03 * SC ? "Left" : p.x < -0.03 * SC ? "Right" : "";
    // keep arms and legs apart: the hands hang beside the thighs, so neither may pull on the other
    const my = p.y / SC - 0.5, mx = Math.abs(p.x) / SC; const leg = my < -0.02 && mx < 0.1, arm = mx > 0.075 && my > -0.08 && !leg;
    const ds = segs.filter((s) => !(side === "Left" && s.b.startsWith("Right")) && !(side === "Right" && s.b.startsWith("Left"))
      && !(leg && /Shoulder|Arm|Hand/.test(s.b)) && !(arm && /Leg|Foot|Toe/.test(s.b)))
      .map((s) => [segDist(p, s.a, s.e) * (/Shoulder/.test(s.b) ? 1.35 : 1), idx(s.b)] as [number, number]).sort((x, y) => x[0] - y[0]).slice(0, 3);
    if (my < -0.405 && side) { si.set([idx(`${side}Foot`), 0, 0, 0], v * 4); sw.set([1, 0, 0, 0], v * 4); continue; } // trainers: stiff, one piece with the foot
    const w = ds.map(([d]) => Math.exp(-(d - ds[0][0]) / S)); const t = w.reduce((a, b) => a + b, 0);
    for (let k = 0; k < 4; k++) { si[v * 4 + k] = k < ds.length ? ds[k][1] : 0; sw[v * 4 + k] = k < ds.length ? w[k] / t : 0; } }
  const r = { si, sw }; weightCache.set(key, r); return r;
};

const stripes = (a: string, b: string) => { const c = document.createElement("canvas"); c.width = 64; c.height = 8; const x = c.getContext("2d")!;
  x.fillStyle = a; x.fillRect(0, 0, 64, 8); x.fillStyle = b; x.fillRect(0, 0, 24, 8); x.fillStyle = "#c9cfdc"; x.fillRect(28, 0, 4, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export type MasterLook = { skin?: "black" | "white"; outfit?: "pajamas" | "none"; top?: string; bottom?: string };

/** build one rigged master figure: `rig` is the skeleton you move and pose, `root` holds the meshes (keep it at the scene origin) */
export const makeMaster = (look: MasterLook) => {
  const black = (look.skin ?? "black") === "black"; const outfit = look.outfit ?? "none";
  const SK = new THREE.MeshStandardMaterial({ color: black ? "#1a1a1e" : "#ededed", roughness: black ? 0.38 : 0.5, metalness: 0.05, emissive: black ? "#0a0a10" : "#2a2a2a", emissiveIntensity: 1 });
  // Aj's own skeleton (from his Mixamo file), fitted inside the model: each bone keeps its own angles (so every Mixamo
  // movement means the same thing) and is only turned and lengthened so its joints sit on the joints measured on the model
  const r = skClone(ajFbx!) as THREE.Object3D; r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.visible = false; });
  r.scale.setScalar(0.02); const rig = new THREE.Group(); rig.add(r);
  const B: Record<string, THREE.Bone> = {}; r.traverse((x) => { if ((x as THREE.Bone).isBone && x.name.startsWith("mixamorig")) { const n = x.name.replace(/^mixamorig\d*:?/, ""); if (!B[n]) B[n] = x as THREE.Bone; } });
  const hip0 = B.Hips.position.clone();


  const JS = joints(); const world: Record<string, THREE.Vector3> = Object.fromEntries(JS.map((j) => [j.n, j.p]));
  rig.updateMatrixWorld(true);
  { const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion();
    B.Hips.position.copy(B.Hips.parent!.worldToLocal(world.Hips.clone())); rig.updateMatrixWorld(true);
    for (const j of JS) { const b = B[j.n]; const c = CHILD[j.n] ?? (/Hand\w+[123]$/.test(j.n) ? j.n.replace(/\d$/, (d) => String(+d + 1)) : undefined); if (!b) continue;
      if (c && B[c]) { b.getWorldPosition(v1); B[c].getWorldPosition(v2); const cur = v2.sub(v1).normalize(); const want = world[c].clone().sub(v1).normalize();
        q.setFromUnitVectors(cur, want); b.parent!.getWorldQuaternion(pq); const wq = b.getWorldQuaternion(new THREE.Quaternion());
        b.quaternion.copy(pq.invert().multiply(q.multiply(wq))); b.updateMatrixWorld(true); }
      for (const ch of b.children) { const n = ch.name.replace(/^mixamorig\d*:?/, ""); if ((ch as THREE.Bone).isBone && world[n] && B[n] === ch) { ch.position.copy(b.worldToLocal(world[n].clone())); ch.updateMatrixWorld(true); } } } }
  rig.updateMatrixWorld(true);
  const hipK = B.Hips.position.length() / Math.max(1e-6, hip0.length());
  const names = Object.keys(B).filter((n) => world[n]); const bones = names.map((n) => B[n]); const idx = (n: string) => names.indexOf(n);
  const by = (n: string) => { const b = B[n.replace(/^mixamorig/, "")]; return b ? [b] : []; };
  /** hang an object on a bone at a world position, upright and unscaled in the bind pose (Aj's bones are turned and scaled) */
  const attach = (bone: THREE.Object3D, o: THREE.Object3D, at: THREE.Vector3) => { bone.updateWorldMatrix(true, false); const q = bone.getWorldQuaternion(new THREE.Quaternion()).invert();
    const sc = bone.getWorldScale(new THREE.Vector3()); const inner = new THREE.Group(); inner.position.copy(bone.worldToLocal(at.clone())); inner.quaternion.copy(q); inner.scale.set(1 / sc.x, 1 / sc.y, 1 / sc.z); inner.add(o); bone.add(inner); };
  const root = new THREE.Group();
  // the model's body, skinned to the bones
  const geo = bodyGeo!.clone(); geo.deleteAttribute("normal"); geo.deleteAttribute("uv");
  geo.applyMatrix4(new THREE.Matrix4().makeScale(SC, SC, SC).premultiply(new THREE.Matrix4().makeTranslation(0, 0.5 * SC, 0)));
  geo.computeVertexNormals();
  const { si, sw } = skinBody(geo, world, idx, "body");
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  // split: the trainers (hidden under pyjamas, which come with bare feet)
  const ind = geo.getIndex()!; const pos = geo.getAttribute("position"); const shoeI: number[] = [], bodyI: number[] = []; const tmp = new THREE.Vector3();
  for (let i = 0; i < ind.count; i += 3) { let y = 0; for (let k = 0; k < 3; k++) y += tmp.fromBufferAttribute(pos, ind.getX(i + k)).y / 3; (y < 0.098 * SC ? shoeI : bodyI).push(ind.getX(i), ind.getX(i + 1), ind.getX(i + 2)); }
  const skel = new THREE.Skeleton(bones);
  const skinned = (g: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.SkinnedMesh(g, m); x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; x.bind(skel, new THREE.Matrix4()); root.add(x); return x; };
  { // one mesh, coloured by height with a short soft blend: trainers for the plain look, soft felt slippers with pyjamas
    const g2 = geo.clone(); const col = new Float32Array(pos.count * 3); const skinC = new THREE.Color(black ? "#1a1a1e" : "#ededed");
    const shoeC = new THREE.Color(outfit === "pajamas" ? "#7b6655" : black ? "#ecebe6" : "#d9d9d4"); const cc = new THREE.Color();
    for (let v = 0; v < pos.count; v++) { const y = pos.getY(v) / SC - 0.5; const k = Math.min(1, Math.max(0, (y + 0.41) / 0.012)); cc.copy(shoeC).lerp(skinC, k); col.set([cc.r, cc.g, cc.b], v * 3); }
    g2.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    skinned(g2, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: black ? 0.42 : 0.5, metalness: 0.04, emissive: black ? "#0a0a10" : "#2a2a2a", emissiveIntensity: 1 })); }
  // our gloved hands (bend at every finger joint)
  for (const s of ["Left", "Right"]) {
    const hand: Cap[] = [{ a: `${s}ForeArm`, b: `${s}Hand`, ra: 0.05, rb: 0.078, from: 0.9, k: 1.12 }, { a: `${s}Hand`, b: `${s}HandMiddle1`, ra: 0.085, rb: 0.088, k: 0.95 },
      { a: `${s}Hand`, b: `${s}HandIndex1`, ra: 0.075, rb: 0.072, bone: `${s}Hand` }, { a: `${s}Hand`, b: `${s}HandPinky1`, ra: 0.072, rb: 0.064, bone: `${s}Hand` },
      ...FING.flatMap((fn) => { const r = fn === "Thumb" ? 0.05 : fn === "Pinky" ? 0.037 : 0.044;
        return [{ a: `${s}Hand${fn}1`, b: `${s}Hand${fn}2`, ra: r, rb: r * 0.97 }, { a: `${s}Hand${fn}2`, b: `${s}Hand${fn}3`, ra: r * 0.97, rb: r * 0.93 }, { a: `${s}Hand${fn}3`, b: `${s}Hand${fn}4`, ra: r * 0.93, rb: r * 0.9 }]; })];
    const hm = buildPart(hand, by, SK, 0.011, 0.03); hm.frustumCulled = false; root.add(hm);
  }
  // pyjamas: a soft shell just outside the body (same skin weights), striped bottoms, a collar and buttons
  if (outfit === "pajamas") {
    const topC = look.top ?? "#64759c", botC = look.bottom ?? "#56668c";
    const shell = geo.clone(); const nrm = shell.getAttribute("normal"); const sp = shell.getAttribute("position") as THREE.BufferAttribute;
    for (let v = 0; v < sp.count; v++) { const y = sp.getY(v); const d = (y > 0.47 * SC ? 0.014 : 0.019) * SC; sp.setXYZ(v, sp.getX(v) + nrm.getX(v) * d, y + nrm.getY(v) * d, sp.getZ(v) + nrm.getZ(v) * d); }
    const topI: number[] = [], botI: number[] = []; const c = new THREE.Vector3();
    for (let i = 0; i < bodyI.length; i += 3) { c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(tmp.fromBufferAttribute(pos, bodyI[i + k])); c.multiplyScalar(1 / 3);
      const y = c.y / SC - 0.5, ax = Math.abs(c.x / SC);
      if (y > 0.205) continue;                                  // neck stays bare
      if (y < -0.4) continue;                                   // trouser hem resting on the slippers
      if (ax > 0.1 && y < -0.045) continue;                     // sleeve cuff above the wrist
      ((y > -0.01 || (ax > 0.085 && y > -0.07)) ? topI : botI).push(bodyI[i], bodyI[i + 1], bodyI[i + 2]); }
    const TOP = new THREE.MeshStandardMaterial({ color: topC, roughness: 0.92, emissive: topC, emissiveIntensity: 0.08, side: THREE.DoubleSide });
    const tg = shell.clone(); tg.setIndex(topI); skinned(tg, TOP);
    // striped bottoms: stripes run down each leg (u = angle around the leg, fixed per triangle so the seam wraps cleanly)
    const bg = shell.clone(); bg.setIndex(botI); const bn = bg.toNonIndexed(); const bp = bn.getAttribute("position"); const uv = new Float32Array(bp.count * 2);
    const legAx = (x: number) => (x > 0 ? [world.LeftUpLeg, world.LeftFoot] : [world.RightUpLeg, world.RightFoot]);
    for (let t = 0; t < bp.count; t += 3) { const us: number[] = [];
      for (let k = 0; k < 3; k++) { tmp.fromBufferAttribute(bp, t + k); const [a, b] = legAx(tmp.x); const d = b.clone().sub(a).normalize(); const r = tmp.clone().sub(a); r.addScaledVector(d, -r.dot(d));
        us.push(Math.atan2(r.x, r.z) / (Math.PI * 2) * 7); uv[(t + k) * 2 + 1] = tmp.y; }
      const mx = Math.max(...us); for (let k = 0; k < 3; k++) uv[(t + k) * 2] = mx - us[k] > 3.5 ? us[k] + 7 : us[k]; }
    bn.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    skinned(bn, new THREE.MeshStandardMaterial({ map: stripes(botC, "#8fa0c6"), roughness: 0.95, emissive: "#202838", emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    // collar ring and three buttons ride on the chest bone
    const TRIM = new THREE.MeshStandardMaterial({ color: "#c9cfdc", roughness: 0.8 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.03 * SC, 0.007 * SC, 10, 28), TRIM); collar.rotation.x = Math.PI / 2 - 0.25; attach(B.Spine2, collar, P(0, 0.19, -0.016));
    [0.13, 0.08, 0.03].forEach((y) => { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.0065 * SC, 10, 8), TRIM); attach(B.Spine2, bt, P(0, y, 0.043 - (0.13 - y) * 0.15)); });
  }
  // the head: our sphere head with the moving face, riding on the Head bone
  const face = makeFace(black, SK); const headR = 0.146 * SC; face.head.scale.setScalar(headR / face.HR);
  attach(B.Head, face.head, P(0, 0.357, -0.008));
  const key = new THREE.PointLight("#dfe6ff", black ? 2.6 : 1.4, 3.2, 1.6); const rim = new THREE.PointLight("#8fb4ff", black ? 5 : 2.5, 3.5, 1.5);
  key.position.set(0.4, 0.5, 1.3); rim.position.set(-0.6, 0.7, -1.0); face.head.add(key, rim);

  // ---- moves: Aj's Mixamo clips, with only the turning kept (bone lengths are ours) and the hips' travel scaled to our size ----
  const mixer = new THREE.AnimationMixer(r); const clips = new Map<string, THREE.AnimationClip>();
  const clip = (n: string) => { let c = clips.get(n); if (c) return c; const raw = mxRaw.get(n); if (!raw) return null;
    const tracks = raw.tracks.filter((t) => t.name.endsWith(".quaternion") || /Hips\.position$/.test(t.name)).map((t) => { const k = t.clone();
      if (k.name.endsWith(".position")) for (let i = 0; i < k.values.length; i++) k.values[i] *= hipK; k.name = k.name.replace(/mixamorig\d*:?/, "mixamorig"); return k; });
    c = new THREE.AnimationClip(n, raw.duration, tracks); clips.set(n, c); return c; };
  const bindQ = Object.fromEntries(names.map((n) => [n, B[n].quaternion.clone()])); const bindHip = B.Hips.position.clone();
  return { rig, root, B, names, bindQ, bindHip, mixer, clip, setFace: (ex: Expr, frame: number) => face.setFace(ex, frame), applyFace: () => face.applyFace() };
};

// ---------------- the actor ----------------
export type MAct = { clip: string; t0: number; pos: V3; rot: number; once?: boolean; prev?: { clip: string; t0: number; once?: boolean; len?: number }; look?: number; face?: Expr; blinkOff?: number; lie?: boolean };
let FPS = 24; export const setMasterFps = (n: number) => { FPS = n; };
export const Master: React.FC<{ act: (g: number) => MAct; start: number; look?: MasterLook }> = ({ act, start, look }) => {
  const f = start + useCurrentFrame();
  const o = useMemo(() => makeMaster(look ?? {}), []);
  const a = act(f);
  o.rig.position.set(...a.pos); o.rig.rotation.set(a.lie ? -Math.PI / 2 : 0, a.rot, 0, "YXZ"); o.rig.updateMatrixWorld(true); // lie: flat on the back, head toward -z
  const play = (name: string, t0: number, once?: boolean, w = 1) => { const c = o.clip(name.replace(/^mx:/, "")); if (!c) return; const ac = o.mixer.clipAction(c);
    ac.reset(); ac.setEffectiveWeight(w); ac.play(); const tt = Math.max(0, f - t0) / FPS; ac.time = once ? Math.min(tt, c.duration - 0.02) : tt % c.duration; };
  o.mixer.stopAllAction();
  if (a.clip === "BIND") { for (const n of o.names) o.B[n].quaternion.copy(o.bindQ[n]); o.B.Hips.position.copy(o.bindHip); }
  else { const len = a.prev?.len ?? 12; const w = a.prev ? Math.max(0, 1 - (f - a.t0) / len) : 0; const ws = w * w * (3 - 2 * w);
    play(a.clip, a.t0, a.once, 1 - ws); if (a.prev && ws > 0) play(a.prev.clip, a.prev.t0, a.prev.once, ws); o.mixer.update(0); }
  if (a.look) { const h = o.B.Head; const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(o.rig.quaternion); h.parent!.updateWorldMatrix(true, false);
    const pq = h.parent!.getWorldQuaternion(new THREE.Quaternion()); const wq = h.getWorldQuaternion(new THREE.Quaternion());
    h.quaternion.copy(pq.invert().multiply(new THREE.Quaternion().setFromAxisAngle(ax, a.look).multiply(wq))); }
  o.rig.updateMatrixWorld(true);
  o.setFace(a.face ?? "flat", f + (a.blinkOff ?? 0)); o.applyFace();
  return <><primitive object={o.rig} /><primitive object={o.root} /></>;
};
