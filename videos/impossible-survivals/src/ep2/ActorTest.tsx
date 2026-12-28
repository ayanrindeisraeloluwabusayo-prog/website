// Contact sheet of moves on a character (to choose moves for the upgraded sample)
import { makeRankin } from "./rankinSets";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { Shot, ShotDef } from "../w/stage";
import { Actor, useActorsReady } from "../w/actor";
import { toon } from "../w/kit3d";

export const TEST_CLIPS = ["Sleeping_Idle", "Waking", "Hit_Reaction", "Terrified", "Surprised", "Stunned", "Sitting_Rubbing_Arm", "Lying_Down", "Getting_Up", "Seated_Idle", "Sitting_Idle", "Looking_Around"];
const def = (char: string, clip: string, k: number): ShotDef<{ a: Actor }> => ({
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#d8e4ff", "#3a2a22", 1.1));
    const sun = new THREE.DirectionalLight("#ffe2b8", 2.4); sun.position.set(-3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); root.add(sun);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), toon("#8a6a4a")); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), toon("#c8b48a")); wall.position.set(0, 4, -2.5); wall.receiveShadow = true; root.add(wall);
    const a = new Actor(char, { height: 1.7 }); root.add(a.root); a.meshes.forEach((m) => console.log("MESH", m.name, (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.name + ":" + !!(x as THREE.MeshToonMaterial).map).join(",")));
    return { root, bg: "#1a1410", data: { a } };
  },
  pose: (_t, { a }) => { a.pose(a.duration(clip) * k, [{ clip, t0: 0 }]);
    const hd = a.world("Head"); return { pos: [hd.x + 0.5, hd.y + 0.1, hd.z + 1.6], look: [hd.x, hd.y - 0.25, hd.z], fov: 30 }; },
});
export const ActorTest: React.FC = () => {
  const { char = "Michelle" } = getInputProps() as { char?: string };
  const ok = useActorsReady([char, "Aj"], TEST_CLIPS); const f = useCurrentFrame();
  if (!ok) return null;
  const clip = TEST_CLIPS[Math.floor(f / 3) % TEST_CLIPS.length]; const k = [0.1, 0.5, 0.9][f % 3];
  return <AbsoluteFill><Shot key={f} def={def(char, clip, k)} />
    <div style={{ position: "absolute", left: 20, top: 14, color: "#fff", font: "bold 40px Poppins", textShadow: "0 0 8px #000" }}>{clip} {k}</div></AbsoluteFill>;
};

// Cast sheet: one character per frame, full body, 3/4 front, in the channel's look (to cast the people of each story)
export const CAST = ["Leonard", "Jones", "Martha", "Joe", "Steve", "David", "Kate", "Jody", "Racer", "Brian", "Josh", "Bryce", "Brady", "Jennifer", "Claire", "Sophie", "Peasant_Man", "Swat_Guy", "Remy", "Adam", "Louise", "Megan", "Olivia", "Abe", "James", "Lewis", "Pete", "Alex", "Drake", "Shannon", "Ortiz", "Roth"];
const castDef = (char: string, clip = "Standing_Idle", ct = 1): ShotDef<{ a: Actor }> => ({
  build: () => {
    const root = new THREE.Group();
    root.add(new THREE.HemisphereLight("#d8e4ff", "#3a2a22", 1.1));
    const sun = new THREE.DirectionalLight("#ffe2b8", 2.4); sun.position.set(-3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); root.add(sun);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), toon("#8a6a4a")); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), toon("#c8b48a")); wall.position.set(0, 4, -2.5); wall.receiveShadow = true; root.add(wall);
    const a = char === "Racer" ? makeRankin() : new Actor(char, { height: 1.75 }); a.root.rotation.y = 0.4; root.add(a.root);
    a.meshes.forEach((m) => console.log("MESH", char, m.name, (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.name).join(",")));
    return { root, bg: "#1a1410", data: { a } };
  },
  pose: (_t, { a }) => { a.pose(ct, [{ clip, t0: 0 }]); a.plant(0); return { pos: [0.3, 1.1, 3.6], look: [0, 0.92, 0], fov: 34 }; },
});
export const CastSheet: React.FC = () => {
  const { chars = CAST, clips = ["Standing_Idle"] } = getInputProps() as { chars?: string[]; clips?: string[] };
  const ok = useActorsReady([...chars, "Aj"], clips); const f = useCurrentFrame();
  if (!ok) return null; const c = chars[f % chars.length]; const cl = clips[Math.floor(f / chars.length) % clips.length];
  return <AbsoluteFill><Shot key={f} def={castDef(c, cl, 1.2)} />
    <div style={{ position: "absolute", left: 16, top: 10, color: "#fff", font: "bold 44px Poppins", textShadow: "0 0 8px #000" }}>{c} {clips.length > 1 ? cl : ""}</div></AbsoluteFill>;
};
