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

// ---------------- full-Short props ----------------
/** loud generator: rings of sound spreading out */
export const SoundRings: React.FC<{ p: V3; s?: number; n?: number }> = ({ p, s = 0, n = 4 }) => { const f = useCurrentFrame() + s;
  return <group position={p}>{Array.from({ length: n }, (_, i) => { const t = ((f * 0.03 + i / n) % 1);
    return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.2 + t * 0.6, 0]}><ringGeometry args={[0.6 + t * 9, 0.75 + t * 9, 40]} /><meshBasicMaterial color="#ffe08a" transparent opacity={0.55 * (1 - t)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>; })}</group>; };
/** a foam mattress (carried or on the floor) */
export const Mattress: React.FC<{ p: V3; rot?: number; up?: boolean; c?: string }> = ({ p, rot = 0, up, c = "#e8e0f0" }) => <group position={p} rotation={[up ? Math.PI / 2 - 0.2 : 0, rot, 0]}>
  <mesh castShadow receiveShadow><boxGeometry args={[1.5, 0.28, 3.2]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>
  <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 3.1]} /><meshStandardMaterial color="#c9b6e0" roughness={0.95} transparent opacity={0.5} /></mesh></group>;
/** the whole mosquito population of Lagos: thousands of specks in a living cloud */
export const SwarmCloud: React.FC<{ c: V3; r?: number; n?: number; s?: number; squash?: number }> = ({ c, r = 6, n = 1400, s = 0, squash = 0.5 }) => { const f = useCurrentFrame() + s;
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 5, 4), new THREE.MeshBasicMaterial({ color: "#9a8a72" }), n); m.frustumCulled = false; return m; }, [n]);
  const d = useMemo(() => new THREE.Object3D(), []);
  for (let i = 0; i < n; i++) { const u = (i * 0.618) % 1, v = (i * 0.414) % 1, w = (i * 0.7071) % 1; const a = u * Math.PI * 2 + f * 0.03 * (0.5 + v), rr = r * Math.cbrt(w);
    d.position.set(c[0] + rr * Math.cos(a) + 0.3 * Math.sin(f * 0.4 + i), c[1] + (v - 0.5) * r * squash * 2 + 0.2 * Math.sin(f * 0.5 + i * 1.3), c[2] + rr * Math.sin(a) * 0.7);
    d.scale.set(1.6, 0.8, 0.8); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />; };
/** "breaking news" TV screen (our own made-up channel) */
export const NewsTV: React.FC<{ s?: number }> = ({ s = 0 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 576; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; const g = x.createLinearGradient(0, 0, 0, 576); g.addColorStop(0, "#0b2a5b"); g.addColorStop(1, "#06152e"); x.fillStyle = g; x.fillRect(0, 0, 1024, 576);
  // a simple map of two streets and the cloud moving between them
  x.fillStyle = "#1c3b6e"; x.fillRect(80, 90, 560, 330); x.fillStyle = "#43597e"; x.fillRect(80, 240, 560, 30);
  for (let i = 0; i < 6; i++) { x.fillStyle = "#2d4f86"; x.fillRect(100 + i * 90, 120, 60, 80); x.fillRect(100 + i * 90, 310, 60, 80); }
  const cx = 360 + 120 * Math.sin((f - s) * 0.12); x.fillStyle = "rgba(10,8,6,0.85)"; for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(cx + 70 * Math.cos(i * 2.4) * ((i * 0.618) % 1), 255 + 55 * Math.sin(i * 1.7) * ((i * 0.37) % 1), 3, 0, Math.PI * 2); x.fill(); }
  x.strokeStyle = "#ffd23f"; x.lineWidth = 8; x.beginPath(); x.moveTo(cx - 120, 205); x.lineTo(cx + 120, 205); x.stroke(); x.beginPath(); x.moveTo(cx + 100, 190); x.lineTo(cx + 125, 205); x.lineTo(cx + 100, 220); x.stroke();
  x.fillStyle = "#e3262f"; x.fillRect(660, 90, 300, 60); x.fillStyle = "#fff"; x.font = "800 40px Poppins, sans-serif"; x.textAlign = "center"; x.fillText("BREAKING", 810, 134);
  x.fillStyle = "#fff"; x.font = "800 34px Poppins, sans-serif"; x.textAlign = "left"; x.fillText("MOSQUITO", 670, 220); x.fillText("MOVEMENTS:", 670, 262); x.fillStyle = "#ffd23f"; x.fillText("STREET 1 → 2", 670, 310); x.fillText("STREET 2 → 1", 670, 352);
  x.fillStyle = "#e3262f"; x.fillRect(0, 470, 1024, 80); x.fillStyle = "#fff"; x.font = "800 36px Poppins, sans-serif"; x.fillText("NAIJA NEWS 24  ·  LIVE  ·  FAN WAR ENTERS DAY 3  ·  RESIDENTS ADVISED TO SLEEP WITH TOUCHLIGHT  ·", 1024 - ((f - s) * 9) % 2200, 522);
  tex.t.needsUpdate = true;
  return <group>
    <color attach="background" args={["#2a2420"]} /><hemisphereLight args={["#ffe9c8", "#4a3a2a", 1.0]} />
    <B3 p={[0, 0, -0.1]} s={[7.4, 4.4, 0.2]} c="#111" />
    <mesh><planeGeometry args={[7, 3.94]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    <B3 p={[0, -2.6, -0.4]} s={[9, 0.3, 1.6]} c="#6b4a33" />
  </group>; };
const B3: React.FC<{ p: V3; s: V3; c: string }> = ({ p, s, c }) => <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>;
/** the one that survived: little army helmet, a plaster on its wing */
export const Survivor: React.FC<{ p: V3; rot?: number; k?: number; f: number; tilt?: number }> = ({ p, rot = 0, k = 1, f, tilt = 0 }) => <group position={p} rotation={[tilt, rot, 0]}>
  <Mosquito p={[0, 0, 0]} k={k} f={f} />
  <mesh position={[0, 0.035 * k, 0.105 * k]} scale={k * 0.25}><sphereGeometry args={[0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#4b5a2a" roughness={0.7} /></mesh>
</group>;
