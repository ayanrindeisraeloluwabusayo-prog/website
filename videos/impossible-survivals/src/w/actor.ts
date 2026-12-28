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

export type Paint = { match: RegExp; color?: string; keepMap?: boolean; hide?: boolean; map?: string };
export type Layer = { clip: string; t0: number; once?: boolean; w?: number; speed?: number };

export class Actor {
  root = new THREE.Group(); rig: THREE.Object3D; B: Record<string, THREE.Bone> = {}; mixer: THREE.AnimationMixer;
  private clips = new Map<string, THREE.AnimationClip>(); private hipK = 1; private bindQ: Record<string, THREE.Quaternion> = {}; private hip0 = new THREE.Vector3();
  meshes: THREE.SkinnedMesh[] = [];
  constructor(char: string, o: { height?: number; paint?: Paint[]; tint?: string } = {}) {
    const src = chars.get(char); if (!src) throw new Error(`actor ${char} not loaded`);
    this.rig = skClone(src); this.rig.scale.setScalar(0.01); this.root.add(this.rig);
    this.rig.traverse((x) => {
      if ((x as THREE.Bone).isBone) { const n = bare(x.name); if (!this.B[n]) this.B[n] = x as THREE.Bone; }
      const m = x as THREE.SkinnedMesh;
      if (m.isMesh) {
        this.meshes.push(m); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        const made = mats.map((old) => {
          const om = old as THREE.MeshPhongMaterial; const p = (o.paint ?? []).find((q) => q.match.test(old.name) || q.match.test(m.name));
          const tm = new THREE.MeshToonMaterial({ name: old.name, gradientMap: gradMap(), map: p?.map ? texs.get(p.map) ?? null : p && !p.keepMap && p.color ? null : om.map ?? null,
            color: p?.color ?? (om.map || p?.map ? "#ffffff" : om.color ?? "#cccccc"), transparent: !!om.transparent || (om.opacity ?? 1) < 1, alphaTest: om.alphaMap || om.transparent ? 0.3 : 0,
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
    this.mixer = new THREE.AnimationMixer(this.rig);
    const aj = chars.get("Aj"); let ajHip = 0; aj?.traverse((x) => { if ((x as THREE.Bone).isBone && bare(x.name) === "Hips" && !ajHip) ajHip = (x as THREE.Bone).position.y; });
    this.hipK = ajHip ? this.hip0.y / ajHip : 1;
  }
  private clip(n: string) {
    let c = this.clips.get(n); if (c) return c; const r = raw.get(n); if (!r) return null;
    const prefix = Object.values(this.B)[0]?.name.match(/^mixamorig\d*:?/)?.[0] ?? "mixamorig:";
    const tracks = r.tracks.filter((t) => t.name.endsWith(".quaternion") || /Hips\.position$/.test(t.name)).map((t) => {
      const k = t.clone(); k.name = prefix + bare(k.name);
      if (k.name.endsWith(".position")) for (let i = 0; i < k.values.length; i++) k.values[i] *= this.hipK;
      return k; });
    c = new THREE.AnimationClip(n, r.duration, tracks); this.clips.set(n, c); return c;
  }
  duration(n: string) { return this.clip(n)?.duration ?? 0; }
  /** pose the actor at time t (seconds) as a blend of clips; weights are normalised */
  pose(t: number, layers: Layer[]) {
    this.mixer.stopAllAction();
    const tot = layers.reduce((a, l) => a + (l.w ?? 1), 0) || 1;
    for (const l of layers) {
      const c = this.clip(l.clip); if (!c) continue; const ac = this.mixer.clipAction(c); ac.reset(); ac.setEffectiveWeight((l.w ?? 1) / tot); ac.play();
      const tt = Math.max(0, t - l.t0) * (l.speed ?? 1); ac.time = l.once ? Math.min(tt, c.duration - 0.02) : tt % c.duration;
    }
    this.mixer.update(0); this.rig.updateMatrixWorld(true);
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
