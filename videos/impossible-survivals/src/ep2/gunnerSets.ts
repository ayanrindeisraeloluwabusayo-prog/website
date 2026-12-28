// #3 Nicholas Alkemade (RAF tail gunner, March 1944) and #2 Alan Magee (US ball-turret gunner, 3 January 1943):
// bombers by night and by day, the turrets, the night fighter, the falls, the snowy pine forest, the interrogation,
// the wreck, the Saint-Nazaire station with its glass roof, the hospital, the memorial square.
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { box, cyl, glow, noInk, toon, woodTex } from "../w/kit3d";
import { Actor, Layer } from "../w/actor";
import { Fall, Flames, L3, R, bomber, cloud, cloudField, lerp, skyDome, sm } from "./sky";
import { attach } from "./roySets";

export const GUN_CHARS = ["Brian", "Steve", "Joe", "Roth", "Leonard", "Martha", "Aj"];
export const GUN_CLIPS = ["Seated_Idle", "Sitting_Idle", "Looking_Around", "Nervously_Look_Around", "Falling", "Falling_Idle", "Laying", "Crouch_Idle", "Standing_Arguing", "Shaking_Head_No", "Shrugging", "Kneeling_Idle", "Running", "Standing_Idle", "Thinking", "Walking", "Female_Walk_Female", "Terrified"];

// ---------------------------------------------------------------- the people
/** Alkemade: RAF blue-grey trousers, a brown leather flying jacket, a leather flying helmet with goggles */
export const makeAlkemade = () => { const a = new Actor("Brian", { height: 1.78, paint: [{ match: /Shirt/, color: "#5a3a24" }, { match: /Pants/, color: "#45506a" }, { match: /Sneakers/, color: "#1e1a18" }, { match: /hair/i, color: "#3a2a1a", keepMap: true }] });
  const cap = new THREE.Group(); cap.add(new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), toon("#5a3a22")));
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 12), toon("#9aa0a0")); g.position.set(s * 0.038, 0.035, 0.112); g.rotation.x = Math.PI / 2 - 0.35; cap.add(g); } cap.add(box(0.2, 0.012, 0.05, toon("#3a2a1a"), 0, 0.03, 0.09));
  attach(a, "Head", cap, [0, 0.09, -0.01]); return a; };
/** Magee: US olive uniform (Steve) */
export const MAGEE_PAINT = [{ match: /Suit/, color: "#6a5034" }, { match: /Pants/, color: "#6a6648" }, { match: /Shirt/, color: "#b8a878" }, { match: /Tie/, color: "#4a4630" }, { match: /Belt|Shoes/, color: "#2a201a" }];
export const makeMagee = () => new Actor("Joe", { height: 1.78, paint: MAGEE_PAINT });
/** a German soldier: the same uniform recoloured to field grey */
export const makeGermanSoldier = () => new Actor("Steve", { height: 1.8, paint: [{ match: /Ch_?49_body/, recolor: { to: "#5c6258", minSat: 0.12, hue: [0.1, 0.32] } }] });
/** a German officer: field-grey coat and a peaked cap */
export const makeOfficer = () => { const a = new Actor("Leonard", { height: 1.82, paint: [{ match: /Sweater|Pants/, color: "#565c50" }, { match: /Collar/, color: "#3a3e36" }, { match: /Shoes/, color: "#151515" }, { match: /hair/i, color: "#4a4038", keepMap: true }] });
  const cap = new THREE.Group(); cap.add(cyl(0.125, 0.07, toon("#4a5046"), 0, 0.02, 0, 18)); const top = cyl(0.14, 0.03, toon("#4a5046"), 0, 0.07, 0.01, 18); top.scale.z = 1.1; cap.add(top); const vis = box(0.18, 0.012, 0.09, toon("#151515"), 0, -0.005, 0.12); vis.rotation.x = 0.25; cap.add(vis); cap.add(box(0.2, 0.012, 0.012, toon("#c0a040"), 0, 0.03, 0.125));
  attach(a, "Head", cap, [0, 0.1, 0.0]); return a; };
export const makeDoctor = () => new Actor("Roth", { height: 1.8, paint: [{ match: /Shirt/, color: "#f2f2ee" }, { match: /Pants/, color: "#d8d8d2" }] });
/** lay someone down along a direction, centred on (x, z), resting on y: head toward yaw */
export const layOn = (a: Actor, t: number, L: Layer[], o: { x: number; z: number; y: number; yaw: number }) => {
  a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.root.updateMatrixWorld(true); a.pose(t, L);
  const hd = a.world("Head"), ft = a.world("LeftFoot").add(a.world("RightFoot")).multiplyScalar(0.5); const ang = Math.atan2(hd.x - ft.x, hd.z - ft.z);
  a.root.rotation.y = o.yaw - ang; a.root.updateMatrixWorld(true);
  const h2 = a.world("Head"), f2 = a.world("LeftFoot").add(a.world("RightFoot")).multiplyScalar(0.5); const mid = h2.add(f2).multiplyScalar(0.5);
  a.root.position.set(o.x - mid.x, 0, o.z - mid.z); a.root.updateMatrixWorld(true); a.rest(o.y);
};
const glassUp = (g: THREE.Object3D, op: number) => g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshToonMaterial; if (m && m.transparent && m.opacity > 0.5 && m.opacity < 0.9) m.opacity = op; });

// ---------------------------------------------------------------- night sky over Germany, a burning Lancaster
const nightSky = () => {
  const root = new THREE.Group(); root.add(skyDome([[0, "#2a3048"], [0.2, "#141a30"], [1, "#05070f"]], 3000));
  const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R(i) * Math.PI * 2, e = 0.1 + R(i + 3) * 1.4; pos.set([Math.cos(a) * Math.cos(e) * 2500, Math.sin(e) * 2500, Math.sin(a) * Math.cos(e) * 2500], i * 3); }
  root.add(noInk(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: "#e8ecff", size: 2, sizeAttenuation: false, fog: false }))));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000), toon("#10141c")); ground.rotation.x = -Math.PI / 2; ground.position.y = -5500; root.add(ground);
  for (let i = 0; i < 4; i++) { const beam = noInk(new THREE.Mesh(new THREE.CylinderGeometry(6, 40, 5200, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#c8d4ff", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }))); beam.name = "beam" + i; beam.position.set(-1500 + i * 900, -2900, -1800 - i * 300); root.add(beam); } // searchlights
  root.add(cloudField(30, 6000, -2500, -1800, 220, 31, ["#2a3040", "#222838", "#323a4c"]));
  root.add(new THREE.HemisphereLight("#7a8ab6", "#2a3040", 1.7)); const moon = new THREE.DirectionalLight("#c8d4ff", 1.3); moon.position.set(300, 500, 200); root.add(moon);
  return root;
};
type BD = { root: THREE.Group; b: THREE.Group; fire: Flames; fireL: THREE.PointLight; nf: THREE.Group; tracers: THREE.Group; smoke: THREE.Group; a?: Actor };
/** a twin-engine night fighter (propellers, two engines, twin tail) */
const nightFighter = () => { const g = new THREE.Group(); const m = toon("#2a2e30"), dk = toon("#141414");
  const body = cyl(0.55, 12, m, 0, 0, 0, 14); body.rotation.z = Math.PI / 2; g.add(body); const nose = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), toon("#5a6a7a", { transparent: true, opacity: 0.8 })); nose.position.x = 6; g.add(nose);
  g.add(box(2.6, 0.18, 19, m, 0.8, 0, 0)); for (const z of [-3.2, 3.2]) { const e = cyl(0.55, 3.4, m, 1.6, 0, z, 12); e.rotation.z = Math.PI / 2; g.add(e); const p = noInk(new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: "#111", transparent: true, opacity: 0.25, side: THREE.DoubleSide }))); p.rotation.y = Math.PI / 2; p.position.set(3.4, 0, z); g.add(p); }
  g.add(box(2, 0.12, 6.4, m, -5.6, 0.3, 0)); for (const z of [-3.1, 3.1]) g.add(box(1.4, 1.6, 0.1, m, -5.8, 0.9, z)); g.add(cyl(0.12, 0.5, dk, 6.3, -0.2, 0.3, 6)); return g; };
/** mode: "flight" (wide, calm), "burning" (wide, wing on fire), "attack" (the fighter's tracers hit the wing), "exit" (he falls backward out of the turret) */
export const lancNight = (dur: number, mode: "flight" | "burning" | "attack" | "exit", fireAt = 0): ShotDef<BD> => ({
  build: () => { const root = nightSky(); const b = bomber("lancaster"); root.add(b); const fire = new Flames(9, 1.6, 5); fire.root.position.set(3.4, 0.3, 7.5); b.add(fire.root);
    const fireL = new THREE.PointLight("#ff9a40", 0, 40, 1.5); fireL.position.set(3.4, 1.5, 7.5); b.add(fireL);
    const smoke = new THREE.Group(); for (let i = 0; i < 16; i++) smoke.add(cloud(1.2 + i * 0.25, 90 + i, ["#2a2626", "#3a3434", "#1e1c1c"])); root.add(smoke);
    const nf = nightFighter(); nf.visible = mode === "attack"; root.add(nf);
    const tracers = new THREE.Group(); for (let i = 0; i < 18; i++) { const tr = noInk(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 4), glow(i % 3 ? "#ffd070" : "#ff6a3a", 3))); tracers.add(tr); } root.add(tracers);
    const a = mode === "exit" ? makeAlkemade() : undefined; if (a) root.add(a.root);
    return { root, bg: "#05070f", fog: new THREE.FogExp2("#0a0e1a", 0.00018), data: { root, b, fire, fireL, nf, tracers, smoke, a } }; },
  pose: (t, d) => {
    const k = sm(t / dur); const x = t * 40; d.b.position.set(x, 0, 0); d.b.rotation.set(0.04 * Math.sin(t * 0.8), 0, 0.02 * Math.sin(t)); d.b.updateMatrixWorld(true);
    const burning = mode !== "flight" && t >= fireAt; d.fire.root.visible = burning; d.fire.update(t); d.fire.root.scale.setScalar(burning ? Math.min(1, 0.2 + (t - fireAt) * 0.8) : 0.01); d.fireL.intensity = burning ? 320 * (0.8 + 0.2 * Math.sin(t * 17)) : 0;
    d.smoke.visible = burning; d.smoke.children.forEach((c, i) => { const u = ((t - fireAt) * 1.2 + i * 0.4) % 6.4; c.position.set(x + 3.4 - u * 14, 1 + u * 0.8, 7.5 + Math.sin(i) * 0.8); c.scale.setScalar(0.4 + u * 0.3); });
    for (let i = 0; i < 4; i++) { const bm = d.root.getObjectByName("beam" + i)!; bm.rotation.set(0.25 * Math.sin(t * 0.3 + i), 0, 0.3 * Math.sin(t * 0.21 + i * 2)); }
    if (mode === "attack") { const nfp = new THREE.Vector3(x - 90 + t * 30, -18 + t * 4, 40 - t * 6); d.nf.position.copy(nfp); d.nf.lookAt(x + 3, 0, 7.5); d.nf.rotateY(-Math.PI / 2);
      d.tracers.children.forEach((tr, i) => { const u = ((t * 2.2 + i / 18) % 1); const from = nfp.clone().add(new THREE.Vector3(6, -0.2, 0)), to = new THREE.Vector3(x + 3.4, 0.2, 7.5); const p = from.lerp(to, u); tr.position.copy(p); tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(nfp).normalize()); tr.visible = t < fireAt + 0.8; }); }
    else d.tracers.visible = false;
    if (d.a) { const u = Math.max(0, t - 0.4); d.a.root.position.set(x - 15.2 - u * 38 - 4 * u * u, 0.1 - 4.9 * u * u, 0.4 * u); d.a.root.rotation.set(-u * 1.8, 0.4, u * 0.6); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling", t0: 0 }]); d.a.root.visible = t > 0.4; }
    if (mode === "flight" || mode === "burning") return { pos: L3([x - 26, 7, 30], [x - 14, 5, 26], k), look: [x - 1, 0, 2], fov: 42, far: 9000 };
    if (mode === "attack") { const nf = d.nf.position; return { pos: [nf.x - 9, nf.y + 3, nf.z + 9], look: [x + 1, 0, 6], fov: 50, far: 9000 }; }
    return { pos: [x - 23, -1, 9], look: [x - 16, -2, 0], fov: 50, far: 9000 };
  },
});

// ---------------------------------------------------------------- inside the rear turret: the gunner, the fire behind him, the burning parachute pack
type TuD = { root: THREE.Group; b: THREE.Group; a: Actor; fire: Flames; pack: THREE.Group; packFire: Flames; glowL: THREE.PointLight };
export const turret = (dur: number, mode: "watch" | "pack" | "decide" | "outside"): ShotDef<TuD> => ({
  build: () => { const root = nightSky(); const b = bomber("lancaster"); root.add(b); glassUp(b, 0.22);
    const a = makeAlkemade(); root.add(a.root);
    const fire = new Flames(10, 1.1, 9); fire.root.position.set(-10.5, -0.6, 0); b.add(fire.root); // the fuselage burning behind his back
    const pack = new THREE.Group(); pack.add(box(0.42, 0.16, 0.34, toon("#8a7a58"), 0, 0, 0)); pack.add(box(0.43, 0.02, 0.06, toon("#4a3a28"), 0, 0.08, 0)); pack.add(box(0.06, 0.17, 0.35, toon("#4a3a28"), 0.1, 0, 0)); pack.position.set(-12.2, -0.55, 0.55); b.add(pack); // stowed in the fuselage, just inside the turret doors
    const packFire = new Flames(6, 0.35, 3); packFire.root.position.copy(pack.position); b.add(packFire.root);
    b.add(box(0.06, 1.5, 1.6, toon("#2a2a24"), -13.25, 0.0, 0)); // turret bulkhead with its doors
    const glowL = new THREE.PointLight("#ff8a30", 0, 12, 1.4); glowL.position.set(-11.5, 0.2, 0); b.add(glowL); const fill = new THREE.PointLight("#9ab0e8", 6, 5, 1.5); fill.position.set(-15.4, 0.4, 0.6); b.add(fill);
    return { root, bg: "#05070f", fog: new THREE.FogExp2("#0a0e1a", 0.0002), data: { root, b, a, fire, pack, packFire, glowL } }; },
  pose: (t, d) => {
    const k = sm(t / dur); d.b.position.set(0, 0, 0); d.b.updateMatrixWorld(true);
    // he sits in the turret facing backward (-x), knees under the gun breeches; the turret floor is near its bottom
    const L: Layer[] = [{ clip: "Seated_Idle", t0: 0 }];
    d.a.sitOn(t, L, { top: -0.33, x: -14.15, z: 0, rotY: -Math.PI / 2, floorY: -0.82 }, "Seated_Idle");
    const look = mode === "watch" ? 0.5 * Math.sin(t * 0.9) : mode === "pack" ? -1.4 : mode === "decide" ? -0.6 + 0.4 * Math.sin(t * 0.7) : 0.2;
    d.a.add("Neck", 0, look * 0.5, 0); d.a.add("Head", mode === "decide" ? 0.15 : 0, look * 0.5, 0); if (mode === "pack") { d.a.add("Spine1", 0, -0.5, 0); d.a.add("RightArm", -0.6, -0.4, 0); } d.a.root.updateMatrixWorld(true);
    const burning = mode !== "watch"; d.fire.root.visible = burning; d.fire.update(t); d.packFire.root.visible = mode === "pack" || mode === "decide"; d.packFire.update(t);
    d.glowL.intensity = burning ? 70 * (0.8 + 0.25 * Math.sin(t * 13) + 0.1 * Math.sin(t * 31)) : 0;
    const hd = d.a.world("Head");
    if (mode === "outside") return { pos: L3([-18.5, 0.9, 2.4], [-17.6, 0.7, 1.9], k), look: [hd.x, hd.y - 0.1, hd.z], fov: 40, far: 9000 };
    if (mode === "pack") return { pos: [-11.4, 0.35, -0.55], look: [-12.3, -0.45, 0.45], fov: 55, far: 9000 };
    return { pos: L3([-15.6, hd.y + 0.05, 0.9], [-15.35, hd.y + 0.02, 0.62], k), look: [hd.x, hd.y - 0.04, hd.z], fov: 46, far: 9000 };
  },
});

// ---------------------------------------------------------------- falling at night; through the pines into deep snow; lying in the snow
type FN = { root: THREE.Group; a: Actor; burn: THREE.Group };
export const nightFall = (dur: number): ShotDef<FN> => ({
  build: () => { const root = nightSky(); const a = makeAlkemade(); root.add(a.root); const rim = new THREE.DirectionalLight("#ffb070", 1.4); rim.position.set(-80, 120, -160); root.add(rim); const burn = bomber("lancaster"); burn.scale.setScalar(0.6); const f = new Flames(10, 2, 7); f.root.position.set(3, 0, 7); burn.add(f.root); root.add(burn); burn.userData.f = f;
    return { root, bg: "#05070f", fog: new THREE.FogExp2("#0a0e1a", 0.00015), data: { root, a, burn } }; },
  pose: (t, d) => { const y = -1000 - t * 45; d.a.root.position.set(0, y, 0); d.a.root.rotation.set(t * 0.9, 0.6 * t, 0.3 * Math.sin(t)); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling", t0: 0 }]);
    d.burn.position.set(-80 + t * 20, y + 120, -160); d.burn.rotation.set(0.3, 0, -0.5 - t * 0.05); (d.burn.userData.f as Flames).update(t);
    const hd = d.a.world("Head"); return { pos: [hd.x + 0.9, hd.y - 1.4, hd.z + 1.8], look: [hd.x, hd.y + 0.4, hd.z], fov: 55, far: 9000 }; },
});
export const snowPine = (h: number, seed: number) => { const g = new THREE.Group(); g.add(cyl(0.15 + 0.08 * R(seed), h * 0.3, toon("#3a2c20"), 0, h * 0.15, 0, 7));
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.3 - i * 0.055), h * 0.38, 9), toon(["#22382c", "#28402f", "#1e3328"][(seed + i) % 3])); c.position.y = h * (0.32 + i * 0.16); c.castShadow = true; g.add(c);
    const s = new THREE.Mesh(new THREE.ConeGeometry(h * (0.3 - i * 0.055) * 0.8, h * 0.13, 9), toon("#e6ecf4")); s.position.y = h * (0.32 + i * 0.16) + h * 0.13; g.add(s); } g.name = "pine"; return g; };
type SnD = { root: THREE.Group; a: Actor; puffs: Fall; hit: THREE.Group; who?: Actor[] };
/** mode: "crash" (down through the branches into the snow), "lying" (on his back, looking at the stars), "stars" (his view up through the pines), "bare" (the patch of bare frozen ground beside the hole he made) */
export const snowForest = (dur: number, mode: "crash" | "lying" | "stars" | "bare"): ShotDef<SnD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#1e2848"], [0.3, "#0e1428"], [1, "#03050c"]], 600));
    const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R(i) * Math.PI * 2, e = 0.3 + R(i + 3) * 1.25; pos.set([Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500], i * 3); }
    root.add(noInk(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: "#f0f4ff", size: 2.2, sizeAttenuation: false, fog: false }))));
    const snow = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 80, 80), toon("#d4deee")); snow.rotation.x = -Math.PI / 2; const sp = snow.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.12 * Math.sin(sp.getX(i) * 0.7) * Math.cos(sp.getY(i) * 0.5)); snow.geometry.computeVertexNormals(); snow.receiveShadow = true; root.add(snow);
    for (let i = 0; i < 150; i++) { const a = R(i) * Math.PI * 2, r = 2.6 + R(i + 9) * 60; const x = Math.cos(a) * r, z = Math.sin(a) * r; const h = 8 + R(i + 3) * 8; if ([[5, 9], [7, 6], [6, 4.6], [5, 6], [0, 0], [3, -1], [2.2, 1.6]].some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 2.2 + h * 0.3)) continue; const p = snowPine(h, i); p.position.set(x, 0, z); root.add(p); }
    const hit = new THREE.Group(); const hole = new THREE.Mesh(new THREE.CircleGeometry(1.0, 20), toon("#9aa8c0")); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.02; hole.scale.set(1.2, 0.8, 1); hit.add(hole);
    const bare = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), toon("#6a5a46")); for (let i = 0; i < 7; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + R(i) * 0.06), toon("#5a5650")); st.position.set(3.2 + (R(i * 3) - 0.5) * 2.4, 0.05, -1 + (R(i * 5) - 0.5) * 1.4); hit.add(st); } bare.rotation.x = -Math.PI / 2; bare.position.set(3.2, 0.03, -1.0); bare.scale.set(1.3, 0.8, 1); bare.name = "bare"; hit.add(bare); root.add(hit);
    const twig = new THREE.Group(); for (let i = 0; i < 12; i++) { const tw = cyl(0.015, 0.4 + R(i) * 0.4, toon("#3a2c20"), (R(i * 3) - 0.5) * 2, 0.05, (R(i * 5) - 0.5) * 2, 4); tw.rotation.set(Math.PI / 2, R(i) * 3, 0); twig.add(tw); } 
    const a = makeAlkemade(); root.add(a.root);
    const puffs = new Fall(mode === "crash" ? 300 : 120, [6, 8, 6], [0, 4, 0], [0, -1.5, 0], { px: 2.4, color: "#ffffff" }); root.add(puffs.obj); const lamp = new THREE.PointLight("#c8d4ff", 10, 14, 1.5); lamp.position.set(3, 4, 4); root.add(lamp);
    root.add(new THREE.HemisphereLight("#9aaae0", "#5a6a8a", 1.4)); const moon = new THREE.DirectionalLight("#c8d4ff", 1.2); moon.position.set(20, 40, 25); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 120 }); root.add(moon);
    return { root, bg: "#03050c", fog: new THREE.Fog("#141c34", 15, 90), data: { root, a, puffs, hit } }; },
  pose: (t, d) => { const k = sm(t / dur);
    if (mode === "crash") { const land = dur * 0.7; const u = Math.min(1, t / land); const y = lerp(28, 0, u * u);
      if (t < land) { d.a.root.position.set(0, y, 0); d.a.root.rotation.set(t * 1.5, 0, 0.4); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling", t0: 0 }]); }
      else layOn(d.a, t, [{ clip: "Laying", t0: 0 }], { x: 0, z: 0, y: -0.06, yaw: 0.3 }); // pressed a little into the deep snow
      d.puffs.obj.visible = t > land - 0.1; d.puffs.update(t - land);
      return { pos: [5, 2.4, 9], look: [0, lerp(14, 0.6, sm(t / land)), 0], fov: 48 }; }
    layOn(d.a, t, [{ clip: "Laying", t0: 0 }], { x: 0, z: 0, y: -0.06, yaw: 0.3 }); d.puffs.obj.visible = false;
    if (mode === "lying") { const m = 0.3 * Math.max(0, Math.sin(t * 1.6)); d.a.add("LeftForeArm", 0, 0, m); d.a.add("RightArm", 0, 0, -m * 0.6); d.a.add("LeftUpLeg", -m * 0.5, 0, 0); d.a.root.updateMatrixWorld(true);
      const ch = d.a.world("Spine1"); return { pos: L3([ch.x + 2.2, 1.3, ch.z + 1.6], [ch.x + 1.7, 1.0, ch.z + 1.2], k), look: [ch.x - 0.2, 0.1, ch.z], fov: 44 }; }
    if (mode === "stars") { const hd = d.a.world("Head"); return { pos: [hd.x + 0.2, hd.y + 0.55, hd.z + 0.3], look: [hd.x + 4, hd.y + 22, hd.z - 8], fov: 72, roll: 0.1 * Math.sin(t * 0.3) }; }
    return { pos: L3([7, 3.4, 6], [6, 2.6, 4.6], k), look: [2, 0, -0.4], fov: 44 };
  },
});

// ---------------------------------------------------------------- the Germans don't believe him: a small guardroom; the wreck in the snow
type RoomD = { root: THREE.Group; a: Actor; o1: Actor; o2: Actor };
export const interrogation = (dur: number, mode: "doubt" | "shrug"): ShotDef<RoomD> => ({
  build: () => { const root = new THREE.Group(); const wall = toon("#8a8670"), floor = toon("#5a4a38", { map: woodTex([3, 3]) });
    const f = box(6, 0.1, 6, floor, 0, -0.05, 0); f.receiveShadow = true; root.add(f); root.add(box(6, 3, 0.1, wall, 0, 1.5, -3)); root.add(box(0.1, 3, 6, wall, -3, 1.5, 0)); root.add(box(0.1, 3, 6, wall, 3, 1.5, 0)); root.add(box(6, 0.1, 6, toon("#6a6654"), 0, 3.05, 0));
    root.add(box(1.2, 0.9, 0.06, glow("#2a3a6a", 0.8), -1.2, 1.9, -2.94)); root.add(box(1.3, 0.06, 0.1, toon("#3a2a1a"), -1.2, 1.42, -2.9)); // a dark window
    const table = new THREE.Group(); const tw = toon("#5a3e26", { map: woodTex([1, 1]) }); table.add(box(1.4, 0.06, 0.8, tw, 0, 0.76, 0)); for (const [x, z] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) table.add(box(0.06, 0.73, 0.06, tw, x, 0.365, z)); table.position.set(0.3, 0, -0.6); root.add(table);
    table.add(box(0.3, 0.02, 0.22, toon("#e8e2d0"), -0.2, 0.8, 0)); table.add(cyl(0.05, 0.12, toon("#3a3a3a"), 0.4, 0.85, -0.1, 10)); // papers, a mug
    const chair = new THREE.Group(); chair.add(box(0.46, 0.05, 0.46, tw, 0, 0.45, 0)); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) chair.add(box(0.04, 0.45, 0.04, tw, x, 0.225, z)); chair.add(box(0.46, 0.5, 0.04, tw, 0, 0.72, -0.21)); chair.position.set(-0.9, 0, 0.6); chair.rotation.y = 0; root.add(chair);
    const lamp = new THREE.PointLight("#ffd8a0", 18, 8, 1.6); lamp.position.set(0.2, 2.6, 0); root.add(lamp); root.add(cyl(0.18, 0.12, toon("#2a2a2a"), 0.2, 2.75, 0, 12)); root.add(cyl(0.008, 0.4, toon("#111"), 0.2, 2.95, 0, 4));
    root.add(new THREE.HemisphereLight("#c8c0a8", "#3a3024", 0.8));
    const a = makeAlkemade(); const o1 = makeOfficer(); const o2 = makeGermanSoldier(); root.add(a.root, o1.root, o2.root);
    return { root, bg: "#1a1612", data: { root, a, o1, o2 } }; },
  pose: (t, d) => { const k = sm(t / dur);
    d.a.sitOn(t, [{ clip: "Sitting_Idle", t0: 0 }], { top: 0.475, x: -0.9, z: 0.6, rotY: Math.PI, back: 0.02 }, "Sitting_Idle"); // on the chair, facing the officers (toward -z)
    d.o1.root.position.set(0.1, 0, -1.55); d.o1.root.rotation.y = -0.35; d.o1.root.updateMatrixWorld(true); d.o1.pose(t, [{ clip: mode === "doubt" ? "Shaking_Head_No" : "Standing_Arguing", t0: 0 }]); d.o1.plant(0);
    d.o2.root.position.set(1.6, 0, -0.9); d.o2.root.rotation.y = -0.9; d.o2.root.updateMatrixWorld(true); d.o2.pose(t, [{ clip: mode === "doubt" ? "Standing_Idle" : "Shrugging", t0: 0.2 }]); d.o2.plant(0);
    return { pos: L3([-2.4, 1.55, 2.4], [-2.1, 1.5, 2.0], k), look: [0, 1.25, -0.8], fov: 46 }; },
});
type WrD = { root: THREE.Group; o: Actor; s: Actor; harness: THREE.Group };
export const wreck = (dur: number): ShotDef<WrD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#b8c0cc"], [0.4, "#8a94a4"], [1, "#5a6272"]], 600));
    const snow = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon("#dfe6ee")); snow.rotation.x = -Math.PI / 2; snow.receiveShadow = true; root.add(snow);
    for (let i = 0; i < 90; i++) { const a = R(i) * Math.PI * 2, r = 16 + R(i + 9) * 60; const p = snowPine(8 + R(i + 3) * 8, i); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 8); root.add(p); }
    const b = bomber("lancaster"); b.position.set(-3, 0.6, -9); b.rotation.set(0.05, 0.6, 0.18); root.add(b); // the wreck, broken and burnt
    b.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshToonMaterial; if (m?.color && !m.transparent) m.color.multiplyScalar(0.45); });
    for (let i = 0; i < 12; i++) { const c = box(0.4 + R(i), 0.1, 0.3 + R(i + 1) * 0.6, toon("#2a2a26"), (R(i * 3) - 0.5) * 10, 0.05, -4 + (R(i * 5) - 0.5) * 8); c.rotation.y = R(i) * 3; root.add(c); }
    for (let i = 0; i < 5; i++) { const s = cloud(1.2, 40 + i, ["#5a5654", "#6a6664"]); s.position.set(-3 + i * 0.6, 2 + i * 1.6, -9 - i * 0.4); s.scale.setScalar(1 + i * 0.4); root.add(s); } // thin smoke still rising
    const harness = new THREE.Group(); harness.add(box(0.5, 0.06, 0.3, toon("#1e1a16"), 0, 0, 0)); for (const s of [-1, 1]) { const st = box(0.05, 0.02, 0.8, toon("#3a3022"), s * 0.15, 0.03, 0.3); st.rotation.y = s * 0.2; harness.add(st); } harness.add(box(0.12, 0.04, 0.12, toon("#8a8a80"), 0, 0.05, 0.1)); harness.position.set(0.3, 0.04, -1.2); harness.rotation.y = 0.4; root.add(harness); // charred parachute harness
    const lantern = new THREE.PointLight("#ffcc88", 6, 5, 1.6); lantern.position.set(0.9, 0.6, -0.6); root.add(lantern);
    root.add(new THREE.HemisphereLight("#d8e0ee", "#7a8494", 1.3)); const sun = new THREE.DirectionalLight("#e8eef8", 0.9); sun.position.set(-20, 30, 20); sun.castShadow = true; root.add(sun);
    const o = makeOfficer(), s = makeGermanSoldier(); root.add(o.root, s.root);
    return { root, bg: "#8a94a4", fog: new THREE.Fog("#a8b0bc", 20, 110), data: { root, o, s, harness } }; },
  pose: (t, d) => { const k = sm(t / dur);
    d.s.root.position.set(0.85, 0, -1.0); d.s.root.rotation.y = -1.6; d.s.root.updateMatrixWorld(true); d.s.pose(t, [{ clip: "Kneeling_Idle", t0: 0 }]); d.s.rest(0);
    d.o.root.position.set(-0.6, 0, -0.2); d.o.root.rotation.y = 2.2; d.o.root.updateMatrixWorld(true); d.o.pose(t, [{ clip: "Thinking", t0: 0 }]); d.o.plant(0);
    return { pos: L3([2.6, 1.4, 2.6], [2.0, 1.2, 1.8], k), look: [0.1, 0.5, -1.0], fov: 46 }; },
});

// ---------------------------------------------------------------- #2: the B-17 by day over France, flak, the ball turret
const daySky = () => { const root = new THREE.Group(); root.add(skyDome([[0, "#d8dcdc"], [0.3, "#9ab4d0"], [1, "#4a76b0"]], 3000));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), toon("#6a7a5a")); ground.rotation.x = -Math.PI / 2; ground.position.y = -6500; root.add(ground);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(20000, 8000), toon("#4a6a86")); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -6499, -9000); root.add(sea);
  root.add(cloudField(36, 8000, -3200, -2600, 260, 51, ["#f2f4f6", "#e0e6ec", "#cdd5de"]));
  root.add(new THREE.HemisphereLight("#e0ecff", "#7a8a6a", 1.4)); const sun = new THREE.DirectionalLight("#fff2dc", 1.8); sun.position.set(-300, 500, 400); root.add(sun); return root; };
type B17D = { root: THREE.Group; b: THREE.Group; wing: THREE.Group[]; flak: THREE.Group; a?: Actor; smoke: THREE.Group };
const flakField = () => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const p = new THREE.Group(); const c = cloud(2.4, 200 + i, ["#2a2a2a", "#3a3a3a", "#1a1a1a"]); p.add(c); const f = noInk(new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), glow("#ffb050", 3))); f.name = "f"; p.add(f); g.add(p); } return g; };
const flakPose = (g: THREE.Group, t: number, cx: number) => g.children.forEach((p, i) => { const born = (i * 0.37) % 4; const u = ((t - born) % 4 + 4) % 4; p.position.set(cx - 60 + R(i) * 120 - u * 10, -14 + R(i + 3) * 30, -50 + R(i + 5) * 90); p.scale.setScalar(Math.min(1.4, 0.3 + u * 1.2)); (p.getObjectByName("f")!).visible = u < 0.12; });
/** mode: "flak" (formation through flak), "turret" (the ball turret close, him curled inside), "spin" (hit, spinning), "out" (he tumbles out) */
export const b17Day = (dur: number, mode: "flak" | "turret" | "spin" | "out", hitAt = 0): ShotDef<B17D> => ({
  build: () => { const root = daySky(); const b = bomber("b17"); root.add(b); glassUp(b, mode === "turret" ? 0.25 : 0.85);
    const wing: THREE.Group[] = []; if (mode === "flak") for (const [x, y, z] of [[-30, 6, -40], [-50, -4, 35], [25, 10, -70]] as number[][]) { const w = bomber("b17"); w.position.set(x, y, z); root.add(w); wing.push(w); }
    const flak = flakField(); root.add(flak);
    const smoke = new THREE.Group(); for (let i = 0; i < 16; i++) smoke.add(cloud(1.2 + i * 0.25, 120 + i, ["#2a2626", "#3a3434", "#4a4444"])); root.add(smoke);
    const a = mode === "turret" || mode === "out" ? makeMagee() : undefined; if (a) root.add(a.root);
    return { root, bg: "#7aa0c8", fog: new THREE.Fog("#c8d4e0", 2500, 16000), data: { root, b, wing, flak, a, smoke } }; },
  pose: (t, d) => { const k = sm(t / dur); const x = t * 50; const hit = t >= hitAt && (mode === "spin" || mode === "out");
    d.b.position.set(x, hit ? -2 * (t - hitAt) ** 2 : 0.5 * Math.sin(t), 0); d.b.rotation.set(hit ? (t - hitAt) * 1.2 : 0.02 * Math.sin(t * 1.3), 0, hit ? -0.4 - (t - hitAt) * 0.25 : 0); d.b.updateMatrixWorld(true);
    d.wing.forEach((w, i) => { w.position.x = x + [-30, -50, 25][i]; w.updateMatrixWorld(true); }); flakPose(d.flak, t, x);
    d.smoke.visible = hit; d.smoke.children.forEach((c, i) => { const u = ((t - hitAt) * 1.5 + i * 0.3) % 5; const p = new THREE.Vector3(2, 0, 5).applyMatrix4(d.b.matrixWorld); c.position.set(p.x - u * 12, p.y + u * 1.2, p.z); c.scale.setScalar(0.5 + u * 0.4); });
    if (d.a && mode === "turret") { // curled up inside the ball under the belly: knees up, guns between his feet
      const tur = d.b.getObjectByName("turret")!; const c = new THREE.Vector3(); tur.getWorldPosition(c); d.a.root.position.set(0, 0, 0); d.a.root.rotation.set(0, -Math.PI / 2, 0); d.a.root.updateMatrixWorld(true); d.a.root.scale.setScalar(0.8); d.a.root.rotateX(-1.05); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Seated_Idle", t0: 0 }]); d.a.add("Spine", 0.35); d.a.add("Neck", 0.3); d.a.add("LeftArm", 0, 0, 0.5); d.a.add("RightArm", 0, 0, -0.5); d.a.root.updateMatrixWorld(true);
      const hp = d.a.world("Spine1"); d.a.root.position.set(c.x - hp.x, c.y - hp.y, c.z - hp.z); d.a.root.updateMatrixWorld(true);
      return { pos: L3([c.x + 0.4, c.y - 0.45, c.z + 2.6], [c.x + 0.3, c.y - 0.35, c.z + 2.1], k), look: [c.x, c.y, c.z], fov: 46, far: 12000 }; }
    if (d.a && mode === "out") { const u = Math.max(0, t - hitAt - 0.6); d.a.root.visible = u > 0; const p0 = new THREE.Vector3(-1, -1.6, 0).applyMatrix4(d.b.matrixWorld); d.a.root.position.set(p0.x - u * 14, p0.y - 4.9 * u * u - u * 4, p0.z + u * 9); d.a.root.rotation.set(u * 2, u, 0.5); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling", t0: 0 }]); const hp = d.a.world("Hips");
      return { pos: [hp.x + 1.5, hp.y - 1.2, hp.z + 5.5], look: [hp.x - 0.5, hp.y + 1.6, hp.z], fov: 58, far: 12000 }; }
    if (mode === "spin") return { pos: [x + 40, 10, 70], look: [x, d.b.position.y, 0], fov: 40, far: 12000 };
    return { pos: L3([x - 70, 18, 90], [x - 40, 12, 80], k), look: [x - 10, 0, 0], fov: 40, far: 12000 };
  },
});
/** Magee falling, passed out: limp, the city and the sea far below */
export const dayFall = (dur: number): ShotDef<{ root: THREE.Group; a: Actor }> => ({
  build: () => { const root = daySky(); const a = makeMagee(); root.add(a.root); return { root, bg: "#7aa0c8", fog: new THREE.Fog("#c8d4e0", 2500, 16000), data: { root, a } }; },
  pose: (t, d) => { const y = -3000 - t * 50; d.a.root.position.set(0, y, 0); d.a.root.rotation.set(0.3 + t * 0.25, t * 0.3, 0.2); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling_Idle", t0: 0 }]); d.a.add("Neck", 0.5); d.a.add("Head", 0.3); d.a.root.updateMatrixWorld(true);
    const hd = d.a.world("Head"); return { pos: [hd.x + 2, hd.y + 1.4, hd.z + 2.6], look: [hd.x, hd.y - 0.6, hd.z], fov: 46, far: 12000 }; },
});

// ---------------------------------------------------------------- the Saint-Nazaire station: glass roof on iron trusses
type StD = { root: THREE.Group; a: Actor; shards: Fall; hole: THREE.Mesh; soldiers: Actor[]; dust: Fall };
const station = (root: THREE.Group) => {
  const iron = toon("#3a3e42"), stone = toon("#c8bca4"), floor = toon("#8a8478");
  const f = box(40, 0.2, 16, floor, 0, -0.1, 0); f.receiveShadow = true; root.add(f); root.add(box(40, 1.0, 2.6, toon("#9a9284"), 0, 0.5, -6.5)); // platform
  for (const z of [-4.4, -3.0]) root.add(box(40, 0.12, 0.1, toon("#6a6a6a"), 0, 0.06, z)); // rails
  for (let x = -19; x <= 19; x += 1.2) root.add(box(0.2, 0.06, 2.4, toon("#4a3a2a"), x, 0.03, -3.7));
  root.add(box(40, 8, 0.4, stone, 0, 4, -8)); root.add(box(40, 8, 0.4, stone, 0, 4, 8)); for (let x = -16; x <= 16; x += 4) { root.add(box(2, 3.2, 0.1, toon("#2a3040"), x, 4.6, -7.75)); root.add(box(2.2, 0.15, 0.2, stone, x, 3, -7.7)); }
  for (let x = -18; x <= 18; x += 3) { root.add(box(0.3, 8, 0.3, iron, x, 4, -7.6)); root.add(box(0.3, 8, 0.3, iron, x, 4, 7.6)); // columns and arched trusses
    for (let i = 0; i < 12; i++) { const a0 = (i / 12) * Math.PI, a1 = ((i + 1) / 12) * Math.PI; const p0 = new THREE.Vector3(x, 8 + Math.sin(a0) * 3, -Math.cos(a0) * 7.8), p1 = new THREE.Vector3(x, 8 + Math.sin(a1) * 3, -Math.cos(a1) * 7.8); const m = cyl(0.08, p0.distanceTo(p1), iron, 0, 0, 0, 5); m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); root.add(m); } }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 40, 24, 1, true, 0, Math.PI), new THREE.MeshToonMaterial({ color: "#a8c4d4", transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); glass.rotation.z = Math.PI / 2; glass.scale.set(3 / 7.8, 1, 1); glass.position.y = 8; root.add(noInk(glass));
  root.add(box(0.8, 0.8, 0.1, toon("#f2ece0"), 0, 6.2, -7.75)); root.add(cyl(0.02, 0.3, toon("#111"), 0, 6.25, -7.68, 4)); // the station clock
  for (const x of [-8, 6]) { const bench = new THREE.Group(); bench.add(box(1.8, 0.06, 0.45, toon("#6a4a2a"), 0, 1.45, 0)); bench.add(box(1.8, 0.4, 0.06, toon("#6a4a2a"), 0, 1.7, -0.2)); bench.position.set(x, 0, -6.2); root.add(bench); }
};
export const stationRoof = (dur: number, mode: "through" | "floor" | "soldiers", breakAt = 0): ShotDef<StD> => ({
  build: () => { const root = new THREE.Group(); station(root); root.add(skyDome([[0, "#e0e4e6"], [0.4, "#a8bcd0"], [1, "#6a8cb8"]], 300));
    root.add(new THREE.HemisphereLight("#e8eef6", "#6a645a", 1.3)); const sun = new THREE.DirectionalLight("#fff0d8", 1.6); sun.position.set(-10, 30, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 80 }); root.add(sun);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.4, 9), new THREE.MeshBasicMaterial({ color: "#dfe8f0" })); hole.position.set(0.5, 10.9, 0.6); hole.rotation.x = -Math.PI / 2; hole.visible = false; root.add(noInk(hole));
    const shards = new Fall(mode === "through" ? 160 : 60, [3, 11, 3], [0.5, 5.5, 0.6], [0, -9, 0], { px: 3.5, color: "#f2fbff" }); root.add(shards.obj);
    const floorGlass = new THREE.Group(); for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + R(i) * 0.08), toon("#d6e8f2", { transparent: true, opacity: 0.85 })); s.position.set(0.5 + (R(i * 3) - 0.5) * 3.2, 0.02, 0.6 + (R(i * 7) - 0.5) * 2.6); s.rotation.set(R(i), R(i + 1), R(i + 2)); floorGlass.add(s); } floorGlass.visible = mode !== "through"; root.add(floorGlass);
    const dust = new Fall(80, [4, 10, 4], [0.5, 5, 0.6], [0, -0.4, 0], { px: 2, color: "#f4f0e6" }); root.add(dust.obj);
    const a = makeMagee(); root.add(a.root); const soldiers = mode === "soldiers" ? [makeGermanSoldier(), makeGermanSoldier()] : []; soldiers.forEach((s) => root.add(s.root));
    return { root, bg: "#a8bcd0", fog: new THREE.Fog("#c8ccd0", 30, 120), data: { root, a, shards, hole, soldiers, dust } }; },
  pose: (t, d) => { const k = sm(t / dur);
    if (mode === "through") { const u = t - breakAt; const y = u < 0 ? 11 - u * 30 : Math.max(0, 11 - u * 26); d.hole.visible = u > 0;
      if (y > 0.05) { d.a.root.position.set(0.5, y, 0.6); d.a.root.rotation.set(1.2 + t, 0.2, 0.3); d.a.root.updateMatrixWorld(true); d.a.pose(t, [{ clip: "Falling", t0: 0 }]); } else layOn(d.a, t, [{ clip: "Laying", t0: 0 }], { x: 0.5, z: 0.6, y: 0, yaw: 1.2 });
      d.shards.obj.visible = u > 0; d.shards.update(Math.max(0, u)); d.dust.update(t);
      return { pos: [5.5, 1.7, 7.5], look: [0.5, lerp(8, 1.2, sm(u / 0.5)), 0.6], fov: 58, far: 400 }; }
    d.hole.visible = true; d.shards.obj.visible = false; d.dust.update(t); layOn(d.a, t, [{ clip: "Laying", t0: 0 }], { x: 0.5, z: 0.6, y: 0, yaw: 1.2 });
    if (mode === "soldiers") { const paths = [[new THREE.Vector3(-12, 0, 5), new THREE.Vector3(-1.6, 0, 1.8)], [new THREE.Vector3(12, 0, 4), new THREE.Vector3(2.4, 0, 1.6)]];
      d.soldiers.forEach((s, i) => s.travel(t, { clip: "Running", path: paths[i], t0: -0.4 + i * 0.5, stop: "Kneeling_Idle", face: Math.atan2(0.5 - paths[i][1].x, 0.6 - paths[i][1].z) }));
      return { pos: L3([6.5, 3.4, 6.8], [5.6, 3.0, 6.2], k), look: [0, 0.6, 0.6], fov: 58, far: 400 }; }
    return { pos: L3([0.5, 4.2, 3.6], [0.5, 3.2, 2.9], k), look: [0.5, 0, 0.6], fov: 46, far: 400 };
  },
});

// ---------------------------------------------------------------- the hospital: a patient in bed, a doctor at his side (#2 and #1)
type HD = { root: THREE.Group; p: Actor; doc: Actor; doc2?: Actor };
export const BED = { x: 0, z: 0, top: 0.62 };
export const hospital = (dur: number, o: { patient: "magee" | "vesna"; two?: boolean; close?: boolean }): ShotDef<HD> => ({
  build: () => { const root = new THREE.Group(); const wall = toon("#cfdcd2"), floor = toon("#b8b4a8");
    const f = box(8, 0.1, 7, floor, 0, -0.05, 0); f.receiveShadow = true; root.add(f); root.add(box(8, 3.2, 0.1, wall, 0, 1.6, -2.4)); root.add(box(0.1, 3.2, 7, wall, -3.6, 1.6, 0)); root.add(box(8, 1.0, 0.11, toon("#a8bcae"), 0, 0.5, -2.36));
    root.add(box(1.4, 1.3, 0.06, glow("#e8f0f8", 1.1), 1.8, 1.9, -2.33)); root.add(box(1.5, 0.08, 0.12, toon("#f2f2ee"), 1.8, 1.22, -2.3)); root.add(box(0.06, 1.3, 0.08, toon("#f2f2ee"), 1.8, 1.9, -2.3));
    const bed = new THREE.Group(); const fr = toon("#e8e8e4"), sheet = toon("#f6f6f2"); bed.add(box(2.1, 0.18, 0.95, sheet, 0, 0.53, 0)); bed.add(box(0.5, 0.1, 0.6, toon("#ffffff"), -0.75, 0.67, 0)); // mattress, pillow
    for (const x of [-1.05, 1.05]) { bed.add(box(0.05, x < 0 ? 1.1 : 0.8, 0.95, fr, x, x < 0 ? 0.55 : 0.4, 0)); } for (const [x, z] of [[-1.0, -0.45], [1.0, -0.45], [-1.0, 0.45], [1.0, 0.45]]) bed.add(box(0.05, 0.44, 0.05, fr, x, 0.22, z));
    bed.position.set(BED.x, 0, BED.z); root.add(bed);
    const blanket = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.44, 6, 16), toon(o.patient === "magee" ? "#c8c2b0" : "#d8d0c0")); blanket.rotation.z = Math.PI / 2; blanket.scale.set(0.3, 1, 1.12); blanket.position.set(0.3, 0.7, 0); blanket.castShadow = true; blanket.name = "blanket"; root.add(blanket); // a soft, rounded blanket over the legs
    const stand = new THREE.Group(); stand.add(cyl(0.02, 1.8, toon("#9a9a9a"), 0, 0.9, 0, 6)); stand.add(box(0.12, 0.2, 0.05, toon("#e8f0f4", { transparent: true, opacity: 0.8 }), 0.08, 1.65, 0)); stand.position.set(-1.0, 0, -0.85); root.add(stand); // a drip stand
    root.add(box(0.5, 0.6, 0.4, toon("#c8c8c0"), -1.6, 0.3, -0.9)); root.add(cyl(0.04, 0.14, toon("#e8e0d0"), -1.6, 0.67, -0.9, 8)); // a bedside cabinet with a glass
    root.add(new THREE.HemisphereLight("#f2f6f8", "#8a8478", 1.4)); const sun = new THREE.DirectionalLight("#fff6e8", 1.2); sun.position.set(2, 4, 3); sun.castShadow = true; root.add(sun);
    const p = new Actor(o.patient === "magee" ? "Joe" : "Louise", { height: o.patient === "magee" ? 1.78 : 1.68, paint: o.patient === "vesna" ? [{ match: /Suit|Shirt/, color: "#e8e8f0" }, { match: /Pants/, color: "#e8e8f0" }, { match: /Heels/, hide: true }] : [{ match: /Suit|Shirt|Pants|Tie|Belt/, color: "#c8d4e0" }, { match: /Shoes/, color: "#d8d0c0" }] });
    const doc = makeDoctor(); root.add(p.root, doc.root); const doc2 = o.two ? new Actor("Martha", { height: 1.65, paint: [{ match: /Shirt|Suit|Jacket/, color: "#f2f2ee" }, { match: /Pants/, color: "#e0e0da" }] }) : undefined; if (doc2) root.add(doc2.root);
    return { root, bg: "#cfdcd2", data: { root, p, doc, doc2 } }; },
  pose: (t, d) => { const k = sm(t / dur);
    layOn(d.p, t, [{ clip: "Laying", t0: 0 }], { x: BED.x + 0.05, z: BED.z, y: BED.top, yaw: -Math.PI / 2 }); // head on the pillow end (-x)
    d.doc.root.position.set(0.2, 0, 1.05); d.doc.root.rotation.y = Math.PI; d.doc.root.updateMatrixWorld(true); d.doc.pose(t, [{ clip: "Thinking", t0: 0 }]); d.doc.plant(0);
    if (d.doc2) { d.doc2.root.position.set(-0.9, 0, 1.0); d.doc2.root.rotation.y = Math.PI - 0.4; d.doc2.root.updateMatrixWorld(true); d.doc2.pose(t, [{ clip: "Standing_Idle", t0: 0 }]); d.doc2.plant(0); }
    const hd = d.p.world("Head");
    if (o.close) { d.doc.root.visible = false; if (d.doc2) d.doc2.root.visible = false; // a close-up of her face and shoulders: nobody stands between her and the camera
      return { pos: L3([hd.x + 0.5, hd.y + 0.85, hd.z + 0.7], [hd.x + 0.4, hd.y + 0.75, hd.z + 0.58], k), look: [hd.x - 0.02, hd.y - 0.1, hd.z - 0.02], fov: 42 }; }
    return { pos: L3([3.2, 1.9, 1.2], [2.8, 1.8, 0.9], k), look: [-0.5, 0.8, 0.1], fov: 46 };
  },
});

// ---------------------------------------------------------------- the memorial in Saint-Nazaire: a stone in a town square, flowers, people passing
type MD = { root: THREE.Group; ps: Actor[] };
export const memorial = (dur: number): ShotDef<MD> => ({
  build: () => { const root = new THREE.Group(); root.add(skyDome([[0, "#f0e8d8"], [0.3, "#b8cce0"], [1, "#6a96c8"]], 400));
    const g = box(80, 0.1, 80, toon("#b8b0a0"), 0, -0.05, 0); g.receiveShadow = true; root.add(g);
    for (let x = -30; x <= 30; x += 2) for (let z = -30; z <= 30; z += 2) if ((x + z) % 4 === 0) root.add(box(1.96, 0.012, 1.96, toon("#aaa292"), x, 0.006, z)); // paving
    const cols = ["#e8dcc4", "#d8c8a8", "#c8d0d8", "#e0d4c0", "#d0c0a0"]; for (let i = 0; i < 9; i++) { const h = 7 + R(i) * 4; const b = new THREE.Group(); b.add(box(6, h, 5, toon(cols[i % 5]), 0, h / 2, 0)); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { b.add(box(0.9, 1.3, 0.06, toon("#3a4656"), -1.8 + c * 1.8, 1.9 + r * 2.4, 2.52)); b.add(box(0.3, 1.3, 0.05, toon("#4a6a8a"), -2.4 + c * 1.8, 1.9 + r * 2.4, 2.53)); b.add(box(0.3, 1.3, 0.05, toon("#4a6a8a"), -1.2 + c * 1.8, 1.9 + r * 2.4, 2.53)); }
      const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.2, 4), toon("#5a5a64")); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; rf.position.y = h + 1.1; b.add(rf); b.position.set(-24 + i * 6, 0, -14); root.add(b); }
    for (const x of [-10, 10]) { const tr = new THREE.Group(); tr.add(cyl(0.2, 3, toon("#5a4434"), 0, 1.5, 0, 7)); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), toon("#5e7a44")); cr.position.y = 4.4; tr.add(cr); tr.position.set(x, 0, -6); root.add(tr); }
    for (const x of [-6, 6]) { root.add(cyl(0.06, 3.6, toon("#2a2e30"), x, 1.8, -3, 6)); root.add(box(0.3, 0.4, 0.3, glow("#fff0c8", 0.9), x, 3.7, -3)); } // lamp posts
    const mon = new THREE.Group(); const st = toon("#a8a49a"); mon.add(box(2.4, 0.3, 1.6, st, 0, 0.15, 0)); mon.add(box(1.8, 0.3, 1.2, st, 0, 0.45, 0)); mon.add(box(1.2, 2.2, 0.7, st, 0, 1.7, 0));
    mon.add(box(0.8, 0.6, 0.04, toon("#7a6038"), 0, 1.9, 0.37)); for (let i = 0; i < 4; i++) mon.add(box(0.6 - i * 0.08, 0.04, 0.01, toon("#d8c088"), 0, 2.08 - i * 0.12, 0.395)); root.add(mon); // a bronze plaque (no invented wording)
    for (let i = 0; i < 26; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), toon(["#e83a3a", "#f2f2f2", "#3a5ac8", "#f2c83a"][i % 4])); fl.position.set(-0.9 + (i % 13) * 0.15, 0.36, 0.7 + Math.floor(i / 13) * 0.14); root.add(fl); }
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), toon("#3a6a3a")); wreath.position.set(0, 0.95, 0.42); root.add(wreath);
    root.add(new THREE.HemisphereLight("#f2f4f8", "#8a8478", 1.3)); const sun = new THREE.DirectionalLight("#fff0d8", 1.8); sun.position.set(-15, 20, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 80 }); root.add(sun);
    const ps = [new Actor("Leonard", { height: 1.78 }), new Actor("Martha", { height: 1.66 })]; ps.forEach((p) => root.add(p.root));
    return { root, bg: "#b8cce0", fog: new THREE.Fog("#d8dce0", 40, 140), data: { root, ps } }; },
  pose: (t, d) => { const k = sm(t / dur);
    d.ps[0].travel(t, { clip: "Walking", path: [new THREE.Vector3(-14, 0, 6), new THREE.Vector3(-1.6, 0, 2.6)], t0: -6, stop: "Standing_Idle", face: Math.PI * 0.9 });
    d.ps[1].travel(t, { clip: "Female_Walk_Female", path: [new THREE.Vector3(14, 0, 7), new THREE.Vector3(9, 0, 4), new THREE.Vector3(1.4, 0, 2.5)], t0: -1, stop: "Standing_Idle", face: Math.PI * 1.1 });
    return { pos: L3([3.6, 1.6, 7.5], [2.6, 1.5, 6.0], k), look: [0, 1.4, 0], fov: 44 }; },
});
