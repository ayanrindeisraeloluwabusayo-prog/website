// Number 3: The Heart That Stopped Under the Ice (Anna Bågenholm, May 1999). Times are in the first voice take's seconds.
import React from "react";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look, Pose } from "../w/gn";
import { Specks, box, bubbles, cyl, glow, noInk, shafts, toon, updateBubbles } from "../w/kit3d";
import { Streaks, desertSky, helicopter } from "../w/desert";
import { homeRoom, range, snowField, snowH } from "../w/snow";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, Counter, QuoteCard, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";

export const C3 = { start: 431.0, end: 531.0 };
export const ANNA: Look = { skin: "#f2d2b8", hair: "#d8b878", shirt: "#c0392b", shorts: "#1d2430", rim: "#dfe9ff", light: 1, hairStyle: "long", glasses: false };
const FRIENDS: Look[] = [
  { skin: "#eac2a4", hair: "#4a3a2a", shirt: "#2f5fa8", shorts: "#1d2430", rim: "#dfe9ff", light: -1, hairStyle: "cap", cap: "#e8c45a" },
  { skin: "#f0c8a0", hair: "#8a6a3a", shirt: "#4e7d5b", shorts: "#1d2430", rim: "#dfe9ff", light: 1, hairStyle: "long" },
];
const RESCUER: Look = { skin: "#eac2a4", hair: "#3a2a1e", shirt: "#e8572a", shorts: "#2a2e36", rim: "#dfe9ff", light: -1, hairStyle: "cap", cap: "#e8572a" };
const MEDIC: Look = { skin: "#e2b48c", hair: "#2a1a10", shirt: "#3a8a7a", shorts: "#2a4a4a", rim: "#e8f0ff", light: 1 };
const DOCW: Look = { ...ANNA, shirt: "#f2f2ee", shorts: "#2a3346", glasses: true };

type Sky = { top: string; low: string; sun: [number, number, number]; sunCol: string; hemi: [string, string, number]; fog: string; near: number; far: number; key: number };
const SUNNY: Sky = { top: "#3a78c8", low: "#d8e8f4", sun: [60, 90, 40], sunCol: "#fffaf0", hemi: ["#e0eef8", "#7a8aa0", 1.25], fog: "#dde9f3", near: 120, far: 600, key: 2.6 };
const NIGHT: Sky = { top: "#0a1226", low: "#2a3a5a", sun: [-40, 80, 20], sunCol: "#9ab0d8", hemi: ["#6a7a9a", "#141c2c", 0.8], fog: "#1a2438", near: 40, far: 300, key: 1.0 };
function snowSet(sky: Sky) {
  const root = new THREE.Group(); root.add(snowField()); root.add(desertSky(sky.top, sky.low)); root.add(range());
  root.add(new THREE.HemisphereLight(...sky.hemi)); const key = new THREE.DirectionalLight(sky.sunCol, sky.key); key.position.set(...sky.sun); root.add(key);
  return { root, key, fog: new THREE.Fog(sky.fog, sky.near, sky.far) };
}
const onSnow = (c: THREE.Object3D, x: number, z: number, lift = 0) => c.position.set(x, snowH(x, z) + lift, z);
/** a skier: the card plus skis and poles; returns the group and the card */
function skier(L: Look) {
  const g = new THREE.Group(); const c = new Card(L, 1.72); g.add(c.mesh);
  for (const x of [-0.12, 0.12]) { const s = box(0.08, 0.03, 1.7, toon("#e8c45a"), x, 0.02, 0.1); g.add(s); const tip = box(0.08, 0.03, 0.2, toon("#e8c45a"), x, 0.06, 0.95); tip.rotation.x = -0.5; g.add(tip); }
  for (const x of [-0.42, 0.42]) { const p = cyl(0.012, 1.2, toon("#2a2a2a"), x, 0.6, 0.25, 5); p.rotation.x = -0.35; g.add(p); }
  return { g, c };
}
const SKI: Pose = { expr: "relief", armL: [30, 30], armR: [30, 30], legL: [6, 14], legR: [6, 14], lean: 0 };

// ---- A: title over the Norwegian mountains; B: skiing with friends on a perfect day
const title3: ShotDef<Record<string, never>> = {
  build: () => { const s = snowSet(SUNNY); return { root: s.root, bg: SUNNY.fog, fog: s.fog, data: {} }; },
  pose: (t) => ({ pos: [lerp(-30, 10, t / 4.6), 22, 70], look: [0, 50, -300], fov: 36 }),
};
const skiing: ShotDef<{ s: { g: THREE.Group; c: Card }[]; sp: Specks }> = {
  build: () => {
    const st = snowSet(SUNNY); const s = [ANNA, ...FRIENDS].map((L) => { const k = skier(L); st.root.add(k.g); return k; });
    const sp = new Specks(300, [3, 1, 3], [0, 0.4, 0], "#ffffff", 3, 0.8); st.root.add(sp.pts); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { s, sp } };
  },
  pose: (t, d) => {
    const z0 = -t * 6;
    d.s.forEach((k, i) => { const x = Math.sin(t * 1.4 + i * 1.3) * 2 + (i - 1) * 2.4, z = z0 + i * 3; onSnow(k.g, x, z); k.g.rotation.y = Math.PI + Math.cos(t * 1.4 + i * 1.3) * 0.4; k.c.set({ ...SKI, lean: 6 * Math.cos(t * 1.4 + i * 1.3), expr: i === 0 ? "relief" : "neutral" }); });
    d.sp.pts.position.copy(d.s[0].g.position); d.sp.update(t, 0.4, 0.5, 1);
    return { pos: [d.s[0].g.position.x + 3, snowH(0, z0 - 6) + 2.4, z0 - 6], look: [d.s[0].g.position.x, snowH(0, z0) + 1.0, z0 + 1], fov: 44 };
  },
};
// ---- C: she loses control and tumbles
const tumble: ShotDef<{ k: { g: THREE.Group; c: Card }; sp: Specks }> = {
  build: () => { const st = snowSet(SUNNY); const k = skier(ANNA); st.root.add(k.g); const sp = new Specks(800, [4, 2, 4], [0, 0.8, 0], "#ffffff", 4, 0.9); st.root.add(sp.pts); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { k, sp } }; },
  pose: (t, d) => {
    const z = -t * 5; onSnow(d.k.g, 0, z, 0.3 + Math.abs(Math.sin(t * 4)) * 0.4); d.k.g.rotation.set(0.2 * Math.sin(t * 3), Math.PI - 0.5, t * 4.6); d.k.c.set({ expr: "scream", armL: [150, 30], armR: [120, 60], legL: [30, 20], legR: [-10, 30] });
    d.sp.pts.position.set(0, snowH(0, z), z); d.sp.update(t, 0.8, 1.0, 2);
    return { pos: [2.2, snowH(0, z - 3.2) + 1.3, z - 3.2], look: [0, snowH(0, z) + 0.8, z], fov: 46, roll: 6 * Math.sin(t * 9) };
  },
};
// ---- D: the map (northern Norway), then Anna close
const mapNorway = mapShot({ region: "norway", highlight: ["Norway"], labels: [["NORWAY", 14.5, 66.0, 100], ["SWEDEN", 18.5, 64.5, 80], ["NARVIK", 18.6, 68.7, 46], ["ARCTIC CIRCLE", 9.5, 66.8, 40]], pin: [17.43, 68.44], height: 16 });
const annaClose: ShotDef<{ k: { g: THREE.Group; c: Card } }> = {
  build: () => { const st = snowSet(SUNNY); const k = skier(ANNA); st.root.add(k.g); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { k } }; },
  pose: (t, d) => { const z = -t * 3; onSnow(d.k.g, Math.sin(t) * 0.5, z); d.k.g.rotation.y = Math.PI; d.k.c.set({ ...SKI, expr: "relief", lookX: 0.3 });
    return { pos: [0.8, snowH(0, z - 3) + 1.6, z - 3], look: [0, snowH(0, z) + 1.3, z], fov: 38, cInf: 4, focus: 3.1 }; },
};
// ---- E: head first onto a frozen stream, through the ice; F: only her boots stick out; friends pull
function iceStream(root: THREE.Group) {
  const ig = new THREE.PlaneGeometry(4, 60, 8, 120); ig.rotateX(-Math.PI / 2); const ip = ig.attributes.position.array as Float32Array; for (let i = 0; i < ip.length; i += 3) ip[i + 1] = Math.max(snowH(ip[i], ip[i + 2]), snowH(0, ip[i + 2])) + 0.03; ig.computeVertexNormals();
  const ice = new THREE.Mesh(ig, toon("#7fb8cc")); root.add(ice);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), toon("#10303a")); hole.rotation.x = -Math.PI / 2; hole.position.set(0, Math.max(snowH(0.55, 0), snowH(-0.55, 0), snowH(0, 0)) + 0.06, 0); root.add(hole);
  const cracks = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = box(0.02, 0.005, 0.7 + (i % 3) * 0.4, toon("#2a4a5a"), 0, 0, 0); const a = (i / 9) * Math.PI * 2; c.position.set(Math.cos(a) * 0.8, Math.max(snowH(Math.cos(a) * 0.8, Math.sin(a) * 0.8), snowH(0, Math.sin(a) * 0.8)) + 0.05, Math.sin(a) * 0.8); c.rotation.y = -a + Math.PI / 2; cracks.add(c); } root.add(cracks);
  return { ice, hole, cracks };
}
const throughIce: ShotDef<{ k: { g: THREE.Group; c: Card }; hole: THREE.Mesh; cracks: THREE.Group; sp: Specks }> = {
  build: () => { const st = snowSet(SUNNY); const { hole, cracks } = iceStream(st.root); const k = skier(ANNA); st.root.add(k.g); const sp = new Specks(500, [2, 1.5, 2], [0, snowH(0, 0) + 0.5, 0], "#e8f6fa", 4, 0.0); st.root.add(sp.pts); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { k, hole, cracks, sp } }; },
  pose: (t, d) => {
    const hit = 2.8; const y0 = snowH(0, 0) - 0.15;
    if (t < hit) { const u = t / hit; d.k.g.position.set(0, y0 + 1.8 * (1 - u * u) + 0.4, lerp(-5, 0, u)); d.k.g.rotation.set(lerp(0.4, 2.6, u), Math.PI, 0); d.k.c.set({ expr: "scream", armL: [160, 20], armR: [160, 20] }); }
    else { const u = sm((t - hit) / 2.6); d.k.g.position.set(0, y0 + 1.25 - u * 0.65, 0); d.k.g.rotation.set(Math.PI, Math.PI, 0); d.k.c.set({ expr: "scream", armL: [170, 10], armR: [170, 10] }); }
    d.hole.visible = t > hit; d.cracks.visible = t > hit; d.cracks.scale.setScalar(sm((t - hit) / 0.3));
    (d.sp.pts.material as THREE.PointsMaterial).opacity = t > hit ? 0.9 * Math.max(0, 1 - (t - hit) / 1.2) : 0; d.sp.update(t, 1.5, 0.6, 2);
    return { pos: [3.2, y0 + 1.6, 3.4], look: [0, y0 + 0.3, 0], fov: 42, roll: t > hit && t < hit + 0.4 ? 3 * Math.sin(t * 40) : 0 };
  },
};
const boots: ShotDef<{ a: Card; f: Card[] }> = {
  build: () => {
    const st = snowSet(SUNNY); iceStream(st.root); const a = new Card({ ...ANNA, shorts: "#1d2430" }, 1.72); a.mesh.rotation.z = Math.PI; st.root.add(a.mesh);
    const f = FRIENDS.map((L) => { const c = new Card(L, 1.72); st.root.add(c.mesh); return c; }); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { a, f } };
  },
  pose: (t, d) => {
    const y0 = snowH(0, 0) - 0.15; const tug = 0.06 * Math.max(0, Math.sin(t * 3.2)); d.a.set({ expr: "shut", armL: [10, 10], armR: [10, 10], legL: [4, 0], legR: [-4, 0] }); d.a.mesh.position.set(0, y0 + 0.62 + tug, 0);
    d.f.forEach((c, i) => { c.set({ expr: t > 3.6 ? "scream" : "worried", armL: [100, 30], armR: [100, 30], lookX: i ? -0.8 : 0.8, lookY: 0.3, lean: (i ? -1 : 1) * (14 + 8 * Math.sin(t * 3.2)), bust: true }); c.mesh.position.set(i ? 0.55 : -0.55, y0 - 0.35, 0.15); c.mesh.rotation.y = i ? -0.5 : 0.5; });
    return { pos: L3([0.3, y0 + 1.3, 3.2], [0.2, y0 + 1.1, 2.3], sm(t / 7.6)), look: [0, y0 + 0.5, 0], fov: 44, cInf: 4, focus: 2.5 };
  },
};
// ---- G: under the ice: a small pocket of air; she fights, then goes still
const underIce = (still: boolean): ShotDef<{ a: Card; b: THREE.Object3D; sp: Specks; pocket: THREE.Mesh }> => ({
  build: () => {
    const root = new THREE.Group(); root.add(new THREE.HemisphereLight("#9ad0e0", "#02080c", 1.0)); root.add(shafts(4, 6, 1.5, 6, "#d8f4fa", 0.08));
    const ice = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon("#a8d8e4", { side: THREE.DoubleSide })); ice.rotation.x = Math.PI / 2; ice.position.y = 1.6; root.add(ice);
    for (let i = 0; i < 12; i++) { const c = box(0.03, 0.01, 2 + (i % 4), toon("#5a8a9a"), (i % 4) * 2 - 3, 1.58, Math.floor(i / 4) * 2 - 2); c.rotation.y = i * 0.7; root.add(c); }
    const pm = glow("#dff6ff", 1.3); pm.transparent = true; pm.opacity = 0.45; pm.depthWrite = false; const pocket = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 12), pm); pocket.scale.set(1.3, 0.22, 1); pocket.position.set(0, 1.56, -0.1); root.add(noInk(pocket));
    const a = new Card(ANNA, 1.72); root.add(a.mesh); const b = bubbles(40, [0.6, 1.2, 0.6], [0, 0.8, 0]); root.add(noInk(b));
    const sp = new Specks(700, [12, 6, 12], [0, 0, 0], "#bfeee6", 2, 0.5); root.add(sp.pts);
    return { root, bg: "#06202a", fog: new THREE.FogExp2("#0a2a34", 0.12), data: { a, b, sp, pocket } };
  },
  pose: (t, d) => {
    d.sp.update(t, 0.04, 0.4, 6); updateBubbles(d.b, t, still ? 0.15 : 0.8); d.b.visible = !still || t < 1.2;
    const fade = still ? sm(t / 2.5) : 0;
    d.a.set(still ? { expr: "shut", armL: [lerp(60, 20, fade), 20], armR: [lerp(60, 20, fade), 20], lookY: -1, tilt: -10 * fade } : { expr: "scream", armL: [140 + 20 * Math.sin(t * 6), 40], armR: [140 - 20 * Math.sin(t * 6), 40], lookY: -1 });
    d.a.mesh.position.set(0, 1.62 - 1.86 - 0.1 * fade, 0); d.a.mesh.rotation.z = 0.05 * Math.sin(t * 2);
    (d.pocket.material as THREE.MeshBasicMaterial).color.set(new THREE.Color("#dff6ff").multiplyScalar(1.3 - 0.5 * fade));
    return { pos: L3([1.0, 1.05, 1.9], [0.7, 1.15, 1.4], still ? sm(t / 4) : sm(t / 6.7) * 0.5), look: [0, 1.3, 0], fov: 46 };
  },
});
// ---- H: the heart monitor (drawn): beating, then flat; later flat, then beating again
const drawECG = (g: CanvasRenderingContext2D, t: number, mode: "stop" | "back") => {
  const W = 1600, H = 900; g.fillStyle = "#06120e"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(60,180,120,0.12)"; g.lineWidth = 2; for (let x = 0; x < W; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const alive = (tt: number) => (mode === "stop" ? tt < 2.0 : tt > 2.2); const beat = (u: number) => { const p = u % 1; return p < 0.06 ? -Math.sin((p / 0.06) * Math.PI) * 0.15 : p < 0.1 ? Math.sin(((p - 0.06) / 0.04) * Math.PI) * 1.0 : p < 0.14 ? -Math.sin(((p - 0.1) / 0.04) * Math.PI) * 0.35 : p > 0.3 && p < 0.42 ? -Math.sin(((p - 0.3) / 0.12) * Math.PI) * 0.2 : 0; };
  const head = (t / 3.2) * W; g.strokeStyle = "#5af2a0"; g.lineWidth = 7; g.shadowColor = "#5af2a0"; g.shadowBlur = 18; g.beginPath();
  for (let x = 0; x <= Math.min(W, head); x += 4) { const tt = (x / W) * 3.2; const y = H / 2 - (alive(tt) ? beat(tt * 1.25) * 300 : 0); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke(); g.shadowBlur = 0;
  g.font = "120px Anton"; g.textAlign = "right"; g.fillStyle = "#5af2a0"; g.fillText(alive(Math.min(3.2, t)) ? (mode === "back" ? "42" : "38") : "0", W - 70, 150); g.font = "44px Anton"; g.fillText("BPM", W - 70, 200);
};
const ecg = (mode: "stop" | "back"): ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> => ({
  build: () => { const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const root = new THREE.Group(); root.add(noInk(new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))); return { root, bg: "#06120e", data: { tex, cv } }; },
  pose: (t, d) => { drawECG(d.cv.getContext("2d")!, t, mode); d.tex.needsUpdate = true; return { pos: [0, 0, lerp(10.4, 9.6, t / 4)], look: [0, 0, 0], fov: 46 }; },
});
// ---- I: rescuers cut her out of the ice
const cutOut: ShotDef<{ r: Card[]; a: Card }> = {
  build: () => { const st = snowSet(SUNNY); iceStream(st.root); const r = [RESCUER, { ...RESCUER, skin: "#d8a884", cap: "#c0392b", shirt: "#c0392b" }].map((L) => { const c = new Card(L, 1.75); st.root.add(c.mesh); return c; }); const a = new Card(ANNA, 1.72); st.root.add(a.mesh); return { root: st.root, bg: SUNNY.fog, fog: st.fog, data: { r, a } }; },
  pose: (t, d) => {
    const y0 = snowH(0, 0) - 0.15; const out = sm((t - 3.8) / 2.5);
    d.r.forEach((c, i) => { c.set({ expr: "grim", armL: [100 + 30 * Math.sin(t * 8 + i), 30], armR: [100 + 30 * Math.sin(t * 8 + i), 30], lookY: 0.8, lean: (i ? -1 : 1) * 18, bust: true }); c.mesh.position.set(i ? 0.8 : -0.8, y0 - 0.3, 0.3); c.mesh.rotation.y = i ? -0.4 : 0.4; });
    d.a.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }, "#c8d8e8"); d.a.mesh.rotation.x = -Math.PI / 2; d.a.mesh.position.set(0, lerp(y0 - 0.6, y0 + 0.05, out), lerp(0.8, 1.4, out));
    return { pos: [0.4, y0 + 1.9, 3.6], look: [0, y0 + 0.3, 0.4], fov: 44 };
  },
};
// ---- J: the thermometer: 37 down to 13.7
const thermo: ShotDef<{ fluid: THREE.Mesh; tick: THREE.Group }> = {
  build: () => {
    const root = new THREE.Group(); root.add(new THREE.HemisphereLight("#e0f0ff", "#1a2a3a", 1.3)); const k = new THREE.DirectionalLight("#ffffff", 1.5); k.position.set(3, 4, 5); root.add(k);
    root.add(box(20, 12, 0.1, toon("#1c3a52"), 0, 0, -1));
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 5, 24, 1, true), toon("#e8f4fa", { transparent: true, opacity: 0.35 })); glass.position.y = 0.6; root.add(noInk(glass));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), toon("#c0392b")); bulb.position.y = -2.2; root.add(bulb);
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 16), toon("#c0392b")); root.add(fluid);
    const tick = new THREE.Group(); for (let i = 0; i <= 8; i++) tick.add(box(i % 2 ? 0.22 : 0.4, 0.04, 0.04, toon("#f1ead8"), 0.55 + (i % 2 ? 0.11 : 0.2), -1.7 + i * 0.55, 0)); root.add(tick);
    return { root, bg: "#1c3a52", data: { fluid, tick } };
  },
  pose: (t, d) => { const v = lerp(37, 13.7, sm((t - 0.6) / 3.2)); const hgt = 0.4 + ((v - 10) / 30) * 4.4; d.fluid.scale.y = hgt; d.fluid.position.y = -1.9 + hgt / 2;
    return { pos: [lerp(-1.2, -0.6, t / 7.5), 0.3, lerp(7.4, 6.8, t / 7.5)], look: [-0.9, 0.2, 0], fov: 46 }; },
};
// ---- K: the doctors' saying (corridor); L: the helicopter at night, CPR inside; M: the warming machine
const hospital = (o: { bed?: boolean; machine?: boolean } = {}) => {
  const root = new THREE.Group(); root.add(homeRoom(6, 2.8, 5, "#d8e4e6")); root.add(new THREE.HemisphereLight("#f4f8ff", "#4a5a60", 1.3)); const l = new THREE.PointLight("#f0f6ff", 6, 9, 1.3); l.position.set(0, 2.5, 0.5); root.add(l);
  let screen: THREE.Mesh | null = null;
  if (o.bed !== false) { root.add(box(1.0, 0.5, 2.1, toon("#e8ecee"), 0, 0.45, -0.3)); root.add(box(1.0, 0.1, 2.1, toon("#a8b4ba"), 0, 0.18, -0.3)); }
  const mon = box(0.6, 0.45, 0.1, toon("#2a2e32"), 1.1, 1.45, -1.2); root.add(mon); screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), glow("#5af2a0", 0.9)); screen.position.set(1.1, 1.45, -1.14); root.add(noInk(screen));
  if (o.machine) { root.add(box(0.7, 1.3, 0.6, toon("#c8d0d4"), -1.2, 0.65, -0.9)); for (const y of [1.0, 1.15]) { const tb = cyl(0.03, 1.4, toon(y > 1.1 ? "#3a6ab0" : "#b8342a"), -0.7, y, -0.6, 8); tb.rotation.z = Math.PI / 2.4; root.add(tb); } const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), glow("#f2c84a", 1.2)); disp.position.set(-1.2, 1.05, -0.59); root.add(noInk(disp)); }
  return { root, screen };
};
const saying: ShotDef<Record<string, never>> = {
  build: () => { const h = hospital({ bed: false }); return { root: h.root, bg: "#202a2c", data: {} }; },
  pose: (t) => ({ pos: [lerp(-0.6, 0.6, t / 4.3), 1.6, 3], look: [0, 1.4, -2], fov: 44, cInf: 8, focus: 1 }),
};
const heli3: ShotDef<{ h: THREE.Group; st: Streaks }> = {
  build: () => { const s = snowSet(NIGHT); const h = helicopter(); s.root.add(h); const st = new Streaks(600, [80, 30, 40], [0, 20, 0], "#ffffff", 2, 0.5); s.root.add(st.pts); return { root: s.root, bg: NIGHT.fog, fog: s.fog, data: { h, st } }; },
  pose: (t, d) => { d.h.position.set(t * 9 - 20, 22 + Math.sin(t) * 0.5, 0); d.h.rotation.z = -0.08; d.h.getObjectByName("rotor")!.rotation.y = t * 30; d.h.getObjectByName("tail")!.rotation.x = t * 40; d.st.update(t, -12);
    return { pos: [t * 9 - 32, 24, 16], look: [t * 9 - 18, 22, 0], fov: 40 }; },
};
const cpr: ShotDef<{ a: Card; m: Card; lamp: THREE.PointLight }> = {
  build: () => {
    const root = new THREE.Group(); const cab = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 4), toon("#3a4248", { side: THREE.BackSide })); cab.position.y = 1; root.add(cab);
    root.add(new THREE.HemisphereLight("#c8d8e8", "#1a2028", 0.9)); const lamp = new THREE.PointLight("#e8f2ff", 5, 5, 1.2); lamp.position.set(0, 1.8, 0.4); root.add(lamp);
    root.add(box(0.8, 0.15, 2.0, toon("#e8572a"), 0, 0.55, 0)); const a = new Card(ANNA, 1.72); a.mesh.rotation.x = -Math.PI / 2; a.mesh.position.set(0, 0.65, 0.85); root.add(a.mesh);
    const m = new Card(MEDIC, 1.75); m.mesh.position.set(0.55, -0.2, -0.1); root.add(m.mesh); return { root, bg: "#101418", data: { a, m, lamp } };
  },
  pose: (t, d) => { d.a.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }, "#d8e4f0"); const push = Math.abs(Math.sin(t * Math.PI * 1.8));
    d.m.set({ expr: "grim", armL: [70 + push * 15, 70], armR: [70 + push * 15, 70], lookY: 0.9, lean: -18 - push * 6, bust: true }); d.lamp.intensity = 5 + Math.sin(t * 13) * 0.3;
    return { pos: [-0.9, 1.6, 1.4], look: [0.1, 0.8, -0.1], fov: 46, roll: 1.5 * Math.sin(t * 5) }; },
};
const machine: ShotDef<{ a: Card; screen: THREE.Mesh }> = {
  build: () => { const h = hospital({ machine: true }); const a = new Card(ANNA, 1.72); a.mesh.rotation.x = -Math.PI / 2; a.mesh.position.set(0, 0.72, 0.75); h.root.add(a.mesh); return { root: h.root, bg: "#202a2c", data: { a, screen: h.screen! } }; },
  pose: (t, d) => { d.a.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }, new THREE.Color("#c8d8e8").lerp(new THREE.Color("#ffffff"), sm(t / 3))); return { pos: L3([1.8, 1.8, 2.6], [1.2, 1.6, 1.9], sm(t / 3.2)), look: [-0.3, 0.8, -0.4], fov: 44 }; },
};
// ---- N: why the cold saved her (drawn): body temperature falls, the brain's need for oxygen falls with it
const drawCold = (g: CanvasRenderingContext2D, t: number) => {
  const W = 1600, H = 900; g.fillStyle = "#e9eff2"; g.fillRect(0, 0, W, H); g.font = "64px Anton"; g.fillStyle = "#0a0d0d"; g.textAlign = "left";
  const k = sm((t - 0.4) / 3.0);
  const bar = (x: number, label: string, v: number, c: string) => { g.fillStyle = "#0a0d0d"; g.fillText(label, x, 170); g.lineWidth = 8; g.strokeStyle = "#0a0d0d"; g.strokeRect(x, 220, 300, 520); g.fillStyle = c; const h = 520 * v; g.fillRect(x + 4, 220 + 520 - h, 292, h - 4); };
  bar(240, "BODY HEAT", lerp(1, 0.37, k), "#c0392b"); bar(700, "BRAIN'S OXYGEN NEED", lerp(1, 0.12, k), "#3a86b8");
  g.save(); g.translate(1320, 470); g.rotate(t * 0.3); g.strokeStyle = "#3a86b8"; g.lineWidth = 16; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150); g.moveTo(0, -95); g.lineTo(-40, -130); g.moveTo(0, -95); g.lineTo(40, -130); g.stroke(); } g.restore();
  g.globalAlpha = k; g.font = "56px Anton"; g.textAlign = "center"; g.fillStyle = "#0a0d0d"; g.fillText("COLD = THE BRAIN NEEDS ALMOST NO OXYGEN", W / 2, 840); g.globalAlpha = 1;
};
const coldDiagram: ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> = {
  build: () => { const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const root = new THREE.Group(); root.add(noInk(new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))); return { root, bg: "#e9eff2", data: { tex, cv } }; },
  pose: (t, d) => { drawCold(d.cv.getContext("2d")!, t); d.tex.needsUpdate = true; return { pos: [0, 0, lerp(10.4, 9.8, t / 5)], look: [0, 0, 0], fov: 46 }; },
};
// ---- O: in the hospital bed, monitor alive; P: back at work as a doctor
const recovering: ShotDef<{ a: Card; screen: THREE.Mesh }> = {
  build: () => { const h = hospital(); const a = new Card(ANNA, 1.72); a.mesh.position.set(0, 0.12, -0.95); a.mesh.rotation.x = -0.25; h.root.add(a.mesh); h.root.add(box(0.9, 0.3, 0.5, toon("#f6f8fa"), 0, 0.82, -1.25)); h.root.add(box(1.04, 0.2, 1.3, toon("#9ab8d0"), 0, 0.78, 0.2)); return { root: h.root, bg: "#202a2c", data: { a, screen: h.screen! } }; },
  pose: (t, d) => { d.a.set({ expr: t > 2.5 ? "relief" : "shut", armL: [10, 10], armR: [10, 10], bust: true }); (d.screen.material as THREE.MeshBasicMaterial).color.set(new THREE.Color("#5af2a0").multiplyScalar(0.9 + 0.5 * Math.max(0, Math.sin(t * 6)))); return { pos: [1.5, 1.5, 1.9], look: [0, 1.1, -0.8], fov: 42 }; },
};
const backAtWork: ShotDef<{ a: Card }> = {
  build: () => { const h = hospital({ bed: false }); const a = new Card(DOCW, 1.72); a.mesh.position.set(-0.3, 0, 0.3); h.root.add(a.mesh); return { root: h.root, bg: "#202a2c", data: { a } }; },
  pose: (t, d) => { d.a.set({ expr: "relief", armL: [20, 60], armR: [8, 10], lookX: 0.4 }); return { pos: L3([0.6, 1.5, 3.2], [0.2, 1.45, 2.4], sm(t / 5)), look: [-0.3, 1.3, 0.3], fov: 42, cInf: 4, focus: 2.3 }; },
};

export const C3_SHOTS: S[] = [
  { a: 431.0, b: 435.6, def: title3 },
  { a: 435.6, b: 440.6, def: skiing },
  { a: 440.6, b: 443.3, def: tumble },
  { a: 443.3, b: 448.0, def: mapNorway },
  { a: 448.0, b: 452.1, def: annaClose },
  { a: 452.1, b: 458.8, def: throughIce },
  { a: 458.8, b: 466.4, def: boots },
  { a: 466.4, b: 473.1, def: underIce(false) },
  { a: 473.1, b: 475.1, def: underIce(true) },
  { a: 475.1, b: 477.3, def: ecg("stop") },
  { a: 477.3, b: 485.4, def: cutOut },
  { a: 485.4, b: 492.9, def: thermo },
  { a: 492.9, b: 497.2, def: saying },
  { a: 497.2, b: 501.8, def: heli3 },
  { a: 501.8, b: 504.8, def: cpr },
  { a: 504.8, b: 508.0, def: machine },
  { a: 508.0, b: 512.5, def: machine },
  { a: 512.5, b: 517.6, def: coldDiagram },
  { a: 517.6, b: 521.3, def: ecg("back") },
  { a: 521.3, b: 525.9, def: recovering },
  { a: 525.9, b: 531.0, def: backAtWork },
];
const c3Overlays = (T: number) => <>
  <ChapterCard T={T} a={431.3} b={435.5} num="#3" title="THE HEART THAT STOPPED UNDER THE ICE" />
  <Caption T={T} a={438.8} b={440.5} text="A PERFECT DAY" pos="tl" />
  <Caption T={T} a={443.5} b={447.9} text="MAY 1999" sub="NORTHERN NORWAY" pos="tl" />
  <Caption T={T} a={448.2} b={452.0} text="ANNA BÅGENHOLM" sub="A YOUNG DOCTOR FROM SWEDEN" pos="bl" />
  <Caption T={T} a={454.5} b={458.7} text="THROUGH THE ICE" sub="HEAD FIRST" pos="tl" />
  <Caption T={T} a={459.0} b={462.7} text="FRIENDS GRAB HER BOOTS" pos="tl" />
  <Caption T={T} a={462.9} b={466.3} text="THE ICE IS TOO THICK" pos="tl" />
  <Caption T={T} a={466.6} b={470.6} text="A POCKET OF AIR" pos="tl" />
  <Counter T={T} a={470.8} b={472.6} until={473.0} from={0} to={40} unit=" MINUTES" prefix="ABOUT " pos="tl" sub="FIGHTING UNDER THE ICE" />
  <Caption T={T} a={475.3} b={477.2} text="HER HEART STOPS" pos="tl" />
  <Counter T={T} a={477.5} b={480.5} until={481.2} from={0} to={80} unit=" MINUTES" prefix="ABOUT " pos="tl" sub="BEFORE THEY CUT HER OUT" />
  <Caption T={T} a={481.4} b={485.3} text="NOT BREATHING" sub="NO PULSE" pos="tl" />
  <Counter T={T} a={486.0} b={489.4} until={492.7} from={37} to={13.7} decimals={1} unit="°C" pos="tr" sub="HER BODY TEMPERATURE" />
  <Caption T={T} a={489.7} b={492.7} text="NORMAL: ABOUT 37°C" pos="bl" />
  <QuoteCard T={T} a={493.1} b={497.0} text="You're not dead until you're warm and dead." who="A SAYING AMONG DOCTORS" />
  <Caption T={T} a={497.4} b={501.6} text="THEY DON'T GIVE UP" pos="tl" />
  <Caption T={T} a={502.0} b={504.7} text="CPR THE WHOLE WAY" pos="tl" />
  <Caption T={T} a={505.0} b={507.9} text="A MACHINE WARMS HER BLOOD" sub="LITTLE BY LITTLE" pos="tl" />
  <TwistCard T={T} a={508.1} b={509.6} />
  <Caption T={T} a={509.8} b={512.4} text="THE COLD SAVED HER" pos="tl" />
  <Caption T={T} a={517.8} b={521.2} text="HOURS LATER" sub="HER HEART BEATS AGAIN" pos="tl" />
  <Caption T={T} a={521.5} b={525.8} text="13.7°C" sub="THE LOWEST AN ADULT HAD EVER SURVIVED" pos="tl" />
  <Caption T={T} a={526.1} b={528.4} text="SHE WOKE 10 DAYS LATER" pos="tl" />
  <Caption T={T} a={528.5} b={530.9} text="BACK AT WORK AS A DOCTOR" pos="bl" />
</>;
export const Ch3: React.FC = () => <Chapter start={C3.start} end={C3.end} shots={C3_SHOTS} wipes={[443.3, 466.4, 485.4, 508.0, 521.3]} overlays={c3Overlays} />;
