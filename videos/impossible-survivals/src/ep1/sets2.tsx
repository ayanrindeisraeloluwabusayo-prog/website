// Harrison Okene chapter, the rest of the shots (graphic-novel 3D look). Times in each pose are seconds since the shot began.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, HARRISON, Look, Pose, personTexture } from "../w/gn";
import { NOINK } from "../w/ink";
import {
  Sea, Specks, bottle, box, bubbles, chair, cyl, door, glow, gradTex, lampFixture, noInk, porthole, radialTex, room, sandTex, shafts, shelf, steelTex, stove, table, toon, tug, updateBubbles,
} from "../w/kit3d";
import { L3, lerp, sm } from "./sets1";
import WA from "./westafrica.json";

const H = HARRISON;
export const COOK: Look = { ...H, hairStyle: "cap", cap: "#f1ece0" };
const DIVER: Look = { skin: "#c98d5e", hair: "#111", shirt: "#2e4650", shorts: "#2e4650", rim: "#9fe8dc", light: 1, hairStyle: "helmet" };
const CREW: Look[] = [
  { skin: "#5c3a28", hair: "#111", shirt: "#e0702a", shorts: "#2a3346", rim: "#c9d6d6", light: -1 },
  { skin: "#8a5a3c", hair: "#111", shirt: "#2f5e8a", shorts: "#22262e", rim: "#c9d6d6", light: -1, hairStyle: "cap", cap: "#e8c45a" },
  { skin: "#6e4430", hair: "#111", shirt: "#e0702a", shorts: "#22262e", rim: "#c9d6d6", light: -1 },
  { skin: "#4e3022", hair: "#111", shirt: "#cfd3cf", shorts: "#2a3346", rim: "#c9d6d6", light: -1, hairStyle: "cap", cap: "#f1ece0" },
];
const STAND: Pose = { expr: "neutral", armL: [5, 6], armR: [5, 6] };

const water = (w: number, d: number, color = "#1f6f7c", opacity = 0.86) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 40, 40), toon(color, { transparent: true, opacity })); m.rotation.x = -Math.PI / 2; return m; };
const ripple = (m: THREE.Mesh, t: number, a = 0.03) => {
  const g = m.geometry as THREE.PlaneGeometry; const p = g.attributes.position.array as Float32Array;
  for (let i = 0; i < p.length; i += 3) p[i + 2] = a * (Math.sin(p[i] * 3 + t * 2.2) + Math.sin(p[i + 1] * 4 - t * 1.7));
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
};
const sky = (top: string, bottom: string) => { const m = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ map: gradTex([[0, bottom], [0.5, bottom], [1, top]]), side: THREE.BackSide, fog: false })); return noInk(m); };

// ---------------------------------------------------------------- MAY 2013: the tug on a calm grey-blue morning sea
export const tugMorning = (close = false): ShotDef<{ sea: Sea; boat: THREE.Object3D }> => ({
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#bcd4dc", "#24343a", 1.3));
    const sun = new THREE.DirectionalLight("#ffd9a8", 2.2); sun.position.set(40, 25, 30); root.add(sun);
    const sea = new Sea(600, 180, "#2f6f80", 0.5); root.add(sea.mesh);
    const boat = tug({ name: true }); root.add(boat);
    root.add(sky("#7fa6bf", "#d9c7a8"));
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(9, 32), glow("#fff0c8", 2)); sunDisc.position.set(160, 30, 180); sunDisc.lookAt(0, 0, 0); root.add(noInk(sunDisc));
    return { root, bg: "#b9c7c8", fog: new THREE.Fog("#c9c3b0", 60, 380), data: { sea, boat } };
  },
  pose: (t, d) => {
    d.sea.update(t); d.boat.position.set(-6 + t * 1.4, d.sea.height(0, 0, t) * 0.7 + 0.4, 0); d.boat.rotation.z = 0.03 * Math.sin(t * 0.8);
    if (close) return { pos: L3([4, 1.4, 13], [8, 1.6, 12], sm(t / 2)), look: [d.boat.position.x + 6, 1.2, 0], fov: 38, roll: -2, cInf: 4, focus: 12 };
    return { pos: L3([-6, 3.2, 30], [2, 3.6, 25], sm(t / 4.5)), look: [d.boat.position.x + 1, 3, 0], fov: 36, roll: 2 };
  },
});

// ---------------------------------------------------------------- the galley: Harrison the cook
const HC1: Pose = { expr: "relief", armL: [40, 70], armR: [10, 30], lookX: -0.6, tilt: 4 };
export const galley: ShotDef<{ card: Card; steam: Specks; lamp: THREE.Object3D }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(room(4.4, 2.4, 3.2, "#4f6a6c"));
    const st = stove(); st.position.set(-1.1, 0, -1.2); root.add(st);
    const sh = shelf(1.8); sh.position.set(0.9, 1.55, -1.42); root.add(sh);
    const sh2 = shelf(1.8); sh2.position.set(0.9, 1.15, -1.42); root.add(sh2);
    const tb = table(); tb.position.set(1.2, 0, 0.2); root.add(tb); const ch = chair(); ch.position.set(1.9, 0, 0.6); ch.rotation.y = -0.6; root.add(ch);
    const ph = porthole(0.24, "#cfe6e8", 1.4); ph.position.set(-0.2, 1.55, -1.59); root.add(noInk(ph));
    const lamp = lampFixture(true, "#fff1d6"); lamp.position.set(0, 2.32, 0); root.add(lamp);
    const l = new THREE.PointLight("#ffe7c4", 7, 9, 1.4); l.position.set(-0.3, 2.0, 0.6); root.add(l);
    const day = new THREE.PointLight("#cfe8ff", 4, 6, 1.5); day.position.set(-0.2, 1.55, -1.2); root.add(day);
    root.add(new THREE.HemisphereLight("#9db8bd", "#2a2622", 0.7));
    const card = new Card(COOK, 1.74); card.mesh.position.set(-0.55, 0.02, -0.35); root.add(card.mesh);
    const steam = new Specks(120, [0.4, 1.0, 0.4], [-1.45, 1.7, -1.2], "#f4f1ea", 5, 0.45); root.add(steam.pts);
    return { root, bg: "#0b1213", data: { card, steam, lamp } };
  },
  pose: (t, d) => {
    d.card.set({ ...HC1, armL: [40 + 12 * Math.sin(t * 5), 70] }); d.steam.update(t, 0.6, 0.05, 1.0); d.lamp.rotation.z = 0.06 * Math.sin(t * 1.2);
    return { pos: L3([1.1, 1.5, 2.0], [0.7, 1.45, 1.55], sm(t / 4)), look: [-0.7, 1.3, -0.5], fov: 46, cInf: 9, focus: 2.3 };
  },
};

// ---------------------------------------------------------------- map of the Nigerian coast (camera dives down to the pin)
const mapTexture = () => {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 2048; const g = c.getContext("2d")!;
  const L0 = -6, L1 = 22, B0 = -4, B1 = 17; const X = (lon: number) => ((lon - L0) / (L1 - L0)) * 2048, Y = (lat: number) => (1 - (lat - B0) / (B1 - B0)) * 2048;
  g.fillStyle = "#1c4650"; g.fillRect(0, 0, 2048, 2048);
  g.strokeStyle = "rgba(160,220,215,0.16)"; g.lineWidth = 2; for (let i = 0; i < 90; i++) { g.beginPath(); g.moveTo(0, i * 24); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, i * 24 + 5 * Math.sin(x * 0.01 + i)); g.stroke(); } // engraved sea lines
  for (const ctry of WA as { name: string; rings: number[][][] }[]) for (const r of ctry.rings) {
    g.beginPath(); r.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath();
    g.fillStyle = ctry.name === "Nigeria" ? "#d9c08a" : "#a99c7c"; g.fill(); g.strokeStyle = "#0b0d0d"; g.lineWidth = ctry.name === "Nigeria" ? 6 : 3; g.stroke();
  }
  g.fillStyle = "#0b0d0d"; g.font = "120px Anton"; g.textAlign = "center"; g.fillText("NIGERIA", X(8.2), Y(9.6));
  g.font = "60px Anton"; g.fillStyle = "rgba(220,240,236,0.8)"; g.fillText("GULF OF GUINEA", X(4.5), Y(1.5)); g.fillText("ATLANTIC OCEAN", X(-1.5), Y(-2.5));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, X, Y };
};
export const mapDive: ShotDef<{ pin: THREE.Object3D; ring: THREE.Mesh }> = {
  build: () => {
    const root = new THREE.Group(); const { t, X, Y } = mapTexture();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: t })); plane.rotation.x = -Math.PI / 2; root.add(noInk(plane));
    const px = (X(4.9) / 2048 - 0.5) * 40, pz = (Y(5.3) / 2048 - 0.5) * 40;
    const pin = new THREE.Group(); pin.position.set(px, 0, pz);
    pin.add(cyl(0.05, 1.2, toon("#1a1a1a"), 0, 0.6, 0, 8));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), glow("#e8572a", 1.6)); head.position.y = 1.3; pin.add(head);
    root.add(pin);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb35c").multiplyScalar(2), transparent: true })); ring.rotation.x = -Math.PI / 2; ring.position.set(px, 0.02, pz); root.add(noInk(ring));
    root.add(new THREE.HemisphereLight("#ffffff", "#444444", 1.6));
    return { root, bg: "#10272c", data: { pin, ring } };
  },
  pose: (t, d) => {
    const k = sm(t / 2.6); const p = d.pin.position;
    d.pin.scale.setScalar(sm((t - 1.6) / 0.4)); d.pin.position.y = 2.0 * (1 - sm((t - 1.6) / 0.4));
    const r = ((t - 1.9) % 1.2) / 1.2; d.ring.scale.setScalar(t > 1.9 ? 1 + 3 * r : 0.001); (d.ring.material as THREE.MeshBasicMaterial).opacity = t > 1.9 ? 1 - r : 0;
    return { pos: L3([p.x + 2, 30, p.z + 14], [p.x + 0.6, 5.5, p.z + 4.2], k), look: [p.x, 0, p.z], fov: 40, roll: lerp(-8, -2, k) };
  },
};

// ---------------------------------------------------------------- the storm: the tug rolls over
export const capsize: ShotDef<{ sea: Sea; boat: THREE.Object3D; rain: Specks; spray: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#8fa8b4", "#0b1012", 1.3));
    const key = new THREE.DirectionalLight("#d4e2ea", 2.0); key.position.set(-20, 30, 25); root.add(key);
    const sea = new Sea(500, 200, "#24505c", 1.5); root.add(sea.mesh);
    const boat = tug(); root.add(boat);
    root.add(sky("#26343e", "#5b6b70"));
    const rain = new Specks(3000, [70, 40, 70], [0, 15, 0], "#a8b8c2", 1.8, 0.55); root.add(rain.pts);
    const spray = new Specks(500, [26, 6, 12], [0, 2, 0], "#e6f2f2", 4, 0.8); root.add(spray.pts);
    return { root, bg: "#2a3a42", fog: new THREE.Fog("#3c4c54", 25, 180), data: { sea, boat, rain, spray } };
  },
  pose: (t, d) => {
    d.sea.update(t * 1.3 + 10); d.rain.update(t, -1.6, 0.1, 40); d.spray.update(t, 0.5, 0.6, 6);
    const roll = sm((t - 0.5) / 2.2); const sink = sm((t - 2.4) / 1.4);
    d.boat.rotation.x = Math.PI * roll * 0.98 + 0.12 * Math.sin(t * 2.2) * (1 - roll); d.boat.rotation.z = 0.1 * Math.sin(t * 1.5);
    d.boat.position.y = d.sea.height(0, 0, t * 1.3 + 10) * 0.6 + 0.4 - 1.6 * roll - 4 * sink;
    return { pos: L3([-26, 7.5, 28], [-21, 6.0, 23], sm(t / 3.8)), look: [0, 1.0, 0], fov: 38, roll: -6 + 3 * Math.sin(t * 1.2), exposure: 1.15 };
  },
};

// ---------------------------------------------------------------- sinking: upside down, the camera follows it to the seabed
export const sinkDown: ShotDef<{ boat: THREE.Object3D; sp: Specks; bb: THREE.Object3D; puff: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#6fcabe", "#020607", 1.1));
    const top = new THREE.DirectionalLight("#9fe8dc", 1.0); top.position.set(0, 40, 5); root.add(top);
    root.add(shafts(12, 40, 2, 40, "#a6f0e2", 0.22));
    const boat = tug(); boat.rotation.x = Math.PI; root.add(boat);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 60, 60), toon("#4a4630", { map: sandTex([30, 30]) })); floor.rotation.x = -Math.PI / 2; floor.position.y = -30;
    const fp = floor.geometry.attributes.position.array as Float32Array; for (let i = 0; i < fp.length; i += 3) fp[i + 2] = 0.6 * Math.sin(fp[i] * 0.2) * Math.cos(fp[i + 1] * 0.15); floor.geometry.computeVertexNormals(); root.add(floor);
    for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + (i % 3) * 0.6, 0), toon("#3c3a2c")); r.position.set(-30 + i * 8, -29.6, -12 + (i % 4) * 6); root.add(r); }
    const sp = new Specks(1400, [60, 40, 60], [0, -12, 0], "#bff3ea", 2.4, 0.55); root.add(sp.pts);
    const bb = bubbles(70, [10, 14, 6], [0, -10, 0]); root.add(noInk(bb));
    const puff = new Specks(500, [20, 3, 12], [0, -28.5, 0], "#9a8a60", 6, 0.0); root.add(puff.pts);
    return { root, bg: "#021114", fog: new THREE.FogExp2("#05262b", 0.04), data: { boat, sp, bb, puff } };
  },
  pose: (t, d) => {
    const k = sm(t / 3.2); const y = lerp(-2, -26.6, k);
    d.boat.position.y = y; d.boat.rotation.z = 0.08 * Math.sin(t * 0.9) * (1 - k); d.sp.update(t, 0.03, 0.3, 40); updateBubbles(d.bb, t, 2.0); d.bb.position.y = y + 2;
    const pk = Math.max(0, t - 3.1); (d.puff.pts.material as THREE.PointsMaterial).opacity = t > 3.1 ? Math.max(0, 0.8 - pk * 0.35) : 0; d.puff.update(pk, 0.05, 1.5 * pk, 3);
    return { pos: [-20, y + 1 + 2 * (1 - k), 22 - 4 * k], look: [0, y, 0], fov: 42, roll: 5 - 4 * k, exposure: lerp(1.1, 0.75, k) };
  },
};

// ---------------------------------------------------------------- inside, upside down: total darkness, water rising
const HD: Pose = { expr: "scream", armL: [60, 40], armR: [70, 30], lookX: 0.6, lookY: -0.4, bust: true };
export const darkRise: ShotDef<{ card: Card; w: THREE.Mesh; drips: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    const rm = room(3.6, 2.4, 3.0, "#34474a"); rm.rotation.z = Math.PI; rm.position.y = 2.4; root.add(rm); // the room is upside down
    const tb = table(); tb.rotation.z = Math.PI; tb.position.set(-0.8, 2.4, -0.8); root.add(tb);
    const lp = lampFixture(false); lp.rotation.z = Math.PI; lp.position.set(0.4, 0.05, 0); root.add(lp);
    root.add(new THREE.HemisphereLight("#2f6670", "#000000", 0.5));
    const cold = new THREE.PointLight("#7fd6cc", 3.4, 6, 1.5); cold.position.set(0.6, 0.6, 1.4); root.add(cold);
    const card = new Card(H, 1.74); card.mesh.position.set(0, 0.25, 0.2); root.add(card.mesh);
    const w = water(3.6, 3.0, "#123f48", 0.9); root.add(w);
    const drips = new Specks(80, [3, 1.2, 2.4], [0, 1.8, 0], "#bfe8e4", 2, 0.6); root.add(drips.pts);
    return { root, bg: "#000000", data: { card, w, drips } };
  },
  pose: (t, d) => {
    d.card.set({ ...HD, lookX: Math.sin(t * 1.3) }, "#9fb8b8"); d.card.mesh.position.y = 0.25 + 0.03 * Math.sin(t * 2);
    d.w.position.y = lerp(0.6, 1.25, sm(t / 4.6)); ripple(d.w, t, 0.025); d.drips.update(t, -0.8, 0.01, 1.2);
    return { pos: L3([0.3, 1.5, 2.6], [0.15, 1.45, 2.0], sm(t / 4.8)), look: [0, 1.3, 0], fov: 50, cInf: 8, focus: 2.2, exposure: 0.9, hatch: 0.7 };
  },
};

// ---------------------------------------------------------------- feeling along the walls, room by room
const HW: Pose = { expr: "grim", armL: [100, -30], armR: [30, 40], lookX: -1, bust: true };
export const corridor: ShotDef<{ card: Card; w: THREE.Mesh; group: THREE.Group }> = {
  build: () => {
    const root = new THREE.Group(); const grp = new THREE.Group(); root.add(grp);
    const wall = toon("#3a4e52", { map: steelTex("#3a4e52", [12, 2]) });
    grp.add(box(30, 2.4, 0.1, wall, 6, 1.2, -1.0)); grp.add(box(30, 0.1, 2.4, toon("#2a3638"), 6, 2.4, 0)); grp.add(box(30, 0.1, 2.4, toon("#202a2c"), 6, 0, 0));
    for (let i = 0; i < 6; i++) { const dr = door(); dr.position.set(-4 + i * 5, 2.4, -0.94); dr.rotation.z = Math.PI; grp.add(dr); } // doors upside down
    for (let i = 0; i < 14; i++) grp.add(box(0.12, 2.4, 0.16, toon("#2c3a3d"), -8 + i * 2.2, 1.2, -0.9));
    const p = cyl(0.07, 30, toon("#7a8a8b"), 6, 0.35, -0.85, 10); p.rotation.z = Math.PI / 2; grp.add(p);
    root.add(new THREE.HemisphereLight("#3f7c84", "#000000", 0.55));
    const l = new THREE.PointLight("#8fe0d6", 4.5, 6, 1.4); l.position.set(0.3, 1.7, 1.2); root.add(l);
    const card = new Card({ ...H, light: 1 }, 1.74); card.mesh.position.set(0, 0.35, -0.55); root.add(card.mesh);
    const w = water(40, 3, "#123f48", 0.92); w.position.set(6, 1.05, 0); root.add(w);
    return { root, bg: "#000000", data: { card, w, group: grp } };
  },
  pose: (t, d) => {
    d.group.position.x = -t * 0.55; d.card.set({ ...HW, armL: [100 + 8 * Math.sin(t * 3), -30] }, "#a8bcbc"); d.card.mesh.position.y = 0.35 + 0.04 * Math.sin(t * 3); ripple(d.w, t, 0.02);
    return { pos: [0.9, 1.35, 1.9], look: [0, 1.2, -0.6], fov: 52, cInf: 10, focus: 2.4, exposure: 0.95, hatch: 0.7 };
  },
};

// ---------------------------------------------------------------- the cut-open boat on the seabed: where the air was (a drawn diagram in the water)
const HULL = "M200 660 L262 380 Q600 250 1024 250 Q1600 250 1822 420 L1880 660 Z";
const ROUTE: [number, number][] = [[1330, 800], [1300, 700], [1230, 610], [1080, 560], [930, 470], [800, 380], [730, 318]];
function drawCutaway(g: CanvasRenderingContext2D, k: number, pulse: number) {
  g.clearRect(0, 0, 2048, 1024); g.lineJoin = "round"; g.lineCap = "round";
  // seabed
  g.fillStyle = "#5a5238"; g.fillRect(0, 880, 2048, 144); g.strokeStyle = "#0a0d0d"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 880); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, 880 + 6 * Math.sin(x * 0.02)); g.stroke();
  g.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 260; i++) g.fillRect((i * 337) % 2048, 900 + ((i * 53) % 110), 5, 3);
  // superstructure hanging under the deck, pressed into the sand
  g.fillStyle = "#d9d4c8"; g.fillRect(1090, 660, 430, 150); g.fillRect(1160, 810, 300, 82); g.strokeStyle = "#0a0d0d"; g.lineWidth = 8; g.strokeRect(1090, 660, 430, 150); g.strokeRect(1160, 810, 300, 82);
  g.fillStyle = "rgba(42,143,160,0.85)"; g.fillRect(1100, 670, 410, 130); g.fillRect(1170, 818, 280, 66);
  g.lineWidth = 6; g.beginPath(); g.moveTo(1300, 660); g.lineTo(1300, 810); g.moveTo(1090, 735); g.lineTo(1300, 735); g.stroke();
  // hull plating, then the cut-open inside
  const hull = new Path2D(HULL); g.fillStyle = "#9e2f24"; g.fill(hull);
  g.save(); g.translate(1040, 470); g.scale(0.95, 0.9); g.translate(-1040, -470); const inner = new Path2D(HULL); g.fillStyle = "#2a8fa0"; g.fill(inner); g.clip(inner);
  // water hatching
  g.strokeStyle = "rgba(10,40,48,0.35)"; g.lineWidth = 4; for (let x = -600; x < 2048; x += 22) { g.beginPath(); g.moveTo(x, 1000); g.lineTo(x + 700, 0); g.stroke(); }
  // the air pocket at the top of one room (air rises: the top is the old floor)
  const glowA = 0.75 + 0.25 * pulse; g.fillStyle = `rgba(255,214,120,${glowA})`; g.fillRect(568, 250, 330, 82);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5; g.beginPath(); for (let x = 572; x < 896; x += 8) g.lineTo(x, 332 + 4 * Math.sin(x * 0.08 + pulse * 6)); g.stroke();
  // decks and bulkheads
  g.strokeStyle = "#0a0d0d"; g.lineWidth = 10; g.beginPath(); g.moveTo(150, 470); g.lineTo(1900, 470); g.stroke();
  g.lineWidth = 9; for (const x of [560, 900, 1250, 1560]) { g.beginPath(); g.moveTo(x, 240); g.lineTo(x, 660); g.stroke(); }
  g.lineWidth = 6; for (const [x, y] of [[730, 470], [1080, 470], [1400, 470]]) { g.fillStyle = "#1d5f6c"; g.fillRect(x - 40, y - 6, 80, 12); } // hatches between decks
  g.restore();
  g.strokeStyle = "#0a0d0d"; g.lineWidth = 12; g.stroke(hull);
  g.lineWidth = 10; g.beginPath(); g.moveTo(200, 660); g.lineTo(1880, 660); g.stroke(); // deck line (now underneath)
  // his route
  const pts = ROUTE; const segs: number[] = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); tot += d; }
  let left = tot * k; g.strokeStyle = "#ff4a2a"; g.lineWidth = 10; g.setLineDash([26, 16]); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); let hx = pts[0][0], hy = pts[0][1];
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / segs[i - 1]); hx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f; hy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f; g.lineTo(hx, hy); left -= segs[i - 1]; }
  g.stroke(); g.setLineDash([]);
  g.fillStyle = "#ff4a2a"; g.strokeStyle = "#0a0d0d"; g.lineWidth = 6; g.beginPath(); g.arc(hx, hy, 18, 0, 7); g.fill(); g.stroke();
  // start label
  g.font = "64px Anton"; g.fillStyle = "#f1ead8"; g.strokeStyle = "#0a0d0d"; g.lineWidth = 10; g.textAlign = "left";
  g.strokeText("THE TOILET", 1540, 860); g.fillText("THE TOILET", 1540, 860);
  g.beginPath(); g.moveTo(1530, 840); g.lineTo(1360, 805); g.stroke(); g.strokeStyle = "#f1ead8"; g.lineWidth = 4; g.beginPath(); g.moveTo(1530, 840); g.lineTo(1360, 805); g.stroke();
  g.font = "48px Anton"; g.fillStyle = "#f1ead8"; g.strokeStyle = "#0a0d0d"; g.lineWidth = 8; g.strokeText("SEABED · 30 M DOWN", 120, 960); g.fillText("SEABED · 30 M DOWN", 120, 960);
}
export const cutaway: ShotDef<{ g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; sp: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false })); root.add(noInk(panel));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: gradTex([[0, "#031417"], [1, "#0d4a52"]]), fog: false })); back.position.z = -20; root.add(noInk(back));
    root.add(shafts(10, 30, 14, 30, "#a6f0e2", 0.16));
    const sp = new Specks(900, [30, 16, 14], [0, 0, 2], "#bff3ea", 2.6, 0.5); root.add(sp.pts);
    return { root, bg: "#06272c", data: { g, tex, sp } };
  },
  pose: (t, d) => {
    drawCutaway(d.g, sm((t - 0.3) / 2.8), 0.5 + 0.5 * Math.sin(t * 4)); d.tex.needsUpdate = true; d.sp.update(t, 0.04, 0.3, 16);
    const k = sm(t / 5);
    return { pos: L3([-2.4, 0.6, 12.5], [0.4, 0.8, 10.4], k), look: L3([0, 0, 0], [-0.6, 0.4, 0], sm((t - 2.6) / 2.4)), fov: 40, hatch: 0.3 };
  },
};

// ---------------------------------------------------------------- the air pocket (long scene, several beats)
export type PocketBeat = "wide" | "freeze" | "hungry" | "drink" | "hours" | "thin";
export const airPocket = (beat: PocketBeat): ShotDef<{ card: Card; w: THREE.Mesh; lamp: THREE.PointLight; bt: THREE.Object3D; breath: Specks }> => ({
  build: () => {
    const root = new THREE.Group();
    // ceiling (the old floor) with furniture bolted to it, upside down
    root.add(box(8, 0.1, 6, toon("#2c3d40", { map: steelTex("#2c3d40", [4, 3]) }), 0, 2.0, 0));
    const tb = table(); tb.rotation.z = Math.PI; tb.position.set(-1.6, 2.0, -1.4); root.add(tb);
    const ch = chair(); ch.rotation.z = Math.PI; ch.position.set(1.8, 2.0, -1.2); root.add(ch);
    const back = box(8, 2.4, 0.1, toon("#2f4346", { map: steelTex("#2f4346", [4, 1.2]) }), 0, 1.0, -2.2); root.add(back);
    const pipe = cyl(0.06, 8, toon("#8a9a9b"), 0, 1.72, -0.2, 12); pipe.rotation.z = Math.PI / 2; root.add(pipe);
    root.add(new THREE.HemisphereLight("#3a7880", "#020404", 0.55));
    const lamp = new THREE.PointLight("#9fe8dc", 4.2, 7, 1.4); lamp.position.set(-0.8, 1.2, 1.5); root.add(lamp);
    const rim = new THREE.PointLight("#ffb35c", 3.0, 5, 1.6); rim.position.set(1.4, 1.6, 0.6); root.add(rim);
    const em = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.12), glow("#ff9a3c", 2.4)); em.position.set(1.6, 1.93, -0.6); root.add(noInk(em));
    const card = new Card(H, 1.74); card.mesh.position.set(0.1, 0.0, -0.2); root.add(card.mesh);
    const w = water(8, 6, "#17505a", 0.93); w.position.y = 0.95; root.add(w);
    const bt = bottle("#3d6b4a"); bt.rotation.z = 1.3; root.add(bt);
    const breath = new Specks(60, [0.2, 0.1, 0.2], [0.05, 1.45, 0.1], "#e8f4f2", 5, 0.0); root.add(breath.pts);
    return { root, bg: "#000000", data: { card, w, lamp, bt, breath } };
  },
  pose: (t, d) => {
    ripple(d.w, t, 0.02); d.bt.position.set(0.7 + 0.05 * Math.sin(t), 0.98, 0.4);
    const bob = 0.02 * Math.sin(t * 1.6);
    const base: Pose = { expr: "worried", armL: [5, 0], armR: [168, 8], lookY: -0.8, bust: true };
    let pose: Pose = base, cam: [number, number, number] = [0.6, 1.4, 2.3], look: [number, number, number] = [0.1, 1.35, -0.2], fov = 46, hatch = 0.6, exp = 0.95, cInf = 9, tint = "#c8d8d6";
    if (beat === "wide") { cam = L3([1.3, 1.5, 3.2], [0.75, 1.45, 2.2], sm(t / 2.8)); fov = 48; }
    if (beat === "freeze") { pose = { ...base, expr: "grim", lookY: 0 }; d.card.mesh.position.x = 0.1 + 0.012 * Math.sin(t * 70); cam = [0.35, 1.45, 1.45]; look = [0.1, 1.42, -0.2]; fov = 40;
      (d.breath.pts.material as THREE.PointsMaterial).opacity = Math.max(0, Math.sin(t * 2.4)) * 0.5; d.breath.update(t, 0.3, 0.05, 0.4); tint = "#b8d0d8"; }
    if (beat === "hungry") { pose = { ...base, expr: "shut", tilt: -8 }; cam = [-0.4, 1.4, 1.6]; look = [0.1, 1.38, -0.2]; fov = 40; }
    if (beat === "drink") { pose = { ...base, expr: "neutral", armL: [150, 120], lookY: -0.2, lookX: -0.4 }; d.bt.position.set(-0.07, 1.30, 0.06); d.bt.rotation.z = -1.2; cam = [0.5, 1.45, 1.6]; fov = 40; }
    if (beat === "hours") { pose = { ...base, expr: "shut" }; d.lamp.intensity = 4.2 * (0.45 + 0.55 * Math.cos(t * 3)); cam = L3([0.8, 1.48, 2.5], [0.6, 1.46, 2.1], t / 3); fov = 46; }
    if (beat === "thin") { pose = { ...base, expr: "worried", lookY: -1 }; cam = L3([0.5, 1.42, 1.9], [0.25, 1.42, 1.3], sm(t / 4)); hatch = lerp(0.6, 0.95, t / 4); exp = lerp(0.95, 0.65, t / 4); fov = 40; }
    if (beat !== "freeze") d.card.mesh.position.x = 0.1;
    d.card.set(pose, tint); d.card.mesh.position.y = bob - 0.02;
    return { pos: cam, look, fov, cInf, focus: Math.hypot(cam[0] - 0.1, cam[2] + 0.2), hatch, exposure: exp };
  },
});

// ---------------------------------------------------------------- the surface: support boats on a grey sea
export const surface: ShotDef<{ sea: Sea; ship: THREE.Object3D; debris: THREE.Group }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#b7c6cc", "#2c3a40", 1.2));
    const k = new THREE.DirectionalLight("#e6e2d8", 1.2); k.position.set(-30, 20, 20); root.add(k);
    const sea = new Sea(600, 180, "#3c6470", 0.7); root.add(sea.mesh);
    // a dive-support ship: long hull, bridge forward, crane aft
    const ship = new THREE.Group();
    ship.add(box(40, 4, 9, toon("#e3ded2"), 0, 1, 0)); ship.add(box(40.4, 0.8, 9.2, toon("#2f5e8a"), 0, -0.6, 0));
    ship.add(box(10, 6, 8, toon("#e3ded2"), 12, 6, 0)); ship.add(box(8, 0.4, 8.4, toon("#c9c2ae"), 12, 9.2, 0));
    for (let i = 0; i < 5; i++) ship.add(box(1.2, 0.8, 0.05, toon("#2f4a55"), 8.5 + i * 1.6, 7.5, 4.03));
    const cb = new THREE.Group(); cb.add(cyl(0.5, 3, toon("#e8c45a"), 0, 1.5, 0)); const arm = box(14, 0.6, 0.6, toon("#e8c45a"), 6, 3.5, 0); arm.rotation.z = 0.5; cb.add(arm); cb.position.set(-12, 3, 2); ship.add(cb);
    ship.position.set(10, 0, -40); ship.rotation.y = 0.35; root.add(ship);
    const debris = new THREE.Group();
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 8, 20), toon("#e8572a")); buoy.rotation.x = Math.PI / 2; debris.add(buoy);
    const plank = box(1.6, 0.1, 0.3, toon("#7a5a3c"), 2, 0, 1.2); debris.add(plank); const jug = box(0.4, 0.5, 0.3, toon("#d8d2c4"), -1.6, 0, 0.6); debris.add(jug);
    root.add(debris);
    const oil = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshBasicMaterial({ map: radialTex("rgba(20,30,30,0.45)", "rgba(20,30,30,0)"), transparent: true, depthWrite: false })); oil.rotation.x = -Math.PI / 2; oil.position.y = 0.05; root.add(noInk(oil));
    root.add(sky("#8ea2ac", "#c9c7bd"));
    return { root, bg: "#aab6b8", fog: new THREE.Fog("#b4bcbc", 30, 260), data: { sea, ship, debris } };
  },
  pose: (t, d) => {
    d.sea.update(t); d.debris.position.y = d.sea.height(0, 0, t) + 0.05; d.debris.rotation.y = t * 0.05; d.ship.position.y = d.sea.height(10, -40, t) * 0.3;
    return { pos: L3([-3, 1.4, 8], [-2, 1.6, 6.5], sm(t / 3.3)), look: [2, 1.2, -20], fov: 40, cInf: 6, focus: 30 };
  },
};

// ---------------------------------------------------------------- eleven crewmates (they fade away one by one)
export const crew: ShotDef<{ cards: Card[] }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#b7c6cc", "#6a7472", 1.3)); const cd = new THREE.DirectionalLight("#e8ecea", 1.4); cd.position.set(-5, 10, 8); root.add(cd);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), toon("#8a948f", { map: steelTex("#8a948f", [20, 10]) })); floor.rotation.x = -Math.PI / 2; root.add(floor);
    const fogWall = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), new THREE.MeshBasicMaterial({ color: "#9aa6a8" })); fogWall.position.set(0, 10, -12); root.add(noInk(fogWall));
    const cards: Card[] = [];
    for (let i = 0; i < 11; i++) { const c = new Card(CREW[i % 4], 1.72 + 0.05 * Math.sin(i * 2.3)); c.mesh.position.set(-7.5 + i * 1.5, 0, -2 - 0.6 * Math.sin(i * 1.7)); root.add(c.mesh); cards.push(c); }
    return { root, bg: "#9aa6a8", fog: new THREE.Fog("#9aa6a8", 6, 26), data: { cards } };
  },
  pose: (t, d) => {
    d.cards.forEach((c, i) => {
      const k = sm((t - 0.3 - i * 0.12) / 0.5);
      c.set({ ...STAND, expr: "neutral", lookX: (i % 3) - 1 }, new THREE.Color("#ffffff").lerp(new THREE.Color("#8f9a9c"), k));
      c.mat.opacity = 1 - 0.75 * k; c.mat.transparent = true;
    });
    return { pos: L3([0, 1.3, 9], [0, 1.25, 7.6], sm(t / 2.5)), look: [0, 1.5, -2], fov: 46 };
  },
};

// ---------------------------------------------------------------- divers: a recovery team, not a rescue
export const divers: ShotDef<{ sea: Sea; d1: Card; d2: Card; splash: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#c2ced2", "#2c3a40", 1.2));
    const k = new THREE.DirectionalLight("#f0e8d8", 1.4); k.position.set(20, 25, 20); root.add(k);
    const sea = new Sea(400, 150, "#3c6470", 0.5); sea.mesh.position.y = -2.2; root.add(sea.mesh);
    root.add(box(12, 0.3, 6, toon("#5a6460", { map: steelTex("#5a6460", [5, 3]) }), 0, 0, -1)); // deck edge
    root.add(box(12, 0.07, 0.07, toon("#e8c45a"), 0, 1.05, 1.95)); root.add(box(12, 0.06, 0.06, toon("#e8c45a"), 0, 0.6, 1.95));
    for (let i = 0; i < 6; i++) root.add(box(0.08, 1.0, 0.08, toon("#e8c45a"), -5 + i * 2, 0.55, 1.95));
    const tank = cyl(0.18, 0.7, toon("#e8c45a"), -3, 0.5, -1.5, 12); root.add(tank);
    const d1 = new Card(DIVER, 1.8); d1.mesh.position.set(-0.8, 0.15, 1.6); root.add(d1.mesh);
    const d2 = new Card({ ...DIVER, skin: "#8a5a3c" }, 1.8); d2.mesh.position.set(1.2, 0.15, 1.4); root.add(d2.mesh);
    const splash = new Specks(300, [2, 1.2, 1.2], [-0.8, -1.8, 3.2], "#f2fbfb", 5, 0); root.add(splash.pts);
    root.add(sky("#8ea2ac", "#c9c7bd"));
    return { root, bg: "#aab6b8", fog: new THREE.Fog("#b4bcbc", 30, 220), data: { sea, d1, d2, splash } };
  },
  pose: (t, d) => {
    d.sea.update(t);
    const fall = sm((t - 3.2) / 0.9);
    d.d1.set({ expr: "grim", armL: [30, 60], armR: [30, 60], lookX: 0.5 }); d.d1.mesh.rotation.z = fall * 1.8; d.d1.mesh.position.set(-0.8, 0.15 - 2.4 * fall * fall, 1.6 + 1.6 * fall);
    d.d1.mesh.visible = fall < 0.98;
    d.d2.set({ expr: "grim", armL: [8, 20], armR: [60, 90], lookX: -0.5 });
    (d.splash.pts.material as THREE.PointsMaterial).opacity = t > 4.0 ? Math.max(0, 0.9 - (t - 4.0) * 0.6) : 0; d.splash.update(t - 4, 0.6, 0.4, 2.0);
    return { pos: L3([4, 1.9, 6], [3.2, 1.7, 5.2], sm(t / 6)), look: [0, 0.8, 1.2], fov: 44, cInf: 5, focus: 5.5 };
  },
};

// ---------------------------------------------------------------- 60 hours later: a diver's lamp moving through the black wreck
const wreckCorridor = (root: THREE.Group, len = 14) => {
  const wall = toon("#26393b", { map: steelTex("#26393b", [6, 2]) });
  root.add(box(0.1, 2.6, len, wall, -1.4, 1.1, -len / 2 + 2)); root.add(box(0.1, 2.6, len, wall, 1.4, 1.1, -len / 2 + 2));
  root.add(box(2.9, 0.1, len, toon("#1b2524"), 0, 2.4, -len / 2 + 2)); root.add(box(2.9, 0.1, len, toon("#141c1b"), 0, -0.2, -len / 2 + 2));
  for (let i = 0; i < 6; i++) { const z = 1 - i * 2.4; root.add(box(0.14, 2.6, 0.18, toon("#1f2e30"), -1.32, 1.1, z)); root.add(box(0.14, 2.6, 0.18, toon("#1f2e30"), 1.32, 1.1, z)); }
  const dr = door(0.8, 1.7); dr.rotation.set(0, Math.PI / 2, Math.PI); dr.position.set(-1.33, 2.4, -3.5); root.add(dr);
  const p = cyl(0.06, len, toon("#6f7d7e"), 1.2, 2.1, -len / 2 + 2, 10); p.rotation.x = Math.PI / 2; root.add(p);
};
export const search: ShotDef<{ diver: Card; lamp: THREE.Mesh; spot: THREE.SpotLight; sp: Specks }> = {
  build: () => {
    const root = new THREE.Group(); wreckCorridor(root);
    root.add(new THREE.HemisphereLight("#163034", "#000000", 0.35));
    const diver = new Card(DIVER, 1.8); root.add(diver.mesh);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), glow("#fff4d0", 6)); root.add(noInk(lamp));
    const spot = new THREE.SpotLight("#fff2c8", 26, 12, 0.5, 0.6, 1.3); root.add(spot, spot.target);
    const back = new THREE.PointLight("#8fe0d6", 1.2, 4, 1.6); back.position.set(0, 1.6, -9); root.add(back);
    const sp = new Specks(900, [2.6, 2.4, 14], [0, 1.1, -4], "#e8f6f0", 2.4, 0.6); root.add(sp.pts);
    return { root, bg: "#000000", fog: new THREE.FogExp2("#020b0c", 0.16), data: { diver, lamp, spot, sp } };
  },
  pose: (t, d) => {
    const z = lerp(-7.5, -2.2, sm(t / 6.7)); const x = 0.15 * Math.sin(t * 0.7); const y = 0.35 + 0.06 * Math.sin(t * 1.3);
    d.diver.set({ expr: "grim", armL: [30, 40], armR: [70, 20], lookX: Math.sin(t * 0.9) * 0.8, lean: 6 }); d.diver.mesh.position.set(x, y, z);
    d.lamp.position.set(x + 0.166, y + 1.458, z + 0.03); d.spot.position.copy(d.lamp.position);
    d.spot.target.position.set(x + 1.2 * Math.sin(t * 0.8), 1.0, z + 6); d.sp.update(t, 0.02, 0.15, 2.4);
    return { pos: [0.55, 1.35, 1.6], look: [x * 0.5, 1.4, z], fov: 42, exposure: 1.1, hatch: 0.6, cInf: 6, focus: 1.6 - z };
  },
};
// ---------------------------------------------------------------- the hand: out of the dark, it grabs the diver
export const theHand: ShotDef<{ diver: Card; arm: THREE.Mesh; sp: Specks }> = {
  build: () => {
    const root = new THREE.Group(); wreckCorridor(root);
    root.add(new THREE.HemisphereLight("#163034", "#000000", 0.35));
    const diver = new Card(DIVER, 1.8); diver.mesh.position.set(0, 0, 0); root.add(diver.mesh);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), glow("#fff4d0", 6)); lamp.position.set(0.166, 1.458, 0.03); root.add(noInk(lamp));
    const spot = new THREE.SpotLight("#fff2c8", 20, 8, 0.6, 0.6, 1.3); spot.position.copy(lamp.position); spot.target.position.set(1.4, 1.2, 1.2); root.add(spot, spot.target);
    const fill = new THREE.PointLight("#ffe7c0", 1.5, 3, 1.5); fill.position.set(0.4, 1.4, 0.8); root.add(fill);
    const armG = new THREE.PlaneGeometry(1.15, 0.27); armG.translate(-0.575, 0, 0);
    const arm = new THREE.Mesh(armG, new THREE.MeshBasicMaterial({ map: armTexture(), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, color: "#e6d6bc" })); arm.layers.set(NOINK); arm.renderOrder = 3; root.add(arm);
    const sp = new Specks(500, [2.6, 2.4, 4], [0, 1.2, 0], "#e8f6f0", 2.4, 0.6); root.add(sp.pts);
    return { root, bg: "#000000", fog: new THREE.FogExp2("#020b0c", 0.16), data: { diver, arm, sp } };
  },
  pose: (t, d) => {
    const reach = sm((t - 0.1) / 0.9), grab = sm((t - 1.6) / 0.14);
    const jolt = t > 1.6 ? 0.03 * Math.sin((t - 1.6) * 40) * Math.max(0, 1 - (t - 1.6) * 2.5) : 0;
    d.diver.set({ expr: grab > 0.5 ? "scream" : "grim", armL: [30, 40], armR: [grab > 0.5 ? 60 : 20, 30], lookX: grab > 0.5 ? 1 : -0.3, lookY: 0, bust: true }); d.diver.mesh.position.set(jolt, 0.0, 0);
    d.arm.position.set(1.35, 1.12 + 0.02 * Math.sin(t * 3), 0.22); d.arm.scale.set(lerp(0.001, 0.62, reach) + 0.3 * grab, 1, 1); d.arm.rotation.z = -0.06 + 0.1 * grab;
    d.sp.update(t, 0.02, 0.15, 2.4);
    return { pos: [0.28 + jolt * 2, 1.42 + jolt, 1.45], look: [0.18, 1.32, 0], fov: 40, exposure: 1.1, hatch: 0.6, cInf: 10, focus: 1.45 };
  },
};
function armTexture() {
  const c = document.createElement("canvas"); c.width = 700; c.height = 160; const g = c.getContext("2d")!;
  g.strokeStyle = "#0a0d0d"; g.lineWidth = 6; g.fillStyle = "#7a4a33";
  g.beginPath(); g.moveTo(700, 60); g.lineTo(170, 52); g.quadraticCurveTo(110, 40, 80, 60); g.lineTo(20, 70); g.quadraticCurveTo(0, 82, 22, 92); g.lineTo(80, 100); g.quadraticCurveTo(110, 118, 170, 104); g.lineTo(700, 100); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(30, 64 + i * 8); g.lineTo(-2 + (i % 2) * 6, 58 + i * 12); } g.stroke();
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 84, 700, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- "It's Harrison. He's alive." the torch finds his face
export const alive: ShotDef<{ card: Card }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(box(6, 0.1, 6, toon("#2c3d40", { map: steelTex("#2c3d40", [3, 3]) }), 0, 2.0, 0));
    root.add(new THREE.HemisphereLight("#163034", "#000000", 0.3));
    const torch = new THREE.SpotLight("#fff2c8", 30, 8, 0.4, 0.6, 1.2); torch.position.set(1.2, 1.2, 2.2); torch.target.position.set(0.1, 1.4, -0.2); root.add(torch, torch.target);
    const card = new Card(H, 1.74); card.mesh.position.set(0.1, 0, -0.2); root.add(card.mesh);
    const w = water(6, 6, "#0f3a42", 0.93); w.position.y = 0.95; root.add(w);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), toon("#e0b02a")); helmet.position.set(0.95, 1.2, 0.9); root.add(helmet);
    return { root, bg: "#000000", data: { card } };
  },
  pose: (t, d) => {
    d.card.set({ expr: t < 1.9 ? "scream" : "relief", armL: [5, 0], armR: [168, 8], lookX: 0.8, lookY: 0.2, bust: true }, "#fff4dc");
    return { pos: L3([0.6, 1.45, 2.0], [0.35, 1.42, 1.35], sm(t / 3.5)), look: [0.1, 1.4, -0.2], fov: 40, cInf: 12, focus: 1.6, exposure: 1.1 };
  },
};

// ---------------------------------------------------------------- why he can't swim up: straight up = deadly
export const deadly: ShotDef<{ arrow: THREE.Group; x: THREE.Group; man: Card }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#8fd6cc", "#041012", 1.2));
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.15), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bff3ea").multiplyScalar(1.4) })); surf.position.set(0, 16, -3); root.add(noInk(surf));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon("#4a4630", { map: sandTex([20, 20]) })); floor.rotation.x = -Math.PI / 2; floor.position.y = -14; root.add(floor);
    const boat = tug(); boat.rotation.x = Math.PI; boat.scale.setScalar(0.7); boat.position.set(4, -12.3, -6); root.add(boat);
    const man = new Card(H, 1.6); man.mesh.position.set(-3, -13.6, 0); root.add(man.mesh);
    const arrow = new THREE.Group(); const am = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8452a").multiplyScalar(1.5) });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1, 0.1), am); shaft.position.y = 0.5; arrow.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 3), am); head.name = "head"; arrow.add(head);
    arrow.position.set(-3, -11.4, 0); root.add(noInk(arrow));
    const x = new THREE.Group(); for (const r of [0.785, -0.785]) { const b = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3a2a").multiplyScalar(1.6) })); b.rotation.z = r; x.add(b); }
    x.position.set(-3, 3, 0.5); root.add(noInk(x));
    root.add(shafts(8, 40, 16, 30, "#a6f0e2", 0.18));
    return { root, bg: "#06272c", fog: new THREE.FogExp2("#08343a", 0.012), data: { arrow, x, man } };
  },
  pose: (t, d) => {
    const k = sm((t - 1.8) / 1.0); const len = 26 * k;
    const shaft = d.arrow.children[0]; shaft.scale.y = Math.max(0.01, len); shaft.position.y = len / 2;
    const head = d.arrow.getObjectByName("head")!; head.position.y = len + 0.5;
    d.x.visible = t > 2.85; d.x.scale.setScalar(t > 2.85 ? Math.min(1, 0.4 + (t - 2.85) * 4) : 0.01);
    d.man.set({ expr: "worried", armL: [5, 0], armR: [10, 10], lookY: -1 });
    return { pos: [0, 1, 34], look: [0, 1, 0], fov: 50 };
  },
};

// ---------------------------------------------------------------- the sealed chamber comes up, then 2.5 days on deck
export const bell: ShotDef<{ sea: Sea; capsule: THREE.Group; cable: THREE.Mesh }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#c2ced2", "#2c3a40", 1.2));
    const k = new THREE.DirectionalLight("#f0e8d8", 1.5); k.position.set(20, 25, 20); root.add(k);
    const sea = new Sea(400, 150, "#3c6470", 0.5); root.add(sea.mesh);
    const capsule = new THREE.Group();
    const bodyM = toon("#e0b02a"); capsule.add(cyl(0.9, 1.8, bodyM, 0, 0, 0, 24)); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bodyM); dome.position.y = 0.9; capsule.add(dome);
    const ph = porthole(0.2, "#6fb6c0", 0); ph.position.set(0, 0.2, 0.92); capsule.add(ph);
    for (const y of [-0.6, 0.6]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 8, 30), toon("#2a2a2a")); r.rotation.x = Math.PI / 2; r.position.y = y; capsule.add(r); }
    root.add(capsule);
    const cable = cyl(0.04, 1, toon("#1a1a1a"), 0, 0, 0, 6); root.add(cable);
    const boom = box(16, 0.7, 0.7, toon("#e8c45a"), -5, 12, -2); boom.rotation.z = 0.45; root.add(boom);
    root.add(sky("#8ea2ac", "#d9d2c0"));
    return { root, bg: "#aab6b8", fog: new THREE.Fog("#b4bcbc", 30, 220), data: { sea, capsule, cable } };
  },
  pose: (t, d) => {
    d.sea.update(t); const y = lerp(-1.5, 4.5, sm((t - 0.3) / 2.6));
    d.capsule.position.set(0, y, 0); d.capsule.rotation.z = 0.06 * Math.sin(t * 1.3);
    const top = 15.4; d.cable.position.set(0, (top + y + 1.8) / 2, 0); d.cable.scale.y = top - y - 1.8;
    return { pos: [5, 1.2, 11], look: [0, 2.5, 0], fov: 42 };
  },
};
export const chamber: ShotDef<{ faceMat: THREE.MeshBasicMaterial; medic: Card }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#d6dcd8", "#3a3a36", 1.1));
    const k = new THREE.DirectionalLight("#fff0d8", 1.4); k.position.set(10, 20, 15); root.add(k);
    root.add(box(20, 0.2, 12, toon("#5a6460", { map: steelTex("#5a6460", [8, 5]) }), 0, 0, 0));
    const tube = cyl(1.1, 4.4, toon("#e3ded2"), 0, 1.4, -1, 32); tube.rotation.z = Math.PI / 2; root.add(tube);
    for (const x of [-2.2, 2.2]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI), toon("#d6d0c2")); cap.position.set(x, 1.4, -1); cap.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; root.add(cap); }
    for (const x of [-1.4, 1.4]) root.add(box(0.3, 0.6, 1.6, toon("#3a3a3a"), x, 0.3, -1));
    const ph = porthole(0.32, "#0d1a1d", 0); ph.children[1].visible = false; ph.position.set(0.3, 1.6, 0.14); root.add(ph);
    root.add(box(0.8, 1.1, 0.4, toon("#3c4a4c"), 2.9, 0.65, -0.3)); root.add(cyl(0.1, 0.05, glow("#e8452a", 2), 2.9, 1.0, -0.08, 12)); // gauges
    const dark = new THREE.Mesh(new THREE.CircleGeometry(0.31, 32), new THREE.MeshBasicMaterial({ color: "#1d2a2c" })); dark.position.set(0.3, 1.6, 0.115); root.add(noInk(dark));
    const fg = new THREE.CircleGeometry(0.31, 32); const uv = fg.attributes.uv.array as Float32Array;
    for (let i = 0; i < uv.length; i += 2) { uv[i] = 0.5 + (uv[i] - 0.5) * 0.6; uv[i + 1] = 0.85 + (uv[i + 1] - 0.5) * 0.36; }
    const faceMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05 }); const faceM = new THREE.Mesh(fg, faceMat); faceM.position.set(0.3, 1.6, 0.12); root.add(noInk(faceM));
    const shine = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 24, 1, 2.2, 0.8), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 })); shine.position.set(0.3, 1.6, 0.125); root.add(noInk(shine));
    const medic = new Card({ ...CREW[3], shirt: "#2f5e8a" }, 1.76); medic.mesh.position.set(3.6, 0.1, 1.2); root.add(medic.mesh);
    root.add(sky("#8ea2ac", "#d9d2c0"));
    return { root, bg: "#aab6b8", fog: new THREE.Fog("#c4c8c0", 20, 120), data: { faceMat, medic } };
  },
  pose: (t, d) => {
    d.faceMat.map = personTexture(H, { expr: t > 3 ? "relief" : "shut", armL: [5, 0], armR: [5, 0], lookX: 0.6, bust: true, tilt: Math.round(6 * Math.sin(t * 0.7)) }); d.faceMat.needsUpdate = true;
    d.medic.set({ expr: "neutral", armL: [20, 70], armR: [5, 10], lookX: -1 });
    return { pos: L3([3.6, 2.0, 7.4], [1.6, 1.7, 4.0], sm(t / 6)), look: [0.4, 1.5, -0.4], fov: 40, cInf: 6, focus: lerp(7.6, 4.3, sm(t / 6)) };
  },
};

// ---------------------------------------------------------------- twelve men; one came home
export const twelve: ShotDef<{ cards: Card[]; spot: THREE.SpotLight }> = {
  build: () => {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), toon("#1d2426")); floor.rotation.x = -Math.PI / 2; root.add(floor);
    root.add(new THREE.HemisphereLight("#8fa6a8", "#000000", 0.6));
    const spot = new THREE.SpotLight("#ffe2b8", 60, 14, 0.22, 0.5, 1.3); spot.position.set(0, 9, 3); spot.target.position.set(0, 0, 0); root.add(spot, spot.target);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ map: radialTex("rgba(255,226,184,0.55)", "rgba(255,226,184,0)"), transparent: true, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01; root.add(noInk(pool));
    const cards: Card[] = [];
    for (let i = 0; i < 12; i++) { const me = i === 6; const c = new Card(me ? H : CREW[i % 4], 1.72); c.mesh.position.set(me ? 0 : -8.3 + i * 1.5 + (i > 6 ? 0 : 0), 0, me ? 0 : -0.6); if (i > 6) c.mesh.position.x = -8.3 + (i - 1) * 1.5 + 1.5; root.add(c.mesh); cards.push(c); }
    return { root, bg: "#050707", fog: new THREE.Fog("#050707", 8, 30), data: { cards, spot } };
  },
  pose: (t, d) => {
    d.cards.forEach((c, i) => {
      const me = i === 6; const appear = sm((t - 0.2 - Math.abs(i - 6) * 0.05) / 0.4);
      const gone = me ? 0 : sm((t - 3.4 - (i % 5) * 0.1) / 0.6);
      c.set(me ? { expr: t > 4.4 ? "relief" : "neutral", armL: [5, 6], armR: [5, 6] } : { ...STAND, lookX: i < 6 ? 0.6 : -0.6 }, new THREE.Color("#ffffff").lerp(new THREE.Color("#5a6466"), gone));
      c.mat.transparent = true; c.mat.opacity = appear * (1 - 0.82 * gone);
    });
    return { pos: L3([0, 1.7, 11], [0, 1.45, 4.8], sm((t - 3.6) / 3.6)), look: [0, 1.15, 0], fov: 46, cInf: t > 4 ? 6 : 0, focus: lerp(11, 4.8, sm((t - 3.6) / 3.6)), exposure: 1.05 };
  },
};
