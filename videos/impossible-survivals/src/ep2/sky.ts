// Shared pieces for episode 2 (the sky stories): sky domes, clouds and storm cells, lightning, rain and hail, parachutes, a
// paraglider wing, and the aircraft (a 1950s navy fighter, a Lancaster, a B-17, the tail of a DC-9). Simple shapes in the
// channel's toon look, our own designs. Everything is deterministic (no Math.random), so every render tab draws the same frame.
import * as THREE from "three";
import { box, cyl, glow, gradTex, noInk, toon } from "../w/kit3d";

export const R = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const sm = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const L3 = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];

/** a sky sphere painted with a vertical gradient (bottom to top) */
export function skyDome(stops: [number, string][], r = 480) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: gradTex(stops), side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; return noInk(m);
}
/** one puffy cloud: a cluster of squashed balls with a flatter bottom */
export function cloud(size = 10, seed = 1, colors = ["#eef1f4", "#d9dee6", "#c3cad6"]) {
  const g = new THREE.Group(); const mats = colors.map((c) => toon(c)); const n = 6 + Math.floor(R(seed) * 6);
  for (let i = 0; i < n; i++) {
    const r = size * (0.28 + 0.3 * R(seed + i * 7)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mats[i % mats.length]);
    b.position.set((R(seed + i * 3) - 0.5) * size * 1.6, (R(seed + i * 5)) * size * 0.35, (R(seed + i * 11) - 0.5) * size * 0.9); b.scale.y = 0.72; g.add(b);
  }
  return g;
}
/** a field of clouds in a slab [x/z spread, y range] */
export function cloudField(n: number, spread: number, y0: number, y1: number, size: number, seed = 3, colors?: string[]) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const c = cloud(size * (0.6 + 0.8 * R(seed + i)), seed + i * 13, colors); c.position.set((R(seed + i * 2) - 0.5) * spread, lerp(y0, y1, R(seed + i * 4)), (R(seed + i * 6) - 0.5) * spread); g.add(c); }
  return g;
}
/** a towering thunderstorm (cumulonimbus): a dark column with a flat anvil on top; height in metres of the scene */
export function stormCell(h = 120, r = 40, seed = 5) {
  const g = new THREE.Group(); const cols = ["#3c4352", "#4a5263", "#2c3240", "#596274"];
  for (let i = 0; i < 26; i++) { const k = i / 26; const c = cloud(r * (0.5 + 0.5 * Math.sin(k * 3)), seed + i * 17, cols); c.position.set((R(seed + i) - 0.5) * r * 0.7, k * h * 0.82, (R(seed + i * 2) - 0.5) * r * 0.7); g.add(c); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const c = cloud(r * 0.7, seed + 90 + i, cols); c.position.set(Math.cos(a) * r * 1.6 * (0.6 + 0.4 * R(i)), h * 0.9 + R(i + 3) * 6, Math.sin(a) * r * 0.9); c.scale.y = 0.45; g.add(c); }
  return g;
}
/** a jagged lightning bolt from a to b (glowing, no ink); show/hide it with .visible */
export function bolt(a: THREE.Vector3, b: THREE.Vector3, seed = 1, width = 0.35, jag = 0.12) {
  // a thin, sharp, many-kinked crack (not a beam): a bright white core plus a faint blue halo, and three forks
  const N = 26; const pts: THREE.Vector3[] = []; const len = a.distanceTo(b); let off = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const p = a.clone().lerp(b, i / N); if (i && i < N) { off.add(new THREE.Vector3((R(seed + i) - 0.5) * len * jag * 0.7, 0, (R(seed + i * 3) - 0.5) * len * jag * 0.7)); off.multiplyScalar(0.8); p.add(off); } pts.push(p); }
  const g = new THREE.Group(); const w = width * 0.35;
  const tube = (ps: THREE.Vector3[], r: number, segs: number) => { const c = new THREE.CatmullRomCurve3(ps, false, "catmullrom", 0); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, segs, r, 5), glow("#ffffff", 2.6))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, segs, r * 3.2, 5), Object.assign(glow("#9fb8ff", 0.6), { transparent: true, opacity: 0.14, depthWrite: false }))); };
  tube(pts, w, 160);
  for (const [k, sx, sl] of [[7, 1, 0.22], [12, -1, 0.17], [18, 1, 0.12]] as number[][]) {
    const br = pts[k].clone(); const f: THREE.Vector3[] = [br]; let q = br.clone();
    for (let j = 1; j <= 6; j++) { q = q.clone().add(new THREE.Vector3(sx * len * sl * 0.12 + (R(seed + k + j) - 0.5) * len * 0.04, -len * sl * 0.16, (R(seed + k * j) - 0.5) * len * 0.04)); f.push(q); }
    tube(f, w * 0.55, 40);
  }
  return noInk(g);
}
/** flicker of a lightning strike at time `at` (returns 0..1 brightness: two quick flashes) */
export const strike = (t: number, at: number) => { const u = t - at; if (u < 0 || u > 0.45) return 0; return u < 0.06 ? 1 : u < 0.12 ? 0.2 : u < 0.2 ? 0.9 : Math.max(0, 1 - (u - 0.2) / 0.25) * 0.6; };

/** falling particles (rain, hail, snow, plaster) in a box around `center`, wrapping; deterministic */
export class Fall {
  obj: THREE.Object3D; private base: Float32Array; private geo: THREE.BufferGeometry;
  constructor(n: number, public size: [number, number, number], public center: [number, number, number], public vel: [number, number, number], o: { color?: string; px?: number; balls?: number } = {}) {
    this.base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { this.base[i * 3] = (R(i * 3 + 1) - 0.5) * size[0]; this.base[i * 3 + 1] = (R(i * 3 + 2) - 0.5) * size[1]; this.base[i * 3 + 2] = (R(i * 3 + 3) - 0.5) * size[2]; }
    if (o.balls) {
      const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(o.balls, 0), toon(o.color ?? "#e6eef5"), n); m.frustumCulled = false; this.obj = m; this.geo = m.geometry;
    } else {
      this.geo = new THREE.BufferGeometry(); this.geo.setAttribute("position", new THREE.BufferAttribute(this.base.slice(), 3));
      this.obj = noInk(new THREE.Points(this.geo, new THREE.PointsMaterial({ color: o.color ?? "#cfd8e6", size: o.px ?? 2.2, sizeAttenuation: false, transparent: true, opacity: 0.75, depthWrite: false })));
    }
    this.obj.position.set(...center);
  }
  update(t: number) {
    const wrap = (v: number, w: number) => ((((v + w / 2) % w) + w) % w) - w / 2; const m = new THREE.Matrix4(); const n = this.base.length / 3;
    const p = this.obj instanceof THREE.InstancedMesh ? null : (this.geo.attributes.position.array as Float32Array);
    for (let i = 0; i < n; i++) {
      const sp = 0.75 + 0.5 * R(i * 7 + 5);
      const x = wrap(this.base[i * 3] + this.vel[0] * t * sp, this.size[0]), y = wrap(this.base[i * 3 + 1] + this.vel[1] * t * sp, this.size[1]), z = wrap(this.base[i * 3 + 2] + this.vel[2] * t * sp, this.size[2]);
      if (p) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; }
      else { m.makeRotationFromEuler(new THREE.Euler(t * 3 + i, t * 2 + i * 0.5, 0)); m.setPosition(x, y, z); (this.obj as THREE.InstancedMesh).setMatrixAt(i, m); }
    }
    if (p) this.geo.attributes.position.needsUpdate = true; else (this.obj as THREE.InstancedMesh).instanceMatrix.needsUpdate = true;
  }
}

/** a round parachute canopy (open = 0..1 blooms it), lines that end at two points you set every frame (the person's hands) */
export class Chute {
  root = new THREE.Group(); canopy: THREE.Group; private lines: THREE.LineSegments; private rim: THREE.Vector3[] = [];
  constructor(color = "#e8e2d2", stripe = "#c0392b", public r = 3.6) {
    this.canopy = new THREE.Group(); const gores = 16;
    for (let i = 0; i < gores; i++) {
      const g = new THREE.SphereGeometry(r, 4, 10, (i / gores) * Math.PI * 2, (Math.PI * 2) / gores, 0, Math.PI * 0.42);
      const m = new THREE.Mesh(g, toon(i % 4 === 0 ? stripe : color, { side: THREE.DoubleSide })); m.scale.y = 0.62; this.canopy.add(m);
    }
    for (let i = 0; i < gores; i++) { const a = (i / gores) * Math.PI * 2; this.rim.push(new THREE.Vector3(Math.sin(a) * r * Math.sin(Math.PI * 0.42), r * 0.62 * Math.cos(Math.PI * 0.42), Math.cos(a) * r * Math.sin(Math.PI * 0.42))); }
    this.lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(gores * 6), 3)), new THREE.LineBasicMaterial({ color: "#2a2622" }));
    this.root.add(this.canopy); this.root.add(noInk(this.lines)); this.lines.frustumCulled = false;
  }
  /** canopy centre at `top` (world), bloom 0..1, sway; lines to the two hands (world) */
  set(top: THREE.Vector3, open: number, l: THREE.Vector3, rr: THREE.Vector3, tilt = 0) {
    this.canopy.position.copy(top); const s = Math.max(0.05, open); this.canopy.scale.set(0.15 + 0.85 * s, 0.6 + 0.4 * s, 0.15 + 0.85 * s); this.canopy.rotation.z = tilt; this.canopy.updateMatrixWorld(true);
    const p = this.lines.geometry.attributes.position.array as Float32Array; const v = new THREE.Vector3();
    this.rim.forEach((q, i) => { v.copy(q); this.canopy.localToWorld(v); const h = v.x < top.x ? l : rr; p.set([v.x, v.y, v.z, h.x, h.y, h.z], i * 6); });
    this.lines.geometry.attributes.position.needsUpdate = true;
  }
}
/** a paraglider wing (arched ram-air wing, 11 m span) with lines to two harness points set every frame */
export class Wing {
  root = new THREE.Group(); wing = new THREE.Group(); private lines: THREE.LineSegments; private anchors: THREE.Vector3[] = [];
  constructor(top = "#f2c230", bottom = "#d0442a") {
    const cells = 22, span = 11, arc = 1.9;
    for (let i = 0; i < cells; i++) {
      const a0 = (i / cells - 0.5) * arc, a1 = ((i + 1) / cells - 0.5) * arc; const R0 = span / arc;
      const x = Math.sin((a0 + a1) / 2) * R0, y = Math.cos((a0 + a1) / 2) * R0 - R0;
      const c = new THREE.Mesh(new THREE.BoxGeometry(span / cells * 1.02, 0.32, 2.4 * (1 - 0.35 * Math.abs((a0 + a1) / arc))), toon(i % 2 ? top : bottom));
      c.position.set(x, y, 0); c.rotation.z = -(a0 + a1) / 2; this.wing.add(c);
      if (i % 3 === 0) for (const z of [-0.6, 0.5]) this.anchors.push(new THREE.Vector3(x, y - 0.16, z));
    }
    this.lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.anchors.length * 6), 3)), new THREE.LineBasicMaterial({ color: "#1d1d1d" }));
    this.lines.frustumCulled = false; this.root.add(this.wing); this.root.add(noInk(this.lines));
  }
  set(top: THREE.Vector3, rotY: number, l: THREE.Vector3, r: THREE.Vector3, roll = 0) {
    this.wing.position.copy(top); this.wing.rotation.set(0, rotY, roll); this.wing.updateMatrixWorld(true);
    const p = this.lines.geometry.attributes.position.array as Float32Array; const v = new THREE.Vector3();
    this.anchors.forEach((q, i) => { v.copy(q); this.wing.localToWorld(v); const local = q.x; const h = local < 0 ? l : r; p.set([v.x, v.y, v.z, h.x, h.y, h.z], i * 6); });
    this.lines.geometry.attributes.position.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- aircraft (nose toward +x)
/** a 1950s carrier fighter with a high swept wing (in the spirit of the F8U Crusader): grey and white, navy-blue tail number */
export function fighter() {
  const g = new THREE.Group(); const grey = toon("#9aa3ad"), white = toon("#e7e9ea"), dark = toon("#2b2f36"), glass = toon("#5a7f9e");
  const body = cyl(0.62, 13, grey, 0, 0, 0, 16); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.6, 16), grey); nose.rotation.z = -Math.PI / 2; nose.position.x = 7.8; g.add(nose);
  const intake = cyl(0.66, 0.5, dark, 6.3, -0.3, 0, 16); intake.rotation.z = Math.PI / 2; g.add(intake);
  const can = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass); can.scale.set(2.2, 0.9, 0.9); can.position.set(4.4, 0.45, 0); g.add(can);
  const wingS = new THREE.Shape(); wingS.moveTo(0, 0); wingS.lineTo(-3.2, 5.4); wingS.lineTo(-4.6, 5.4); wingS.lineTo(-3.6, 0); wingS.lineTo(0, 0);
  for (const s of [1, -1]) { const w = new THREE.Mesh(new THREE.ExtrudeGeometry(wingS, { depth: 0.14, bevelEnabled: false }), white); w.rotation.x = s * Math.PI / 2; w.position.set(1.6, 0.5, 0); if (s < 0) w.scale.y = 1; g.add(w); }
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-2.0, 2.7); fin.lineTo(-3.0, 2.7); fin.lineTo(-2.4, 0); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.12, bevelEnabled: false }), grey); f.position.set(-3.6, 0.4, -0.06); g.add(f);
  for (const s of [1, -1]) { const st = box(2.0, 0.1, 2.2, grey, -5.2, 0, s * 1.3); st.rotation.y = s * 0.5; g.add(st); }
  const exh = cyl(0.45, 0.3, dark, -6.6, 0, 0, 14); exh.rotation.z = Math.PI / 2; g.add(exh);
  const flame = noInk(new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.2, 12), glow("#ffb060", 3))); flame.rotation.z = Math.PI / 2; flame.position.x = -7.8; flame.name = "flame"; g.add(flame);
  return g;
}
/** a four-engine WW2 bomber. kind "lancaster": twin tail, rear gun turret; kind "b17": single tall fin, ball turret underneath */
export function bomber(kind: "lancaster" | "b17") {
  const g = new THREE.Group(); const L = kind === "lancaster"; const skin = toon(L ? "#3c4034" : "#8b8a6e"), under = toon(L ? "#141414" : "#a9ab9f"), dark = toon("#1c1d1f"), glass = toon("#6f8ea6", { transparent: true, opacity: 0.85 });
  const body = cyl(1.25, 20, skin, 0, 0, 0, 18); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.25, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); nose.rotation.z = -Math.PI / 2; nose.position.x = 10; g.add(nose);
  const tailcone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 4, 18), skin); tailcone.rotation.z = Math.PI / 2; tailcone.position.x = -12; g.add(tailcone);
  g.add(box(4.2, 0.3, 31, skin, 2.2, 0.2, 0)); // wing
  for (const z of [-5.2, -9.6, 5.2, 9.6]) { const e = cyl(0.62, 3.2, dark, 3.6, 0.05, z, 14); e.rotation.z = Math.PI / 2; g.add(e);
    const disc = noInk(new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), new THREE.MeshBasicMaterial({ color: "#2a2a2a", transparent: true, opacity: 0.18, side: THREE.DoubleSide }))); disc.rotation.y = Math.PI / 2; disc.position.set(5.25, 0.05, z); g.add(disc); }
  g.add(box(3.2, 0.2, 11, skin, -11.5, 0.6, 0)); // tailplane
  if (L) { for (const z of [-5.4, 5.4]) { const f = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), skin); f.scale.set(0.9, 1.25, 1); f.position.set(-11.8, 1.4, z); g.add(f); const fb = f.clone(); fb.rotation.y = Math.PI; g.add(fb); } }
  else { const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(-5.5, 4.6); fs.lineTo(-7.4, 4.6); fs.lineTo(-7.6, 0); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.2, bevelEnabled: false }), skin); f.position.set(-6, 0.9, -0.1); g.add(f); }
  // the tail gunner's turret (lancaster: at the very back) / the ball turret (b17: under the belly)
  const tur = new THREE.Group(); tur.name = "turret";
  const ball = new THREE.Mesh(new THREE.SphereGeometry(L ? 0.95 : 0.85, 18, 14), glass); tur.add(ball);
  for (const s of [-0.18, 0.18]) { const gun = cyl(0.05, 1.8, dark, 1.1, 0, s, 6); gun.rotation.z = Math.PI / 2; tur.add(gun); }
  if (L) tur.position.set(-14.2, 0.1, 0); else { tur.position.set(-1, -1.35, 0); }
  g.add(tur); g.userData.belly = under; return g;
}
/** a little fire on an object: flickering flames (cones), call flames.update(t) */
export class Flames {
  root = new THREE.Group(); private f: THREE.Mesh[] = [];
  constructor(n = 8, size = 1, seed = 2) { for (let i = 0; i < n; i++) { const m = noInk(new THREE.Mesh(new THREE.ConeGeometry(0.3 * size, 1.4 * size, 8), glow(i % 2 ? "#ff8a2a" : "#ffd060", 3))); m.position.set((R(seed + i) - 0.5) * size, 0.6 * size, (R(seed + i * 2) - 0.5) * size); this.root.add(m); this.f.push(m); } }
  update(t: number) { this.f.forEach((m, i) => { const k = 0.7 + 0.45 * Math.sin(t * (9 + i) + i * 2.1) + 0.2 * Math.sin(t * 23 + i); m.scale.set(1, Math.max(0.3, k), 1); m.position.y = 0.6 * k; }); }
}
