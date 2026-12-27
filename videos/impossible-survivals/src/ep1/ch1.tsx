// Number 1: The Man Who Survived Two Atomic Bombs (Tsutomu Yamaguchi, August 1945). Times are in the first voice take's seconds.
// Nothing graphic: the bombs are seen from kilometres away, the hurt shown only as bandages.
import { SurvivalFile } from "../w/files";
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look } from "../w/gn";
import { Specks, box, glow, noInk, toon } from "../w/kit3d";
import { Streaks, desertSky } from "../w/desert";
import { homeRoom } from "../w/snow";
import { blastRing, bombCloud, crane, desk, ground, hills, hull, lectern, rails, steam, town, train, updateCloud, updateSteam } from "../w/town";
import { mapShot } from "../w/maps";
import { L3, lerp, sm } from "./sets1";
import { Caption, ChapterCard, Counter, TwistCard } from "./overlays";
import { Chapter, S } from "./chapter";
import { mdCert, mdTwoCities } from "../w/md";

export const C1 = { start: 635.2, end: 718.1 };
export const TOM: Look = { skin: "#e8c49c", hair: "#1a1612", shirt: "#eeeae0", shorts: "#3a3f4a", rim: "#fff2d8", light: 1, hairStyle: "short" };
const TOM_B: Look = { ...TOM, bandage: true, shirt: "#e4ded0" };
const TOM_OLD: Look = { ...TOM, hair: "#d8d4cc", glasses: true, shirt: "#3a4252", shorts: "#2a2e36" };
const BOSS: Look = { skin: "#e2bc94", hair: "#2a2622", shirt: "#3a3a40", shorts: "#2a2a30", rim: "#fff2d8", light: -1, hairStyle: "short", glasses: true };
const CROWD: Look[] = ["#4a5a7a", "#7a4a3a", "#3a5a4a", "#6a6a6a"].map((c, i) => ({ skin: ["#e8c49c", "#d8a880", "#f0d0b0", "#c8946c"][i], hair: ["#1a1612", "#4a3a2a", "#2a2018", "#8a8a8a"][i], shirt: c, shorts: "#2a2e36", rim: "#fff2d8", light: (i % 2 ? 1 : -1) as 1 | -1, hairStyle: i === 2 ? "long" : "short" }));

type Sky = { top: string; low: string; hemi: [string, string, number]; key: [string, number]; fog: string };
const SUMMER: Sky = { top: "#3a7ac0", low: "#e8eef0", hemi: ["#eaf2f8", "#6a6a4a", 1.25], key: ["#fff6e0", 2.6], fog: "#dfe8ec" };
const HAZE: Sky = { top: "#8a8a7a", low: "#d8c8a8", hemi: ["#e0d0b0", "#4a4030", 1.0], key: ["#f2d8a8", 1.6], fog: "#cbb898" };
function citySet(sky: Sky, o: { yard?: boolean } = {}) {
  const root = new THREE.Group(); root.add(ground()); root.add(desertSky(sky.top, sky.low)); root.add(hills()); root.add(town());
  if (o.yard) { const c = crane(); c.position.set(-30, 0, -150); root.add(c); const c2 = crane(22); c2.position.set(25, 0, -170); c2.rotation.y = Math.PI; root.add(c2); const h = hull(); h.position.set(-10, 0, -160); root.add(h); }
  root.add(new THREE.HemisphereLight(...sky.hemi)); const k = new THREE.DirectionalLight(...sky.key); k.position.set(40, 80, 30); root.add(k);
  return { root, fog: new THREE.Fog(sky.fog, 60, 420) };
}
const walkPose = (t: number, expr: "neutral" | "worried" | "grim" | "relief" = "neutral") => { const s = Math.sin(t * 5.5); return { expr, armL: [18 * s, 10] as [number, number], armR: [10 - 18 * s, 50] as [number, number], legL: [16 * s, 4] as [number, number], legR: [-16 * s, 4] as [number, number] }; };
/** a briefcase in his right hand */
const briefcase = () => box(0.4, 0.3, 0.1, toon("#5a3a22"), 0.34, 0.5, 0.06);

// ---- A: title over the town at dawn; B: business trip, last day (walking down the street)
const title1: ShotDef<Record<string, never>> = {
  build: () => { const s = citySet(SUMMER, { yard: true }); return { root: s.root, bg: SUMMER.fog, fog: s.fog, data: {} }; },
  pose: (t) => ({ pos: [lerp(-6, 4, t / 4.9), 22, 40], look: [0, 6, -120], fov: 40 }),
};
const streetWalk = (o: { yard?: boolean; flash?: boolean } = {}): ShotDef<{ c: Card; g: THREE.Group }> => ({
  build: () => { const s = citySet(SUMMER, { yard: o.yard }); const g = new THREE.Group(); const c = new Card(TOM, 1.72); g.add(c.mesh); g.add(briefcase()); s.root.add(g); return { root: s.root, bg: SUMMER.fog, fog: s.fog, data: { c, g } }; },
  pose: (t, d) => { const z = -t * 1.3; d.g.position.set(0.6, 0, z); const stop = o.flash && t > 3.0; d.c.set(stop ? { expr: "scream", armL: [150, 20], armR: [120, 40], lookY: 0.3, lean: -8 } : { ...walkPose(t, "relief"), lookX: o.yard ? 0 : 0.3 });
    return o.yard ? { pos: [0.6 + 1.2, 1.5, z + 3.4], look: [0, 4, z - 60], fov: 44 } : { pos: [2.6, 1.6, z - 3.2], look: [0.6, 1.2, z], fov: 40, cInf: 4, focus: 3.5 }; },
});
const mapJapan = mapShot({ region: "japan", highlight: ["Japan"], labels: [["JAPAN", 138.5, 37.0, 110], ["HIROSHIMA", 132.46, 35.0, 48], ["NAGASAKI", 129.0, 33.3, 48]], pin: [132.46, 34.39], height: 22 });
const mapToNagasaki = mapShot({ region: "japan", highlight: ["Japan"], labels: [["HIROSHIMA", 132.9, 35.0, 46], ["NAGASAKI", 129.3, 33.4, 46]], pin: [129.87, 32.75], pins: [[132.46, 34.39]], route: [[132.46, 34.39], [131.8, 34.0], [130.9, 33.9], [130.4, 33.5], [129.87, 32.75]], routeFrom: 0.4, routeTo: 2.4, height: 14 });
// ---- C: the flash and the cloud over the city, 3 km away; D: the blast wave knocks him down
const cloudShot = (o: { harbour?: boolean } = {}): ShotDef<{ cl: THREE.Group; sun: THREE.PointLight }> => ({
  build: () => {
    const s = citySet(o.harbour ? HAZE : SUMMER, { yard: true }); const cl = bombCloud(); cl.position.set(o.harbour ? -30 : 30, 0, o.harbour ? -250 : -300); s.root.add(cl);
    const sun = new THREE.PointLight("#fff0c8", 0, 900, 0.5); sun.position.set(cl.position.x, 60, -280); s.root.add(sun);
    if (o.harbour) { const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 120), toon("#4a6a78")); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -275); s.root.add(sea); }
    return { root: s.root, bg: SUMMER.fog, fog: new THREE.Fog(o.harbour ? HAZE.fog : SUMMER.fog, 120, 700), data: { cl, sun } };
  },
  pose: (t, d) => { const k = sm(Math.min(1, t / 4.0)) * 0.9 + 0.08; updateCloud(d.cl, o.harbour ? Math.min(1, k + 0.15) : k, t, o.harbour ? 170 : 150); d.sun.intensity = Math.max(0, 80 * (1 - t / 1.5));
    return { pos: [0, 4, 20], look: [o.harbour ? -20 : 15, lerp(30, 60, sm(t / 4)), -300], fov: 48, roll: t < 0.8 ? 1.2 * Math.sin(t * 30) : 0 }; },
});
const blast: ShotDef<{ c: Card; ring: THREE.Mesh; st: Streaks; dust: Specks }> = {
  build: () => {
    const s = citySet(HAZE, { yard: true }); const c = new Card(TOM, 1.72); s.root.add(c.mesh); const ring = blastRing(); s.root.add(ring);
    const st = new Streaks(500, [40, 6, 30], [0, 3, 0], "#c8b088", 3, 0.8); s.root.add(st.pts); const dust = new Specks(900, [30, 8, 30], [0, 2, 0], "#d8c4a0", 4, 0.0); s.root.add(dust.pts);
    return { root: s.root, bg: HAZE.fog, fog: s.fog, data: { c, ring, st, dust } };
  },
  pose: (t, d) => {
    const hit = 1.4; const r = lerp(120, 0, Math.min(1, t / hit)); d.ring.scale.set(Math.max(1, r), 6, Math.max(1, r)); d.ring.position.set(0, 3, -5); d.ring.visible = t < hit;
    d.st.update(t, 30); d.st.pts.visible = t > hit - 0.2; (d.dust.pts.material as THREE.PointsMaterial).opacity = t > hit ? 0.7 : 0; d.dust.update(t, 0.6, 1.5, 6);
    const down = sm((t - hit) / 0.5); d.c.mesh.rotation.x = -down * Math.PI / 2; d.c.mesh.position.set(0, 0.02, lerp(0, 0.8, down));
    d.c.set(t < hit ? { expr: "worried", armL: [40, 20], armR: [40, 20], lookY: 0.2 } : { expr: "shut", armL: [150, 20], armR: [130, 30], legL: [10, 10], legR: [-10, 10] });
    return { pos: [2.6, 1.3, 3.2], look: [0, 0.7, 0], fov: 46, roll: t > hit && t < hit + 1 ? 4 * Math.sin(t * 38) * (1 - (t - hit)) : 0 };
  },
};
// ---- E: night in a shelter; F: the train home, bandaged
const shelter: ShotDef<{ c: Card; lamp: THREE.PointLight }> = {
  build: () => {
    const root = new THREE.Group(); const cave = new THREE.Mesh(new THREE.SphereGeometry(3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon("#5a4a38", { side: THREE.BackSide })); cave.scale.set(1.4, 0.9, 1.2); root.add(cave);
    root.add(box(8, 0.05, 8, toon("#4a3a2a"), 0, 0.02, 0)); for (let i = 0; i < 6; i++) root.add(box(0.15, 2.6, 0.15, toon("#3a2a1e"), -3 + i * 1.2, 1.1, -2.3));
    root.add(new THREE.HemisphereLight("#6a5a48", "#0a0806", 0.5)); const lamp = new THREE.PointLight("#ffb860", 5, 6, 1.4); lamp.position.set(-0.6, 0.6, 0.6); root.add(lamp);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glow("#ffc070", 3)); flame.position.set(-0.6, 0.45, 0.6); root.add(noInk(flame)); root.add(box(0.08, 0.3, 0.08, toon("#e8e0c8"), -0.6, 0.2, 0.6));
    const c = new Card(TOM_B, 1.72); c.mesh.position.set(0.3, -0.55, 0); root.add(c.mesh); return { root, bg: "#0a0806", data: { c, lamp } };
  },
  pose: (t, d) => { d.lamp.intensity = 5 + Math.sin(t * 11) * 0.6 + Math.sin(t * 17) * 0.3; d.c.set({ expr: t % 3 < 2.6 ? "grim" : "shut", armL: [20, 70], armR: [20, 70], lookX: -0.4, lookY: -0.3, bust: true });
    return { pos: L3([1.6, 1.1, 2.2], [1.2, 1.0, 1.7], sm(t / 2.7)), look: [0.1, 0.8, 0], fov: 44 }; },
};
const trainOut: ShotDef<{ tr: THREE.Group; sm: THREE.Group }> = {
  build: () => { const root = new THREE.Group(); root.add(ground(800, "#7a8a4a", "#7a8a4a")); root.add(desertSky(SUMMER.top, SUMMER.low)); root.add(hills(18, 220)); const r = rails(800); r.position.z = 8; root.add(r);
    const tr = train(3); tr.position.z = 8; root.add(tr); const sm = steam(); root.add(sm); root.add(new THREE.HemisphereLight(...SUMMER.hemi)); const k = new THREE.DirectionalLight(...SUMMER.key); k.position.set(40, 80, 30); root.add(k);
    return { root, bg: SUMMER.fog, fog: new THREE.Fog(SUMMER.fog, 60, 420), data: { tr, sm } }; },
  pose: (t, d) => { const x = t * 9 - 10; d.tr.position.x = x; updateSteam(d.sm, t, x - 0.8, 3.6, 4); d.sm.position.z = 8; return { pos: [x - 14, 3, 26], look: [x - 10, 2.4, 8], fov: 40 }; },
};
const trainIn: ShotDef<{ c: Card; land: THREE.Group }> = {
  build: () => {
    const root = new THREE.Group(); const car = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 6), toon("#6a4a30", { side: THREE.BackSide })); car.position.y = 1.2; root.add(car);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: "#000", colorWrite: false })); win.position.set(1.29, 1.5, 0); win.rotation.y = -Math.PI / 2; win.renderOrder = -1; root.add(noInk(win));
    root.add(box(0.6, 0.5, 1.2, toon("#4a5a3a"), 0.8, 0.25, 0)); root.add(box(0.15, 0.9, 1.2, toon("#4a5a3a"), 1.15, 0.7, 0));
    const land = new THREE.Group(); for (let i = 0; i < 30; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 6), toon(i % 2 ? "#4e6a3e" : "#5a7a48")); tr.position.set(6 + (i % 3) * 3, 1, -40 + i * 2.8); land.add(tr); } land.add(box(1, 30, 200, toon("#cfe0ea"), 30, 10, 0)); root.add(land);
    root.add(new THREE.HemisphereLight("#f2e8d8", "#2a2018", 1.0)); const k = new THREE.DirectionalLight("#fff2d8", 1.6); k.position.set(5, 3, 1); root.add(k);
    const c = new Card(TOM_B, 1.72); c.mesh.position.set(0.75, 0.05, 0); c.mesh.rotation.y = -Math.PI / 2; root.add(c.mesh); return { root, bg: "#cfe0ea", data: { c, land } };
  },
  pose: (t, d) => { d.land.position.z = ((t * 14) % 56) - 28; d.c.set({ expr: "grim", armL: [10, 70], armR: [10, 60], lookX: 0.9, bust: true }); return { pos: [-0.9, 1.45, 0.9], look: [0.8, 1.35, -0.1], fov: 42, roll: 0.4 * Math.sin(t * 9) }; },
};
// ---- G: back at work (office building), the boss's office; H: the room fills with the same white light
const office = (o: { glare?: boolean } = {}): ShotDef<{ c: Card; b: Card; win: THREE.PointLight }> => ({
  build: () => {
    const root = new THREE.Group(); root.add(homeRoom(5, 2.8, 4, "#c8bca0")); root.add(new THREE.HemisphereLight("#f2ead8", "#3a3024", 1.1)); const win = new THREE.PointLight("#fff4dc", 1.2, 9, 1.2); win.position.set(-1.2, 1.6, -1.4); root.add(win);
    const dk = desk(); dk.position.set(0.6, 0, -0.8); root.add(dk); const b = new Card(BOSS, 1.74); b.mesh.position.set(0.6, 0, -1.35); root.add(b.mesh);
    const c = new Card(TOM_B, 1.72); c.mesh.position.set(-1.0, 0, 0.5); c.mesh.rotation.y = 0.5; root.add(c.mesh); return { root, bg: "#2a241c", data: { c, b, win } };
  },
  pose: (t, d) => {
    const g = o.glare ? sm((t - 1.4) / 1.2) : 0; d.win.intensity = 1.2 + g * 140;
    d.b.set(g > 0.2 ? { expr: "scream", armL: [120, 30], armR: [110, 40], lookX: -0.6 } : { expr: o.glare ? "worried" : "neutral", armL: [20, 70], armR: [20, 70], lookX: -0.4, lookY: 0.1 });
    d.c.set(g > 0.2 ? { expr: "scream", armL: [140, 30], armR: [130, 20], lookX: -0.5 } : { expr: "grim", armL: [50 + 25 * Math.sin(t * 3), 40], armR: [30, 60], lookX: 0.5 });
    return o.glare ? { pos: L3([1.4, 1.5, 2.6], [1.0, 1.45, 2.0], sm(t / 4.9)), look: [-0.2, 1.2, -0.6], fov: 44, roll: g > 0.5 ? 1.5 * Math.sin(t * 30) : 0 } : { pos: L3([-1.8, 1.5, 2.4], [-1.3, 1.5, 2.0], sm(t / 6.2)), look: [0.3, 1.2, -0.8], fov: 44 };
  },
});
const officeOut: ShotDef<Record<string, never>> = {
  build: () => {
    const s = citySet(HAZE, { yard: true }); const b = new THREE.Group(); b.add(box(14, 9, 8, toon("#b8a888"), 0, 4.5, 0)); b.add(box(14.4, 0.5, 8.4, toon("#5a5048"), 0, 9.2, 0));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), glow("#f2dcaa", 0.8)); w.position.set(-5.5 + i * 2.2, 2 + r * 2.6, 4.01); b.add(noInk(w)); }
    b.position.set(-9, 0, -14); s.root.add(b); return { root: s.root, bg: HAZE.fog, fog: s.fog, data: {} };
  },
  pose: (t) => ({ pos: [lerp(4, 2, t / 2.8), 1.7, 6], look: [-8, 5, -14], fov: 46 }),
};
// ---- I: two cities, both about 3 km from the bomb (drawn)
const drawTwo = (g: CanvasRenderingContext2D, t: number) => {
  const W = 1600, H = 900; g.fillStyle = "#e9e3d2"; g.fillRect(0, 0, W, H);
  const city = (cx: number, name: string, date: string, k: number) => {
    g.globalAlpha = k; g.strokeStyle = "#0a0d0d"; g.lineWidth = 6; g.setLineDash([18, 14]); g.beginPath(); g.arc(cx, 470, 230, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#c0392b"; g.beginPath(); g.arc(cx, 470, 22, 0, 7); g.fill(); g.strokeStyle = "#0a0d0d"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, 470); g.lineTo(cx + 162, 470 - 162); g.stroke();
    g.fillStyle = "#0a0d0d"; g.beginPath(); g.arc(cx + 162, 470 - 162, 26, 0, 7); g.fill(); g.font = "54px Anton"; g.textAlign = "center"; g.fillText("3 KM", cx + 40, 400);
    g.font = "72px Anton"; g.fillText(name, cx, 140); g.font = "40px Anton"; g.fillStyle = "#7a2a20"; g.fillText(date, cx, 190); g.globalAlpha = 1;
  };
  city(430, "HIROSHIMA", "6 AUGUST", sm(t / 0.6)); city(1170, "NAGASAKI", "9 AUGUST", sm((t - 1.0) / 0.6));
  g.globalAlpha = sm((t - 2.0) / 0.5); g.font = "50px Anton"; g.fillStyle = "#0a0d0d"; g.textAlign = "center"; g.fillText("THE SAME MAN, ABOUT 3 KM AWAY, TWICE", W / 2, 840); g.globalAlpha = 1;
};
export const twoCities: ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> = {
  build: () => { const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const root = new THREE.Group(); root.add(noInk(new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))); return { root, bg: "#e9e3d2", data: { tex, cv } }; },
  pose: (t, d) => { drawTwo(d.cv.getContext("2d")!, t); d.tex.needsUpdate = true; return { pos: [0, 0, lerp(10.4, 9.8, t / 3.4)], look: [0, 0, 0], fov: 46 }; },
};
// ---- J: he gets up again; K: old age (93); L: recognised in 2009 (drawn document); M: speaking to a hall
const getsUp: ShotDef<{ c: Card; dust: Specks }> = {
  build: () => { const s = citySet(HAZE, { yard: true }); const c = new Card(TOM_B, 1.72); s.root.add(c.mesh); for (let i = 0; i < 9; i++) { const r = box(0.6 + (i % 3) * 0.3, 0.3, 0.5, toon(i % 2 ? "#6a5a48" : "#8a7458"), Math.sin(i * 2.3) * 2.2, 0.15, Math.cos(i * 1.7) * 1.6 - 0.5); r.rotation.y = i; s.root.add(r); }
    const dust = new Specks(500, [8, 4, 8], [0, 1.5, 0], "#d8c4a0", 3, 0.5); s.root.add(dust.pts); return { root: s.root, bg: HAZE.fog, fog: s.fog, data: { c, dust } }; },
  pose: (t, d) => { const u = sm((t - 0.3) / 1.6); d.c.mesh.rotation.x = -(1 - u) * Math.PI / 2; d.c.mesh.position.set(0, 0.02, lerp(0.8, 0, u)); d.c.set({ expr: u > 0.8 ? "grim" : "shut", armL: [lerp(150, 10, u), 20], armR: [lerp(130, 10, u), 20], lookY: 0.1 }); d.dust.update(t, 0.15, 0.6, 4);
    return { pos: L3([0.4, 0.8, 3.4], [0.3, 1.2, 2.8], sm(t / 2.9)), look: [0, lerp(0.5, 1.2, u), 0], fov: 44 }; },
};
const oldAge: ShotDef<{ c: Card }> = {
  build: () => { const root = new THREE.Group(); root.add(homeRoom(5, 2.7, 4, "#d8c7a8")); root.add(new THREE.HemisphereLight("#fff2dc", "#4a3a2a", 1.2)); const l = new THREE.PointLight("#ffd8a0", 4, 8, 1.3); l.position.set(1, 2.2, 1); root.add(l); const c = new Card(TOM_OLD, 1.66); c.mesh.position.set(0.2, 0, 0.2); root.add(c.mesh); return { root, bg: "#2a241c", data: { c } }; },
  pose: (t, d) => { d.c.set({ expr: "relief", armL: [10, 20], armR: [14, 30], lookX: 0.2, lean: 4 }); return { pos: L3([0.9, 1.4, 3.0], [0.6, 1.4, 2.4], sm(t / 2.4)), look: [0.2, 1.25, 0.2], fov: 42, cInf: 4, focus: 2.4 }; },
};
const drawDoc = (g: CanvasRenderingContext2D, t: number) => {
  const W = 1600, H = 900; g.fillStyle = "#2a2e36"; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2 + 20); g.rotate(-0.03);
  g.fillStyle = "#f2ecd8"; g.fillRect(-460, -380, 920, 760); g.strokeStyle = "#7a5a2a"; g.lineWidth = 8; g.strokeRect(-430, -350, 860, 700);
  g.fillStyle = "#0a0d0d"; g.textAlign = "center"; g.font = "64px Anton"; g.fillText("SURVIVOR OF BOTH BOMBS", 0, -230); g.font = "40px Anton"; g.fillStyle = "#5a4a3a"; g.fillText("OFFICIALLY RECOGNISED · 2009", 0, -170);
  const row = (y: number, txt: string, k: number) => { g.fillStyle = "#0a0d0d"; g.font = "56px Anton"; g.textAlign = "left"; g.fillText(txt, -300, y); g.strokeStyle = "#0a0d0d"; g.lineWidth = 6; g.strokeRect(220, y - 50, 60, 60);
    if (k > 0) { g.strokeStyle = "#c0392b"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(228, y - 18); g.lineTo(228 + 18 * Math.min(1, k * 2), y - 18 + 18 * Math.min(1, k * 2)); if (k > 0.5) g.lineTo(246 + 50 * (k - 0.5) * 2, y - 2 - 66 * (k - 0.5) * 2); g.stroke(); } };
  row(-40, "HIROSHIMA · 6 AUG 1945", sm((t - 0.8) / 0.5)); row(80, "NAGASAKI · 9 AUG 1945", sm((t - 1.8) / 0.5));
  g.globalAlpha = sm((t - 3.2) / 0.6); g.fillStyle = "#c0392b"; g.font = "46px Anton"; g.textAlign = "center"; g.fillText("THE ONLY PERSON EVER RECOGNISED THIS WAY", 0, 260); g.globalAlpha = 1; g.restore();
};
export const document2009: ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> = {
  build: () => { const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const root = new THREE.Group(); root.add(noInk(new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))); return { root, bg: "#2a2e36", data: { tex, cv } }; },
  pose: (t, d) => { drawDoc(d.cv.getContext("2d")!, t); d.tex.needsUpdate = true; return { pos: [lerp(0.4, -0.2, t / 9), 0, lerp(10.6, 9.4, t / 9)], look: [0, 0, 0], fov: 46 }; },
};
const speaking: ShotDef<{ c: Card; crowd: Card[] }> = {
  build: () => {
    const root = new THREE.Group(); root.add(homeRoom(12, 4, 10, "#b8a888")); root.add(new THREE.HemisphereLight("#f2e8d8", "#3a3024", 0.9)); const spot = new THREE.SpotLight("#fff2d8", 40, 14, 0.5, 0.6, 1.2); spot.position.set(0, 3.8, 1); spot.target.position.set(0, 1, -3); root.add(spot, spot.target);
    const l = lectern(); l.position.set(0, 0, -3); root.add(l); const c = new Card(TOM_OLD, 1.66); c.mesh.position.set(0, 0, -3.35); root.add(c.mesh);
    const crowd: Card[] = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const k = new Card(CROWD[(r * 5 + i) % 4], 1.7); k.mesh.position.set(-3 + i * 1.5 + (r % 2) * 0.5, -0.5, 0.5 + r * 1.4); root.add(k.mesh); crowd.push(k); }
    return { root, bg: "#1a1610", data: { c, crowd } };
  },
  pose: (t, d) => { d.c.set({ expr: "grim", armL: [40 + 20 * Math.sin(t * 2), 40], armR: [25, 50], lookY: 0.05 }); d.crowd.forEach((k) => k.set({ expr: "neutral", armL: [5, 10], armR: [5, 10], bust: true }, "#14110c"));
    return { pos: L3([0.6, 1.9, 5.6], [0.3, 1.75, 4.6], sm(t / 5.7)), look: [0, 1.35, -3], fov: lerp(26, 20, sm(t / 5.7)) }; },
};

export const C1_SHOTS: S[] = [
  { a: 635.2, b: 640.1, def: title1 },
  { a: 640.1, b: 645.7, def: streetWalk() },
  { a: 645.7, b: 648.7, def: mapJapan },
  { a: 648.7, b: 654.7, def: streetWalk() },
  { a: 654.7, b: 659.4, def: streetWalk({ yard: true, flash: true }) },
  { a: 659.4, b: 663.5, def: cloudShot() },
  { a: 663.5, b: 667.2, def: blast },
  { a: 667.2, b: 669.9, def: shelter },
  { a: 669.9, b: 672.0, def: trainOut },
  { a: 672.0, b: 674.2, def: trainIn },
  { a: 674.2, b: 677.1, def: mapToNagasaki },
  { a: 677.1, b: 679.9, def: officeOut },
  { a: 679.9, b: 686.1, def: office() },
  { a: 686.1, b: 691.0, def: office({ glare: true }) },
  { a: 691.0, b: 694.7, def: cloudShot({ harbour: true }) },
  { a: 694.7, b: 698.1, md: mdTwoCities(3.4) },
  { a: 698.1, b: 701.0, def: getsUp },
  { a: 701.0, b: 703.4, def: oldAge },
  { a: 703.4, b: 712.4, md: mdCert(9) },
  { a: 712.4, b: 718.1, def: speaking },
];
/** a white flash over the whole frame */
export const Flash: React.FC<{ T: number; at: number; hold?: number; decay?: number; peak?: number }> = ({ T, at, hold = 0.15, decay = 1.2, peak = 1 }) => {
  const o = interpolate(T, [at - 0.05, at, at + hold, at + hold + decay], [0, peak, peak, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: "#fffaf0", opacity: o }} /> : null;
};
const c1Overlays = (T: number) => <>
  <SurvivalFile T={T} a={713.6} b={717.9} i={6} />
  <ChapterCard T={T} a={635.5} b={640.0} num="#1" title="THE MAN WHO SURVIVED TWO ATOMIC BOMBS" />
  <Caption T={T} a={640.3} b={642.0} text="A BUSINESS TRIP" pos="tl" />
  <Caption T={T} a={642.2} b={645.6} text="THE LAST DAY" sub="TOMORROW HE GOES HOME" pos="tl" />
  <Caption T={T} a={645.9} b={648.6} text="6 AUGUST 1945" pos="tl" />
  <Caption T={T} a={648.9} b={654.6} text="TSUTOMU YAMAGUCHI" sub="ENGINEER, AGE 29" pos="bl" />
  <Flash T={T} at={658.0} hold={0.25} decay={1.6} />
  <Counter T={T} a={659.8} b={662.0} until={663.4} from={0} to={3} unit=" KM AWAY" prefix="ABOUT " pos="tl" />
  <Caption T={T} a={665.2} b={667.1} text="THROWN DOWN. BADLY BURNED" pos="tl" />
  <Caption T={T} a={667.4} b={669.8} text="A NIGHT IN A SHELTER" pos="tl" />
  <Caption T={T} a={670.1} b={674.0} text="BANDAGED, HE TAKES THE TRAIN HOME" pos="tl" />
  <Caption T={T} a={674.4} b={677.0} text="HOME IS NAGASAKI" pos="tl" />
  <Caption T={T} a={677.3} b={679.8} text="9 AUGUST" sub="BACK AT WORK" pos="tl" />
  <TwistCard T={T} a={686.2} b={687.5} />
  <Flash T={T} at={688.6} hold={0.5} decay={1.8} />
  <Caption T={T} a={691.4} b={694.6} text="THE SECOND BOMB" sub="NAGASAKI" pos="tl" />
  <Caption T={T} a={698.3} b={700.9} text="HE SURVIVES. AGAIN" pos="tl" />
  <Counter T={T} a={701.1} b={702.6} until={703.3} from={29} to={93} unit="" prefix="LIVED TO " pos="tl" sub="YEARS OLD" />
  <Caption T={T} a={712.6} b={717.9} text="HE SPOKE OUT" sub="SO NO ONE ELSE WOULD SEE WHAT HE SAW" pos="tl" />
</>;
export const Ch1: React.FC = () => <Chapter start={C1.start} end={C1.end} shots={C1_SHOTS} wipes={[645.7, 667.2, 677.1, 694.7, 703.4]} overlays={c1Overlays} />;
