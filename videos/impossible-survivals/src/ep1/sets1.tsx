// Harrison Okene chapter, shots 1-3: title under water, the tug at night, the toilet room that turns over.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, HARRISON, Pose } from "../w/gn";
import { Sea, Specks, bubbles, door, glow, lampFixture, noInk, porthole, room, shafts, sink, toilet, tug, updateBubbles, box, toon, sandTex } from "../w/kit3d";

export const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const L3 = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];

/** sinking through dark water toward the light-shafts (chapter title) */
export const titleWater: ShotDef<{ sp: Specks; bb: THREE.Object3D }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#7fd6cc", "#02080a", 1.2));
    root.add(shafts(14, 30, 12, 34, "#a6f0e2", 0.3));
    const sp = new Specks(900, [40, 40, 40], [0, -6, -10], "#bff3ea", 2.5, 0.6); root.add(sp.pts);
    const bb = bubbles(60, [8, 16, 8], [0, -14, -6]); root.add(noInk(bb));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon("#3a3a28", { map: sandTex([20, 20]) })); floor.rotation.x = -Math.PI / 2; floor.position.y = -30; root.add(floor);
    return { root, bg: "#03181c", fog: new THREE.FogExp2("#05272c", 0.045), data: { sp, bb } };
  },
  pose: (t, d) => { d.sp.update(t, 0.02, 0.4, 40); updateBubbles(d.bb, t, 1.6); return { pos: [0, 2 - t * 2.2, 8], look: [0.4, -6 - t * 2.4, -4], fov: 48, roll: 4 * Math.sin(t * 0.6), exposure: 1.1 }; },
};

/** the tug on a dark sea before sunrise, lit windows, rain */
export const tugNight: ShotDef<{ sea: Sea; boat: THREE.Object3D; rain: Specks }> = {
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#3c5a78", "#05080c", 0.9));
    const moon = new THREE.DirectionalLight("#9fb8d8", 1.4); moon.position.set(-30, 40, 20); root.add(moon);
    const sea = new Sea(500, 180, "#16323f", 0.9); root.add(sea.mesh);
    const boat = tug({ lit: true }); root.add(boat);
    const warm = new THREE.PointLight("#ffb35c", 12, 18, 1.6); warm.position.set(4, 6, 4); boat.add(warm);
    const m = new THREE.Mesh(new THREE.CircleGeometry(4, 32), glow("#dfe6d6", 1.6)); m.position.set(-90, 55, -160); root.add(noInk(m));
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ color: "#0c1a28", side: THREE.BackSide, fog: false })); root.add(noInk(sky));
    const rain = new Specks(2500, [60, 30, 60], [0, 12, 0], "#9fb4c4", 1.6, 0.5); root.add(rain.pts);
    return { root, bg: "#0b1622", fog: new THREE.Fog("#102233", 30, 220), data: { sea, boat, rain } };
  },
  pose: (t, d) => {
    d.sea.update(t + 3); d.rain.update(t, -1.2, 0.05, 30);
    d.boat.position.y = d.sea.height(0, 0, t + 3) * 0.8 + 0.4; d.boat.rotation.z = 0.06 * Math.sin(t * 0.9); d.boat.rotation.x = 0.05 * Math.sin(t * 1.1 + 1);
    return { pos: L3([-26, 5, 28], [-19, 4.2, 20], sm(t / 2)), look: [2, 4, 0], fov: 38, roll: -3, exposure: 1.0 };
  },
};

const HY: Pose = { expr: "yawn", armL: [6, 10], armR: [150, 70], legL: [3, 0], legR: [3, 0], tilt: -6 };
const HF: Pose = { expr: "scream", armL: [130, 20], armR: [140, -10], legL: [30, 20], legR: [-10, 30], lean: 0 };

/** the tiny toilet room; at `flip` seconds the whole room turns over and water bursts in */
export const toiletRoom = (flip: number): ShotDef<{ rm: THREE.Group; card: Card; lamp: THREE.Object3D; light: THREE.PointLight; water: THREE.Mesh }> => ({
  build: () => {
    const root = new THREE.Group(); const rm = new THREE.Group(); rm.position.y = 1.2; root.add(rm);
    const inner = new THREE.Group(); inner.position.y = -1.2; rm.add(inner);
    inner.add(room(3.2, 2.4, 2.6, "#4f6a6c"));
    const tl = toilet(); tl.position.set(0.9, 0, -0.9); inner.add(tl);
    const sk = sink(); sk.position.set(-0.9, 0, -1.1); inner.add(sk);
    const dr = door(); dr.position.set(-1.55, 0, 0.2); dr.rotation.y = Math.PI / 2; inner.add(dr);
    const ph = porthole(0.22, "#0b1d2b"); ph.position.set(0.1, 1.55, -1.29); inner.add(ph);
    inner.add(box(0.5, 0.7, 0.04, toon("#c9c2ae"), 1.45, 1.5, -1.28)); // a notice on the wall
    inner.add(box(0.06, 0.5, 0.06, toon("#c9a227"), -1.2, 1.3, -1.27)); // grab rail
    const lamp = lampFixture(true, "#fff1d6"); lamp.position.set(0, 2.32, 0); inner.add(lamp);
    const light = new THREE.PointLight("#ffe9cc", 6, 8, 1.4); light.position.set(0, 2.0, 0.2); inner.add(light);
    root.add(new THREE.HemisphereLight("#7fa6ad", "#141a1c", 0.7));
    const card = new Card(HARRISON, 1.72); root.add(card.mesh);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), toon("#1f6f7c", { transparent: true, opacity: 0.88 })); water.rotation.x = -Math.PI / 2; root.add(water);
    return { root, bg: "#0a1012", data: { rm, card, lamp, light, water } };
  },
  pose: (t, d) => {
    const k = sm((t - flip) / 1.3), u = t - flip;
    const shake = u > -0.1 && u < 1.8 ? 0.04 * Math.sin(t * 55) * (1 - u / 1.9) : 0;
    d.rm.rotation.z = Math.PI * k; d.rm.position.x = shake;
    d.card.set(t < flip ? HY : HF, "#ffffff");
    // thrown across the room and down onto what used to be the ceiling
    const up = sm((u - 1.5) / 0.5); // after the fall he scrambles up, standing on what was the ceiling
    d.card.mesh.position.set(-0.15 + 0.55 * k, 0.02 + 0.9 * Math.sin(Math.PI * k), 0.2); d.card.mesh.rotation.z = lerp(-Math.PI * 1.1 * k, 0, up);
    d.light.intensity = u > 0 ? (Math.sin(t * 37) > 0.15 ? 6 : 1.0) : 6;
    d.lamp.rotation.z = 0.12 * Math.sin(t * 1.4);
    d.water.position.y = u > 0.8 ? lerp(-0.1, 0.65, sm((u - 0.8) / 2.0)) : -5;
    return { pos: L3([0.15, 1.3, 2.75], [0.05, 1.22, 2.35], sm(t / 6)), look: [0.1, 1.1, 0], fov: 62, roll: u > 0 ? 3 * Math.sin(u * 2) : 0, cInf: 5, exposure: 1.05 };
  },
});
