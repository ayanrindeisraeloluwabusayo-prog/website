// The open-sea kit (raft chapter): a life raft, a 1940s cargo ship, a submarine, a small fishing boat, fish, birds, a shark fin,
// a propeller plane, and the hook made from a nail. All our own simple designs.
import * as THREE from "three";
import { box, cyl, toon, woodTex } from "./kit3d";

export function raft() {
  const g = new THREE.Group(); const wood = toon("#8a6a44", { map: woodTex([2, 1]) }), dark = toon("#4a3a28");
  for (let i = 0; i < 9; i++) g.add(box(0.26, 0.08, 2.5, wood, -1.04 + i * 0.26, 0.3, 0));
  for (const z of [-1.0, 0, 1.0]) g.add(box(2.4, 0.08, 0.14, dark, 0, 0.22, z));
  for (const x of [-0.9, 0.9]) { const f = cyl(0.22, 2.4, toon("#b8b0a0"), x, 0.08, 0, 14); f.rotation.x = Math.PI / 2; g.add(f); } // floats
  g.add(box(2.5, 0.12, 0.08, dark, 0, 0.38, 1.25)); g.add(box(2.5, 0.12, 0.08, dark, 0, 0.38, -1.25));
  g.add(cyl(0.025, 1.4, dark, 0.95, 1.0, -1.0, 6)); // a short pole for the canvas
  const tins = new THREE.Group(); tins.name = "tins";
  for (let i = 0; i < 6; i++) tins.add(cyl(0.09, 0.16, toon(i % 2 ? "#9aa4a6" : "#b8a24a"), -0.8 + (i % 3) * 0.2, 0.42, -0.9 + Math.floor(i / 3) * 0.2, 12));
  const jug = cyl(0.13, 0.32, toon("#6f8a8c"), -0.85, 0.5, -0.4, 12); jug.name = "jug"; tins.add(jug);
  g.add(tins);
  return g;
}
export function cargoShip() {
  const g = new THREE.Group(); const hull = toon("#2e3236"), red = toon("#8a2a22"), white = toon("#e0dcd0"), deck = toon("#6b5a46");
  const s = new THREE.Shape(); s.moveTo(-30, 4); s.lineTo(-29, -1); s.quadraticCurveTo(-26, -4, -20, -4); s.lineTo(24, -4); s.quadraticCurveTo(30, -3, 33, 5); s.lineTo(-30, 5); s.closePath();
  const hg = new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }); hg.translate(0, 0, -5); g.add(new THREE.Mesh(hg, hull));
  g.add(box(62, 1.2, 10.05, red, 1, -3.0, 0)); g.add(box(62, 0.3, 9.6, deck, 1, 4.9, 0));
  g.add(box(10, 5, 8, white, -4, 7.5, 0)); g.add(box(7, 2.4, 7, white, -4, 11.2, 0));
  for (let i = 0; i < 5; i++) { g.add(box(1, 0.7, 0.05, toon("#2f4a55"), -7.5 + i * 1.7, 11.4, 3.52)); g.add(box(1, 0.7, 0.05, toon("#2f4a55"), -7.5 + i * 1.7, 11.4, -3.52)); }
  const fun = cyl(1.2, 5, toon("#1a1a1a"), -4, 15, 0, 16); g.add(fun); g.add(cyl(1.25, 1, red, -4, 16.5, 0, 16));
  for (const x of [-20, 14]) { g.add(cyl(0.25, 14, toon("#5a4a3a"), x, 12, 0, 8)); g.add(box(0.2, 0.2, 8, toon("#5a4a3a"), x, 15, 0)); }
  for (const x of [-22, -14, 10, 20]) g.add(box(5, 1.2, 6, toon("#4a5a4a"), x, 5.6, 0)); // hatches
  return g;
}
export function submarine() {
  const g = new THREE.Group(); const m = toon("#3a4440");
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 26, 8, 16), m); body.rotation.z = Math.PI / 2; g.add(body);
  g.add(box(5, 3.2, 1.8, m, 2, 2.4, 0)); g.add(cyl(0.12, 3, toon("#2a2a2a"), 3, 5.2, 0, 6));
  for (const s of [-1, 1]) g.add(box(2.4, 0.15, 1.4, m, -12, 0, s * 1.6));
  return g;
}
export function fishBoat() {
  const g = new THREE.Group(); const wood = toon("#a8743e", { map: woodTex([2, 1]) });
  const s = new THREE.Shape(); s.moveTo(-3.2, 0.9); s.quadraticCurveTo(-3.0, -0.4, -1.5, -0.5); s.lineTo(2, -0.5); s.quadraticCurveTo(3.4, -0.2, 3.8, 1.0); s.lineTo(-3.2, 0.9);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false }); hg.translate(0, 0, -1); g.add(new THREE.Mesh(hg, wood));
  g.add(box(6.6, 0.12, 1.9, toon("#6b4a2a"), 0.3, 0.6, 0));
  g.add(box(6.9, 0.18, 0.1, toon("#2f6a8a"), 0.3, 0.85, 1.0)); g.add(box(6.9, 0.18, 0.1, toon("#2f6a8a"), 0.3, 0.85, -1.0));
  g.add(cyl(0.06, 5, toon("#4a3a28"), 0.6, 3.0, 0, 8));
  const sail = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.65, 5.3, 0), new THREE.Vector3(0.65, 1.2, 0), new THREE.Vector3(3.4, 1.3, 0)]), toon("#e8dcc0", { side: THREE.DoubleSide }));
  sail.geometry.computeVertexNormals(); g.add(sail);
  return g;
}
export function fish(c = "#8aa4b0") {
  const g = new THREE.Group(); const m = toon(c);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), m); b.scale.set(2.4, 1, 0.6); g.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 3), m); tail.rotation.z = Math.PI / 2; tail.position.x = -0.34; g.add(tail);
  return g;
}
export function bird() {
  const g = new THREE.Group(); const m = toon("#f0ece0", { side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 4, 8), m)).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(0.1, 0); sh.quadraticCurveTo(0.05, 0.4, -0.18, 0.75); sh.lineTo(-0.1, 0.35); sh.lineTo(-0.12, 0); sh.closePath();
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); w.scale.y = s; w.rotation.x = Math.PI / 2; w.name = "w" + s; g.add(w);
    const tip = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon("#2a2a2a", { side: THREE.DoubleSide })); tip.scale.set(0.5, 0.35, 1); tip.position.set(-0.08, 0.5, 0.001); w.add(tip);
  }
  return g;
}
export function fin() { const m = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 3), toon("#4a5458")); m.scale.z = 0.25; return m; }
export function plane() {
  const g = new THREE.Group(); const m = toon("#8a948a");
  const b = cyl(0.5, 8, m, 0, 0, 0, 12); b.rotation.z = Math.PI / 2; g.add(b);
  g.add(box(1.6, 0.12, 14, m, 0.5, 0, 0)); g.add(box(1, 0.1, 4, m, -3.6, 0.2, 0)); g.add(box(0.9, 1.4, 0.1, m, -3.7, 0.8, 0));
  return g;
}
/** the nail that becomes a hook: a tube along a path that bends from straight (k=0) to a J with a barb (k=1) */
export function nailHook(k: number, mat: THREE.Material) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40; const y = 0.5 - u; let x = 0, yy = y;
    if (u > 0.55) { const a = ((u - 0.55) / 0.45) * Math.PI * 1.05 * k; const r = 0.12; x = -r + r * Math.cos(a); yy = 0.5 - 0.55 - r * Math.sin(a) * 1.0; yy = Math.min(yy, y) * (1 - k) + (0.5 - 0.55 - r * Math.sin(a)) * k; }
    pts.push(new THREE.Vector3(x, yy, 0));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.012, 8), mat);
}
