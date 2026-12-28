// #4 William Rankin, the Marine pilot who ejected over a thunderstorm and was trapped in it for about 40 minutes (1959).
// The jet above the storm tops, the cockpit and the ejection, the free fall in thin air, the storm inside (chute opening,
// thrown up and down, rain, hail, lightning), down through the pines, hanging in a tree, walking out to a road.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { box, glow, noInk, toon } from "../w/kit3d";
import { Actor, Layer } from "../w/actor";
import { Chute, Fall, L3, R, bolt, cloud, cloudField, fighter, lerp, skyDome, sm, stormCell, strike } from "./sky";
import { attach, forest, pine } from "./roySets";

export const RANKIN_CHARS = ["Racer", "Aj"];
export const RANKIN_CLIPS = ["Piloting", "Falling", "Falling_Idle", "Hanging_Idle", "Injured_Idle", "Injured_Walk", "Standing_Idle"];
/** Rankin: a flight suit and helmet (the "Racer" figure, recoloured from race red to Marine olive-grey) */
export const makeRankin = () => { const a = new Actor("Racer", { height: 1.8, paint: [{ match: /Ch20/, recolor: { to: "#6f7454" } }] });
  const h = new THREE.Group(); const shell = new THREE.Mesh(new THREE.SphereGeometry(0.192, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), toon("#f0eee8")); h.add(shell);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.196, 20, 8, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.36, Math.PI * 0.3), toon("#c8a040")); h.add(visor);
  attach(a, "Head", h, [0, 0.08, 0.0]); return a; };
const iceCol = new THREE.Color("#d8ecf6");
const iceTint = (a: Actor, k: number) => { for (const m of a.meshes) for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshToonMaterial[]) { if (!mat.userData.c0) mat.userData.c0 = mat.color.clone(); mat.color.copy(mat.userData.c0).lerp(iceCol, k * 0.5); } };

// ---------------------------------------------------------------- high above the storm: deep blue sky, the anvils below
const highSky = () => {
  const root = new THREE.Group();
  root.add(skyDome([[0, "#c9b89a"], [0.12, "#8fa8c8"], [0.45, "#3f62a0"], [1, "#132a5a"]], 3000));
  const tops = cloudField(70, 5000, -900, -700, 160, 21, ["#f2eee6", "#dcd8d2", "#c4c4c8"]); root.add(tops);
  for (const [x, z, s] of [[600, -1800, 9], [-900, -2400, 4], [1500, -900, 13]] as number[][]) { const c = stormCell(1100, 380, s); c.position.set(x, -1900, z); root.add(c); }
  root.add(new THREE.HemisphereLight("#cfdcff", "#8a8a90", 1.3)); const sun = new THREE.DirectionalLight("#ffe6c0", 2.0); sun.position.set(-400, 250, 500); root.add(sun);
  return root;
};
type JetD = { root: THREE.Group; jet: THREE.Group; flame: THREE.Object3D; smoke: THREE.Group };
/** mode: "wide" (the jet small over the storm tops), "pass" (it flies past the camera), "flameout" (the engine flame dies at `at`), "falling" (nose down, rolling) */
export const jetAbove = (dur: number, mode: "wide" | "pass" | "flameout" | "falling", at = 99): ShotDef<JetD> => ({
  build: () => { const root = highSky(); const jet = fighter(); root.add(jet); const flame = jet.getObjectByName("flame")!;
    const smoke = new THREE.Group(); for (let i = 0; i < 14; i++) { const c = cloud(0.8 + i * 0.12, 70 + i, ["#8a8a8e", "#6e6e74", "#9a9aa0"]); smoke.add(c); } root.add(smoke);
    return { root, bg: "#3f62a0", fog: new THREE.Fog("#a8b8d0", 1500, 6000), data: { root, jet, flame, smoke } }; },
  pose: (t, d) => {
    const k = sm(t / dur); const out = t >= at; const v = 60; // the world slides, the jet stays near the origin
    const x = t * v; d.jet.position.set(x, 0, 0); d.jet.rotation.set(0, 0, 0);
    d.flame.visible = !out || t < at + 0.5; d.flame.scale.setScalar(out ? Math.max(0.05, 1 - (t - at) / 0.5) : 0.9 + 0.1 * Math.sin(t * 40));
    d.smoke.visible = out; d.smoke.children.forEach((c, i) => { const u = Math.max(0, t - at - i * 0.12); c.position.set(x - 7 - u * 25 - i * 1.2, Math.sin(i) * 0.4 + u * 0.6, Math.cos(i) * 0.4); c.scale.setScalar(Math.min(1, u * 2)); });
    if (mode === "falling") { const u = Math.max(0, t); d.jet.rotation.set(u * 0.5, 0, -0.25 - 0.35 * sm(u / 2)); d.jet.position.y = -u * u * 6; }
    d.jet.updateMatrixWorld(true); const p = d.jet.position;
    if (mode === "wide") return { pos: [p.x - 60, p.y + 25, p.z + 140], look: [p.x + 20, p.y - 30, p.z], fov: 34, far: 8000 };
    if (mode === "pass") return { pos: L3([p.x + 30, p.y + 2, p.z + 14], [p.x - 2, p.y + 1, p.z + 12], k), look: [p.x, p.y, p.z], fov: 40, far: 8000 };
    if (mode === "flameout") return { pos: [p.x - 18, p.y + 3, p.z + 6], look: [p.x - 5, p.y, p.z], fov: 38, far: 8000 };
    return { pos: [p.x + 10, p.y + 12, p.z + 30], look: [p.x, p.y, p.z], fov: 44, far: 8000, roll: 0.15 * Math.sin(t) };
  },
});

// ---------------------------------------------------------------- the cockpit: Rankin at the controls; the ejection
type CkD = { root: THREE.Group; jet: THREE.Group; a: Actor; seat: THREE.Group; canopy: THREE.Mesh; puffs: THREE.Group; rocket: THREE.Mesh };
const SEAT = { top: -0.02, x: 4.3, z: 0 };
export const cockpit = (dur: number, eject = 99, falling = false): ShotDef<CkD> => ({
  build: () => {
    const root = highSky(); const jet = fighter(); root.add(jet);
    // see-through canopy; the original opaque bubble is swapped for glass
    const old = jet.children.find((c) => (c as THREE.Mesh).geometry?.type === "SphereGeometry") as THREE.Mesh; old.visible = false;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: "#9fc4e0", transparent: true, opacity: 0.28, depthWrite: false })); canopy.scale.set(2.2, 1.25, 0.95); canopy.position.set(4.4, 0.35, 0); root.add(noInk(canopy));
    jet.add(box(1.1, 0.08, 1.0, toon("#1e2228"), 4.3, 0.3, 0)); // cockpit rim shadow
    const panel = box(0.12, 0.35, 0.8, toon("#2a2e34"), 5.15, 0.45, 0); jet.add(panel); for (let i = 0; i < 6; i++) jet.add(box(0.02, 0.07, 0.07, glow(["#7fe07f", "#ffcc55", "#ff6a4a"][i % 3], 1.3), 5.08, 0.4 + (i % 2) * 0.12, -0.25 + Math.floor(i / 2) * 0.25));
    const seat = new THREE.Group(); seat.add(box(0.5, 0.1, 0.5, toon("#3a3c40"), 0, -0.07, 0)); seat.add(box(0.1, 0.9, 0.5, toon("#3a3c40"), -0.27, 0.4, 0)); seat.add(box(0.12, 0.15, 0.3, toon("#e0b030"), -0.27, 0.92, 0)); root.add(seat);
    const rocket = noInk(new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 10), glow("#ffb050", 3))); rocket.rotation.z = Math.PI; root.add(rocket);
    const a = makeRankin(); root.add(a.root);
    const puffs = new THREE.Group(); for (let i = 0; i < 24; i++) { const c = cloud(14 + R(i) * 20, 300 + i, ["#f4f2ee", "#e0e0e4", "#d0d2d8"]); c.position.set(-200 + R(i * 3) * 600, -60 - R(i * 5) * 120, (R(i * 7) - 0.5) * 400); puffs.add(c); } root.add(puffs);
    return { root, bg: "#3f62a0", fog: new THREE.Fog("#a8b8d0", 400, 3000), data: { root, jet, a, seat, canopy, puffs, rocket } };
  },
  pose: (t, d) => {
    const k = sm(t / dur); d.puffs.position.x = -((t * 140) % 400); if (falling) d.puffs.position.y = t * 30;
    d.jet.rotation.set(falling ? 0.1 * Math.sin(t * 3) : 0, 0, falling ? -0.12 : 0); d.jet.updateMatrixWorld(true);
    d.a.sitOn(t, [{ clip: "Piloting", t0: 0 }], { top: SEAT.top, x: SEAT.x, z: SEAT.z, rotY: Math.PI / 2, floorY: -0.55 }, "Piloting");
    const u = t - eject;
    if (u > -0.6) { const r = sm((u + 0.6) / 0.35); d.a.add("LeftArm", -1.6 * r, 0, 0.3 * r); d.a.add("RightArm", -1.6 * r, 0, -0.3 * r); d.a.add("LeftForeArm", 0, 0, 0.9 * r); d.a.add("RightForeArm", 0, 0, -0.9 * r); } // reaching up for the ejection handle
    const up = u > 0 ? 30 * u * u + 6 * u : 0; const back = u > 0 ? 18 * u * u : 0;
    d.a.root.position.y += up; d.a.root.position.x -= back; d.a.root.updateMatrixWorld(true);
    d.seat.position.set(SEAT.x - back, SEAT.top + up, 0); d.rocket.visible = u > 0 && u < 0.6; d.rocket.position.set(SEAT.x - back, SEAT.top + up - 0.9, 0);
    d.canopy.position.set(4.4 - (u > -0.15 ? 30 * Math.max(0, u + 0.15) ** 2 : 0), 0.35 + (u > -0.15 ? 14 * Math.max(0, u + 0.15) : 0), 0); d.canopy.rotation.z = u > -0.15 ? (u + 0.15) * 4 : 0;
    const hd = d.a.world("Head");
    if (eject < 99 && u > 0) return { pos: [5.5, 1.2, 4.2], look: [hd.x, hd.y, hd.z], fov: 52, far: 6000 };
    return { pos: L3([6.3, 1.9, 1.9], [5.8, 1.75, 1.45], k), look: [hd.x, hd.y - 0.1, hd.z], fov: 38, far: 6000 };
  },
});

// ---------------------------------------------------------------- free fall in thin, freezing air, down toward the storm tops
type FFD = { root: THREE.Group; a: Actor; tops: THREE.Group; puffs: THREE.Group; breath: THREE.Points };
export const freefall = (dur: number, mode: "tumble" | "above" | "enter"): ShotDef<FFD> => ({
  build: () => {
    const root = new THREE.Group(); root.add(skyDome([[0, "#9aaac2"], [0.4, "#3a5a96"], [1, "#0e2050"]], 3000));
    const tops = new THREE.Group(); for (let i = 0; i < 60; i++) { const c = cloud(40 + R(i) * 60, 500 + i, ["#d8d6d4", "#b8bac0", "#9a9ea8"]); c.position.set((R(i * 2) - 0.5) * 1400, -R(i * 3) * 40, (R(i * 5) - 0.5) * 1400); tops.add(c); } root.add(tops);
    { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!; g.fillStyle = "#b4b8c2"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) { const x = R(i) * 512, y = R(i + 9) * 512, r = 14 + R(i + 4) * 46; const gr = g.createRadialGradient(x, y, 0, x, y, r); const c0 = ["#e8e8ec", "#d0d2d8", "#9ea2ae"][i % 3]; gr.addColorStop(0, c0); gr.addColorStop(1, "rgba(180,184,194,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(14, 14); tx.colorSpace = THREE.SRGBColorSpace;
      const deck = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshBasicMaterial({ color: "#d4d6dc", map: tx })); deck.name = "deck"; deck.rotation.x = -Math.PI / 2; deck.position.y = -25; root.add(noInk(deck)); } // the solid top of the storm below
    const puffs = new THREE.Group(); for (let i = 0; i < 30; i++) { const c = cloud(4 + R(i) * 6, 600 + i, ["#cfd2d8", "#b8bcc4"]); c.position.set((R(i * 7) - 0.5) * 60, (R(i * 3) - 0.5) * 120, (R(i * 11) - 0.5) * 60); if (Math.hypot(c.position.x, c.position.z) < 10) c.position.x += 14; puffs.add(c); } root.add(puffs);
    root.add(new THREE.HemisphereLight("#d0dcf4", "#6a6e78", 1.35)); const sun = new THREE.DirectionalLight("#ffe8c8", 1.6); sun.position.set(-200, 300, 400); root.add(sun);
    const a = makeRankin(); root.add(a.root);
    const n = 40, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(R(i) - 0.5) * 0.15, (R(i + 3) - 0.5) * 0.1, R(i + 7) * 0.4], i * 3);
    const breath = noInk(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: "#ffffff", size: 3, sizeAttenuation: false, transparent: true, opacity: 0.7 }))); root.add(breath);
    return { root, bg: "#1a3066", fog: new THREE.Fog("#8a9ab8", 300, 2600), data: { root, a, tops, puffs, breath } };
  },
  pose: (t, d) => {
    const k = sm(t / dur); const alt = mode === "enter" ? lerp(70, -20, t / dur) : mode === "above" ? 130 - t * 18 : 1200 - t * 50;
    d.a.root.position.set(0, alt, 0); d.a.root.rotation.set(0.6 * Math.sin(t * 1.3), t * 0.9, 0.4 * Math.cos(t * 1.1)); d.a.root.updateMatrixWorld(true);
    d.a.pose(t, [{ clip: "Falling", t0: 0 }]); iceTint(d.a, mode === "tumble" ? sm(t / dur) * 0.8 : 0.8);
    d.puffs.position.set(0, alt + ((t * 45) % 120) - 60, 0); d.puffs.visible = mode !== "above"; d.root.getObjectByName("deck")!.visible = mode !== "tumble"; d.tops.visible = mode === "enter";
    const hd = d.a.world("Head"); d.breath.position.copy(hd); d.breath.visible = mode === "tumble";
    if (mode === "tumble") return { pos: L3([hd.x + 2.6, hd.y + 0.8, hd.z + 3.2], [hd.x + 1.8, hd.y + 0.5, hd.z + 2.3], k), look: [hd.x, hd.y - 0.3, hd.z], fov: 44, far: 6000 };
    if (mode === "above") return { pos: [hd.x + 2.2, hd.y + 5, hd.z + 3.2], look: [hd.x - 1, hd.y - 14, hd.z - 3], fov: 52, far: 6000 };
    return { pos: [hd.x + 14, hd.y - 4, hd.z + 22], look: [hd.x, hd.y - 2, hd.z], fov: 40, far: 6000 };
  },
});

// ---------------------------------------------------------------- inside the storm, under the open parachute
type SD = { root: THREE.Group; a: Actor; chute: Chute; puffs: THREE.Group; rain: Fall; hail: Fall; flash: THREE.PointLight; bolts: { b: THREE.Object3D; at: number }[] };
export const inStorm = (dur: number, o: { open?: [number, number]; yoyo?: boolean; rain?: boolean; hail?: boolean; bolts?: number[]; far?: boolean }): ShotDef<SD> => ({
  build: () => {
    const root = new THREE.Group(); const a = makeRankin(); root.add(a.root); const chute = new Chute("#ece4d0", "#c07030", 3.4); root.add(chute.root);
    const puffs = new THREE.Group(); for (let i = 0; i < 50; i++) { const c = cloud(7 + R(i) * 12, 700 + i, ["#5e6876", "#6a7482", "#525c6a"]); c.position.set((R(i * 2) - 0.5) * 140, (R(i * 3) - 0.5) * 140, -14 - R(i * 5) * 90); puffs.add(c); } root.add(puffs);
    const rain = new Fall(o.rain ? 900 : 0, [24, 30, 24], [0, 0, 0], [3, -22, 1], { px: 1.6, color: "#c8d4e0" }); root.add(rain.obj);
    const hail = new Fall(o.hail ? 240 : 0, [20, 24, 20], [0, 0, 0], [8, -20, 3], { balls: 0.04, color: "#eef4f8" }); root.add(hail.obj);
    root.add(new THREE.HemisphereLight("#b8c4da", "#465060", 1.75)); const key = new THREE.DirectionalLight("#dfe6f2", 1.1); key.position.set(10, 8, 20); root.add(key);
    const flash = new THREE.PointLight("#eef3ff", 0, 300, 1); flash.position.set(16, 18, -20); root.add(flash);
    const bolts = (o.bolts ?? []).map((at, i) => ({ b: bolt(new THREE.Vector3(10 + i * 12, 60, -35), new THREE.Vector3(4 + i * 10, -50, -30), 80 + i, 0.25, 0.12), at })); bolts.forEach((b) => root.add(b.b));
    return { root, bg: "#46505e", fog: new THREE.Fog("#525c6a", 12, o.far ? 150 : 90), data: { root, a, chute, puffs, rain, hail, flash, bolts } };
  },
  pose: (t, d) => {
    const k = sm(t / dur); const open = o.open ? sm((t - o.open[0]) / (o.open[1] - o.open[0])) : 1;
    // thrown up, dropped, thrown up again: big, smooth swings of height (the camera only half follows, so the motion shows)
    const yy = o.yoyo ? 9 * Math.sin(t * 1.4) + 4 * Math.sin(t * 2.9 + 1) : -t * (o.open ? lerp(18, 4, open) : 4);
    d.a.root.position.set(0.6 * Math.sin(t * 0.8), yy, 0); d.a.root.rotation.set(0.12 * Math.sin(t * 1.7), 0.3 * Math.sin(t * 0.5), 0.15 * Math.sin(t * 1.3)); d.a.root.updateMatrixWorld(true);
    d.a.pose(t, open > 0.3 ? [{ clip: "Hanging_Idle", t0: 0 }] : [{ clip: "Falling", t0: 0 }]); iceTint(d.a, 0.5);
    const l = d.a.world("LeftHand"), r = d.a.world("RightHand"); const top = l.clone().lerp(r, 0.5).add(new THREE.Vector3(0.2 * Math.sin(t), lerp(1.5, 5.4, open), 0));
    d.chute.set(top, open, l, r, 0.12 * Math.sin(t * 1.1)); d.chute.root.visible = open > 0.02;
    const hp = d.a.world("Hips"); d.rain.obj.position.copy(hp); d.rain.update(t); d.hail.obj.position.copy(hp); d.hail.update(t);
    d.puffs.position.y = o.yoyo ? -yy * 0.4 : -t * 6;
    let m = 0; for (const b of d.bolts) { const v = strike(t, b.at); b.b.visible = v > 0.15; m = Math.max(m, v); } d.flash.intensity = 3000 * m;
    const cy = o.yoyo ? yy * 0.45 : hp.y;
    if (o.far) return { pos: [hp.x + 6, cy + 2.5, 13], look: [hp.x, cy + 2.2, 0], fov: 50, exposure: 1 + m * 0.5 };
    return { pos: L3([hp.x + 3.2, cy + 0.6, 4.6], [hp.x + 2.4, cy + 0.9, 3.6], k), look: [hp.x, (cy + hp.y) / 2 + 0.6, 0], fov: 48, exposure: 1 + m * 0.5 };
  },
});

// ---------------------------------------------------------------- down through the pines: caught in a tree, then walking out
type TD = { root: THREE.Group; a: Actor; chute: Chute; snag: THREE.Group; rain: Fall };
const SNAG = new THREE.Vector3(2.0, 10.8, 1.2); // the upper branches the chute catches on (the pine stands at the origin)
const HANG = new THREE.Vector3(4.6, 0, 2.4); // where he dangles: outside the lowest branches (radius about 3.9 m)
export const treeLand = (dur: number, mode: "through" | "hang" | "stand" | "walk"): ShotDef<TD> => ({
  build: () => {
    const f = forest({ clearing: 9, n: 170, clear: [[8, 9, 5], [7, 7, 4], [6, 13, 4], [9, 15, 4]], sky: [[0, "#c8c2b4"], [0.3, "#8e96a2"], [1, "#5a6270"]] }); const root = f.root;
    const snag = pine(13, 3); root.add(snag); // his tree, at the origin
    const a = makeRankin(); root.add(a.root); const chute = new Chute("#ece4d0", "#c07030", 3.4); root.add(chute.root);
    const road = box(120, 0.03, 5, toon("#4a4a48"), 0, 0.02, 16); road.rotation.y = 0.25; root.add(road); for (let i = -10; i <= 10; i++) { const p = box(0.12, 1.1, 0.12, toon("#6a5440"), i * 5, 0.55, 13); root.add(p); }
    const rain = new Fall(mode === "walk" ? 0 : 400, [30, 30, 30], [0, 0, 0], [1, -14, 0], { px: 1.2, color: "#c8d0d8" }); root.add(rain.obj);
    return { root, bg: "#4a5260", fog: new THREE.Fog("#7a828c", 30, 170), data: { root, a, chute, snag, rain } };
  },
  pose: (t, d) => {
    const k = sm(t / dur);
    if (mode === "walk") { d.chute.root.visible = true; d.chute.set(SNAG.clone().add(new THREE.Vector3(0, 0.6, 0)), 0.55, SNAG.clone().add(new THREE.Vector3(-0.8, -5, 0.2)), SNAG.clone().add(new THREE.Vector3(0.8, -5, 0.2)), 0.5);
      d.a.travel(t, { clip: "Injured_Walk", path: [new THREE.Vector3(4.6, 0, 2.6), new THREE.Vector3(5.2, 0, 7), new THREE.Vector3(5.6, 0, 12.6), new THREE.Vector3(6.4, 0, 15.5)], t0: -1.5, stop: "Injured_Idle" });
      const hp = d.a.world("Hips"); return { pos: [hp.x + 5.5, 1.7, hp.z + 6.5], look: [hp.x, 1.2, hp.z], fov: 44, exposure: 1.2 }; }
    // hanging: feet a hand's width above the ground, under the chute caught on the treetop
    const hang = mode === "through" ? lerp(26, 1.25, sm(t / (dur * 0.85))) : 1.25;
    const L: Layer[] = mode === "stand" ? [{ clip: "Injured_Idle", t0: 0 }] : [{ clip: "Hanging_Idle", t0: 0 }];
    d.a.root.position.set(HANG.x, 0, HANG.z); d.a.root.rotation.set(0, 0.6 + 0.05 * Math.sin(t), 0); d.a.root.updateMatrixWorld(true); d.a.pose(t, L);
    if (mode === "stand") d.a.plant(0); else { const fy = d.a.footY(); d.a.root.position.y += hang - fy; d.a.root.updateMatrixWorld(true); }
    // never inside the pine: each foliage cone of pine(13) at the origin, checked against every bone
    for (const n of ["Hips", "Head", "LeftHand", "RightHand", "LeftFoot", "RightFoot", "Spine2"]) { const q = d.a.world(n); const rr = Math.hypot(q.x, q.z);
      for (let i = 0; i < 4; i++) { const h = 13, cy = h * (0.32 + i * 0.16), ch = h * 0.38, br = h * (0.3 - i * 0.055); const k2 = (cy + ch / 2 - q.y) / ch; if (k2 > 0 && k2 < 1 && rr < br * k2) console.warn(`GLITCH tree: ${n} inside the pine branches`); } }
    const l = d.a.world("LeftHand"), r = d.a.world("RightHand");
    const top = mode === "through" && hang > 12 ? l.clone().lerp(r, 0.5).add(new THREE.Vector3(0, 5.2, 0)) : SNAG.clone().add(new THREE.Vector3(0, 0.6, 0));
    if (mode === "stand") d.chute.set(top, 0.55, SNAG.clone().add(new THREE.Vector3(-0.8, -5, 0.2)), SNAG.clone().add(new THREE.Vector3(0.8, -5, 0.2)), 0.5);
    else d.chute.set(top, hang > 12 ? 1 : 0.6, l, r, hang > 12 ? 0 : 0.5);
    d.rain.obj.position.set(0, 10, 0); d.rain.update(t);
    if (mode === "through") return { pos: [10, 3.2, 12], look: [3.5, lerp(13, 4, k), 2], fov: 50, exposure: 1.2 };
    return { pos: L3([8.6, 1.9, 8.2], [7.8, 2.0, 7.0], k), look: [3.8, mode === "stand" ? 2.4 : 3.2, 2.0], fov: mode === "stand" ? 54 : 48, exposure: 1.2 };
  },
});
