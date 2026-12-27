// The rainforest kit (Koepcke chapter): trees, ferns, a forest floor, a stream, a 1970s four-engine airliner, storm clouds,
// lightning, a row of seats, a stilt shelter, a small boat and a dugout canoe. Our own simple designs.
import * as THREE from "three";
import { box, cyl, glow, noInk, toon, woodTex } from "./kit3d";

const R = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const floorH = (x: number, z: number) => 0.25 * Math.sin(x * 0.35) * Math.cos(z * 0.3) + 0.1 * Math.sin(x * 1.3 + z);
/** carveX: if > 0, cut a channel for a stream that is scaled carveX times wide */
export function forestFloor(size = 200, carveX = 0) {
  const g = new THREE.PlaneGeometry(size, size, carveX ? 240 : 120, 120); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position.array as Float32Array;
  for (let i = 0; i < p.length; i += 3) { let h = floorH(p[i], p[i + 2]); if (carveX) { const d = Math.abs(p[i] - carveX * streamX(p[i + 2])), hw = carveX * 1.3 + 0.2; h -= 0.75 * Math.max(0, Math.min(1, (hw + 0.6 - d) / 0.8)); } p[i + 1] = h; }
  g.computeVertexNormals(); const root = new THREE.Group(); root.add(new THREE.Mesh(g, toon("#3a3220")));
  const leaf = [toon("#6a5228"), toon("#4a5a26"), toon("#7a4a22")];
  for (let i = 0; i < 260; i++) { const x = (R(i) - 0.5) * 24, z = (R(i + 9) - 0.5) * 24; const m = new THREE.Mesh(new THREE.CircleGeometry(0.06 + R(i + 3) * 0.06, 5), leaf[i % 3]); m.rotation.set(-Math.PI / 2, 0, R(i) * 6); m.position.set(x, floorH(x, z) + 0.01, z); root.add(m); }
  return root;
}
export function tree(h = 14, seed = 0) {
  const g = new THREE.Group(); const bark = toon(["#4a3a28", "#5a4a34", "#3e3426"][seed % 3]);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 + R(seed) * 0.15, 0.35 + R(seed + 1) * 0.3, h, 8), bark); tr.position.y = h / 2; g.add(tr);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.18, 1.4, 5), bark); b.position.set(Math.cos(k * 1.7 + seed) * 0.3, 0.4, Math.sin(k * 1.7 + seed) * 0.3); b.rotation.set(Math.sin(k + seed) * 0.8, 0, Math.cos(k + seed) * 0.8); g.add(b); } // buttress roots
  const greens = ["#2f5a2a", "#3e6e30", "#24482a", "#4a7a34"];
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + R(seed + k) * 1.4, 0), toon(greens[(k + seed) % 4])); c.position.set((R(seed * 3 + k) - 0.5) * 3, h - 0.5 + (R(seed + k * 2) - 0.3) * 2, (R(seed * 5 + k) - 0.5) * 3); c.scale.y = 0.7; g.add(c); }
  const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h * 0.7, 4), toon("#3a5a2a")); vine.position.set(0.5, h * 0.62, 0.2); vine.rotation.z = 0.06; g.add(vine);
  return g;
}
export function fern(seed = 0) {
  const g = new THREE.Group(); const m = toon(["#3e7a34", "#4a8a3a", "#2f6a2e"][seed % 3], { side: THREE.DoubleSide });
  for (let k = 0; k < 7; k++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.12, 0.4, 0, 0.9); sh.quadraticCurveTo(-0.12, 0.4, 0, 0); const l = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); l.rotation.set(-0.9 + R(seed + k) * 0.3, (k / 7) * Math.PI * 2, 0); g.add(l); }
  return g;
}
/** a patch of jungle around the origin, leaving a clear area of radius `clear` (and the stream strip, if given) */
export function jungle(n = 40, clear = 3, o: { stream?: boolean; radius?: number; sx?: number } = {}) {
  const g = new THREE.Group(); const rad = o.radius ?? 30;
  for (let i = 0; i < n; i++) { const a = R(i) * Math.PI * 2, d = clear + R(i + 5) * rad; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (o.stream && Math.abs(x - (o.sx ?? 1) * streamX(z)) < (o.sx ?? 1) * 1.3 + 1.4) continue; const t = tree(10 + R(i + 2) * 10, i); t.position.set(x, floorH(x, z), z); g.add(t); }
  for (let i = 0; i < n * 3; i++) { const a = R(i + 50) * Math.PI * 2, d = clear * 0.6 + R(i + 51) * rad * 0.6; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (o.stream && Math.abs(x - (o.sx ?? 1) * streamX(z)) < (o.sx ?? 1) * 1.3 + 0.7) continue; const f = fern(i); f.position.set(x, floorH(x, z), z); f.scale.setScalar(0.8 + R(i) * 0.9); g.add(f); }
  return g;
}
export const streamX = (z: number) => 1.2 * Math.sin(z * 0.12);
/** a winding brown-green stream along z; returns the water mesh to animate with updateStream */
export function stream(len = 80, w = 2.6) {
  const g = new THREE.PlaneGeometry(w, len, 8, 160); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position.array as Float32Array; for (let i = 0; i < p.length; i += 3) { p[i] += streamX(p[i + 2]); p[i + 1] = -0.32; }
  const m = new THREE.Mesh(g, toon("#6a9a9e", { transparent: true, opacity: 0.94 })); m.userData.base = p.slice();
  const banks = new THREE.Group(); banks.add(m);
  for (let i = 0; i < 70; i++) { const z = -len / 2 + (i / 70) * len; for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + R(i + s) * 0.2, 0), toon("#5a5446")); st.position.set(streamX(z) + s * (w / 2 + R(i) * 0.3), -0.3, z); st.rotation.set(i, s, 0); banks.add(st); } }
  return banks;
}
export function updateStream(g: THREE.Object3D, t: number) {
  const m = g.children[0] as THREE.Mesh; const p = m.geometry.attributes.position.array as Float32Array; const b = m.userData.base as Float32Array;
  for (let i = 0; i < p.length; i += 3) p[i + 1] = b[i + 1] + 0.025 * Math.sin(b[i + 2] * 2.2 + t * 4 + b[i] * 3);
  m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals();
}
/** a four-engine propeller airliner, about 32 units long; parts named for the break-up: "wingL", "wingR", "tail", "front" */
export function airliner() {
  const g = new THREE.Group(); const w = toon("#e8e6e0"), stripe = toon("#2f5fa8"), dark = toon("#2a2c30");
  const front = new THREE.Group(); front.name = "front"; const rear = new THREE.Group(); rear.name = "tail";
  const f1 = cyl(1.6, 18, w, 0, 0, 0, 20); f1.rotation.z = Math.PI / 2; f1.position.x = 4; front.add(f1);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 12), w); nose.scale.x = 2; nose.position.x = 13; front.add(nose);
  front.add(box(18, 0.4, 3.24, stripe, 4, 0.1, 0)); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) front.add(box(0.5, 0.45, 0.05, dark, -3 + i * 1.6, 0.6, s * 1.6));
  front.add(box(1.2, 0.5, 2.2, toon("#2f4a55"), 14.2, 0.7, 0));
  const r1 = cyl(1.6, 10, w, 0, 0, 0, 20); r1.rotation.z = Math.PI / 2; r1.position.x = -10; rear.add(r1);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 20), w); cone.rotation.z = Math.PI / 2; cone.position.x = -18; rear.add(cone);
  rear.add(box(4, 5, 0.25, w, -18.5, 3, 0)); rear.add(box(3, 0.2, 9, w, -19, 0.6, 0)); rear.add(box(10, 0.4, 3.24, stripe, -10, 0.1, 0));
  for (const s of [-1, 1]) {
    const wing = new THREE.Group(); wing.name = s < 0 ? "wingL" : "wingR"; wing.add(box(4, 0.3, 15, w, 0, 0, s * 8.5));
    for (const k of [4.5, 9.5]) { const e = cyl(0.6, 3.6, toon("#c8c6c0"), 1.6, -0.3, s * k, 14); e.rotation.z = Math.PI / 2; wing.add(e); const pr = new THREE.Group(); pr.name = "prop"; for (const a of [0, Math.PI / 2]) { const bl = box(0.08, 3.2, 0.3, dark); bl.rotation.x = a; pr.add(bl); } pr.position.set(3.5, -0.3, s * k); wing.add(pr); }
    wing.position.set(1, -0.6, 0); g.add(wing);
  }
  g.add(front, rear); return g;
}
/** big dark storm clouds around the origin */
export function stormClouds(n = 40, spread = 120, color = "#3a4250") {
  const g = new THREE.Group(); const m = [toon(color), toon("#4a5262"), toon("#2a303c")];
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(8 + R(i) * 14, 1), m[i % 3]); c.position.set((R(i + 1) - 0.5) * spread, (R(i + 2) - 0.5) * 30, (R(i + 3) - 0.5) * spread); c.scale.y = 0.6; g.add(c); }
  return g;
}
/** a jagged bolt from a to b, as a glowing tube; hidden until shown */
export function bolt(a: THREE.Vector3, b: THREE.Vector3, seed = 1) {
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const p = a.clone().lerp(b, i / 12); if (i && i < 12) p.add(new THREE.Vector3((R(seed + i) - 0.5) * 4, 0, (R(seed + i * 3) - 0.5) * 4)); pts.push(p); }
  return noInk(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0), 60, 0.18, 6), glow("#eef4ff", 4)));
}
/** a row of three airline seats (1970s, blue cloth) */
export function seatRow(color = "#3a5a9a") {
  const g = new THREE.Group(); const c = toon(color), f = toon("#9aa0a6");
  for (let i = 0; i < 3; i++) { const x = -0.55 + i * 0.55; g.add(box(0.5, 0.12, 0.5, c, x, 0.45, 0)); g.add(box(0.5, 0.75, 0.12, c, x, 0.85, -0.22)); g.add(box(0.36, 0.14, 0.06, toon("#e8e2d2"), x, 1.15, -0.2)); }
  g.add(box(1.7, 0.06, 0.06, f, 0, 0.36, 0.15)); g.add(box(1.7, 0.06, 0.06, f, 0, 0.36, -0.15)); for (const x of [-0.75, 0.75]) g.add(box(0.06, 0.36, 0.4, f, x, 0.18, 0));
  return g;
}
export function shelter() {
  const g = new THREE.Group(); const wood = toon("#7a5a3a", { map: woodTex([1, 2]) }), thatch = toon("#a8884a");
  for (const x of [-1.5, 1.5]) for (const z of [-1.2, 1.2]) g.add(cyl(0.09, 2.6, wood, x, 1.3, z, 6));
  g.add(box(3.4, 0.1, 2.8, wood, 0, 0.8, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.6, 4), thatch); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 1); roof.position.y = 3.3; g.add(roof);
  return g;
}
export function boat(motor = true) {
  const g = new THREE.Group(); const wood = toon("#6a4a2e", { map: woodTex([3, 1]) });
  const s = new THREE.Shape(); s.moveTo(-2.4, 0.4); s.quadraticCurveTo(-2.2, -0.25, -1, -0.3); s.lineTo(1.6, -0.3); s.quadraticCurveTo(2.6, -0.1, 2.9, 0.45); s.lineTo(-2.4, 0.4);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false }); hg.translate(0, 0, -0.5); g.add(new THREE.Mesh(hg, wood));
  g.add(box(5.0, 0.06, 0.9, toon("#4a3420"), 0.2, 0.05, 0));
  if (motor) { g.add(box(0.4, 0.5, 0.35, toon("#2a2a2e"), -2.55, 0.55, 0)); g.add(cyl(0.05, 0.8, toon("#2a2a2e"), -2.6, 0.0, 0, 6)); }
  return g;
}
export function fuelCan() { const g = new THREE.Group(); g.add(box(0.3, 0.42, 0.18, toon("#b8342a"))); g.add(cyl(0.035, 0.1, toon("#c9a24a"), 0.08, 0.25, 0, 8)); return g; }
export function hut() {
  const g = new THREE.Group(); const wood = toon("#8a6a44", { map: woodTex([2, 1]) });
  for (const x of [-2, 2]) for (const z of [-1.5, 1.5]) g.add(cyl(0.1, 1.0, wood, x, 0.5, z, 6));
  g.add(box(4.4, 0.12, 3.4, wood, 0, 1.0, 0)); g.add(box(4.4, 1.8, 0.1, wood, 0, 1.95, -1.65)); g.add(box(0.1, 1.8, 3.4, wood, -2.15, 1.95, 0)); g.add(box(0.1, 1.8, 3.4, wood, 2.15, 1.95, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.6, 4), toon("#a8884a")); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 1); roof.position.y = 3.6; g.add(roof);
  return g;
}
