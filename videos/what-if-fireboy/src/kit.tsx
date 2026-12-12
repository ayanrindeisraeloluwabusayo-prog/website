// Toon kit (copied from the What If internet project): "What If" in the style of the owner's reference video: rounded low-poly toon people (faceted round heads, ball noses,
// dot eyes, open talking mouths, ball hands, real outfits + accessories), soft pastel sets, bright even light,
// small yellow captions, phone screens held in two hands, title cards. Our own characters; no real people.
import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { VOICE_ENV } from "./voiceEnv";
export const FONT = "Poppins, sans-serif";

export type V3 = [number, number, number];
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
let ENV: number[] = VOICE_ENV;
export const setVoiceEnv = (e: number[]) => { ENV = e; };
export const voiceAt = (f: number) => ENV[Math.max(0, Math.min(ENV.length - 1, Math.round(f)))] ?? 0;

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (c: string, rough = 0.75, flat = true) => {
  const k = `${c}|${rough}|${flat}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: flat }));
  return matCache.get(k)!;
};

// ---------------- people ----------------
export type Look = {
  skin: string; hair: "beanie" | "puffs" | "bun" | "twists" | "short"; hairColor?: string; hatColor?: string;
  top: "jacket" | "hoodie" | "tee"; topColor: string; under?: string; pants: string; shoes?: string;
  glasses?: "sun" | "clear"; headphones?: string; chain?: boolean; hoops?: boolean; scale?: number;
  beard?: string; fila?: string; wide?: number; slippers?: boolean;
};
export type Pose = {
  /** shoulder pitch (- = forward/up), abduction (+ = out to the side), elbow bend (- = forearm forward/up) */
  armL: [number, number, number]; armR: [number, number, number];
  head: V3; talk: number; blink: number; mood?: "talk" | "smile" | "shock" | "flat";
  phoneR?: "hand" | "ear" | "mic" | "cash" | "flame" | "water" | null; phoneL?: "hand" | "ear" | "mic" | "cash" | "flame" | "water" | null; lean?: number;
  legL?: [number, number, number]; legR?: [number, number, number]; twist?: number; sway?: number; look?: [number, number]; brow?: number; bounce?: number; hipsHands?: boolean;
};

export const Ball: React.FC<{ r: number; c: string; p?: V3; s?: V3; d?: number }> = ({ r, c, p, s, d = 1 }) => (
  <mesh position={p} scale={s} material={mat(c)} castShadow><icosahedronGeometry args={[r, d]} /></mesh>
);
const PhoneProp: React.FC<{ screen?: string }> = ({ screen = "#9fd8ff" }) => (
  <group><mesh material={mat("#17171c", 0.3, false)} castShadow><boxGeometry args={[0.2, 0.38, 0.035]} /></mesh>
    <mesh position={[0, 0, 0.019]}><planeGeometry args={[0.17, 0.33]} /><meshBasicMaterial color={screen} /></mesh></group>
);
/** fire or water held in the palm (flickers with the frame) */
const HandFx: React.FC<{ kind: "flame" | "water" }> = ({ kind }) => {
  const f = useCurrentFrame();
  if (kind === "water") return <group position={[0, -0.6, 0.05]} rotation={[0, f * 0.15, 0]}>
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[Math.PI / 2 + i * 0.6, 0, i]}><torusGeometry args={[0.16 + i * 0.03, 0.025, 6, 20]} /><meshStandardMaterial color="#5ec8ff" transparent opacity={0.75} emissive="#2a8fd0" emissiveIntensity={0.4} /></mesh>)}</group>;
  return <group position={[0, -0.66, 0.04]}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, -0.02 - i * 0.03 + 0.03 * Math.sin(f * 0.6 + i), 0]} scale={[1 - i * 0.25, -(1 + 0.25 * Math.sin(f * 0.7 + i * 2)), 1 - i * 0.25]}>
      <coneGeometry args={[0.13, 0.42, 7]} /><meshBasicMaterial color={["#ff6a1a", "#ffab2e", "#fff0a0"][i]} transparent opacity={0.9} /></mesh>)}
    <pointLight intensity={2.2 + 0.5 * Math.sin(f * 0.9)} distance={3} color="#ff8a30" /></group>;
};
const Arm: React.FC<{ side: 1 | -1; a: [number, number, number]; look: Look; phone?: "hand" | "ear" | "mic" | "cash" | "flame" | "water" | null }> = ({ side, a, look, phone }) => {
  const sleeve = look.top === "tee" ? look.skin : look.topColor;
  return (
    <group position={[side * 0.42, 1.88, 0]} rotation={[a[0], 0, side * a[1]]}>
      <mesh material={mat(look.top === "tee" ? look.topColor : sleeve)} position={[0, -0.12, 0]} castShadow><sphereGeometry args={[0.15, 10, 8]} /></mesh>
      <mesh material={mat(sleeve)} position={[0, -0.3, 0]} castShadow><cylinderGeometry args={[0.12, 0.11, 0.42, 9]} /></mesh>
      <group position={[0, -0.52, 0]} rotation={[a[2], 0, 0]}>
        <mesh material={mat(sleeve)} castShadow><sphereGeometry args={[0.11, 9, 7]} /></mesh>
        <mesh material={mat(look.top === "tee" ? look.skin : sleeve)} position={[0, -0.2, 0]} castShadow><cylinderGeometry args={[0.105, 0.095, 0.4, 9]} /></mesh>
        <Ball r={0.13} c={look.skin} p={[0, -0.46, 0.01]} s={[1, 1.1, 0.95]} />
        {phone === "hand" || phone === "ear" ? <group position={[side * -0.02, -0.5, 0.1]} rotation={phone === "ear" ? [0.2, side * 1.3, 0] : [-0.5, 0, 0]}><PhoneProp /></group> : null}
        {phone === "mic" ? <group position={[0, -0.5, 0.06]} rotation={[-1.2, 0, 0]}>
          <mesh position={[0, 0.0, 0]}><cylinderGeometry args={[0.035, 0.028, 0.34, 10]} /><meshStandardMaterial color="#1b1b20" roughness={0.35} /></mesh>
          <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.075, 14, 10]} /><meshStandardMaterial color="#c9ccd4" metalness={0.5} roughness={0.4} /></mesh></group> : null}
        {phone === "flame" || phone === "water" ? <HandFx kind={phone} /> : null}
        {phone === "cash" ? <group position={[0, -0.52, 0.1]} rotation={[-0.4, 0, 0.3]}>
          {[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.02, 0, i * 0.008]} rotation={[0, 0, i * 0.15]}><boxGeometry args={[0.3, 0.14, 0.006]} /><meshStandardMaterial color="#8fbf7a" roughness={0.8} /></mesh>)}</group> : null}
      </group>
    </group>
  );
};
export const Person: React.FC<{ look: Look; pose: Pose; pos?: V3; rot?: number }> = ({ look, pose, pos = [0, 0, 0], rot = 0 }) => {
  const open = pose.mood === "shock" ? 0.95 : pose.mood === "flat" ? 0.08 : pose.mood === "smile" ? 0.25 : 0.12 + 0.85 * pose.talk;
  const smile = pose.mood === "smile" ? 1 : 0;
  const hc = look.hairColor ?? "#17130f";
  return (
    <group position={[pos[0], pos[1] + (pose.bounce ?? 0), pos[2]]} rotation={[0, rot, 0]} scale={look.scale ?? 1}>
      {/* legs: hip pitch (- = forward), knee bend (+ = back), out to the side */}
      {[1, -1].map((sd) => { const x = sd * 0.17; const lg = (sd === 1 ? pose.legL : pose.legR) ?? [0, 0, 0];
        return <group key={sd} position={[x, 1.08, 0]} rotation={[lg[0], 0, sd * (lg[2] ?? 0)]}>
          <mesh material={mat(look.pants)} position={[0, -0.26, 0]} castShadow><cylinderGeometry args={[0.155, 0.14, 0.54, 10]} /></mesh>
          <group position={[0, -0.52, 0]} rotation={[lg[1], 0, 0]}>
            <mesh material={mat(look.pants)}><sphereGeometry args={[0.14, 10, 8]} /></mesh>
            <mesh material={mat(look.pants)} position={[0, -0.24, 0]} castShadow><cylinderGeometry args={[0.14, 0.135, 0.5, 10]} /></mesh>
            <group rotation={[-(lg[0] + lg[1]) * 0.6, 0, 0]} position={[0, -0.48, 0]}>
              {look.slippers ? <mesh material={mat(look.skin)} position={[0, -0.01, 0.06]} castShadow><boxGeometry args={[0.22, 0.12, 0.36]} /></mesh> : <mesh material={mat(look.shoes ?? "#f4f4f2", 0.5)} position={[0, 0, 0.06]} castShadow><boxGeometry args={[0.26, 0.17, 0.42]} /></mesh>}
              <mesh material={mat(look.slippers ? "#2f6fd0" : "#d8d8d4", 0.5)} position={[0, -0.07, 0.06]}><boxGeometry args={[0.28, 0.04, 0.44]} /></mesh></group>
          </group></group>; })}
      <group rotation={[pose.lean ?? 0, pose.twist ?? 0, pose.sway ?? 0]} position={[0, 0, 0]}>
        {/* torso */}
        <mesh material={mat(look.top === "jacket" ? (look.under ?? "#f2efe6") : look.topColor)} position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.38, 0.33, 0.85, 10]} /></mesh>
        <mesh material={mat(look.pants)} position={[0, 1.08, 0]}><cylinderGeometry args={[0.34, 0.33, 0.12, 10]} /></mesh>
        {look.top === "jacket" ? <>
          {[-1, 1].map((s) => <group key={s}>
            <mesh material={mat(look.topColor)} position={[s * 0.25, 1.5, 0.02]} castShadow><boxGeometry args={[0.28, 0.9, 0.74]} /></mesh>
            <mesh material={mat(look.topColor)} position={[s * 0.15, 1.82, 0.34]} rotation={[0.25, 0, s * 0.5]}><boxGeometry args={[0.1, 0.32, 0.05]} /></mesh>
            {[1.62, 1.42, 1.22].map((y) => <mesh key={y} position={[s * 0.13, y, 0.375]}><sphereGeometry args={[0.018, 6, 4]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} /></mesh>)}
          </group>)}
          <mesh material={mat(look.topColor)} position={[0, 1.5, -0.2]}><boxGeometry args={[0.7, 0.9, 0.36]} /></mesh>
        </> : null}
        {look.top === "hoodie" ? <>
          <mesh material={mat(look.topColor)} position={[0, 1.93, -0.12]} scale={[1, 0.45, 0.8]}><torusGeometry args={[0.28, 0.1, 8, 16]} /></mesh>
          {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 1.7, 0.36]}><cylinderGeometry args={[0.012, 0.012, 0.28, 4]} /><meshStandardMaterial color="#f1f1f1" /></mesh>)}
          <mesh material={mat(new THREE.Color(look.topColor).multiplyScalar(0.85).getStyle())} position={[0, 1.3, 0.35]}><boxGeometry args={[0.42, 0.2, 0.04]} /></mesh>
        </> : null}
        {look.chain ? <group position={[0, 1.83, 0.24]} rotation={[1.25, 0, 0]}>
          <mesh><torusGeometry args={[0.2, 0.028, 6, 22]} /><meshStandardMaterial color="#e2b23a" metalness={0.75} roughness={0.25} /></mesh>
          <mesh position={[0, -0.2, 0.02]} rotation={[-1.25, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.02, 5]} /><meshStandardMaterial color="#e2b23a" metalness={0.75} roughness={0.25} /></mesh></group> : null}
        <Arm side={1} a={pose.armL} look={look} phone={pose.phoneL} />
        <Arm side={-1} a={pose.armR} look={look} phone={pose.phoneR} />
        {/* neck + head */}
        <mesh material={mat(look.skin)} position={[0, 2.0, 0]}><cylinderGeometry args={[0.11, 0.13, 0.16, 8]} /></mesh>
        <group position={[0, 2.42, 0.02]} rotation={pose.head}>
          <mesh material={mat(look.skin, 0.65)} castShadow scale={[look.wide ?? 1, 1.02, 0.96]}><sphereGeometry args={[0.42, 16, 12]} /></mesh>
          {/* ears + earrings */}
          {[-1, 1].map((s) => <group key={s}><mesh material={mat(look.skin)} position={[s * 0.41, 0, 0]} scale={[0.5, 1, 0.8]}><sphereGeometry args={[0.09, 8, 6]} /></mesh>
            {look.hoops ? <mesh position={[s * 0.44, -0.12, 0.02]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.012, 6, 16]} /><meshStandardMaterial color="#d9d9e0" metalness={0.8} roughness={0.2} /></mesh>
              : <mesh position={[s * 0.44, -0.1, 0.02]}><sphereGeometry args={[0.025, 6, 4]} /><meshStandardMaterial color="#e2b23a" metalness={0.8} roughness={0.25} /></mesh>}</group>)}
          {/* face */}
          <Ball r={0.085} c={new THREE.Color(look.skin).multiplyScalar(0.9).getStyle()} p={[0, -0.04, 0.42]} s={[1.05, 0.95, 0.9]} />
          {!look.glasses || look.glasses === "clear" ? [-0.14, 0.14].map((x) => <group key={x} position={[x, 0.07, 0.37]}>
            <mesh position={[(pose.look?.[0] ?? 0) * 0.03, (pose.look?.[1] ?? 0) * 0.025, 0]} scale={[1, Math.max(0.1, 1 - pose.blink), 0.6]}><sphereGeometry args={[0.046, 12, 10]} /><meshStandardMaterial color="#0d0d10" roughness={0.2} /></mesh>
            <mesh position={[0.014, 0.016, 0.026]} scale={[1, Math.max(0.1, 1 - pose.blink), 1]}><sphereGeometry args={[0.011, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh></group>) : null}
          {[-0.14, 0.14].map((x) => <mesh key={`b${x}`} material={mat(hc)} position={[x, 0.18 + (pose.mood === "shock" ? 0.04 : 0) + (pose.brow ?? 0) * 0.05, 0.37]} rotation={[0.1, 0, (x > 0 ? -1 : 1) * (pose.mood === "shock" ? -0.12 : 0.06)]}><boxGeometry args={[0.13, 0.04, 0.05]} /></mesh>)}
          {look.glasses === "sun" ? <group position={[0, 0.08, 0.39]}>
            {[-0.14, 0.14].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.2, 0.11, 0.03]} /><meshStandardMaterial color="#121418" roughness={0.15} metalness={0.4} /></mesh>)}
            <mesh><boxGeometry args={[0.1, 0.025, 0.02]} /><meshStandardMaterial color="#e2b23a" metalness={0.7} /></mesh></group> : null}
          {look.glasses === "clear" ? <group position={[0, 0.07, 0.4]}>
            {[-0.14, 0.14].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.075, 0.013, 6, 18]} /><meshStandardMaterial color="#111" /></mesh>)}</group> : null}
          {/* mouth */}
          <group position={[0, -0.2, 0.37]} rotation={[0.15, 0, 0]}>
            <mesh scale={[1 + smile * 0.25, Math.max(0.12, open), 0.6]}><sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#3b0e12" roughness={0.6} /></mesh>
            <mesh position={[0, -0.005, 0.03]} scale={[1 + smile * 0.2, 1, 1]}><boxGeometry args={[0.13, 0.025 + 0.01 * open, 0.02]} /><meshStandardMaterial color="#fbfbf8" /></mesh>
          </group>
          {look.beard ? <>
            <mesh material={mat(look.beard)} position={[0, -0.08, 0.0]} rotation={[Math.PI / 2 + 0.95, 0, 0]} scale={[1.0, 0.95, 1.0]}><torusGeometry args={[0.4, 0.048, 6, 20, Math.PI]} /></mesh>
            <mesh material={mat(look.beard)} position={[0, -0.36, 0.25]} scale={[1.3, 0.7, 0.8]}><icosahedronGeometry args={[0.1, 1]} /></mesh>
            <mesh material={mat(look.beard)} position={[0, -0.115, 0.415]} scale={[1, 0.35, 0.5]}><boxGeometry args={[0.22, 0.08, 0.06]} /></mesh></> : null}
          {look.fila ? <group position={[0.02, 0.3, -0.02]} rotation={[-0.1, 0, -0.18]}>
            <mesh material={mat(look.fila)} castShadow><cylinderGeometry args={[0.38, 0.43, 0.3, 14]} /></mesh>
            <mesh material={mat(look.fila)} position={[0.22, 0.12, 0]} rotation={[0, 0, -0.5]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.22, 10, 6]} /></mesh></group> : null}
          {/* hair / hats */}
          {look.hair === "beanie" ? <>
            <mesh material={mat(look.hatColor ?? "#1c2230")} position={[0, 0.16, -0.02]} scale={[1.07, 0.8, 1.05]} castShadow><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh material={mat(look.hatColor ?? "#1c2230")} position={[0, 0.16, -0.02]} rotation={[0.1, 0, 0]}><torusGeometry args={[0.43, 0.05, 6, 24]} /></mesh></> : null}
          {look.hair === "short" ? <mesh material={mat(hc)} position={[0, 0.1, -0.03]} scale={[1.04, 0.85, 1.02]}><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.2]} /></mesh> : null}
          {look.hair === "twists" ? <>
            <mesh material={mat(hc)} position={[0, 0.1, -0.03]} scale={[1.05, 0.9, 1.03]}><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.1]} /></mesh>
            {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} material={mat(hc)} position={[Math.sin(a) * 0.38, 0.12 + Math.cos(a * 2) * 0.03, Math.cos(a) * 0.36]} rotation={[Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]}><cylinderGeometry args={[0.04, 0.025, 0.32, 5]} /></mesh>; })}</> : null}
          {look.hair === "puffs" ? <>
            <mesh material={mat(hc)} position={[0, 0.12, -0.04]} scale={[1.05, 0.85, 1.03]}><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.2]} /></mesh>
            {[-1, 1].map((s) => <Ball key={s} r={0.2} c={hc} p={[s * 0.3, 0.42, -0.08]} />)}</> : null}
          {look.hair === "bun" ? <>
            <mesh material={mat(hc)} position={[0, 0.1, -0.04]} scale={[1.06, 0.88, 1.04]}><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.1]} /></mesh>
            <Ball r={0.18} c={hc} p={[0, 0.5, -0.15]} />
            {[-1, 1].map((s) => <mesh key={s} material={mat(hc)} position={[s * 0.36, -0.08, 0.1]} scale={[0.5, 1.6, 0.9]}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}</> : null}
          {look.headphones ? <>
            <mesh position={[0, 0.06, -0.01]}><torusGeometry args={[0.46, 0.04, 6, 24, Math.PI]} /><meshStandardMaterial color="#16161a" roughness={0.4} /></mesh>
            {[-1, 1].map((s) => <group key={s} position={[s * 0.45, 0.0, 0.0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow><cylinderGeometry args={[0.17, 0.17, 0.13, 16]} /><meshStandardMaterial color={look.headphones} roughness={0.4} /></mesh></group>)}</> : null}
        </group>
      </group>
    </group>
  );
};

// ---------------- sets ----------------
export const Lights: React.FC<{ bg: string; floor: string; warm?: string; fog?: [number, number] }> = ({ bg, floor, warm = "#fff4e6", fog = [14, 30] }) => (
  <>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[bg, fog[0], fog[1]]} />
    <hemisphereLight args={["#ffffff", floor, 1.5]} />
    <directionalLight position={[3, 7, 8]} intensity={1.9} color={warm} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={10} shadow-bias={-0.0004}
      shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={7} shadow-camera-bottom={-1} />
    <directionalLight position={[-5, 4, 3]} intensity={0.7} color="#ffffff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={floor} roughness={0.9} /></mesh>
  </>
);
export const Foam: React.FC<{ a: string; b: string; z?: number }> = ({ a, b, z = -2.2 }) => (
  <>{Array.from({ length: 11 }, (_, i) => Array.from({ length: 9 }, (_, j) => (
    <mesh key={`${i}-${j}`} position={[(i - 5) * 1.02, 0.5 + j * 1.02, z]} receiveShadow><boxGeometry args={[0.98, 0.98, 0.22]} /><meshStandardMaterial color={(i + j) % 2 ? a : b} roughness={0.95} flatShading /></mesh>)))}</>
);
export const MicStand: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 20]} /><meshStandardMaterial color="#18181c" roughness={0.4} /></mesh>
    <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.025, 0.025, 2.4, 8]} /><meshStandardMaterial color="#202026" metalness={0.5} roughness={0.35} /></mesh>
    <mesh position={[0, 2.5, 0.04]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.05, 0.04, 0.22, 10]} /><meshStandardMaterial color="#202026" /></mesh>
    <mesh position={[0, 2.66, 0.1]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#c9ccd4" metalness={0.5} roughness={0.45} /></mesh>
  </group>
);
export const GreenStudio: React.FC<{ onAir?: boolean }> = ({ onAir }) => (
  <><Lights bg="#2f7d5f" floor="#2a6e53" /><Foam a="#2f8a66" b="#2a7a5b" />
    <mesh position={[0, 0.12, 0.2]} receiveShadow><boxGeometry args={[6, 0.08, 3]} /><meshStandardMaterial color="#8fd9b6" roughness={0.6} /></mesh>
    {onAir ? <mesh position={[2.4, 4.3, -2.05]}><boxGeometry args={[0.9, 0.3, 0.05]} /><meshBasicMaterial color="#e23a4b" /></mesh> : null}</>
);
export const PurpleStudio: React.FC = () => (<><Lights bg="#5b4a86" floor="#4a3c70" warm="#fff0ff" /><Foam a="#6b5a99" b="#5f4f8c" /></>);
export const Rooftop: React.FC = () => {
  const stars = useMemo(() => Array.from({ length: 40 }, (_, i) => [((i * 37) % 40) / 40 * 14 - 7, 4 + ((i * 17) % 13) * 0.35, -9] as V3), []);
  return <><Lights bg="#f0a184" floor="#a8665a" warm="#fff1df" fog={[18, 40]} />
    <mesh position={[3.2, 6.2, -10]}><circleGeometry args={[1.6, 40]} /><meshBasicMaterial color="#fbe7a6" /></mesh>
    {stars.map((s, i) => <mesh key={i} position={s}><sphereGeometry args={[0.05, 6, 4]} /><meshBasicMaterial color="#ffe9b3" /></mesh>)}
    {Array.from({ length: 12 }, (_, i) => { const h = 1.6 + ((i * 7) % 5) * 0.5; return <group key={i} position={[-8 + i * 1.5, h / 2 - 0.2, -7 - (i % 3)]}>
      <mesh><boxGeometry args={[1.3, h, 1]} /><meshStandardMaterial color={["#7e6aa8", "#8c78b6", "#6f5c9a"][i % 3]} flatShading /></mesh>
      {Array.from({ length: Math.floor(h / 0.5) }, (_, j) => <mesh key={j} position={[-0.3 + (j % 2) * 0.6, -h / 2 + 0.4 + Math.floor(j / 1) * 0.42, 0.51]}><planeGeometry args={[0.22, 0.16]} /><meshBasicMaterial color={(i + j) % 3 ? "#ffd98a" : "#5d4b86"} /></mesh>)}</group>; })}
    <mesh position={[0, 0.5, -3]}><boxGeometry args={[14, 0.12, 0.15]} /><meshStandardMaterial color="#f3c9a6" /></mesh>
    {Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[-7 + i, 0.25, -3]}><boxGeometry args={[0.08, 0.5, 0.08]} /><meshStandardMaterial color="#f3c9a6" /></mesh>)}
  </>;
};

