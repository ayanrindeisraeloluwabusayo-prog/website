// v2 15 s sound/look test: cartoon-first. Detailed Lagos compound and mansion sets, walking/dancing legs,
// props (bucket on head, mic, car, cash rain, dust), quick cuts and camera punches; graphics stay secondary.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { WORDS12 } from "./speech12";
import { WORDS20 } from "./speech20";
import { VOICE_ENV } from "./voiceEnv";
import { VOICE_ENV20 } from "./voiceEnv20";
import { FONT, Lights, Look, Person, Pose, V3, clamp, ease, mat, ramp, setVoiceEnv, voiceAt } from "./kit";
import { DAD, PRODUCER, Parlour, STAR } from "./Davido";
import { Canvas3, Confetti3D, Crowd, FRIENDS, LAPO, MicPop, Pill, RICH, Rig, Stage, TinyStudio, blink, strokeText } from "./Davido";

type Word = { w: string; at: number; end: number; p: number };
let W: Word[] = WORDS12;
const F = (i: number) => W[i].at;
type ShotProps = { start: number; len: number };
const useG = (start: number) => start + useCurrentFrame();
const hit = (g: number, at: number, len = 10) => (g >= at && g < at + len ? Math.sin(((g - at) / len) * Math.PI) : 0);

// ---------------- motion helpers ----------------
const base = (g: number, o = 0): Pose => ({ armL: [-0.15, 0.22, -0.7], armR: [-0.15, 0.22, -0.7], head: [Math.sin((g + o) * 0.09) * 0.04, Math.sin((g + o) * 0.045) * 0.12, 0], talk: 0, blink: blink(g, o), mood: "smile", bounce: 0 });
const lip = (g: number) => ({ talk: voiceAt(g), mood: "talk" as const, brow: voiceAt(g) * 0.4 });
const walk = (g: number, spd = 0.22, amp = 1): Partial<Pose> => { const p = g * spd;
  const leg = (q: number): [number, number, number] => [0.5 * amp * Math.sin(q), 0.1 + 0.75 * amp * Math.max(0, Math.sin(q + 1.6)), 0];
  return { legL: leg(p), legR: leg(p + Math.PI), armL: [-0.45 * amp * Math.sin(p) - 0.1, 0.18, -0.55], armR: [-0.45 * amp * Math.sin(p + Math.PI) - 0.1, 0.18, -0.55],
    bounce: Math.abs(Math.cos(p)) * 0.07 * amp, sway: 0.04 * Math.sin(p), twist: 0.08 * Math.sin(p) };
};
const step = (g: number, o = 0, k = 1): Partial<Pose> => { const p = (g + o) * 0.33; const a = Math.max(0, Math.sin(p)), b = Math.max(0, -Math.sin(p));
  return { legL: [-0.55 * a * k, 1.0 * a * k, 0.1], legR: [-0.55 * b * k, 1.0 * b * k, 0.1], armL: [-0.5 - 1.0 * a * k, 0.5, -1.5], armR: [-0.5 - 1.0 * b * k, 0.5, -1.5],
    bounce: Math.abs(Math.sin(p)) * 0.12 * k, sway: 0.1 * Math.sin(p) * k, twist: 0.2 * Math.sin(p * 0.5) * k, head: [0.1 * Math.sin(p * 2), 0.15 * Math.sin(p * 0.5), 0.08 * Math.sin(p)] };
};
const SIT: Partial<Pose> = { legL: [-1.5, 1.5, 0.05], legR: [-1.5, 1.5, 0.05] };

// ---------------- props ----------------
const Bucket: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2f6fd0" }) => (
  <group position={p}><mesh castShadow><cylinderGeometry args={[0.3, 0.22, 0.42, 14]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.025, 6, 20]} /><meshStandardMaterial color={c} /></mesh>
    <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.28, 20]} /><meshStandardMaterial color="#7fc4e8" /></mesh></group>
);
const Chair: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0, c = "#d8322f" }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 0.88, 0]} castShadow><boxGeometry args={[0.9, 0.08, 0.85]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>
    <mesh position={[0, 1.38, -0.4]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.9, 0.9, 0.07]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>
    {[[-0.38, -0.36], [0.38, -0.36], [-0.38, 0.36], [0.38, 0.36]].map(([x, z], i) => <mesh key={i} position={[x, 0.43, z]} rotation={[z * 0.2, 0, -x * 0.2]}><cylinderGeometry args={[0.045, 0.04, 0.88, 6]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>)}
  </group>
);
const Drum: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2d5fb8" }) => (
  <group position={p}><mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 1.3, 16]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
    {[0.25, 0.65, 1.05].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.455, 0.03, 6, 22]} /><meshStandardMaterial color={c} /></mesh>)}</group>
);
const Puffs: React.FC<{ g: number; p: V3; rate?: number; c?: string; size?: number; rise?: number }> = ({ g, p, rate = 9, c = "#9a9a9a", size = 0.18, rise = 0.03 }) => (
  <>{Array.from({ length: 6 }, (_, i) => { const t = ((g + i * rate) % (rate * 6)) / (rate * 6);
    return <mesh key={i} position={[p[0] + Math.sin(i * 2.1 + g * 0.02) * 0.2 * t, p[1] + t * rise * rate * 6, p[2]]} scale={size * (0.5 + 1.6 * t)}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={c} transparent opacity={0.55 * (1 - t)} depthWrite={false} /></mesh>; })}</>
);
const Dust: React.FC<{ g: number; at: number; p: V3 }> = ({ g, at, p }) => { const t = (g - at) / 18; if (t < 0 || t > 1) return null;
  return <>{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[p[0] + Math.cos(a) * (0.4 + t * 1.3), p[1] + 0.15 + t * 0.4, p[2] + Math.sin(a) * (0.3 + t * 0.9)]} scale={0.2 + t * 0.35}>
    <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#e3cfa6" transparent opacity={0.8 * (1 - t)} depthWrite={false} /></mesh>; })}</>;
};
const CashRain: React.FC<{ g: number }> = ({ g }) => <>{Array.from({ length: 60 }, (_, i) => { const y = 7 - (((g * (0.04 + (i % 4) * 0.008)) + i * 0.29) % 7.5);
  return <mesh key={i} position={[((i * 0.618) % 1 - 0.5) * 9, y, ((i * 0.377) % 1 - 0.5) * 5 + 0.5]} rotation={[g * 0.08 + i, g * 0.05 + i * 2, i]}><planeGeometry args={[0.32, 0.15]} /><meshStandardMaterial color="#7cc46a" side={THREE.DoubleSide} roughness={0.8} /></mesh>; })}</>;
const Car: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0, c = "#d8222c" }) => (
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
const Palm: React.FC<{ p: V3; g: number; h?: number }> = ({ p, g, h = 4.2 }) => (
  <group position={p}>{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.25) * 0.15, (i + 0.5) * (h / 7), 0]} rotation={[0, 0, 0.04 * i]}><cylinderGeometry args={[0.15, 0.19, h / 7 + 0.02, 7]} /><meshStandardMaterial color="#8a6a44" flatShading /></mesh>)}
    {Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <mesh key={`l${i}`} position={[0.3 + Math.cos(a) * 0.9, h + 0.1, Math.sin(a) * 0.9]} rotation={[Math.sin(a) * 0.6, -a, -0.5 + Math.sin(g * 0.05 + i) * 0.05]}>
      <coneGeometry args={[0.28, 2.0, 4]} /><meshStandardMaterial color={i % 2 ? "#3f9a55" : "#2f8a48"} flatShading /></mesh>; })}</group>
);

// ---------------- sets ----------------
const Compound: React.FC<{ g: number }> = ({ g }) => (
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
const Mansion: React.FC<{ g: number }> = ({ g }) => (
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

// ---------------- shots ----------------
const DAVIDO = LAPO;
const Hook3D: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const lapo = g >= F(5);
  if (!lapo) return <Canvas3><Rig p={[1.4, 2.4, 6.6]} l={[-0.3, 2.0, 0]} p2={[1.0, 2.45, 5.6]} len={F(5)} /><Mansion g={g} />
    <Car p={[-1.4, 0, -0.6]} r={0.35} />
    <Person look={RICH} pose={{ ...base(g), ...lip(g), armL: [0.1, 0.45, -0.2], armR: [-0.3 - 0.4 * hit(g, F(2), 16), 0.35, -1.2], legR: [0.1, 0.2, 0], legL: [-0.15, 0.05, 0.18], twist: -0.25, sway: 0.06, head: [0, 0.25, 0.05] }} pos={[0.4, 0, 0.6]} rot={-0.2} /></Canvas3>;
  const s = ramp(g, F(5), F(5) + 6);
  return <Canvas3><Rig p={[0.2, 2.6, 7.4]} l={[0, 2.05, 0]} p2={[0.1, 2.6, 6.4]} len={len - F(5)} /><Compound g={g} />
    <Person look={DAVIDO} pose={{ ...base(g), mood: "shock", brow: 1, armL: [-0.2 - 1.2 * s, 0.6, -1.3], armR: [-0.2 - 1.2 * s, 0.6, -1.3], head: [-0.15, 0, 0], look: [0, 0.4] }} pos={[0, 0, 0.8]} /></Canvas3>;
};
const WalkIn: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  const x = 3.6 - Math.min(f, len - 18) * 0.06; const stop = f > len - 18; const w = stop ? {} : walk(g);
  const kid = -6 + f * 0.09;
  return <Canvas3><Rig p={[x + 1.4, 2.8, 8.8]} l={[x, 2.0, 0]} p2={[x + 0.8, 2.6, 7.6]} len={len} /><Compound g={g} />
    <group position={[x, 0, 0.6]} rotation={[0, -1.25 * (1 - ramp(f, len - 18, len - 6)), 0]}>
      <Person look={DAVIDO} pose={{ ...base(g), ...w, armR: [-3.0, 0.12, -0.1], mood: "smile" }} />
      <Bucket p={[0, 3.12 + ((w as Pose).bounce ?? 0), 0]} /></group>
    {/* mama frying akara */}
    <group position={[-4.6, 0, -1.6]} rotation={[0, 0.5, 0]}>
      <Person look={{ ...FRIENDS[2], topColor: "#c2477a" }} pose={{ ...base(g, 30), ...SIT, armR: [-0.9, 0.1, -0.6 - 0.25 * Math.sin(g * 0.3)], armL: [-0.5, 0.2, -1.0], head: [0.35, 0, 0] }} pos={[0, -0.55, 0]} />
      <mesh position={[0, 0.25, 0.3]}><cylinderGeometry args={[0.35, 0.35, 0.5, 12]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
      <group position={[0, 0.55, 1.0]}><mesh><cylinderGeometry args={[0.32, 0.3, 0.5, 14]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
        <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.5, 0.3, 0.25, 16]} /><meshStandardMaterial color="#555" metalness={0.5} /></mesh>
        <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 16]} /><meshStandardMaterial color="#d9902a" emissive="#d9702a" emissiveIntensity={0.4} /></mesh>
        <Puffs g={g} p={[0, 0.65, 0]} rate={8} c="#e8e2d8" size={0.12} rise={0.02} /></group>
    </group>
    {/* kid rolling a tyre */}
    <group position={[kid, 0, 1.6]} rotation={[0, Math.PI / 2, 0]}>
      <Person look={{ ...FRIENDS[3], scale: 0.6, hair: "short", hairColor: "#141110" }} pose={{ ...base(g, 50), ...walk(g, 0.32, 1.1), armR: [-0.9, 0.1, -0.2], mood: "smile" }} />
      <mesh position={[0, 0.32, 0.75]} rotation={[g * 0.25, 0, 0]}><torusGeometry args={[0.3, 0.09, 8, 18]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group>
    {/* neighbour reading the paper */}
    <Chair p={[2.3, 0, -2.2]} r={-0.3} />
    <group position={[2.3, 0, -2.1]} rotation={[0, -0.3, 0]}>
      <Person look={{ skin: "#5e3a22", hair: "short", hairColor: "#9a9a9a", top: "tee", topColor: "#3c7a5c", pants: "#3b3b45", glasses: "clear" }} pose={{ ...base(g, 70), ...SIT, armL: [-1.1, 0.25, -1.0], armR: [-1.1, 0.25, -1.0], head: [0.25 + 0.05 * Math.sin(g * 0.04), 0, 0] }} pos={[0, -0.1, 0]} />
      <mesh position={[0, 2.0, 0.62]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial color="#ece8dc" side={THREE.DoubleSide} /></mesh></group>
  </Canvas3>;
};
const SameShot: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const k = g < F(20) ? 0 : g < F(22) ? 1 : 2;
  const fans = <>{[[-2.4, -0.2, 0.5], [2.4, -0.2, -0.5], [-1.4, -1.4, 0.3]].map(([x, z, r], i) => <Person key={i} look={FRIENDS[i]} pose={{ ...base(g, i * 11), mood: "smile",
    armL: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7], armR: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7], bounce: Math.abs(Math.sin(g * 0.25 + i)) * 0.05 }} pos={[x, 0, z]} rot={r} />)}</>;
  if (k === 0) return <Canvas3><Rig p={[0.3, 2.8, 7.6]} l={[0, 2.6, 0]} p2={[0.2, 2.9, 6.8]} len={F(20) - start} /><Compound g={g} />
    <Drum p={[0, 0, 0.3]} /><Person look={DAVIDO} pose={{ ...base(g), armR: [-1.25, 0.2, -1.85], phoneR: "mic", armL: [-0.6, 0.9, -0.3], talk: 0.3 + 0.7 * Math.abs(Math.sin(g * 0.45)), mood: "talk", head: [-0.2, 0, 0.1], ...{ bounce: Math.abs(Math.sin(g * 0.2)) * 0.04 } }} pos={[0, 1.3, 0.3]} />{fans}</Canvas3>;
  if (k === 1) { const p = ramp(g, F(20), F(20) + 6);
    return <Canvas3><Rig p={[0.5, 2.4, 5.2]} l={[0, 2.25, 0]} p2={[0.3, 2.4, 4.6]} len={F(22) - F(20)} /><Compound g={g} />
      <Person look={DAVIDO} pose={{ ...base(g), mood: "smile", brow: 0.8, armR: [-1.45 * p, 0.05, -0.15], armL: [0.1, 0.5, -1.9], twist: -0.2 * p, head: [0.05, 0, -0.12 * p] }} pos={[0, 0, 0.5]} /></Canvas3>; }
  return <Canvas3><Rig p={[0, 2.6, 9.4]} l={[0, 1.8, 0]} p2={[0, 2.4, 8.4]} len={start + len - F(22)} /><Compound g={g} />
    <Person look={DAVIDO} pose={{ ...base(g), ...step(g), mood: "smile" }} pos={[0, 0, 0.6]} />
    <Person look={{ ...FRIENDS[3], scale: 0.6, hair: "short", hairColor: "#141110" }} pose={{ ...base(g, 50), ...step(g, 5, 1.2), mood: "smile" }} pos={[1.5, 0, 0.9]} rot={-0.4} />
    <Person look={FRIENDS[0]} pose={{ ...base(g, 20), ...step(g, 9, 0.8) }} pos={[-1.6, 0, 0.2]} rot={0.4} /></Canvas3>;
};
const FallShot: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const t0 = F(29) - 4; const k = ramp(g, t0, t0 + 9);
  const bounceBack = g > t0 + 9 ? Math.sin((g - t0 - 9) * 0.7) * 0.05 * Math.max(0, 1 - (g - t0 - 9) / 14) : 0;
  const lean = ramp(g, F(26), F(28)) * 0.25;
  const shake = hit(g, t0 + 9, 8) * 0.06;
  return <Canvas3><Rig p={[4.2 + shake, 2.3, 7.4]} l={[0, 1.6, 1.2]} p2={[3.8, 1.9, 6.8]} l2={[0, 0.8, 0.6]} len={len} /><Compound g={g} />
    <Chair p={[0, 0, 0.6 - 0.8 - 2.2 * ramp(g, F(25), F(27))]} r={0} c="#d8322f" />
    <group position={[0, 0, 1.4]} rotation={[-lean - 1.25 * k + bounceBack, 0, 0]}>
      <Person look={DAVIDO} pose={{ ...base(g), mood: k > 0.1 ? "shock" : "smile", brow: k, ...(k > 0.05 ? { armL: [-2.6, 0.7, -0.3], armR: [-2.6, 0.7, -0.3], legL: [-0.9 * k, 0.3, 0.1], legR: [-0.5 * k, 0.6, 0.1] } : { armL: [0.15, 0.6, -0.4], armR: [0.15, 0.6, -0.4], ...SIT && { legL: [-0.3 * lean * 4, 0.5 * lean * 4, 0], legR: [-0.3 * lean * 4, 0.5 * lean * 4, 0] } }) }} /></group>
    <Dust g={g} at={t0 + 9} p={[0, 0, -0.6]} />
    <Person look={{ ...FRIENDS[3], scale: 0.6, hair: "short", hairColor: "#141110" }} pose={{ ...base(g, 50), mood: "smile", talk: Math.abs(Math.sin(g * 0.5)) * (g > t0 + 9 ? 1 : 0), armL: [-0.4, 0.3, -1.6], armR: [-0.4, 0.3, -1.6], bounce: g > t0 + 9 ? Math.abs(Math.sin(g * 0.5)) * 0.06 : 0 }} pos={[-1.4, 0, -1.4]} rot={0.6} />
  </Canvas3>;
};
const Flashback: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <AbsoluteFill>
    <Canvas3><Rig p={[-1.0, 2.2, 8.2]} l={[0, 1.9, 0]} p2={[0.3, 2.4, 6.6]} len={len} /><Mansion g={g} /><Car p={[-1.8, 0, -1.2]} r={0.3} c="#c8a227" />
      <Person look={RICH} pose={{ ...base(g), ...step(g, 0, 0.9), mood: "smile" }} pos={[0.6, 0, 0.6]} rot={-0.15} /><CashRain g={g} /></Canvas3>
    <AbsoluteFill style={{ background: "radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(60,30,0,0.45) 100%)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "rgba(255,190,80,0.14)" }} />
    <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.9, 0], clamp) }} />
  </AbsoluteFill>;
};
const Intro: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  const z = Math.min(f, 30) * 0.05; const walking = f < 30; const big = ramp(g, F(50), F(51) + 4) * (1 - ramp(g, F(53), F(54)));
  const chest = ramp(g, F(44), F(44) + 6) * (1 - ramp(g, F(47), F(48))); const pockets = ramp(g, F(55), F(56));
  return <Canvas3><Rig p={[0.6, 2.6, 8.4]} l={[0, 2.1, 0]} p2={[0.3, 2.5, 5.6]} len={len} /><Compound g={g} />
    <group position={[0, 0, -0.6 + z]}>
      <Person look={DAVIDO} pose={{ ...base(g), ...lip(g), ...(walking ? walk(g) : {}),
        ...(chest > 0 ? { armR: [-0.5 * chest - 0.12, 0.2 - 0.55 * chest, -0.5 - 1.6 * chest] as V3 } : {}),
        ...(big > 0 ? { armL: [-2.2 * big, 0.6, -0.3], armR: [-2.2 * big, 0.6, -0.3], head: [-0.3 * big, 0, 0], look: [0, 1] as [number, number] } : {}),
        ...(pockets > 0 ? { armL: [-0.1, 0.4 + 0.3 * pockets, -0.3], armR: [-0.1, 0.4 + 0.3 * pockets, -0.3], mood: "flat" as const, head: [0.2 * pockets, 0, 0.12 * pockets] } : {}) }} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.4, 1.05, 0.08]} scale={pockets} rotation={[0, 0, s * 0.5]}><boxGeometry args={[0.2, 0.26, 0.05]} /><meshStandardMaterial color="#f4f1ea" /></mesh>)}
    </group></Canvas3>;
};
const DamiDuro: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 4.6, 12.5]} l={[0, 2.5, 0]} p2={[0, 4.0, 10.2]} len={len} /><Stage g={g} confetti />
    <Person look={DAVIDO} pose={{ ...base(g), ...step(g, 0, 0.8), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: 0.3 + 0.7 * Math.abs(Math.sin(g * 0.4)), mood: "talk" }} pos={[0, 0.5, 0]} />
    <Crowd g={g} /></Canvas3>; };
const Closet: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.9, 2.5, 6.4]} l={[0, 2.2, 0]} p2={[0.4, 2.55, 4.4]} len={len} /><TinyStudio g={g} />
    <Person look={DAVIDO} pose={{ ...base(g), talk: 0.25 + 0.75 * Math.abs(Math.sin(g * 0.37)), mood: "talk", armL: [-0.9, 0.2, -1.8], legL: [-0.1, 0.25, 0], head: [0.05, 0, Math.sin(g * 0.08) * 0.06], bounce: Math.abs(Math.sin(g * 0.18)) * 0.03 }} pos={[0.1, 0, 0.2]} rot={-0.35} />
    <MicPop p={[-0.45, 0, 0.75]} />
    {Array.from({ length: 3 }, (_, i) => { const t = ((g + i * 12) % 36) / 36; return <mesh key={i} position={[0.35 - i * 0.2, 2.75 - t * 0.6, 0.55]} scale={[0.6, 1, 0.6]}><sphereGeometry args={[0.035, 6, 6]} /><meshStandardMaterial color="#9fd8ff" transparent opacity={1 - t} /></mesh>; })}
  </Canvas3>; };

// ---------------- 2D ----------------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number): React.CSSProperties => ({ opacity: f >= W[i].at - 1 ? 1 : 0, display: "inline-block", marginRight: 18, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})` });
  return <>
    <div style={{ ...strokeText, position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontSize: 110, color: "#ffe23b" }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ ...strokeText, position: "absolute", top: 245, left: 0, right: 0, textAlign: "center", fontSize: 128, color: "#fff" }}><span style={w(2)}>Davido</span></div>
    <div style={{ ...strokeText, position: "absolute", top: 1170, left: 40, right: 40, textAlign: "center", fontSize: 92, lineHeight: 1.05, color: "#fff" }}>
      {[3, 4].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}<span style={{ ...w(5), color: "#ffe23b" }}>Lapo</span><span style={{ ...w(6), color: "#ffe23b" }}>baby?</span></div>
  </>;
};
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  const PHR: { a: number; b: number }[] = []; let a = 7; for (let i = 7; i < W.length; i++) { if (/[.,?!:;"]$/.test(W[i].w) || i - a >= 4) { PHR.push({ a, b: i }); a = i + 1; } }
  if (f < F(7) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  const pop = interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.85, 1], clamp);
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.18, color: "#ffe23b", transform: `scale(${pop})`,
    WebkitTextStroke: "8px #141414", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.55)" } as React.CSSProperties}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>;
};

export const TEST_FRAMES = 450;
export const Davido15: React.FC<{ v: "12" | "20" }> = ({ v }) => {
  W = v === "20" ? WORDS20 : WORDS12; setVoiceEnv(v === "20" ? VOICE_ENV20 : VOICE_ENV);
  const f = useCurrentFrame();
  const SHOTS: { a: number; b: number; C: React.FC<ShotProps>; ui?: React.ReactNode }[] = [
    { a: 0, b: F(7) - 2, C: Hook3D },
    { a: F(7) - 2, b: F(18) - 2, C: WalkIn, ui: <Pill text="DAVIDO" at={F(7)} /> },
    { a: F(18) - 2, b: F(24) - 2, C: SameShot, ui: <><Pill text="SAME TALENT ✓" at={F(19)} /><Pill text="SAME CONFIDENCE ✓" at={F(21)} top={228} bg="#7a5cc6" /><Pill text="SAME ENERGY ✓" at={F(23)} top={306} bg="#e58a2b" /></> },
    { a: F(24) - 2, b: F(32) - 2, C: FallShot, ui: <Pill text="NO BILLIONAIRE DAD" at={F(26)} bg="#e5484d" /> },
    { a: F(32) - 2, b: F(37) - 2, C: Flashback, ui: <Pill text="OMO BABA OLOWO · 2012" at={F(33)} bg="#c8a227" /> },
    { a: F(37) - 2, b: F(58) - 2, C: Intro, ui: <><Pill text="BIG DREAM" at={F(51)} bg="#7a5cc6" /><Pill text="VERY SMALL BUDGET" at={F(55)} top={228} bg="#e5484d" /></> },
    { a: F(58) - 2, b: F(65) - 2, C: DamiDuro, ui: <Pill text="DAMI DURO · 2011" at={F(61)} /> },
    { a: F(65) - 2, b: Math.max(F(84), TEST_FRAMES + 1), C: Closet, ui: <Pill text="STUDIO RAT" at={F(76)} /> },
  ].filter((s) => s.a < TEST_FRAMES);
  // camera punch on key beats
  const beats = [F(5), F(19), F(21), F(23), F(29), F(52), F(56)];
  const punch = 1 + Math.max(0, ...beats.map((b) => hit(f, b, 8))) * 0.045;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={Math.min(s.b, TEST_FRAMES) - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    </AbsoluteFill>
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(7) - 2 ? <Hook /> : null}
    <Caption until={TEST_FRAMES} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [TEST_FRAMES - 10, TEST_FRAMES], [0, 1], clamp) }} />
    <Audio src={staticFile(v === "20" ? "media/voice20.mp3" : "media/voice.mp3")} volume={(x) => (x > TEST_FRAMES - 10 ? Math.max(0, (TEST_FRAMES - x) / 10) : 1)} />
    <Audio src={staticFile("music.wav")} volume={(x) => { const talking = W.some((w) => x >= w.at - 3 && x < w.end + 3); return (talking ? 0.3 : 0.36) * Math.min(1, x / 6) * (x > TEST_FRAMES - 10 ? Math.max(0, (TEST_FRAMES - x) / 10) : 1); }} />
  </AbsoluteFill>;
};
export const _keep = { ease, mat, Lights, Confetti3D };
export type _L = Look;

// ================= full video (1.2x voice) =================
const PayUp: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const give = ramp(g, F(81), F(82) + 4); const dig = g < F(78);
  return <Canvas3><Rig p={[0.3, 2.5, 9.0]} l={[0, 2.0, 0]} p2={[0.1, 2.4, 7.6]} len={len} /><TinyStudio g={g} />
    <Person look={PRODUCER} pose={{ ...base(g, 10), ...lip(g), armL: [-1.3 + 0.1 * Math.sin(g * 0.4), 0.15, -0.25], legR: [-0.15, 0.1 + 0.15 * Math.max(0, Math.sin(g * 0.5)), 0], head: [0.05, 0.1, 0.12] }} pos={[1.1, 0, 0]} rot={-0.6} />
    <Person look={DAVIDO} pose={{ ...base(g, 20), mood: dig ? "smile" : "flat", brow: dig ? 0 : 0.6,
      ...(dig ? { armL: [0.05, 0.25, -0.2], armR: [0.05, 0.25, -0.2], head: [0.4, 0, 0], look: [0, -1] as [number, number] }
        : { armR: [-0.85 - 0.5 * give, 0.05 - 0.3 * give, -1.4 + 0.9 * give], armL: [-0.85, 0.05, -1.4 + 0.15 * Math.sin(g * 0.6)], phoneR: "cash" as const, head: [0.3 - 0.3 * give, 0.3 * give, 0] }) }} pos={[-0.9, 0, 0.2]} rot={0.5} />
    {dig ? [-1, 1].map((s) => <mesh key={s} position={[-0.9 + s * 0.36, 1.05, 0.35]} scale={ramp(g, F(74), F(75))}><boxGeometry args={[0.18, 0.24, 0.05]} /><meshStandardMaterial color="#f4f1ea" /></mesh>) : null}
  </Canvas3>; };
const DadScene: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const wag = Math.sin(g * 0.55);
  const enter = Math.min(1, f / 26); const dx = 2.8 - 2.85 * ease(enter); const brochure = ramp(g, F(99), F(100) + 4); const up = g > F(103);
  return <Canvas3><Rig p={[-0.2, 2.8, 10.6]} l={[-0.8, 1.7, -0.8]} p2={[-0.4, 2.7, 9.2]} len={len} /><Parlour />
    <Person look={DAVIDO} pose={{ ...base(g, 40), ...SIT, armL: [-0.5, 0.1, -0.6], armR: [-0.5, 0.1, -0.6], head: up ? [-0.1, -0.35, 0] : [0.45, -0.2, 0], mood: up ? "shock" : "flat", brow: up ? 1 : 0, lean: up ? 0 : 0.2 }} pos={[-1.8, 0, -1.5]} />
    <group position={[dx, 0, 0.1]} rotation={[0, f < 26 ? -Math.PI / 2 : -0.85 + 0.15 * Math.sin(g * 0.03), 0]}>
      <Person look={DAD} pose={{ ...base(g), ...(f < 26 ? walk(g, 0.2) : {}), ...lip(g), brow: -0.3,
        armR: f < 26 ? [0, 0.2, -0.5] : [-1.55, 0.3 + 0.12 * wag, -1.2], armL: brochure > 0 ? [-1.4 * brochure, 0.2, -0.6] : [0.05, 0.3, -0.4], head: [0, 0.2 * wag * (f < 26 ? 0 : 1), 0] }} />
      {brochure > 0 ? <group position={[0.42, 1.88, 0]} rotation={[-1.4 * brochure, 0, 0.2]}><mesh position={[0, -0.95, 0.15]} rotation={[1.4 * brochure - 0.2, 0, 0]}><boxGeometry args={[0.55, 0.7, 0.02]} /><meshStandardMaterial color="#2d5fb8" /></mesh></group> : null}
    </group></Canvas3>; };
const Grind2: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const k = f < len / 2;
  return <Canvas3><Rig p={k ? [-1.2, 2.4, 5.6] : [1.2, 2.6, 6.2]} l={[0, 2.1, 0]} p2={k ? [-0.4, 2.5, 4.8] : [0.6, 2.5, 5.0]} len={len} /><TinyStudio g={g} night />
    {k ? <><Chair p={[0, 0, -0.4]} c="#e8e8e2" /><Person look={DAVIDO} pose={{ ...base(g), ...SIT, armR: [-1.0, 0.05, -0.9 + 0.1 * Math.sin(g * 0.9)], armL: [-1.0, 0.05, -1.0], head: [0.4, 0, 0.05], mood: "flat", look: [0, -1] }} pos={[0, -0.1, -0.3]} />
      <mesh position={[0, 1.55, 0.35]} rotation={[-1.1, 0, 0]}><planeGeometry args={[0.55, 0.4]} /><meshStandardMaterial color="#f7f3e6" side={THREE.DoubleSide} /></mesh></>
      : <><Person look={DAVIDO} pose={{ ...base(g), ...step(g, 0, 0.5), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: 0.3 + 0.7 * Math.abs(Math.sin(g * 0.42)), mood: "talk" }} /><MicPop p={[-0.5, 0, 0.7]} /></>}
    {Array.from({ length: 4 }, (_, i) => { const t = ((g + i * 9) % 36) / 36; return <mesh key={i} position={[0.3 - i * 0.18, 2.8 - t * 0.6 + (k ? -0.25 : 0), 0.5]} scale={[0.6, 1, 0.6]}><sphereGeometry args={[0.035, 6, 6]} /><meshStandardMaterial color="#9fd8ff" transparent opacity={1 - t} /></mesh>; })}
  </Canvas3>; };
const Stronger: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const flex = ramp(g, F(122), F(123));
  return <Canvas3><Rig p={[0.4, 2.2, 7.2]} l={[0, 2.0, 0]} p2={[0.2, 2.4, 5.8]} len={len} /><Compound g={g} />
    <Person look={DAVIDO} pose={{ ...base(g), mood: flex > 0.5 ? "smile" : "flat", brow: flex,
      armL: [-1.6 * flex - 0.1 * (1 - flex), 0.9 * flex + 0.2, -2.0 * flex], armR: [-1.6 * flex - 0.1, 0.9 * flex + 0.2, -2.0 * flex], legL: [0, 0, 0.12 * flex], legR: [0, 0, 0.12 * flex], bounce: hit(g, F(122), 8) * 0.15 }} pos={[0, 0, 0.6]} />
    <Puffs g={g} p={[0, 0.2, 0.6]} rate={5} c="#ffe9a8" size={0.25 * flex} rise={0.02} /></Canvas3>; };
const Party: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[-1.5, 2.6, 9.6]} l={[0, 1.9, 0]} p2={[1.2, 2.5, 8.4]} len={len} /><Compound g={g} />
    <Person look={DAVIDO} pose={{ ...base(g), ...step(g), mood: "smile" }} pos={[0, 0, 0.6]} />
    {[...FRIENDS, { ...FRIENDS[2], topColor: "#c2477a" }].map((l, i) => <Person key={i} look={l} pose={{ ...base(g, i * 13), ...step(g, i * 7, 0.8), mood: "smile" }} pos={[[-1.8, 1.8, -1.0, 1.0, -2.8][i], 0, [-0.2, -0.2, -1.4, -1.4, -0.9][i]]} rot={[0.45, -0.45, 0.25, -0.25, 0.6][i]} />)}
    <Person look={{ ...FRIENDS[3], scale: 0.6, hair: "short", hairColor: "#141110" }} pose={{ ...base(g, 50), ...step(g, 3, 1.2), mood: "smile" }} pos={[1.0, 0, 1.4]} rot={-0.3} />
    <Chair p={[2.9, 0, -1.4]} r={-0.6} /></Canvas3>; };
const Superstar2: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const up = ramp(g, F(145), F(146) + 4); const star = g > F(146);
  return <Canvas3><Rig p={[0, 3.6, 9.0]} l={[0, 2.6, 0]} p2={[0, 4.8, 13.0]} l2={[0, 2.4, 0]} len={len} /><Stage g={g} confetti={star} />
    <Person look={star ? STAR : DAVIDO} pose={{ ...base(g), ...(star ? step(g, 0, 0.5) : {}), ...(up > 0 ? { armL: [-2.7 * up - 0.1, 0.45, -0.2] as V3, armR: [-2.7 * up - 0.1, 0.45, -0.2] as V3 } : { armR: [-1.25, 0.2, -1.85] as V3, phoneR: "mic" as const, talk: Math.abs(Math.sin(g * 0.4)) }), mood: up > 0.5 ? "smile" : "talk", brow: up }} pos={[0, 0.5, 0]} />
    <Crowd g={g} /></Canvas3>; };
const Road: React.FC<ShotProps> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const stopAt = len - 40; const walking = f < stopAt;
  const z = -4 + Math.min(f, stopAt) * 0.055;
  return <Canvas3><Rig p={[1.6, 2.4, z + 6.4]} l={[0, 2.0, z]} p2={[0.8, 2.5, z + 5.0]} len={len} /><Compound g={g} />
    <group position={[0, 0, z]}><Person look={STAR} pose={{ ...base(g), ...(walking ? walk(g) : { armL: [0.05, 0.55, -1.9] as V3, armR: [0.05, 0.55, -1.9] as V3 }), ...(walking ? {} : lip(g)), mood: walking ? "smile" : "talk", look: walking ? [0.4, 0] as [number, number] : [0, 0] }} /></group>
    <Person look={{ ...FRIENDS[2], topColor: "#c2477a" }} pose={{ ...base(g, 30), armL: [-2.6, 0.5, -0.3 + 0.3 * Math.sin(g * 0.5)], mood: "smile" }} pos={[-3, 0, -2.2]} rot={0.6} /></Canvas3>; };
const QuestionShot: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const shrug = ramp(g, F(176), F(177));
  return <Canvas3><Rig p={[0.4, 2.3, 7.0]} l={[0, 1.8, 0]} p2={[0.15, 2.2, 5.2]} len={len} /><Compound g={g} />
    <Chair p={[0, 0, -0.1]} />
    <Person look={DAVIDO} pose={{ ...base(g), ...SIT, ...lip(g), armL: [-0.4 - 0.4 * hit(g, F(167), 30), 0.2 + 0.6 * shrug, -1.0 - 0.9 * shrug], armR: [-0.4, 0.2 + 0.6 * shrug, -1.0 - 0.9 * shrug], head: [0, 0.1 * Math.sin(g * 0.05), 0.15 * shrug], brow: 0.5 + 0.5 * shrug }} pos={[0, -0.1, 0]} /></Canvas3>; };
const EndCard2: React.FC<ShotProps> = ({ start }) => { const f = useCurrentFrame(); const g = start + f;
  return <AbsoluteFill>
    <Canvas3><Rig p={[0, 2.6, 9.2]} l={[0, 1.9, 0]} p2={[0, 2.6, 8.4]} len={90} /><Compound g={g} />
      <Person look={DAVIDO} pose={{ ...base(g), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile", brow: 0.8, head: [0, Math.sin(g * 0.06) * 0.15, 0.1] }} pos={[0, 0, 0.6]} />
      {FRIENDS.slice(0, 3).map((l, i) => <Person key={i} look={l} pose={{ ...base(g, i * 9), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile", head: [0, -0.3 + i * 0.3, 0] }} pos={[[-1.9, 1.9, -3.1][i], 0, [-0.4, -0.4, -1.4][i]]} rot={[0.4, -0.4, 0.5][i]} />)}</Canvas3>
    <div style={{ ...strokeText, position: "absolute", top: 180, left: 40, right: 40, textAlign: "center", fontSize: 112, lineHeight: 1.05, color: "#fff", transform: `scale(${interpolate(f, [0, 8], [0.7, 1], clamp)})` }}>What do you<br /><span style={{ color: "#ffe23b" }}>think?</span></div>
    <Pill text="COMMENT BELOW 👇" at={start + 12} top={1300} />
  </AbsoluteFill>; };

export const FULL_END = 1640;
export const FULL_FRAMES = FULL_END + 90;
export const DavidoFull: React.FC = () => {
  W = WORDS12; setVoiceEnv(VOICE_ENV);
  const f = useCurrentFrame();
  const SHOTS: { a: number; b: number; C: React.FC<ShotProps>; ui?: React.ReactNode }[] = [
    { a: 0, b: F(7) - 2, C: Hook3D },
    { a: F(7) - 2, b: F(18) - 2, C: WalkIn, ui: <Pill text="DAVIDO" at={F(7)} /> },
    { a: F(18) - 2, b: F(24) - 2, C: SameShot, ui: <><Pill text="SAME TALENT ✓" at={F(19)} /><Pill text="SAME CONFIDENCE ✓" at={F(21)} top={228} bg="#7a5cc6" /><Pill text="SAME ENERGY ✓" at={F(23)} top={306} bg="#e58a2b" /></> },
    { a: F(24) - 2, b: F(32) - 2, C: FallShot, ui: <Pill text="NO BILLIONAIRE DAD" at={F(26)} bg="#e5484d" /> },
    { a: F(32) - 2, b: F(37) - 2, C: Flashback, ui: <Pill text="OMO BABA OLOWO · 2012" at={F(33)} bg="#c8a227" /> },
    { a: F(37) - 2, b: F(58) - 2, C: Intro, ui: <><Pill text="BIG DREAM" at={F(51)} bg="#7a5cc6" /><Pill text="VERY SMALL BUDGET" at={F(55)} top={228} bg="#e5484d" /></> },
    { a: F(58) - 2, b: F(65) - 2, C: DamiDuro, ui: <Pill text="DAMI DURO · 2011" at={F(61)} /> },
    { a: F(65) - 2, b: F(73) - 2, C: Closet, ui: <Pill text="A DIFFERENT STORY" at={F(70)} bg="#7a5cc6" /> },
    { a: F(73) - 2, b: F(84) - 2, C: PayUp, ui: <><Pill text="STUDIO RAT" at={F(76)} /><Pill text="PAY FIRST" at={F(79)} top={228} bg="#e5484d" /></> },
    { a: F(84) - 2, b: F(105) - 2, C: DadScene, ui: <><Pill text="DAD SAYS NO" at={F(85)} bg="#e5484d" /><Pill text="OSUN STATE UNI ✓" at={F(100)} top={228} /><Pill text="BABCOCK ✗" at={F(103)} top={306} bg="#e5484d" /></> },
    { a: F(105) - 2, b: F(118) - 2, C: Grind2, ui: <Pill text="WORK ETHIC" at={F(107)} /> },
    { a: F(118) - 2, b: F(124) - 2, C: Stronger, ui: <Pill text="EVEN STRONGER" at={F(121)} bg="#e58a2b" /> },
    { a: F(124) - 2, b: F(137) - 2, C: Party, ui: <><Pill text="CONSISTENCY" at={F(125)} /><Pill text="ENERGY" at={F(127)} top={228} bg="#e58a2b" /><Pill text="PEOPLE" at={F(131)} top={306} bg="#7a5cc6" /></> },
    { a: F(137) - 2, b: F(147) - 2, C: Superstar2, ui: <Pill text="SUPERSTAR" at={F(146)} bg="#e5b82b" /> },
    { a: F(147) - 2, b: F(162) - 2, C: Road, ui: <><Pill text="DIFFERENT ROUTE" at={F(150)} bg="#7a5cc6" /><Pill text="SAME DAVIDO" at={F(155)} top={228} /></> },
    { a: F(162) - 2, b: FULL_END, C: QuestionShot, ui: <Pill text="OMO BABA OLOWO?" at={F(173)} bg="#e5484d" /> },
    { a: FULL_END, b: FULL_FRAMES, C: EndCard2 },
  ];
  const beats = [F(5), F(19), F(21), F(23), F(29), F(52), F(56), F(85), F(104), F(122), F(146)];
  const punch = 1 + Math.max(0, ...beats.map((b) => hit(f, b, 8))) * 0.045;
  const talking = (x: number) => W.some((w) => x >= w.at - 3 && x < w.end + 3);
  const music = (x: number) => { let d = 0; for (let k = -6; k <= 6; k += 3) d += talking(x + k) ? 1 : 0;
    return (0.36 - 0.08 * (d / 5)) * Math.min(1, x / 6) * (x > FULL_END ? 1.2 : 1) * (x > FULL_FRAMES - 30 ? Math.max(0, (FULL_FRAMES - x) / 30) : 1); };
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    </AbsoluteFill>
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(7) - 2 ? <Hook /> : null}
    <Caption until={FULL_END} />
    <Audio src={staticFile("media/voice.mp3")} />
    <Audio src={staticFile("music.wav")} volume={(x) => music(x)} />
  </AbsoluteFill>;
};
