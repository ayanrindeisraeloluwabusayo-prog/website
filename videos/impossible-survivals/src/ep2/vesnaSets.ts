// #1 Vesna Vulović (26 January 1972): the DC-9 cabin and its passengers, the airliner at dusk over the snowy mountains,
// the bomb, the break-up, the tail section falling, the tail's galley with her pinned by the food cart, the wooded hillside,
// the villager who pulls her out, the hospital corridor where she learns to walk again. Plus the line-up of all seven.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { box, cyl, glow, noInk, toon } from "../w/kit3d";
import { Actor, Layer } from "../w/actor";
import { Fall, L3, R, cloud, cloudField, lerp, skyDome, sm } from "./sky";
import { attach, makeRoy } from "./roySets";
import { layOn, makeAlkemade, makeMagee, snowPine } from "./gunnerSets";
import { makeEwa } from "./ewaSets";
import { makeRankin } from "./rankinSets";
import { ANN_PAINT } from "./annSets";

export const VESNA_PAINT = [{ match: /Suit/, color: "#2a3a6a" }, { match: /Pants/, color: "#2a3a6a" }, { match: /Shirt/, color: "#eef0f4" }, { match: /Heels/, color: "#1a1a1e" }];
export const makeVesna = () => { const a = new Actor("Louise", { height: 1.68, paint: VESNA_PAINT });
  const cap = new THREE.Group(); const c = cyl(0.085, 0.07, toon("#2a3a6a"), 0, 0, 0, 16); c.scale.z = 1.3; cap.add(c); cap.add(box(0.1, 0.012, 0.012, toon("#c8a040"), 0, 0.01, 0.11)); cap.rotation.z = 0.15;
  attach(a, "Head", cap, [0.03, 0.15, 0.02]); return a; };
export const VESNA_CHARS = ["Louise", "Adam", "Aj", "Josh", "Martha", "Leonard", "Roth", "Joe"];
export const VESNA_CLIPS = ["Holding_Walk", "Female_Standing_Pose", "Happy_Idle", "Seated_Idle", "Sitting_Idle", "Laying", "Walking", "Helping_Out", "Injured_Walk", "Injured_Idle", "Kneeling_Idle", "Standing_Idle", "Thinking", "Female_Walk_Female", "Terrified", "Looking_Around", "Sad_Idle"];

// ---------------------------------------------------------------- the airliner: a twin-jet with a T-tail, in two halves that can part
const WHITE = "#eef0f2", CHEAT = "#2a4a8a";
export const dc9 = () => { const g = new THREE.Group(); const w = toon(WHITE), cheat = toon(CHEAT), dk = toon("#2a2e34"), win = toon("#1c2430");
  const front = new THREE.Group(); front.name = "front"; const tail = new THREE.Group(); tail.name = "tail"; g.add(front, tail);
  const fb = cyl(1.65, 24, w, 3, 0, 0, 20); fb.rotation.z = Math.PI / 2; front.add(fb); const cl = box(24, 0.22, 3.34, cheat, 3, 0.1, 0); front.add(cl);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.65, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), w); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.9, 1); nose.position.x = 15; front.add(nose);
  front.add(box(0.9, 0.35, 2.2, toon("#1a2230"), 16.0, 0.75, 0)); // cockpit windows
  for (let x = -7.5; x < 13; x += 0.9) for (const s of [-1, 1]) front.add(box(0.28, 0.36, 0.02, win, x, 0.45, s * 1.64));
  front.add(box(4.0, 0.28, 28, w, 1.6, -1.0, 0)); front.add(box(4.0, 0.06, 28.1, cheat, 1.6, -0.84, 0)); // wings
  const tb = cyl(1.65, 9, w, -13.5, 0, 0, 20); tb.rotation.z = Math.PI / 2; tail.add(tb); tail.add(box(9, 0.22, 3.34, cheat, -13.5, 0.1, 0));
  for (let x = -16.5; x < -9; x += 0.9) for (const s of [-1, 1]) tail.add(box(0.28, 0.36, 0.02, win, x, 0.45, s * 1.64));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.65, 4.5, 20), w); cone.rotation.z = Math.PI / 2; cone.position.x = -20.2; tail.add(cone);
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(-4.6, 5.6); fs.lineTo(-6.6, 5.6); fs.lineTo(-6.2, 0); const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.3, bevelEnabled: false }), w); fin.position.set(-14.6, 1.2, -0.15); tail.add(fin);
  tail.add(box(2.6, 0.2, 10, w, -20.2, 6.8, 0)); tail.add(box(1.2, 5.4, 0.32, cheat, -19.9, 3.8, 0)); // T-tail and a blue fin band
  for (const s of [-1, 1]) { const e = cyl(0.75, 4.2, toon("#d8dade"), -15.5, 0.6, s * 2.6, 14); e.rotation.z = Math.PI / 2; tail.add(e); tail.add(box(1.8, 0.2, 0.9, w, -15.5, 0.6, s * 1.95)); const ei = new THREE.Mesh(new THREE.CircleGeometry(0.6, 14), dk); ei.rotation.y = Math.PI / 2; ei.position.set(-13.39, 0.6, s * 2.6); tail.add(ei); }
  return g; };

// ---------------------------------------------------------------- the cabin
const cabinSet = (root: THREE.Group) => { const wall = toon("#e8e4da"), seatC = toon("#6a4a3a"), seatB = toon("#8a6248"), floor = toon("#4a4e5a"), bin = toon("#d8d4ca");
  const f = box(26, 0.1, 3.2, floor, -2, -0.05, 0); f.receiveShadow = true; root.add(f); root.add(box(26, 0.02, 0.5, toon("#3a5a8a"), -2, 0.005, 0)); // carpet, a blue runner down the aisle
  for (const s of [-1, 1]) { root.add(box(26, 2.3, 0.1, wall, -2, 1.15, s * 1.6)); root.add(box(26, 0.45, 0.7, bin, -2, 1.95, s * 1.25)); root.add(box(26, 0.04, 0.72, toon("#b8b4aa"), -2, 1.72, s * 1.25)); }
  root.add(box(26, 0.1, 3.2, toon("#f2f0ea"), -2, 2.35, 0)); for (let x = -14; x < 10; x += 2) root.add(box(1.2, 0.02, 0.3, glow("#fff4dc", 0.8), x, 2.29, 0));
  const seats: { x: number; z: number }[] = []; for (let r = 0; r < 12; r++) { const x = 8 - r * 0.86; for (const z of [-1.3, -0.78, 0.72, 1.22]) { const s = new THREE.Group(); s.add(box(0.48, 0.12, 0.46, seatC, 0, 0.42, 0)); s.add(box(0.1, 0.7, 0.46, seatB, -0.25, 0.8, 0)); s.add(box(0.12, 0.2, 0.46, toon("#f2f0ea"), -0.27, 1.08, 0)); s.add(box(0.06, 0.42, 0.04, toon("#9a9a9a"), 0, 0.21, -0.2)); s.position.set(x, 0, z); root.add(s); seats.push({ x, z }); } }
  for (let x = 8.2; x > -3; x -= 0.86) for (const s of [-1, 1]) { const wv = box(0.3, 0.36, 0.02, glow("#f2b070", 1.0), x, 1.2, s * 1.545); root.add(wv); } // dusk light in the windows
  root.add(box(0.1, 2.3, 3.2, toon("#c8c4ba"), -3.6, 1.15, 0)); root.add(box(0.12, 1.9, 0.9, toon("#8a8a8a"), -3.58, 0.95, 0)); // the rear galley bulkhead and its curtain gap
  return seats; };
type CabD = { root: THREE.Group; v: Actor; cart: THREE.Group; pax: Actor[] };
const foodCart = () => { const c = new THREE.Group(); const m = toon("#b8bcc2"); c.add(box(0.72, 0.95, 0.32, m, 0, 0.5, 0)); c.add(box(0.74, 0.03, 0.34, toon("#8a8e94"), 0, 0.98, 0)); for (const x of [-0.3, 0.3]) for (const z of [-0.12, 0.12]) c.add(cyl(0.035, 0.03, toon("#222"), x, 0.035, z, 8));
  c.add(box(0.02, 0.6, 0.28, toon("#9a9ea4"), 0.37, 0.5, 0)); for (let i = 0; i < 4; i++) c.add(box(0.05, 0.12, 0.05, toon(["#c8402a", "#e8e0c8", "#3a6a3a", "#e8e0c8"][i]), -0.25 + i * 0.16, 1.06, 0)); c.add(cyl(0.05, 0.18, toon("#c0c0c0"), 0.28, 1.08, 0.06, 10)); return c; };
const PAX: [string, number, Layer[]][] = [["Roth", 26, [{ clip: "Sitting_Idle", t0: 4 }]], ["Aj", 2, [{ clip: "Seated_Idle", t0: 0 }]], ["Josh", 9, [{ clip: "Seated_Idle", t0: 3 }]], ["Martha", 14, [{ clip: "Sitting_Idle", t0: 1 }]], ["Leonard", 19, [{ clip: "Seated_Idle", t0: 5 }]], ["Joe", 23, [{ clip: "Sitting_Idle", t0: 2 }]]];
/** mode: "aisle" (she pushes the cart down the aisle toward us), "serve" (she stops at a row and serves) */
export const cabin = (dur: number, mode: "aisle" | "serve"): ShotDef<CabD> => ({
  build: () => { const root = new THREE.Group(); const seats = cabinSet(root); root.userData.seats = seats;
    root.add(new THREE.HemisphereLight("#fff4e4", "#6a6458", 1.3)); const key = new THREE.PointLight("#fff0d8", 14, 12, 1.4); key.position.set(2, 2.1, 0); root.add(key); const dusk = new THREE.DirectionalLight("#ffb070", 0.7); dusk.position.set(0, 1.4, 5); root.add(dusk);
    const v = makeVesna(); const cart = foodCart(); root.add(v.root, cart); const pax = PAX.map(([c]) => new Actor(c, { height: 1.74 })); pax.forEach((p) => root.add(p.root));
    return { root, bg: "#e8e4da", data: { root, v, cart, pax } }; },
  pose: (t, d) => { const k = sm(t / dur); const seats = d.root.userData.seats as { x: number; z: number }[];
    PAX.forEach(([, si, L], i) => { const s = seats[si]; d.pax[i].sitOn(t, L, { top: 0.48, x: s.x - 0.02, z: s.z, rotY: Math.PI / 2, back: 0.02 }, L[0].clip); });
    if (mode === "aisle") { d.v.travel(t, { clip: "Holding_Walk", path: [new THREE.Vector3(-2.6, 0, 0), new THREE.Vector3(3.4, 0, 0)], t0: -0.5, speed: 0.75 }); }
    else { d.v.root.position.set(2.45, 0, -0.1); d.v.root.rotation.y = 0.5; d.v.root.updateMatrixWorld(true); d.v.pose(t, [{ clip: "Happy_Idle", t0: 0 }]); d.v.add("Neck", 0.25); d.v.add("Head", 0.15); d.v.root.updateMatrixWorld(true); d.v.plant(0); }
    const hp = d.v.world("Hips"); const fwd = mode === "aisle" ? 1 : 0; d.cart.position.set(mode === "aisle" ? hp.x + 0.75 : 2.95, 0, 0.0); d.cart.rotation.y = 0; d.cart.updateMatrixWorld(true);
    if (mode === "aisle") return { pos: L3([7.6, 1.6, 0.15], [7.0, 1.55, 0.1], k), look: [hp.x, 1.2 + 0 * fwd, 0], fov: 40 };
    return { pos: L3([4.6, 1.5, 0.9], [4.2, 1.5, 0.75], k), look: [2.4, 1.25, -0.4], fov: 42 };
  },
});

// ---------------------------------------------------------------- outside: dusk at ten kilometres over snowy mountains
const duskSky = () => { const root = new THREE.Group(); root.add(skyDome([[0, "#f2b47a"], [0.12, "#e89a6a"], [0.35, "#7a7aa8"], [1, "#2a3a6a"]], 6000));
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d")!; x.fillStyle = "#c8b8c4"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) { const cx = R(i) * 512, cy = R(i + 7) * 512, r = 20 + R(i + 3) * 50; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, i % 3 ? "rgba(255,236,220,0.85)" : "rgba(246,214,200,0.8)"); gr.addColorStop(1, "rgba(255,236,220,0)"); x.fillStyle = gr; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(30, 30); tx.colorSpace = THREE.SRGBColorSpace;
  const ground = noInk(new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), new THREE.MeshBasicMaterial({ color: "#ffffff", map: tx }))); ground.rotation.x = -Math.PI / 2; ground.position.y = -3000; root.add(ground);
  root.add(cloudField(40, 14000, -6500, -5200, 420, 81, ["#f6d8c0", "#e8c4b4", "#c8b4c0"]));
  root.add(new THREE.HemisphereLight("#ffe0c8", "#6a7088", 1.5)); const sun = new THREE.DirectionalLight("#ffc890", 2.0); sun.position.set(-600, 150, 300); root.add(sun); return root; };
type SkD = { root: THREE.Group; p: THREE.Group; fire: THREE.Mesh; debris: THREE.Group; smoke: THREE.Group; flash: THREE.PointLight };
/** mode: "cruise" (the airliner at dusk), "bomb" (the flash in the front hold), "break" (the halves part), "tailfall" (following the tail down) */
export const dc9Sky = (dur: number, mode: "cruise" | "bomb" | "break" | "tailfall", at = 0): ShotDef<SkD> => ({
  build: () => { const root = duskSky(); const p = dc9(); root.add(p);
    const fire = noInk(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glow("#ffb050", 3))); fire.visible = false; root.add(fire);
    const flash = new THREE.PointLight("#ffd0a0", 0, 80, 1.3); root.add(flash);
    const debris = new THREE.Group(); for (let i = 0; i < 40; i++) { const b = box(0.2 + R(i) * 0.9, 0.05 + R(i + 1) * 0.2, 0.2 + R(i + 2) * 0.7, toon(i % 3 ? WHITE : "#8a8e94"), 0, 0, 0); debris.add(b); } root.add(debris);
    const smoke = new THREE.Group(); for (let i = 0; i < 14; i++) smoke.add(cloud(1.4 + i * 0.3, 300 + i, ["#3a3634", "#4a4644", "#2a2826"])); root.add(smoke);
    return { root, bg: "#e89a6a", fog: new THREE.Fog("#b8a8b8", 9000, 60000), data: { root, p, fire, debris, smoke, flash } }; },
  pose: (t, d) => { const k = sm(t / dur); const front = d.p.getObjectByName("front")!, tail = d.p.getObjectByName("tail")!; const x = t * 60;
    d.p.position.set(x, 0, 0); d.p.rotation.set(0, 0, 0); front.position.set(0, 0, 0); front.rotation.set(0, 0, 0); tail.position.set(0, 0, 0); tail.rotation.set(0, 0, 0);
    const u = t - at; const blown = (mode === "bomb" || mode === "break" || mode === "tailfall") && u >= 0;
    d.fire.visible = blown && u < 1.6; d.fire.position.set(x + 6, -0.6, 0); d.fire.scale.setScalar(blown ? Math.min(6, 0.5 + u * 14) * Math.max(0.2, 1 - u / 1.6) : 0.01); d.flash.position.set(x + 6, 2, 6); d.flash.intensity = blown ? 6000 * Math.max(0, 1 - u / 0.8) : 0;
    d.debris.visible = blown; d.debris.children.forEach((b, i) => { const dir = new THREE.Vector3(R(i * 3) - 0.5, R(i * 5) - 0.4, R(i * 7) - 0.5).normalize().multiplyScalar(8 + R(i) * 14); b.position.set(x + 6 + dir.x * u - u * 20, dir.y * u - 4.9 * u * u * 0.3, dir.z * u); b.rotation.set(u * (2 + R(i) * 5), u * 3, u); });
    if ((mode === "break" || mode === "tailfall") && u >= 0) { const s = mode === "tailfall" ? u + 1.5 : u;
      front.position.set(s * 4, -s * s * 1.2, s * 1.5); front.rotation.set(s * 0.3, 0.1 * s, -s * 0.35); tail.position.set(-s * 8, -s * s * 2.4, -s * 0.8); tail.rotation.set(-s * 0.9, s * 0.25, s * 0.7); }
    d.p.updateMatrixWorld(true);
    d.smoke.visible = blown; d.smoke.children.forEach((c, i) => { const w = (u * 1.2 + i * 0.35) % 5; const src = new THREE.Vector3(-9, 0, 0).applyMatrix4(tail.matrixWorld); c.position.set(src.x + w * 6, src.y + w * 3, src.z); c.scale.setScalar(0.5 + w * 0.5); });
    if (mode === "cruise") return { pos: L3([x - 46, 10, 62], [x - 30, 7, 52], k), look: [x - 2, 0, 0], fov: 38, far: 60000 };
    if (mode === "bomb") return { pos: [x + 30, -6, 44], look: [x - 2, 0, 0], fov: 44, far: 60000, exposure: blown && u < 0.15 ? 1.7 : 1 };
    if (mode === "break") return { pos: [x + 20, 8, 62], look: [x - 4, -4, 0], fov: 48, far: 60000 };
    const tp = new THREE.Vector3(-14, 0, 0).applyMatrix4(tail.matrixWorld); return { pos: [tp.x + 16, tp.y + 6, tp.z + 26], look: [tp.x, tp.y, tp.z], fov: 50, far: 60000, roll: 0.1 * Math.sin(t * 2) };
  },
});
/** the tail falling toward the snowy hills (closer to the ground: trees and slopes come up) */
type TFD = { root: THREE.Group; tail: THREE.Group; snow: Fall };
const hillGround = (root: THREE.Group, n = 220, clear: [number, number][] = []) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600, 80, 80), toon("#e4e8f0")); g.rotation.x = -Math.PI / 2; const ps = g.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < ps.count; i++) { const X = ps.getX(i), Y = ps.getY(i); ps.setZ(i, 0.06 * X + 14 * Math.sin(X * 0.01) * Math.cos(Y * 0.012) + 30 * Math.max(0, (-Y - 200) / 600)); } g.geometry.computeVertexNormals(); g.receiveShadow = true; root.add(g);
  const hy = (x: number, z: number) => 0.06 * x + 14 * Math.sin(x * 0.01) * Math.cos(-z * 0.012) + 30 * Math.max(0, (z - 200) / 600);
  for (let i = 0; i < n; i++) { const a = R(i) * Math.PI * 2, r = 9 + R(i + 9) * 260; const x = Math.cos(a) * r, z = Math.sin(a) * r; const h = 9 + R(i + 3) * 9; if (clear.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 4.5 + h * 0.3)) continue; const p = snowPine(h, i); p.position.set(x, hy(x, z) - 0.3, z); root.add(p); }
  return hy; };
export const tailFall = (dur: number): ShotDef<TFD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#c8ccd4"], [0.4, "#9aa4b4"], [1, "#6a7488"]], 3000)); hillGround(root, 260);
    const tail = dc9().getObjectByName("tail")! as THREE.Group; root.add(tail); const snow = new Fall(500, [200, 120, 200], [0, 60, 0], [0, -2, 0], { px: 2.2, color: "#ffffff" }); root.add(snow.obj);
    root.add(new THREE.HemisphereLight("#e8ecf4", "#8a94a4", 1.4)); const sun = new THREE.DirectionalLight("#f2f4f8", 0.9); sun.position.set(-40, 80, 30); root.add(sun);
    return { root, bg: "#9aa4b4", fog: new THREE.Fog("#b8c0cc", 80, 900), data: { root, tail, snow } }; },
  pose: (t, d) => { const y = 260 - t * 55; d.tail.position.set(14 + 0, y, 0); d.tail.rotation.set(-t * 1.6, 0.4 + t * 0.4, 0.5 + t * 0.9); d.tail.updateMatrixWorld(true); d.snow.update(t);
    const c = new THREE.Vector3(-14, 0, 0).applyMatrix4(d.tail.matrixWorld); return { pos: [c.x + 26, c.y - 12, c.z + 34], look: [c.x, c.y - 4, c.z], fov: 52, far: 3000 }; },
});

// ---------------------------------------------------------------- inside the falling tail: the galley, red light, she is pinned by the cart
type GD = { root: THREE.Group; v: Actor; cart: THREE.Group; set: THREE.Group; red: THREE.PointLight; bits: Fall };
export const galley = (dur: number): ShotDef<GD> => ({
  build: () => { const root = new THREE.Group(); const set = new THREE.Group(); root.add(set); const wall = toon("#c8c4ba"), steel = toon("#9aa0a8");
    set.add(box(4, 0.1, 2.4, toon("#3a3e48"), 0, -0.05, 0)); set.add(box(4, 2.3, 0.1, wall, 0, 1.15, -1.2)); set.add(box(4, 2.3, 0.1, wall, 0, 1.15, 1.2)); set.add(box(4, 0.1, 2.4, wall, 0, 2.3, 0)); set.add(box(0.1, 2.3, 2.4, steel, -2, 1.15, 0));
    for (let i = 0; i < 3; i++) { set.add(box(0.5, 0.42, 0.6, steel, -1.7, 1.7 - i * 0.48, -0.86 + 0)); set.add(box(0.02, 0.36, 0.5, toon("#6a6e74"), -1.44, 1.7 - i * 0.48, -0.86)); } // ovens and drawers
    set.add(box(0.6, 0.06, 1.0, steel, -1.7, 0.95, 0.6)); // a worktop
    const v = makeVesna(); set.add(v.root); const c0 = foodCart(); c0.position.set(0, -0.5, 0); const cart = new THREE.Group(); cart.add(c0); set.add(cart);
    const red = new THREE.PointLight("#ff3a2a", 10, 8, 1.4); red.position.set(0.5, 2.0, 0); set.add(red); set.add(new THREE.HemisphereLight("#d8c0b8", "#4a3a38", 1.5)); const em = new THREE.PointLight("#f2f0e8", 6, 6, 1.5); em.position.set(-1.2, 2.1, 0.6); set.add(em);
    const bits = new Fall(120, [3, 2.2, 2.2], [0, 1.1, 0], [0.4, 0.8, 0.3], { px: 2.4, color: "#e8e0d8" }); set.add(bits.obj);
    return { root, bg: "#1a1414", data: { root, v, cart, set, red, bits } }; },
  pose: (t, d) => { const k = sm(t / dur);
    layOn(d.v, t, [{ clip: "Laying", t0: 0 }], { x: -0.7, z: 0.1, y: 0, yaw: Math.PI * 0.95 }); // on the galley floor, head toward the ovens
    const kn = d.v.world("LeftLeg").add(d.v.world("RightLeg")).multiplyScalar(0.5); d.cart.position.set(kn.x, 0.4, kn.z); d.cart.rotation.set(Math.PI / 2, 0.15, 0); // tipped on its side, lying across her legs
    d.set.rotation.set(0.08 * Math.sin(t * 3), 0, 0.12 * Math.sin(t * 2.2)); d.red.intensity = 14 * (0.7 + 0.3 * Math.sin(t * 9)); d.bits.update(t);
    const hd = d.v.world("Head"); return { pos: L3([hd.x + 1.6, 1.6, hd.z + 1.1], [hd.x + 1.3, 1.4, hd.z + 0.9], k), look: [hd.x + 0.6, 0.3, hd.z], fov: 52, roll: 0.06 * Math.sin(t * 2.6) };
  },
});

// ---------------------------------------------------------------- the hillside: the tail in the snow among the trees, the village below, the man who pulls her out
type HiD = { root: THREE.Group; tail: THREE.Group; v: Actor; man: Actor; puff: Fall; hy: (x: number, z: number) => number };
const TAILP = { x: 6, z: 9 }, TYAW = 0.7; const O = { x: TAILP.x + 5.8 * Math.cos(TYAW), z: TAILP.z - 5.8 * Math.sin(TYAW) }; // O: just outside the torn end
const V = { x: O.x + 0.9, z: O.z + 0.2 }, MAN0 = { x: O.x + 6, z: O.z - 24 }, MAN1 = { x: V.x + 0.55, z: V.z - 0.55 };
const CAMS: [number, number][] = [[O.x + 14, O.z + 12], [O.x + 8, O.z + 6], [O.x + 4.2, O.z + 2.6], [O.x + 16, O.z + 14]];
const HILL_CLEAR: [number, number][] = [[TAILP.x, TAILP.z], [O.x, O.z], [TAILP.x - 6, TAILP.z + 5], ...CAMS, ...CAMS.flatMap(([cx, cz]) => [0.3, 0.6].map((k) => [lerp(cx, TAILP.x, k), lerp(cz, TAILP.z, k)] as [number, number])), ...[0, 0.25, 0.5, 0.75, 1].map((k) => [lerp(MAN0.x, MAN1.x, k), lerp(MAN0.z, MAN1.z, k)] as [number, number])];
const village = (root: THREE.Group, hy: (x: number, z: number) => number) => { for (let i = 0; i < 9; i++) { const x = -150 + i * 22 + R(i) * 10, z = -200 - R(i + 4) * 60; const h = new THREE.Group(); h.add(box(7, 4, 6, toon(["#d8c8a8", "#c8b898", "#e0d4bc"][i % 3]), 0, 2, 0)); const rf = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.4, 4), toon("#5a3a2a")); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.85; rf.position.y = 5.7; h.add(rf);
    const sr = box(7.2, 0.4, 6.2, toon("#f2f4f8"), 0, 6.3, 0); sr.scale.set(0.6, 1, 0.6); h.add(sr); h.add(box(0.6, 2, 0.6, toon("#6a5a4a"), 1.8, 6.6, 0)); for (let s = 0; s < 4; s++) { const sm2 = cloud(0.8 + s * 0.4, 400 + i * 7 + s, ["#c8c8cc", "#b8b8bc"]); sm2.position.set(1.8, 8 + s * 1.8, 0); h.add(sm2); }
    h.position.set(x, hy(x, z), z); h.rotation.y = R(i) * 0.6; root.add(h); } };
export const hillside = (dur: number, mode: "land" | "man" | "help" | "wide", at = 0): ShotDef<HiD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#dfe2e8"], [0.4, "#b8c0cc"], [1, "#8a94a8"]], 1500)); const hy = hillGround(root, 300, HILL_CLEAR); village(root, hy);
    const tail0 = dc9().getObjectByName("tail")! as THREE.Group; tail0.position.x = 14; const tail = new THREE.Group(); tail.add(tail0); tail.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshToonMaterial; if (m?.color) { m.color = m.color.clone().multiplyScalar(0.85); } }); root.add(tail);
    const tear = new THREE.Mesh(new THREE.CircleGeometry(1.6, 12), toon("#2a2a2e")); tear.rotation.y = Math.PI / 2; tear.position.set(-8.95, 0, 0); tail0.add(tear); // the torn open end, where she lies
    const v = makeVesna(); const man = new Actor("Adam", { height: 1.78, paint: [{ match: /Hoodie/, color: "#5a4030" }, { match: /Pants/, color: "#3a3a40" }, { match: /Sneakers/, color: "#2a2018" }] });
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 14), toon("#3a2e24")); attach(man, "Head", hat, [0, 0.13, 0]); root.add(v.root, man.root);
    const puff = new Fall(260, [10, 4, 10], [TAILP.x, hy(TAILP.x, TAILP.z) + 1.5, TAILP.z], [0, 1.4, 0], { px: 3, color: "#ffffff" }); root.add(puff.obj);
    root.add(new THREE.HemisphereLight("#f2f4f8", "#9aa4b4", 1.5)); const sun = new THREE.DirectionalLight("#fff8ee", 1.0); sun.position.set(-40, 60, 50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, far: 200 }); root.add(sun);
    return { root, bg: "#b8c0cc", fog: new THREE.Fog("#c8ced8", 60, 700), data: { root, tail, v, man, puff, hy } }; },
  pose: (t, d) => { const k = sm(t / dur); const gy = d.hy(TAILP.x, TAILP.z);
    const u = t - at; const landed = mode !== "land" || u >= 0;
    if (landed) { d.tail.position.set(TAILP.x, gy + 1.0, TAILP.z); d.tail.rotation.set(0, TYAW, 0.1); } else { d.tail.position.set(TAILP.x - u * 30, gy + 1 - u * 60, TAILP.z + u * 8); d.tail.rotation.set(-u * 1.4, TYAW, 0.1 + u * 0.8); }
    d.tail.updateMatrixWorld(true); d.puff.obj.visible = mode === "land" && u > 0; d.puff.update(Math.max(0, u));
    const vy = d.hy(V.x, V.z); d.v.root.visible = mode === "help" || mode === "wide";
    if (d.v.root.visible) layOn(d.v, t, [{ clip: "Laying", t0: 0 }], { x: V.x, z: V.z, y: vy - 0.05, yaw: 1.2 });
    d.man.root.visible = mode !== "land";
    if (mode === "man") { const a = new THREE.Vector3(MAN0.x, 0, MAN0.z), b = new THREE.Vector3(MAN1.x, 0, MAN1.z); a.y = d.hy(a.x, a.z); b.y = d.hy(b.x, b.z);
      d.man.travel(t, { clip: "Walking", path: [a, b], t0: -dur * 7.5, floorY: d.hy(b.x, b.z) }); d.man.plant(d.hy(d.man.root.position.x, d.man.root.position.z)); }
    if (mode === "help" || mode === "wide") { const ch = d.v.world("Spine1"); const cam = CAMS[2]; const side = new THREE.Vector3(cam[0] - ch.x, 0, cam[1] - ch.z).normalize(); const mp = new THREE.Vector3(ch.x - side.x * 0.85, 0, ch.z - side.z * 0.85); d.man.root.position.set(mp.x, 0, mp.z); d.man.root.rotation.y = Math.atan2(ch.x - mp.x, ch.z - mp.z); d.man.root.updateMatrixWorld(true); d.man.pose(t, [{ clip: "Kneeling_Idle", t0: 0 }]); d.man.add("RightArm", 0.5, 0, 0); d.man.add("LeftArm", 0.5, 0, 0); d.man.root.updateMatrixWorld(true); d.man.rest(d.hy(mp.x, mp.z)); }
    if (mode === "land") return { pos: [CAMS[0][0], gy + 8, CAMS[0][1]], look: [TAILP.x, gy + 2, TAILP.z], fov: 48, far: 2000 };
    if (mode === "man") { const mh = d.man.world("Hips"); return { pos: L3([CAMS[1][0], vy + 2.6, CAMS[1][1]], [CAMS[1][0] - 1, vy + 2.3, CAMS[1][1] - 1], k), look: [lerp(mh.x, V.x, 0.5), vy + 1.0, lerp(mh.z, V.z, 0.5)], fov: 52, far: 2000 }; }
    if (mode === "help") return { pos: L3([CAMS[2][0], vy + 1.6, CAMS[2][1]], [CAMS[2][0] - 0.6, vy + 1.4, CAMS[2][1] - 0.5], k), look: [V.x + 0.3, vy + 0.6, V.z - 0.4], fov: 48, far: 2000 };
    return { pos: L3([CAMS[3][0], vy + 6, CAMS[3][1]], [CAMS[3][0] - 3, vy + 4.5, CAMS[3][1] - 3], k), look: [TAILP.x, gy + 1.5, TAILP.z], fov: 46, far: 2000 };
  },
});

// ---------------------------------------------------------------- learning to walk again: a hospital corridor, a nurse at her side
type CoD = { root: THREE.Group; v: Actor; n: Actor };
export const corridor = (dur: number): ShotDef<CoD> => ({
  build: () => { const root = new THREE.Group(); const wall = toon("#d8e4dc"), floor = toon("#c8c2b4");
    const f = box(4, 0.1, 30, floor, 0, -0.05, -8); f.receiveShadow = true; root.add(f); for (let z = -22; z < 6; z += 1.2) root.add(box(3.9, 0.005, 0.02, toon("#b0aa9c"), 0, 0.003, z));
    for (const s of [-1, 1]) { root.add(box(0.1, 3, 30, wall, s * 2, 1.5, -8)); root.add(box(0.1, 1.0, 30, toon("#a8c0b2"), s * 1.96, 0.5, -8)); root.add(cyl(0.03, 30, toon("#c0a070"), s * 1.9, 0.95, -8, 8).rotateX(Math.PI / 2)); // walls, a handrail
      for (let z = -20; z < 4; z += 5) { root.add(box(0.06, 2.1, 1.1, toon("#8a6a4a"), s * 1.95, 1.05, z)); root.add(box(0.07, 0.5, 0.4, glow("#e8f0f4", 0.6), s * 1.94, 1.6, z + 0.1)); } }
    root.add(box(4, 0.1, 30, toon("#eef0ee"), 0, 3.05, -8)); for (let z = -20; z < 6; z += 3) root.add(box(1.2, 0.02, 0.4, glow("#fffaf0", 0.9), 0, 3.0, z));
    root.add(box(3.9, 2.6, 0.1, glow("#f2f6f8", 0.9), 0, 1.4, -22.9)); // a bright window at the far end
    const chair = new THREE.Group(); chair.add(box(0.5, 0.06, 0.5, toon("#5a6a7a"), 0, 0.5, 0)); chair.add(box(0.5, 0.5, 0.05, toon("#5a6a7a"), 0, 0.78, -0.23)); for (const x of [-0.27, 0.27]) chair.add(cyl(0.25, 0.04, toon("#222"), x, 0.25, 0, 14).rotateZ(Math.PI / 2)); chair.position.set(1.4, 0, -4); chair.rotation.y = -Math.PI / 2; root.add(chair); // a wheelchair by the wall
    root.add(new THREE.HemisphereLight("#f4f6f8", "#9a948a", 1.4)); const sun = new THREE.DirectionalLight("#fff6e8", 0.7); sun.position.set(0, 3, -20); sun.castShadow = true; root.add(sun);
    const v = new Actor("Louise", { height: 1.68, paint: [{ match: /Suit|Shirt|Pants/, color: "#d8dcec" }, { match: /Heels/, color: "#e8e4dc" }] }); const n = new Actor("Martha", { height: 1.65, paint: [{ match: /Shirt|Suit|Jacket|Top/, color: "#f2f2ee" }, { match: /Pants/, color: "#e0e0da" }] }); root.add(v.root, n.root);
    return { root, bg: "#d8e4dc", data: { root, v, n } }; },
  pose: (t, d) => { const k = sm(t / dur);
    d.v.travel(t, { clip: "Injured_Walk", path: [new THREE.Vector3(-0.35, 0, -12), new THREE.Vector3(-0.35, 0, 1)], t0: -2 });
    d.n.travel(t, { clip: "Female_Walk_Female", path: [new THREE.Vector3(0.45, 0, -12.4), new THREE.Vector3(0.45, 0, 1)], t0: -2.6, speed: d.v.stride("Injured_Walk") });
    const hp = d.v.world("Hips"); return { pos: L3([0.9, 1.5, hp.z + 4.2], [0.8, 1.45, hp.z + 3.6], k), look: [0, 1.0, hp.z], fov: 46 };
  },
});

// ---------------------------------------------------------------- all seven: they walk into a line on a field after the storm, and look up
type LnD = { root: THREE.Group; ps: Actor[]; ewa: THREE.Group[] };
export const SEVEN_CHARS = ["Elizabeth", "Josh", "Kate", "Racer", "Brian", "Joe", "Louise"];
export const lineUp = (dur: number, o: { up?: number; walk?: boolean; from?: number } = {}): ShotDef<LnD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#f2d8b0"], [0.25, "#9ab0c8"], [0.6, "#4a5a7a"], [1, "#2a3248"]], 800));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800, 60, 60), toon("#6a7a4a")); g.rotation.x = -Math.PI / 2; const ps0 = g.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < ps0.count; i++) { const X = ps0.getX(i), Y = ps0.getY(i); if (Math.hypot(X, Y) > 40) ps0.setZ(i, 6 * Math.sin(X * 0.02) * Math.cos(Y * 0.015) + 4); } g.geometry.computeVertexNormals(); g.receiveShadow = true; root.add(g);
    for (let i = 0; i < 260; i++) { const tuft = noInk(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16 + R(i) * 0.12, 5), toon(["#7a8a52", "#5a6a3a", "#8a9a5a"][i % 3]))); tuft.position.set((R(i) - 0.5) * 30, 0.07, (R(i + 3) - 0.5) * 24); root.add(tuft); }
    for (let i = 0; i < 40; i++) { const fl = noInk(new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), toon(["#f2e8a0", "#f2f2ee", "#c8a0d8"][i % 3]))); fl.position.set((R(i + 50) - 0.5) * 26, 0.1, (R(i + 80) - 0.5) * 20); root.add(fl); }
    for (let i = 0; i < 6; i++) { const c = cloud(30 + R(i) * 20, 500 + i, ["#3a4258", "#4a5268", "#2a3044"]); c.position.set(-200 + i * 80, 120 + R(i) * 40, -300); root.add(c); } // the storm moving away
    for (let i = 0; i < 4; i++) { const c = cloud(20, 520 + i, ["#f2e0c8", "#e8d0b8"]); c.position.set(-100 + i * 90, 80, -380); root.add(c); }
    root.add(new THREE.HemisphereLight("#f2e4cc", "#5a6a4a", 1.5)); const sun = new THREE.DirectionalLight("#ffd8a0", 1.8); sun.position.set(-30, 18, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 120 }); root.add(sun);
    const ann = new Actor("Elizabeth", { height: 1.66, paint: ANN_PAINT }); const roy = makeRoy(true); const ew = makeEwa(); ew.wing.root.visible = false; (ew.root.getObjectByName("pod") as THREE.Object3D).visible = false;
    const ps = [ann, roy, ew.a, makeRankin(), makeAlkemade(), makeMagee(), makeVesna()]; ps.forEach((p, i) => { if (i === 2) root.add(ew.root); else root.add(p.root); });
    return { root, bg: "#9ab0c8", fog: new THREE.Fog("#c8c4c0", 60, 500), data: { root, ps, ewa: [ew.root] } }; },
  pose: (t, d) => { const k = sm(t / dur); const tt = t + (o.from ?? 0);
    d.ps.forEach((p, i) => { const x = -3.6 + i * 1.2; const end = new THREE.Vector3(x, 0, 0); const walk = ["Female_Walk_Female", "Walking", "Female_Walk_Female", "Walking", "Walking", "Walking", "Female_Walk_Female"][i];
      if (o.walk) p.travel(tt, { clip: walk, path: [new THREE.Vector3(x + (i - 3) * 1.5, 0, -9 - R(i) * 3), end], t0: -2.5 + i * 0.25, stop: "Standing_Idle", face: 0 });
      else { p.root.position.set(x, 0, 0); p.root.rotation.y = 0; p.root.updateMatrixWorld(true); p.pose(tt, [{ clip: "Standing_Idle", t0: i * 0.7 }]); p.plant(0); }
      const up = o.up !== undefined ? sm((tt - o.up - i * 0.12) / 0.8) : 0; if (up > 0) { p.add("Neck", -0.35 * up); p.add("Head", -0.35 * up); p.root.updateMatrixWorld(true); } });
    return { pos: L3([0, 1.5, 9.5], [0, 1.2, 7.2], k), look: [0, lerp(1.1, 1.4, o.up !== undefined ? sm((tt - o.up) / 1.5) : 0), 0], fov: 44 };
  },
});
