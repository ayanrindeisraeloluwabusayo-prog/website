// Number 7: Lost in the Sahara (Mauro Prosperi, 1994). Times are in the first voice take's seconds (see timeline.ts).
import { SurvivalFile } from "../w/files";
import React from "react";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look, Pose } from "../w/gn";
import { box, bottle, glow, noInk, sandTex, toon, table } from "../w/kit3d";
import { Streaks, bat, desertSky, duneH, dunes, goat, helicopter, shrine, stormWall, sunDisc, tent } from "../w/desert";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";

export const C7 = { start: 49.4, end: 143.0 };
export const MAURO: Look = { skin: "#e2b48c", hair: "#3a2a1e", shirt: "#2f6fb0", shorts: "#1d1f22", rim: "#ffd59a", light: 1, hairStyle: "cap", cap: "#f1ece0", bib: "MDS", straps: "#3a3a3a" };
const RUNNERS: Look[] = [
  { skin: "#c98d5e", hair: "#1a1a1a", shirt: "#e8572a", shorts: "#1d1f22", rim: "#ffd59a", light: 1, hairStyle: "cap", cap: "#e8c45a", bib: "MDS", straps: "#3a3a3a" },
  { skin: "#f0c8a0", hair: "#c9a24a", shirt: "#4e7d5b", shorts: "#2a3346", rim: "#ffd59a", light: 1, bib: "MDS", straps: "#2a2a2a" },
  { skin: "#7a4a33", hair: "#111", shirt: "#e8c45a", shorts: "#1d1f22", rim: "#ffd59a", light: 1, hairStyle: "cap", cap: "#f1ece0", bib: "MDS", straps: "#3a3a3a" },
  { skin: "#e2b48c", hair: "#6a4a2a", shirt: "#c0392b", shorts: "#2a3346", rim: "#ffd59a", light: 1, bib: "MDS", straps: "#2a2a2a" },
];
const GIRL: Look = { skin: "#8a5a3c", hair: "#111", shirt: "#c0392b", shorts: "#e8c45a", rim: "#ffd59a", light: 1, hairStyle: "scarf", cap: "#2b3a7a", dress: true };
const NOMAD: Look = { skin: "#7a5038", hair: "#111", shirt: "#e8e2d2", shorts: "#d8d2c2", rim: "#ffd59a", light: 1, hairStyle: "wrap", cap: "#26346e", dress: true };
const WOMAN: Look = { skin: "#7a5038", hair: "#111", shirt: "#7a2a3a", shorts: "#4a2a3a", rim: "#ffd59a", light: 1, hairStyle: "scarf", cap: "#e8c45a", dress: true };
const POLICE: Look = { skin: "#9a6a48", hair: "#111", shirt: "#3a5a8a", shorts: "#24345a", rim: "#cfe0ff", light: -1, hairStyle: "cap", cap: "#24345a" };

const RUN_A: Pose = { expr: "grim", armL: [25, 80], armR: [10, 40], legL: [25, 50], legR: [-4, 8], lean: 3 };
const RUN_B: Pose = { expr: "grim", armL: [10, 40], armR: [25, 80], legL: [-4, 8], legR: [25, 50], lean: 3 };
const WALK_A: Pose = { expr: "grim", armL: [12, 20], armR: [4, 10], legL: [12, 20], legR: [-3, 4], lean: 2 };
const WALK_B: Pose = { expr: "grim", armL: [4, 10], armR: [12, 20], legL: [-3, 4], legR: [12, 20], lean: 2 };
const run = (t: number, e: Pose["expr"] = "grim", rate = 6) => ({ ...(Math.floor(t * rate) % 2 ? RUN_A : RUN_B), expr: e });
const walk = (t: number, e: Pose["expr"] = "grim") => ({ ...(Math.floor(t * 3) % 2 ? WALK_A : WALK_B), expr: e });
const onSand = (c: Card, x: number, z: number, lift = 0) => c.mesh.position.set(x, duneH(x, z) + lift, z);

type Sky = { top: string; low: string; sun: [number, number, number]; sunCol: string; hemi: [string, string, number]; fog: string; near: number; far: number; key: number };
const DAY: Sky = { top: "#6fa6d6", low: "#f2dcb4", sun: [80, 120, -60], sunCol: "#fff1d8", hemi: ["#cfe2f0", "#8a6a44", 1.15], fog: "#ecd8b8", near: 90, far: 420, key: 2.4 };
const DUSK: Sky = { top: "#2c3566", low: "#f19a5a", sun: [-160, 18, -260], sunCol: "#ffb36a", hemi: ["#8a7aa8", "#5a3a2a", 0.9], fog: "#e0946a", near: 60, far: 380, key: 2.2 };
const DAWN: Sky = { top: "#4a6a9a", low: "#f5b98a", sun: [160, 16, -240], sunCol: "#ffc890", hemi: ["#a8b8d0", "#6a4a3a", 1.0], fog: "#efc0a0", near: 60, far: 380, key: 2.0 };
function desertSet(sky: Sky) {
  const root = new THREE.Group();
  const sand = dunes(); root.add(sand);
  const skyM = desertSky(sky.top, sky.low); root.add(skyM);
  const hemi = new THREE.HemisphereLight(...sky.hemi); root.add(hemi);
  const key = new THREE.DirectionalLight(sky.sunCol, sky.key); key.position.set(...sky.sun); root.add(key);
  const disc = sunDisc(sky.sunCol, 2.4, 12); disc.position.set(...(new THREE.Vector3(...sky.sun).normalize().multiplyScalar(380).toArray() as [number, number, number])); disc.lookAt(0, 0, 0); root.add(disc);
  return { root, hemi, key, disc, sand, skyM, fog: new THREE.Fog(sky.fog, sky.near, sky.far) };
}
const plaster = (w: number, h: number, d: number, c: string) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c, { side: THREE.BackSide, map: sandTex([3, 2]) })); m.position.y = h / 2; return m; };
const camOn = (x: number, z: number, up: number): [number, number, number] => [x, duneH(x, z) + up, z];

// ---- A: title, flying low over the dunes at dusk
const titleDunes: ShotDef<object> = {
  build: () => { const s = desertSet(DUSK); return { root: s.root, bg: DUSK.fog, fog: s.fog, data: {} }; },
  pose: (t) => { const x = lerp(-80, -40, t / 4.4); return { pos: camOn(x, 30, 3.2), look: [x + 30, duneH(x + 30, -40) + 2, -40], fov: 46, roll: -3 + 2 * Math.sin(t * 0.6) }; },
};
// ---- B: the race, runners along a ridge
const runnersLine: ShotDef<{ cards: Card[] }> = {
  build: () => { const s = desertSet(DAY); const cards = RUNNERS.concat(RUNNERS, [MAURO]).map((L) => { const c = new Card(L, 1.75); s.root.add(c.mesh); return c; }); return { root: s.root, bg: DAY.fog, fog: s.fog, data: { cards } }; },
  pose: (t, d) => {
    d.cards.forEach((c, i) => { const x = -14 + i * 3.4 + t * 1.6 + 0.4 * Math.sin(i * 3); const z = -2 - (i % 3) * 1.6; c.set(run(t + i * 0.08, "neutral")); onSand(c, x, z, 0.02); });
    const x = -2 + t * 1.6; return { pos: camOn(x, 12, 2.0), look: [x + 2, duneH(x, -3) + 1.2, -3], fov: 40, cInf: 4, focus: 15 };
  },
};
// ---- C1: map (April 1994, the race in Morocco)
const MDS: [number, number] = [-5.2, 30.9];
const mapRace = mapShot({ region: "sahara", highlight: ["Morocco"], labels: [["MOROCCO", -6.8, 32.2, 110], ["ALGERIA", 2.0, 28.0, 110], ["ATLANTIC OCEAN", -11.2, 29.4, 54]], pin: MDS, height: 9 });
// ---- C2: Mauro running, close
const mauroRun: ShotDef<{ m: Card; r: Card[] }> = {
  build: () => { const s = desertSet(DAY); const m = new Card(MAURO, 1.78); s.root.add(m.mesh); const r = [new Card(RUNNERS[1], 1.75), new Card(RUNNERS[2], 1.75)]; r.forEach((c) => s.root.add(c.mesh)); return { root: s.root, bg: DAY.fog, fog: s.fog, data: { m, r } }; },
  pose: (t, d) => {
    const z = -t * 1.7; d.m.set(run(t, "grim")); onSand(d.m, 0, z, 0.02); d.m.mesh.rotation.y = 0;
    d.r.forEach((c, i) => { c.set(run(t + 0.1 * i, "neutral")); onSand(c, -2.5 + i * 5, z - 6 - i * 3, 0.02); });
    return { pos: camOn(1.4, z + 3.6, 1.7), look: [0, duneH(0, z) + 1.4, z], fov: 38, cInf: 8, focus: 3.9 };
  },
};
// ---- D1: the sandstorm rolls in
const haboob: ShotDef<{ wall: THREE.Group; cards: Card[]; st: Streaks; s: ReturnType<typeof desertSet> }> = {
  build: () => {
    const s = desertSet(DAY); const wall = stormWall(360, 70, "#c8955a"); s.root.add(wall);
    const cards = [MAURO, RUNNERS[0], RUNNERS[3]].map((L) => { const c = new Card(L, 1.75); s.root.add(c.mesh); return c; });
    const st = new Streaks(1500, [80, 10, 40], [0, 4, -10], "#e8c08a", 2.2, 0.0); s.root.add(st.pts);
    return { root: s.root, bg: DAY.fog, fog: s.fog, data: { wall, cards, st, s } };
  },
  pose: (t, d) => {
    const k = sm(t / 3.7); d.wall.position.set(0, -10, lerp(-200, -45, k));
    d.cards.forEach((c, i) => { c.set({ ...STANDBACK, lookX: -1 + 0.3 * i, expr: "worried" }); onSand(c, -2 + i * 2.2, 6 - i * 1.2, 0.02); });
    (d.s.fog as THREE.Fog).color.set(new THREE.Color("#ecd8b8").lerp(new THREE.Color("#c89458"), k)); (d.s.fog as THREE.Fog).far = lerp(420, 180, k);
    d.s.hemi.intensity = lerp(1.15, 0.8, k); d.s.key.intensity = lerp(2.4, 1.2, k);
    (d.st.pts.material as THREE.PointsMaterial).opacity = 0.6 * sm((t - 2) / 1.5); d.st.update(t, 16);
    return { pos: camOn(1, 16, 1.8), look: [0, 6, -60], fov: 44, roll: 2 };
  },
};
const STANDBACK: Pose = { expr: "worried", armL: [6, 10], armR: [6, 10] };
// ---- D2: inside the storm, he can't see his own hand
const inStorm: ShotDef<{ m: Card; st: Streaks; st2: Streaks }> = {
  build: () => {
    const s = desertSet(DAY); s.hemi.color.set("#d0a070"); s.key.intensity = 0.6; noInk(s.sand); s.skyM.visible = false;
    const m = new Card(MAURO, 1.78); s.root.add(m.mesh);
    const st = new Streaks(2500, [14, 4, 6], [0, 1.6, 2.6], "#f0cc90", 2.4, 0.75); s.root.add(st.pts);
    const st2 = new Streaks(1500, [20, 6, 10], [0, 2, -3], "#c89458", 3.5, 0.6); s.root.add(st2.pts);
    return { root: s.root, bg: "#b98a50", fog: new THREE.Fog("#b98a50", 1.5, 9), data: { m, st, st2 } };
  },
  pose: (t, d) => {
    d.m.set({ expr: "grim", armL: [8, 10], armR: [150, 60], lookX: 0.4, tilt: -6, bust: true }); onSand(d.m, 0, 0, -0.55); d.m.mesh.position.x = 0.02 * Math.sin(t * 9);
    d.st.update(t, 9); d.st2.update(t, 14);
    return { pos: [0.5, duneH(0, 0) + 1.15, 1.9], look: [0, duneH(0, 0) + 1.0, 0], fov: 40, cInf: 6, focus: 1.9, exposure: 1.05, hatch: 0.45 };
  },
};
// ---- E1: running blind, the track markers come and go
const stormRun: ShotDef<{ m: Card; st: Streaks; marks: THREE.Group }> = {
  build: () => {
    const s = desertSet(DAY); s.hemi.color.set("#d0a070"); s.key.intensity = 0.6; noInk(s.sand); s.skyM.visible = false;
    const m = new Card(MAURO, 1.78); s.root.add(m.mesh);
    const marks = new THREE.Group(); for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.add(box(0.05, 1.1, 0.05, toon("#2a2a2a"), 0, 0.55, 0)); const fl = box(0.36, 0.22, 0.02, toon("#e8452a"), 0.18, 1.0, 0); g.add(fl); const x = 2.4, z = -4 - i * 7; g.position.set(x, duneH(x, z), z); marks.add(g); } s.root.add(marks);
    const st = new Streaks(3000, [30, 6, 20], [0, 1.6, -4], "#e8c08a", 2.4, 0.7); s.root.add(st.pts);
    return { root: s.root, bg: "#b98a50", fog: new THREE.Fog("#b98a50", 2, 16), data: { m, st, marks } };
  },
  pose: (t, d) => {
    const z = -t * 2.2; d.m.set(run(t, "worried", 5)); onSand(d.m, 0, z, 0.02); d.st.update(t, 15);
    return { pos: camOn(-1.6, z + 4.2, 1.6), look: [0.6, duneH(0, z - 3) + 1.2, z - 3], fov: 42, exposure: 1.05 };
  },
};
// ---- E2: the storm passes, hours later, nothing looks the same
const stormClears: ShotDef<{ m: Card; st: Streaks; fog: THREE.Fog; s: ReturnType<typeof desertSet> }> = {
  build: () => { const s = desertSet(DAY); const m = new Card(MAURO, 1.78); s.root.add(m.mesh); const st = new Streaks(1500, [30, 6, 20], [0, 1.6, -4], "#e8c08a", 2.4, 0.6); s.root.add(st.pts); return { root: s.root, bg: DAY.fog, fog: s.fog, data: { m, st, fog: s.fog, s } }; },
  pose: (t, d) => {
    const k = sm((t - 0.3) / 3.0);
    d.fog.color.set(new THREE.Color("#b98a50").lerp(new THREE.Color("#ecd8b8"), k)); d.fog.near = lerp(2, 90, k); d.fog.far = lerp(14, 420, k);
    d.s.key.intensity = lerp(0.6, 2.4, k); d.s.sand.layers.set(k > 0.55 ? 0 : 3); d.s.skyM.visible = k > 0.4; (d.st.pts.material as THREE.PointsMaterial).opacity = 0.6 * (1 - k); d.st.update(t, 12 * (1 - k));
    d.m.set({ expr: "worried", armL: [8, 10], armR: [8, 10], lookX: Math.sin(t * 1.2), lookY: 0 }); onSand(d.m, 0, 0, 0.02);
    return { pos: L3(camOn(1.2, 3.0, 1.6), camOn(2.4, 6.5, 2.6), sm(t / 4.5)), look: [0, duneH(0, 0) + 1.3, 0], fov: 40 };
  },
};
// ---- F: completely alone, the camera climbs away
const alone: ShotDef<{ m: Card }> = {
  build: () => { const s = desertSet(DAY); const m = new Card(MAURO, 1.78); s.root.add(m.mesh); return { root: s.root, bg: DAY.fog, fog: s.fog, data: { m } }; },
  pose: (t, d) => {
    d.m.set({ expr: "worried", armL: [8, 10], armR: [8, 10], lookX: -0.6 }); onSand(d.m, 0, 0, 0.02);
    const k = sm(t / 6.5); const y0 = duneH(0, 0);
    return { pos: [lerp(2, 10, k), y0 + lerp(2.2, 60, k), lerp(4, 40, k)], look: [0, y0 + lerp(1.2, 0, k), 0], fov: 40 };
  },
};
// ---- G: walking at dawn and dusk, hiding from the noon sun
const dayCycle: ShotDef<{ m: Card; s: ReturnType<typeof desertSet>; rock: THREE.Mesh; sky: THREE.Mesh }> = {
  build: () => {
    const s = desertSet(DAWN); const m = new Card(MAURO, 1.78); s.root.add(m.mesh);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 0), toon("#8a6a4a")); rock.scale.set(1.4, 1.0, 1.1); rock.position.set(-1.6, duneH(-1.6, -1) + 0.8, -1); s.root.add(rock);
    for (const [x, z, r] of [[-4.2, -2.5, 1.1], [0.2, -3.2, 0.7]]) { const q = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), toon("#7a5a3e")); q.position.set(x, duneH(x, z) + r * 0.5, z); q.rotation.set(x, z, 0.3); s.root.add(q); }
    const sky = s.root.children[1] as THREE.Mesh;
    return { root: s.root, bg: DAWN.fog, fog: s.fog, data: { m, s, rock, sky } };
  },
  pose: (t, d) => {
    // the sun crosses the sky: dawn (0-3 s), noon (3-5.6 s), dusk (5.6-8.3 s)
    const a = lerp(0.08, Math.PI - 0.08, sm(t / 8.3)); const sun = new THREE.Vector3(Math.cos(a) * 200, Math.sin(a) * 200 + 10, -120);
    d.s.key.position.copy(sun); d.s.disc.position.copy(sun.clone().normalize().multiplyScalar(380)); d.s.disc.lookAt(0, 0, 0);
    const noon = Math.sin(a); const warm = new THREE.Color("#ffb36a").lerp(new THREE.Color("#fff6e8"), noon);
    d.s.key.color.copy(warm); d.s.key.intensity = lerp(1.8, 3.0, noon); (d.s.fog as THREE.Fog).color.set(new THREE.Color("#efc0a0").lerp(new THREE.Color("#f2e2c4"), noon));
    const hiding = t > 3.0 && t < 5.6;
    if (hiding) { d.m.set({ expr: "shut", armL: [40, 120], armR: [40, 120], tilt: -6, bust: true }); onSand(d.m, 1.25, 0.9, -0.38); }
    else { d.m.set(walk(t)); onSand(d.m, t < 3 ? lerp(4, 0.6, t / 3) : lerp(0.2, -3.5, (t - 5.6) / 2.7), t < 3 ? 0.6 : 0.4, 0.02); }
    return { pos: camOn(1.2, 6.5, 1.9), look: [0, duneH(0, 0) + 1.0, -0.5], fov: 42 };
  },
};
// ---- H1: an empty shrine in the sand
const shrineExt: ShotDef<{ m: Card }> = {
  build: () => { const s = desertSet(DUSK); const sh = shrine(); sh.position.set(0, duneH(0, -6) - 0.3, -6); s.root.add(sh); const m = new Card(MAURO, 1.78); s.root.add(m.mesh); return { root: s.root, bg: DUSK.fog, fog: s.fog, data: { m } }; },
  pose: (t, d) => { d.m.set(walk(t, "worried")); onSand(d.m, lerp(2.5, 0.6, t / 2.8), lerp(2, -2.6, t / 2.8), 0.02); return { pos: camOn(5.2, 6.8, 2.0), look: [0, duneH(0, -6) + 1.8, -6], fov: 40, cInf: 4, focus: 12 }; },
};
// ---- H2 + I: inside, bats in the roof; then the bottle
const shrineInt = (beat: "bats" | "bottle"): ShotDef<{ m: Card; bats: THREE.Group; bt: THREE.Object3D }> => ({
  build: () => {
    const root = new THREE.Group(); root.add(plaster(4, 3, 4, "#cbbf9f"));
    root.add(box(4, 0.3, 4, toon("#d6a35c"), 0, 0.15, 0));
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), glow("#ffd9a0", 2.2)); door.position.set(-1.2, 1.1, 1.98); door.rotation.y = Math.PI; root.add(noInk(door));
    const beam = new THREE.SpotLight("#ffd9a0", 30, 9, 0.35, 0.5, 1.2); beam.position.set(-1.2, 1.6, 2.2); beam.target.position.set(0.4, 0, -0.6); root.add(beam, beam.target);
    root.add(new THREE.HemisphereLight("#d8c098", "#4a3826", 1.5)); const fill = new THREE.PointLight("#ffcf90", 6, 7, 1.3); fill.position.set(-0.8, 2.2, 1.2); root.add(fill);
    const bats = new THREE.Group(); for (let i = 0; i < 14; i++) { const b = bat(); b.position.set(-1.5 + (i % 5) * 0.7, 2.85, -1.4 + Math.floor(i / 5) * 0.8); b.rotation.z = Math.PI; bats.add(b); } root.add(bats);
    const m = new Card(MAURO, 1.78); m.mesh.position.set(0.2, 0.3, 0); root.add(m.mesh);
    const bt = bottle("#7a9aa0"); root.add(bt);
    return { root, bg: "#0a0806", data: { m, bats, bt } };
  },
  pose: (t, d) => {
    d.bats.children.forEach((b, i) => { b.rotation.x = 0.15 * Math.sin(t * 2 + i); b.children.forEach((w) => { if (w.name === "w") w.rotation.y = 0.4 * Math.sin(t * (i % 3 ? 1 : 9) + i); }); });
    if (beat === "bats") { d.m.set({ expr: "worried", armL: [8, 10], armR: [8, 10], lookY: -1, lookX: 0.3, tilt: 4 }); d.bt.visible = false;
      return { pos: L3([1.4, 1.2, 1.8], [1.1, 1.3, 1.5], sm(t / 3)), look: [0, 2.2, -0.6], fov: 50, cInf: 6, focus: 2.2 }; }
    d.m.set({ expr: t > 1.2 ? "shut" : "grim", armL: [150, 110], armR: [8, 10], lookX: -0.4, bust: true }); d.m.mesh.position.y = -0.2;
    d.bt.position.set(-0.07, 1.03, 0.08); d.bt.rotation.z = -1.0;
    return { pos: [0.55, 1.4, 1.3], look: [0.15, 1.35, 0], fov: 40, cInf: 10, focus: 1.3 };
  },
});
// ---- J: the helicopter flies right past him
const heliPass: ShotDef<{ m: Card; h: THREE.Group }> = {
  build: () => { const s = desertSet(DAY); const h = helicopter(); s.root.add(h); const m = new Card(MAURO, 1.78); s.root.add(m.mesh); return { root: s.root, bg: DAY.fog, fog: s.fog, data: { m, h } }; },
  pose: (t, d) => {
    const x = lerp(-140, 160, t / 5.4); d.h.position.set(x, 38 + 2 * Math.sin(t), -70); d.h.rotation.set(0, 0, -0.08);
    d.h.getObjectByName("rotor")!.rotation.y = t * 40; d.h.getObjectByName("tail")!.rotation.z = t * 50;
    const wave = Math.floor(t * 5) % 2; d.m.set({ expr: t > 3.6 ? "worried" : "scream", armL: [165 - wave * 20, 10], armR: [145 + wave * 20, 10], lookY: -1, lookX: lerp(-1, 1, t / 5.4) }); onSand(d.m, 0, 0, 0.02);
    return { pos: camOn(-1.0, 4.5, 1.0), look: [lerp(-12, 12, t / 5.4), duneH(0, 0) + 9, -30], fov: 48 };
  },
};
// ---- K: day 9, a girl herding goats
const goats: ShotDef<{ g: Card; m: Card; herd: THREE.Group[] }> = {
  build: () => {
    const s = desertSet(DUSK); const g = new Card(GIRL, 1.25); s.root.add(g.mesh); const m = new Card(MAURO, 1.78); s.root.add(m.mesh);
    const herd = [0, 1, 2, 3, 4, 5].map((i) => { const go = goat(i % 2 ? "#4a3a2c" : "#d8d0c0"); s.root.add(go); return go; });
    return { root: s.root, bg: DUSK.fog, fog: s.fog, data: { g, m, herd } };
  },
  pose: (t, d) => {
    d.herd.forEach((go, i) => { const x = -3 + i * 1.1 + 0.2 * Math.sin(t + i), z = -1 - (i % 3) * 0.9; go.position.set(x, duneH(x, z), z); go.rotation.y = 0.4 * Math.sin(i * 2 + t * 0.3); go.getObjectByName("head")!.rotation.z = -0.4 + 0.3 * Math.sin(t * 2 + i); });
    d.g.set({ expr: t > 2.5 ? "worried" : "neutral", armL: [20, 30], armR: [6, 10], lookX: 1 }); onSand(d.g, -0.6, 0.6, 0.02);
    d.m.set(walk(t, "worried")); onSand(d.m, lerp(9, 7, t / 4.8), lerp(-8, -6.5, t / 4.8), 0.02);
    return { pos: camOn(-4.5, 6.5, 1.5), look: [2, duneH(2, -2) + 1.0, -2], fov: 40, cInf: 4, focus: 7 };
  },
};
// ---- L1: the nomad family takes him in
const nomadTent: ShotDef<{ m: Card; man: Card; w: Card; g: Card }> = {
  build: () => {
    const s = desertSet(DUSK); const tn = tent(); tn.position.set(0, duneH(0, 0) - 0.05, 0); s.root.add(tn);
    const fire = new THREE.PointLight("#ffb36a", 6, 6, 1.5); fire.position.set(0.6, duneH(0, 0) + 0.6, 1.4); s.root.add(fire);
    const m = new Card(MAURO, 1.78), man = new Card(NOMAD, 1.82), w = new Card(WOMAN, 1.7), g = new Card(GIRL, 1.25);
    [m, man, w, g].forEach((c) => s.root.add(c.mesh));
    return { root: s.root, bg: DUSK.fog, fog: s.fog, data: { m, man, w, g } };
  },
  pose: (t, d) => {
    const y = duneH(0, 0);
    d.m.set({ expr: "relief", armL: [40, 100], armR: [8, 10], lookX: 0.6, bust: true }); d.m.mesh.position.set(-0.6, y - 0.72, 0.5);
    d.man.set({ expr: "neutral", armL: [6, 10], armR: [30, 60], lookX: -0.8 }); d.man.mesh.position.set(1.0, y, -0.2);
    d.w.set({ expr: "neutral", armL: [50, 60], armR: [6, 10], lookX: -1 }); d.w.mesh.position.set(0.2, y, 0.9);
    d.g.set({ expr: "neutral", armL: [6, 10], armR: [6, 10], lookX: -1 }); d.g.mesh.position.set(1.9, y, 0.6);
    return { pos: L3([0.4, y + 1.5, 5.2], [0.3, y + 1.4, 4.2], sm(t / 5)), look: [0.2, y + 1.1, 0.2], fov: 42, cInf: 5, focus: 4.4 };
  },
};
// ---- L2: the police post: he learns where he is
const policePost: ShotDef<{ m: Card; p: Card }> = {
  build: () => {
    const root = new THREE.Group(); root.add(plaster(5, 2.8, 4, "#c9bfa6"));
    const mapTex = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), toon("#d9c08a")); mapTex.position.set(0.6, 1.6, -1.98); root.add(mapTex);
    root.add(box(1.5, 1.1, 0.03, toon("#3a2a1c"), 0.6, 1.6, -1.99));
    const tb = table(); tb.position.set(0, 0, -0.6); root.add(tb);
    root.add(new THREE.HemisphereLight("#e8e0cc", "#4a3a2a", 1.0)); const l = new THREE.PointLight("#fff0d0", 5, 8, 1.4); l.position.set(0, 2.5, 0.5); root.add(l);
    const m = new Card(MAURO, 1.78), p = new Card(POLICE, 1.8); m.mesh.position.set(-1.0, 0, 0.6); p.mesh.position.set(0.9, 0, -1.2); root.add(m.mesh, p.mesh);
    return { root, bg: "#1a1410", data: { m, p } };
  },
  pose: (t, d) => {
    d.p.set({ expr: "neutral", armL: [6, 10], armR: [120, 10], lookX: -0.8 }); d.m.set({ expr: t > 1.4 ? "worried" : "neutral", armL: [6, 10], armR: [6, 10], lookX: 0.8 });
    return { pos: L3([-0.2, 1.5, 3.4], [-0.1, 1.45, 2.9], sm(t / 2.5)), look: [0, 1.35, -0.6], fov: 46, cInf: 5, focus: 3.2 };
  },
};
// ---- M: the map, he walked into Algeria
const mapAlgeria = mapShot({ region: "sahara", highlight: ["Algeria"], labels: [["MOROCCO", -6.8, 32.2, 110], ["ALGERIA", -3.6, 28.2, 110], ["ATLANTIC OCEAN", -11.2, 29.4, 54]],
  pin: [-5.9, 29.6], pins: [[-6.0, 28.5]], route: [MDS, [-5.6, 30.2], [-6.3, 29.6], [-6.1, 29.0], [-6.0, 28.5]], routeFrom: 0.6, routeTo: 4.0, dive: 2.0, height: 11 });
// ---- N: two years later, he runs it again
const again: ShotDef<{ cards: Card[]; m: Card }> = {
  build: () => {
    const s = desertSet(DAWN); const m = new Card(MAURO, 1.78); s.root.add(m.mesh);
    const cards = RUNNERS.concat(RUNNERS, RUNNERS).map((L) => { const c = new Card(L, 1.75); s.root.add(c.mesh); return c; });
    const arch = new THREE.Group(); arch.add(box(0.2, 3.4, 0.2, toon("#e8572a"), -3, 1.7, 0)); arch.add(box(0.2, 3.4, 0.2, toon("#e8572a"), 3, 1.7, 0)); arch.add(box(6.4, 0.6, 0.2, toon("#e8c45a"), 0, 3.4, 0)); arch.position.set(0, duneH(0, -8), -8); s.root.add(arch);
    return { root: s.root, bg: DAWN.fog, fog: s.fog, data: { cards, m } };
  },
  pose: (t, d) => {
    d.cards.forEach((c, i) => { const x = -6 + (i % 6) * 2.2, z = -10 - Math.floor(i / 6) * 2.2 - t * 1.5; c.set(run(t + i * 0.1, "neutral")); onSand(c, x, z, 0.02); });
    const z = -6 - t * 1.5; d.m.set(run(t, t > 3 ? "relief" : "grim")); onSand(d.m, 0.4, z, 0.02);
    return { pos: L3(camOn(2, z + 6, 2.2), camOn(1.0, z + 3.0, 1.7), sm(t / 6.5)), look: [0.4, duneH(0.4, z) + 1.4, z], fov: 40, cInf: 6, focus: 3.5 };
  },
};

export const C7_SHOTS: S[] = [
  { a: 49.4, b: 53.8, def: titleDunes },
  { a: 53.8, b: 62.6, def: runnersLine },
  { a: 62.6, b: 65.4, def: mapRace },
  { a: 65.4, b: 71.9, def: mauroRun },
  { a: 71.9, b: 75.6, def: haboob },
  { a: 75.6, b: 80.0, def: inStorm },
  { a: 80.0, b: 84.0, def: stormRun },
  { a: 84.0, b: 88.5, def: stormClears },
  { a: 88.5, b: 95.2, def: alone },
  { a: 95.2, b: 103.5, def: dayCycle },
  { a: 103.5, b: 106.3, def: shrineExt },
  { a: 106.3, b: 109.3, def: shrineInt("bats") },
  { a: 109.3, b: 112.0, def: shrineInt("bottle") },
  { a: 112.0, b: 117.4, def: heliPass },
  { a: 117.4, b: 122.2, def: goats },
  { a: 122.2, b: 127.4, def: nomadTent },
  { a: 127.4, b: 129.9, def: policePost },
  { a: 129.9, b: 136.3, def: mapAlgeria },
  { a: 136.3, b: 143.0, def: again },
];
const c7Overlays = (T: number) => <>
  <SurvivalFile T={T} a={138.6} b={142.8} i={0} />
  <ChapterCard T={T} a={49.7} b={53.8} num="#7" title="LOST IN THE SAHARA" />
  <Caption T={T} a={57.2} b={62.4} text="250 KM · 6 DAYS" sub="ACROSS THE SAHARA" pos="tr" />
  <Caption T={T} a={62.7} b={65.3} text="APRIL 1994" pos="tl" />
  <Caption T={T} a={65.7} b={68.8} text="MAURO PROSPERI" sub="ITALIAN POLICE OFFICER" pos="bl" />
  <Caption T={T} a={69.0} b={71.8} text="MARATHON DES SABLES" sub="MOROCCO" pos="tr" />
  <Caption T={T} a={72.1} b={75.4} text="DAY 4" sub="THE LONGEST STAGE" pos="tl" />
  <Caption T={T} a={85.2} b={88.3} text="HOURS LATER" pos="tl" />
  <Caption T={T} a={92.8} b={95.1} text="COMPLETELY ALONE" pos="bl" big />
  <Caption T={T} a={98.6} b={100.9} text="WALK AT DAWN AND DUSK" pos="tl" />
  <Caption T={T} a={101.0} b={103.4} text="HIDE FROM THE NOON SUN" pos="tl" />
  <Caption T={T} a={103.8} b={106.2} text="AN EMPTY SHRINE" pos="tr" />
  <Caption T={T} a={112.3} b={117.2} text="A SEARCH HELICOPTER" pos="tr" />
  <TwistCard T={T} a={117.47} b={119.0} />
  <Caption T={T} a={119.2} b={122.1} text="DAY 9" pos="tl" />
  <Caption T={T} a={122.6} b={127.3} text="TUAREG NOMADS" sub="THEY TOOK HIM IN" pos="bl" />
  <Caption T={T} a={132.5} b={136.2} text="HE'S IN ALGERIA" pos="bl" big />
  <Caption T={T} a={136.5} b={138.8} text="2 YEARS TO RECOVER" pos="tl" />
  <Caption T={T} a={139.2} b={142.9} text="THEN HE RAN IT AGAIN" pos="bl" big />
</>;
export const Ch7: React.FC = () => <Chapter start={C7.start} end={C7.end} shots={C7_SHOTS} wipes={[62.6, 71.9, 88.5, 103.5, 129.9, 136.3]} overlays={c7Overlays} />;
