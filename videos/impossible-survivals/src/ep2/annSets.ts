// Episode 2 sample (28 Dec 2026): Ann Hodges, Sylacauga, Alabama, 30 Nov 1954. Our own sets, built from simple shapes in the
// channel's graphic-novel look, with the upgraded people (rigged 3D characters moved by motion capture, src/w/actor.ts).
import * as THREE from "three";
import { ShotDef, ShotView } from "../w/stage";
import { box, cyl, glow, noInk, toon, woodTex } from "../w/kit3d";
import { Actor, Layer, Paint } from "../w/actor";

const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L3 = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shake = (t: number, t0: number, amp = 0.06, len = 0.7): [number, number, number] => {
  const k = t < t0 ? 0 : Math.max(0, 1 - (t - t0) / len) ** 2 * amp;
  return [Math.sin(t * 91) * k, Math.sin(t * 77 + 1) * k, Math.sin(t * 63 + 2) * k * 0.5];
};
const add3 = (a: number[], b: number[]) => a.map((v, i) => v + b[i]) as [number, number, number];

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
// 1950s wallpaper: soft green with small cream diamonds and a thin stripe
const wallpaper = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#8fa58a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(240,230,200,0.55)";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 10); g.lineTo(cx - 7, cy); g.fill(); }
  g.fillStyle = "rgba(60,80,60,0.25)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 256);
}, [6, 2]);
const quiltTex = () => canvasTex(256, 256, (g) => {
  const cs = ["#b8483a", "#e8d6a8", "#4f6f9a", "#d9a441", "#7a9a6a", "#f2ece0"];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = cs[(x * 3 + y * 5) % cs.length]; g.fillRect(x * 32, y * 32, 32, 32); }
  g.strokeStyle = "rgba(20,15,10,0.7)"; g.lineWidth = 2; g.setLineDash([4, 4]); for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); }
}, [1, 1]);
const grilleTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#c9b48a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(90,60,30,0.5)"; g.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  g.strokeStyle = "#4a2e18"; g.lineWidth = 10; for (const x of [80, 128, 176]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 236); g.stroke(); }
});
const dialTex = () => canvasTex(256, 64, (g) => {
  g.fillStyle = "#f2dc9a"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#3a2410"; g.font = "bold 14px sans-serif";
  ["55", "70", "90", "110", "130", "160"].forEach((s, i) => g.fillText(s, 14 + i * 42, 40)); g.fillStyle = "#c0392b"; g.fillRect(120, 8, 3, 48);
});
const skyTex = (top: string, bot: string) => canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });

// ---------------------------------------------------------------- the meteorite
export const makeRock = (r = 0.09) => {
  const g = new THREE.IcosahedronGeometry(r, 3); const p = g.getAttribute("position"); const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.18 * Math.sin(v.x * 61) * Math.cos(v.y * 47) + 0.12 * Math.sin(v.z * 83 + v.x * 20); v.multiplyScalar(n); v.x *= 1.25; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon("#2c2824")); m.castShadow = true; return m;
};
const fireball = () => {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), glow("#fff2c0", 6)); g.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff7a2a").multiplyScalar(2.5), transparent: true, opacity: 0.5, depthWrite: false })); g.add(halo);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a3a").multiplyScalar(2.2), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  tail.geometry.translate(0, -7, 0); g.add(tail);
  return noInk(g);
};
/** point a fireball group along its travel direction (tail behind it) */
const aim = (f: THREE.Object3D, dir: THREE.Vector3) => { f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); };

// chunks of plaster, wood and dust: deterministic flight from a burst point
class Debris {
  mesh: THREE.InstancedMesh; dust: THREE.Points; private n: number; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler();
  constructor(n = 90, color = "#e8dcc4", private floor = 0) {
    this.n = n; this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon(color), n); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(400 * 3), 3));
    this.dust = noInk(new THREE.Points(dg, new THREE.PointsMaterial({ color: "#d8ccb4", size: 0.05, transparent: true, opacity: 0.6, depthWrite: false })));
    this.hide();
  }
  hide() { for (let i = 0; i < this.n; i++) { this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); } this.mesh.instanceMatrix.needsUpdate = true; this.dust.visible = false; }
  set(t: number, at: THREE.Vector3, down = -1, spread = 1.2) {
    if (t < 0) { this.hide(); return; }
    for (let i = 0; i < this.n; i++) {
      const vx = (rnd(i) - 0.5) * spread * 2, vz = (rnd(i + 50) - 0.5) * spread * 2, vy = down * (0.5 + rnd(i + 99) * 2.2);
      let y = at.y + vy * t - 4.9 * t * t; const x = at.x + vx * t, z = at.z + vz * t; const s = 0.02 + rnd(i + 7) * 0.07;
      y = Math.max(this.floor + s / 2, y);
      this.e.set(t * (3 + rnd(i) * 9), t * 4 * rnd(i + 3), t * 5); this.q.setFromEuler(y <= this.floor + s / 2 + 1e-3 ? new THREE.Euler(0, rnd(i) * 6, 0) : this.e);
      this.m.compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(s, s * 0.5, s * 0.8)); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    const p = this.dust.geometry.getAttribute("position") as THREE.BufferAttribute; this.dust.visible = true;
    for (let i = 0; i < p.count; i++) { const k = 1 - Math.exp(-t * 2.5); const r = 0.2 + 1.6 * rnd(i + 3) * k;
      const a = rnd(i) * 6.283, b = rnd(i + 9) * 3.14; p.setXYZ(i, at.x + Math.cos(a) * Math.sin(b) * r, Math.max(this.floor, at.y + Math.cos(b) * r * 0.6 - t * 0.35 * rnd(i + 5)), at.z + Math.sin(a) * Math.sin(b) * r); }
    p.needsUpdate = true; (this.dust.material as THREE.PointsMaterial).opacity = 0.6 * Math.max(0, 1 - t / 5);
  }
}

// ---------------------------------------------------------------- Ann
// Elizabeth (Mixamo) restyled: Ann's complexion (our recoloured skin texture), a 1950s blouse and slacks, house shoes
export const ANN_PAINT = [
  { match: /Body$/, map: "ann_body.png" }, { match: /Shirt/, color: "#7d9cc4" }, { match: /Pants/, color: "#5b4a5e" },
  { match: /Heels/, color: "#4a3428" }, { match: /Hair/, color: "#4a3020", keepMap: true }, { match: /Eyelashes/, color: "#2a1a12", keepMap: true },
];
export const TEXS = ["ann_body.png"];
export const CHARS = ["Elizabeth", "Aj"];
export const CLIPS = ["Sleeping_Idle", "Waking", "Hit_Reaction", "Sitting_Rubbing_Arm", "Looking_Around", "Pointing", "Surprised", "Terrified", "Idle", "Talking", "Stunned"];

// ---------------------------------------------------------------- the living room
type Room = { root: THREE.Group; ann: Actor; rock: THREE.Mesh; radio: THREE.Group; hole: THREE.Mesh; shaft: THREE.Mesh; debris: Debris; lamp: THREE.PointLight;
  path: THREE.Line; pathN: number; marks: THREE.Sprite[]; quilt: THREE.Mesh; sofaY: number; P: Record<string, THREE.Vector3> };
const labelSprite = (txt: string, color = "#ffcc33") => {
  const t = canvasTex(256, 128, (g) => { g.fillStyle = color; g.strokeStyle = "#0a0d0d"; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, 240, 112, 22); g.fill(); g.stroke();
    g.fillStyle = "#0a0d0d"; g.font = "bold 78px Anton, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 68); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(0.16, 0.08, 1); s.renderOrder = 10; return noInk(s);
};
const livingRoom = (): Room => {
  const root = new THREE.Group(); const W = 6, D = 5, H = 2.7;
  const floor = box(W, 0.05, D, toon("#7a5636", { map: woodTex([4, 4]) }), 0, -0.025, 0); floor.receiveShadow = true; root.add(floor);
  const wp = toon("#ffffff", { map: wallpaper() });
  const back = box(W, H, 0.08, wp, 0, H / 2, -D / 2); back.receiveShadow = true; root.add(back);
  const left = box(0.08, H, D, wp, -W / 2, H / 2, 0); left.receiveShadow = true; root.add(left);
  const right = box(0.08, H, D, wp, W / 2, H / 2, 0); right.receiveShadow = true; root.add(right);
  root.add(box(W, 0.14, 0.04, toon("#5a3a22"), 0, 0.07, -D / 2 + 0.06)); // skirting
  const ceil = box(W, 0.06, D, toon("#e6dcc4"), 0, H + 0.03, 0); root.add(ceil);
  // window with a cold grey-blue day outside, curtains
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), glow("#b8c8d8", 1.25)); win.position.set(-1.3, 1.55, -D / 2 + 0.05); root.add(noInk(win));
  for (const [x, y, w, h] of [[-1.3, 2.13, 1.42, 0.07], [-1.3, 0.97, 1.42, 0.07], [-1.98, 1.55, 0.07, 1.2], [-0.62, 1.55, 0.07, 1.2], [-1.3, 1.55, 0.05, 1.1], [-1.3, 1.55, 1.3, 0.05]] as number[][]) root.add(box(w, h, 0.06, toon("#efe7d6"), x, y, -D / 2 + 0.08));
  for (const x of [-2.15, -0.45]) root.add(box(0.32, 1.6, 0.08, toon("#a8423a"), x, 1.45, -D / 2 + 0.14));
  // picture frame
  root.add(box(0.6, 0.45, 0.04, toon("#3a2414"), 1.0, 1.7, -D / 2 + 0.07)); root.add(box(0.5, 0.35, 0.02, toon("#c9a86a"), 1.0, 1.7, -D / 2 + 0.1));
  // rug
  const rug = box(2.8, 0.01, 1.8, toon("#7a3a34"), 0, 0.005, -0.4); rug.receiveShadow = true; root.add(rug);
  // the sofa (along x, back against the back wall)
  const sofa = new THREE.Group(); const SF = toon("#8a4a3a"); const sofaY = 0.44;
  sofa.add(box(2.2, 0.3, 0.85, SF, 0, 0.22, 0)); sofa.add(box(2.2, 0.62, 0.22, SF, 0, 0.62, -0.32)); sofa.add(box(0.2, 0.62, 0.85, SF, -1.1, 0.4, 0)); sofa.add(box(0.2, 0.62, 0.85, SF, 1.1, 0.4, 0));
  for (const x of [-0.5, 0.5]) sofa.add(box(0.98, 0.1, 0.62, toon("#9a5646"), x, 0.41, 0.08));
  for (const x of [-0.9, 0.9]) sofa.add(box(0.05, 0.1, 0.05, toon("#2a1a10"), x, 0.05, 0.36));
  sofa.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); sofa.position.set(-0.2, 0, -D / 2 + 0.6); root.add(sofa);
  // the big wooden console radio, right of the sofa
  const radio = new THREE.Group(); const WD = toon("#9a5a2a", { map: woodTex([1, 1]) });
  radio.add(box(0.62, 0.86, 0.36, WD, 0, 0.53, 0)); radio.add(box(0.5, 0.4, 0.02, toon("#ffffff", { map: grilleTex() }), 0, 0.42, 0.18));
  radio.add(box(0.44, 0.1, 0.02, toon("#ffffff", { map: dialTex() }), 0, 0.75, 0.18));
  for (const x of [-0.14, 0.14]) radio.add(cyl(0.035, 0.03, toon("#2a1a10"), x, 0.88, 0.18).rotateX(Math.PI / 2));
  for (const [x, z] of [[-0.26, -0.14], [0.26, -0.14], [-0.26, 0.14], [0.26, 0.14]]) radio.add(box(0.04, 0.12, 0.04, toon("#2a1a10"), x, 0.06, z));
  radio.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); radio.position.set(1.55, 0, -D / 2 + 0.3); root.add(radio);
  // floor lamp (warm) left of the sofa, side table on the right
  const lampG = new THREE.Group(); lampG.add(cyl(0.015, 1.5, toon("#3a3a3a"), 0, 0.75, 0, 8)); lampG.add(cyl(0.16, 0.02, toon("#3a3a3a"), 0, 0.01, 0));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), toon("#f0d79a", { emissive: "#ffcc77", ei: 0.9, side: THREE.DoubleSide })); shade.position.y = 1.55; lampG.add(shade);
  lampG.position.set(-1.65, 0, -D / 2 + 0.45); root.add(lampG);
  const lamp = new THREE.PointLight("#ffc27a", 3.2, 6, 1.6); lamp.position.set(-1.65, 1.5, -D / 2 + 0.5); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); root.add(lamp);
  // lights: cold daylight from the window, soft fill
  root.add(new THREE.HemisphereLight("#b7c6d8", "#3a2a20", 0.9));
  const sun = new THREE.DirectionalLight("#cfdcf0", 1.4); sun.position.set(-2.5, 3.5, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 15 }); sun.shadow.bias = -0.0005; root.add(sun);
  // Ann, asleep along the sofa, head on the left arm
  const ann = new Actor("Elizabeth", { height: 1.66, paint: ANN_PAINT }); root.add(ann.root);
  ann.pose(0, [{ clip: "Sleeping_Idle", t0: 0, speed: 0 }]);
  { const hd = ann.world("Head"), hp = ann.world("Hips"); let ang = Math.atan2(hd.z - hp.z, hd.x - hp.x); ann.root.rotation.y = ang - Math.PI; ann.root.updateMatrixWorld(true);
    // turn her so her face is toward the room (+z), not into the sofa back
    const q = new THREE.Quaternion(); ann.B.Head.getWorldQuaternion(q); const fd = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
    if (fd.z < 0) { ann.root.rotation.y += Math.PI; ann.root.updateMatrixWorld(true); }
    void ang; ang = 0;
    let minY = 9; for (const b of Object.values(ann.B)) { const v = new THREE.Vector3(); b.getWorldPosition(v); minY = Math.min(minY, v.y); }
    const c = ann.world("Hips"); ann.root.position.set(-0.2 - c.x + 0.15, sofaY + 0.07 - minY, -D / 2 + 0.66 - c.z); ann.root.updateMatrixWorld(true); }
  // the patchwork quilt, draped over her from the waist down: a grid laid over capsules around her leg and hip bones
  const quilt = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95, 40, 30), toon("#ffffff", { map: quiltTex(), side: THREE.DoubleSide }));
  quilt.geometry.rotateX(-Math.PI / 2);
  { const segs: [THREE.Vector3, THREE.Vector3, number][] = [];
    const W = (n: string) => ann.world(n);
    for (const sd of ["Left", "Right"]) segs.push([W(`${sd}UpLeg`), W(`${sd}Leg`), 0.11], [W(`${sd}Leg`), W(`${sd}Foot`), 0.08], [W(`${sd}Foot`), W(`${sd}ToeBase`), 0.07]);
    segs.push([W("Hips"), W("Spine"), 0.16]);
    const hp = W("Hips"), ft = W("LeftFoot").add(W("RightFoot")).multiplyScalar(0.5);
    const cx = hp.x + (ft.x - hp.x) * 0.55, cz = -D / 2 + 0.64; const seat = sofaY + 0.02;
    const pos = quilt.geometry.getAttribute("position"); const q = new THREE.Vector3(), ab = new THREE.Vector3(), ap = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + cx, z = pos.getZ(i) + cz; let y = seat;
      for (const [A, B, r] of segs) { ab.subVectors(B, A); ap.set(x - A.x, 0, z - A.z); const l2 = ab.x * ab.x + ab.z * ab.z || 1e-6; const k = Math.min(1, Math.max(0, (ap.x * ab.x + ap.z * ab.z) / l2));
        q.copy(A).addScaledVector(ab, k); const d = Math.hypot(x - q.x, z - q.z); const rr = r + 0.05; if (d < rr + 0.18) y = Math.max(y, q.y + Math.sqrt(Math.max(0, rr * rr - Math.min(d, rr) ** 2)) - 0.18 * Math.max(0, d - rr) * 0 - Math.max(0, d - rr) * 0.9 + 0.02); }
      pos.setXYZ(i, x, y + 0.012, z); }
    quilt.geometry.computeVertexNormals(); }
  quilt.castShadow = true; root.add(quilt);
  // ceiling hole (black jagged disk), its light shaft, the rock, the debris
  const holeShape = new THREE.Shape(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI * 2, r = 0.16 + 0.07 * rnd(i * 3); i ? holeShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : holeShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const hole = new THREE.Mesh(new THREE.ShapeGeometry(holeShape), new THREE.MeshBasicMaterial({ color: "#dfe8f2" })); hole.rotation.x = Math.PI / 2; hole.position.set(1.4, H - 0.001, -D / 2 + 0.45); hole.visible = false; root.add(noInk(hole));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, H, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color("#dfe8ff").multiplyScalar(1.2), transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(1.4, H / 2, -D / 2 + 0.45); shaft.visible = false; root.add(noInk(shaft));
  const rock = makeRock(0.08); rock.visible = false; root.add(rock);
  const debris = new Debris(110, "#e2d6bc", 0); root.add(debris.mesh, debris.dust);
  // key points of the rock's path: through the ceiling, onto the radio top, a bounce, into her hip
  const hipW = ann.world("Hips"); const P = { H: new THREE.Vector3(1.4, H, -D / 2 + 0.45), R: new THREE.Vector3(1.48, 0.97, -D / 2 + 0.32), A: new THREE.Vector3(hipW.x, hipW.y + 0.12, hipW.z + 0.05) };
  const curve = new THREE.CatmullRomCurve3([P.H, P.H.clone().lerp(P.R, 0.5), P.R, new THREE.Vector3(1.05, 1.35, -D / 2 + 0.55), P.A]); const pts = curve.getPoints(160);
  const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: "#ffcc33", dashSize: 0.06, gapSize: 0.04, depthTest: false, transparent: true }));
  path.computeLineDistances(); path.renderOrder = 9; path.visible = false; root.add(noInk(path));
  const marks = ["1", "2", "3"].map((s, i) => { const m = labelSprite(s); m.position.copy([P.H, P.R, P.A][i]).add(new THREE.Vector3(0.12, 0.12, 0.05)); m.visible = false; root.add(m); return m; });
  return { root, ann, rock, radio, hole, shaft, debris, lamp, path, pathN: pts.length, marks, quilt, sofaY, P };
};
// the rock's flight in the room: falls from the hole to the radio (0..0.32 s), bounces (0.32..0.7 s) into her hip
const rockAt = (d: Room, u: number) => {
  const { H, R, A } = d.P;
  if (u < 0.32) return H.clone().lerp(R, (u / 0.32) ** 1.6);
  const k = Math.min(1, (u - 0.32) / 0.38); const p = R.clone().lerp(A, k); p.y += Math.sin(k * Math.PI) * 0.45; return p;
};
const roomPose = (d: Room, t: number, o: { ann: Layer[]; hitAt?: number; slow?: number; path?: [number, number]; quiltOn?: boolean }) => {
  d.ann.pose(t, o.ann);
  if (o.ann === SLEEP) { d.ann.add("Spine2", 0.03 * Math.sin(t * 1.6)); d.ann.add("Head", 0.015 * Math.sin(t * 1.6 - 0.5)); d.ann.root.updateMatrixWorld(true); }
  if (o.hitAt !== undefined) {
    const u = (t - o.hitAt) * (o.slow ?? 1); const hit = u >= 0;
    d.hole.visible = d.shaft.visible = hit; d.debris.set(hit ? u : -1, d.P.H, -0.4, 0.5);
    d.rock.visible = hit; if (hit) { d.rock.position.copy(rockAt(d, Math.min(u, 0.7))); d.rock.rotation.set(u * 9, u * 6, u * 4); if (u >= 0.7) d.rock.position.set(d.P.A.x - 0.05, d.sofaY + 0.06, d.P.A.z + 0.25); }
    // the radio jolts when the rock hits it
    const j = u > 0.32 && u < 0.6 ? Math.sin((u - 0.32) * 60) * (0.6 - u) * 0.12 : 0; d.radio.rotation.z = j; d.radio.position.y = Math.max(0, j * 0.3);
  } else { d.hole.visible = d.shaft.visible = d.rock.visible = false; d.debris.set(-1, d.P.H); }
  if (o.path) { const k = sm((t - o.path[0]) / (o.path[1] - o.path[0])); d.path.visible = k > 0; d.path.geometry.setDrawRange(0, Math.floor(d.pathN * k)); d.marks.forEach((m, i) => { m.visible = k > [0.02, 0.4, 0.97][i]; }); }
  else { d.path.visible = false; d.marks.forEach((m) => (m.visible = false)); }
  d.quilt.visible = o.quiltOn ?? true;
  d.lamp.intensity = 3.2 * (1 + 0.04 * Math.sin(t * 7));
};
type RD = Room;
const ROOM_BG = "#0e0b09";
const room = (pose: (t: number, d: RD) => ShotView): ShotDef<RD> => ({ build: () => { const d = livingRoom(); return { root: d.root, bg: ROOM_BG, data: d }; }, pose: (t, d) => pose(t, d) });

const SLEEP: Layer[] = [{ clip: "Sleeping_Idle", t0: 0, speed: 0 }];
/** 1. wide: the cosy room, a slow push toward the sofa */
export const roomWide = (dur: number) => room((t, d) => { roomPose(d, t + 2, { ann: SLEEP }); const k = sm(t / dur);
  return { pos: L3([0.9, 1.55, 2.4], [0.45, 1.2, 0.9], k), look: L3([-0.2, 0.75, -2.0], [-0.25, 0.6, -2.0], k), fov: 42 }; });
/** 2. close: Ann asleep (from the foot end, her face turned into the cushion) */
export const roomClose = (dur: number) => room((t, d) => { roomPose(d, t + 8, { ann: SLEEP }); const k = sm(t / dur); const hd = d.ann.world("Head");
  return { pos: L3([hd.x + 0.55, hd.y + 0.3, hd.z + 1.25], [hd.x + 0.35, hd.y + 0.2, hd.z + 0.85], k), look: [hd.x + 0.18, hd.y - 0.06, hd.z], fov: 34 }; });
/** 3. the impact: the ceiling bursts, plaster rains down (hit at `at` seconds into the shot) */
export const roomImpact = (at: number) => room((t, d) => { roomPose(d, t + 4, { ann: SLEEP, hitAt: at });
  return { pos: add3([0.2, 1.3, 1.6], shake(t, at + 0.05, 0.09)), look: [1.0, 1.4, -2.2], fov: 46, exposure: t > at && t < at + 0.12 ? 1.6 : 1 }; });
/** 4. the replay: slow motion, the camera follows the rock; then the path draws itself with 1-2-3 marks */
export const roomReplay = (dur: number) => room((t, d) => {
  const slow = 0.22; const u = t * slow; const hitIn = u > 0.7;
  const flinch = hitIn ? sm((u - 0.7) / 0.12) : 0;
  roomPose(d, t + 4, { ann: SLEEP, hitAt: 0, slow, path: [dur * 0.55, dur * 0.92] });
  if (flinch > 0) { d.ann.add("Spine1", 0.35 * flinch); d.ann.add("Head", 0.4 * flinch); d.ann.add("LeftArm", 0, 0, 0.5 * flinch); d.ann.root.updateMatrixWorld(true); }
  const rp = d.rock.position; const k = sm((t - dur * 0.5) / (dur * 0.25));
  const follow: [number, number, number] = [rp.x + 0.9, rp.y + 0.25, rp.z + 1.3];
  return { pos: L3(follow, [0.55, 1.6, 0.4], k), look: L3([rp.x, rp.y, rp.z], [0.95, 1.2, -2.05], k), fov: lerp(36, 44, k) };
});
/** 5. she wakes in pain: sitting up on the sofa, holding her side */
export const roomAwake = (dur: number) => room((t, d) => {
  roomPose(d, t, { ann: t < 0.6 ? SLEEP : [{ clip: "Sitting_Rubbing_Arm", t0: 0.6 }], quiltOn: t < 0.6 });
  if (t >= 0.6) { d.ann.root.rotation.y = 0; d.ann.root.position.set(0, 0, 0); d.ann.root.updateMatrixWorld(true); d.ann.pose(t, [{ clip: "Sitting_Rubbing_Arm", t0: 0.6 }]);
    const hp = d.ann.world("Hips"); d.ann.root.position.set(0.05 - hp.x, d.sofaY + 0.1 - hp.y, -2.5 + 0.62 - hp.z); d.ann.root.updateMatrixWorld(true); }
  d.rock.visible = true; d.rock.position.set(0.75, 0.05, -1.3); d.hole.visible = d.shaft.visible = true;
  const k = sm(t / dur);
  return { pos: L3([1.1, 1.25, 0.3], [0.65, 1.15, -0.55], k), look: [0.05, 0.95, -1.8], fov: 38 };
});

// ---------------------------------------------------------------- outside: the house, the street, the fireball
type Out = { root: THREE.Group; fb: THREE.Group; debris: Debris; people: Actor[]; hole: THREE.Mesh };
const house = () => {
  const g = new THREE.Group(); const wall = toon("#e8e0cc"); const trim = toon("#4f6f8a");
  g.add(box(7, 3, 6, wall, 0, 1.5, 0));
  const roofShape = new THREE.Shape(); roofShape.moveTo(-3.9, 0); roofShape.lineTo(0, 2.1); roofShape.lineTo(3.9, 0); roofShape.lineTo(-3.9, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 6.8, bevelEnabled: false }), toon("#5a3a34")); roof.position.set(0, 3, -3.4); g.add(roof);
  { const dp = new THREE.Group(); dp.name = "door"; dp.position.set(0.1, 0, 3.06); const leaf = box(1.0, 1.9, 0.06, toon("#7a3a2a"), 0.5, 0.95, 0); dp.add(leaf); g.add(dp);
    g.add(box(0.96, 1.86, 0.02, toon("#1a120c"), 0.6, 0.95, 3.0)); }
  for (const x of [-2.3, 2.3]) { g.add(box(1.4, 1.1, 0.06, glow("#ffd590", 1.3), x, 1.7, 3.02)); g.add(box(1.6, 0.1, 0.1, trim, x, 1.1, 3.05)); for (const s of [-1, 1]) g.add(box(0.35, 1.3, 0.06, trim, x + s * 0.92, 1.7, 3.04)); }
  g.add(box(3.2, 0.2, 1.6, toon("#9a8a7a"), 0.6, 0.1, 3.8)); for (const x of [-0.9, 2.1]) g.add(cyl(0.07, 2.6, toon("#f0ead8"), x, 1.4, 4.5, 10));
  g.add(box(3.4, 0.12, 1.8, toon("#5a3a34"), 0.6, 2.75, 3.8)); g.add(box(0.6, 1.2, 0.6, toon("#8a5040"), 2.2, 4.4, -0.8)); // porch roof, chimney
  g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return g;
};
const tree = (h = 5) => { const g = new THREE.Group(); g.add(cyl(0.18, h * 0.45, toon("#4a3424"), 0, h * 0.22, 0, 8)); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.32 - i * 0.07), h * 0.45, 9), toon("#3f5a3a")); c.position.y = h * (0.45 + i * 0.18); g.add(c); } g.traverse((o) => { o.castShadow = true; }); return g; };

// ---- street details (owner, 28 Dec 2026: "the background details is also important to me")
const car50s = (body: string, police = false) => {
  const g = new THREE.Group(); const b = toon(body), dk = toon("#141414"), ch = toon("#d8d8d0"), gl = toon("#9ab0c0", { transparent: true, opacity: 0.85 });
  g.add(box(4.9, 0.55, 1.9, b, 0, 0.62, 0)); g.add(box(2.4, 0.5, 1.7, b, -0.25, 1.15, 0));
  for (const s of [-1, 1]) { g.add(box(2.1, 0.36, 0.02, gl, -0.25, 1.16, s * 0.86)); g.add(box(4.6, 0.05, 0.02, ch, 0, 0.72, s * 0.96)); }
  g.add(box(0.02, 0.36, 1.5, gl, 0.96, 1.16, 0)); g.add(box(0.02, 0.36, 1.5, gl, -1.46, 1.16, 0));
  g.add(box(0.14, 0.2, 2.0, ch, 2.48, 0.5, 0)); g.add(box(0.14, 0.2, 2.0, ch, -2.48, 0.5, 0));
  for (const z of [-0.65, 0.65]) { g.add(cyl(0.11, 0.06, glow("#fff4cc", 1.2), 2.46, 0.78, z, 12).rotateZ(Math.PI / 2) as THREE.Mesh); g.add(box(0.04, 0.12, 0.2, glow("#c02020", 0.9), -2.47, 0.78, z)); }
  for (const [x, z] of [[1.55, 0.92], [1.55, -0.92], [-1.55, 0.92], [-1.55, -0.92]]) { const w = cyl(0.36, 0.24, dk, x, 0.36, z, 16); w.rotation.x = Math.PI / 2; g.add(w); const hc = cyl(0.17, 0.25, ch, x, 0.36, z, 12); hc.rotation.x = Math.PI / 2; g.add(hc); }
  if (police) { for (const s of [-1, 1]) g.add(box(1.5, 0.5, 0.02, toon("#f2f0ea"), -0.1, 0.65, s * 0.96)); g.add(cyl(0.12, 0.16, glow("#ff2a1a", 1.6), -0.25, 1.48, 0, 12)); }
  g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return g;
};
const mailbox = () => { const g = new THREE.Group(); g.add(cyl(0.05, 1.1, toon("#4a3424"), 0, 0.55, 0, 6)); g.add(box(0.26, 0.24, 0.5, toon("#2a3a4a"), 0, 1.2, 0)); g.add(box(0.03, 0.16, 0.06, toon("#c03020"), 0.15, 1.3, 0.1)); return g; };
const pole = () => { const g = new THREE.Group(); g.add(cyl(0.11, 8, toon("#5a4434"), 0, 4, 0, 7)); g.add(box(1.8, 0.1, 0.1, toon("#5a4434"), 0, 7.4, 0)); return g; };
const bush = (r: number, seed: number) => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + 0.4 * rnd(seed + i)), 1), toon(["#4a6a3a", "#3f5c32", "#557a42"][(seed + i) % 3])); m.position.set((rnd(seed * 3 + i) - 0.5) * r, r * 0.55, (rnd(seed * 7 + i) - 0.5) * r * 0.7); m.castShadow = true; g.add(m); } return g; };
const streetDetails = (root: THREE.Group) => {
  root.add(box(200, 0.12, 0.25, toon("#c8c0b0"), 0, 0.06, 8.95)); root.add(box(200, 0.03, 1.4, toon("#b8b0a0"), 0, 0.02, 9.8)); // curb + sidewalk
  for (let x = -40; x <= 40; x += 2.4) root.add(box(1.2, 0.025, 0.12, toon("#d8d0a0"), x, 0.025, 12)); // centre line
  const mb = mailbox(); mb.position.set(1.7, 0, 9.0); root.add(mb);
  const p1 = pole(); p1.position.set(-8, 0, 9.4); root.add(p1); const p2 = pole(); p2.position.set(12, 0, 9.4); root.add(p2); const p3 = pole(); p3.position.set(-28, 0, 9.4); root.add(p3);
  for (const [a, b] of [[-28, -8], [-8, 12], [12, 32]]) for (const dz of [-0.8, 0.8]) { const len = b - a; const w = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 4), toon("#1a1a1a")); w.rotation.z = Math.PI / 2; w.position.set((a + b) / 2, 7.35, 9.4 + dz * 0.6); root.add(w); }
  for (const [x, z, r, s] of [[-2.6, 3.6, 0.55, 1], [-1.4, 3.5, 0.5, 2], [3.0, 3.6, 0.55, 3], [-3.4, 3.4, 0.45, 4], [4.6, 7.8, 0.6, 5], [-5.2, 7.9, 0.6, 6], [-17, 2.5, 0.6, 7], [15, 3, 0.6, 8]] as number[][]) { const b = bush(r, s); b.position.set(x, 0, z); root.add(b); }
  const police = car50s("#161a22", true); police.position.set(-3.0, 0, 11.6); root.add(police);
  const car2 = car50s("#7a9aa8"); car2.position.set(9.5, 0, 11.6); car2.rotation.y = Math.PI; root.add(car2);
  const car3 = car50s("#b04a3a"); car3.position.set(-15, 0, 14.2); root.add(car3);
  { const l = new THREE.PointLight("#ffd590", 6, 5, 1.6); l.position.set(0.6, 2.4, 3.9); root.add(l); root.add(box(0.14, 0.2, 0.1, glow("#ffe0a0", 1.6), 1.25, 2.2, 3.1)); } // porch light
  for (let i = 0; i < 26; i++) { const a = -Math.PI * 0.95 + i * 0.075 * Math.PI, r = 38 + rnd(i) * 22; const t = tree(7 + rnd(i + 3) * 6); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.7 - 8); root.add(t); } // tree line behind
  for (let i = 0; i < 3; i++) { const hl = new THREE.Mesh(new THREE.SphereGeometry(40 + i * 12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(["#5f7050", "#6a7a5a", "#76866a"][i])); hl.scale.y = 0.22; hl.position.set(-60 + i * 55, -2, -95 - i * 10); root.add(hl); }
};
const outside = (people: boolean): Out => {
  const root = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon("#7f8a5a")); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const road = box(200, 0.02, 6, toon("#5a5a58"), 0, 0.01, 12); road.receiveShadow = true; root.add(road);
  root.add(box(1.4, 0.03, 6, toon("#b8b0a0"), 0.6, 0.02, 6.5));
  const h = house(); root.add(h); streetDetails(root);
  const h2 = house(); h2.position.set(-16, 0, -2); h2.rotation.y = 0.15; root.add(h2); const h3 = house(); h3.position.set(16, 0, -1); h3.rotation.y = -0.12; root.add(h3);
  for (const [x, z, s] of [[-6, -1, 6], [6.5, 1, 5], [-10, 5, 4.5], [10, -6, 7], [-3, -9, 6.5], [3, -10, 7]] as number[][]) { const t = tree(s); t.position.set(x, 0, z); root.add(t); }
  // fence
  for (let x = -6; x <= 7; x += 0.5) if (x < -0.1 || x > 1.3) root.add(box(0.08, 0.8, 0.06, toon("#f0ead8"), x, 0.4, 8.5));
  root.add(box(5.9, 0.07, 0.05, toon("#f0ead8"), -3.05, 0.6, 8.5)); root.add(box(5.5, 0.07, 0.05, toon("#f0ead8"), 4.25, 0.6, 8.5));
  { const gate = new THREE.Group(); gate.position.set(-0.1, 0, 8.5); gate.rotation.y = -1.9; for (let i = 0; i < 3; i++) gate.add(box(0.08, 0.8, 0.06, toon("#f0ead8"), 0.2 + i * 0.4, 0.4, 0)); gate.add(box(1.2, 0.07, 0.05, toon("#f0ead8"), 0.6, 0.6, 0)); root.add(gate); }
  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 12), new THREE.MeshBasicMaterial({ map: skyTex("#8fa6be", "#d8dde0"), side: THREE.BackSide, fog: false })); root.add(noInk(sky));
  root.add(new THREE.HemisphereLight("#cfdcf0", "#4a4a3a", 1.0));
  const sun = new THREE.DirectionalLight("#fff0dc", 1.8); sun.position.set(-20, 30, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 100 }); sun.shadow.bias = -0.0004; root.add(sun);
  const fb = fireball(); fb.visible = false; root.add(fb);
  const debris = new Debris(70, "#5a3a34", 0); root.add(debris.mesh, debris.dust);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.45, 10), new THREE.MeshBasicMaterial({ color: "#0a0705" })); hole.position.set(1.6, 4.1, 0.9); hole.rotation.set(-0.95, 0, 0); hole.visible = false; root.add(noInk(hole));
  const ps: Actor[] = [];
  if (people) {
    const cast: [string, number, number, number][] = [["Aj", -1.3, 11.6, Math.PI + 0.35], ["Ty", 0.5, 12.4, Math.PI - 0.1], ["Big_Vegas", 2.2, 11.4, Math.PI - 0.4]];
    for (const [c, x, z, r] of cast) { const a = new Actor(c, { height: c === "Big_Vegas" ? 1.8 : 1.75, paint: [{ match: /hair/i, color: "#3a2a1c", keepMap: true }] }); a.root.position.set(x, 0, z); a.root.rotation.y = r; root.add(a.root); ps.push(a); }
  }
  return { root, fb, debris, people: ps, hole };
};
const flight = (fb: THREE.Object3D, t: number, from: THREE.Vector3, to: THREE.Vector3, t0: number, t1: number) => {
  const k = (t - t0) / (t1 - t0); fb.visible = k >= 0 && k <= 1; if (!fb.visible) return; fb.position.copy(from).lerp(to, k); aim(fb, to.clone().sub(from)); fb.scale.setScalar(0.6 + 0.4 * k);
};
/** the house from the street: a fireball streaks in and smashes through the roof */
export const houseHit = (at: number) => ({
  build: () => { const d = outside(false); return { root: d.root, bg: "#8fa6be", fog: new THREE.Fog("#b8c4cc", 30, 140), data: d }; },
  pose: (t: number, d: Out) => {
    const roofPt = new THREE.Vector3(1.6, 4.2, 0.9); flight(d.fb, t, new THREE.Vector3(-34, 26, -14), roofPt, at - 1.6, at);
    const u = t - at; d.debris.set(u > 0 ? u : -1, roofPt, 1.4, 2.2); d.hole.visible = u > 0;
    return { pos: add3([4.5, 1.6, 17], shake(t, at, 0.12, 0.8)), look: [0.5, 3.2, 0], fov: 44, exposure: u > 0 && u < 0.1 ? 1.7 : 1 };
  },
}) as ShotDef<Out>;
/** neighbours on the street look up at the fireball crossing the sky */
export const street = (dur: number) => ({
  build: () => { const d = outside(false); return { root: d.root, bg: "#8fa6be", fog: new THREE.Fog("#b8c4cc", 30, 140), data: d }; },
  pose: (t: number, d: Out) => {
    flight(d.fb, t, new THREE.Vector3(-34, 24, -26), new THREE.Vector3(30, 13, -18), -0.2, dur * 1.05);
    d.fb.scale.multiplyScalar(2.6); const k = sm(t / dur); const f = d.fb.position;
    return { pos: L3([2.0, 1.4, 16], [2.4, 1.2, 15], k), look: L3([f.x * 0.35, 6.5, -6], [f.x * 0.45, 7, -6], k), fov: 56 };
  },
}) as ShotDef<Out>;

// ---------------------------------------------------------------- the rock on its own (motion-design stage in 3D) and the museum case
type RockD = { rock: THREE.Mesh; ring: THREE.Mesh };
export const rockTurntable = (dur: number): ShotDef<RockD> => ({
  build: () => {
    const root = new THREE.Group(); const rock = makeRock(0.5); rock.position.y = 0.7; root.add(rock);
    const ped = cyl(0.9, 0.3, toon("#1d2430"), 0, 0.15, 0, 40); ped.receiveShadow = true; root.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.02, 8, 80), glow("#ffcc33", 2.2)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.31; root.add(noInk(ring));
    root.add(new THREE.HemisphereLight("#9fb4d8", "#120c08", 0.8));
    const key = new THREE.SpotLight("#ffe2b0", 40, 12, 0.5, 0.5, 1.5); key.position.set(2.5, 4, 3); key.target = rock; key.castShadow = true; root.add(key);
    const rim = new THREE.PointLight("#ff8a3a", 14, 6, 1.5); rim.position.set(-1.5, 1.4, -1.5); root.add(rim);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon("#121822")); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    return { root, bg: "#0b0f16", data: { rock, ring } };
  },
  pose: (t, d) => { d.rock.rotation.set(0.3, t * 0.6, 0.15); d.rock.position.y = 0.75 + 0.04 * Math.sin(t * 1.6); const k = sm(t / dur);
    (d.ring.material as THREE.MeshBasicMaterial).color.setScalar(1).multiply(new THREE.Color("#ffcc33")).multiplyScalar(1.5 + Math.sin(t * 3));
    return { pos: L3([-0.9, 1.3, 3.3], [-1.2, 1.15, 2.6], k), look: [0.35, 0.72, 0], fov: 36, hatch: 0.4 }; },
});
type CaseD = { rock: THREE.Mesh };
export const museumCase = (dur: number): ShotDef<CaseD> => ({
  build: () => {
    const root = new THREE.Group();
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), toon("#3a2e26", { map: woodTex([10, 10]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    root.add(box(30, 6, 0.1, toon("#2a3a44"), 0, 3, -3));
    const ped = box(0.8, 1.0, 0.8, toon("#e8e0cc"), 0, 0.5, 0); ped.castShadow = ped.receiveShadow = true; root.add(ped);
    const rock = makeRock(0.11); rock.position.set(0, 1.12, 0); root.add(rock);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), new THREE.MeshBasicMaterial({ color: "#cfe8f0", transparent: true, opacity: 0.06, depthWrite: false })); glass.position.y = 1.28; root.add(noInk(glass));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: "#dfeff5" })); edges.position.copy(glass.position); root.add(noInk(edges));
    const card = box(0.32, 0.18, 0.02, toon("#f1ead8"), 0.0, 0.85, 0.41); card.rotation.x = -0.4; root.add(card);
    root.add(new THREE.HemisphereLight("#8fa4c0", "#140e0a", 0.5));
    const spot = new THREE.SpotLight("#ffe8c0", 16, 10, 0.3, 0.6, 1.4); spot.position.set(0.5, 4, 1.2); spot.target = rock; spot.castShadow = true; root.add(spot);
    return { root, bg: "#0c0f12", data: { rock } };
  },
  pose: (t, d) => { d.rock.rotation.y = 0.4; const k = sm(t / dur); const a = lerp(0.9, 0.2, k);
    return { pos: [Math.sin(a) * lerp(1.9, 0.95, k), lerp(1.45, 1.25, k), Math.cos(a) * lerp(1.9, 0.95, k)], look: [0, lerp(1.1, 1.0, k), 0], fov: 34 }; },
});

// ---------------------------------------------------------------- within hours: police, scientists and neighbours at her house
type CrowdD = Out & { walkers: { a: Actor; path: THREE.Vector3[]; t0: number; clip: string; stop: string; face?: number }[]; cop: Actor };
export const CROWD_CAST: [string, Paint[]][] = [["Joe", [{ match: /Suit|Pants/, color: "#26324a", keepMap: true }]], ["Leonard", [{ match: /Sweater/, color: "#e8e4da" }]], ["Martha", []], ["Kate", []], ["Brian", [{ match: /Shirt/, color: "#9a7a5a", keepMap: true }]], ["Megan", [{ match: /Shirt/, color: "#c8a060" }]], ["Josh", []]];
export const crowdArrive = (dur: number): ShotDef<CrowdD> => ({
  build: () => {
    const d = outside(false); const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
    const door = d.root.getObjectByName("door"); if (door) door.rotation.y = -1.6; // already wide open
    d.hole.visible = true;
    const mk = (i: number) => { const [c, paint] = CROWD_CAST[i]; const a = new Actor(c, { height: c === "Martha" || c === "Kate" || c === "Megan" ? 1.66 : 1.78, paint }); d.root.add(a.root); return a; };
    const cop = mk(0); cop.root.position.set(0.55, 0.2, 4.0); cop.root.rotation.y = 0.15;
    // everyone comes along the road, through the gate, and stops on the lawn in a loose group (no one walks through the fence)
    const walkers: CrowdD["walkers"] = [
      { a: mk(1), path: [V(-12, 9.5), V(-0.2, 9.5), V(0.6, 9.2), V(0.6, 8.5), V(0.3, 6.6)], t0: -22, clip: "Walking", stop: "Standing_Arguing" },
      { a: mk(2), path: [V(-15, 9.6), V(-0.5, 9.6), V(0.6, 9.2), V(0.6, 8.5), V(-1.2, 6.9)], t0: -18, clip: "Female_Walk_Female", stop: "Shaking_Head_No", face: Math.PI + 0.2 },
      { a: mk(3), path: [V(11, 9.5), V(1.4, 9.5), V(0.6, 9.2), V(0.6, 8.5), V(1.9, 6.5)], t0: -4.5, clip: "Female_Walk_Female", stop: "Standing_Arguing" },
      { a: mk(4), path: [V(14, 9.6), V(1.6, 9.6), V(0.6, 9.2), V(0.6, 8.5), V(2.6, 7.4)], t0: 1.5, clip: "Walking", stop: "Looking_Around" },
      { a: mk(5), path: [V(-9, 10.25), V(-3.4, 10.25)], t0: -12, clip: "Walking", stop: "Thinking", face: Math.PI },
      { a: mk(6), path: [V(14, 10.25), V(4.6, 10.25)], t0: -1, clip: "Walking", stop: "Standing_Arguing", face: Math.PI - 0.3 },
    ];
    return { root: d.root, bg: "#8fa6be", fog: new THREE.Fog("#b8c4cc", 30, 140), data: { ...d, walkers, cop } };
  },
  pose: (t, d) => {
    d.cop.pose(t, [{ clip: "Happy_Hand_Gesture", t0: 0 }]); d.cop.plant(0.2);
    for (const w of d.walkers) w.a.travel(t, { clip: w.clip, path: w.path, t0: w.t0, stop: w.stop, face: w.face ?? Math.PI });
    personalSpace([...d.walkers.map((w) => w.a), d.cop], "crowd");
    const k = sm(t / dur);
    return { pos: L3([3.6, 1.8, 13.8], [2.6, 2.0, 12.4], k), look: L3([0.4, 1.4, 6.5], [0.5, 1.7, 5.5], k), fov: 44 };
  },
});
// ---------------------------------------------------------------- the landlord wants the rock: an argument across the table
type ArgD = Room & { lord: Actor; table: THREE.Group };
/** two people never share the same spot: logged as GLITCH so stills checks catch walkers passing through each other */
export const personalSpace = (ps: Actor[], tag: string, min = 0.5) => { for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i].world("Hips"), b = ps[j].world("Hips"); if (Math.hypot(a.x - b.x, a.z - b.z) < min) console.warn(`GLITCH ${tag}: ${ps[i].char} and ${ps[j].char} overlap`); } };
export const landlordArgue = (dur: number): ShotDef<ArgD> => ({
  build: () => {
    const d = livingRoom(); d.quilt.visible = false;
    const lord = new Actor("Leonard", { height: 1.8, paint: [{ match: /Sweater/, color: "#5a4a3a" }] }); d.root.add(lord.root);
    const table = new THREE.Group(); const WDm = toon("#6a4428", { map: woodTex([1, 1]) }); table.add(box(0.7, 0.05, 0.5, WDm, 0, 0.62, 0));
    for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) table.add(box(0.05, 0.6, 0.05, WDm, x, 0.3, z));
    table.add(noInk(new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), toon("#f2ece0"))).rotateX(-Math.PI / 2).translateZ(0.652)); // a lace doily under the rock
    { const sp = new THREE.SpotLight("#fff0d0", 14, 3, 0.35, 0.6); sp.position.set(0.2, 2.4, 0.6); sp.target.position.set(0.2, 0.65, 0.3); d.root.add(sp, sp.target); }
    table.position.set(0.2, 0, 0.3); table.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); d.root.add(table);
    return { root: d.root, bg: ROOM_BG, data: { ...d, lord, table } };
  },
  pose: (t, d) => {
    d.hole.visible = d.shaft.visible = true; d.debris.set(-1, d.P.H);
    d.ann.root.rotation.set(0, Math.PI / 2 - 0.15, 0); d.ann.root.position.set(-0.75, 0, 0.35); d.ann.root.updateMatrixWorld(true); d.ann.pose(t, [{ clip: "Shaking_Head_No", t0: 0.3 }]); d.ann.plant(0);
    d.lord.root.rotation.set(0, -Math.PI / 2 + 0.15, 0); d.lord.root.position.set(1.15, 0, 0.3); d.lord.root.updateMatrixWorld(true); d.lord.pose(t, [{ clip: "Standing_Arguing", t0: -0.8 }]); d.lord.plant(0);
    d.rock.visible = true; d.rock.position.set(0.2, 0.68, 0.3); d.rock.rotation.set(0.3, t * 0.2, 0);
    d.lamp.intensity = 3.2; d.path.visible = false; d.marks.forEach((m) => (m.visible = false));
    const k = sm(t / dur);
    return { pos: L3([0.25, 1.8, 3.1], [0.2, 1.7, 2.5], k), look: [0.2, 1.0, 0.2], fov: 46 };
  },
});
