// Number 4: The Girl Who Fell From the Sky (Juliane Koepcke, 24 December 1971). Times are in the first voice take's seconds.
import { SurvivalFile } from "../w/files";
import React from "react";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look, Pose } from "../w/gn";
import { box, glow, noInk, shafts, toon } from "../w/kit3d";
import { desertSky } from "../w/desert";
import { airliner, boat, bolt, floorH, forestFloor, fuelCan, hut, jungle, seatRow, shelter, stormClouds, stream, streamX, tree, updateStream } from "../w/jungle";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, Counter, QuoteCard, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";
import { mdRule, mdSeats } from "../w/md";

export const C4 = { start: 314.6, end: 431.0 };
export const JUL: Look = { skin: "#f0cfb0", hair: "#6a4a2a", shirt: "#e6e8ea", shorts: "#c8ced6", rim: "#ffe2b8", light: 1, hairStyle: "long", glasses: true, dress: true };
const JUL_LOST: Look = { ...JUL, glasses: false, shirt: "#c8c2b2", shorts: "#a8a292" };
const MUM: Look = { skin: "#ecc6a6", hair: "#4a3a2a", shirt: "#7a5a8a", shorts: "#4a3a5a", rim: "#ffe2b8", light: -1, glasses: true };
const DAD: Look = { skin: "#e8b898", hair: "#8a7a6a", shirt: "#a8946a", shorts: "#5a5040", rim: "#ffe2b8", light: -1, glasses: true, beard: true };
const KID: Look = { ...JUL, glasses: false, shirt: "#e8c45a", shorts: "#c0392b", dress: true };
const MEN: Look[] = [
  { skin: "#9a6a48", hair: "#111", shirt: "#c0392b", shorts: "#3a3a3a", rim: "#ffe2b8", light: 1, hairStyle: "cap", cap: "#e8e2d2" },
  { skin: "#8a5a3c", hair: "#1a1a1a", shirt: "#4e7d5b", shorts: "#2a3346", rim: "#ffe2b8", light: -1 },
  { skin: "#a8744e", hair: "#111", shirt: "#e8c45a", shorts: "#3a3a3a", rim: "#ffe2b8", light: 1, beard: true },
];
const OLD_JUL: Look = { skin: "#ecc6a6", hair: "#b8aa98", shirt: "#5a7a4a", shorts: "#4a4a3a", rim: "#ffe2b8", light: 1, glasses: true };
const SIT: Pose = { expr: "neutral", armL: [20, 50], armR: [20, 50], bust: true };

function sky(top: string, low: string, hemi: [string, string, number], sun: [number, number, number], sunCol: string, k = 2) {
  const root = new THREE.Group(); root.add(desertSky(top, low)); root.add(new THREE.HemisphereLight(...hemi));
  const key = new THREE.DirectionalLight(sunCol, k); key.position.set(...sun); root.add(key); return { root, key };
}
/** the forest: floor, trees, ferns, light shafts; green fog */
function forest(o: { stream?: boolean; n?: number; clear?: number; sx?: number; clearAt?: [number, number][] } = {}) {
  const s = sky("#4a7a5a", "#a8c8a0", ["#c8e0b0", "#2a3a1a", 1.0], [20, 60, 10], "#fff0c8", 1.6);
  s.root.add(forestFloor(200, o.stream ? (o.sx ?? 1) : 0)); const jg = jungle(o.n ?? 45, o.clear ?? 3, { stream: o.stream, sx: o.sx });
  if (o.clearAt) jg.children.slice().forEach((c) => { if (o.clearAt!.some(([x, z]) => Math.hypot(c.position.x - x, c.position.z - z) < 2.4)) jg.remove(c); });
  s.root.add(jg);
  s.root.add(shafts(6, 14, 18, 22, "#f2f0c0", 0.16));
  let water: THREE.Group | null = null; if (o.stream) { water = stream(); water.scale.x = o.sx ?? 1; s.root.add(water); }
  return { ...s, water, fog: new THREE.FogExp2("#7a9a6a", 0.045) };
}
const onFloor = (c: THREE.Object3D, x: number, z: number, lift = 0) => c.position.set(x, floorH(x, z) + lift, z);
const WADE_A: Pose = { expr: "grim", armL: [30, 20], armR: [10, 10], legL: [14, 20], legR: [-4, 4], lean: 4 };
const WADE_B: Pose = { expr: "grim", armL: [10, 10], armR: [30, 20], legL: [-4, 4], legR: [14, 20], lean: 4 };
const wade = (t: number, e: Pose["expr"] = "grim") => ({ ...(Math.floor(t * 1.6) % 2 ? WADE_A : WADE_B), expr: e });

// ---- A: title: the airliner above the clouds at golden hour
const cloudsDeck = (color: string) => { const g = new THREE.Group(); const m = [toon(color), toon("#f2e2d2")]; for (let i = 0; i < 70; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(6 + (i % 5) * 3, 1), m[i % 2]); c.position.set(((i * 0.618) % 1) * 300 - 150, -14 - (i % 3) * 2, ((i * 0.414) % 1) * 300 - 200); c.scale.y = 0.45; g.add(c); } return g; };
const title4: ShotDef<{ p: THREE.Group }> = {
  build: () => { const s = sky("#3a5a9a", "#f0c0a0", ["#f0d8c8", "#6a5a6a", 1.1], [-60, 30, -80], "#ffd0a0", 2.2); s.root.add(cloudsDeck("#e8d0c0")); const p = airliner(); s.root.add(p); return { root: s.root, bg: "#e8c8b0", fog: new THREE.Fog("#e8c8b0", 80, 320), data: { p } }; },
  pose: (t, d) => { d.p.position.set(t * 6, 0.3 * Math.sin(t), 0); d.p.traverse((o) => { if (o.name === "prop") o.rotation.x = t * 40; }); return { pos: [t * 6 + 30, 6, 34], look: [t * 6 + 2, 0, 0], fov: 38 }; },
};
// ---- B: in the cabin: Christmas Eve, Juliane at the window with her mother
const cabin = (storm: boolean): ShotDef<{ j: Card; m: Card; win: THREE.Mesh; rows: THREE.Group }> => ({
  build: () => {
    const root = new THREE.Group(); const wall = toon("#e8e2d6", { side: THREE.BackSide });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 14, 24, 1, true), wall); tube.rotation.x = Math.PI / 2; tube.position.y = 1.0; root.add(tube);
    root.add(box(3.2, 0.05, 14, toon("#5a4a6a"), 0, 0.02, 0));
    const rows = new THREE.Group(); for (let i = 0; i < 6; i++) for (const x of [-0.9, 0.9]) { const r = seatRow(); r.scale.setScalar(0.55); r.position.set(x, 0, -i * 1.1); rows.add(r); } root.add(rows);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), glow(storm ? "#6a7280" : "#f0c8a0", 1.6)); win.position.set(-1.58, 1.15, 0.3); win.rotation.y = Math.PI / 2; root.add(noInk(win));
    root.add(new THREE.HemisphereLight("#fff2e0", "#5a4a4a", 1.2)); const l = new THREE.PointLight("#fff0d8", 4, 6, 1.3); l.position.set(0, 2.2, 1); root.add(l);
    const j = new Card(JUL, 1.62), m = new Card(MUM, 1.68); j.mesh.position.set(-1.05, -0.2, 0.55); m.mesh.position.set(-0.55, -0.22, 0.55); root.add(j.mesh, m.mesh);
    const gift = box(0.22, 0.18, 0.2, toon("#c0392b"), -0.8, 0.62, 0.75); gift.add(box(0.03, 0.19, 0.205, toon("#e8c45a"))); root.add(gift);
    return { root, bg: "#2a2420", data: { j, m, win, rows } };
  },
  pose: (t, d) => {
    const shake = storm ? 0.03 * Math.sin(t * 23) + 0.02 * Math.sin(t * 37) : 0; const flash = storm && (t % 1.7) < 0.09;
    (d.win.material as THREE.MeshBasicMaterial).color.set(new THREE.Color(flash ? "#ffffff" : storm ? "#6a7280" : "#f0c8a0").multiplyScalar(flash ? 4 : 1.6));
    d.j.set({ ...SIT, expr: storm ? "worried" : "relief", lookX: storm ? -1 : 0.6, armL: storm ? [60, 90] : [20, 50] }); d.m.set({ ...SIT, expr: storm ? "worried" : "relief", lookX: -0.6, armR: storm ? [70, 80] : [20, 50] });
    return { pos: L3([0.55, 1.15 + shake, 2.6], [0.25, 1.1 + shake, 2.0], sm(t / 6)), look: [-0.8, 1.0 + shake, 0.4], fov: 44, roll: shake * 40, cInf: 5, focus: 1.9 };
  },
});
// ---- C: the map; the route from Lima toward Pucallpa
const mapPeru = mapShot({ region: "peru", highlight: ["Peru"], labels: [["PERU", -74.5, -10.6, 110], ["LIMA", -77.4, -12.6, 54], ["PUCALLPA", -74.0, -7.9, 50], ["AMAZON RAINFOREST", -71.5, -5.0, 54], ["BRAZIL", -68.5, -9.5, 70]], pin: [-75.9, -10.4], pins: [[-77.04, -12.05], [-74.55, -8.38]], route: [[-77.04, -12.05], [-76.3, -11.0], [-75.5, -9.9], [-74.95, -9.35]], routeFrom: 1.2, routeTo: 4.2, height: 26 });
// ---- D: into the thunderstorm (exterior), lightning; E: the strike, the plane breaks apart
const storm4 = (breakup: boolean): ShotDef<{ p: THREE.Group; b: THREE.Mesh; fl: THREE.PointLight }> => ({
  build: () => {
    const s = sky("#1a2030", "#3a4450", ["#6a7a8a", "#10141a", 0.8], [20, 40, 30], "#9aa8b8", 1.2); const cl = stormClouds(70, 200); cl.children.forEach((c) => { const v = c.position.clone().setY(0); if (v.length() < 45) c.position.add(v.normalize().multiplyScalar(45 - v.length() + 8)); }); s.root.add(cl);
    const p = airliner(); s.root.add(p); const b = bolt(new THREE.Vector3(6, 40, -4), new THREE.Vector3(2, 0.5, 1.5), breakup ? 7 : 3); s.root.add(b);
    const fl = new THREE.PointLight("#dfe8ff", 0, 200, 1); fl.position.set(10, 30, 10); s.root.add(fl);
    return { root: s.root, bg: "#2a303a", fog: new THREE.Fog("#2a303a", 20, 140), data: { p, b, fl } };
  },
  pose: (t, d) => {
    d.p.traverse((o) => { if (o.name === "prop") o.rotation.x = t * 40; });
    const shake = 0.25 * Math.sin(t * 17) + 0.15 * Math.sin(t * 29); d.p.position.set(0, shake, 0); d.p.rotation.x = 0.05 * Math.sin(t * 7);
    const hitT = breakup ? 0.3 : 2.6; const on = t > hitT && t < hitT + 0.18; d.b.visible = on || (!breakup && t > 1.1 && t < 1.2); d.fl.intensity = d.b.visible ? 600 : 0;
    if (breakup) {
      const k = sm((t - 0.5) / 3.5); const wl = d.p.getObjectByName("wingL")!, wr = d.p.getObjectByName("wingR")!, tl = d.p.getObjectByName("tail")!, fr = d.p.getObjectByName("front")!;
      wl.position.set(1 - k * 6, -0.6 + k * 4, -k * 12); wl.rotation.set(k * 2.4, 0, k * 1.2); wr.position.set(1 + k * 3, -0.6 - k * 10, k * 8); wr.rotation.set(-k * 1.8, 0, -k * 0.6);
      tl.position.set(-k * 8, -k * 6, k * 2); tl.rotation.set(0, k * 0.6, k * 1.4); fr.position.set(k * 4, -k * 3, 0); fr.rotation.z = -k * 0.8;
    }
    return { pos: breakup ? [22, 4, 30] : L3([40, 8, 44], [22, 5, 26], sm(t / 4.3)), look: [0, 0, 0], fov: 40, roll: breakup ? 4 * Math.sin(t * 20) * Math.max(0, 1 - t) : 0 };
  },
});
// ---- F: falling, still buckled into the row of seats, spinning; the canopy rushes up
const falling: ShotDef<{ row: THREE.Group; j: Card; clouds: THREE.Group; canopy: THREE.Group }> = {
  build: () => {
    const s = sky("#3a4a5a", "#7a8a8a", ["#b8c8c8", "#2a3a2a", 1.0], [20, 50, 20], "#d8e0e8", 1.4);
    const row = seatRow(); const j = new Card(JUL, 1.62); j.mesh.position.set(0, 0.05, 0.05); j.mesh.scale.setScalar(0.95); row.add(j.mesh); s.root.add(row);
    const belt = box(0.5, 0.05, 0.04, toon("#2a2a2a"), 0, 0.62, 0.22); row.add(belt);
    const clouds = stormClouds(40, 70, "#6a7484"); clouds.children.forEach((c) => { const v = c.position.clone().setY(0); if (v.length() < 14) c.position.add(v.normalize().multiplyScalar(14 - v.length() + 4)); c.scale.multiplyScalar(0.5); }); s.root.add(clouds);
    const canopy = new THREE.Group(); for (let i = 0; i < 70; i++) { const tr = tree(14, i); tr.position.set(((i * 0.618) % 1) * 80 - 40, -14, ((i * 0.414) % 1) * 80 - 40); canopy.add(tr); } s.root.add(canopy);
    return { root: s.root, bg: "#6a7a7a", fog: new THREE.Fog("#6a7a7a", 10, 90), data: { row, j, clouds, canopy } };
  },
  pose: (t, d) => {
    d.row.rotation.set(Math.sin(t * 0.9) * 0.45, 0.5 * Math.sin(t * 0.8), Math.cos(t * 0.7) * 0.35);
    d.j.set({ ...SIT, expr: t > 6 ? "shut" : "scream", armL: [150, 40], armR: [150, 40], bust: true });
    d.clouds.position.y = ((t * 26) % 60) - 30; const near = sm((t - 6.5) / 2.4); d.canopy.position.y = lerp(-120, -6, near);
    return { pos: [0.8, 1.3, 3.6], look: [0, 0.8, 0], fov: 48, roll: 10 * Math.sin(t * 1.3) };
  },
};
// ---- G: she wakes on the forest floor under the seat row
const wakes: ShotDef<{ j: Card; row: THREE.Group }> = {
  build: () => {
    const s = forest({ clear: 4.5 }); const row = seatRow(); row.rotation.set(0.3, 0.6, 1.4); onFloor(row, 1.7, -1.3, 0.3); s.root.add(row);
    const j = new Card(JUL_LOST, 1.62); j.mesh.rotation.x = -Math.PI / 2; onFloor(j.mesh, 0, 0.6, 0.06); s.root.add(j.mesh);
    return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { j, row } };
  },
  pose: (t, d) => {
    const up = sm((t - 3.0) / 1.6); d.j.set({ expr: t > 1.6 ? "worried" : "shut", armL: [10, 10], armR: [60, 90], lookY: -0.3 });
    d.j.mesh.rotation.x = lerp(-Math.PI / 2, -0.25, up); d.j.mesh.position.y = floorH(0, 0.6) + 0.06 - up * 0.65;
    return { pos: L3([0.3, 2.6, 2.4], [1.6, 1.0, 2.6], up), look: [0, 0.4, -0.3], fov: 44, cInf: 4, focus: 2.5 };
  },
};
// ---- H: hurt and alone: collarbone, no glasses, one shoe
const hurt: ShotDef<{ j: Card }> = {
  build: () => { const s = forest(); const j = new Card(JUL_LOST, 1.62); onFloor(j.mesh, 0, 0, -0.55); s.root.add(j.mesh); return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { j } }; },
  pose: (t, d) => { d.j.set({ expr: "worried", armL: [130, 140], armR: [8, 10], lookX: Math.sin(t * 1.4) * 0.8, bust: true }); return { pos: L3([0.4, 1.05, 1.5], [0.2, 1.0, 1.05], sm(t / 3.8)), look: [0, 0.85, 0], fov: 40, cInf: 6, focus: 1.1 }; },
};
// ---- I: flashback: the research station in this same jungle; her father points to the river
const station: ShotDef<{ dad: Card; kid: Card; water: THREE.Group }> = {
  build: () => {
    const s = forest({ stream: true, n: 30, clear: 5 }); s.key.color.set("#ffd8a0"); s.key.intensity = 2.4;
    const h = hut(); onFloor(h, -4, -2); h.rotation.y = 0.5; s.root.add(h);
    const dad = new Card(DAD, 1.85), kid = new Card(KID, 1.2); onFloor(dad.mesh, -1.4, 1.2); onFloor(kid.mesh, -0.8, 1.5); s.root.add(dad.mesh, kid.mesh);
    return { root: s.root, bg: "#8a8a5a", fog: new THREE.FogExp2("#a89a6a", 0.04), data: { dad, kid, water: s.water! } };
  },
  pose: (t, d) => {
    updateStream(d.water, t); d.dad.set({ expr: "neutral", armL: [8, 10], armR: [t > 4.5 ? 100 : 20, 0], lookX: 1 }); d.kid.set({ expr: "relief", armL: [8, 10], armR: [8, 10], lookY: -0.6, lookX: -0.5 });
    return { pos: L3([3.6, 1.6, 5.4], [2.4, 1.4, 4.0], sm(t / 8.7)), look: [-1.0, 1.0, 0.6], fov: 44 };
  },
};
// ---- J: the rule, drawn: streams lead to rivers, rivers lead to people
const drawRule = (g: CanvasRenderingContext2D, t: number) => {
  const W = 1600, H = 900; g.fillStyle = "#efe4c8"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,70,40,0.12)"; g.lineWidth = 2; for (let y = 40; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const path = (pts: number[][], w: number, k: number, c: string) => { const n = Math.max(2, Math.ceil(pts.length * k)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const wig = (x0: number, y0: number, x1: number, y1: number, a: number) => Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [x0 + (x1 - x0) * u + Math.sin(u * 9) * a, y0 + (y1 - y0) * u + Math.cos(u * 7) * a * 0.6]; });
  const k1 = sm(t / 1.4), k2 = sm((t - 1.2) / 1.6), k3 = sm((t - 2.6) / 1.0);
  path(wig(180, 160, 640, 420, 26), 10, k1, "#0a0d0d"); path(wig(180, 160, 640, 420, 26), 5, k1, "#5aa0c8");
  path(wig(300, 700, 640, 430, 22), 10, k1, "#0a0d0d"); path(wig(300, 700, 640, 430, 22), 5, k1, "#5aa0c8");
  path(wig(640, 425, 1300, 470, 30), 34, k2, "#0a0d0d"); path(wig(640, 425, 1300, 470, 30), 24, k2, "#3a86b8");
  if (k3 > 0) { g.globalAlpha = k3; for (let i = 0; i < 5; i++) { const x = 1300 + (i % 3) * 70, y = 330 + Math.floor(i / 3) * 70 - (i % 2) * 30; g.fillStyle = "#c0392b"; g.strokeStyle = "#0a0d0d"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x, y - 34); g.lineTo(x + 30, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#f1ead8"; g.fillRect(x - 24, y, 48, 40); g.strokeRect(x - 24, y, 48, 40); } g.globalAlpha = 1; }
  g.font = "64px Anton"; g.fillStyle = "#0a0d0d"; g.textAlign = "center";
  g.globalAlpha = k1; g.fillText("SMALL STREAMS", 330, 120); g.globalAlpha = k2; g.fillText("BIG RIVER", 960, 380); g.globalAlpha = k3; g.fillText("PEOPLE", 1380, 250); g.globalAlpha = 1;
};
export const rule: ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> = {
  build: () => {
    const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const root = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); root.add(noInk(m));
    return { root, bg: "#efe4c8", data: { tex, cv } };
  },
  pose: (t, d) => { drawRule(d.cv.getContext("2d")!, t); d.tex.needsUpdate = true; return { pos: [lerp(-0.4, 0.4, t / 4.8), 0, lerp(10.6, 10.0, t / 4.8)], look: [0, 0, 0], fov: 46 }; },
};
// ---- K: wading down the stream for days; close on the sweets and the cut on her arm
const wading = (close: boolean): ShotDef<{ j: Card; water: THREE.Group }> => ({
  build: () => { const s = forest({ stream: true, n: 50, clear: 2.5 }); const j = new Card({ ...JUL_LOST, shirt: "#b8b2a2" }, 1.62); s.root.add(j.mesh); return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { j, water: s.water! } }; },
  pose: (t, d) => {
    updateStream(d.water, t); const z = 2 - t * 0.6; d.j.set(close ? { expr: "grim", armL: [70, 110], armR: [30, 40], lookY: 0.8, lookX: 0.4, bust: true } : wade(t)); d.j.mesh.position.set(streamX(z), -0.42, z); d.j.mesh.rotation.y = Math.PI;
    if (close) return { pos: [streamX(z - 1.5) + 0.3, 1.0, z - 1.5], look: [streamX(z), 0.85, z], fov: 42, cInf: 6, focus: 1.5 };
    return { pos: [streamX(z + 4) + 1.2, 1.1, z + 4.2], look: [streamX(z - 2), 0.6, z - 2], fov: 42 };
  },
});
// ---- L: day nine: a boat tied up by a small shelter; M: fuel on the wound, and she waits
const boatShelter = (pour: boolean): ShotDef<{ j: Card; water: THREE.Group; can: THREE.Group }> => ({
  build: () => {
    const s = forest({ stream: true, n: 40, clear: 9, sx: 2.6, clearAt: [[5.6, 1.8], [6.5, 3.2]] }); const water = s.water!;
    const sh = shelter(); onFloor(sh, 8, -4.5); s.root.add(sh); const b = boat(); b.position.set(streamX(-2) * 2.6 + 1.6, -0.3, -2); b.rotation.y = Math.PI / 2 + 0.1; s.root.add(b);
    const rope = box(0.02, 0.02, 2.4, toon("#c9b07a"), -2.4, 0.3, -2.4); rope.rotation.y = 0.8; s.root.add(rope);
    const can = fuelCan(); s.root.add(can); const j = new Card(JUL_LOST, 1.62); s.root.add(j.mesh);
    return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { j, water, can } };
  },
  pose: (t, d) => {
    updateStream(d.water, t);
    if (!pour) { d.j.set({ expr: t > 1.6 ? "relief" : "worried", armL: [8, 10], armR: [8, 10], lookX: -1 }); onFloor(d.j.mesh, 5.6, 1.8); d.can.position.set(4.2, -0.05, -1.6); return { pos: L3([10.5, 1.9, 7.5], [9.6, 1.8, 6.6], sm(t / 6.3)), look: [4.5, 1.0, -2], fov: 46 }; }
    const k = sm((t - 1) / 2); d.j.set({ expr: k > 0.7 ? "shut" : "grim", armL: [60, 110], armR: [70, 60], lookY: 0.7, lookX: -0.3, bust: true }); onFloor(d.j.mesh, 5.6, 1.8, -0.4);
    d.can.scale.setScalar(0.55); d.can.position.set(5.99, floorH(5.6, 1.8) + 0.7 + k * 0.04, 1.9); d.can.rotation.z = lerp(0.2, 1.3, k);
    return { pos: L3([6.7, 1.0, 3.5], [6.3, 0.98, 3.0], sm(t / 8)), look: [5.6, 0.75, 1.8], fov: 42, cInf: 6, focus: 1.4 };
  },
});
// ---- N: the lumberjacks come back; O: down the river in a canoe
const men: ShotDef<{ c: Card[]; j: Card }> = {
  build: () => {
    const s = forest({ n: 35, clear: 4 }); const sh = shelter(); onFloor(sh, 0, -2.5); s.root.add(sh);
    const c = MEN.map((L) => { const k = new Card(L, 1.75); s.root.add(k.mesh); return k; }); const j = new Card(JUL_LOST, 1.62); onFloor(j.mesh, 0, -2.4, 0.85); s.root.add(j.mesh);
    return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { c, j } };
  },
  pose: (t, d) => {
    d.c.forEach((k, i) => { const stop = sm((t - 0.2) / 3.2); k.set(stop < 1 ? wade(t + i * 0.3, "neutral") : { expr: i === 1 ? "worried" : "neutral", armL: [i ? 8 : 60, 10], armR: [8, 10], lookX: -0.4 }); onFloor(k.mesh, 3.5 + i * 0.9 - stop * 2, 3.5 - stop * 3 + i * 0.4); k.mesh.rotation.y = -0.4; });
    d.j.set({ expr: "relief", armL: [8, 10], armR: [8, 10], lookX: 0.8, bust: true });
    return { pos: [-2.6, 1.6, 4.4], look: [0.8, 1.2, -0.6], fov: 44 };
  },
};
const canoe: ShotDef<{ b: THREE.Group; c: Card[]; water: THREE.Group }> = {
  build: () => {
    const s = forest({ stream: true, n: 40, clear: 3, sx: 4 }); const water = s.water!;
    const b = boat(false); b.scale.set(1.2, 1, 0.9); s.root.add(b); const c = [JUL_LOST, MEN[0], MEN[1]].map((L) => { const k = new Card(L, 1.62); b.add(k.mesh); return k; });
    c.forEach((k, i) => k.mesh.position.set(-1.4 + i * 1.3, -0.45, 0)); return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { b, c, water } };
  },
  pose: (t, d) => {
    updateStream(d.water, t); const z = 6 - t * 1.6; d.b.position.set(streamX(z) * 4, -0.32 + 0.03 * Math.sin(t * 2), z); d.b.rotation.y = Math.PI / 2;
    d.c.forEach((k, i) => k.set({ expr: i ? "grim" : "shut", armL: i ? [60 + 20 * Math.sin(t * 3 + i), 40] : [8, 10], armR: [8, 10], lookX: -1, bust: true }));
    return { pos: [streamX(z) * 4 + 4.5, 1.6, z + 3.5], look: [streamX(z) * 4, 0.6, z], fov: 42 };
  },
};
// ---- P: 92 seats; one stays lit
export const survivor: ShotDef<{ seats: THREE.Mesh[]; one: THREE.Mesh }> = {
  build: () => {
    const root = new THREE.Group(); root.add(new THREE.HemisphereLight("#c8d0e0", "#202428", 1.4)); const kl = new THREE.DirectionalLight("#ffffff", 1.5); kl.position.set(4, 10, 6); root.add(kl); root.add(box(30, 0.1, 30, toon("#1e232c"), 0, -0.1, 0));
    const seats: THREE.Mesh[] = []; let n = 0;
    for (let r = 0; r < 16 && n < 92; r++) for (const x of [-3, -2.3, -1.6, 1.6, 2.3, 3]) { if (n >= 92) break; const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), new THREE.MeshToonMaterial({ color: "#5a7ab0" })); m.position.set(x, 0.25, -11 + r * 1.4); root.add(m); seats.push(m); n++; }
    const one = seats[52]; return { root, bg: "#0e1014", data: { seats, one } };
  },
  pose: (t, d) => {
    const k = sm((t - 0.8) / 2.4); d.seats.forEach((m) => { if (m !== d.one) (m.material as THREE.MeshToonMaterial).color.set(new THREE.Color("#5a7ab0").lerp(new THREE.Color("#2c3446"), k)); });
    (d.one.material as THREE.MeshToonMaterial).color.set(new THREE.Color("#5a7ab0").lerp(new THREE.Color("#f2c84a"), k)); (d.one.material as THREE.MeshToonMaterial).emissive.set(new THREE.Color("#f2a83a").multiplyScalar(k * 0.8));
    return { pos: L3([0, 16, 10], [d.one.position.x * 0.4, 7, d.one.position.z + 7], sm((t - 1.5) / 3.5)), look: [d.one.position.x * lerp(0, 1, k), 0, d.one.position.z * lerp(0.3, 1, k)], fov: 42 };
  },
};
// ---- Q: today: the biologist at the same research station
const today: ShotDef<{ j: Card; water: THREE.Group }> = {
  build: () => { const s = forest({ stream: true, n: 35, clear: 5 }); const h = hut(); onFloor(h, -4, -2.5); h.rotation.y = 0.5; s.root.add(h); const j = new Card(OLD_JUL, 1.7); onFloor(j.mesh, -0.6, 1.2); s.root.add(j.mesh); return { root: s.root, bg: "#5a7a5a", fog: s.fog, data: { j, water: s.water! } }; },
  pose: (t, d) => { updateStream(d.water, t); d.j.set({ expr: "relief", armL: [40, 60], armR: [8, 10], lookX: 0.5 }); const k = sm(t / 8.4); return { pos: [lerp(1.6, 4, k), lerp(1.4, 2.4, k), lerp(3.2, 7.5, k)], look: [-1, 1.2, 0], fov: 42 }; },
};

export const C4_SHOTS: S[] = [
  { a: 314.6, b: 319.2, def: title4 },
  { a: 319.2, b: 325.1, def: cabin(false) },
  { a: 325.1, b: 331.0, def: mapPeru },
  { a: 331.0, b: 334.8, def: title4 },
  { a: 334.8, b: 339.1, def: storm4(false) },
  { a: 339.1, b: 343.3, def: storm4(true) },
  { a: 343.3, b: 353.0, def: falling },
  { a: 353.0, b: 359.0, def: wakes },
  { a: 359.0, b: 362.8, def: hurt },
  { a: 362.8, b: 371.5, def: station },
  { a: 371.5, b: 377.2, def: station },
  { a: 377.2, b: 382.0, md: mdRule(4.8) },
  { a: 382.0, b: 386.7, def: wading(false) },
  { a: 386.7, b: 393.7, def: wading(true) },
  { a: 393.7, b: 400.0, def: boatShelter(false) },
  { a: 400.0, b: 408.3, def: boatShelter(true) },
  { a: 408.3, b: 413.3, def: men },
  { a: 413.3, b: 417.5, def: canoe },
  { a: 417.5, b: 422.5, md: mdSeats(5) },
  { a: 422.5, b: 431.0, def: today },
];
const c4Overlays = (T: number) => <>
  <SurvivalFile T={T} a={426.4} b={430.8} i={3} />
  <ChapterCard T={T} a={314.9} b={319.1} num="#4" title="THE GIRL WHO FELL FROM THE SKY" />
  <Caption T={T} a={319.4} b={320.8} text="17 YEARS OLD" pos="tl" />
  <Caption T={T} a={321.1} b={325.0} text="CHRISTMAS EVE" sub="FLYING HOME TO HER DAD" pos="tl" />
  <Caption T={T} a={325.3} b={328.6} text="DECEMBER 24, 1971" pos="tl" />
  <Caption T={T} a={329.0} b={331.0} text="JULIANE KOEPCKE" sub="AND HER MOTHER" pos="bl" />
  <Caption T={T} a={331.2} b={334.7} text="92 PEOPLE ON BOARD" pos="tl" />
  <Caption T={T} a={335.0} b={339.0} text="A HUGE THUNDERSTORM" pos="tl" />
  <Caption T={T} a={339.3} b={343.2} text="HIT BY LIGHTNING" pos="tl" />
  <Caption T={T} a={343.5} b={346.6} text="STILL BUCKLED INTO HER SEATS" pos="bl" />
  <Counter T={T} a={346.8} b={351.6} until={352.9} from={3000} to={0} unit=" M" pos="tl" sub="A FALL OF ABOUT 10,000 FEET" />
  <Caption T={T} a={355.3} b={358.9} text="ALONE" pos="tl" />
  <Caption T={T} a={359.2} b={362.7} text="BROKEN COLLARBONE" sub="NO GLASSES · ONE SHOE" pos="tl" />
  <Caption T={T} a={365.7} b={371.3} text="SHE GREW UP IN THIS JUNGLE" sub="HER PARENTS WERE SCIENTISTS" pos="tr" />
  <QuoteCard T={T} a={371.7} b={377.0} text="If you're ever lost, find water, and follow it downstream." who="HER FATHER" />
  <Caption T={T} a={382.2} b={386.6} text="SHE FOLLOWS THE STREAM" pos="tl" />
  <Counter T={T} a={385.3} b={392.8} until={393.6} from={1} to={9} unit="" prefix="DAY " pos="tl" sub="A BAG OF SWEETS · A BAD CUT" />
  <TwistCard T={T} a={393.8} b={395.3} />
  <Caption T={T} a={395.6} b={399.8} text="A BOAT AND A SHELTER" pos="tr" />
  <Caption T={T} a={401.5} b={408.1} text="FUEL ON THE WOUND" sub="LIKE HER DAD TREATED AN ANIMAL" pos="tl" />
  <Caption T={T} a={411.8} b={413.2} text="LUMBERJACKS" pos="tl" />
  <Caption T={T} a={413.5} b={417.3} text="DOWN THE RIVER TO HELP" pos="tl" />
  <Caption T={T} a={418.0} b={422.4} text="1 SURVIVOR OUT OF 92" pos="tl" />
  <Caption T={T} a={422.8} b={430.8} text="TODAY: A BIOLOGIST" sub="RUNNING HER PARENTS' RESEARCH STATION" pos="tl" />
</>;
export const Ch4: React.FC = () => <Chapter start={C4.start} end={C4.end} shots={C4_SHOTS} wipes={[325.1, 343.3, 362.8, 393.7, 417.5]} overlays={c4Overlays} />;
