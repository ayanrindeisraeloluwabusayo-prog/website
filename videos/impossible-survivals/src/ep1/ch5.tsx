// Number 5: Left for Dead on Everest (Beck Weathers, May 1996). Times are in the first voice take's seconds (see timeline.ts).
import { SurvivalFile } from "../w/files";
import React from "react";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look, Pose } from "../w/gn";
import { Specks, toon, table } from "../w/kit3d";
import { Streaks, desertSky, helicopter, sunDisc } from "../w/desert";
import { domeTent, homeRoom, phone, plume, range, snowField, snowH } from "../w/snow";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, Counter, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";

export const C5 = { start: 231.2, end: 314.6 };
export const BECK: Look = { skin: "#e8b898", hair: "#8a7a6a", shirt: "#2f5fa8", shorts: "#1d2430", rim: "#dfe9ff", light: 1, hairStyle: "hood", cap: "#2f5fa8", glasses: true };
const BECK_F: Look = { ...BECK, frost: true, glasses: false };
const MATES: Look[] = [
  { skin: "#e2b48c", hair: "#3a2a1e", shirt: "#e8a22a", shorts: "#1d2430", rim: "#dfe9ff", light: -1, hairStyle: "hood", cap: "#e8a22a", glasses: true },
  { skin: "#c98d5e", hair: "#1a1a1a", shirt: "#c0392b", shorts: "#1d2430", rim: "#dfe9ff", light: 1, hairStyle: "hood", cap: "#c0392b", glasses: true },
  { skin: "#f0c8a0", hair: "#c9a24a", shirt: "#4e7d5b", shorts: "#1d2430", rim: "#dfe9ff", light: -1, hairStyle: "hood", cap: "#4e7d5b" },
];
const WIFE: Look = { skin: "#efc6a8", hair: "#7a5a3a", shirt: "#8a4a6a", shorts: "#3a3a4a", rim: "#ffe2b8", light: 1, hairStyle: "long" };
const KIDS: Look[] = [{ skin: "#efc6a8", hair: "#a87a4a", shirt: "#4a8ac0", shorts: "#2a3346", rim: "#ffe2b8", light: -1 }, { skin: "#efc6a8", hair: "#6a4a2a", shirt: "#e8c45a", shorts: "#2a3346", rim: "#ffe2b8", light: 1, hairStyle: "long" }];
const PILOT: Look = { skin: "#b8845a", hair: "#111", shirt: "#4a5a3a", shorts: "#3a4a2e", rim: "#dfe9ff", light: -1, hairStyle: "cap", cap: "#3a4a2e" };
const DOC: Look = { skin: "#e8b898", hair: "#8a7a6a", shirt: "#f2f2ee", shorts: "#2a3346", rim: "#e8f0ff", light: 1, glasses: true, stumpR: true };

type Sky = { top: string; low: string; sun: [number, number, number]; sunCol: string; hemi: [string, string, number]; fog: string; near: number; far: number; key: number };
const BLUE: Sky = { top: "#2a5fa8", low: "#cfe0f0", sun: [60, 120, -80], sunCol: "#fff8ee", hemi: ["#d8e8f8", "#6a7890", 1.2], fog: "#d8e6f2", near: 120, far: 600, key: 2.4 };
const STORM: Sky = { top: "#3a4250", low: "#8a96a4", sun: [40, 80, -60], sunCol: "#c8d4e0", hemi: ["#a8b8c8", "#3a4250", 1.0], fog: "#8a96a4", near: 4, far: 60, key: 0.8 };
const GOLD: Sky = { top: "#2c3a6a", low: "#f0b080", sun: [-180, 22, -260], sunCol: "#ffc890", hemi: ["#b8b0c8", "#4a4a5a", 1.0], fog: "#e0b8a0", near: 100, far: 600, key: 2.2 };
function snowSet(sky: Sky, o: { peaks?: boolean } = {}) {
  const root = new THREE.Group(); root.add(snowField());
  root.add(desertSky(sky.top, sky.low)); if (o.peaks !== false) { root.add(range()); root.add(plume()); }
  root.add(new THREE.HemisphereLight(...sky.hemi)); const key = new THREE.DirectionalLight(sky.sunCol, sky.key); key.position.set(...sky.sun); root.add(key);
  return { root, key, fog: new THREE.Fog(sky.fog, sky.near, sky.far) };
}
const onSnow = (c: THREE.Object3D, x: number, z: number, lift = 0) => c.position.set(x, snowH(x, z) + lift, z);
const WALK_A: Pose = { expr: "grim", armL: [12, 20], armR: [4, 10], legL: [12, 20], legR: [-3, 4], lean: 4 };
const WALK_B: Pose = { expr: "grim", armL: [4, 10], armR: [12, 20], legL: [-3, 4], legR: [12, 20], lean: 4 };
const walk = (t: number, e: Pose["expr"] = "grim", rate = 2) => ({ ...(Math.floor(t * rate) % 2 ? WALK_A : WALK_B), expr: e });
const snowfall = (n = 2500, sz = 3) => new Specks(n, [40, 20, 40], [0, 6, 0], "#ffffff", sz, 0.85);
/** a card lying flat on the snow, head toward -z */
const lie = (c: Card, x: number, z: number) => { c.mesh.rotation.set(-Math.PI / 2, 0, 0); onSnow(c.mesh, x, z, 0.08); };
/** drifts, rocks poking through and a trail of boot prints around the spot where he lies */
const surroundings = (root: THREE.Group) => {
  const w = toon("#eef2f6"), r = toon("#4a505c"), pr = toon("#b8c6d4");
  for (let i = 0; i < 9; i++) { const x = ((i * 0.618) % 1) * 6 - 3, z = ((i * 0.414) % 1) * 5 - 3.6; if (Math.abs(x) < 2.2 && z > -3.2 && z < 1.2) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (i % 3) * 0.3, 12, 8), w); m.scale.set(1.4, 0.3, 1); onSnow(m, x, z, 0); root.add(m); }
  for (let i = 0; i < 5; i++) { const x = ((i * 0.73) % 1) * 7 - 3.5, z = ((i * 0.37) % 1) * 5 - 3.5; if (Math.abs(x) < 0.9) continue; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + (i % 2) * 0.2, 0), r); onSnow(m, x, z, 0.05); m.rotation.set(i, i * 2, 0); root.add(m); }
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), pr); m.scale.set(0.7, 1.4, 1); m.rotation.x = -Math.PI / 2; onSnow(m, 1.2 + (i % 2) * 0.25 + i * 0.08, 1.5 - i * 0.45, 0.02); root.add(m); }
};

// ---- A: title, the summit at golden hour, snow streaming off the top
const title5: ShotDef<Record<string, never>> = {
  build: () => { const s = snowSet(GOLD); const sun = sunDisc("#ffd8a0", 2.2, 14); sun.position.set(-220, 30, -330); sun.lookAt(0, 0, 0); s.root.add(sun); return { root: s.root, bg: GOLD.fog, fog: s.fog, data: {} }; },
  pose: (t) => ({ pos: [lerp(-20, 10, t / 4.5), lerp(12, 20, t / 4.5), 60], look: [0, 70, -300], fov: 34 }),
};
// ---- B: lying in the snow (top-down, snow falling); C: two climbers stand over him and decide
const lying: ShotDef<{ b: Card; sp: Specks }> = {
  build: () => { const s = snowSet(STORM, { peaks: false }); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh); lie(b, 0, 0); surroundings(s.root); const sp = snowfall(); s.root.add(sp.pts); return { root: s.root, bg: STORM.fog, fog: s.fog, data: { b, sp } }; },
  pose: (t, d) => { d.b.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }); d.sp.update(t, -0.25, 0.6, 20); const k = sm(t / 5); return { pos: [0.2, lerp(2.2, 4.0, k), snowH(0, -1) - 1.0], look: [0, snowH(0, -1), -1.0], fov: 44, roll: lerp(8, 0, k) }; },
};
const decide: ShotDef<{ b: Card; m: Card[]; sp: Specks }> = {
  build: () => {
    const s = snowSet(STORM, { peaks: false }); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh); lie(b, 0, 0); surroundings(s.root);
    const m = MATES.slice(0, 2).map((L) => { const c = new Card(L, 1.78); s.root.add(c.mesh); return c; });
    const sp = snowfall(); s.root.add(sp.pts); return { root: s.root, bg: STORM.fog, fog: s.fog, data: { b, m, sp } };
  },
  pose: (t, d) => {
    d.b.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }); d.sp.update(t, -0.25, 0.6, 20);
    d.m.forEach((c, i) => { c.set({ expr: "worried", armL: [8, 10], armR: [i ? 8 : 40, i ? 10 : 70], lookY: 1, lookX: i ? -0.5 : 0.5, tilt: (i ? -1 : 1) * 6 * Math.sin(t * 2.2) }); onSnow(c.mesh, i ? 1.2 : -1.1, -0.9 + i * 0.3); c.mesh.rotation.y = i ? -0.35 : 0.35; });
    return { pos: L3([0.4, snowH(0, 4) + 0.5, 4.2], [0.2, snowH(0, 3) + 0.4, 3.2], sm(t / 4)), look: [0, snowH(0, -0.5) + 1.0, -0.5], fov: 46, cInf: 4, focus: 3.6 };
  },
};
// ---- D: the map
const mapNepal = mapShot({ region: "nepal", highlight: ["Nepal"], labels: [["NEPAL", 84.2, 28.4, 110], ["INDIA", 82, 25.6, 80], ["CHINA", 88, 31.5, 80], ["MOUNT EVEREST", 86.9, 28.75, 46]], pin: [86.925, 27.988], height: 18 });
// ---- E: the team climbing a ridge, roped in a line
const climb: ShotDef<{ c: Card[] }> = {
  build: () => { const s = snowSet(BLUE); const c = [BECK, ...MATES].map((L) => { const k = new Card(L, 1.78); s.root.add(k.mesh); return k; }); return { root: s.root, bg: BLUE.fog, fog: s.fog, data: { c } }; },
  pose: (t, d) => {
    d.c.forEach((k, i) => { k.set(walk(t + i * 0.25, i === 0 ? "worried" : "grim")); onSnow(k.mesh, -4 + i * 2.2 + t * 0.25, -i * 1.6 - t * 0.3); k.mesh.rotation.y = 0.45; });
    return { pos: [3.2, snowH(3, 3.5) + 1.5, 3.8], look: [-1.2, snowH(0, -2) + 1.2, -2.5], fov: 44, cInf: 3, focus: 5.5 };
  },
};
// ---- F: he waits alone, eyesight failing (focus drifts away from him), the team goes on up
const waits: ShotDef<{ b: Card; c: Card[] }> = {
  build: () => { const s = snowSet(BLUE); const b = new Card(BECK, 1.78); s.root.add(b.mesh); const c = MATES.map((L) => { const k = new Card(L, 1.78); s.root.add(k.mesh); return k; }); return { root: s.root, bg: BLUE.fog, fog: s.fog, data: { b, c } }; },
  pose: (t, d) => {
    d.b.set({ expr: t > 3 ? "worried" : "grim", armL: [30, 60], armR: [8, 10], lookX: -0.4, lookY: -0.3, bust: true }); onSnow(d.b.mesh, 1.2, 1.5, -0.35);
    d.c.forEach((k, i) => { k.set(walk(t + i * 0.3)); onSnow(k.mesh, -2 + i * 0.9 - t * 0.2, -8 - i * 1.5 - t * 1.2); k.mesh.rotation.y = 0.3; });
    const blur = sm((t - 2.4) / 2.5);
    return { pos: [2.6, snowH(2.6, 4.2) + 1.25, 4.2], look: [0.2, snowH(0, -3) + 1.1, -3], fov: 44, cInf: 4 + blur * 18, focus: lerp(3.0, 0.6, blur) };
  },
};
// ---- G: the storm: whiteout, he hunches down
const storm5: ShotDef<{ b: Card; st: Streaks; sp: Specks }> = {
  build: () => {
    const s = snowSet(STORM, { peaks: false }); const b = new Card(BECK, 1.78); s.root.add(b.mesh);
    const st = new Streaks(3500, [60, 12, 30], [0, 3, 0], "#f2f6fa", 2.6, 0.75); s.root.add(st.pts); const sp = snowfall(3000, 4); s.root.add(sp.pts);
    return { root: s.root, bg: STORM.fog, fog: s.fog, data: { b, st, sp } };
  },
  pose: (t, d) => {
    d.st.update(t, 22); d.sp.update(t, -0.2, 2.0, 20);
    d.b.set({ expr: t > 4 ? "shut" : "worried", armL: [60, 140], armR: [60, 140], lookY: 0.6, lean: 18, bust: true, tilt: 3 * Math.sin(t * 9) }); onSnow(d.b.mesh, 0, 0, -0.5);
    return { pos: [lerp(2.4, 1.6, t / 7.6), snowH(0, 2.5) + 1.0, 2.5], look: [0, snowH(0, 0) + 0.7, 0], fov: 46, roll: 2 * Math.sin(t * 3.1) };
  },
};
// ---- H: morning: half buried, frozen; the rescuers turn and walk away
const morning: ShotDef<{ b: Card; m: Card[]; drift: THREE.Mesh }> = {
  build: () => {
    const s = snowSet(BLUE); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh); lie(b, 0, 0); surroundings(s.root);
    const drift = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10), toon("#eef2f6")); drift.scale.set(0.55, 0.16, 0.55); drift.position.set(0.05, snowH(0, -0.25) + 0.05, -0.22); s.root.add(drift);
    const m = MATES.slice(0, 2).map((L) => { const c = new Card(L, 1.78); s.root.add(c.mesh); return c; });
    return { root: s.root, bg: BLUE.fog, fog: s.fog, data: { b, m, drift } };
  },
  pose: (t, d) => {
    d.b.set({ expr: "shut", armL: [10, 10], armR: [10, 10] }, "#d8e4f0");
    d.m.forEach((c, i) => { const go = sm((t - 1.2) / 5); c.set(go > 0.02 ? walk(t + i * 0.4, "grim") : { expr: "grim", armL: [8, 10], armR: [8, 10], lookY: 1 }); onSnow(c.mesh, (i ? 1.4 : -1.2) + go * (i ? 2.5 : 1.8), -1.2 - go * 9); c.mesh.rotation.y = go > 0.02 ? Math.PI : 0; });
    return { pos: [3.2, snowH(3.2, 3) + 1.3, 3], look: [0, snowH(0, -2) + 0.6, -2], fov: 44 };
  },
};
// ---- I: at home in Texas, the phone call
const phoneCall: ShotDef<{ w: Card; ph: THREE.Group }> = {
  build: () => {
    const root = new THREE.Group(); root.add(homeRoom()); root.add(new THREE.HemisphereLight("#fff4e6", "#6a5a4a", 1.2));
    const l = new THREE.PointLight("#ffe8c8", 6, 8, 1.3); l.position.set(0.5, 2.3, 1); root.add(l); const tb = table(); tb.position.set(0.9, 0, -0.7); root.add(tb);
    const w = new Card(WIFE, 1.7); w.mesh.position.set(0, 0, 0.2); root.add(w.mesh); const ph = phone(); root.add(ph);
    return { root, bg: "#2a2018", data: { w, ph } };
  },
  pose: (t, d) => {
    const hit = t > 2.4; d.w.set({ expr: hit ? "worried" : "neutral", armL: hit ? [140, 150] : [8, 10], armR: [150, 110], lookX: -0.3, tilt: hit ? -4 : 0 });
    d.ph.position.set(0.17, 1.47, 0.24); d.ph.rotation.z = 0.3;
    return { pos: L3([0.9, 1.45, 2.6], [0.35, 1.5, 1.6], sm((t - 2.2) / 2.2)), look: [0.05, 1.42, 0.2], fov: 42, cInf: 6, focus: 1.6 };
  },
};
// ---- J: his eyes open (close-up in the snow); K: frostbitten face, he looks at his hands
const eyesOpen: ShotDef<{ b: Card; sp: Specks }> = {
  build: () => { const s = snowSet(GOLD, { peaks: false }); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh); lie(b, 0, 0); const sp = snowfall(500, 2); s.root.add(sp.pts); return { root: s.root, bg: GOLD.fog, fog: s.fog, data: { b, sp } }; },
  pose: (t, d) => { d.sp.update(t, -0.1, 0.4, 20); d.b.set({ expr: t > 2.1 ? "worried" : "shut", armL: [10, 10], armR: [10, 10], lookY: -0.4 }, "#f0e8e0"); const y = snowH(0, -1.55);
    return { pos: [0.05, y + lerp(0.75, 0.55, sm(t / 4)), -1.42], look: [0, y, -1.56], fov: 40 }; },
};
const hands: ShotDef<{ b: Card }> = {
  build: () => { const s = snowSet(GOLD); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh); return { root: s.root, bg: GOLD.fog, fog: s.fog, data: { b } }; },
  pose: (t, d) => { d.b.set({ expr: "worried", armL: [80, 120], armR: [80, 120], lookY: 0.8, bust: true }); onSnow(d.b.mesh, 0, 0, -0.4);
    return { pos: L3([0.4, snowH(0, 1.6) + 1.15, 1.6], [0.25, snowH(0, 1.1) + 1.15, 1.1], sm(t / 4.6)), look: [0, snowH(0, 0) + 1.05, 0], fov: 40, cInf: 6, focus: 1.3 }; },
};
// ---- L: he stands and walks into camp, alone, wind behind him
const walkIn: ShotDef<{ b: Card; tents: THREE.Group; st: Streaks }> = {
  build: () => {
    const s = snowSet(GOLD); const b = new Card(BECK_F, 1.78); s.root.add(b.mesh);
    const tents = new THREE.Group(); ["#e8a22a", "#c0392b", "#e8a22a", "#4e7d5b"].forEach((c, i) => { const tt = domeTent(c); onSnow(tt, -3 + i * 2.2, -14 - (i % 2) * 2); tents.add(tt); }); s.root.add(tents);
    const st = new Streaks(1200, [50, 6, 30], [0, 1.5, -5], "#f6f8fa", 2, 0.5); s.root.add(st.pts);
    return { root: s.root, bg: GOLD.fog, fog: s.fog, data: { b, tents, st } };
  },
  pose: (t, d) => {
    d.st.update(t, 10); const up = sm(t / 1.2);
    d.b.set(up < 1 ? { expr: "grim", armL: [30, 40], armR: [30, 40], lean: 25 * (1 - up) } : walk(t, "grim", 1.6)); onSnow(d.b.mesh, 0.5, 2 - Math.max(0, t - 1.2) * 0.8, -0.9 * (1 - up));
    d.b.mesh.rotation.y = Math.PI;
    return { pos: [1.8, snowH(2, 6) + 1.4, 6], look: [0, snowH(0, -6) + 1.1, -6], fov: 40 };
  },
};
// ---- M: inside the tent at night: wrapped in sleeping bags, teammates in head-torch light
const camp: ShotDef<{ b: Card; m: Card[]; lamp: THREE.PointLight }> = {
  build: () => {
    const root = new THREE.Group(); const tt = domeTent("#e8a22a"); tt.scale.set(3, 2.6, 3); tt.position.z = -0.6; root.add(tt);
    root.add(new THREE.HemisphereLight("#ffcf8a", "#3a2a1a", 0.9)); const lamp = new THREE.PointLight("#ffe0a8", 8, 6, 1.2); lamp.position.set(0.8, 1.4, 1.2); root.add(lamp);
    root.add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.04, 6), toon("#3a3226")));
    const b = new Card(BECK_F, 1.7); b.mesh.position.set(0, -0.3, 0); root.add(b.mesh);
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.35, 6, 14), toon("#c0392b")); bag.scale.set(1.15, 0.8, 0.75); bag.position.set(0, 0.2, 0.12); root.add(bag);
    const bag2 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 18), toon("#2f5fa8")); bag2.rotation.x = Math.PI / 2; bag2.scale.set(1.15, 0.9, 1); bag2.position.set(0, 0.5, 0.06); root.add(bag2);
    
    const m = MATES.slice(0, 2).map((L, i) => { const c = new Card(L, 1.7); c.mesh.position.set(i ? -0.95 : 0.95, -0.5, 0.45); root.add(c.mesh); return c; });
    return { root, bg: "#140c06", data: { b, m, lamp } };
  },
  pose: (t, d) => {
    d.b.set({ expr: "shut", armL: [8, 10], armR: [8, 10], bust: true }); d.lamp.intensity = 8 + 0.6 * Math.sin(t * 7);
    d.m.forEach((c, i) => c.set({ expr: i ? "worried" : "relief", armL: i ? [8, 10] : [60, 80], armR: i ? [60, 80] : [8, 10], lookX: i ? 1 : -1, bust: true }));
    return { pos: L3([0.3, 1.0, 2.8], [0.1, 0.95, 2.1], sm(t / 6.9)), look: [0, 0.75, 0], fov: 46, cInf: 6, focus: 2.1 };
  },
};
// ---- N: the helicopter climbs into thin air and lands on the snow
const heli5: ShotDef<{ h: THREE.Group; c: Card[]; sp: Specks }> = {
  build: () => {
    const s = snowSet(BLUE); const h = helicopter(); h.scale.setScalar(0.5); s.root.add(h);
    const pilot = new Card(PILOT, 0.9); pilot.mesh.position.set(1.0, -0.4, 0); h.add(pilot.mesh); pilot.set({ expr: "grim", armL: [40, 60], armR: [40, 60], bust: true });
    const c = [BECK_F, MATES[0]].map((L) => { const k = new Card(L, 1.78); s.root.add(k.mesh); return k; });
    const sp = new Specks(1500, [10, 3, 10], [0, 1, -6], "#ffffff", 3, 0.0); s.root.add(sp.pts);
    return { root: s.root, bg: BLUE.fog, fog: s.fog, data: { h, c, sp } };
  },
  pose: (t, d) => {
    const land = sm((t - 1) / 5.5); const x = lerp(-40, 0, land), y = lerp(18, snowH(0, -6) + 0.8, land);
    d.h.position.set(x, y, -6); d.h.rotation.z = 0.15 * (1 - land); d.h.getObjectByName("rotor")!.rotation.y = t * 30; d.h.getObjectByName("tail")!.rotation.x = t * 40;
    (d.sp.pts.material as THREE.PointsMaterial).opacity = 0.8 * sm((t - 4.5) / 1); d.sp.update(t, 0.6, 1.5, 4);
    d.c.forEach((k, i) => { k.set({ expr: i ? "relief" : "shut", armL: [i ? 150 : 8, 10], armR: [8, 10], lookX: -1 }); onSnow(k.mesh, 4 + i * 1.2, -2 + i * 0.6); });
    return { pos: [10, snowH(10, 8) + lerp(4, 2, land), 8], look: [lerp(-14, 0, land), lerp(y + 2, snowH(0, -5) + 1.4, land), -5], fov: 40 };
  },
};
// ---- O: home with his family; P: back at work as a doctor
const family: ShotDef<{ b: Card; w: Card; k: Card[] }> = {
  build: () => {
    const root = new THREE.Group(); root.add(homeRoom()); root.add(new THREE.HemisphereLight("#fff4e6", "#6a5a4a", 1.3)); const l = new THREE.PointLight("#ffe8c8", 5, 8, 1.3); l.position.set(0, 2.3, 1.2); root.add(l);
    const b = new Card({ ...BECK, hairStyle: undefined, glasses: true, shirt: "#5a7a9a", stumpR: true }, 1.8), w = new Card(WIFE, 1.7); const k = KIDS.map((L) => new Card(L, 1.25));
    b.mesh.position.set(-0.35, 0, 0.3); w.mesh.position.set(0.35, 0, 0.25); k[0].mesh.position.set(-0.95, 0, 0.5); k[1].mesh.position.set(0.95, 0, 0.5); root.add(b.mesh, w.mesh, ...k.map((c) => c.mesh));
    return { root, bg: "#2a2018", data: { b, w, k } };
  },
  pose: (t, d) => {
    d.b.set({ expr: "relief", armL: [40, 20], armR: [30, 10], lookX: 0.4 }); d.w.set({ expr: "relief", armL: [45, 20], armR: [8, 10], lookX: -0.5 });
    d.k.forEach((c, i) => c.set({ expr: "relief", armL: [i ? 8 : 40, 10], armR: [i ? 40 : 8, 10], lookY: -0.5, lookX: i ? -1 : 1 }));
    return { pos: L3([0, 1.35, 3.4], [0, 1.3, 2.7], sm(t / 5.5)), look: [0, 1.1, 0.3], fov: 44, cInf: 4, focus: 2.6 };
  },
};
const doctor: ShotDef<{ b: Card }> = {
  build: () => {
    const root = new THREE.Group(); root.add(homeRoom(5, 2.7, 4, "#dfe8ea")); root.add(new THREE.HemisphereLight("#f4f8ff", "#5a6a70", 1.4));
    const tb = table(); tb.position.set(0.8, 0, -0.6); root.add(tb); const b = new Card(DOC, 1.8); b.mesh.position.set(-0.3, 0, 0.2); root.add(b.mesh);
    return { root, bg: "#202a2c", data: { b } };
  },
  pose: (t, d) => { d.b.set({ expr: "relief", armL: [20, 60], armR: [8, 10], lookX: 0.4 }); return { pos: L3([0.5, 1.5, 3], [0.2, 1.45, 2.3], sm(t / 2.8)), look: [-0.2, 1.3, 0.2], fov: 42, cInf: 4, focus: 2.2 }; },
};

export const C5_SHOTS: S[] = [
  { a: 231.2, b: 235.7, def: title5 },
  { a: 235.7, b: 240.5, def: lying },
  { a: 240.5, b: 244.3, def: decide },
  { a: 244.3, b: 246.7, def: mapNepal },
  { a: 246.7, b: 251.2, def: climb },
  { a: 251.2, b: 257.7, def: waits },
  { a: 257.7, b: 265.3, def: storm5 },
  { a: 265.3, b: 272.1, def: morning },
  { a: 272.1, b: 276.8, def: phoneCall },
  { a: 276.8, b: 281.2, def: eyesOpen },
  { a: 281.2, b: 285.9, def: hands },
  { a: 285.9, b: 290.5, def: walkIn },
  { a: 290.5, b: 297.4, def: camp },
  { a: 297.4, b: 306.4, def: heli5 },
  { a: 306.4, b: 311.9, def: family },
  { a: 311.9, b: 314.6, def: doctor },
];
const c5Overlays = (T: number) => <>
  <SurvivalFile T={T} a={310.2} b={314.4} i={2} />
  <ChapterCard T={T} a={231.5} b={235.6} num="#5" title="LEFT FOR DEAD ON EVEREST" />
  <Caption T={T} a={244.4} b={246.6} text="MAY 1996" pos="tl" />
  <Caption T={T} a={246.9} b={251.0} text="BECK WEATHERS" sub="A DOCTOR FROM TEXAS" pos="bl" />
  <Caption T={T} a={253.0} b={257.5} text="HIS EYESIGHT FAILED" sub="HE WAITED FOR HIS TEAM" pos="tl" />
  <Caption T={T} a={257.9} b={260.0} text="A HUGE STORM" pos="tl" />
  <Caption T={T} a={260.1} b={262.8} text="8 CLIMBERS DIED" pos="tl" />
  <Caption T={T} a={263.0} b={265.2} text="ALL NIGHT IN THE STORM" pos="tl" />
  <Caption T={T} a={266.0} b={272.0} text="THEY LEFT HIM" sub="BEYOND HELP, THEY THOUGHT" pos="tr" />
  <Caption T={T} a={272.4} b={276.7} text="AT HOME IN TEXAS" sub="SHE'S TOLD HE'S DEAD" pos="tl" />
  <TwistCard T={T} a={276.9} b={278.4} />
  <Caption T={T} a={281.4} b={285.8} text="SEVERE FROSTBITE" pos="tl" />
  <Caption T={T} a={287.0} b={290.4} text="HE WALKED INTO CAMP" sub="ALL BY HIMSELF" pos="tr" />
  <Caption T={T} a={298.0} b={301.6} text="A NEPALESE ARMY HELICOPTER" pos="tl" />
  <Counter T={T} a={301.8} b={304.0} until={306.2} from={0} to={6000} unit=" M UP" prefix="ABOUT " pos="tl" sub="ONE OF THE HIGHEST RESCUES EVER" />
  <Caption T={T} a={306.6} b={309.4} text="HE LOST HIS RIGHT HAND" pos="tl" />
  <Caption T={T} a={312.0} b={314.5} text="BACK TO WORK AS A DOCTOR" pos="bl" />
</>;
export const Ch5: React.FC = () => <Chapter start={C5.start} end={C5.end} shots={C5_SHOTS} wipes={[244.3, 257.7, 272.1, 290.5, 306.4]} overlays={c5Overlays} />;
