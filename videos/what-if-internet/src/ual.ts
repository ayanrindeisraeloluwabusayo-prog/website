// Plays Quaternius Universal Animation Library clips (CC0, 86 clips in the free version) on our cartoon characters by
// retargeting each frame: joint rotations are moved from the library skeleton to the cartoon skeleton in model space,
// relative to each skeleton's rest pose, and the hips' movement is scaled to the cartoon's size.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { staticFile } from "remotion";

const LIBS = ["ual1", "ual2"] as const;
const libs = new Map<string, GLTF>();
let loading: Promise<void> | null = null;
export const loadUAL = () => (loading ??= Promise.all(LIBS.map((n) => new GLTFLoader().loadAsync(staticFile(`models/${n}.glb`)).then((g) => { libs.set(n, g); }))).then(() => undefined));
export const ualReady = () => libs.size === LIBS.length;

/** Mixamo character bone <- library bone */
export const MIXAMO_MAP: [string, string][] = [
  ["mixamorigHips", "pelvis"], ["mixamorigSpine", "spine_01"], ["mixamorigSpine1", "spine_02"], ["mixamorigSpine2", "spine_03"], ["mixamorigNeck", "neck_01"], ["mixamorigHead", "Head"],
  ["mixamorigLeftShoulder", "clavicle_l"], ["mixamorigLeftArm", "upperarm_l"], ["mixamorigLeftForeArm", "lowerarm_l"], ["mixamorigLeftHand", "hand_l"],
  ["mixamorigRightShoulder", "clavicle_r"], ["mixamorigRightArm", "upperarm_r"], ["mixamorigRightForeArm", "lowerarm_r"], ["mixamorigRightHand", "hand_r"],
  ["mixamorigLeftUpLeg", "thigh_l"], ["mixamorigLeftLeg", "calf_l"], ["mixamorigLeftFoot", "foot_l"], ["mixamorigRightUpLeg", "thigh_r"], ["mixamorigRightLeg", "calf_r"], ["mixamorigRightFoot", "foot_r"],
];
/** cartoon bone <- library bone */
const MAP: [string, string][] = [
  ["Hips", "pelvis"], ["Abdomen", "spine_01"], ["Torso", "spine_03"], ["Neck", "neck_01"], ["Head", "Head"],
  ["ShoulderL", "clavicle_l"], ["UpperArmL", "upperarm_l"], ["LowerArmL", "lowerarm_l"], ["FistL", "hand_l"],
  ["ShoulderR", "clavicle_r"], ["UpperArmR", "upperarm_r"], ["LowerArmR", "lowerarm_r"], ["FistR", "hand_r"],
  ["UpperLegL", "thigh_l"], ["LowerLegL", "calf_l"], ["FootL", "foot_l"], ["UpperLegR", "thigh_r"], ["LowerLegR", "calf_r"], ["FootR", "foot_r"],
];
const key = (n: string) => n.replace(/[.\s]/g, "");

const findClip = (name: string) => {
  for (const n of LIBS) { const g = libs.get(n); const c = g?.animations.find((a) => a.name === name); if (g && c) return { g, c, lib: n }; }
  return null;
};

type Src = { root: THREE.Object3D; mixer: THREE.AnimationMixer; bones: Record<string, THREE.Object3D>; rest: Record<string, THREE.Quaternion>; hip0: THREE.Vector3; hipH: number };
const modelQ = (b: THREE.Object3D, root: THREE.Object3D) => {
  const q = new THREE.Quaternion(); b.getWorldQuaternion(q);
  const r = new THREE.Quaternion(); root.getWorldQuaternion(r);
  return r.invert().multiply(q);
};

/** One retargeter per character instance. */
export class Retarget {
  private srcs = new Map<string, Src>();
  private tb: Record<string, THREE.Object3D> = {};
  private dups: Record<string, THREE.Object3D[]> = {};
  private trest: Record<string, THREE.Quaternion> = {};
  private thip0 = new THREE.Vector3();
  private thipM = new THREE.Vector3();
  private thipH = 1;
  private hipsName = "Hips";
  private map: [string, string][] = MAP;
  private srcRef = "Idle_Loop";
  constructor(private target: THREE.Object3D, idle?: THREE.AnimationClip, opts?: { map?: [string, string][]; srcRef?: string; hips?: string }) {
    if (opts?.map) this.map = opts.map; if (opts?.srcRef) this.srcRef = opts.srcRef; if (opts?.hips) this.hipsName = opts.hips;
    target.traverse((o) => { if (!o.name) return; const k = key(o.name); if (this.tb[k]) (this.dups[k] ??= []).push(o); else this.tb[k] = o; });
    // reference pose of the cartoon: its own standing idle (arms down), matched to the library's standing idle
    const saved = target.quaternion.clone(); target.quaternion.identity(); target.position.set(0, 0, 0);
    if (idle) { const m = new THREE.AnimationMixer(target); const a = m.clipAction(idle); a.play(); m.setTime(0); }
    target.updateMatrixWorld(true);
    for (const [t] of this.map) if (this.tb[t]) this.trest[t] = modelQ(this.tb[t], target);
    const h = this.tb[this.hipsName]; if (h) { this.thip0.copy(h.position); const w = new THREE.Vector3(); h.getWorldPosition(w); this.thipM.copy(target.worldToLocal(w.clone())); this.thipH = Math.max(0.01, w.y); }
    target.quaternion.copy(saved);
  }
  private src(lib: string, g: GLTF): Src {
    if (this.srcs.has(lib)) return this.srcs.get(lib)!;
    const root = skClone(g.scene) as THREE.Object3D;
    const bones: Record<string, THREE.Object3D> = {}; root.traverse((o) => { if (o.name) bones[key(o.name)] = o; });
    const mixer = new THREE.AnimationMixer(root);
    const ref = g.animations.find((a) => a.name === this.srcRef) ?? libs.get("ual1")!.animations.find((a) => a.name === this.srcRef);
    if (ref) { const a = mixer.clipAction(ref); a.play(); mixer.setTime(0); a.stop(); }
    root.updateMatrixWorld(true);
    const rest: Record<string, THREE.Quaternion> = {}; for (const [, s] of this.map) if (bones[key(s)]) rest[s] = modelQ(bones[key(s)], root);
    const p = bones["pelvis"]; const w = new THREE.Vector3(); p.getWorldPosition(w);
    const s: Src = { root, mixer, bones, rest, hip0: w.clone(), hipH: Math.max(0.01, w.y) };
    this.srcs.set(lib, s); return s;
  }
  /** Pose the cartoon with library clip `name` at time t (seconds); returns false if the clip is unknown. */
  apply(name: string, t: number, loop = true, blendFrom?: { name: string; t: number; loop: boolean; w: number }, skipLegs = false) {
    const pose = (nm: string, tt: number, lp: boolean) => {
      const f = findClip(nm); if (!f) return null;
      const s = this.src(f.lib, f.g);
      s.mixer.stopAllAction(); const a = s.mixer.clipAction(f.c); a.reset(); a.play();
      s.mixer.setTime(lp ? tt % f.c.duration : Math.min(tt, f.c.duration - 0.001)); s.root.updateMatrixWorld(true);
      const out: Record<string, THREE.Quaternion> = {};
      for (const [tn, sn] of this.map) { const b = s.bones[key(sn)]; if (b && s.rest[sn] && this.trest[tn]) out[tn] = modelQ(b, s.root).multiply(s.rest[sn].clone().invert()).multiply(this.trest[tn]); }
      const p = s.bones["pelvis"]; const pw = new THREE.Vector3(); p.getWorldPosition(pw); const d = pw.sub(s.hip0).multiplyScalar(this.thipH / s.hipH);
      return { out, d };
    };
    const A = pose(name, t, loop); if (!A) return false;
    if (blendFrom && blendFrom.w > 0) { const B = pose(blendFrom.name, blendFrom.t, blendFrom.loop);
      if (B) { for (const k of Object.keys(A.out)) if (B.out[k]) A.out[k] = B.out[k].clone().slerp(A.out[k], 1 - blendFrom.w); A.d.lerp(B.d, blendFrom.w); } }
    // write model-space rotations into local bone rotations, parents first (MAP is in hierarchy order)
    const rootQ = new THREE.Quaternion(); this.target.getWorldQuaternion(rootQ);
    for (const [tn] of this.map) {
      if (skipLegs && /Leg|Foot/.test(tn)) continue;
      const b = this.tb[tn]; const q = A.out[tn]; if (!b || !q || !b.parent) continue;
      b.parent.updateWorldMatrix(true, false);
      const pq = modelQ(b.parent, this.target);
      b.quaternion.copy(pq.invert().multiply(q));
      b.updateMatrixWorld(true);
    }
    const h = this.tb[this.hipsName]; if (h && h.parent && !skipLegs) { this.target.updateMatrixWorld(true); const tq = new THREE.Quaternion(); this.target.getWorldQuaternion(tq);
      const wp = this.target.localToWorld(this.thipM.clone()).add(A.d.clone().applyQuaternion(tq)); h.position.copy(h.parent.worldToLocal(wp)); h.updateMatrixWorld(true); }
    // duplicate bones (some files keep a second copy of the head chain for the face pieces): match them in world space
    if (Object.keys(this.dups).length) {
      this.target.updateMatrixWorld(true);
      for (let pass = 0; pass < 2; pass++) for (const [k, ds] of Object.entries(this.dups)) {
        const p = this.tb[k]; if (!p) continue;
        for (const d of ds) { if (!d.parent) continue; d.parent.updateWorldMatrix(true, false);
          const m = new THREE.Matrix4().copy(d.parent.matrixWorld).invert().multiply(p.matrixWorld);
          m.decompose(d.position, d.quaternion, d.scale); d.updateMatrixWorld(true); }
      }
    }
    void rootQ;
    return true;
  }
  /** after something else (e.g. a Mixamo AnimationMixer) moved the main bones: make the duplicate copies follow */
  syncDups() {
    if (!Object.keys(this.dups).length) return;
    this.target.updateMatrixWorld(true);
    for (let pass = 0; pass < 2; pass++) for (const [k, ds] of Object.entries(this.dups)) {
      const p = this.tb[k]; if (!p) continue;
      for (const d of ds) { if (!d.parent) continue; d.parent.updateWorldMatrix(true, false);
        const m = new THREE.Matrix4().copy(d.parent.matrixWorld).invert().multiply(p.matrixWorld);
        m.decompose(d.position, d.quaternion, d.scale); d.updateMatrixWorld(true); }
    }
  }
}
