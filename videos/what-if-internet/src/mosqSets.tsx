// Props for the owner's "How to Stop Mosquitoes at Night" Short: cartoon mosquitoes (big enough to read on a phone),
// a swarm that follows a target, breath puffs, wind streaks, music notes.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { softTex } from "./caveSets";

type V3 = [number, number, number];
const legMat = new THREE.MeshStandardMaterial({ color: "#1d1a18", roughness: 0.6 });
/** one mosquito, facing +z, wings flapping; k = size (1 ≈ 25 cm, cartoon scale so it reads in a wide shot) */
export const Mosquito: React.FC<{ p: V3; rot?: number; k?: number; f: number; tilt?: number }> = ({ p, rot = 0, k = 1, f, tilt = 0 }) => {
  const flap = Math.sin(f * 2.6) * 0.9;
  return <group position={p} rotation={[tilt, rot, 0]} scale={k * 0.25}>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.35]}><capsuleGeometry args={[0.13, 0.7, 4, 10]} /><meshStandardMaterial color="#5a4632" roughness={0.6} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.01, -0.15 - i * 0.22]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.135, 0.02, 4, 12]} /><meshStandardMaterial color="#e9e2d0" /></mesh>)}
    <mesh position={[0, 0.03, 0.2]}><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color="#3a2c20" roughness={0.5} /></mesh>
    <mesh position={[0, 0.06, 0.42]}><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color="#2a1f16" /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.07, 0.11, 0.5]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#c0262b" /></mesh>)}
    <mesh position={[0, 0.0, 0.75]} rotation={[Math.PI / 2 + 0.25, 0, 0]}><cylinderGeometry args={[0.012, 0.02, 0.5, 5]} /><meshStandardMaterial color="#1d1a18" /></mesh>
    {[-1, 1].map((s) => [0, 1, 2].map((i) => <mesh key={`${s}${i}`} material={legMat} position={[s * 0.28, -0.12, 0.25 - i * 0.18]} rotation={[0.2 * (i - 1), 0, s * 1.1]}><cylinderGeometry args={[0.012, 0.012, 0.65, 4]} /></mesh>))}
    {[-1, 1].map((s) => <group key={s} position={[s * 0.08, 0.14, 0.15]} rotation={[0, 0, s * (0.35 + flap)]}>
      <mesh position={[s * 0.42, 0, -0.15]} rotation={[-Math.PI / 2, 0, s * 0.3]}><circleGeometry args={[0.42, 14]} /><meshStandardMaterial color="#dfeeff" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} /></mesh></group>)}
  </group>; };
/** deterministic wobbly flight around a centre (weak fliers: they bob and drift) */
export const swarmPos = (i: number, f: number, c: V3, r = 1, speed = 1): V3 => {
  const a = i * 2.399 + f * 0.05 * speed, b = i * 1.7 + f * 0.037 * speed;
  return [c[0] + r * (Math.cos(a) + 0.35 * Math.sin(b * 2.3)), c[1] + r * 0.45 * Math.sin(b) + 0.06 * Math.sin(f * 0.9 + i), c[2] + r * (Math.sin(a) * 0.8 + 0.3 * Math.cos(b * 1.7))];
};
/** a swarm: n mosquitoes circling c. blow: 0..1 pushes them along `dir` (wind) and makes them tumble */
export const Swarm: React.FC<{ n: number; c: V3; r?: number; k?: number; s?: number; blow?: number; dir?: V3; speed?: number }> = ({ n, c, r = 1, k = 1, s = 0, blow = 0, dir = [0, 0, -1], speed = 1 }) => {
  const f = useCurrentFrame() + s;
  return <group>{Array.from({ length: n }, (_, i) => { const p = swarmPos(i, f, c, r, speed); const q = swarmPos(i, f + 1, c, r, speed);
    const push = blow * (6 + (i % 5)); const pp: V3 = [p[0] + dir[0] * push, p[1] + dir[1] * push + 0.4 * blow * Math.sin(i), p[2] + dir[2] * push];
    return <Mosquito key={i} p={pp} rot={Math.atan2(q[0] - p[0], q[2] - p[2])} k={k} f={f + i * 3} tilt={blow * (f * 0.4 + i)} />; })}</group>; };
/** breath puffs rising from a mouth (the trail they follow) */
export const Breath: React.FC<{ p: V3; s?: number; dir?: V3 }> = ({ p, s = 0, dir = [0.2, 0.6, 0.3] }) => { const f = useCurrentFrame() + s;
  return <group position={p}>{Array.from({ length: 8 }, (_, i) => { const t = ((f * 0.018 + i / 8) % 1);
    return <sprite key={i} position={[dir[0] * t * 3, dir[1] * t * 3, dir[2] * t * 3]} scale={[0.25 + t * 0.9, 0.25 + t * 0.9, 1]}><spriteMaterial map={softTex()} color="#cfe6ff" transparent opacity={0.35 * (1 - t)} depthWrite={false} /></sprite>; })}</group>; };
/** wind streaks blowing along dir from a fan */
export const Wind: React.FC<{ from: V3; dir: V3; s?: number; len?: number; n?: number }> = ({ from, dir, s = 0, len = 5, n = 18 }) => { const f = useCurrentFrame() + s;
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...dir).normalize()), [dir]);
  return <group position={from} quaternion={q}>{Array.from({ length: n }, (_, i) => { const t = ((f * 0.06 + i * 0.137) % 1);
    return <mesh key={i} position={[t * len, ((i * 0.618) % 1 - 0.5) * 1.6, ((i * 0.37) % 1 - 0.5) * 1.6]}><planeGeometry args={[0.7, 0.025]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5 * Math.sin(t * Math.PI)} depthWrite={false} side={THREE.DoubleSide} /></mesh>; })}</group>; };
/** floating music notes (the mosquito band) */
export const Notes: React.FC<{ c: V3; s?: number }> = ({ c, s = 0 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d")!; x.fillStyle = "#ffd23f"; x.font = "bold 110px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("♪", 64, 70); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return <group position={c}>{Array.from({ length: 6 }, (_, i) => { const t = ((f * 0.025 + i / 6) % 1);
    return <sprite key={i} position={[Math.sin(i * 2 + f * 0.05) * 0.6, t * 1.6, Math.cos(i * 3) * 0.4]} scale={[0.35, 0.35, 1]}><spriteMaterial map={tex} transparent opacity={Math.sin(t * Math.PI)} depthWrite={false} /></sprite>; })}</group>; };
