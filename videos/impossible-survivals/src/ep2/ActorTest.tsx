// Contact sheet of moves on a character (to choose moves for the upgraded sample)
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
