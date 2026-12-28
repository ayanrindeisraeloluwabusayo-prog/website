// Upgraded people for the channel (28 Dec 2026): real rigged 3D characters moved by real motion capture, drawn in the same
// graphic-novel look as the sets (banded toon shading, ink outlines from the ink pass, hatching in the shadows).
// Characters and moves come from Mixamo (kept out of git: public/models, copied from assets-private/mixamo).
// Moves were downloaded on Aj's skeleton; every Mixamo character shares the bone names, so we play only the turning of
// each bone (and the hips' travel, scaled to the character's size) on whoever wears them.
import { useEffect, useState } from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile } from "remotion";

const chars = new Map<string, THREE.Group>();
const raw = new Map<string, THREE.AnimationClip>();
const texs = new Map<string, THREE.Texture>();
let loading: Promise<void> | null = null;
const bare = (n: string) => n.replace(/^mixamorig\d*:?/, "");

export const loadActors = (charNames: string[], clipNames: string[], texNames: string[] = []) => (loading ??= Promise.all([
  ...texNames.map((n) => new THREE.TextureLoader().loadAsync(staticFile(`models/${n}`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.anisotropy = 8; texs.set(n, t); })),
  ...charNames.map((n) => new FBXLoader().loadAsync(staticFile(`models/${n}.fbx`)).then((g) => { chars.set(n, g); })),
  ...clipNames.map((n) => new FBXLoader().loadAsync(staticFile(`models/anims/${n}.fbx`)).then((g) => { if (g.animations[0]) raw.set(n, g.animations[0]); }).catch(() => undefined)),
]).then(() => undefined));

/** hold the render until the characters and moves are loaded (call once, at the top of the composition) */
export const useActorsReady = (charNames: string[], clipNames: string[], texNames: string[] = []) => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("actors", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { loadActors(charNames, clipNames, texNames).then(() => { setOk(true); requestAnimationFrame(() => continueRender(h)); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
};

// three tones, like the sets (kit3d.toon), but a touch softer on skin so faces read
let grad: THREE.DataTexture | null = null;
const gradMap = () => {
  if (grad) return grad;
  const d = new Uint8Array([78, 78, 78, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; return grad;
};

export type Paint = { match: RegExp; color?: string; keepMap?: boolean; hide?: boolean; map?: string; recolor?: { to: string; minSat?: number; hue?: [number, number] } };
/** repaint only the strongly coloured parts of a texture (e.g. a red race suit -> an olive flight suit), keeping skin, seams and shading */
const recolored = new Map<string, THREE.Texture>();
const recolorMap = (src: THREE.Texture, key: string, rc: NonNullable<Paint["recolor"]>) => {
  const got = recolored.get(key); if (got) return got; const img = src.image as CanvasImageSource & { width: number; height: number }; if (!img?.width) return src;
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d")!; g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); const px = d.data;
  const to = new THREE.Color(rc.to); const hsl = { h: 0, s: 0, l: 0 }; to.getHSL(hsl); const [h0, h1] = rc.hue ?? [-0.06, 0.04]; const tmp = new THREE.Color(); const o = { h: 0, s: 0, l: 0 };
  for (let i = 0; i < px.length; i += 4) { tmp.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255); tmp.getHSL(o); let h = o.h; if (h > 0.5) h -= 1;
    if (o.s >= (rc.minSat ?? 0.45) && h >= h0 && h <= h1) { tmp.setHSL(hsl.h, hsl.s, Math.min(0.85, hsl.l * 0.35 + o.l * 0.7)); px[i] = tmp.r * 255; px[i + 1] = tmp.g * 255; px[i + 2] = tmp.b * 255; } }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = src.flipY; t.colorSpace = THREE.SRGBColorSpace; recolored.set(key, t); return t;
};
export type Layer = { clip: string; t0: number; once?: boolean; w?: number; speed?: number };

/** moves Mixamo recorded on a chair: only ever used through sitOn() on a real seat */
export const SEATED = new Set(["Talking", "Driving", "Piloting", "Sitting_Idle", "Seated_Idle", "Male_Sitting_Pose", "Female_Sitting_Pose", "Sitting", "Sitting_Rubbing_Arm", "Sitting_Laughing", "Sitting_Talking", "Sitting_Clap", "Sitting_Disapproval", "Sitting_Thumbs_Up", "Sit_To_Stand", "Stand_To_Sit", "Sitting_Disbelief", "Typing"]);
export class Actor {
  root = new THREE.Group(); rig: THREE.Object3D; B: Record<string, THREE.Bone> = {}; mixer: THREE.AnimationMixer;
  private clips = new Map<string, THREE.AnimationClip>(); private hipK = 1; private bindQ: Record<string, THREE.Quaternion> = {}; private hip0 = new THREE.Vector3();
  meshes: THREE.SkinnedMesh[] = []; sole = 0.03; height = 1.75; private strides = new Map<string, number>();
  readonly char: string;
  constructor(char: string, o: { height?: number; paint?: Paint[]; tint?: string } = {}) {
    const src = chars.get(char); if (!src) throw new Error(`actor ${char} not loaded`);
    this.char = char; this.rig = skClone(src); this.rig.scale.setScalar(0.01); this.root.add(this.rig);
    this.rig.traverse((x) => {
      if ((x as THREE.Bone).isBone) { const n = bare(x.name); if (!this.B[n]) this.B[n] = x as THREE.Bone; }
      const m = x as THREE.SkinnedMesh;
      if (m.isMesh) {
        this.meshes.push(m); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        const made = mats.map((old) => {
          const om = old as THREE.MeshPhongMaterial; const p = (o.paint ?? []).find((q) => q.match.test(old.name) || q.match.test(m.name));
          const tm = new THREE.MeshToonMaterial({ name: old.name, gradientMap: gradMap(), map: p?.map ? texs.get(p.map) ?? null : p?.recolor && om.map ? recolorMap(om.map, char + "/" + old.name, p.recolor) : p && !p.keepMap && p.color ? null : om.map ?? null,
            color: p?.recolor ? "#ffffff" : p?.color ?? (om.map || p?.map ? "#ffffff" : om.color ?? "#cccccc"), transparent: !!om.transparent || (om.opacity ?? 1) < 1, alphaTest: om.alphaMap || om.transparent ? 0.3 : 0,
            side: om.side ?? THREE.FrontSide });
          if (tm.map) tm.map.colorSpace = THREE.SRGBColorSpace;
          if (o.tint) tm.color.multiply(new THREE.Color(o.tint));
          if (p?.hide) tm.visible = false;
          return tm;
        });
        m.material = Array.isArray(m.material) ? made : made[0];
      }
    });
    for (const [n, b] of Object.entries(this.B)) this.bindQ[n] = b.quaternion.clone();
    this.hip0.copy(this.B.Hips.position);
    // size: Mixamo files are in centimetres; optionally scale to a given height in metres
    this.rig.updateMatrixWorld(true);
    if (o.height) { const box = new THREE.Box3().setFromObject(this.rig); const h = box.max.y - box.min.y; if (h > 0) this.rig.scale.multiplyScalar(o.height / h); }
    this.rig.updateMatrixWorld(true);
    { const box = new THREE.Box3().setFromObject(this.rig); this.height = box.max.y - box.min.y;
      const toe = this.B.LeftToeBase ?? this.B.LeftFoot; if (toe) { const v = new THREE.Vector3(); toe.getWorldPosition(v); this.sole = Math.max(0.01, Math.min(0.08, v.y - box.min.y)); } }
    this.mixer = new THREE.AnimationMixer(this.rig);
    const aj = chars.get("Aj"); let ajHip = 0; aj?.traverse((x) => { if ((x as THREE.Bone).isBone && bare(x.name) === "Hips" && !ajHip) ajHip = (x as THREE.Bone).position.y; });
    this.hipK = ajHip ? this.hip0.y / ajHip : 1;
  }
  private drift = new Map<string, number>();
  private clip(n: string) {
    const n0 = n; let c = this.clips.get(n); if (c) return c; const r = raw.get(n); if (!r) return null;
    const prefix = Object.values(this.B)[0]?.name.match(/^mixamorig\d*:?/)?.[0] ?? "mixamorig:";
    const tracks = r.tracks.filter((t) => t.name.endsWith(".quaternion") || /Hips\.position$/.test(t.name)).map((t) => {
      const k = t.clone(); k.name = prefix + bare(k.name);
      if (k.name.endsWith(".position")) {
        for (let i = 0; i < k.values.length; i++) k.values[i] *= this.hipK;
        // a walk that travels inside the move would loop back and snap: take the travel out (the body is moved along its path
        // by travel() instead) and remember its speed, so the feet still match the ground
        const v = k.values, tt = k.times, n = tt.length; if (n > 2) {
          const dur = tt[n - 1] - tt[0]; const dx = (v[(n - 1) * 3] - v[0]) / dur, dz = (v[(n - 1) * 3 + 2] - v[2]) / dur;
          const sp = Math.hypot(dx, dz) * this.rig.scale.x;
          if (sp > 0.25) { for (let i = 0; i < n; i++) { v[i * 3] -= dx * (tt[i] - tt[0]); v[i * 3 + 2] -= dz * (tt[i] - tt[0]); } this.drift.set(n0, sp); }
        }
      }
      return k; });
    c = new THREE.AnimationClip(n, r.duration, tracks); this.clips.set(n, c); return c;
  }
  private last: Layer[] = []; private seatedOk = false;
  duration(n: string) { return this.clip(n)?.duration ?? 0; }
  /** pose the actor at time t (seconds) as a blend of clips; weights are normalised */
  pose(t: number, layers: Layer[]) {
    this.mixer.stopAllAction(); this.last = layers; this.seatedOk = false;
    const tot = layers.reduce((a, l) => a + (l.w ?? 1), 0) || 1;
    for (const l of layers) {
      const c = this.clip(l.clip); if (!c) continue; const ac = this.mixer.clipAction(c); ac.reset(); ac.setEffectiveWeight((l.w ?? 1) / tot); ac.play();
      const tt = Math.max(0, t - l.t0) * (l.speed ?? 1); ac.time = l.once ? Math.min(tt, c.duration - 0.02) : tt % c.duration;
    }
    this.mixer.update(0); this.rig.updateMatrixWorld(true);
  }
  // ------------------------------------------------------------------ glitch guards (owner, 28 Dec 2026: "if they are meant to sit
  // on the chair, they should sit on the chair, not enter the chair"; doors open before anyone walks through; runs look right)
  /** lowest foot point in world space (ankles and toes, minus the sole under them) */
  footY() { let m = Infinity; for (const n of ["LeftToeBase", "RightToeBase", "LeftFoot", "RightFoot"]) if (this.B[n]) m = Math.min(m, this.world(n).y - (n.includes("Toe") ? this.sole : this.sole + 0.06 * this.height / 1.75)); return m; }
  /** keep the feet on the floor: moves the whole body up or down so the lowest foot touches floorY (never through it) */
  plant(floorY = 0) {
    // a move recorded sitting on a chair (e.g. Mixamo's "Talking") looks like a squat when the body stands on the floor
    if (!this.seatedOk) { const tot = this.last.reduce((a, l) => a + (l.w ?? 1), 0) || 1; const w = this.last.filter((l) => SEATED.has(l.clip)).reduce((a, l) => a + (l.w ?? 1), 0) / tot;
      if (w > 0.25) console.warn(`GLITCH seated move standing: ${this.char} ${this.last.map((l) => l.clip).join("+")}`); }
    const d = floorY - this.footY(); this.root.position.y += d; this.root.updateMatrixWorld(true); return d; }
  /** lying, kneeling or crawling: rest the lowest body point (any bone, plus the flesh around it) on the floor, never under it */
  rest(floorY = 0) { let m = Infinity; const pad = 0.07 * this.height / 1.75; for (const [n, b] of Object.entries(this.B)) { if (/Toe_End|HeadTop|Index|Middle|Ring|Pinky|Thumb/.test(n)) continue; b.getWorldPosition(this.tmp); m = Math.min(m, this.tmp.y - (n.includes("Foot") || n.includes("Toe") ? this.sole : pad)); }
    this.root.position.y += floorY - m; this.root.updateMatrixWorld(true); }
  private tmp = new THREE.Vector3();
  /** where a seat must be for a sitting move (in the actor's own space, facing +z, feet on the floor at y=0):
   *  top = height of the seat under the thighs, back = z of the backrest line, front = z of the seat's front edge (behind the knees) */
  sitFit(clip: string, t = 0.5) {
    const p = this.root.position.clone(), r = this.root.rotation.y; this.root.position.set(0, 0, 0); this.root.rotation.y = 0; this.root.updateMatrixWorld(true);
    this.pose(t, [{ clip, t0: 0 }]); this.seatedOk = true; this.plant(0);
    const L = (n: string) => this.root.worldToLocal(this.world(n));
    const hip = L("Hips"), kl = L("LeftLeg"), kr = L("RightLeg"), ul = L("LeftUpLeg"), ur = L("RightUpLeg"), sp = L("Spine2");
    const k = this.height / 1.75, thigh = 0.085 * k;
    const top = Math.min(ul.y, ur.y, (ul.y + kl.y) / 2, (ur.y + kr.y) / 2) - thigh;
    const out = { top, back: Math.min(hip.z, sp.z) - 0.13 * k, front: Math.min(kl.z, kr.z) - 0.1 * k, x: hip.x, hipY: hip.y };
    this.root.position.copy(p); this.root.rotation.y = r; this.root.updateMatrixWorld(true); return out;
  }
  /** sit on a seat without sinking into it: the thighs rest on the seat top (world y), the hips over the seat's middle,
   *  facing rotY. The seat height comes from the set; if the pose's feet would go through the floor it logs a GLITCH. */
  sitOn(t: number, layers: Layer[], seat: { top: number; x: number; z: number; rotY: number; back?: number; floorY?: number }, fitClip = layers[0].clip) {
    const fit = this.sitFit(fitClip, 0.5);
    this.root.rotation.y = seat.rotY; this.root.position.set(0, 0, 0); this.root.updateMatrixWorld(true); this.pose(t, layers); this.seatedOk = true;
    const off = new THREE.Vector3(fit.x, 0, (fit.back + fit.front) / 2 + (seat.back ?? 0)).applyAxisAngle(new THREE.Vector3(0, 1, 0), seat.rotY);
    this.root.position.set(seat.x - off.x, seat.top - fit.top, seat.z - off.z); this.root.updateMatrixWorld(true);
    const fy = this.footY(); if (fy < (seat.floorY ?? 0) - 0.015) console.warn(`GLITCH sit: ${this.char} feet ${(fy - (seat.floorY ?? 0)).toFixed(3)} m under the floor`);
    return fit;
  }
  /** how fast the body must travel for an in-place walk or run so the planted foot does not slide (m/s) */
  stride(clip: string) {
    const c = this.clip(clip); if (!c) return 0; const got = this.strides.get(clip); if (got !== undefined) return got;
    const dr = this.drift.get(clip); if (dr) { this.strides.set(clip, dr); return dr; }
    const p = this.root.position.clone(), r = this.root.rotation.y; this.root.position.set(0, 0, 0); this.root.rotation.y = 0;
    const N = 90, dt = c.duration / N; let sum = 0, n = 0; let prev: { y: number; z: number }[] | null = null;
    for (let i = 0; i <= N; i++) {
      this.root.position.set(0, 0, 0); this.root.updateMatrixWorld(true); this.pose(i * dt, [{ clip, t0: 0 }]);
      const f = ["LeftToeBase", "RightToeBase"].map((b) => this.root.worldToLocal(this.world(b))).map((v) => ({ y: v.y, z: v.z }));
      if (prev) { const lo = f[0].y < f[1].y ? 0 : 1; if (Math.abs(f[0].y - f[1].y) > 0.02) { sum += (prev[lo].z - f[lo].z) / dt; n++; } }
      prev = f;
    }
    const v = n ? Math.max(0, sum / n) : 0; this.strides.set(clip, v);
    this.root.position.copy(p); this.root.rotation.y = r; this.root.updateMatrixWorld(true); return v;
  }
  /** walk or run along a path at the move's own speed (feet don't slide), turning smoothly to face where it goes.
   *  Returns how far along (0..1). Before t0 it stands at the start; at the end it switches to `stop` (an idle). */
  travel(t: number, o: { clip: string; path: THREE.Vector3[]; t0: number; stop?: string; speed?: number; floorY?: number; turnIn?: number; face?: number }) {
    const v = this.stride(o.clip) * (o.speed ?? 1); const seg: number[] = [0];
    for (let i = 1; i < o.path.length; i++) seg.push(seg[i - 1] + o.path[i].distanceTo(o.path[i - 1]));
    const len = seg[seg.length - 1]; const d = Math.min(len, Math.max(0, (t - o.t0) * v)); const tEnd = o.t0 + len / Math.max(v, 1e-6);
    let i = 1; while (i < seg.length - 1 && seg[i] < d) i++;
    const a = o.path[i - 1], b = o.path[i], k = (d - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    const pos = a.clone().lerp(b, k); const dir = b.clone().sub(a);
    // look ahead a little so corners are rounded, not snapped
    const ahead = Math.min(len, d + 0.5); let j = 1; while (j < seg.length - 1 && seg[j] < ahead) j++;
    const pa = o.path[j - 1].clone().lerp(o.path[j], (ahead - seg[j - 1]) / Math.max(1e-6, seg[j] - seg[j - 1]));
    const look = pa.sub(pos); if (look.lengthSq() > 1e-4) dir.copy(look);
    let ry = Math.atan2(dir.x, dir.z);
    if (o.face !== undefined && t > tEnd) { let df = o.face - ry; df = Math.atan2(Math.sin(df), Math.cos(df)); const k = Math.min(1, (t - tEnd) / 0.8); ry += df * k * k * (3 - 2 * k); } // turn on the spot after stopping
    this.root.position.set(pos.x, o.floorY ?? 0, pos.z); this.root.rotation.y = ry; this.root.updateMatrixWorld(true);
    const moving: Layer = { clip: o.clip, t0: o.t0, speed: o.speed }; const idle: Layer = { clip: o.stop ?? "Standing_Idle", t0: tEnd };
    this.pose(t, t < tEnd ? [moving] : blend(t, moving, idle, tEnd, 0.35)); this.plant(o.floorY ?? 0);
    return len ? d / len : 1;
  }
  /** report any body point inside a solid box (a wall, a seat, a door): logged as GLITCH so checks can find it */
  probe(tag: string, solids: THREE.Box3[], skip: RegExp = /^$/) {
    for (const [n] of Object.entries(this.B)) { if (skip.test(n) || /Toe_End|HeadTop|4$/.test(n)) continue; const p = this.world(n);
      for (const s of solids) if (s.clone().expandByScalar(-0.03).containsPoint(p)) { console.warn(`GLITCH ${tag}: ${n} inside a solid at ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`); return false; } }
    return true;
  }
  /** turn one bone a little on top of the move (in its parent's space): for looks, flinches and holds */
  add(bone: string, x: number, y = 0, z = 0) { const b = this.B[bone]; if (!b) return; b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); }
  world(bone: string) { const v = new THREE.Vector3(); this.B[bone]?.getWorldPosition(v); return v; }
}

/** a two-way cross-fade between two moves: from `a` to `b` over [t1, t1 + len] */
export const blend = (t: number, a: Layer, b: Layer, t1: number, len = 0.5): Layer[] => {
  const k = Math.min(1, Math.max(0, (t - t1) / len)); const s = k * k * (3 - 2 * k);
  if (s <= 0) return [a]; if (s >= 1) return [b];
  return [{ ...a, w: 1 - s }, { ...b, w: s }];
};
