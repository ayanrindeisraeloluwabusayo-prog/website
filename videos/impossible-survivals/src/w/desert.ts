// The desert kit (Sahara chapter): rolling dunes, a sky that follows the time of day, a sandstorm, and the props of the story.
import * as THREE from "three";
import { box, cyl, glow, gradTex, noInk, sandTex, toon } from "./kit3d";

/** dune height at (x, z): long ridges with soft crests, shared by everything that stands on the sand */
export const duneH = (x: number, z: number) => {
  const a = 0.032 * x + 0.5 * Math.sin(0.018 * z) + 0.15 * Math.sin(0.05 * z + 1.3);
  const r = 1 - Math.abs(Math.sin(a)); const b = Math.sin(0.021 * z - 0.011 * x + 2.0);
  return 4.2 * r * r + 1.4 * b + 0.35 * Math.sin(0.11 * x + 0.07 * z);
};
export function dunes(size = 500, seg = 220, color = "#d6a35c") {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position.array as Float32Array; for (let i = 0; i < p.length; i += 3) p[i + 1] = duneH(p[i], p[i + 2]);
  g.computeVertexNormals();
  return new THREE.Mesh(g, toon(color, { map: sandTex([60, 60]) }));
}
/** sky dome + sun disc; `sunDir` is where the sun is, `top`/`low` the sky colours */
export function desertSky(top: string, low: string) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ map: gradTex([[0, low], [0.5, low], [0.62, top], [1, top]]), side: THREE.BackSide, fog: false }));
  return noInk(sky);
}
export function sunDisc(color = "#fff1c8", k = 2.4, r = 10) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), glow(color, k)); (m.material as THREE.MeshBasicMaterial).fog = false; return noInk(m); }

/** streaks of blown sand (a sandstorm), moving along +x */
export class Streaks {
  pts: THREE.Points; base: Float32Array;
  constructor(n: number, public size: [number, number, number], public center: [number, number, number], color = "#e8c08a", px = 2.4, opacity = 0.7) {
    const g = new THREE.BufferGeometry(); this.base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { this.base[i * 3] = (Math.random() - 0.5) * size[0]; this.base[i * 3 + 1] = (Math.random() - 0.5) * size[1]; this.base[i * 3 + 2] = (Math.random() - 0.5) * size[2]; }
    g.setAttribute("position", new THREE.BufferAttribute(this.base.slice(), 3));
    this.pts = noInk(new THREE.Points(g, new THREE.PointsMaterial({ color, size: px, sizeAttenuation: false, transparent: true, opacity, depthWrite: false })));
    this.pts.position.set(...center);
  }
  update(t: number, speed = 14) {
    const p = this.pts.geometry.attributes.position.array as Float32Array; const W = this.size[0];
    for (let i = 0; i < p.length; i += 3) { p[i] = ((((this.base[i] + t * speed * (0.7 + 0.3 * ((i / 3) % 5) / 5)) % W) + W * 1.5) % W) - W / 2; p[i + 1] = this.base[i + 1] + 0.3 * Math.sin(t * 3 + i); }
    this.pts.geometry.attributes.position.needsUpdate = true;
  }
}
/** a wall of storm cloud (haboob): big toon puffs */
export function stormWall(w = 160, h = 40, color = "#b8864a") {
  const g = new THREE.Group(); const m = toon(color);
  g.add(box(w, h * 0.9, 6, m, 0, h * 0.42, 8));
  for (let i = 0; i < 150; i++) { const r = 9 + ((i * 37) % 14); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); s.position.set(-w / 2 + ((i * 53) % w), ((i * 29) % h) * 0.9 + r * 0.3, ((i * 17) % 24) - 12); g.add(s); }
  return g;
}
export function goat(c = "#4a3a2c") {
  const g = new THREE.Group(); const m = toon(c), d = toon("#2a2018");
  g.add(box(0.75, 0.38, 0.3, m, 0, 0.62, 0));
  const head = new THREE.Group(); head.add(box(0.26, 0.2, 0.18, m, 0.12, 0, 0)); head.add(box(0.06, 0.12, 0.06, d, 0.2, -0.13, 0)); // beard
  for (const z of [-0.06, 0.06]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 6), d); h.position.set(0.02, 0.15, z); h.rotation.z = 0.6; head.add(h); }
  head.position.set(0.42, 0.82, 0); head.name = "head"; g.add(head);
  for (const [x, z] of [[-0.28, -0.1], [0.28, -0.1], [-0.28, 0.1], [0.28, 0.1]]) g.add(cyl(0.035, 0.46, d, x, 0.23, z, 6));
  const tail = box(0.06, 0.16, 0.05, m, -0.38, 0.8, 0); tail.rotation.z = -0.5; g.add(tail);
  return g;
}
export function helicopter() {
  const g = new THREE.Group(); const wM = toon("#e7e3d8"), rM = toon("#c0392b"), dM = toon("#2b2b2e");
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), wM); body.scale.set(2.2, 1.1, 1.1); g.add(body);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon("#2f4a55")); glass.scale.set(1.2, 0.9, 1.0); glass.position.set(1.2, 0.05, 0); glass.rotation.z = -1.2; g.add(glass);
  g.add(box(3.4, 0.08, 1.12, rM, -0.2, -0.1, 0));
  const boom = cyl(0.22, 4.2, wM, -3.6, 0.3, 0, 12); boom.rotation.z = Math.PI / 2 - 0.08; g.add(boom);
  g.add(box(0.12, 1.2, 0.08, wM, -5.6, 0.8, 0));
  const tr = new THREE.Group(); tr.add(box(0.06, 1.1, 0.1, dM)); tr.position.set(-5.6, 0.9, 0.12); tr.name = "tail"; g.add(tr);
  g.add(cyl(0.12, 0.5, dM, 0, 1.25, 0, 10));
  const rotor = new THREE.Group(); for (const a of [0, Math.PI / 2]) { const b = box(9, 0.05, 0.3, dM); b.rotation.y = a; rotor.add(b); } rotor.position.y = 1.5; rotor.name = "rotor"; g.add(rotor);
  for (const z of [-0.8, 0.8]) { g.add(box(3, 0.08, 0.08, dM, 0, -1.4, z)); g.add(box(0.06, 0.4, 0.06, dM, 0.6, -1.2, z)); g.add(box(0.06, 0.4, 0.06, dM, -0.6, -1.2, z)); }
  return g;
}
/** a small whitewashed shrine (a marabout) half buried by a sand drift */
export function shrine() {
  const g = new THREE.Group(); const w = toon("#e8dfcc");
  g.add(box(3.2, 2.6, 3.2, w, 0, 1.3, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), w); dome.position.y = 2.6; g.add(dome);
  g.add(box(3.4, 0.2, 3.4, toon("#d6ccb6"), 0, 2.6, 0));
  g.add(box(0.9, 1.5, 0.12, toon("#1a1410"), 0, 0.75, 1.6)); // the doorway
  const drift = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon("#d6a35c", { map: sandTex([4, 4]) })); drift.scale.set(1.3, 0.45, 1); drift.position.set(-2.2, 0, 0.6); g.add(drift);
  return g;
}
export function bat() {
  const g = new THREE.Group(); const m = toon("#1a1614");
  g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.1, 4, 8), m));
  for (const s of [-1, 1]) { const wing = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 3), m); wing.rotation.z = s * 0.5; wing.position.x = s * 0.06; wing.name = "w"; g.add(wing); }
  return g;
}
/** a nomad tent: a low cloth roof on poles, rugs and a teapot */
export function tent() {
  const g = new THREE.Group(); const cloth = toon("#6b4a32", { side: THREE.DoubleSide }), pole = toon("#3a2a1c");
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(7, 5, 14, 10), cloth); roof.rotation.x = -Math.PI / 2;
  const p = roof.geometry.attributes.position.array as Float32Array; for (let i = 0; i < p.length; i += 3) p[i + 2] = 0.5 * Math.cos(p[i] * 0.9) * Math.cos(p[i + 1] * 0.9) + 0.3;
  roof.geometry.computeVertexNormals(); roof.position.y = 1.9; g.add(roof);
  for (const [x, z] of [[-3.3, -2.3], [3.3, -2.3], [-3.3, 2.3], [3.3, 2.3], [0, 0]]) g.add(cyl(0.05, x === 0 ? 2.4 : 1.6, pole, x, x === 0 ? 1.2 : 0.8, z, 6));
  g.add(box(6.8, 1.6, 0.05, toon("#5a3c28", { side: THREE.DoubleSide }), 0, 0.9, -2.45));
  g.add(box(3.2, 0.03, 2.2, toon("#a8322a"), -0.6, 0.02, 0.2)); g.add(box(1.8, 0.035, 1.4, toon("#e8c45a"), 1.4, 0.025, 0.6));
  const pot = new THREE.Group(); pot.add(cyl(0.12, 0.16, toon("#c9c9c0"), 0, 0.08, 0, 12)); const sp = cyl(0.02, 0.18, toon("#c9c9c0"), 0.12, 0.14, 0, 6); sp.rotation.z = -0.9; pot.add(sp); pot.position.set(0.6, 0.04, 0.9); g.add(pot);
  for (let i = 0; i < 3; i++) g.add(cyl(0.035, 0.07, toon("#e8e0c8"), 0.85 + i * 0.12, 0.07, 1.05, 8));
  return g;
}
