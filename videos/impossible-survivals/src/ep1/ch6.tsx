// Number 6: 133 Days on a Raft (Poon Lim, 1942-43). Times are in the first voice take's seconds (see timeline.ts).
import { SurvivalFile } from "../w/files";
import React from "react";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look, Pose } from "../w/gn";
import { Sea, Specks, box, bubbles, glow, noInk, shafts, toon, updateBubbles } from "../w/kit3d";
import { desertSky, sunDisc } from "../w/desert";
import { bird, cargoShip, fin, fish, fishBoat, nailHook, plane, raft, submarine } from "../w/sea";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, Counter, QuoteCard, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";

export const C6 = { start: 143.0, end: 231.2 };
export const POON: Look = { skin: "#d9a878", hair: "#141414", shirt: "#d8d2c0", shorts: "#4a4a3e", rim: "#ffd59a", light: 1, vest: "#d89a3a" };
const STEWARD: Look = { ...POON, shirt: "#efede6", shorts: "#2a2e36", vest: undefined };
const FISHER: Look[] = [
  { skin: "#9a6a48", hair: "#1a1a1a", shirt: "#e8e0c8", shorts: "#3a4a5a", rim: "#ffd59a", light: -1, hairStyle: "cap", cap: "#c9a24a" },
  { skin: "#7a4a33", hair: "#111", shirt: "#c0392b", shorts: "#2a2e36", rim: "#ffd59a", light: -1 },
  { skin: "#b8845a", hair: "#2a1a10", shirt: "#4e7d5b", shorts: "#3a3a3a", rim: "#ffd59a", light: -1, beard: true },
];
const SIT: Pose = { expr: "worried", armL: [20, 40], armR: [20, 40], bust: true };

type Mood = { top: string; low: string; sea: string; sun: [number, number, number]; sunCol: string; hemi: [string, string, number]; fog: string; near: number; far: number; amp: number };
const NOON: Mood = { top: "#4f8fc8", low: "#d6e6ec", sea: "#2a6f8a", sun: [60, 140, -120], sunCol: "#fff6e0", hemi: ["#d0e6f0", "#24404a", 1.2], fog: "#cfe0e6", near: 80, far: 420, amp: 0.6 };
const DUSKS: Mood = { top: "#2b3568", low: "#f0a070", sea: "#2a4a66", sun: [-200, 14, -260], sunCol: "#ffb070", hemi: ["#9a8ab0", "#1e2a3a", 0.95], fog: "#d89a80", near: 60, far: 380, amp: 0.7 };
const DAWNS: Mood = { top: "#4a6a9a", low: "#f2c09a", sea: "#2f5f7a", sun: [200, 18, -240], sunCol: "#ffcf9a", hemi: ["#b8c8e0", "#20323e", 1.0], fog: "#e6c4aa", near: 60, far: 400, amp: 0.55 };
const GREY: Mood = { top: "#4a5660", low: "#8a969c", sea: "#2a4650", sun: [40, 80, -100], sunCol: "#c8d0d4", hemi: ["#a8b4ba", "#1a2428", 1.0], fog: "#7e8a90", near: 30, far: 200, amp: 1.2 };
const AMAZON: Mood = { ...NOON, sea: "#4a6e70", low: "#e6e0c8", fog: "#d8d6c0" };
function seaSet(m: Mood) {
  const root = new THREE.Group(); const sea = new Sea(500, 170, m.sea, m.amp); root.add(sea.mesh);
  const sky = desertSky(m.top, m.low); root.add(sky);
  root.add(new THREE.HemisphereLight(...m.hemi)); const key = new THREE.DirectionalLight(m.sunCol, 2.2); key.position.set(...m.sun); root.add(key);
  const disc = sunDisc(m.sunCol, 2.4, 12); disc.position.copy(new THREE.Vector3(...m.sun).normalize().multiplyScalar(380)); disc.lookAt(0, 0, 0); root.add(disc);
  return { root, sea, key, fog: new THREE.Fog(m.fog, m.near, m.far) };
}
/** float an object on the sea: height and a little roll from the swell */
const ride = (o: THREE.Object3D, sea: Sea, x: number, z: number, t: number, lift = 0) => {
  o.position.set(x, sea.height(x, z, t) + lift, z);
  o.rotation.z = 0.12 * (sea.height(x + 1, z, t) - sea.height(x - 1, z, t)); o.rotation.x = -0.12 * (sea.height(x, z + 1, t) - sea.height(x, z - 1, t));
};
const raftWithMan = (m: Mood) => { const s = seaSet(m); const r = raft(); s.root.add(r); const p = new Card(POON, 1.7); r.add(p.mesh); p.mesh.position.set(0.15, 0.1, 0.2); return { s, r, p }; };

// ---- A: title, a tiny raft at dawn
const title6: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card }> = {
  build: () => { const { s, r, p } = raftWithMan(DAWNS); return { root: s.root, bg: DAWNS.fog, fog: s.fog, data: { s, r, p } }; },
  pose: (t, d) => { d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); d.p.set(SIT); return { pos: [-9 + t * 0.6, 2.2, 10], look: [0, -1.2, 0], fov: 36 }; },
};
// ---- B: on the raft, the middle of the ocean, nobody coming
const onRaft: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card }> = {
  build: () => { const { s, r, p } = raftWithMan(NOON); return { root: s.root, bg: NOON.fog, fog: s.fog, data: { s, r, p } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); d.p.set({ ...SIT, lookX: Math.sin(t * 0.5), expr: t > 6.4 ? "shut" : "worried" });
    const a = t * 0.12; const far = sm((t - 6.4) / 2.2);
    return { pos: [Math.sin(a) * lerp(6, 60, far), lerp(3.2, 40, far), Math.cos(a) * lerp(6, 60, far)], look: [0, 0.8, 0], fov: 40 };
  },
};
// ---- C: the map, November 1942
const mapSink = mapShot({ region: "atlantic", highlight: ["Brazil"], labels: [["ATLANTIC OCEAN", -31, 4.5, 90], ["BRAZIL", -44, -5.5, 100]], pin: [-38.7, 0.5], height: 10 });
// ---- D: the Benlomond, Poon Lim the steward on deck
const shipDeck: ShotDef<{ s: ReturnType<typeof seaSet>; ship: THREE.Group; p: Card }> = {
  build: () => { const s = seaSet(GREY); const ship = cargoShip(); s.root.add(ship); const p = new Card(STEWARD, 1.72); ship.add(p.mesh); p.mesh.position.set(8, 5.05, 4.2); return { root: s.root, bg: GREY.fog, fog: s.fog, data: { s, ship, p } }; },
  pose: (t, d) => {
    d.s.sea.update(t); d.ship.position.set(t * 2, 0.2 * Math.sin(t * 0.7), 0); d.ship.rotation.z = 0.02 * Math.sin(t * 0.6);
    d.p.set({ expr: "neutral", armL: [40, 100], armR: [8, 10], lookX: 0.6 });
    const k = sm(t / 6); const sx = d.ship.position.x;
    return { pos: L3([sx + 40, 8, 40], [sx + 10.5, 6.7, 8.2], k), look: L3([sx, 6, 0], [sx + 8, 6.1, 4.2], k), fov: 38, cInf: k * 6, focus: 4.6 };
  },
};
// ---- E1: underwater, the torpedo; E2: the ship goes down
const torpedo: ShotDef<{ sub: THREE.Group; tp: THREE.Group; trail: THREE.Object3D; sp: Specks }> = {
  build: () => {
    const root = new THREE.Group(); root.add(new THREE.HemisphereLight("#6fb6c6", "#020607", 1.1)); root.add(shafts(10, 40, 4, 40, "#a6e0e2", 0.2));
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: "#7fc6d0", side: THREE.DoubleSide, transparent: true, opacity: 0.5 })); surf.rotation.x = Math.PI / 2; surf.position.y = 4; root.add(noInk(surf));
    const ship = cargoShip(); ship.position.set(30, 4.5, -30); ship.rotation.y = 0.5; root.add(ship);
    const sub = submarine(); sub.position.set(-10, -6, 6); sub.rotation.y = 0.3; root.add(sub);
    const tp = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 3.0, 6, 14), toon("#a8b0aa")); body.rotation.z = Math.PI / 2; tp.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 8), toon("#c0392b")); nose.position.x = 1.75; tp.add(nose);
    for (let i = 0; i < 4; i++) { const f = box(0.5, 0.04, 0.7, toon("#6a706c"), -1.7, 0, 0); f.rotation.x = (i * Math.PI) / 2; tp.add(f); }
    const prop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12), toon("#c9a24a")); prop.rotation.y = Math.PI / 2; prop.position.x = -1.95; tp.add(prop); root.add(tp);
    const trail = bubbles(80, [16, 0.6, 0.6], [0, 0, 0]); root.add(noInk(trail));
    const sp = new Specks(900, [60, 20, 40], [0, -4, 0], "#bfeee6", 2.2, 0.5); root.add(sp.pts);
    return { root, bg: "#06303a", fog: new THREE.FogExp2("#0a3a44", 0.03), data: { sub, tp, trail, sp } };
  },
  pose: (t, d) => {
    const k = Math.min(1, t / 2.3); const a = new THREE.Vector3(-4, -5, 8), b = new THREE.Vector3(26, 1.5, -24); const p = a.clone().lerp(b, k);
    d.tp.position.copy(p); d.tp.lookAt(b); d.tp.rotateY(-Math.PI / 2); d.trail.position.copy(p.clone().lerp(a, 0.35)); d.trail.lookAt(b); d.trail.rotateY(Math.PI / 2); updateBubbles(d.trail, t, 1.2);
    d.sp.update(t, 0.05, 0.3, 20);
    return { pos: [p.x - 1.5, p.y + 0.9, p.z + 5.2], look: [p.x + 1.4, p.y, p.z - 1.2], fov: 44 };
  },
};
const sinking: ShotDef<{ s: ReturnType<typeof seaSet>; ship: THREE.Group; fire: THREE.PointLight; boom: THREE.Mesh; smoke: THREE.Group }> = {
  build: () => {
    const s = seaSet(GREY); const ship = cargoShip(); s.root.add(ship);
    const fire = new THREE.PointLight("#ff8a3a", 0, 60, 1.2); fire.position.set(10, 6, 6); s.root.add(fire);
    const boom = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 12), glow("#fff0b0", 3)); boom.position.set(10, 1.5, 5.5); s.root.add(noInk(boom));
    const smoke = new THREE.Group(); for (let i = 0; i < 26; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(1.2 + (i % 4) * 0.5, 10, 8), toon(i % 3 ? "#2a2a2c" : "#3e3c3a")); q.userData.o = [8 + ((i * 37) % 7) - 3, (i * 53) % 9, 3 + ((i * 17) % 5) - 2, (i % 7) / 7]; smoke.add(q); } ship.add(smoke);
    for (const x of [6, 9, 12]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3, 8), glow("#ff9040", 2.4)); f.position.set(x, 6.5, 3 + (x % 2)); f.name = "flame"; ship.add(noInk(f)); }
    return { root: s.root, bg: GREY.fog, fog: s.fog, data: { s, ship, fire, boom, smoke } };
  },
  pose: (t, d) => {
    d.s.sea.update(t); const hit = sm(t / 0.12); const fade = Math.max(0, 1 - t / 0.45);
    d.boom.scale.setScalar(0.2 + hit * 1.4); (d.boom.material as THREE.MeshBasicMaterial).color.set(new THREE.Color("#ffb060").multiplyScalar(3 * fade + 0.01)); d.boom.visible = fade > 0.02;
    d.fire.intensity = 40 * fade + 6; const sinkK = sm((t - 0.4) / 2.0);
    d.ship.rotation.z = -0.25 * sinkK; d.ship.rotation.x = 0.12 * sinkK; d.ship.position.y = -3 * sinkK;
    d.smoke.children.forEach((q) => { const [x, y0, z, ph] = q.userData.o as number[]; const u = Math.max(0, t - ph * 0.6); q.position.set(x + u * 0.8, 6 + y0 * 0.4 + u * 3.2, z); q.scale.setScalar(Math.min(1, u * 1.6) * (1 + u * 0.4)); q.visible = u > 0; });
    d.ship.children.forEach((c) => { if (c.name === "flame") c.scale.set(1, 0.7 + 0.35 * Math.sin(t * 13 + c.position.x) * sm(t / 0.5), 1); });
    return { pos: [-30, 5, 60], look: [2, 4, 0], fov: 40, roll: 3 * Math.sin(t * 12) * fade };
  },
};
// ---- F: in the water, then the empty raft with tins and water
const findRaft: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card }> = {
  build: () => { const s = seaSet(GREY); const r = raft(); s.root.add(r); const p = new Card(POON, 1.7); s.root.add(p.mesh); return { root: s.root, bg: GREY.fog, fog: s.fog, data: { s, r, p } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05);
    const onIt = t > 4.0;
    if (!onIt) { const x = lerp(-5, -1.6, sm(t / 4)); d.p.set({ expr: "worried", armL: [100 + 40 * Math.sin(t * 4), 30], armR: [100 - 40 * Math.sin(t * 4), 30], lookX: 1, bust: true }); d.p.mesh.position.set(x, d.s.sea.height(x, 0.4, t) - 1.05, 0.4); }
    else { d.p.set({ ...SIT, expr: "relief", lookX: -0.4, lookY: 0.6 }); d.p.mesh.position.set(d.r.position.x + 0.15, d.r.position.y + 0.1, 0.2); }
    return { pos: L3([-3, 1.6, 6], [1.6, 2.4, 3.4], sm((t - 3.8) / 2.5)), look: L3([-2, 0.6, 0], [-0.5, 0.5, -0.6], sm((t - 3.8) / 2.5)), fov: 42, cInf: 6, focus: 5 };
  },
};
// ---- G: rationing: tins run out, then the water
const ration: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card }> = {
  build: () => { const { s, r, p } = raftWithMan(NOON); return { root: s.root, bg: NOON.fog, fog: s.fog, data: { s, r, p } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05);
    const tins = d.r.getObjectByName("tins")!; const left = Math.round(lerp(6, 0, sm((t - 2.6) / 3.0)));
    tins.children.forEach((c, i) => { c.visible = c.name === "jug" ? t < 6.3 : i < left; });
    d.p.set({ ...SIT, expr: t > 6.1 ? "worried" : "grim", lookY: 1, lookX: -0.8 });
    return { pos: L3([1.6, 1.7, 2.0], [0.9, 1.4, 1.2], sm(t / 7)), look: [-0.6, 0.5, -0.7], fov: 42, cInf: 8, focus: 1.8 };
  },
};
// ---- H: the nail bent into a fishhook (close-up)
const hook: ShotDef<{ holder: THREE.Group; mat: THREE.Material }> = {
  build: () => {
    const root = new THREE.Group(); root.add(new THREE.HemisphereLight("#fff4e0", "#4a3a28", 1.2)); const k = new THREE.DirectionalLight("#fff0d0", 2); k.position.set(2, 4, 3); root.add(k);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 0.6), toon("#8a6a44")); plank.position.y = -0.62; root.add(plank);
    const holder = new THREE.Group(); root.add(holder);
    const sky = desertSky(NOON.top, NOON.low); root.add(sky);
    return { root, bg: NOON.fog, data: { holder, mat: toon("#9aa0a2") } };
  },
  pose: (t, d) => {
    const pull = sm((t - 0.2) / 1.6), bend = sm((t - 2.4) / 2.4);
    d.holder.clear(); const n = nailHook(bend, d.mat); n.position.y = lerp(-0.6, 0.0, pull); n.rotation.z = 0.15 * bend; d.holder.add(n);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), d.mat); head.position.set(0, 0.5 + n.position.y, 0); d.holder.add(head);
    return { pos: [0.35, 0.15, 1.3], look: [0, -0.05, 0], fov: 38, cInf: 10, focus: 1.35 };
  },
};
// ---- I: catching rain in the canvas of his life jacket
const rain: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card; drops: THREE.Group }> = {
  build: () => { const { s, r, p } = raftWithMan(GREY); const drops = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: "#e8f2f6", transparent: true, opacity: 0.55 });
    for (let i = 0; i < 700; i++) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.45, 3), dm); q.userData.o = [((i * 0.6180339) % 1) * 9 - 4.5, ((i * 0.41421) % 1) * 7, ((i * 0.7320508) % 1) * 9 - 5.5]; drops.add(q); } s.root.add(noInk(drops)); return { root: s.root, bg: GREY.fog, fog: s.fog, data: { s, r, p, drops } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); d.drops.children.forEach((q) => { const [x, y0, z] = q.userData.o as number[]; q.position.set(x - 0.08 * ((y0 - t * 9) % 7), 6.5 - ((t * 9 + 7 - y0) % 7), z); q.rotation.z = 0.08; });
    d.p.set({ expr: t > 1.6 ? "relief" : "shut", armL: [150, 30], armR: [150, 30], lookY: -1, bust: true });
    return { pos: [1.8, 1.4, 2.6], look: [0.1, 1.2, 0.1], fov: 42, cInf: 6, focus: 3 };
  },
};
// ---- J: fish, seabirds, a small shark
const living: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card; fishes: THREE.Group[]; birds: THREE.Group[]; fn: THREE.Mesh }> = {
  build: () => {
    const { s, r, p } = raftWithMan(NOON);
    const fishes = [0, 1, 2].map((i) => { const f = fish(i ? "#8aa4b0" : "#c8b060"); s.root.add(f); return f; });
    const birds = [0, 1, 2, 3].map(() => { const b = bird(); s.root.add(noInk(b)); return b; });
    const fn = fin(); s.root.add(fn);
    return { root: s.root, bg: NOON.fog, fog: s.fog, data: { s, r, p, fishes, birds, fn } };
  },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05);
    d.fishes.forEach((f, i) => { const u = ((t + i * 0.7) % 1.6) / 1.6; const x = -3 + i * 2.2 + u * 1.6; f.position.set(x, -0.2 + Math.sin(u * Math.PI) * 1.2, 2.2 - i * 0.5); f.rotation.z = Math.cos(u * Math.PI) * 0.9; });
    d.birds.forEach((b, i) => { const a = t * 0.5 + i * 1.6; b.position.set(Math.cos(a) * (3 + i * 0.8), 2.6 + i * 0.45 + 0.3 * Math.sin(t * 3 + i), Math.sin(a) * (3 + i * 0.8) - 2); b.scale.setScalar(1.0); b.rotation.y = -a; b.children.forEach((w) => { if (w.name[0] === "w") w.rotation.x = Math.PI / 2 + 0.5 * Math.sin(t * 10 + i); }); });
    const fa = t * 0.7 + 1.2; d.fn.position.set(Math.cos(fa) * 5, d.s.sea.height(Math.cos(fa) * 5, Math.sin(fa) * 5, t) + 0.2, Math.sin(fa) * 5); d.fn.rotation.y = -fa;
    d.p.set({ expr: "grim", armL: [70, 30], armR: [8, 10], lookX: 0.8, bust: true });
    return { pos: [3.5, 2.4, 7], look: [0, 1.2, 0], fov: 44 };
  },
};
// ---- K: a ship passes in the distance and never sees him
const passBy: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card; ship: THREE.Group; pl: THREE.Group }> = {
  build: () => { const { s, r, p } = raftWithMan(DUSKS); const ship = cargoShip(); ship.scale.setScalar(0.8); s.root.add(ship); const pl = plane(); s.root.add(pl); return { root: s.root, bg: DUSKS.fog, fog: s.fog, data: { s, r, p, ship, pl } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); d.ship.position.set(lerp(-90, 60, t / 6.6), 0, -140);
    d.pl.position.set(lerp(160, -160, t / 6.6), 55, -90); d.pl.rotation.y = Math.PI;
    const wave = Math.floor(t * 4) % 2; d.p.set({ expr: t > 4.8 ? "shut" : "scream", armL: [8, 10], armR: [160 - wave * 25, 10], lookX: -0.6, lookY: -0.2 });
    d.p.mesh.position.set(0.15, 0.32, 0.2);
    return { pos: [1.2, 2.2, 5.5], look: [-2, 2, -20], fov: 44, cInf: 4, focus: 50 };
  },
};
// ---- L: April 5, 1943: three Brazilian fishermen near the mouth of the Amazon
const rescue6: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card; boat: THREE.Group; f: Card[] }> = {
  build: () => {
    const { s, r, p } = raftWithMan(AMAZON); const boat = fishBoat(); s.root.add(boat);
    const coast = new THREE.Mesh(new THREE.BoxGeometry(600, 3, 20), toon("#3a6a3a")); coast.position.set(0, 0.5, -180); s.root.add(coast);
    for (let i = 0; i < 30; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), toon("#2f5a30")); tr.position.set(-240 + i * 16, 3, -176 - (i % 3) * 3); s.root.add(tr); }
    const f = FISHER.map((L) => { const c = new Card(L, 1.72); c.mesh.scale.setScalar(1.0); boat.add(c.mesh); return c; }); f.forEach((c, i) => c.mesh.position.set(-1.6 + i * 1.3, 0.66, 0.2));
    return { root: s.root, bg: AMAZON.fog, fog: s.fog, data: { s, r, p, boat, f } };
  },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); const bx = lerp(-22, -5.5, sm((t - 1.5) / 6)); ride(d.boat, d.s.sea, bx, -2, t, 0.3); d.boat.rotation.y = 0.2;
    d.f.forEach((c, i) => c.set({ expr: i === 1 ? "worried" : "neutral", armL: [i === 0 ? 150 : 10, 10], armR: [10, 10], lookX: 1 }));
    d.p.set({ ...SIT, expr: t > 5 ? "relief" : "shut", lookX: -1 });
    return { pos: L3([4, 2.2, 8.5], [1.6, 1.8, 5.2], sm((t - 3) / 5)), look: [-3.2, 1.3, -1.2], fov: 42 };
  },
};
// ---- M + N: 133 days, the record, his words; the raft at sunset
const sunset6: ShotDef<{ s: ReturnType<typeof seaSet>; r: THREE.Group; p: Card }> = {
  build: () => { const { s, r, p } = raftWithMan(DUSKS); return { root: s.root, bg: DUSKS.fog, fog: s.fog, data: { s, r, p } }; },
  pose: (t, d) => {
    d.s.sea.update(t); ride(d.r, d.s.sea, 0, 0, t, 0.05); d.p.set({ ...SIT, expr: "shut", lookY: -0.4 });
    const k = sm(t / 13.8); return { pos: [lerp(3, 18, k), lerp(1.6, 7, k), lerp(5, 30, k)], look: [0, 0.8, 0], fov: 40 };
  },
};

export const C6_SHOTS: S[] = [
  { a: 143.0, b: 147.0, def: title6 },
  { a: 147.0, b: 155.6, def: onRaft },
  { a: 155.6, b: 160.2, def: mapSink },
  { a: 160.2, b: 166.3, def: shipDeck },
  { a: 166.3, b: 168.7, def: torpedo },
  { a: 168.7, b: 171.0, def: sinking },
  { a: 171.0, b: 178.6, def: findRaft },
  { a: 178.6, b: 186.5, def: ration },
  { a: 186.5, b: 193.1, def: hook },
  { a: 193.1, b: 196.7, def: rain },
  { a: 196.7, b: 201.4, def: living },
  { a: 201.4, b: 208.0, def: passBy },
  { a: 208.0, b: 217.4, def: rescue6 },
  { a: 217.4, b: 231.2, def: sunset6 },
];
const c6Overlays = (T: number) => <>
  <SurvivalFile T={T} a={221.7} b={225.6} i={1} />
  <ChapterCard T={T} a={143.3} b={147.0} num="#6" title="133 DAYS ON A RAFT" />
  <Caption T={T} a={147.4} b={150.6} text="A WOODEN RAFT" sub="ABOUT 2.5 METRES LONG" pos="tr" />
  <Caption T={T} a={150.9} b={153.3} text="THE MIDDLE OF THE ATLANTIC" pos="tl" />
  <Caption T={T} a={155.9} b={160.1} text="NOVEMBER 1942" sub="WORLD WAR TWO" pos="tl" />
  <Caption T={T} a={160.5} b={163.3} text="POON LIM" sub="A YOUNG STEWARD FROM CHINA" pos="bl" />
  <Caption T={T} a={163.5} b={166.1} text="THE BENLOMOND" sub="BRITISH CARGO SHIP" pos="tr" />
  <Caption T={T} a={173.4} b={178.4} text="AN EMPTY LIFE RAFT" sub="TINS OF BISCUITS · SOME WATER" pos="tr" />
  <Counter T={T} a={181.4} b={183.6} until={186.4} from={1} to={60} unit="" prefix="DAY " pos="tl" sub="THE FOOD RUNS OUT" />
  <Caption T={T} a={189.3} b={193.0} text="A NAIL BENT INTO A HOOK" pos="bl" />
  <Caption T={T} a={193.3} b={196.6} text="RAIN IN HIS LIFE JACKET" pos="tl" />
  <Caption T={T} a={197.0} b={201.3} text="FISH · SEABIRDS · A SMALL SHARK" pos="tl" />
  <TwistCard T={T} a={208.08} b={209.6} />
  <Caption T={T} a={209.8} b={212.6} text="APRIL 5, 1943" pos="tl" />
  <Caption T={T} a={213.0} b={217.2} text="NEAR THE MOUTH OF THE AMAZON" sub="BRAZIL" pos="tr" />
  <Counter T={T} a={217.8} b={220.2} until={221.6} from={1} to={133} unit=" DAYS" pos="tl" sub="ALONE AT SEA" />
  <Caption T={T} a={221.9} b={225.3} text="STILL THE WORLD RECORD" sub="SURVIVING ALONE ON A RAFT" pos="tl" />
  <QuoteCard T={T} a={225.9} b={231.0} text="I hope no one will ever have to break that record." who="POON LIM" />
</>;
export const Ch6: React.FC = () => <Chapter start={C6.start} end={C6.end} shots={C6_SHOTS} wipes={[155.6, 171.0, 186.5, 201.4]} overlays={c6Overlays} />;
