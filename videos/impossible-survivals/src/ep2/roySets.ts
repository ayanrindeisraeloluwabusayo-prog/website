// #6 Roy Sullivan, the park ranger struck by lightning seven times (1942-1977): Shenandoah forest, the fire lookout tower,
// his pickup truck, his front yard, the river. Roy is a mocap character (Josh) in a ranger's uniform and hat.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { box, cyl, glow, noInk, toon, woodTex } from "../w/kit3d";
import { Actor, Layer } from "../w/actor";
import { Flames, L3, R, bolt, cloudField, skyDome, sm, strike } from "./sky";

export const ROY_CHARS = ["Josh", "Aj"];
export const ROY_CLIPS = ["Standing_Idle", "Walking", "Nervously_Look_Around", "Looking_Around", "Being_Electrocuted", "Hit_Reaction", "Terrified", "Fishing_Idle", "Driving", "Surprised", "Relieved_Sigh"];
/** Roy: ranger shirt and trousers, a flat-brimmed ranger hat on his head bone */
export const makeRoy = (hat = true) => {
  const a = new Actor("Josh", { height: 1.8, paint: [{ match: /Suit/, color: "#6b7a4a" }, { match: /Shirt/, color: "#cdb98a" }, { match: /Pants/, color: "#6e6444" }, { match: /Shoes/, color: "#3a2618" }, { match: /Belt/, color: "#4a3020" }] });
  if (hat) attach(a, "Head", rangerHat(), [0, 0.16, 0.01]);
  return a;
};
/** put a prop on a bone, authored in metres (the bone's own scale is undone) */
export const attach = (a: Actor, bone: string, obj: THREE.Object3D, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
  const b = a.B[bone]; if (!b) return; a.root.updateMatrixWorld(true); const s = new THREE.Vector3(); b.getWorldScale(s);
  const holder = new THREE.Group(); holder.scale.setScalar(1 / s.x); holder.add(obj); obj.position.set(...pos); obj.rotation.set(...rot); b.add(holder); return holder;
};
export const rangerHat = () => { const g = new THREE.Group(); const m = toon("#8a6a3e"); g.add(cyl(0.2, 0.015, m, 0, 0, 0, 24)); const c = cyl(0.1, 0.13, m, 0, 0.07, 0, 16); g.add(c); g.add(cyl(0.104, 0.025, toon("#3a2a1a"), 0, 0.02, 0, 16));
  const dent = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.06, 4), m); dent.position.y = 0.16; dent.rotation.y = Math.PI / 4; g.add(dent); g.traverse((o) => { o.castShadow = true; }); return g; };

export const pine = (h: number, seed: number) => { const g = new THREE.Group(); g.add(cyl(0.15 + 0.1 * R(seed), h * 0.3, toon("#3e2e20"), 0, h * 0.15, 0, 7));
  const cols = ["#2e4a32", "#35553a", "#2a4230"]; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.3 - i * 0.055), h * 0.38, 8), toon(cols[(i + seed) % 3])); c.position.y = h * (0.32 + i * 0.16); c.castShadow = true; g.add(c); } return g; };
/** the dark mountain forest under a storm sky; returns root, a flash light, the sky lights */
export const forest = (o: { clearing?: number; n?: number; clear?: [number, number, number][]; sky?: [number, string][] } = {}) => {
  const root = new THREE.Group(); const cl = o.clearing ?? 9;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 60, 60), toon("#5b6c40")); g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const p = g.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const r = Math.hypot(x, y); p.setZ(i, r > 60 ? Math.min(6, (r - 60) * 0.05) * (0.6 + 0.4 * Math.sin(x * 0.05) * Math.cos(y * 0.04)) : 0); } g.geometry.computeVertexNormals(); root.add(g);
  for (let i = 0; i < (o.n ?? 140); i++) { const a = R(i) * Math.PI * 2, r = cl + R(i + 9) * 70; const x = Math.cos(a) * r, z = Math.sin(a) * r; if ((o.clear ?? []).some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue; const t = pine(7 + R(i + 3) * 9, i); t.position.set(x, 0, z); root.add(t); } // no tree right beside a camera
  root.add(skyDome(o.sky ?? [[0, "#9aa3b0"], [0.3, "#6d7686"], [1, "#3c4556"]]));
  const clouds = cloudField(22, 420, 95, 130, 30, 7, ["#5a6272", "#4e5666", "#687082"]); root.add(clouds);
  root.add(new THREE.HemisphereLight("#b8c4dc", "#3a4030", 1.35));
  const sun = new THREE.DirectionalLight("#dde4f0", 1.25); sun.position.set(-20, 40, 15); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 }); root.add(sun);
  const flash = new THREE.PointLight("#e8eeff", 0, 200, 1.2); flash.position.set(0, 40, -10); root.add(flash);
  return { root, flash };
};
type Strike = { b: THREE.Object3D; at: number };
const flashUp = (t: number, list: Strike[], flash: THREE.PointLight, k = 900) => { let m = 0; for (const s of list) { const v = strike(t, s.at); s.b.visible = v > 0.15; m = Math.max(m, v); } flash.intensity = k * m; return m; };

// ---------------------------------------------------------------- 1. the forest goes dark; Roy looks up
type FD = { root: THREE.Group; flash: THREE.PointLight; roy: Actor; strikes: Strike[]; sparks: THREE.Points };
export const forestLook = (dur: number, close = false): ShotDef<FD> => ({
  build: () => {
    const f = forest({ clear: [[2.2, 3.7, 4], [0.6, 1, 2.5]] }); const roy = makeRoy(); roy.root.position.set(0, 0, 0); roy.root.rotation.y = 0.5; f.root.add(roy.root);
    const strikes = [{ b: bolt(new THREE.Vector3(-40, 70, -80), new THREE.Vector3(-30, 0, -70), 3, 0.25, 0.1), at: close ? 99 : dur * 0.55 }]; strikes.forEach((s) => f.root.add(s.b));
    // static in the air around his head: tiny bright specks that rise (hair standing up)
    const n = 60, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(R(i) - 0.5) * 0.5, R(i + 7) * 0.4, (R(i + 3) - 0.5) * 0.5], i * 3);
    const sparks = noInk(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: "#dfe8ff", size: 3, sizeAttenuation: false, transparent: true, opacity: 0 }))); f.root.add(sparks);
    return { root: f.root, bg: "#3c4556", fog: new THREE.Fog("#6a7282", 30, 190), data: { ...f, roy, strikes, sparks } };
  },
  pose: (t, d) => {
    d.roy.pose(t, [{ clip: "Nervously_Look_Around", t0: 0 }]); d.roy.add("Neck", -0.25); d.roy.add("Head", -0.2); d.roy.root.updateMatrixWorld(true); d.roy.plant(0);
    const m = flashUp(t, d.strikes, d.flash);
    const hd = d.roy.world("Head"); d.sparks.position.set(hd.x, hd.y + 0.1 + (t * 0.15) % 0.3, hd.z); (d.sparks.material as THREE.PointsMaterial).opacity = close ? 0.5 + 0.4 * Math.sin(t * 20) : 0;
    const k = sm(t / dur);
    if (close) return { pos: L3([hd.x + 0.9, hd.y - 0.1, hd.z + 1.2], [hd.x + 0.6, hd.y - 0.05, hd.z + 0.85], k), look: [hd.x, hd.y + 0.05, hd.z], fov: 32, exposure: 1.15 + m * 0.6 };
    return { pos: L3([2.6, 0.9, 4.2], [1.9, 1.0, 3.2], k), look: L3([0, 1.5, 0], [0, 2.0, -2], k), fov: 44, exposure: 1.1 + m * 0.6 };
  },
});

// ---------------------------------------------------------------- 2. the fire lookout tower; Roy walks up the trail, then the strike
const tower = () => {
  const g = new THREE.Group(); const w = toon("#6a4a2e", { map: woodTex([1, 2]) }); const H = 9;
  for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const l = cyl(0.12, H + 0.4, w, x * (1 - 0.0), H / 2, z, 6); l.rotation.set(z * 0.015, 0, -x * 0.015); g.add(l); }
  for (let y = 1.5; y < H; y += 2.5) { g.add(box(3.4, 0.1, 0.1, w, 0, y, 1.6)); g.add(box(3.4, 0.1, 0.1, w, 0, y, -1.6)); g.add(box(0.1, 0.1, 3.4, w, 1.6, y, 0)); g.add(box(0.1, 0.1, 3.4, w, -1.6, y, 0)); }
  g.add(box(4.0, 0.15, 4.0, w, 0, H, 0)); const cab = toon("#d8ccb0"); g.add(box(3.6, 1.0, 3.6, cab, 0, H + 0.55, 0));
  g.add(box(3.62, 0.8, 3.62, glow("#ffd590", 1.1), 0, H + 1.45, 0)); g.add(box(3.6, 0.15, 3.6, cab, 0, H + 1.9, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.3, 4), toon("#4a3a2e")); roof.rotation.y = Math.PI / 4; roof.position.y = H + 2.6; g.add(roof);
  g.add(cyl(0.03, 1.2, toon("#2a2a2a"), 0, H + 3.7, 0, 6)); // lightning rod
  g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return g;
};
type TD = FD & { tw: THREE.Group };
export const towerStrike = (dur: number, strikeAt: number, walk = false): ShotDef<TD> => ({
  build: () => {
    const f = forest({ clearing: 14, clear: [[8, 14.5, 7]] }); const tw = tower(); tw.position.set(0, 0, -6); f.root.add(tw);
    const roy = makeRoy(); f.root.add(roy.root); roy.root.visible = walk;
    const strikes = [{ b: bolt(new THREE.Vector3(3, 60, -12), new THREE.Vector3(0, 13.4, -6), 5, 0.14, 0.1), at: strikeAt }]; strikes.forEach((s) => f.root.add(s.b));
    return { root: f.root, bg: "#3c4556", fog: new THREE.Fog("#6a7282", 30, 190), data: { ...f, roy, strikes, tw, sparks: new THREE.Points() } };
  },
  pose: (t, d) => {
    if (walk) d.roy.travel(t, { clip: "Walking", path: [new THREE.Vector3(6, 0, 9), new THREE.Vector3(2.4, 0, 3), new THREE.Vector3(2.0, 0, -3.4)], t0: -1, stop: "Looking_Around" });
    const m = flashUp(t, d.strikes, d.flash, 1400);
    const k = sm(t / dur);
    return { pos: L3([9, 2.2, 16], [7, 3.0, 13], k), look: [0, 6.5, -6], fov: 44, exposure: 1 + m * 0.8 };
  },
});

// ---------------------------------------------------------------- 3. struck again: in his truck, in his front yard, out fishing
const truck = () => {
  const g = new THREE.Group(); const p = toon("#5a7a5a"), dk = toon("#1c1c1c"), ch = toon("#c8c8c0");
  g.add(box(4.6, 0.5, 1.8, p, 0, 0.75, 0)); // body sill
  g.add(box(1.5, 0.55, 1.8, p, 1.45, 1.27, 0)); // hood
  const cabX = 0.05; g.add(box(0.08, 1.2, 1.8, p, cabX - 0.6, 1.62, 0)); // back wall of cab
  for (const s of [-1, 1]) { g.add(box(1.2, 0.08, 0.08, p, cabX, 2.4, s * 0.86)); g.add(box(0.08, 1.2, 0.08, p, cabX + 0.6, 1.82, s * 0.86).rotateZ(0.12) as THREE.Mesh); g.add(box(0.08, 1.2, 0.08, p, cabX - 0.58, 1.82, s * 0.86)); g.add(box(1.2, 0.48, 0.06, p, cabX, 1.24, s * 0.88)); }
  g.add(box(1.25, 0.06, 1.8, p, cabX, 2.43, 0)); // roof
  { const dome = new THREE.PointLight("#ffe2b0", 2.5, 2.2, 1.5); dome.position.set(cabX, 2.3, 0); g.add(dome); } // cab light, so he can be seen inside
  g.add(box(1.6, 0.5, 0.06, p, -1.5, 1.25, 0.88)); g.add(box(1.6, 0.5, 0.06, p, -1.5, 1.25, -0.88)); g.add(box(0.06, 0.5, 1.8, p, -2.3, 1.25, 0)); // bed
  for (const [x, z] of [[1.5, 0.9], [1.5, -0.9], [-1.5, 0.9], [-1.5, -0.9]]) { const w = cyl(0.38, 0.28, dk, x, 0.38, z, 16); w.rotation.x = Math.PI / 2; g.add(w); }
  g.add(box(0.1, 0.25, 1.7, ch, 2.25, 0.8, 0)); for (const z of [-0.6, 0.6]) g.add(box(0.06, 0.18, 0.25, glow("#fff2c8", 1.4), 2.28, 1.1, z));
  // bench seat inside the cab (top at 1.25), floor at 0.95, steering wheel
  g.add(box(0.5, 0.42, 1.6, toon("#6a4a3a"), cabX - 0.3, 1.23, 0)); g.add(box(0.12, 0.7, 1.6, toon("#6a4a3a"), cabX - 0.52, 1.79, 0)); g.add(box(1.2, 0.05, 1.7, toon("#2a2a28"), cabX, 0.97, 0));
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), dk); sw.position.set(cabX + 0.36, 1.78, -0.4); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.5; g.add(sw);
  g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return g;
};
export const TRUCK_SEAT = { top: 1.44, x: -0.25, z: -0.4, floor: 0.97 };
type SD = FD & { prop: THREE.Group; can?: THREE.Group; fire?: Flames; scene: "truck" | "yard" | "river" | "drive" };
const waterCan = () => { const g = new THREE.Group(); const m = toon("#8a8f96"); g.add(cyl(0.12, 0.3, m, 0, 0.15, 0, 14)); g.add(cyl(0.025, 0.2, m, 0.12, 0.24, 0, 6).rotateZ(-0.9) as THREE.Mesh); const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI), m); h.position.y = 0.3; g.add(h); return g; };
export const struckAgain = (scene: SD["scene"], dur: number, at: number, onFire = false): ShotDef<SD> => ({
  build: () => {
    const f = forest({ clearing: 16, n: 90, clear: [[5, 6, 5], [2.7, 3, 4], [2.1, 4.2, 4]] }); const roy = makeRoy(!onFire); f.root.add(roy.root);
    let prop = new THREE.Group(); let can: THREE.Group | undefined;
    if (scene === "truck" || scene === "drive") { prop = truck(); f.root.add(prop); const road = box(200, 0.02, 5, toon("#4a4a46"), 0, 0.01, 0); f.root.add(road);
      if (scene === "drive") { can = waterCan(); can.position.set(TRUCK_SEAT.x - 0.05, TRUCK_SEAT.top, 0.35); prop.add(can); } }
    if (scene === "yard") { const h = new THREE.Group(); h.add(box(7, 3, 5, toon("#d8ccb4"), 0, 1.5, 0)); const r = new THREE.Mesh(new THREE.ConeGeometry(5, 2, 4), toon("#4a3a34")); r.rotation.y = Math.PI / 4; r.scale.z = 0.75; r.position.y = 4; h.add(r);
      h.add(box(1, 1.9, 0.06, toon("#5a3a2a"), 1.2, 0.95, 2.53)); for (const x of [-1.8]) h.add(box(1.3, 1, 0.06, glow("#ffd590", 1.1), x, 1.7, 2.53)); h.position.set(0, 0, -6); f.root.add(h);
      for (let x = -9; x <= 9; x += 0.5) f.root.add(box(0.07, 0.8, 0.06, toon("#e8e2d0"), x, 0.4, -9)); f.root.add(box(18.2, 0.06, 0.05, toon("#e8e2d0"), 0, 0.6, -9));
      f.root.add(box(0.06, 1.6, 0.06, toon("#3a2a1a"), -2.6, 0.8, -1.2)); f.root.add(box(3, 0.02, 0.02, toon("#e8e8e8"), -1.1, 1.55, -1.2)); for (let i = 0; i < 4; i++) f.root.add(box(0.45, 0.5, 0.02, toon(["#c84a3a", "#e8e0c8", "#4a6a9a", "#e8e0c8"][i]), -2.2 + i * 0.6, 1.3, -1.2)); // a washing line
      const flowers = new THREE.Group(); for (let i = 0; i < 30; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), toon(["#e85a5a", "#f2d24a", "#f0f0f0"][i % 3])); fl.position.set(-3.4 + (i % 15) * 0.45, 0.25, -3.2 + Math.floor(i / 15) * 0.25); flowers.add(fl); } f.root.add(flowers); }
    if (scene === "river") { const w = new THREE.Mesh(new THREE.PlaneGeometry(200, 14), toon("#3a5a6a", { transparent: true, opacity: 0.95 })); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.03, -8); f.root.add(w);
      const rod = new THREE.Group(); rod.name = "rod"; const pole = cyl(0.022, 2.4, toon("#2a1a0e"), 0, 1.2, 0, 6); rod.add(pole); rod.add(cyl(0.035, 0.3, toon("#1a1a1a"), 0, 0.15, 0, 8));
      const reel = cyl(0.06, 0.05, toon("#b8b8b0"), 0.05, 0.35, 0, 10); reel.rotation.z = Math.PI / 2; rod.add(reel); f.root.add(rod);
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 3), toon("#e8e8e8")); line.name = "line"; f.root.add(line);
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), toon("#d83a2a")); bob.name = "bob"; f.root.add(bob); }
    const strikes = [{ b: bolt(new THREE.Vector3(-6, 50, -14), scene === "truck" ? new THREE.Vector3(0, 2.1, 0) : new THREE.Vector3(0.3, 2.0, 0.2), 9 + scene.length, 0.08, 0.1), at }]; strikes.forEach((s) => f.root.add(s.b));
    const fire = onFire ? new Flames(7, 0.16, 4) : undefined; if (fire) { f.root.add(fire.root); fire.root.visible = false; }
    return { root: f.root, bg: "#3c4556", fog: new THREE.Fog("#6a7282", 30, 190), data: { ...f, roy, strikes, sparks: new THREE.Points(), prop, can, fire, scene } };
  },
  pose: (t, d) => {
    const hit = t >= at; const m = flashUp(t, d.strikes, d.flash, 1300); const k = sm(t / dur);
    if (d.scene === "truck" || d.scene === "drive") {
      d.prop.position.set(d.scene === "drive" ? 0 : 0, 0, 0);
      const L: Layer[] = [{ clip: "Driving", t0: 0 }];
      d.roy.sitOn(t, L, { top: TRUCK_SEAT.top, x: TRUCK_SEAT.x, z: TRUCK_SEAT.z, rotY: Math.PI / 2, floorY: TRUCK_SEAT.floor }, "Driving");
      if (d.scene === "truck" && hit) { const j = Math.exp(-(t - at) * 3) * Math.sin((t - at) * 30); d.roy.add("Spine1", 0.25 * j); d.roy.add("Head", 0.3 * j); d.roy.add("LeftArm", 0, 0, 0.6 * Math.min(1, (t - at) * 4) * Math.exp(-(t - at))); d.roy.root.updateMatrixWorld(true); }
      if (d.scene === "drive") { d.roy.add("Head", -0.25, 0.35 * Math.sin(t * 0.9), 0); d.roy.root.updateMatrixWorld(true); // glances up at the sky
        return { pos: L3([0.9, 1.75, 2.2], [0.7, 1.7, 1.7], k), look: [-0.2, 1.5, -0.1], fov: 46 }; }
      return { pos: L3([5.5, 2.0, 6.5], [4.5, 2.4, 5.5], k), look: [0, 1.4, 0], fov: 44, exposure: 1 + m * 0.35 };
    }
    if (d.scene === "river") {
      d.roy.root.position.set(0, 0, 0); d.roy.root.rotation.y = Math.PI; d.roy.root.updateMatrixWorld(true);
      d.roy.pose(t, hit ? [{ clip: "Being_Electrocuted", t0: at, once: true }] : [{ clip: "Fishing_Idle", t0: 0 }]); d.roy.plant(0);
      // the rod sits in both hands and points out over the water; the line hangs from its tip to a float on the river
      const rod = d.root.getObjectByName("rod")!, line = d.root.getObjectByName("line")!, bob = d.root.getObjectByName("bob")!;
      const hr = d.roy.world("RightHand"), hl = d.roy.world("LeftHand"); const grip = hr.clone().lerp(hl, 0.5);
      rod.position.copy(grip).add(new THREE.Vector3(0, -0.12, 0.1)); rod.rotation.set(-0.85, 0, 0); rod.visible = line.visible = !hit; bob.visible = true;
      rod.updateMatrixWorld(true); const tip = new THREE.Vector3(0, 2.4, 0).applyMatrix4(rod.matrixWorld);
      bob.position.set(tip.x + 0.1, 0.06 + 0.02 * Math.sin(t * 2), tip.z - 0.6); const mid = tip.clone().add(bob.position).multiplyScalar(0.5);
      line.position.copy(mid); line.scale.y = tip.distanceTo(bob.position); line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(bob.position).normalize());
      return { pos: L3([3.0, 1.4, 3.4], [2.4, 1.5, 2.6], k), look: [0, 1.0, -1.5], fov: 44, exposure: 1 + m * 0.35 };
    }
    // yard
    d.roy.root.position.set(0, 0, 0.5); d.roy.root.rotation.y = 0.3; d.roy.root.updateMatrixWorld(true);
    d.roy.pose(t, hit ? [{ clip: "Terrified", t0: at, once: true }] : [{ clip: "Looking_Around", t0: 0 }]); d.roy.plant(0);
    if (d.fire) { d.fire.root.visible = hit && t < at + 1.6; const hd = d.roy.world("Head"); d.fire.root.position.set(hd.x, hd.y + 0.12, hd.z); d.fire.update(t); }
    return { pos: L3([2.4, 1.5, 4.6], [1.8, 1.6, 3.7], k), look: [0, 1.3, 0.4], fov: 42, exposure: 1 + m * 0.35 };
  },
});
