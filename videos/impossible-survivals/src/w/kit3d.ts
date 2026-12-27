// 3D set pieces for the survival channel (graphic-novel look). Everything is built from simple shapes with flat,
// banded "toon" shading; the ink pass outlines it and the hatch pass draws the shadows. Our own designs.
import * as THREE from "three";
import { NOINK } from "./ink";

// ---------------------------------------------------------------- materials
let grad: THREE.DataTexture | null = null;
const gradMap = () => {
  if (grad) return grad;
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; return grad;
};
export const toon = (color: THREE.ColorRepresentation, o: { map?: THREE.Texture; emissive?: THREE.ColorRepresentation; ei?: number; side?: THREE.Side; transparent?: boolean; opacity?: number } = {}) =>
  new THREE.MeshToonMaterial({ color, gradientMap: gradMap(), map: o.map ?? null, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: o.transparent ?? false, opacity: o.opacity ?? 1 });
export const glow = (color: THREE.ColorRepresentation, k = 3) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: true }); return m; };
export const noInk = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ---------------------------------------------------------------- painted textures (canvas)
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const rnd = (s: number) => { let x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
export const steelTex = (base = "#55686b", repeat: [number, number] = [4, 2]) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.04 * rnd(i)})`; g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 30 * rnd(i + 3), 4); } // brushed streaks
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,50,20,${0.12 * rnd(i + 9)})`; g.beginPath(); g.ellipse(rnd(i + 4) * 512, rnd(i + 5) * 512, 18 * rnd(i + 6), 40 * rnd(i + 7), 0, 0, 7); g.fill(); } // rust stains
  g.strokeStyle = "rgba(10,12,12,0.85)"; g.lineWidth = 5; g.strokeRect(2, 2, 508, 508); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
  g.fillStyle = "rgba(10,12,12,0.9)"; for (let i = 0; i < 16; i++) { for (const x of [14, 242, 270, 498]) { g.beginPath(); g.arc(x, 16 + i * 32, 4, 0, 7); g.fill(); } }
}, repeat);
export const woodTex = (repeat: [number, number] = [2, 2]) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#6f5236" : "#84623f"; g.fillRect(0, i * 32, 256, 32); g.fillStyle = "#1a120c"; g.fillRect(0, i * 32, 256, 3); }
  for (let i = 0; i < 120; i++) { g.strokeStyle = "rgba(30,18,8,0.25)"; g.beginPath(); const y = rnd(i) * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 160, y - 6, 256, y + 2); g.stroke(); }
}, repeat);
export const sandTex = (repeat: [number, number] = [8, 8]) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#8a7a55"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? "255,240,200" : "30,25,15"},${0.15 * rnd(i + 1)})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 2, 2); }
  for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(40,32,18,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 32 + 10); g.bezierCurveTo(90, i * 32, 170, i * 32 + 22, 256, i * 32 + 10); g.stroke(); }
}, repeat);
export const gradTex = (stops: [number, string][], vertical = true) => canvasTex(vertical ? 8 : 256, vertical ? 256 : 8, (g) => {
  const gr = vertical ? g.createLinearGradient(0, 256, 0, 0) : g.createLinearGradient(0, 0, 256, 0); stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
export const radialTex = (inner: string, outer: string) => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
export const textTex = (text: string, color = "#f1ead8", font = "120px Anton", w = 1024, h = 200) => canvasTex(w, h, (g) => {
  g.font = font; g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 6);
});

// ---------------------------------------------------------------- helpers
export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
export const cyl = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); return o; };
export const group = (...c: THREE.Object3D[]) => { const g = new THREE.Group(); c.forEach((o) => g.add(o)); return g; };

// ---------------------------------------------------------------- the tugboat (our own design: a squat offshore tug, ~24 m)
export function tug(o: { lit?: boolean; name?: boolean; cut?: boolean } = {}) {
  const g = new THREE.Group();
  const hullRed = toon("#9e2f24"), hullDark = toon("#2b2b2e"), white = toon("#e7e3d8"), steel = toon("#8a9597"), black = toon("#161616");
  // hull: a side profile extruded across the beam
  const s = new THREE.Shape(); s.moveTo(-12, 1.2); s.lineTo(-11.4, -1.6); s.quadraticCurveTo(-8, -2.6, 0, -2.6); s.quadraticCurveTo(9, -2.6, 11.5, -1); s.lineTo(12.8, 2.0); s.lineTo(-12, 1.6); s.closePath();
  const hullG = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.4, bevelSegments: 3, steps: 1, curveSegments: 18 }); hullG.translate(0, 0, -4);
  const hull = new THREE.Mesh(hullG, hullRed); g.add(hull);
  const boot = box(23.6, 0.35, 9.0, hullDark, 0, -0.2, 0); g.add(boot); // black boot-top line
  g.add(box(24.4, 0.3, 9.2, toon("#d8d2c4"), 0.3, 1.75, 0)); // gunwale
  g.add(box(23, 0.2, 8.2, toon("#5f6b5e", { map: steelTex("#5f6b5e", [6, 2]) }), 0, 1.55, 0)); // deck
  // superstructure
  const house = box(9, 2.6, 6.2, white, 3.5, 3.0, 0); g.add(house);
  const bridge = box(6, 2.2, 5.6, white, 4.4, 5.4, 0); g.add(bridge);
  const winM = o.lit ? glow("#ffcf7a", 2.6) : toon("#2f4a55");
  for (let i = 0; i < 4; i++) g.add(box(0.05, 0.9, 1.0, winM, 7.43, 5.6, -2.1 + i * 1.4));
  for (let i = 0; i < 3; i++) { g.add(box(1.0, 0.8, 0.05, winM, 2.6 + i * 1.8, 5.6, 2.82)); g.add(box(1.0, 0.8, 0.05, winM, 2.6 + i * 1.8, 5.6, -2.82)); }
  for (let i = 0; i < 4; i++) { const p = cyl(0.32, 0.05, winM, 0.6 + i * 2.0, 3.2, 3.12, 16); p.rotation.x = Math.PI / 2; g.add(p); const q = p.clone(); q.position.z = -3.12; g.add(q); }
  g.add(box(6.6, 0.25, 6.2, toon("#cfc9bb"), 4.4, 6.6, 0)); // bridge roof
  g.add(cyl(0.12, 4.5, steel, 5.0, 8.9, 0)); g.add(box(0.12, 0.12, 2.6, steel, 5.0, 10.0, 0)); // mast and yard
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), glow("#fff1c4", 4)); lamp.position.set(5.0, 11.2, 0); g.add(noInk(lamp));
  // funnels
  for (const z of [-1.6, 1.6]) { const f = cyl(0.55, 3.0, toon("#c9a227"), 0.2, 7.6, z); g.add(f); g.add(cyl(0.58, 0.5, black, 0.2, 9.0, z)); }
  // aft working deck: winch drum, towing pins, bollards
  const drum = cyl(0.9, 3.2, steel, -5.5, 2.6, 0); drum.rotation.x = Math.PI / 2; g.add(drum);
  for (const z of [-3.4, 3.4]) { g.add(cyl(0.3, 0.8, black, -9, 2.0, z, 10)); g.add(cyl(0.3, 0.8, black, -2, 2.0, z, 10)); }
  for (const z of [-0.7, 0.7]) g.add(cyl(0.18, 1.4, toon("#c9a227"), -11, 2.3, z, 10));
  // railings
  for (let i = 0; i < 10; i++) for (const z of [-4.35, 4.35]) g.add(box(0.07, 1.0, 0.07, white, -11 + i * 2.3, 2.3, z));
  for (const z of [-4.35, 4.35]) g.add(box(22, 0.07, 0.07, white, -0.5, 2.8, z));
  // tyre fenders along the side
  for (let i = 0; i < 5; i++) for (const z of [-4.55, 4.55]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.2, 8, 16), black); t.position.set(-9 + i * 3.1, 0.9, z); g.add(t); }
  // lifebuoys
  for (const z of [-3.15, 3.15]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 20), toon("#e8572a")); b.position.set(-0.9, 3.0, z); g.add(b); }
  if (o.name) for (const z of [-4.62, 4.62]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: textTex("JASCON-4"), transparent: true, depthWrite: false })); n.position.set(7.2, 0.3, z); if (z < 0) n.rotation.y = Math.PI; g.add(noInk(n)); }
  return g;
}

// ---------------------------------------------------------------- sea surface with moving swell
export class Sea {
  mesh: THREE.Mesh; geo: THREE.PlaneGeometry; base: Float32Array;
  constructor(size = 400, seg = 160, color = "#1d4f5a", public amp = 1, opts: { side?: THREE.Side } = {}) {
    this.geo = new THREE.PlaneGeometry(size, size, seg, seg); this.geo.rotateX(-Math.PI / 2);
    this.base = (this.geo.attributes.position.array as Float32Array).slice();
    this.mesh = new THREE.Mesh(this.geo, new THREE.MeshToonMaterial({ color, gradientMap: gradMap(), side: opts.side ?? THREE.DoubleSide }));
  }
  height(x: number, z: number, t: number) {
    const a = this.amp;
    return a * (0.9 * Math.sin(x * 0.11 + t * 0.9) + 0.6 * Math.sin(z * 0.17 - t * 1.1 + x * 0.05) + 0.25 * Math.sin((x + z) * 0.45 + t * 2.2));
  }
  update(t: number) {
    const p = this.geo.attributes.position.array as Float32Array;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = this.height(this.base[i], this.base[i + 2], t);
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

// ---------------------------------------------------------------- underwater dressing: light shafts, floating specks, bubbles
export function shafts(n: number, spread: number, top: number, len: number, color = "#9fe8dc", k = 0.22) {
  const g = new THREE.Group(); const tex = gradTex([[0, "rgba(255,255,255,0)"], [0.6, "rgba(255,255,255,0.6)"], [1, "rgba(255,255,255,1)"]]);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + 2.5 * rnd(i), len), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(color).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set((rnd(i + 3) - 0.5) * spread, top - len / 2, (rnd(i + 7) - 0.5) * spread); m.rotation.set(0, rnd(i + 11) * Math.PI, (rnd(i + 13) - 0.5) * 0.35);
    g.add(m);
  }
  return noInk(g);
}
export class Specks {
  pts: THREE.Points; base: Float32Array;
  constructor(n: number, size: [number, number, number], center: [number, number, number] = [0, 0, 0], color = "#bfeee6", px = 3, opacity = 0.7) {
    const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = center[0] + (rnd(i) - 0.5) * size[0]; p[i * 3 + 1] = center[1] + (rnd(i + 0.3) - 0.5) * size[1]; p[i * 3 + 2] = center[2] + (rnd(i + 0.7) - 0.5) * size[2]; }
    this.base = p.slice(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: px, sizeAttenuation: false, transparent: true, opacity, depthWrite: false }));
    noInk(this.pts);
  }
  update(t: number, rise = 0.1, sway = 0.3, h = 10) {
    const p = this.pts.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < p.length; i += 3) { p[i] = this.base[i] + sway * Math.sin(t * 0.7 + i); p[i + 1] = this.base[i + 1] + ((t * rise + rnd(i)) % 1) * (rise ? h : 0) - (rise ? h / 2 : 0); }
    this.pts.geometry.attributes.position.needsUpdate = true;
  }
}
export function bubbles(n: number, area: [number, number, number], center: [number, number, number]) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#d8fff7", transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + 0.08 * rnd(i), 8, 6), m); b.userData.base = [center[0] + (rnd(i) - 0.5) * area[0], center[1], center[2] + (rnd(i + 5) - 0.5) * area[2], rnd(i + 9)]; g.add(b); }
  g.userData.h = area[1];
  return g;
}
export function updateBubbles(g: THREE.Object3D, t: number, speed = 0.8) {
  const h = g.userData.h as number;
  g.children.forEach((b, i) => { const [x, y, z, ph] = b.userData.base as number[]; b.position.set(x + 0.15 * Math.sin(t * 3 + i), y + ((t * speed + ph * h) % h), z); });
}

// ---------------------------------------------------------------- ship interiors (a box room seen from inside)
export function room(w: number, h: number, d: number, wall = "#55686b") {
  const g = new THREE.Group();
  const m = toon(wall, { map: steelTex(wall, [w / 2.2, h / 2.2]), side: THREE.BackSide });
  const r = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); r.position.y = h / 2; g.add(r);
  // floor plating and ceiling beams
  g.add(box(w, 0.06, d, toon("#3c4646", { map: steelTex("#3c4646", [w / 1.5, d / 1.5]) }), 0, 0.03, 0));
  for (let i = 0; i < Math.floor(w / 1.4); i++) g.add(box(0.18, 0.3, d, toon("#4a5a5c"), -w / 2 + 0.7 + i * 1.4, h - 0.15, 0));
  // a pipe run along the back wall, near the ceiling
  const p = cyl(0.08, w, toon("#8a9a9b"), 0, h - 0.55, -d / 2 + 0.2, 12); p.rotation.z = Math.PI / 2; g.add(p);
  const p2 = cyl(0.05, w, toon("#a2805a"), 0, h - 0.8, -d / 2 + 0.18, 10); p2.rotation.z = Math.PI / 2; g.add(p2);
  return g;
}
export function lampFixture(on = true, color = "#ffd28a") {
  const g = new THREE.Group();
  g.add(box(0.5, 0.12, 0.25, toon("#2a2a2a"), 0, 0, 0));
  const bulb = box(0.42, 0.12, 0.18, on ? glow(color, 3.5) : toon("#77756c"), 0, -0.11, 0); g.add(noInk(bulb));
  const cage = box(0.46, 0.04, 0.22, toon("#1d1d1d"), 0, -0.18, 0); g.add(cage);
  return g;
}
export function toilet() {
  const g = new THREE.Group(); const w = toon("#e9e6dc");
  g.add(box(0.42, 0.38, 0.55, w, 0, 0.19, 0)); g.add(box(0.46, 0.06, 0.6, w, 0, 0.41, 0.02));
  g.add(box(0.44, 0.45, 0.18, w, 0, 0.62, -0.3)); g.add(box(0.48, 0.05, 0.22, w, 0, 0.86, -0.3));
  return g;
}
export function sink() {
  const g = new THREE.Group(); const w = toon("#e9e6dc");
  g.add(box(0.55, 0.16, 0.42, w, 0, 0.82, 0)); g.add(box(0.1, 0.66, 0.1, w, 0, 0.4, -0.1));
  g.add(cyl(0.02, 0.18, toon("#b8bcbc"), 0, 0.98, -0.15, 8));
  g.add(box(0.5, 0.6, 0.03, toon("#9fb9c0"), 0, 1.45, -0.2)); // mirror
  return g;
}
export function porthole(r = 0.25, glass = "#1c3640", k = 0) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 10, 24), toon("#9a8a5a")); g.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(r, 24), k ? glow(glass, k) : toon(glass)); g.add(gl);
  return g;
}
export function door(w = 0.8, h = 1.7) {
  const g = new THREE.Group();
  g.add(box(w, h, 0.06, toon("#6f7d7e"), 0, h / 2, 0)); g.add(box(w + 0.12, 0.08, 0.1, toon("#3c4646"), 0, h + 0.04, 0));
  g.add(box(0.06, 0.2, 0.08, toon("#c9a227"), w / 2 - 0.12, h * 0.55, 0.05));
  return g;
}
export function table() { const g = new THREE.Group(); const m = toon("#7a5a3c", { map: woodTex([1, 1]) }); g.add(box(1.2, 0.06, 0.8, m, 0, 0.74, 0)); for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) g.add(box(0.05, 0.72, 0.05, toon("#3c3c3c"), x, 0.36, z)); return g; }
export function chair() { const g = new THREE.Group(); const m = toon("#5c7a80"); g.add(box(0.42, 0.05, 0.42, m, 0, 0.45, 0)); g.add(box(0.42, 0.45, 0.05, m, 0, 0.7, -0.2)); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) g.add(box(0.04, 0.45, 0.04, toon("#2c2c2c"), x, 0.22, z)); return g; }
export function stove() {
  const g = new THREE.Group(); const s = toon("#a9b1b0");
  g.add(box(1.4, 0.9, 0.7, s, 0, 0.45, 0)); g.add(box(1.44, 0.05, 0.74, toon("#2a2a2a"), 0, 0.92, 0));
  g.add(box(1.4, 0.06, 0.06, toon("#c9a227"), 0, 0.98, 0.34)); // rail (fiddle) so pots don't slide in a swell
  const pot = cyl(0.2, 0.25, toon("#c45a2c"), -0.35, 1.07, 0); g.add(pot); g.add(cyl(0.21, 0.03, toon("#1f1f1f"), -0.35, 1.2, 0));
  const pan = cyl(0.22, 0.06, toon("#2f2f2f"), 0.35, 0.98, 0); g.add(pan); g.add(box(0.35, 0.03, 0.05, toon("#2f2f2f"), 0.68, 0.99, 0));
  return g;
}
export function shelf(w = 1.6) {
  const g = new THREE.Group(); const m = toon("#7a5a3c", { map: woodTex([1, 1]) });
  g.add(box(w, 0.04, 0.3, m, 0, 0, 0)); g.add(box(w, 0.05, 0.03, toon("#3c3c3c"), 0, 0.07, 0.15));
  const cols = ["#c0392b", "#e8c45a", "#4e7d5b", "#d8d2c4", "#2f5e8a"];
  for (let i = 0; i < 7; i++) g.add(cyl(0.06, 0.16 + 0.06 * (i % 3), toon(cols[i % 5]), -w / 2 + 0.15 + i * (w - 0.3) / 6, 0.1 + 0.03 * (i % 3), 0, 10));
  return g;
}
export function bottle(color = "#3d6b4a") {
  const g = new THREE.Group(); const m = toon(color, { transparent: true, opacity: 0.92 });
  g.add(cyl(0.05, 0.18, m, 0, 0.09, 0, 12)); g.add(cyl(0.022, 0.07, m, 0, 0.22, 0, 10)); g.add(cyl(0.025, 0.02, toon("#d0d0d0"), 0, 0.26, 0, 10));
  return g;
}
