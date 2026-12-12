// "What if Fireboy was an actual fire boy?" in the approved What If cartoon format (Davido v2 master, Mr Eazi update).
// Our own respectful caricature; the fire kingdom and the water girl are original designs (no copied show characters).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { WORDS } from "./speech";
import { FONT, Lights, Look, Person, Pose, V3, clamp, ease, ramp } from "./kit";
import { Canvas3, Confetti3D, Crowd, FRIENDS, MicPop, PRODUCER, Parlour, Pill, Rig, Stage, TinyStudio, strokeText } from "./sets1";
import { Chair, Compound, Dust, Palm, Puffs, SIT, base, hit, lip, step, walk } from "./sets2";
import { Actor, Ball, Bedroom, Crown, ExamHall, MUM, Pitch, Sign, Sparkles } from "./lib3";

const W = WORDS;
const F = (i: number) => W[i].at;
type SP = { start: number; len: number };
const useG = (start: number) => start + useCurrentFrame();

// ---------------- cast ----------------
const FB_FACE = { skin: "#6b4128", hair: "twists" as const, hairColor: "#141110" };
const FIREBOY: Look = { ...FB_FACE, top: "jacket", topColor: "#d8452b", under: "#1c1c22", pants: "#1c1c22", chain: true };
const KIDFB: Look = { ...FB_FACE, top: "tee", topColor: "#ff8a30", pants: "#3f5c8f", scale: 0.6 };
const TEEN: Look = { ...FB_FACE, top: "hoodie", topColor: "#d8452b", pants: "#2c3140", scale: 0.85 };
const HERO: Look = { ...FB_FACE, top: "jacket", topColor: "#2d3a52", under: "#d8452b", pants: "#2d3a52", shoes: "#1c1c22" };
const FIREDAD: Look = { skin: "#5e3a22", hair: "short", hairColor: "#bdbdbd", beard: "#d0d0d0", top: "jacket", topColor: "#8a1f1f", under: "#c9a227", pants: "#8a1f1f", shoes: "#2a1d14", scale: 1.05 };
const FIREMUM: Look = { ...MUM, topColor: "#e5484d", pants: "#e5484d" };
const NURSE: Look = { skin: "#8a5534", hair: "bun", hairColor: "#141110", top: "tee", topColor: "#f4f4f2", pants: "#f4f4f2", shoes: "#f4f4f2" };
const NURSE2: Look = { ...NURSE, skin: "#5e3a24", hair: "puffs" };
const TEACHER: Look = { skin: "#5e3a22", hair: "short", hairColor: "#9a9a9a", top: "jacket", topColor: "#5a4a3a", under: "#f3f0e6", pants: "#3b3b45", glasses: "clear" };
const TEACHER2: Look = { ...MUM, topColor: "#7a5cc6", pants: "#7a5cc6", glasses: "clear" };
const FF: Look = { skin: "#714429", hair: "short", hairColor: "#141110", top: "jacket", topColor: "#2d3a52", under: "#2d3a52", pants: "#2d3a52", shoes: "#1c1c22" };
const FF2: Look = { ...FF, skin: "#5e3a24", beard: "#141110" };
const FF3: Look = { ...FF, skin: "#8a5534" };
const WATERGIRL: Look = { skin: "#8a5534", hair: "puffs", hairColor: "#1b2a5a", top: "tee", topColor: "#3aa0e8", pants: "#1f5fa8", shoes: "#f4f4f2", hoops: true };
const SHOP: Look = { skin: "#5e3a22", hair: "beanie", hatColor: "#2f9e6a", top: "tee", topColor: "#e7a83a", pants: "#3b3b45" };
const KIDS: Look[] = [{ ...FRIENDS[0], scale: 0.6 }, { ...FRIENDS[1], scale: 0.6 }, { ...FRIENDS[2], scale: 0.6 }, { ...FRIENDS[3], scale: 0.6, hair: "short" }];

// ---------------- fire, water, props ----------------
const Flame: React.FC<{ g: number; p: V3; s?: number; o?: number; light?: boolean }> = ({ g, p, s = 1, o = 0, light = true }) => (
  <group position={p} scale={s}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0.05 * Math.sin(g * 0.3 + i + o), 0.3 + 0.06 * Math.sin(g * 0.5 + i + o), 0]} scale={[1 - i * 0.25, 1 + 0.2 * Math.sin(g * 0.6 + i * 2 + o), 1 - i * 0.25]}>
      <coneGeometry args={[0.32, 0.85, 7]} /><meshBasicMaterial color={["#ff5a14", "#ffab2e", "#fff0a0"][i]} transparent opacity={0.9} /></mesh>)}
    {light ? <pointLight position={[0, 0.5, 0.3]} intensity={3 + Math.sin(g * 0.8 + o)} distance={5} color="#ff8a30" /> : null}
  </group>
);
const Embers: React.FC<{ g: number; p: V3; spread?: number }> = ({ g, p, spread = 1.5 }) => <>{Array.from({ length: 14 }, (_, i) => { const t = ((g * 0.015 + i * 0.071) % 1);
  return <mesh key={i} position={[p[0] + ((i * 0.618) % 1 - 0.5) * spread + Math.sin(g * 0.05 + i) * 0.2, p[1] + t * 3, p[2] + ((i * 0.37) % 1 - 0.5) * spread * 0.5]} scale={0.04 * (1 - t)}><sphereGeometry args={[1, 5, 4]} /><meshBasicMaterial color="#ffb040" /></mesh>; })}</>;
const FireJets: React.FC<{ g: number }> = ({ g }) => <>{[-3.6, 3.6].map((x, i) => { const k = (Math.sin(g * 0.18 + i * 1.5) + 1) / 2; return <group key={x} position={[x, 0.5, 1.4]}>
  <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.18, 0.22, 0.3, 10]} /><meshStandardMaterial color="#222" /></mesh>
  <Flame g={g} p={[0, 0.2, 0]} s={0.6 + 1.6 * k} o={i * 3} /></group>; })}</>;
const WaterStream: React.FC<{ g: number; from: V3; to: V3; k: number }> = ({ g, from, to, k }) => {
  if (k <= 0) return null; const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  return <>{Array.from({ length: 26 }, (_, i) => { const t = ((i / 26 + g * 0.04) % 1) * k; const pt = a.clone().lerp(b, t); pt.y += Math.sin(t * Math.PI) * 1.2;
    return <mesh key={i} position={pt} scale={0.09 + 0.05 * Math.sin(i)}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color="#5ec8ff" transparent opacity={0.85} emissive="#2a8fd0" emissiveIntensity={0.3} /></mesh>; })}</>;
};
const Plantain: React.FC<{ p: V3; k: number }> = ({ p, k }) => (
  <group position={p} rotation={[0, 0.4, Math.PI / 2 - 0.25]} scale={0.6 + 0.4 * k}>
    <mesh castShadow><capsuleGeometry args={[0.11, 0.42, 4, 10]} /><meshStandardMaterial color={new THREE.Color("#e8b33a").lerp(new THREE.Color("#8a4a1a"), 0.55 * k)} roughness={0.7} /></mesh>
    {[[0.06, 0.1, 0.08], [-0.05, -0.08, 0.09], [0.02, -0.18, -0.07], [0.0, 0.2, -0.08]].map((q, i) => <mesh key={i} position={q as V3} scale={k}><sphereGeometry args={[0.035, 5, 4]} /><meshStandardMaterial color="#2a1408" /></mesh>)}
  </group>
);
const Baby: React.FC<{ g: number; p: V3; fire?: number }> = ({ g, p, fire = 1 }) => (
  <group position={p}>
    <mesh scale={[0.7, 0.55, 1]}><sphereGeometry args={[0.32, 12, 10]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
    <mesh position={[0, 0.12, 0.32]}><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color="#6b4128" flatShading /></mesh>
    {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.15, 0.47]}><sphereGeometry args={[0.02, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>)}
    <mesh position={[0, 0.07, 0.48]} scale={[1.4, 0.6, 1]}><sphereGeometry args={[0.022, 6, 4]} /><meshBasicMaterial color="#3b0e12" /></mesh>
    {fire > 0 ? <Flame g={g} p={[0, 0.22, 0.3]} s={0.22 * fire} light /> : null}
  </group>
);
const Helmet: React.FC<{ y?: number }> = ({ y = 2.84 }) => (
  <group position={[0, y, 0.02]}><mesh><sphereGeometry args={[0.45, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2c21b" roughness={0.35} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.44, 0.6, 20]} /><meshStandardMaterial color="#f2c21b" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.2, 0.36]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.2, 0.18, 0.04]} /><meshStandardMaterial color="#c9a227" metalness={0.6} /></mesh></group>
);
const NurseCap: React.FC = () => <mesh position={[0, 2.86, 0.05]} rotation={[-0.2, 0, 0]}><boxGeometry args={[0.36, 0.14, 0.2]} /><meshStandardMaterial color="#ffffff" /></mesh>;
const Extinguisher: React.FC<{ p: V3; r?: V3 }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}><mesh><cylinderGeometry args={[0.11, 0.11, 0.5, 12]} /><meshStandardMaterial color="#d8222c" roughness={0.4} /></mesh>
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.08, 0.1, 0.18]} /><meshStandardMaterial color="#222" /></mesh></group>
);
const Notes: React.FC<{ g: number; p: V3 }> = ({ g, p }) => <>{Array.from({ length: 6 }, (_, i) => { const t = ((g * 0.018 + i * 0.17) % 1);
  return <group key={i} position={[p[0] + Math.sin(i * 2 + g * 0.04) * 0.9, p[1] + t * 2.2, p[2]]} scale={0.9 - t * 0.4}>
    <mesh><sphereGeometry args={[0.08, 8, 6]} /><meshBasicMaterial color={i % 2 ? "#ffe07a" : "#ff8a30"} transparent opacity={1 - t} /></mesh>
    <mesh position={[0.07, 0.16, 0]}><boxGeometry args={[0.02, 0.3, 0.02]} /><meshBasicMaterial color={i % 2 ? "#ffe07a" : "#ff8a30"} transparent opacity={1 - t} /></mesh></group>; })}</>;

// ---------------- sets ----------------
const DarkRoom: React.FC<{ g: number }> = () => (<><Lights bg="#1a1020" floor="#241826" warm="#ffd0b0" fog={[8, 20]} /><ambientLight intensity={-0.4} /></>);
const FireLand: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#4a1a1a" floor="#3a2626" warm="#ffb080" fog={[14, 34]} />
    <mesh position={[0, 3.5, -16]}><coneGeometry args={[6, 7, 7]} /><meshStandardMaterial color="#2a1a1a" flatShading /></mesh>
    <mesh position={[0, 7.05, -16]}><cylinderGeometry args={[1.2, 1.6, 0.2, 8]} /><meshBasicMaterial color="#ff6a1a" /></mesh>
    <Puffs g={g} p={[0, 7.3, -16]} rate={10} c="#3a2a2a" size={0.9} rise={0.05} />
    {[[-4, -3, 0.3], [3.5, -4, -0.4]].map(([x, z, r], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, r]} position={[x, 0.01, z]}><planeGeometry args={[1.2, 9]} /><meshBasicMaterial color={i ? "#ff7a1a" : "#ff5a14"} /></mesh>)}
    {[[-3, -1.5], [3, -1.5], [-5, -4], [5, -4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.07, 0.09, 2.2, 6]} /><meshStandardMaterial color="#2a1a14" /></mesh>
      <Flame g={g} p={[0, 2.15, 0]} s={0.45} o={i * 2} light={i < 2} /></group>)}
    {[-2.2, 2.2].map((x) => <group key={x} position={[x, 0, -3.6]}><mesh position={[0, 2.2, 0]}><boxGeometry args={[0.1, 4.4, 0.1]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.55, 3.4, 0]} rotation={[0, 0, Math.sin(g * 0.06 + x) * 0.05]}><planeGeometry args={[1.0, 1.8]} /><meshStandardMaterial color="#b0201c" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.55, 3.5, 0.01]}><circleGeometry args={[0.28, 14]} /><meshBasicMaterial color="#ffab2e" /></mesh></group>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[((i * 1.7) % 12) - 6, 0.3, -2 - (i % 3) * 2.2]} rotation={[i, i * 2, 0]}><dodecahedronGeometry args={[0.4 + (i % 3) * 0.2, 0]} /><meshStandardMaterial color="#3a2a2a" flatShading /></mesh>)}
    <Embers g={g} p={[0, 0.2, -1]} spread={8} />
  </>
);
const Throne: React.FC<{ g: number; p: V3 }> = ({ g, p }) => (
  <group position={p}><mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[1.3, 0.3, 1.1]} /><meshStandardMaterial color="#1c1c22" metalness={0.4} /></mesh>
    <mesh position={[0, 2.1, -0.5]} castShadow><boxGeometry args={[1.3, 2.4, 0.2]} /><meshStandardMaterial color="#1c1c22" metalness={0.4} /></mesh>
    <mesh position={[0, 2.6, -0.38]}><boxGeometry args={[1.0, 1.4, 0.05]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} /></mesh>
    {[-0.75, 0.75].map((x, i) => <Flame key={x} g={g} p={[x, 3.3, -0.5]} s={0.35} o={i * 2} light={false} />)}</group>
);
const Hospital: React.FC<{ g: number; fire?: number; alarm?: boolean }> = ({ g, fire = 0, alarm }) => (
  <>
    <Lights bg="#dff0ea" floor="#c8d8d4" warm="#ffffff" fog={[14, 30]} />
    <mesh position={[0, 3, -2.8]} receiveShadow><boxGeometry args={[14, 6, 0.2]} /><meshStandardMaterial color={alarm && g % 16 < 8 ? "#f2c4c0" : "#cfeee4"} /></mesh>
    <mesh position={[0, 0.6, -2.68]}><boxGeometry args={[14, 1.2, 0.04]} /><meshStandardMaterial color="#9fd8c4" /></mesh>
    <Sign p={[-2.6, 4.2, -2.66]} w={2.2} h={0.6} text="LABOUR ROOM" bg="#2f9e6a" fg="#ffffff" />
    {alarm ? <mesh position={[2.6, 4.6, -2.65]}><sphereGeometry args={[0.18, 10, 8]} /><meshBasicMaterial color={g % 16 < 8 ? "#ff2a2a" : "#551010"} /></mesh> : null}
    {/* bed */}
    <group position={[-2.6, 0, -1.4]}><mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[1.4, 0.2, 2.4]} /><meshStandardMaterial color="#f4f4f2" /></mesh>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.3, 0.6, 2.2]} /><meshStandardMaterial color="#b9bcc4" metalness={0.4} /></mesh>
      <mesh position={[0, 1.05, -0.9]}><boxGeometry args={[1.0, 0.25, 0.5]} /><meshStandardMaterial color="#ffffff" /></mesh></group>
    {/* monitor + IV */}
    <group position={[-4.0, 0, -2.2]}><mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.05, 0.05, 2, 6]} /><meshStandardMaterial color="#888" /></mesh>
      <mesh position={[0, 2.1, 0]}><boxGeometry args={[0.8, 0.55, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0, 2.1, 0.11]}><planeGeometry args={[0.7, 0.45]} /><meshBasicMaterial color="#0a2a1a" /></mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-0.3 + i * 0.066, 2.1 + ((i + Math.floor(g / 3)) % 5 === 0 ? 0.12 : 0), 0.12]}><boxGeometry args={[0.06, 0.02, 0.01]} /><meshBasicMaterial color="#5dff9a" /></mesh>)}</group>
    {/* curtain on a rail, catching fire */}
    <mesh position={[3.4, 4.6, -1.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 3.4, 6]} /><meshStandardMaterial color="#aaa" /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[2.0 + i * 0.55, 2.5, -1.4 + (i % 2) * 0.12]}><planeGeometry args={[0.55, 4.2]} /><meshStandardMaterial color={fire > 0.5 ? "#8a6a5a" : "#7fc4d8"} side={THREE.DoubleSide} /></mesh>)}
    {fire > 0 ? [2.2, 3.0, 3.8, 4.4].map((x, i) => <Flame key={x} g={g} p={[x, 0.2 + i * 0.4, -1.2]} s={0.8 * fire} o={i * 2} light={i % 2 === 0} />) : null}
    {fire > 0 ? <Puffs g={g} p={[3.2, 3.4, -1.3]} rate={7} c="#5a5a62" size={0.4 * fire} rise={0.03} /> : null}
    {/* crib */}
    <group position={[0.2, 0, -0.6]}><mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[1.2, 0.1, 0.8]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.55 + i * 0.137, 1.2, 0.38]}><cylinderGeometry args={[0.02, 0.02, 0.6, 4]} /><meshStandardMaterial color="#f4f1ea" /></mesh>)}
      {[[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]].map(([x, z], i) => <mesh key={`l${i}`} position={[x, 0.45, z]}><cylinderGeometry args={[0.03, 0.03, 0.9, 4]} /><meshStandardMaterial color="#f4f1ea" /></mesh>)}</group>
  </>
);
const Kiosk: React.FC<{ g: number }> = ({ g }) => (
  <group position={[1.6, 0, -1.6]}>
    <mesh position={[0, 1.4, -0.6]} castShadow><boxGeometry args={[2.8, 2.8, 1.4]} /><meshStandardMaterial color="#3e8ed0" /></mesh>
    <mesh position={[0, 1.6, 0.11]}><boxGeometry args={[2.4, 1.6, 0.05]} /><meshStandardMaterial color="#2a2f3a" /></mesh>
    {[1.0, 1.55, 2.1].map((y) => <mesh key={y} position={[0, y, 0.15]}><boxGeometry args={[2.3, 0.05, 0.25]} /><meshStandardMaterial color="#c88f5f" /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.9 + (i % 3) * 0.9 + 0.1, 1.15 + Math.floor(i / 3) * 0.55, 0.18]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.1, 0.4, 4, 8]} /><meshStandardMaterial color="#d99a4a" /></mesh>)}
    <mesh position={[0, 0.6, 0.5]} castShadow><boxGeometry args={[2.8, 1.2, 0.5]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
    <mesh position={[0, 3.0, 0.4]} rotation={[0.35, 0, 0]}><boxGeometry args={[3.2, 0.06, 1.4]} /><meshStandardMaterial color={g % 2 ? "#e5484d" : "#e5484d"} /></mesh>
    <Sign p={[0, 2.75, 0.13]} w={2.0} h={0.45} text="MAMA T BREAD" bg="#f2c21b" fg="#1d1d1f" />
  </group>
);
const FireTruck: React.FC<{ p: V3; r?: number; g: number; lights?: boolean }> = ({ p, r = 0, g, lights }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[4.6, 1.6, 2.0]} /><meshStandardMaterial color="#d8222c" roughness={0.4} flatShading /></mesh>
    <mesh position={[2.85, 1.0, 0]} castShadow><boxGeometry args={[1.3, 1.6, 2.0]} /><meshStandardMaterial color="#d8222c" roughness={0.4} flatShading /></mesh>
    <mesh position={[3.1, 1.35, 0]}><boxGeometry args={[0.9, 0.6, 2.02]} /><meshStandardMaterial color="#25303d" /></mesh>
    <mesh position={[0, 0.75, 1.01]}><boxGeometry args={[4.6, 0.12, 0.02]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
    <Sign p={[-0.4, 1.35, 1.02]} w={2.6} h={0.45} text="FIRE SERVICE" bg="#d8222c" fg="#ffffff" />
    <mesh position={[-0.3, 2.15, 0]} rotation={[0, 0, 0.06]}><boxGeometry args={[4.0, 0.12, 0.5]} /><meshStandardMaterial color="#c9ccd4" metalness={0.6} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-2.1 + i * 0.4, 2.2, 0]}><boxGeometry args={[0.04, 0.06, 0.52]} /><meshStandardMaterial color="#9a9ca4" /></mesh>)}
    {[[-1.5, 1.0], [1.4, 1.0], [2.9, 1.0], [-1.5, -1.0], [1.4, -1.0], [2.9, -1.0]].map(([x, z], i) => <mesh key={i} position={[x, 0.4, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.4, 0.4, 0.3, 14]} /><meshStandardMaterial color="#151515" /></mesh>)}
    {[-0.4, 0.4].map((z, i) => <mesh key={z} position={[2.9, 1.9, z]}><boxGeometry args={[0.3, 0.15, 0.3]} /><meshBasicMaterial color={lights && (g + i * 8) % 16 < 8 ? "#ff2a2a" : "#5a1010"} /></mesh>)}
    {[-1.0, -0.4, 0.2, 0.8].map((x) => <mesh key={x} position={[x, 1.3, -1.01]}><circleGeometry args={[0.18, 12]} /><meshStandardMaterial color="#c9ccd4" metalness={0.6} side={THREE.DoubleSide} /></mesh>)}
  </group>
);
const Station: React.FC<{ g: number; alarm?: boolean }> = ({ g, alarm }) => (
  <>
    <Lights bg="#cfe3f2" floor="#9a9a9a" warm="#fff3e0" fog={[18, 40]} />
    <group position={[0, 0, -5.5]}><mesh position={[0, 2.8, 0]} castShadow receiveShadow><boxGeometry args={[14, 5.6, 2]} /><meshStandardMaterial color="#b4472f" roughness={0.9} /></mesh>
      {[-3.2, 0, 3.2].map((x) => <mesh key={x} position={[x, 1.6, 1.02]}><boxGeometry args={[2.6, 3.2, 0.05]} /><meshStandardMaterial color={alarm && g % 16 < 8 ? "#ffd0c8" : "#e8e2d4"} /></mesh>)}
      <Sign p={[0, 4.4, 1.03]} w={6} h={0.9} text="FIRE STATION" bg="#1d1d24" fg="#ffffff" />
      {alarm ? <mesh position={[5.4, 4.3, 1.1]}><sphereGeometry args={[0.3, 12, 10]} /><meshBasicMaterial color={g % 12 < 6 ? "#ff2a2a" : "#551010"} /></mesh> : null}</group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1]}><planeGeometry args={[16, 0.12]} /><meshBasicMaterial color="#f2c21b" /></mesh>
    <Palm p={[-6.5, 0, -3.5]} g={g} />
  </>
);
const BurningBuilding: React.FC<{ g: number; fire: number; out?: number }> = ({ g, fire, out = 0 }) => (
  <>
    <Lights bg="#f0b48a" floor="#a69a8a" warm="#fff0d6" fog={[18, 40]} />
    <group position={[0, 0, -5.2]}>
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[7, 7.2, 3]} /><meshStandardMaterial color={out > 0.5 ? "#8a8a8a" : "#e8d8b8"} roughness={0.9} /></mesh>
      {[1.4, 3.6, 5.8].flatMap((y) => [-2.2, 0, 2.2].map((x) => ({ x, y }))).map(({ x, y }, i) => <group key={i}><mesh position={[x, y, 1.52]}><boxGeometry args={[1.1, 1.1, 0.05]} /><meshStandardMaterial color="#2a1a14" /></mesh>
        {fire > 0 && (i * 7) % 3 !== 1 ? <Flame g={g} p={[x, y - 0.55, 1.7]} s={1.15 * fire} o={i} light={i % 3 === 0} /> : null}</group>)}
    </group>
    {fire > 0 ? <Puffs g={g} p={[0, 7.6, -5]} rate={9} c="#3a3a40" size={1.0 * fire} rise={0.06} /> : null}
    {out > 0 ? <Puffs g={g} p={[0.5, 4, -3.4]} rate={6} c="#f4f4f2" size={0.8 * out} rise={0.05} /> : null}
    <Embers g={g} p={[0, 1, -3.5]} spread={6 * fire} />
  </>
);

// ---------------- shots ----------------
const Hook3D: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 4.4, 12.0]} l={[0, 2.6, 0]} p2={[0, 3.6, 9.4]} len={len} /><Stage g={g} confetti /><FireJets g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), ...step(g, 0, 0.5), ...lip(g), armR: [-1.25, 0.2, -1.85], phoneR: "mic", armL: [-1.2, 0.4, -1.6], phoneL: "flame" }} p={[0, 0.5, 0]} /><Crowd g={g} /></Canvas3>; };
const Superstar: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 3.2, 9.5]} l={[0, 2.5, 0]} p2={[0, 2.9, 7.8]} len={len} /><Stage g={g} confetti /><FireJets g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), ...step(g, 0, 0.8), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: Math.abs(Math.sin(g * 0.4)), mood: "talk" }} p={[0, 0.5, 0]} /><Crowd g={g} /></Canvas3>; };
const Power: React.FC<SP> = ({ start, len }) => { const g = useG(start); const k = ramp(g, F(23), F(26));
  return <Canvas3><Rig p={[0.4, 2.5, 6.0]} l={[0, 2.1, 0]} p2={[0.2, 2.45, 4.2]} len={len} /><DarkRoom g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), ...lip(g), armL: [-1.25 * k - 0.15, 0.3, -1.6 * k - 0.4], phoneL: k > 0.3 ? "flame" : null, head: [0.1 * k, -0.25 * k, 0], look: [0.5 * k, -0.3 * k], brow: k }} p={[0, 0, 0.6]} />
    <Embers g={g} p={[0.5, 1.8, 0.8]} spread={1.2 * k} />
    <pointLight position={[0.5, 2.0, 1.4]} intensity={4 * k} distance={4} color="#ff8a30" /></Canvas3>; };
const Origin: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const fire = g >= F(35) - 2;
  if (!fire) return <Canvas3><Rig p={[0.6, 2.6, 8.0]} l={[0, 2.2, 0]} p2={[0.4, 2.6, 7.0]} len={F(35) - 2 - start} /><Compound g={g} />
    <mesh position={[-1.9, 1.3, -0.8]}><cylinderGeometry args={[0.05, 0.05, 2.6, 6]} /><meshStandardMaterial color="#555" /></mesh>
    <Sign p={[-1.9, 2.8, -0.78]} w={1.8} h={0.8} text={"WELCOME TO\nOGUN STATE"} bg="#2f9e6a" fg="#ffffff" />
    <Actor look={FIREBOY} pose={{ ...base(g), ...lip(g), armR: [-0.3, 0.6, -0.2 + 0.4 * Math.sin(g * 0.3)], head: [0, 0.4 * Math.sin(g * 0.2), 0], mood: "talk" }} p={[0.5, 0, 0.6]} /></Canvas3>;
  const k = ramp(g, F(35) - 2, F(35) + 10);
  return <Canvas3><Rig p={[0.8, 2.8, 9.4]} l={[0, 2.2, 0]} p2={[0.4, 2.6, 7.6]} len={start + len - F(35)} /><FireLand g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), mood: "smile", brow: 0.6, armL: [-2.6 * k, 0.5, -0.4], armR: [-2.6 * k, 0.5, -0.4], phoneL: "flame", phoneR: "flame" }} p={[0, 0, 0.6]} /></Canvas3>; };
const AlbumShot: React.FC<SP> = ({ start, len }) => { const g = useG(start); const up = ramp(g, F(48), F(50));
  return <Canvas3><Rig p={[-0.6, 2.6, 7.6]} l={[0, 2.2, 0]} p2={[-0.3, 2.6, 6.0]} len={len} /><FireLand g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), ...lip(g), mood: "smile", armR: [-1.6 * up - 0.2, 0.25, -0.6 * up - 0.4], armL: [-1.6 * up - 0.2, -0.05, -0.6 * up - 0.4], brow: up }} p={[0, 0, 0.6]}>
      {up > 0 ? <group position={[0, 1.95 + 0.6 * up, 0.75]} scale={up}><mesh><boxGeometry args={[1.0, 1.0, 0.03]} /><meshStandardMaterial color="#1c1c22" /></mesh>
        <Sign p={[0, 0, 0.02]} w={0.92} h={0.92} text={"ZUKO!"} bg="#b0201c" fg="#ffe9a8" /></group> : null}</Actor>
    <Embers g={g} p={[0, 1, 0.6]} spread={3} /></Canvas3>; };
const Born: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.6, 2.8, 6.4]} l={[0.2, 1.4, -0.6]} p2={[0.4, 2.6, 5.4]} len={len} /><Hospital g={g} />
    <Baby g={g} p={[0.2, 1.1, -0.6]} fire={0.8 + 0.2 * Math.sin(g * 0.2)} />
    {[[-1.2, 0.4, 0.8, NURSE], [1.6, 0.3, -0.8, NURSE2]].map(([x, z, r, l], i) => <Actor key={i} look={l as Look} pose={{ ...base(g, i * 13), mood: "shock", brow: 1, lean: 0.25, head: [0.3, 0, 0], armL: [-0.6, 0.2, -1.6], armR: [-0.6, 0.2, -1.6] }} p={[x as number, 0, z as number]} r={r as number}><NurseCap /></Actor>)}
    <Actor look={FIREDAD} pose={{ ...base(g, 40), mood: "smile", brow: 0.6, head: [0.3, 0, 0] }} p={[-0.2, 0, -1.9]} />
  </Canvas3>; };
const Burns: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const fire = ramp(g, F(68), F(70));
  return <Canvas3><Rig p={[1.2, 2.8, 7.6]} l={[1.0, 1.8, -1]} p2={[0.8, 2.6, 6.6]} len={len} /><Hospital g={g} fire={fire} alarm={fire > 0.2} />
    <Baby g={g} p={[0.2, 1.1, -0.6]} fire={1.2} />
    <Actor look={NURSE} pose={{ ...base(g), ...walk(g, 0.4, 1.2), mood: "shock", brow: 1, armL: [-2.6, 0.5, -0.4], armR: [-2.6, 0.5, -0.4] }} p={[-3 + ((f * 0.09) % 6), 0, 0.8]} r={Math.PI / 2}><NurseCap /></Actor>
    <Actor look={NURSE2} pose={{ ...base(g, 20), mood: "shock", brow: 1, armR: [-1.2, 0.1, -0.5], armL: [-1.2, -0.1, -0.5], lean: 0.2 }} p={[2.4, 0, 0.6]} r={-0.9}><NurseCap /><Extinguisher p={[0, 1.4, 0.7]} r={[1.2, 0, 0]} />
      <Puffs g={g} p={[0, 1.4, 1.2]} rate={4} c="#f4f4f2" size={0.15} rise={0.002} /></Actor>
  </Canvas3>; };
const WarmingUp: React.FC<SP> = ({ start, len }) => { const g = useG(start); const shrug = ramp(g, F(91), F(92));
  return <Canvas3><Rig p={[0.4, 2.6, 6.8]} l={[0, 1.9, -0.4]} p2={[0.2, 2.5, 5.6]} len={len} /><Hospital g={g} fire={0.25} />
    <Actor look={FIREMUM} pose={{ ...base(g, 10), mood: "smile", armL: [-1.0, -0.1, -1.4], armR: [-1.0, -0.1, -1.4], head: [0.35, 0, 0] }} p={[-0.9, 0, -0.2]} r={0.4}><Baby g={g} p={[0, 1.55, 0.55]} fire={1 + 0.6 * shrug} /></Actor>
    <Actor look={FIREDAD} pose={{ ...base(g), ...lip(g), armL: [-0.3 - 0.4 * shrug, 0.3 + 0.5 * shrug, -1.0 - 0.9 * shrug], armR: [-0.3 - 0.4 * shrug, 0.3 + 0.5 * shrug, -1.0 - 0.9 * shrug], brow: 0.5 + 0.5 * shrug }} p={[0.7, 0, -0.1]} r={-0.5} />
    <Actor look={NURSE} pose={{ ...base(g, 20), mood: "shock", brow: 1, armL: [-0.7, 0.1, -1.9], armR: [-0.15, 0.22, -0.7] }} p={[2.2, 0, 0.6]} r={-1.0}><NurseCap /></Actor>
  </Canvas3>; };
const GrowingUp: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const x = 2 - f * 0.05;
  return <Canvas3><Rig p={[x + 0.6, 2.0, 6.0]} l={[x, 1.2, 0]} p2={[x + 0.3, 1.9, 5.2]} len={len} /><Compound g={g} />
    <Actor look={KIDFB} pose={{ ...base(g), ...walk(g, 0.3, 1), mood: "flat" }} p={[x, 0, 0.6]} r={-Math.PI / 2} />
    {Array.from({ length: 6 }, (_, i) => <group key={i}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + 0.5 + i * 0.4, 0.01, 0.6 + (i % 2 ? 0.1 : -0.1)]}><circleGeometry args={[0.09, 10]} /><meshBasicMaterial color="#2a1a14" /></mesh>
      <Puffs g={g + i * 5} p={[x + 0.5 + i * 0.4, 0.05, 0.6]} rate={6} c="#8a8a8a" size={0.05} rise={0.01} /></group>)}
  </Canvas3>; };
const Football: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const touch = F(109); const k = ramp(g, touch, touch + 18);
  const kick = hit(g, touch - 4, 10);
  return <Canvas3><Rig p={[1.6, 2.0, 6.0]} l={[0, 1.0, 0]} p2={[1.0, 1.7, 4.6]} len={len} /><Pitch g={g} />
    <Actor look={KIDFB} pose={{ ...base(g), ...(g < touch - 6 ? step(g, 0, 0.5) : {}), legR: [-0.9 * kick, 0.4 * kick, 0], mood: k > 0.5 ? "shock" : "smile", brow: k, look: [0, -0.6] }} p={[-0.3, 0, 0.3]} r={0.4} />
    {k < 0.3 ? <Ball p={[0.25 - kick * 0.1, 0.16, 0.7]} spin={g * 0.2} /> : <Plantain p={[0.25, 0.16, 0.7]} k={k} />}
    {g > touch ? <Flame g={g} p={[0.25, 0.0, 0.7]} s={0.3 * (1 - k)} light={false} /> : null}
    {g > touch ? <Puffs g={g} p={[0.25, 0.3, 0.7]} rate={5} c="#7a7a7a" size={0.12} /> : null}
    {KIDS.slice(0, 3).map((l, i) => <Actor key={i} look={l} pose={{ ...base(g, i * 9), mood: k > 0.5 ? "shock" : "smile", brow: k, armL: k > 0.5 ? [-0.7, 0.1, -1.9] : [-0.15, 0.22, -0.7], armR: k > 0.5 ? [-0.7, 0.1, -1.9] : [-0.15, 0.22, -0.7] }} p={[[-1.6, 1.6, 0.2][i], 0, [-0.8, -0.6, -1.8][i]]} r={[0.6, -0.6, 0][i]} />)}
  </Canvas3>; };
const Teachers: React.FC<SP> = ({ start, len }) => { const g = useG(start); const shake = Math.sin(g * 1.3) * 0.04;
  return <Canvas3><Rig p={[0.4, 2.2, 5.6]} l={[0, 1.4, -0.8]} p2={[0.2, 2.1, 4.8]} len={len} /><ExamHall g={g} />
    <mesh position={[0, 0.65, -0.3]} castShadow><boxGeometry args={[2.6, 1.3, 0.8]} /><meshStandardMaterial color="#8a5a34" /></mesh>
    {[[-0.6, TEACHER], [0.6, TEACHER2]].map(([x, l], i) => <Actor key={i} look={l as Look} pose={{ ...base(g, i * 7), mood: "shock", brow: 1, ...SIT, legL: [-1.6, 2.2, 0.2], legR: [-1.6, 2.2, 0.2], armL: [-1.4, 0.2, -1.2], armR: [-1.4, 0.2, -1.2], look: [0, 0] }} p={[(x as number) + shake, -0.75, -0.9]}>
      {i === 0 ? <Extinguisher p={[0.45, 1.5, 0.6]} r={[0.3, 0, 0]} /> : null}</Actor>)}
  </Canvas3>; };
const NepaClass: React.FC<SP> = ({ start, len }) => { const g = useG(start); const lit = g > F(130);
  return <Canvas3><Rig p={[0.3, 2.6, 6.4]} l={[0, 1.2, -0.4]} p2={[0.2, 2.4, 5.2]} len={len} /><Bedroom g={g} on={false} />
    <Actor look={KIDFB} pose={{ ...base(g), mood: "smile", armL: [-1.25, 0.35, -1.6], armR: [-1.25, 0.35, -1.6], phoneL: lit ? "flame" : null, phoneR: lit ? "flame" : null, brow: 0.5 }} p={[0, 0, 0]} />
    {lit ? <pointLight position={[0, 1.6, 0.6]} intensity={6} distance={6} color="#ffb060" /> : null}
    {KIDS.map((l, i) => <Actor key={i} look={l} pose={{ ...base(g, i * 11), ...SIT, mood: lit ? "smile" : "flat", armL: [-1.0, 0.05, -1.0], armR: [-1.0, 0.05, -1.0], head: [0.35, 0, 0], look: [0, -1] }} p={[[-1.3, 1.3, -0.7, 0.7][i], -0.06, [0.4, 0.4, 1.2, 1.2][i]]} r={[0.8, -0.8, 2.6, -2.6][i]}>
      <mesh position={[0, 0.85, 0.35]} rotation={[-1.1, 0, 0]}><planeGeometry args={[0.35, 0.25]} /><meshStandardMaterial color="#f7f3e6" side={THREE.DoubleSide} /></mesh></Actor>)}
  </Canvas3>; };
const Bread: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const give = ramp(g, F(150), F(152));
  return <Canvas3><Rig p={[-0.6, 2.4, 8.0]} l={[0.4, 1.4, -0.8]} p2={[-0.2, 2.3, 6.8]} len={len} /><Compound g={g} /><Kiosk g={g} />
    <Actor look={SHOP} pose={{ ...base(g, 30), mood: give > 0.5 ? "shock" : "talk", talk: give > 0.5 ? 0.4 : 0, brow: give, armR: [-1.4 * give - 0.15, 0.1, -0.4], armL: [-0.6, 0.1, -1.6] }} p={[1.6, 0.0, -1.2]} r={0}>
      {give > 0 ? <group position={[-0.45, 1.6, 0.8]}><mesh rotation={[0.3, 0, 0]}><boxGeometry args={[0.3, 0.14, 0.01]} /><meshStandardMaterial color="#7cc46a" /></mesh><Puffs g={g} p={[0, 0.1, 0]} rate={5} c="#8a8a8a" size={0.06} rise={0.01} /></group> : null}</Actor>
    <Actor look={KIDFB} pose={{ ...base(g), mood: "smile", armR: [-1.3 + 0.2 * give, 0.1, -0.4], phoneR: give < 0.5 ? "cash" : null }} p={[1.0, 0, -0.2]} r={-2.6}>
      <Puffs g={g} p={[-0.3, 1.0, 0.4]} rate={5} c="#8a8a8a" size={0.05} rise={0.01} /></Actor>
    <Actor look={FIREMUM} pose={{ ...base(g, 50), ...lip(g), armR: [-0.35, 0.95, -2.25], phoneR: "ear", armL: [-1.1, 0.4, -0.3 + 0.3 * Math.sin(g * 0.4)] }} p={[-1.8, 0, 0.6]} r={0.5} />
  </Canvas3>; };
const Discover: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.4, 2.4, 6.4]} l={[0, 1.9, 0]} p2={[0.2, 2.3, 5.2]} len={len} /><Bedroom g={g} on />
    <Actor look={TEEN} pose={{ ...base(g), ...step(g, 0, 0.6), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: Math.abs(Math.sin(g * 0.4)), mood: "talk" }} p={[0.4, 0, -0.4]} />
    <Notes g={g} p={[0.4, 2.4, -0.2]} /></Canvas3>; };
const FamilyPlans: React.FC<SP> = ({ start, len }) => { const g = useG(start); const no = g > F(167);
  return <Canvas3><Rig p={[-0.6, 2.6, 9.6]} l={[-1.0, 1.8, -0.6]} p2={[-0.6, 2.5, 8.6]} len={len} /><Parlour />
    <Actor look={TEEN} pose={{ ...base(g), mood: "smile", armR: [-1.25, 0.2, -1.85], phoneR: "mic", brow: 0.6 }} p={[1.2, 0, 0.2]} r={-0.5} />
    <Actor look={FIREDAD} pose={{ ...base(g, 10), ...SIT, mood: no ? "flat" : "smile", brow: no ? -0.5 : 0, armL: [-0.9, -0.4, -1.8], armR: [-0.9, -0.4, -1.8], head: [0, 0.4, 0] }} p={[-2.6, 0, -1.5]} />
    <Actor look={FIREMUM} pose={{ ...base(g, 30), ...SIT, mood: "flat", head: [0, 0.4, 0.1], armL: [-0.5, 0.1, -0.6], armR: [-0.5, 0.1, -0.6] }} p={[-1.6, 0, -1.5]} />
  </Canvas3>; };
const FireLord: React.FC<SP> = ({ start, len }) => { const g = useG(start); const shake = g > F(186);
  return <Canvas3><Rig p={[0.3, 3.0, 12.0]} l={[0, 2.2, -1]} p2={[0.2, 2.9, 10.8]} len={len} /><FireLand g={g} />
    <Throne g={g} p={[0, 0, -2.2]} />
    <Actor look={FIREDAD} pose={{ ...base(g), ...lip(g), armR: [-1.3, 0.6, -0.3], armL: [-0.4, 0.3, -1.0], head: [0, 0.3, 0] }} p={[-1.6, 0, -0.8]} r={0.6}><Crown /></Actor>
    <Actor look={TEEN} pose={{ ...base(g, 20), mood: shake ? "flat" : "smile", head: [0, shake ? 0.35 * Math.sin(g * 0.5) : -0.3, 0], armL: [-0.15, 0.22, -0.7], armR: [-0.15, 0.22, -0.7] }} p={[1.4, 0, -0.4]} r={-0.6} />
  </Canvas3>; };
const Ambitions: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const x = 0.6 + f * 0.05;
  return <Canvas3><Rig p={[x - 1.0, 2.6, 7.6]} l={[x, 2.0, 0]} p2={[x - 0.4, 2.6, 6.6]} len={len} /><FireLand g={g} /><Throne g={g} p={[-2, 0, -2.2]} />
    <Actor look={{ ...TEEN, headphones: "#1c1c22" }} pose={{ ...base(g), ...walk(g, 0.22), mood: "smile" }} p={[x, 0, 0.4]} r={Math.PI / 2} />
    <Notes g={g} p={[x, 2.4, 0.4]} /></Canvas3>; };
const Industry: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <Canvas3><Rig p={[1.2, 2.6, 8.6]} l={[0, 1.9, -0.4]} p2={[0.6, 2.5, 7.4]} len={len} /><TinyStudio g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), mood: "smile", armR: [-0.35, 0.95, -2.25], phoneR: "ear", brow: 0.6 }} p={[-1.2, 0, 0.2]} r={0.5} />
    {[PRODUCER, FRIENDS[0], FRIENDS[1], FRIENDS[3]].map((l, i) => <Actor key={i} look={l} pose={{ ...base(g, i * 9), ...lip(g + i * 7), talk: Math.abs(Math.sin(g * 0.35 + i)) * 0.7, armR: [-1.1, 0.1, -0.5], armL: [-0.15, 0.22, -0.7], lean: 0.1 }} p={[0.6 + i * 0.9, 0, -0.2 - i * 0.5]} r={-1.1}>
      <mesh position={[-0.45, 1.5, 0.6]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.32, 0.42, 0.02]} /><meshStandardMaterial color="#f4f1ea" /></mesh></Actor>)}
    <Sign p={[2.3, 2.6, -2.15]} w={1.0} h={1.4} text={"CONTRACT\n✍️"} bg="#f4f1ea" fg="#1d1d1f" /></Canvas3>; };
const Famous: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 3.6, 9.0]} l={[0, 2.6, 0]} p2={[0, 4.4, 11.4]} l2={[0, 2.4, 0]} len={len} /><Stage g={g} confetti /><FireJets g={g} />
    <Actor look={FIREBOY} pose={{ ...base(g), ...step(g, 0, 0.5), armL: [-2.7, 0.45, -0.2], armR: [-2.7, 0.45, -0.2], phoneL: "flame", phoneR: "flame", mood: "smile" }} p={[0, 0.5, 0]} /><Crowd g={g} /></Canvas3>; };
const Recruit: React.FC<SP> = ({ start, len }) => { const g = useG(start); const on = ramp(g, F(222), F(224));
  return <Canvas3><Rig p={[1.0, 2.6, 8.8]} l={[0, 1.9, -0.6]} p2={[0.6, 2.5, 7.6]} len={len} /><Station g={g} /><FireTruck p={[-3.2, 0, -2.6]} g={g} />
    <Actor look={HERO} pose={{ ...base(g), mood: "smile", brow: on, armL: [-0.15, 0.22, -0.7], armR: [-1.4 * on - 0.1, 0.3, -1.4] }} p={[0.6, 0, 0.2]} r={-0.3}><Helmet y={2.84 + (1 - on) * 0.9} /></Actor>
    <Actor look={FF2} pose={{ ...base(g, 20), ...lip(g), armR: [-1.2, -0.2, -0.6], armL: [-0.15, 0.22, -0.7] }} p={[1.9, 0, -0.4]} r={-1.0}><Helmet /></Actor>
    {[[-1.0, -1.2], [-1.8, -1.6]].map(([x, z], i) => <Actor key={i} look={[FF, FF3][i]} pose={{ ...base(g, i * 13), mood: "smile", armL: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7], armR: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7] }} p={[x, 0, z]} r={0.5}><Helmet /></Actor>)}
  </Canvas3>; };
const Alarm: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <Canvas3><Rig p={[2.0, 2.6, 8.4]} l={[-0.8, 1.6, -1.6]} p2={[1.4, 2.4, 7.2]} len={len} /><Station g={g} alarm /><FireTruck p={[-2.6, 0, -2.4]} g={g} lights />
    {[HERO, FF, FF2, FF3].map((l, i) => <Actor key={i} look={l} pose={{ ...base(g, i * 7), ...walk(g + i * 4, 0.42, 1.2), mood: "shock", brow: 1 }} p={[2.8 - ((f * 0.1 + i * 1.1) % 4.4), 0, 0.2 + i * 0.35]} r={-Math.PI / 2}><Helmet /></Actor>)}
  </Canvas3>; };
const OnFire: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 4.0, 20.0]} l={[0, 3.4, -5]} p2={[0, 3.6, 17.0]} len={len} /><BurningBuilding g={g} fire={1} />
    {[[-3.2, 0.5, 0.5], [3.2, 0.5, -0.5]].map(([x, z, r], i) => <Actor key={i} look={[FRIENDS[0], MUM][i]} pose={{ ...base(g, i * 9), mood: "shock", brow: 1, armL: [-0.7, 0.1, -1.9], armR: [-0.7, 0.1, -1.9] }} p={[x, 0, z]} r={r + Math.PI} />)}
  </Canvas3>; };
const Arrive: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const tx = -6 + 5 * ease(Math.min(1, f / 26)); const pose = f > 30;
  return <Canvas3><Rig p={[3.0, 3.2, 16.0]} l={[0, 2.6, -2.0]} p2={[2.4, 3.0, 14.0]} len={len} /><BurningBuilding g={g} fire={1} /><FireTruck p={[tx, 0, -1.6]} g={g} lights />
    {pose ? <Actor look={HERO} pose={{ ...base(g), mood: "smile", brow: 0.8, armL: [0.05, 0.55, -1.9], armR: [0.05, 0.55, -1.9], legL: [0, 0, 0.12], legR: [0, 0, 0.12] }} p={[0.4, 0, 0.8]} r={Math.PI - 0.3}><Helmet /></Actor> : null}
    {pose ? [[-1.4, 0.4], [1.8, 0.2]].map(([x, z], i) => <Actor key={i} look={[FF, FF2][i]} pose={{ ...base(g, i * 11), mood: "smile", armR: [-1.0, 0.1, -0.9] }} p={[x, 0, z]} r={Math.PI}><Helmet /></Actor>) : null}
  </Canvas3>; };
const NoWater: React.FC<SP> = ({ start, len }) => { const g = useG(start); const dry = g > F(255);
  return <Canvas3><Rig p={[4.6, 2.6, 4.0]} l={[0, 1.9, -0.6]} p2={[4.0, 2.4, 3.4]} len={len} /><BurningBuilding g={g} fire={1} /><FireTruck p={[-5.2, 0, -2.4]} g={g} lights />
    <Actor look={FF2} pose={{ ...base(g), mood: dry ? "shock" : "flat", brow: dry ? 1 : 0, armL: [-1.1, 0.0, -0.6], armR: [-1.1, 0.0, -0.6], head: [dry ? 0.35 : 0, 0, 0], look: [0, dry ? -1 : 0] }} p={[0, 0, 0.6]} r={Math.PI - 0.6}>
      <group position={[0, 1.35, 0.9]} rotation={[0.2, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.08, 0.5, 8]} /><meshStandardMaterial color="#c9a227" metalness={0.6} /></mesh>
        {Array.from({ length: 3 }, (_, i) => { const t = ((g * 0.05 + i * 0.33) % 1); return <mesh key={i} position={[0, -t * 1.2, 0.3]} scale={0.04}><sphereGeometry args={[1, 6, 5]} /><meshStandardMaterial color="#5ec8ff" /></mesh>; })}</group><Helmet /></Actor>
  </Canvas3>; };
const LookAtHim: React.FC<SP> = ({ start, len }) => { const g = useG(start); const turn = ramp(g, F(260) - 4, F(260) + 4);
  return <Canvas3><Rig p={[0, 2.6, 7.4]} l={[0, 2.1, 0]} p2={[0, 2.6, 6.6]} len={len} /><BurningBuilding g={g} fire={1} />
    {[FF, FF2, FF3].map((l, i) => <Actor key={i} look={l} pose={{ ...base(g, i * 7), mood: "flat", brow: 0.3, head: [0, (i - 1) * -0.1 + turn * (i === 0 ? 0.9 : i === 2 ? -0.9 : 0), 0], look: [turn * (i === 0 ? 1 : i === 2 ? -1 : 0), 0] }} p={[(i - 1) * 1.3, 0, -0.2 * Math.abs(i - 1)]} r={(i - 1) * -0.25 - (1 - turn) * Math.PI * 0.0}><Helmet /></Actor>)}
  </Canvas3>; };
const HeLooks: React.FC<SP> = ({ start, len }) => { const g = useG(start); const t = ramp(g, F(264), F(266));
  return <Canvas3><Rig p={[1.6, 2.6, 4.2]} l={[0, 2.3, 0]} p2={[1.2, 2.5, 3.6]} len={len} /><BurningBuilding g={g} fire={1} />
    <Actor look={HERO} pose={{ ...base(g), mood: "flat", brow: 0.8, look: [-t, 0.3] }} p={[0, 0, 0]} r={0.6 - t * 1.1}><Helmet />
      {t > 0.5 ? <mesh position={[0.28, 2.6, 0.32]} scale={[0.6, 1, 0.6]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#9fd8ff" /></mesh> : null}</Actor>
  </Canvas3>; };
const Oops: React.FC<SP> = ({ start, len }) => { const g = useG(start); const push = ramp(g, F(281), F(282)); const burst = hit(g, F(282), 18); const face = ramp(g, F(286), F(288));
  return <Canvas3><Rig p={[5.6, 3.0, 9.6]} l={[-0.5, 2.4, -2.0]} p2={[5.0, 2.9, 8.6]} len={len} /><BurningBuilding g={g} fire={1 + burst * 0.6} />
    <Actor look={HERO} pose={{ ...base(g), mood: face > 0.5 ? "flat" : "shock", brow: 1,
      armL: face > 0 ? [-2.0 * face - 0.2, 0.1, -2.2 * face] : [-1.5 * push, 0.15, -0.3], armR: [-1.5 * push * (1 - face), 0.15, -0.3], phoneL: push > 0.5 && face < 0.5 ? "flame" : null, phoneR: push > 0.5 ? "flame" : null, head: [0.3 * face, 0, 0] }} p={[0, 0, 0.6]} r={Math.PI - 0.4}><Helmet /></Actor>
    {burst > 0 ? <Flame g={g} p={[-0.4, 0.4, -1.6]} s={1.6 * burst} /> : null}
  </Canvas3>; };
const Summon: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const arrive = ramp(g, F(294), F(294) + 20); const spray = ramp(g, F(296), F(298)); const fire = 1 - ramp(g, F(298) + 10, F(301) + 20);
  return <Canvas3><Rig p={[3.6, 3.4, 15.0]} l={[0.2, 2.8, -2.4]} p2={[3.0, 3.2, 13.0]} len={len} /><BurningBuilding g={g} fire={fire} out={1 - fire} />
    <Actor look={HERO} pose={{ ...base(g), mood: fire < 0.5 ? "smile" : "talk", talk: g < F(294) ? Math.abs(Math.sin(g * 0.5)) : 0, armR: g < F(294) ? [-2.4, 0.3, -1.9] : [-0.15, 0.22, -0.7], armL: fire < 0.4 ? [-2.7, 0.4, -0.2] : [-0.15, 0.22, -0.7], brow: 0.6 }} p={[-1.0, 0, 0.6]} r={0.4}><Helmet /></Actor>
    <Actor look={WATERGIRL} pose={{ ...base(g, 20), ...(arrive < 1 ? walk(g, 0.3) : {}), mood: "smile", brow: 0.5, armL: spray > 0 ? [-1.5, 0.3, -0.3] : [-1.2, 0.4, -1.6], armR: spray > 0 ? [-1.5, -0.1, -0.3] : [-1.2, 0.4, -1.6], phoneL: "water", phoneR: "water" }} p={[4.0 - 2.6 * arrive, 0, 0.8]} r={arrive < 1 ? -Math.PI / 2 : Math.PI - 0.3} />
    <WaterStream g={g} from={[1.5, 2.0, 0.8]} to={[0, 3.6, -3.6]} k={spray * (fire > 0.05 ? 1 : 0.3)} />
    {arrive > 0 ? <Sparkles g={g} n={10} r={0.9} y={1.6} /> : null}
  </Canvas3>; };
const EndCard: React.FC<SP> = ({ start }) => { const f = useCurrentFrame(); const g = start + f;
  return <AbsoluteFill>
    <Canvas3><Rig p={[0, 2.6, 9.2]} l={[0, 1.9, 0]} p2={[0, 2.6, 8.4]} len={90} /><BurningBuilding g={g} fire={0} out={0.6} />
      <Actor look={HERO} pose={{ ...base(g), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile", brow: 0.8, head: [0, Math.sin(g * 0.06) * 0.15, 0.1] }} p={[-0.8, 0, 0.6]}><Helmet /></Actor>
      <Actor look={WATERGIRL} pose={{ ...base(g, 9), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile", brow: 0.6 }} p={[0.8, 0, 0.6]} />
      {[[-2.4, -0.6], [2.4, -0.6]].map(([x, z], i) => <Actor key={i} look={[FF, FF2][i]} pose={{ ...base(g, i * 13), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile" }} p={[x, 0, z]}><Helmet /></Actor>)}</Canvas3>
    <div style={{ ...strokeText, position: "absolute", top: 180, left: 40, right: 40, textAlign: "center", fontSize: 112, lineHeight: 1.05, color: "#fff", transform: `scale(${interpolate(f, [0, 8], [0.7, 1], clamp)})` }}>What do you<br /><span style={{ color: "#ffe23b" }}>think?</span></div>
    <Pill text="COMMENT BELOW 👇" at={start + 12} top={1300} />
  </AbsoluteFill>; };

// ---------------- 2D ----------------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number): React.CSSProperties => ({ opacity: f >= W[i].at - 1 ? 1 : 0, display: "inline-block", marginRight: 18, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})` });
  return <>
    <div style={{ ...strokeText, position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 110, color: "#ffe23b" }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ ...strokeText, position: "absolute", top: 235, left: 0, right: 0, textAlign: "center", fontSize: 128, color: "#fff" }}><span style={w(2)}>Fireboy</span></div>
    <div style={{ ...strokeText, position: "absolute", top: 1170, left: 40, right: 40, textAlign: "center", fontSize: 96, lineHeight: 1.05, color: "#fff" }}>
      {[3, 4, 5].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}<span style={{ ...w(6), color: "#ff8a30" }}>fire</span><span style={{ ...w(7), color: "#ff8a30" }}>boy?</span></div>
  </>;
};
const FIRST = 8;
const PHR: { a: number; b: number }[] = (() => { const o: { a: number; b: number }[] = []; let a = FIRST; for (let i = FIRST; i < W.length; i++) { if (/[.,?!:;"]$/.test(W[i].w) || i - a >= 4) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame(); if (f < F(FIRST) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  const pop = interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.85, 1], clamp);
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.18, color: "#ffe23b", transform: `scale(${pop})`,
    WebkitTextStroke: "8px #141414", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.55)" } as React.CSSProperties}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>;
};

// ---------------- timeline ----------------
export const END_CARD = 2560;
export const FB_FRAMES = END_CARD + 90;
const S = (i: number) => F(i) - 2;
const SHOTS: { a: number; b: number; C: React.FC<SP>; ui?: React.ReactNode }[] = [
  { a: 0, b: S(8), C: Hook3D },
  { a: S(8), b: S(15), C: Superstar, ui: <><Pill text="FIREBOY" at={F(8)} /><Pill text="PERU 🎶" at={F(13)} top={228} bg="#7a5cc6" /></> },
  { a: S(15), b: S(27), C: Power, ui: <Pill text="POWER OF FIRE 🔥" at={F(24)} bg="#e5484d" /> },
  { a: S(27), b: S(40), C: Origin, ui: <><Pill text="OGUN STATE ✗" at={F(33)} bg="#e5484d" /><Pill text="FIRE NATION 🔥" at={F(38)} top={228} bg="#e58a2b" /></> },
  { a: S(40), b: S(56), C: AlbumShot, ui: <Pill text="ALBUM: ZUKO!" at={F(53)} bg="#b0201c" /> },
  { a: S(56), b: S(67), C: Born, ui: <Pill text="DIFFERENT 👶🔥" at={F(64)} /> },
  { a: S(67), b: S(76), C: Burns, ui: <Pill text="ALMOST BURNS DOWN" at={F(69)} bg="#e5484d" /> },
  { a: S(76), b: S(94), C: WarmingUp, ui: <Pill text="JUST WARMING UP 🔥" at={F(91)} bg="#e58a2b" /> },
  { a: S(94), b: S(99), C: GrowingUp, ui: <Pill text="NOT EASY" at={F(97)} bg="#7a5cc6" /> },
  { a: S(99), b: S(119), C: Football, ui: <Pill text="ROASTED PLANTAIN 🍌" at={F(116)} bg="#e58a2b" /> },
  { a: S(119), b: S(123), C: Teachers, ui: <Pill text="TERRIFIED 😱" at={F(121)} bg="#e5484d" /> },
  { a: S(123), b: S(136), C: NepaClass, ui: <Pill text="UP FIREBOY! 💡" at={F(131)} bg="#e5b82b" /> },
  { a: S(136), b: S(157), C: Bread, ui: <Pill text="SLIGHTLY TOASTED 💸" at={F(154)} bg="#e58a2b" /> },
  { a: S(157), b: S(161), C: Discover, ui: <Pill text="MUSIC 🎤" at={F(159)} /> },
  { a: S(161), b: S(173), C: FamilyPlans, ui: <Pill text="OTHER PLANS" at={F(169)} bg="#e5484d" /> },
  { a: S(173), b: S(193), C: FireLord, ui: <Pill text="NEXT FIRE LORD 👑" at={F(189)} bg="#b0201c" /> },
  { a: S(193), b: S(198), C: Ambitions, ui: <Pill text="OTHER AMBITIONS" at={F(195)} bg="#7a5cc6" /> },
  { a: S(198), b: S(214), C: Industry, ui: <Pill text="EVERYBODY WANTS HIM" at={F(205)} /> },
  { a: S(214), b: S(217), C: Famous, ui: <Pill text="FAMOUS ⭐" at={F(215)} bg="#c8a227" /> },
  { a: S(217), b: S(227), C: Recruit, ui: <Pill text="LAGOS STATE FIRE SERVICE" at={F(223)} bg="#d8222c" /> },
  { a: S(227), b: S(233), C: Alarm, ui: <Pill text="EMERGENCY 🚨" at={F(229)} bg="#e5484d" /> },
  { a: S(233), b: S(238), C: OnFire },
  { a: S(238), b: S(248), C: Arrive, ui: <Pill text="READY TO SAVE THE DAY" at={F(243)} /> },
  { a: S(248), b: S(258), C: NoWater, ui: <Pill text="NO WATER 🚱" at={F(256)} bg="#e5484d" /> },
  { a: S(258), b: S(263), C: LookAtHim },
  { a: S(263), b: S(268), C: HeLooks },
  { a: S(268), b: S(289), C: Oops, ui: <Pill text="PUT IT OUT? 😬" at={F(281)} bg="#e58a2b" /> },
  { a: S(289), b: END_CARD, C: Summon, ui: <Pill text="WATER GIRL 💧" at={F(294)} bg="#3aa0e8" /> },
  { a: END_CARD, b: FB_FRAMES, C: EndCard },
];
const SFX: [number, string, number][] = [
  ...SHOTS.slice(1).map((s) => [s.a - 15, "whoosh", 0.3] as [number, string, number]),
  ...[F(70), F(122), F(237), F(257)].map((a) => [a, "boom", 0.5] as [number, string, number]),
  [F(117), "womp", 0.4], [F(282), "womp", 0.45],
  [F(26) - 36, "riser", 0.3], [F(216) - 36, "riser", 0.3], [F(298) - 36, "riser", 0.3],
  [F(26), "ding", 0.3], [F(216), "ding", 0.35], [F(301), "ding", 0.35], [F(131), "pop", 0.45], [F(223), "pop", 0.4],
];
const BEATS = [F(6), F(26), F(38), F(70), F(92), F(117), F(122), F(154), F(192), F(216), F(237), F(257), F(282), F(298)];
const talking = (x: number) => W.some((w) => x >= w.at - 3 && x < w.end + 3);
const music = (x: number) => { let d = 0; for (let k = -6; k <= 6; k += 3) d += talking(x + k) ? 1 : 0;
  let v = (0.36 - 0.08 * (d / 5)) * Math.min(1, x / 6) * (x > END_CARD ? 1.2 : 1) * (x > FB_FRAMES - 30 ? Math.max(0, (FB_FRAMES - x) / 30) : 1);
  if (x >= F(251) - 2 && x < F(258)) v *= 0.3; // "one problem... no water"
  return v; };
export const FireboyFull: React.FC = () => {
  const f = useCurrentFrame();
  const punch = 1 + Math.max(0, ...BEATS.map((b) => hit(f, b, 8))) * 0.045;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    </AbsoluteFill>
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(8) - 2 ? <Hook /> : null}
    <Caption until={END_CARD} />
    <Audio src={staticFile("media/voice.mp3")} />
    <Audio src={staticFile("music.wav")} volume={(x) => music(x)} />
    {SFX.map(([at, name, vol], i) => <Sequence key={`fx${i}`} from={Math.max(0, at)} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>)}
  </AbsoluteFill>;
};
export const _keep = { Chair, Dust, MicPop, Confetti3D, Person, Palm };
export type _P = Pose;
