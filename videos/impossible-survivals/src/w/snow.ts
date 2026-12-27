// The mountain kit (Everest chapter): a snow field, jagged peaks, dome tents, a sleeping bag, a phone. Our own simple designs.
import * as THREE from "three";
import { box, cyl, glow, noInk, toon } from "./kit3d";

/** height of the snow field: a slope rising away from the camera, with drifts */
export const snowH = (x: number, z: number) => 0.06 * -z + 0.5 * Math.sin(x * 0.18 + z * 0.07) * Math.cos(z * 0.13) + 0.18 * Math.sin(x * 0.6 + z * 0.45);
export function snowField(size = 400, seg = 180, color = "#e6edf3") {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position.array as Float32Array; for (let i = 0; i < p.length; i += 3) p[i + 1] = snowH(p[i], p[i + 2]);
  g.computeVertexNormals(); return new THREE.Mesh(g, toon(color));
}
/** one jagged peak: rock cone with a snow cap */
export function peak(h: number, r: number, seed = 0) {
  const g = new THREE.Group();
  const rock = new THREE.ConeGeometry(r, h, 7, 4); const p = rock.attributes.position.array as Float32Array;
  for (let i = 0; i < p.length; i += 3) { if (p[i + 1] < h / 2 - 0.01) { const k = 1 + 0.18 * Math.sin(i * 1.7 + seed * 3.1); p[i] *= k; p[i + 2] *= k; } }
  rock.computeVertexNormals(); const m = new THREE.Mesh(rock, toon("#5a6070")); m.position.y = h / 2; g.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.52, h * 0.5, 7, 1), toon("#f2f5f8")); cap.position.y = h * 0.75 + 0.02; cap.rotation.y = 0.2; g.add(cap);
  return g;
}
/** a ring of peaks with one big pyramid (the summit) straight ahead */
export function range() {
  const g = new THREE.Group();
  const top = peak(150, 80, 1); top.position.set(0, 0, -300); g.add(top);
  for (let i = 0; i < 22; i++) {
    const a = -1.4 + (i / 21) * 2.8 + Math.PI; const d = 200 + ((i * 53) % 90);
    const p = peak(50 + ((i * 37) % 60), 40 + ((i * 17) % 30), i); p.position.set(Math.sin(a) * d, -8, Math.cos(a) * d); g.add(p);
  }
  return g;
}
/** the plume of snow blowing off the summit */
export function plume() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#f4f6f8", transparent: true, opacity: 0.22, depthWrite: false });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(5 + i * 1.6, 12, 8), m); s.position.set(i * 9, 149 - i * 2.2 + Math.sin(i) * 2, -300); s.scale.set(1.4, 0.28, 0.6); g.add(s); }
  return noInk(g);
}
export function domeTent(color = "#e8a22a") {
  const g = new THREE.Group(); const m = toon(color, { side: THREE.DoubleSide });
  const d = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); d.scale.y = 0.8; g.add(d);
  for (const a of [0.6, -0.6]) { const pole = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.02, 4, 24, Math.PI), toon("#2a2a2a")); pole.rotation.y = a; pole.scale.y = 0.8; g.add(pole); }
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16, 0, Math.PI), toon("#2a2014")); door.position.set(0, 0.01, 1.19); g.add(door);
  return g;
}
export function sleepingBag(color = "#c0392b") {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.3, 6, 12), toon(color)); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.7); g.add(b);
  for (let i = 0; i < 5; i++) g.add(box(0.02, 0.6, 0.48, toon("#2a2a2a"), -0.6 + i * 0.3, 0, 0));
  return g;
}
export function phone() { const g = new THREE.Group(); g.add(box(0.06, 0.2, 0.035, toon("#2a2c30"))); g.add(box(0.012, 0.06, 0.006, toon("#3a6a3a"), 0, 0.12, 0)); return g; }
/** a warm home interior (walls, window with daylight, a cabinet) */
export function homeRoom(w = 5, h = 2.7, d = 4, wall = "#d8c7a8") {
  const g = new THREE.Group();
  const r = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(wall, { side: THREE.BackSide })); r.position.y = h / 2; g.add(r);
  g.add(box(w, 0.04, d, toon("#8a6a4a"), 0, 0.02, 0));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), glow("#dfeaf2", 1.6)); win.position.set(-1.2, 1.6, -d / 2 + 0.01); g.add(noInk(win));
  g.add(box(1.36, 0.08, 0.06, toon("#f2eee6"), -1.2, 1.06, -d / 2 + 0.03)); g.add(box(0.06, 1.1, 0.06, toon("#f2eee6"), -1.2, 1.6, -d / 2 + 0.03));
  g.add(box(1.4, 0.9, 0.5, toon("#7a5a3c"), 1.3, 0.45, -d / 2 + 0.26)); g.add(box(1.4, 0.04, 0.52, toon("#e8e2d6"), 1.3, 0.92, -d / 2 + 0.26));
  for (let i = 0; i < 3; i++) g.add(box(0.3, 0.38, 0.03, toon(["#4a6a8a", "#a85a3a", "#6a8a4a"][i]), 0.9 + i * 0.4, 1.7, -d / 2 + 0.02)); // photos on the wall
  return g;
}
export { cyl };
