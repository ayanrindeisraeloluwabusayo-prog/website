// #5 Ewa Wisnierska, the paraglider sucked up inside a storm cloud to about 9,940 m (Australia, 2007): farm fields, the
// storm cell, the inside of the cloud (hail, ice, lightning), the landing field. Ewa is a mocap character (Kate) in a
// flight suit and helmet, sitting in her harness under the wing; the wing's lines end on her harness every frame.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { box, toon } from "../w/kit3d";
import { Actor, Layer } from "../w/actor";
import { Fall, L3, R, Wing, bolt, cloud, cloudField, lerp, skyDome, sm, stormCell, strike } from "./sky";
import { attach } from "./roySets";

export const EWA_CHARS = ["Kate", "Aj"];
export const EWA_CLIPS = ["Female_Sitting_Pose", "Relieved_Sigh", "Injured_Idle", "Standing_Idle"];
const fieldsTex = () => { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!;
  const cols = ["#7a8a3a", "#9a9a4a", "#6a7a34", "#b0a060", "#5a7032", "#8a8040"]; for (let i = 0; i < 64; i++) { g.fillStyle = cols[Math.floor(R(i) * cols.length)]; g.fillRect((i % 8) * 64, Math.floor(i / 8) * 64, 64, 64); }
  g.strokeStyle = "rgba(40,40,20,0.5)"; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.anisotropy = 8; return t; };

export type EwaRig = { a: Actor; wing: Wing; root: THREE.Group; ice: number };
/** Ewa in her harness under the wing. place(pos, yaw, roll) moves the whole flyer; the harness seat is under her */
export const makeEwa = () => {
  const a = new Actor("Kate", { height: 1.68, paint: [{ match: /Shirt/, color: "#2a3a6a", keepMap: true }, { match: /Pants/, color: "#232a3a", keepMap: true }, { match: /Shoes/, color: "#2a2a2a" }] });
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), toon("#f2f2ee")); attach(a, "Head", helmet, [0, 0.07, -0.005]);
  const wing = new Wing("#f2c230", "#d0442a"); const root = new THREE.Group(); root.add(a.root); root.add(wing.root);
  const pod = box(0.42, 0.12, 0.62, toon("#1e2230"), 0, 0, 0); pod.name = "pod"; root.add(pod);
  return { a, wing, root, ice: 0 } as EwaRig;
};
const iceCol = new THREE.Color("#d8ecf6");
/** pose the flyer at world position p (her hips), heading yaw, bank roll; limp = passed out (0..1), ice = 0..1 */
export const flyEwa = (e: EwaRig, t: number, p: THREE.Vector3, yaw: number, roll = 0, limp = 0, ice = 0) => {
  const L: Layer[] = [{ clip: "Female_Sitting_Pose", t0: 0 }];
  e.a.root.position.set(0, 0, 0); e.a.root.rotation.set(0, yaw, 0); e.a.root.updateMatrixWorld(true); e.a.pose(t, L);
  // hands up at the brake handles when flying; arms hang and the head drops when she is unconscious
  const up = 1 - limp; e.a.add("LeftArm", -0.9 * up, 0, 0.5 * up); e.a.add("RightArm", -0.9 * up, 0, -0.5 * up); e.a.add("LeftForeArm", 0, 0, 1.2 * up); e.a.add("RightForeArm", 0, 0, -1.2 * up);
  e.a.add("Neck", 0.5 * limp); e.a.add("Head", 0.35 * limp, 0, 0.15 * limp); e.a.add("Spine2", 0.15 * limp); e.a.root.updateMatrixWorld(true);
  const hp = e.a.world("Hips"); e.a.root.position.set(p.x - hp.x, p.y - hp.y, p.z - hp.z); e.a.root.rotation.z = roll * 0.6; e.a.root.updateMatrixWorld(true);
  const pod = e.root.getObjectByName("pod")!; pod.position.set(p.x, p.y - 0.12, p.z); pod.rotation.set(0, yaw, roll * 0.6);
  const ls = e.a.world("LeftShoulder").add(new THREE.Vector3(0, -0.1, 0)), rs = e.a.world("RightShoulder").add(new THREE.Vector3(0, -0.1, 0));
  const top = p.clone().add(new THREE.Vector3(Math.sin(roll) * 6.5, 7.2 * Math.cos(roll), 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  e.wing.set(top, yaw + Math.PI / 2, ls, rs, roll);
  if (ice !== e.ice) { e.ice = ice; for (const m of e.a.meshes) for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshToonMaterial[]) { if (!mat.userData.c0) mat.userData.c0 = mat.color.clone(); mat.color.copy(mat.userData.c0).lerp(iceCol, ice * 0.55); } }
};

// ---------------------------------------------------------------- outside: the fields, the sky, the storm on the horizon
type SkyD = { root: THREE.Group; e: EwaRig; cell: THREE.Group; flash: THREE.PointLight; bolts: { b: THREE.Object3D; at: number }[] };
const outsideSky = (storm: number) => {
  const root = new THREE.Group();
  const g = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), toon("#ffffff", { map: fieldsTex() })); g.rotation.x = -Math.PI / 2; g.position.y = -600; root.add(g);
  root.add(skyDome([[0, "#c9d6c8"], [0.4, lerp(0, 1, storm) > 0.5 ? "#7a8aa0" : "#9cc0e6"], [1, storm > 0.5 ? "#3a4660" : "#4f86c6"]], 2500));
  root.add(cloudField(40, 2400, -300, -150, 70, 2));
  const cell = stormCell(1400, 420, 8); cell.position.set(400, -600, -1300); root.add(cell);
  root.add(new THREE.HemisphereLight("#dce8ff", "#5a6a3a", 1.1)); const sun = new THREE.DirectionalLight("#fff2d8", 1.6); sun.position.set(-300, 500, 200); root.add(sun);
  const flash = new THREE.PointLight("#e8eeff", 0, 3000, 1); flash.position.set(400, 300, -1200); root.add(flash);
  return { root, cell, flash };
};
/** flying over the fields. mode: "cruise" (side follow), "lift" (from below, pulled up fast), "horizon" (wide, the storm stacks up), "escape" (from below the cloud base, she banks away but rises) */
export const ewaSky = (dur: number, mode: "cruise" | "lift" | "horizon" | "escape" | "wide"): ShotDef<SkyD> => ({
  build: () => { const s = outsideSky(mode === "cruise" || mode === "lift" ? 0.3 : 0.9); const e = makeEwa(); s.root.add(e.root);
    const bolts = mode === "horizon" || mode === "escape" || mode === "wide" ? [0.4, 0.75].map((k, i) => ({ b: bolt(new THREE.Vector3(300 + i * 200, -100, -1250), new THREE.Vector3(260 + i * 240, -600, -1200), 30 + i, 4), at: dur * k })) : [];
    bolts.forEach((b) => s.root.add(b.b)); return { root: s.root, bg: "#6f9ad0", fog: new THREE.Fog("#a8bcd0", 600, 3200), data: { ...s, e, bolts } }; },
  pose: (t, d) => {
    const k = sm(t / dur); let m = 0; for (const b of d.bolts) { const v = strike(t, b.at); b.b.visible = v > 0.15; m = Math.max(m, v); } d.flash.intensity = 4e5 * m;
    if (mode === "cruise") { const p = new THREE.Vector3(t * 9, Math.sin(t * 0.7) * 0.4, 0); flyEwa(d.e, t, p, Math.PI / 2, 0.05 * Math.sin(t * 0.5));
      return { pos: [p.x - 2.6, p.y + 1.2, p.z + 5.2], look: [p.x + 0.5, p.y + 2.2, p.z], fov: 44 }; }
    if (mode === "lift") { const v = 2 + 10 * sm((t - 0.3) / 1.5); const p = new THREE.Vector3(t * 6, t * v, 0); flyEwa(d.e, t, p, Math.PI / 2, 0.15 * Math.sin(t * 3));
      return { pos: [p.x + 3, -4, 6], look: [p.x, p.y + 3, p.z], fov: 50 }; }
    if (mode === "horizon" || mode === "wide") { const p = new THREE.Vector3(t * 8, 0, 0); flyEwa(d.e, t, p, Math.PI / 2 + 0.6, 0);
      return { pos: L3([p.x - 9, 3, 14], [p.x - 10, 3.5, 16], k), look: [p.x + 120, 40, -600], fov: mode === "wide" ? 40 : 34 }; }
    // escape: she turns away (bank) but keeps rising toward the dark base above
    const p = new THREE.Vector3(t * 5, t * t * 1.6, 0); flyEwa(d.e, t, p, Math.PI / 2 - 0.8 * sm(t / 1.5), -0.35 * sm(t / 1.2));
    return { pos: [p.x + 6, p.y - 7, 9], look: [p.x, p.y + 5, p.z - 6], fov: 52 };
  },
});

// ---------------------------------------------------------------- inside the cloud: dark, hail, ice, lightning
type InD = { root: THREE.Group; e: EwaRig; hail: Fall; snow: Fall; puffs: THREE.Group; flash: THREE.PointLight; bolts: { b: THREE.Object3D; at: number }[] };
export const ewaInside = (dur: number, o: { limp?: [number, number]; ice?: [number, number]; hail?: boolean; far?: boolean; bolts?: number[]; wake?: boolean }): ShotDef<InD> => ({
  build: () => {
    const root = new THREE.Group(); const e = makeEwa(); root.add(e.root);
    const puffs = new THREE.Group(); for (let i = 0; i < 40; i++) { const c = cloud(6 + R(i) * 10, 40 + i, ["#2c323e", "#363d4a", "#242a34"]); c.position.set((R(i * 2) - 0.5) * 120, (R(i * 3) - 0.5) * 80, -10 - R(i * 5) * 90); puffs.add(c); } root.add(puffs);
    const hail = new Fall(o.hail ? 260 : 0, [30, 30, 30], [0, 0, 0], [6, -26, 2], { balls: 0.05, color: "#e6f0f6" }); root.add(hail.obj);
    const snow = new Fall(500, [20, 20, 20], [0, 0, 0], [3, -5, 1], { px: 2, color: "#cfdbe8" }); root.add(snow.obj);
    root.add(new THREE.HemisphereLight("#6a7a96", "#1a1e26", 0.7)); const flash = new THREE.PointLight("#eef3ff", 0, 300, 1); flash.position.set(20, 25, -30); root.add(flash);
    const bolts = (o.bolts ?? []).map((at, i) => ({ b: bolt(new THREE.Vector3(-30 + i * 25, 50, -60), new THREE.Vector3(-20 + i * 30, -40, -55), 60 + i, 0.5), at })); bolts.forEach((b) => root.add(b.b));
    return { root, bg: "#1b1f28", fog: new THREE.Fog("#232833", 8, o.far ? 160 : 70), data: { root, e, hail, snow, puffs, flash, bolts } };
  },
  pose: (t, d) => {
    const k = sm(t / dur); const lim = o.limp ? lerp(o.limp[0], o.limp[1], sm(t / Math.max(0.5, dur * 0.6))) : 0; const ice = o.ice ? lerp(o.ice[0], o.ice[1], k) : 0;
    const p = new THREE.Vector3(Math.sin(t * 0.6) * 1.5, Math.sin(t * 0.9) * 2.5 + t * 1.5, 0); flyEwa(d.e, t, p, Math.PI / 2 + 0.3 * Math.sin(t * 0.4), 0.25 * Math.sin(t * 0.7), lim, ice);
    d.hail.obj.position.copy(p); d.hail.update(t); d.snow.obj.position.copy(p); d.snow.update(t);
    let m = 0; for (const b of d.bolts) { const v = strike(t, b.at); b.b.visible = v > 0.15; m = Math.max(m, v); } d.flash.intensity = 2500 * m;
    d.puffs.position.y = -t * 4; d.puffs.position.x = -t * 2;
    if (o.far) return { pos: [p.x + 14, p.y + 4, p.z + 36], look: [p.x, p.y + 3, p.z], fov: 38, exposure: 1 + m * 1.2 };
    const hd = d.e.a.world("Head");
    return { pos: L3([hd.x + 1.6, hd.y + 0.2, hd.z + 1.9], [hd.x + 1.1, hd.y + 0.1, hd.z + 1.3], k), look: [hd.x, hd.y - 0.15, hd.z], fov: 40, exposure: 1 + m * 1.2 };
  },
});

// ---------------------------------------------------------------- down: out of the cloud over the fields, then standing in the field
type LandD = { root: THREE.Group; e: EwaRig; standing: Actor; flat: THREE.Group };
export const ewaLand = (dur: number, stand: boolean): ShotDef<LandD> => ({
  build: () => {
    const root = new THREE.Group(); const g = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), toon("#ffffff", { map: fieldsTex() })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; root.add(g);
    root.add(skyDome([[0, "#e8c89a"], [0.35, "#9aa8bc"], [1, "#3a4a6a"]], 2500)); root.add(cloudField(18, 1600, 300, 500, 80, 5, ["#5a6274", "#4a5262", "#6a7284"]));
    root.add(new THREE.HemisphereLight("#e8dcc8", "#4a5a2a", 1.0)); const sun = new THREE.DirectionalLight("#ffd8a8", 1.7); sun.position.set(-60, 30, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 200 }); root.add(sun);
    const e = makeEwa(); root.add(e.root); e.root.visible = !stand;
    const standing = new Actor("Kate", { height: 1.68, paint: [{ match: /Shirt/, color: "#2a3a6a", keepMap: true }, { match: /Pants/, color: "#232a3a", keepMap: true }, { match: /Shoes/, color: "#2a2a2a" }] });
    standing.root.visible = stand; root.add(standing.root);
    const flat = new THREE.Group(); for (let i = 0; i < 18; i++) { const c = box(0.5, 0.06, 2.2 - Math.abs(i - 9) * 0.06, toon(i % 2 ? "#f2c230" : "#d0442a"), 0, 0.04, 0); c.position.set(-2.5 + Math.sin(i * 0.5) * 0.3, 0.04 + 0.05 * Math.sin(i), -4 + i * 0.5); c.rotation.y = 0.3 * Math.sin(i * 0.7); flat.add(c); }
    flat.visible = stand; root.add(flat);
    return { root, bg: "#9aa8bc", fog: new THREE.Fog("#c0b8a8", 80, 1800), data: { root, e, standing, flat } };
  },
  pose: (t, d) => {
    const k = sm(t / dur);
    if (stand) { d.standing.root.position.set(0, 0, 0); d.standing.root.rotation.y = 0.5; d.standing.root.updateMatrixWorld(true); d.standing.pose(t, [{ clip: "Relieved_Sigh", t0: 0.3, once: true }]); d.standing.plant(0);
      return { pos: L3([3.2, 1.3, 4.5], [2.4, 1.4, 3.4], k), look: [-0.5, 1.2, -0.5], fov: 42 }; }
    const p = new THREE.Vector3(-30 + t * 7, lerp(60, 6, k), 0); flyEwa(d.e, t, p, Math.PI / 2, 0.08 * Math.sin(t * 0.8));
    return { pos: [p.x + 10, p.y - 1, p.z + 14], look: [p.x, p.y + 1.5, p.z], fov: 40 };
  },
});
