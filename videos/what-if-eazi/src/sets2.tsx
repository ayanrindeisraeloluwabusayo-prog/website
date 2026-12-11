// Shared helpers, props and sets copied from the Davido v2 master (what-if-cartoon format).
// props (bucket on head, mic, car, cash rain, dust), quick cuts and camera punches; graphics stay secondary.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { WORDS } from "./speech";
import { FONT, Lights, Look, Person, Pose, V3, clamp, ease, mat, ramp, voiceAt } from "./kit";
import { DAD, PRODUCER, Parlour, STAR, FRIENDS as _FR } from "./sets1";
import { Canvas3, Confetti3D, Crowd, FRIENDS, LAPO, MicPop, Pill, RICH, Rig, Stage, TinyStudio, blink, strokeText } from "./sets1";

type Word = { w: string; at: number; end: number; p: number };
let W: Word[] = WORDS;
export const F = (i: number) => W[i].at;
export type ShotProps = { start: number; len: number };
export const useG = (start: number) => start + useCurrentFrame();
export const hit = (g: number, at: number, len = 10) => (g >= at && g < at + len ? Math.sin(((g - at) / len) * Math.PI) : 0);

// ---------------- motion helpers ----------------
export const base = (g: number, o = 0): Pose => ({ armL: [-0.15, 0.22, -0.7], armR: [-0.15, 0.22, -0.7], head: [Math.sin((g + o) * 0.09) * 0.04, Math.sin((g + o) * 0.045) * 0.12, 0], talk: 0, blink: blink(g, o), mood: "smile", bounce: 0 });
export const lip = (g: number) => ({ talk: voiceAt(g), mood: "talk" as const, brow: voiceAt(g) * 0.4 });
export const walk = (g: number, spd = 0.22, amp = 1): Partial<Pose> => { const p = g * spd;
  const leg = (q: number): [number, number, number] => [0.5 * amp * Math.sin(q), 0.1 + 0.75 * amp * Math.max(0, Math.sin(q + 1.6)), 0];
  return { legL: leg(p), legR: leg(p + Math.PI), armL: [-0.45 * amp * Math.sin(p) - 0.1, 0.18, -0.55], armR: [-0.45 * amp * Math.sin(p + Math.PI) - 0.1, 0.18, -0.55],
    bounce: Math.abs(Math.cos(p)) * 0.07 * amp, sway: 0.04 * Math.sin(p), twist: 0.08 * Math.sin(p) };
};
export const step = (g: number, o = 0, k = 1): Partial<Pose> => { const p = (g + o) * 0.33; const a = Math.max(0, Math.sin(p)), b = Math.max(0, -Math.sin(p));
  return { legL: [-0.55 * a * k, 1.0 * a * k, 0.1], legR: [-0.55 * b * k, 1.0 * b * k, 0.1], armL: [-0.5 - 1.0 * a * k, 0.5, -1.5], armR: [-0.5 - 1.0 * b * k, 0.5, -1.5],
    bounce: Math.abs(Math.sin(p)) * 0.12 * k, sway: 0.1 * Math.sin(p) * k, twist: 0.2 * Math.sin(p * 0.5) * k, head: [0.1 * Math.sin(p * 2), 0.15 * Math.sin(p * 0.5), 0.08 * Math.sin(p)] };
};
export const SIT: Partial<Pose> = { legL: [-1.5, 1.5, 0.05], legR: [-1.5, 1.5, 0.05] };

// ---------------- props ----------------
export const Bucket: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2f6fd0" }) => (
  <group position={p}><mesh castShadow><cylinderGeometry args={[0.3, 0.22, 0.42, 14]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.025, 6, 20]} /><meshStandardMaterial color={c} /></mesh>
    <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.28, 20]} /><meshStandardMaterial color="#7fc4e8" /></mesh></group>
);
export const Chair: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0, c = "#d8322f" }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 0.88, 0]} castShadow><boxGeometry args={[0.9, 0.08, 0.85]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>
    <mesh position={[0, 1.38, -0.4]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.9, 0.9, 0.07]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>
    {[[-0.38, -0.36], [0.38, -0.36], [-0.38, 0.36], [0.38, 0.36]].map(([x, z], i) => <mesh key={i} position={[x, 0.43, z]} rotation={[z * 0.2, 0, -x * 0.2]}><cylinderGeometry args={[0.045, 0.04, 0.88, 6]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>)}
  </group>
);
export const Drum: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2d5fb8" }) => (
  <group position={p}><mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 1.3, 16]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    {[0.25, 0.65, 1.05].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.455, 0.03, 6, 22]} /><meshStandardMaterial color={c} /></mesh>)}</group>
);
export const Puffs: React.FC<{ g: number; p: V3; rate?: number; c?: string; size?: number; rise?: number }> = ({ g, p, rate = 9, c = "#9a9a9a", size = 0.18, rise = 0.03 }) => (
  <>{Array.from({ length: 6 }, (_, i) => { const t = ((g + i * rate) % (rate * 6)) / (rate * 6);
    return <mesh key={i} position={[p[0] + Math.sin(i * 2.1 + g * 0.02) * 0.2 * t, p[1] + t * rise * rate * 6, p[2]]} scale={size * (0.5 + 1.6 * t)}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={c} transparent opacity={0.55 * (1 - t)} depthWrite={false} /></mesh>; })}</>
);
export const Dust: React.FC<{ g: number; at: number; p: V3 }> = ({ g, at, p }) => { const t = (g - at) / 18; if (t < 0 || t > 1) return null;
  return <>{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[p[0] + Math.cos(a) * (0.4 + t * 1.3), p[1] + 0.15 + t * 0.4, p[2] + Math.sin(a) * (0.3 + t * 0.9)]} scale={0.2 + t * 0.35}>
    <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#e3cfa6" transparent opacity={0.8 * (1 - t)} depthWrite={false} /></mesh>; })}</>;
};
export const CashRain: React.FC<{ g: number }> = ({ g }) => <>{Array.from({ length: 60 }, (_, i) => { const y = 7 - (((g * (0.04 + (i % 4) * 0.008)) + i * 0.29) % 7.5);
  return <mesh key={i} position={[((i * 0.618) % 1 - 0.5) * 9, y, ((i * 0.377) % 1 - 0.5) * 5 + 0.5]} rotation={[g * 0.08 + i, g * 0.05 + i * 2, i]}><planeGeometry args={[0.32, 0.15]} /><meshStandardMaterial color="#7cc46a" side={THREE.DoubleSide} roughness={0.8} /></mesh>; })}</>;
export const Car: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0, c = "#d8222c" }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[3.4, 0.55, 1.6]} /><meshStandardMaterial color={c} roughness={0.25} metalness={0.4} flatShading /></mesh>
    <mesh position={[0.1, 0.85, 0]} castShadow><boxGeometry args={[2.0, 0.2, 1.5]} /><meshStandardMaterial color={c} roughness={0.25} metalness={0.4} /></mesh>
    <mesh position={[-0.2, 1.12, 0]} castShadow><boxGeometry args={[1.5, 0.38, 1.36]} /><meshStandardMaterial color="#1d2633" roughness={0.1} metalness={0.6} /></mesh>
    {[[-1.15, 0.82], [1.15, 0.82], [-1.15, -0.82], [1.15, -0.82]].map(([x, z], i) => <group key={i} position={[x, 0.33, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow><cylinderGeometry args={[0.33, 0.33, 0.26, 16]} /><meshStandardMaterial color="#141414" roughness={0.8} /></mesh>
      <mesh position={[0, z > 0 ? 0.14 : -0.14, 0]}><cylinderGeometry args={[0.18, 0.18, 0.02, 10]} /><meshStandardMaterial color="#d9d9e0" metalness={0.8} roughness={0.2} /></mesh></group>)}
    {[-0.55, 0.55].map((z) => <mesh key={z} position={[1.71, 0.62, z]}><boxGeometry args={[0.02, 0.12, 0.3]} /><meshBasicMaterial color="#fff6c8" /></mesh>)}
  </group>
);
export const Palm: React.FC<{ p: V3; g: number; h?: number }> = ({ p, g, h = 4.2 }) => (
  <group position={p}>{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.25) * 0.15, (i + 0.5) * (h / 7), 0]} rotation={[0, 0, 0.04 * i]}><cylinderGeometry args={[0.15, 0.19, h / 7 + 0.02, 7]} /><meshStandardMaterial color="#8a6a44" flatShading /></mesh>)}
    {Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <mesh key={`l${i}`} position={[0.3 + Math.cos(a) * 0.9, h + 0.1, Math.sin(a) * 0.9]} rotation={[Math.sin(a) * 0.6, -a, -0.5 + Math.sin(g * 0.05 + i) * 0.05]}>
      <coneGeometry args={[0.28, 2.0, 4]} /><meshStandardMaterial color={i % 2 ? "#3f9a55" : "#2f8a48"} flatShading /></mesh>; })}</group>
);

// ---------------- sets ----------------
export const Compound: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#ffd2a1" floor="#d9b98a" warm="#fff0d6" fog={[16, 38]} />
    {[[-3, 1.2, 4, 3], [2.5, -0.5, 3, 2.4], [6, 2, 2.5, 2]].map(([x, z, w, d], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#c8bca9" roughness={0.95} /></mesh>)}
    {/* two-storey "face me I face you" block */}
    <group position={[0, 0, -5.6]}>
      <mesh position={[0, 2.6, 0]} receiveShadow castShadow><boxGeometry args={[17, 5.2, 2]} /><meshStandardMaterial color="#a7d1bd" roughness={0.9} /></mesh>
      <mesh position={[0, 0.6, 1.01]}><boxGeometry args={[17, 1.2, 0.02]} /><meshStandardMaterial color="#7ba891" /></mesh>
      <mesh position={[0, 2.68, 1.4]}><boxGeometry args={[17, 0.12, 0.8]} /><meshStandardMaterial color="#d8d2c4" /></mesh>
      {Array.from({ length: 34 }, (_, i) => <mesh key={`r${i}`} position={[-8.25 + i * 0.5, 3.05, 1.78]}><boxGeometry args={[0.05, 0.7, 0.05]} /><meshStandardMaterial color="#2d4a6b" /></mesh>)}
      <mesh position={[0, 3.4, 1.78]}><boxGeometry args={[17, 0.06, 0.06]} /><meshStandardMaterial color="#2d4a6b" /></mesh>
      <mesh position={[0, 5.45, 0.2]} rotation={[0.25, 0, 0]}><boxGeometry args={[17.6, 0.12, 3]} /><meshStandardMaterial color="#9e3f2f" flatShading /></mesh>
      {[-6.5, -3.6, -0.7, 2.2, 5.1].map((x, i) => <group key={x}>
        <mesh position={[x, 1.0, 1.02]}><boxGeometry args={[0.9, 2.0, 0.06]} /><meshStandardMaterial color={["#6b4429", "#3d5f8a", "#6b4429", "#8a3d3d", "#6b4429"][i]} /></mesh>
        <mesh position={[x + 0.3, 1.0, 1.07]}><sphereGeometry args={[0.04, 6, 4]} /><meshStandardMaterial color="#d9b24a" metalness={0.6} /></mesh>
        {[x + 1.35, x - 1.35].map((wx, j) => j === 1 && i === 0 ? null : <group key={wx} position={[x + 1.35, 1.35, 1.02]}>
          <mesh><boxGeometry args={[0.95, 0.85, 0.05]} /><meshStandardMaterial color="#2a3340" /></mesh>
          {[-0.3, -0.1, 0.1, 0.3].map((bx) => <mesh key={bx} position={[bx, 0, 0.04]}><boxGeometry args={[0.03, 0.85, 0.03]} /><meshStandardMaterial color="#d9d2c0" /></mesh>)}</group>)}
        <group position={[x + 0.4, 4.1, 1.02]}><mesh><boxGeometry args={[1.0, 0.9, 0.05]} /><meshStandardMaterial color="#2a3340" /></mesh>
          {[-0.3, 0, 0.3].map((bx) => <mesh key={bx} position={[bx, 0, 0.04]}><boxGeometry args={[0.03, 0.9, 0.03]} /><meshStandardMaterial color="#d9d2c0" /></mesh>)}</group>
      </group>)}
    </group>
    {/* clothesline */}
    {[-6.5, -2.5].map((x) => <mesh key={x} position={[x, 1.4, -2.6]}><cylinderGeometry args={[0.04, 0.04, 2.8, 6]} /><meshStandardMaterial color="#6b5a48" /></mesh>)}
    <mesh position={[-4.5, 2.7, -2.6]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 4, 4]} /><meshBasicMaterial color="#333" /></mesh>
    {["#e5484d", "#f2b84b", "#3e8ed0", "#ffffff", "#2f9e6a"].map((c, i) => <mesh key={c} position={[-6 + i * 0.75, 2.3, -2.6]} rotation={[Math.sin(g * 0.06 + i) * 0.15, 0, 0]}>
      <planeGeometry args={[0.55, 0.75]} /><meshStandardMaterial color={c} side={THREE.DoubleSide} /></mesh>)}
    {/* generator + smoke */}
    <group position={[4.3, 0, -3.3]}>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.0, 0.75, 0.7]} /><meshStandardMaterial color="#e8b92f" roughness={0.5} /></mesh>
      <mesh position={[0, 0.48, 0.36]}><boxGeometry args={[0.6, 0.4, 0.02]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.6, 0.65, -0.1]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.05, 0.05, 0.45, 6]} /><meshStandardMaterial color="#555" /></mesh>
      <Puffs g={g} p={[0.7, 0.9, -0.1]} rate={7} c="#8d8d8d" size={0.14} rise={0.035} />
    </group>
    <Drum p={[-2.9, 0, -3.4]} /><Drum p={[-2.0, 0, -3.6]} c="#1f4f9a" />
    <Palm p={[7.0, 0, -3.8]} g={g} />
    {/* electric pole + wires */}
    <mesh position={[5.6, 3.2, -4.2]}><cylinderGeometry args={[0.08, 0.1, 6.4, 6]} /><meshStandardMaterial color="#5b4a3a" /></mesh>
    {[5.9, 6.1].map((y) => <mesh key={y} position={[-1, y, -4.2]} rotation={[0, 0, Math.PI / 2 + 0.02]}><cylinderGeometry args={[0.012, 0.012, 13.5, 4]} /><meshBasicMaterial color="#222" /></mesh>)}
    {/* parked danfo */}
    <group position={[-7.6, 0, -0.4]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 1.15, 0]} castShadow><boxGeometry args={[4.2, 1.7, 1.9]} /><meshStandardMaterial color="#f2c21b" roughness={0.5} flatShading /></mesh>
      <mesh position={[0, 0.8, 0.96]}><boxGeometry args={[4.2, 0.12, 0.01]} /><meshStandardMaterial color="#111" /></mesh>
      {[-1.4, -0.5, 0.4, 1.3].map((x) => <mesh key={x} position={[x, 1.55, 0.96]}><boxGeometry args={[0.75, 0.55, 0.01]} /><meshStandardMaterial color="#25303d" /></mesh>)}
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.35, 0.95]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.35, 0.35, 0.25, 14]} /><meshStandardMaterial color="#151515" /></mesh>)}
    </group>
  </>
);
export const Mansion: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#bfe6ff" floor="#7fcf7a" warm="#fff3d2" fog={[20, 45]} />
    <group position={[0, 0, -7]}>
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow><boxGeometry args={[11, 4.4, 3]} /><meshStandardMaterial color="#f7f4ee" roughness={0.6} /></mesh>
      <mesh position={[2.2, 5.3, 0.3]} castShadow><boxGeometry args={[6, 1.8, 2.4]} /><meshStandardMaterial color="#f7f4ee" roughness={0.6} /></mesh>
      {[-4, -2, 0, 2, 4].map((x) => <mesh key={x} position={[x, 2.4, 1.52]}><boxGeometry args={[1.5, 3.2, 0.04]} /><meshStandardMaterial color="#8fd0ff" roughness={0.1} metalness={0.5} /></mesh>)}
      {[0.6, 2.2, 3.8].map((x) => <mesh key={x} position={[x, 5.3, 1.52]}><boxGeometry args={[1.2, 1.1, 0.04]} /><meshStandardMaterial color="#8fd0ff" roughness={0.1} metalness={0.5} /></mesh>)}
      <mesh position={[0, 4.45, 1.6]}><boxGeometry args={[11.2, 0.12, 0.3]} /><meshStandardMaterial color="#d9b24a" metalness={0.6} roughness={0.3} /></mesh>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.01, -2.4]}><planeGeometry args={[4.6, 2.6]} /><meshStandardMaterial color="#46c6e8" roughness={0.1} metalness={0.2} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.005, -2.4]}><planeGeometry args={[5, 3]} /><meshStandardMaterial color="#f0ece2" /></mesh>
    <Palm p={[-5.5, 0, -4]} g={g} h={4.8} /><Palm p={[6.6, 0, -4.4]} g={g} h={4.4} />
    {[-3.2, 3.2].map((x) => <group key={x} position={[x * 2, 0, -1]}><mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.05, 0.06, 2.4, 6]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0, 2.45, 0]}><sphereGeometry args={[0.18, 10, 8]} /><meshBasicMaterial color="#fff1c2" /></mesh></group>)}
  </>
);


export const _k2 = { Person, DAD, PRODUCER, Parlour, STAR, _FR, FRIENDS, ease, mat, Lights, Confetti3D, Crowd, MicPop, Stage, TinyStudio, Pill, RICH, Canvas3, Rig, AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, FONT, clamp, ramp, strokeText, LAPO };
export type _L = Look;
