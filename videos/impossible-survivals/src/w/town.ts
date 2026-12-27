// A 1945 Japanese port town drawn in the graphic-novel kit: low houses with dark tile roofs, a shipyard crane, green hills,
// a steam train, and the cloud of an atomic bomb (built from toon puffs, nothing graphic).
import * as THREE from "three";
import { box, cyl, glow, noInk, toon } from "./kit3d";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** flat ground with a dirt road along z */
export function ground(size = 600, grass = "#7a8a4a", road = "#b89a6a") {
  const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(grass)); p.rotation.x = -Math.PI / 2; g.add(p);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(5, size), toon(road)); r.rotation.x = -Math.PI / 2; r.position.y = 0.01; g.add(r); return g;
}
/** a low wooden house with a dark hipped tile roof */
export function house(w = 4, d = 3, h = 2.4, wall = "#c8b48a", roof = "#3a3f48") {
  const g = new THREE.Group(); g.add(box(w, h, d, toon(wall), 0, h / 2, 0));
  const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.62, h * 0.7, 4, 1), toon(roof)); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.hypot(w, d) * 1.5, 1, d / Math.hypot(w, d) * 1.5); r.position.y = h + h * 0.35 - 0.05; g.add(r);
  for (let i = -1; i <= 1; i += 2) g.add(box(w * 0.22, h * 0.36, 0.04, toon("#e8dcc0"), i * w * 0.24, h * 0.55, d / 2 + 0.02));
  g.add(box(w * 0.2, h * 0.6, 0.04, toon("#5a4430"), 0, h * 0.3, d / 2 + 0.02)); return g;
}
/** rows of houses either side of the road (z from z0 to z1), skipping |x| < gap */
export function town(z0 = -200, z1 = 20, gap = 5, rows = 4) {
  const g = new THREE.Group(); let i = 0;
  for (let z = z0; z < z1; z += 6.5) for (let side = -1; side <= 1; side += 2) for (let r = 0; r < rows; r++) {
    i++; if (rnd(i) < 0.12) continue; const w = 3.5 + rnd(i * 3) * 2, d = 3 + rnd(i * 5) * 1.5, h = 2.2 + rnd(i * 7) * (r === 0 ? 1.6 : 0.8);
    const hs = house(w, d, h, ["#c8b48a", "#b8a27a", "#d4c4a0", "#a89070"][i % 4]); hs.position.set(side * (gap + 3 + r * 7.5 + rnd(i * 11) * 1.5), 0, z + rnd(i * 13) * 2); hs.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(hs);
  }
  return g;
}
/** green hills on the horizon */
export function hills(n = 14, r = 260, color = "#4e6a3e") {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, h = 30 + rnd(i) * 40; const c = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), toon(i % 2 ? color : "#5a7a48")); c.scale.set(60 + rnd(i * 2) * 40, h, 50); c.position.set(Math.cos(a) * r, -4, Math.sin(a) * r); g.add(c); }
  return g;
}
/** a shipyard gantry crane */
export function crane(h = 26) {
  const g = new THREE.Group(); const m = toon("#6a4a3a");
  for (const x of [-3, 3]) for (const z of [-2, 2]) g.add(box(0.5, h, 0.5, m, x, h / 2, z));
  g.add(box(7, 0.8, 5, m, 0, h, 0)); const jib = box(30, 0.9, 0.9, m, 10, h + 1.2, 0); g.add(jib); g.add(box(0.15, 8, 0.15, toon("#2a2a2a"), 22, h - 3, 0)); g.add(box(1.5, 1.2, 1.5, toon("#3a3a3a"), 22, h - 7.5, 0));
  return g;
}
/** a ship's hull on the slipway */
export function hull(l = 50) {
  const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-l / 2, 6); s.lineTo(l / 2 + 4, 6); s.quadraticCurveTo(l / 2, 0, l / 2 - 6, 0); s.lineTo(-l / 2 + 2, 0); s.lineTo(-l / 2, 6);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false }), toon("#5a6068")); m.position.z = -4; g.add(m); g.add(box(l, 0.3, 8, toon("#8a6a4a"), 2, 6.1, 0)); return g;
}

/** the cloud of the bomb: a column of puffs topped by a rolling cap. k (0..1) grows it. */
export function bombCloud() {
  const g = new THREE.Group(); const stem: THREE.Mesh[] = []; const cap: THREE.Mesh[] = [];
  const c1 = toon("#d8cbb0"), c2 = toon("#b8a890"), c3 = toon("#efe2c8");
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), i % 3 ? c1 : c2); m.userData = { y: i / 25, a: rnd(i) * 6.28, r: 0.25 + rnd(i * 3) * 0.35 }; g.add(m); stem.push(m); }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), i % 4 ? c3 : c1); m.userData = { a, ring: i % 3 }; g.add(m); cap.push(m); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glow("#ffb24a", 2.2)); g.add(noInk(core));
  const base: THREE.Mesh[] = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), c2); m.userData = { a: (i / 18) * Math.PI * 2 }; g.add(m); base.push(m); }
  g.userData = { stem, cap, core, base }; return g;
}
export function updateCloud(g: THREE.Group, k: number, t: number, H = 120) {
  const { stem, cap, core, base } = g.userData as { stem: THREE.Mesh[]; cap: THREE.Mesh[]; core: THREE.Mesh; base: THREE.Mesh[] };
  const top = H * k, cw = H * 0.3 * Math.min(1, k * 1.3);
  stem.forEach((m) => { const { y, a, r } = m.userData; const yy = y * top * 0.92; const w = H * 0.06 * (0.6 + r) * (1 + (1 - y) * 0.6); m.position.set(Math.cos(a + t * 0.3) * w * 0.3, yy, Math.sin(a + t * 0.3) * w * 0.3); m.scale.setScalar(Math.max(0.01, w * Math.min(1, k * 3))); });
  cap.forEach((m) => { const { a, ring } = m.userData; const rr = cw * (0.35 + ring * 0.3); const roll = Math.sin(t * 0.8 + a * 3) * 0.06; m.position.set(Math.cos(a + t * 0.05) * rr, top + (ring === 1 ? cw * 0.25 : ring === 2 ? -cw * 0.08 : cw * 0.1) + roll * cw, Math.sin(a + t * 0.05) * rr); m.scale.setScalar(Math.max(0.01, cw * (0.32 - ring * 0.04))); });
  core.position.y = top; core.scale.setScalar(Math.max(0.01, cw * 0.55 * Math.max(0, 1 - k * 1.4))); core.visible = k < 0.7;
  base.forEach((m) => { const a = m.userData.a; const rr = H * 0.35 * Math.min(1, k * 1.6); m.position.set(Math.cos(a) * rr, H * 0.03, Math.sin(a) * rr); m.scale.setScalar(Math.max(0.01, H * 0.07 * Math.min(1, k * 2))); });
}
/** an expanding dust ring on the ground (the blast wave) */
export function blastRing() {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 1, 48, 1, true), toon("#c8b088", { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); return m;
}

/** a steam locomotive plus carriages along +x; the group's origin is the front of the engine on the rails */
export function train(cars = 3) {
  const g = new THREE.Group(); const blk = toon("#24262a"), red = toon("#8a2a22");
  const boiler = cyl(0.9, 5, blk, -2.6, 1.9, 0, 18); boiler.rotation.z = Math.PI / 2; g.add(boiler); g.add(box(2.2, 2.6, 2.2, blk, -6.0, 2.3, 0)); g.add(box(2.4, 0.2, 2.4, toon("#3a3a3a"), -6.0, 3.7, 0));
  const ch = cyl(0.3, 1.2, blk, -0.8, 3.2, 0, 10); ch.name = "chimney"; g.add(ch); g.add(box(0.6, 0.7, 2.4, red, 0.1, 0.8, 0));
  for (let i = 0; i < 4; i++) for (const z of [-0.9, 0.9]) { const w = cyl(0.55, 0.15, red, -1.2 - i * 1.4, 0.6, z, 14); w.rotation.x = Math.PI / 2; g.add(w); }
  for (let c = 0; c < cars; c++) {
    const x0 = -9 - c * 9.4; g.add(box(8.6, 2.6, 2.5, toon("#6a3a24"), x0 - 4.3, 2.1, 0)); g.add(box(8.8, 0.25, 2.7, toon("#3a2a1e"), x0 - 4.3, 3.5, 0));
    for (let k = 0; k < 5; k++) for (const z of [-1.27, 1.27]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), glow("#f2d49a", 0.9)); w.position.set(x0 - 1.2 - k * 1.6, 2.4, z); w.rotation.y = z > 0 ? 0 : Math.PI; g.add(noInk(w)); }
    for (const dx of [-1.4, -7.2]) for (const z of [-0.9, 0.9]) { const w = cyl(0.42, 0.12, blk, x0 + dx, 0.5, z, 12); w.rotation.x = Math.PI / 2; g.add(w); }
  }
  return g;
}
export function rails(len = 600) {
  const g = new THREE.Group(); for (const z of [-0.75, 0.75]) g.add(box(len, 0.12, 0.1, toon("#5a5a5a"), 0, 0.1, z));
  for (let x = -len / 2; x < len / 2; x += 1.2) g.add(box(0.25, 0.08, 2.2, toon("#4a3424"), x, 0.04, 0)); g.add(box(len, 0.05, 3.6, toon("#8a7a62"), 0, 0.01, 0)); return g;
}
/** steam puffs; call puffs(g, t, origin) each frame */
export function steam(n = 16) { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), toon("#eeeeee"))); return g; }
export function updateSteam(g: THREE.Group, t: number, ox: number, oy: number, speed: number) {
  g.children.forEach((m, i) => { const u = ((t * 0.6 + i / g.children.length) % 1); m.position.set(ox - u * speed * 1.6, oy + u * 4, (rnd(i) - 0.5) * u * 2); m.scale.setScalar(0.4 + u * 1.6); });
}
/** a wooden office desk with papers */
export function desk() {
  const g = new THREE.Group(); const w = toon("#5a3a22"); g.add(box(1.8, 0.08, 0.9, w, 0, 0.78, 0)); g.add(box(1.7, 0.7, 0.05, w, 0, 0.4, -0.4)); for (const x of [-0.85, 0.85]) g.add(box(0.06, 0.78, 0.86, w, x, 0.39, 0));
  g.add(box(0.5, 0.02, 0.36, toon("#efe8d6"), -0.3, 0.83, 0.1)); g.add(box(0.4, 0.02, 0.3, toon("#e4dcc4"), 0.4, 0.83, 0.05)); return g;
}
/** a lectern */
export function lectern() { const g = new THREE.Group(); const w = toon("#6a4a30"); g.add(box(0.6, 1.1, 0.4, w, 0, 0.55, 0)); const top = box(0.7, 0.05, 0.5, w, 0, 1.15, 0.03); top.rotation.x = -0.25; g.add(top); return g; }
