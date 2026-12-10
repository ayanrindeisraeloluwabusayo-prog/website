// "What If" in the style of the owner's reference video: rounded low-poly toon people (faceted round heads, ball noses,
// dot eyes, open talking mouths, ball hands, real outfits + accessories), soft pastel sets, bright even light,
// small yellow captions, phone screens held in two hands, title cards. Our own characters; no real people.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WORDS } from "./speech";
import { VOICE_ENV } from "./voiceEnv";
import { FONT } from "./cards";

const W = WORDS;
const F = (i: number) => W[i].at;
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const voiceAt = (f: number) => VOICE_ENV[Math.max(0, Math.min(VOICE_ENV.length - 1, Math.round(f)))] ?? 0;

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string, rough = 0.75, flat = true) => {
  const k = `${c}|${rough}|${flat}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: flat }));
  return matCache.get(k)!;
};

// ---------------- people ----------------
export type Look = {
  skin: string; hair: "beanie" | "puffs" | "bun" | "twists" | "short"; hairColor?: string; hatColor?: string;
  top: "jacket" | "hoodie" | "tee"; topColor: string; under?: string; pants: string; shoes?: string;
  glasses?: "sun" | "clear"; headphones?: string; chain?: boolean; hoops?: boolean; scale?: number;
};
export type Pose = {
  /** shoulder pitch (- = forward/up), abduction (+ = out to the side), elbow bend (- = forearm forward/up) */
  armL: [number, number, number]; armR: [number, number, number];
  head: V3; talk: number; blink: number; mood?: "talk" | "smile" | "shock" | "flat";
  phoneR?: "hand" | "ear" | null; lean?: number; bounce?: number; hipsHands?: boolean;
};

const Ball: React.FC<{ r: number; c: string; p?: V3; s?: V3; d?: number }> = ({ r, c, p, s, d = 1 }) => (
  <mesh position={p} scale={s} material={mat(c)} castShadow><icosahedronGeometry args={[r, d]} /></mesh>
);
const PhoneProp: React.FC<{ screen?: string }> = ({ screen = "#9fd8ff" }) => (
  <group><mesh material={mat("#17171c", 0.3, false)} castShadow><boxGeometry args={[0.2, 0.38, 0.035]} /></mesh>
    <mesh position={[0, 0, 0.019]}><planeGeometry args={[0.17, 0.33]} /><meshBasicMaterial color={screen} /></mesh></group>
);
const Arm: React.FC<{ side: 1 | -1; a: [number, number, number]; look: Look; phone?: "hand" | "ear" | null }> = ({ side, a, look, phone }) => {
  const sleeve = look.top === "tee" ? look.skin : look.topColor;
  return (
    <group position={[side * 0.42, 1.88, 0]} rotation={[a[0], 0, side * a[1]]}>
      <mesh material={mat(look.top === "tee" ? look.topColor : sleeve)} position={[0, -0.12, 0]} castShadow><sphereGeometry args={[0.15, 10, 8]} /></mesh>
      <mesh material={mat(sleeve)} position={[0, -0.3, 0]} castShadow><cylinderGeometry args={[0.12, 0.11, 0.42, 9]} /></mesh>
      <group position={[0, -0.52, 0]} rotation={[a[2], 0, 0]}>
        <mesh material={mat(sleeve)} castShadow><sphereGeometry args={[0.11, 9, 7]} /></mesh>
        <mesh material={mat(look.top === "tee" ? look.skin : sleeve)} position={[0, -0.2, 0]} castShadow><cylinderGeometry args={[0.105, 0.095, 0.4, 9]} /></mesh>
        <Ball r={0.13} c={look.skin} p={[0, -0.46, 0.01]} s={[1, 1.1, 0.95]} />
        {phone ? <group position={[side * -0.02, -0.5, 0.1]} rotation={phone === "ear" ? [0.2, side * 1.3, 0] : [-0.5, 0, 0]}><PhoneProp /></group> : null}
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
      {/* legs and shoes */}
      {[-0.17, 0.17].map((x) => <group key={x}>
        <mesh material={mat(look.pants)} position={[x, 0.55, 0]} castShadow><cylinderGeometry args={[0.15, 0.14, 1.05, 9]} /></mesh>
        <mesh material={mat(look.shoes ?? "#f4f4f2", 0.5)} position={[x, 0.08, 0.06]} castShadow><boxGeometry args={[0.26, 0.17, 0.42]} /></mesh>
        <mesh material={mat("#d8d8d4", 0.5)} position={[x, 0.01, 0.06]}><boxGeometry args={[0.28, 0.04, 0.44]} /></mesh></group>)}
      <group rotation={[pose.lean ?? 0, 0, 0]} position={[0, 0, 0]}>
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
        <Arm side={1} a={pose.armL} look={look} />
        <Arm side={-1} a={pose.armR} look={look} phone={pose.phoneR} />
        {/* neck + head */}
        <mesh material={mat(look.skin)} position={[0, 2.0, 0]}><cylinderGeometry args={[0.11, 0.13, 0.16, 8]} /></mesh>
        <group position={[0, 2.42, 0.02]} rotation={pose.head}>
          <mesh material={mat(look.skin, 0.65)} castShadow scale={[1, 1.02, 0.96]}><sphereGeometry args={[0.42, 12, 10]} /></mesh>
          {/* ears + earrings */}
          {[-1, 1].map((s) => <group key={s}><mesh material={mat(look.skin)} position={[s * 0.41, 0, 0]} scale={[0.5, 1, 0.8]}><sphereGeometry args={[0.09, 8, 6]} /></mesh>
            {look.hoops ? <mesh position={[s * 0.44, -0.12, 0.02]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.012, 6, 16]} /><meshStandardMaterial color="#d9d9e0" metalness={0.8} roughness={0.2} /></mesh>
              : <mesh position={[s * 0.44, -0.1, 0.02]}><sphereGeometry args={[0.025, 6, 4]} /><meshStandardMaterial color="#e2b23a" metalness={0.8} roughness={0.25} /></mesh>}</group>)}
          {/* face */}
          <Ball r={0.085} c={new THREE.Color(look.skin).multiplyScalar(0.9).getStyle()} p={[0, -0.04, 0.42]} s={[1.05, 0.95, 0.9]} />
          {!look.glasses || look.glasses === "clear" ? [-0.14, 0.14].map((x) => <group key={x} position={[x, 0.07, 0.37]}>
            <mesh scale={[1, Math.max(0.1, 1 - pose.blink), 0.6]}><sphereGeometry args={[0.042, 10, 8]} /><meshStandardMaterial color="#0d0d10" roughness={0.2} /></mesh>
            <mesh position={[0.014, 0.016, 0.026]} scale={[1, Math.max(0.1, 1 - pose.blink), 1]}><sphereGeometry args={[0.011, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh></group>) : null}
          {[-0.14, 0.14].map((x) => <mesh key={`b${x}`} material={mat(hc)} position={[x, 0.18 + (pose.mood === "shock" ? 0.04 : 0), 0.37]} rotation={[0.1, 0, (x > 0 ? -1 : 1) * (pose.mood === "shock" ? -0.12 : 0.06)]}><boxGeometry args={[0.13, 0.04, 0.05]} /></mesh>)}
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
const Lights: React.FC<{ bg: string; floor: string; warm?: string; fog?: [number, number] }> = ({ bg, floor, warm = "#fff4e6", fog = [14, 30] }) => (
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
const Foam: React.FC<{ a: string; b: string; z?: number }> = ({ a, b, z = -2.2 }) => (
  <>{Array.from({ length: 11 }, (_, i) => Array.from({ length: 9 }, (_, j) => (
    <mesh key={`${i}-${j}`} position={[(i - 5) * 1.02, 0.5 + j * 1.02, z]} receiveShadow><boxGeometry args={[0.98, 0.98, 0.22]} /><meshStandardMaterial color={(i + j) % 2 ? a : b} roughness={0.95} flatShading /></mesh>)))}</>
);
const MicStand: React.FC<{ p: V3 }> = ({ p }) => (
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

// ---------------- 2D pieces (reference style) ----------------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number): React.CSSProperties => ({ opacity: f >= W[i].at - 1 ? 1 : 0, display: "inline-block", marginRight: 16, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})` });
  const base: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontStyle: "italic", letterSpacing: -1, paintOrder: "stroke fill", WebkitTextStroke: "16px #0d0d10", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.25))" } as React.CSSProperties;
  return <>
    <div style={{ ...base, position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 104, color: "#ffe23b" }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ ...base, position: "absolute", top: 225, left: 0, right: 0, textAlign: "center", fontSize: 104, color: "#fff" }}><span style={w(2)}>the</span><span style={w(3)}>internet</span></div>
    <div style={{ ...base, position: "absolute", top: 1150, left: 40, right: 40, textAlign: "center", fontSize: 84, lineHeight: 1.05, color: "#fff" }}>{[4, 5, 6, 7, 8, 9].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}</div>
  </>;
};
const PHR: { a: number; b: number }[] = (() => { const o: { a: number; b: number }[] = []; let a = 10; for (let i = 10; i < W.length; i++) { if (/[.,?!:;"]$|\.\.\.$/.test(W[i].w) || i - a >= 5) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame(); if (f < F(10) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.18, color: "#ffe23b", WebkitTextStroke: "7px #141414", paintOrder: "stroke fill",
    textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.35)" }}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>;
};
const Pill: React.FC<{ text: string; at: number; top?: number; bg?: string }> = ({ text, at, top = 150, bg = "#2f9e6a" }) => {
  const f = useCurrentFrame(); const k = ramp(f, at, at + 8);
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
    <div style={{ background: bg, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 1, padding: "12px 30px", borderRadius: 12, border: "3px solid rgba(255,255,255,0.75)", transform: `scale(${0.8 + 0.2 * k})` }}>{text}</div></div>;
};

// ---------------- shots ----------------
const Rig: React.FC<{ p: V3; l: V3; p2?: V3; l2?: V3; len: number }> = ({ p, l, p2, l2, len }) => {
  const f = useCurrentFrame(); const { camera } = useThree(); const t = ease(Math.min(1, f / len));
  camera.position.copy(new THREE.Vector3(...p).lerp(new THREE.Vector3(...(p2 ?? p)), t)); camera.lookAt(new THREE.Vector3(...l).lerp(new THREE.Vector3(...(l2 ?? l)), t)); return null;
};
const HOST: Look = { skin: "#7b4a2c", hair: "beanie", hatColor: "#1e2a24", top: "jacket", topColor: "#1f5a43", under: "#f3f0e6", pants: "#3b5ea8", headphones: "#e5383b", chain: true };
const FRIENDS: Look[] = [
  { skin: "#8a5534", hair: "puffs", top: "tee", topColor: "#e46b8f", pants: "#3e4f86", hoops: true },
  { skin: "#5e3a24", hair: "twists", top: "hoodie", topColor: "#6d58b0", pants: "#2c3140" },
  { skin: "#9b6440", hair: "bun", top: "tee", topColor: "#e7a83a", pants: "#3c5c9e", hoops: true },
];
const blink = (g: number, o = 0) => { const p = (g + o) % 103; return p < 4 ? Math.sin((p / 4) * Math.PI) : 0; };
/** smooth idle + talking pose for a standing person */
const talkPose = (g: number, extra: Partial<Pose> = {}, gest: number[] = []): Pose => {
  const v = voiceAt(g); const gst = Math.max(0, ...gest.map((a) => ramp(g, a, a + 9) * (1 - ramp(g, a + 34, a + 48))));
  return { armL: [-0.15 - gst * 0.8, 0.22 + gst * 0.2, -0.9 - gst * 0.8], armR: [-0.12 + Math.sin(g * 0.07) * 0.04, 0.2, -0.5], head: [Math.sin(g * 0.09) * 0.04 - v * 0.05, Math.sin(g * 0.045) * 0.15 + gst * 0.1, Math.sin(g * 0.06) * 0.03],
    talk: v, blink: blink(g), mood: "talk", bounce: Math.abs(Math.sin(g * 0.11)) * 0.015, ...extra };
};
type ShotProps = { start: number; len: number };
const Canvas3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, near: 0.05, far: 120 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>
);

const S1: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame();
  return <Canvas3><Rig p={[0.4, 2.55, 5.6]} l={[0, 2.15, 0]} p2={[0.3, 2.55, 4.9]} len={len} /><GreenStudio /><Person look={HOST} pose={talkPose(g, {}, [F(2), F(7)])} pos={[0, 0.16, 0]} /><MicStand p={[0.55, 0.16, 0.55]} /></Canvas3>; };
const S2: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame(); const s = ramp(g, F(11), F(11) + 18) * (1 - ramp(g, F(14), F(15)));
  return <Canvas3><Rig p={[-1.2, 2.4, 5.2]} l={[0, 2.1, 0]} p2={[-0.9, 2.4, 4.6]} len={len} /><PurpleStudio />
    <Person look={HOST} pose={{ ...talkPose(g), armL: [-2.6 * s - 0.1, 0.5 * s + 0.2, -0.6 * s - 0.3], armR: [-2.6 * s - 0.1, 0.5 * s + 0.2, -0.6 * s - 0.3], mood: s > 0.5 ? "shock" : "talk", head: [-0.25 * s, 0, 0] }} /></Canvas3>; };
const S3: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame(); const lift = ramp(g, F(15), F(18));
  return <Canvas3><Rig p={[0.9, 2.6, 4.0]} l={[0, 2.2, 0]} len={len} /><PurpleStudio />
    <Person look={HOST} pose={{ ...talkPose(g), armR: [-1.0 * lift - 0.1, 0.15, -1.3 * lift - 0.3], phoneR: "hand", head: [0.3 * lift, 0, 0], mood: "smile" }} /></Canvas3>; };
/** two hands holding a big phone towards camera (reference "TRENDING" shot) */
const PhoneShot: React.FC<ShotProps & { gone: number }> = ({ start, gone }) => {
  const f = useCurrentFrame(); const g = start + f; const k = ramp(g, gone, gone + 8);
  return <AbsoluteFill style={{ background: "#26374f" }}>
    {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: -400 + i * 220, top: -200, width: 40, height: 2600, background: "rgba(255,255,255,0.05)", transform: "rotate(20deg)" }} />)}
    <div style={{ position: "absolute", left: 150, top: 230 + Math.sin(f * 0.08) * 6, width: 780, height: 1340, borderRadius: 34, background: "#c58a3d", padding: 18, transform: `rotate(${-3 + Math.sin(f * 0.05)}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 24, background: "#17283a", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT, color: "#f3e2c0" }}>
        <div style={{ marginTop: 30, width: 150, height: 14, borderRadius: 7, background: "#0b1520" }} />
        <div style={{ marginTop: 70, fontSize: 64, letterSpacing: 2, fontWeight: 600 }}>{k > 0.5 ? "NO INTERNET" : "CONNECTING…"}</div>
        <svg viewBox="0 0 100 100" style={{ width: 300, height: 300, marginTop: 60 }}>
          {[38, 26, 14].map((r, i) => <path key={i} d={`M${50 - r} ${70 - r * 0.55} Q50 ${70 - r * 1.45} ${50 + r} ${70 - r * 0.55}`} fill="none" stroke={k > 0.5 ? "#5b6b7c" : "#f3e2c0"} strokeWidth="6" strokeLinecap="round" />)}
          <circle cx="50" cy="74" r="5" fill={k > 0.5 ? "#5b6b7c" : "#f3e2c0"} />
          <line x1="16" y1="16" x2="84" y2="88" stroke="#e5484d" strokeWidth="8" strokeLinecap="round" strokeDasharray="110" strokeDashoffset={110 * (1 - k)} /></svg>
        <div style={{ marginTop: 50, width: 620, borderRadius: 16, background: "#22374d", padding: "22px 26px", display: "flex", gap: 20, alignItems: "center", opacity: 0.4 + 0.6 * k }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: "#e0b157" }} />
          <div style={{ fontSize: 34, lineHeight: 1.3 }}>Check your connection<br /><span style={{ opacity: 0.6, fontSize: 26 }}>Try again later</span></div></div>
      </div>
    </div>
    {[[120, 760], [120, 880], [120, 1000], [890, 760], [890, 880], [890, 1000]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f * 0.08) * 6, width: 92, height: 104, borderRadius: 46, background: "radial-gradient(circle at 35% 30%, #9a6038, #6b3f22)", boxShadow: "0 8px 14px rgba(0,0,0,0.3)" }} />)}
  </AbsoluteFill>;
};
const S5: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame();
  return <Canvas3><Rig p={[0, 2.55, 4.4]} l={[0, 2.3, 0]} p2={[0, 2.55, 3.9]} len={len} /><GreenStudio onAir />
    <Person look={HOST} pose={{ ...talkPose(g, {}, [F(26), F(32)]), head: [Math.sin(g * 0.09) * 0.04, Math.sin(g * 0.5) * 0.35 * (g > F(26) && g < F(32) ? 1 : 0.2), 0] }} /><MicStand p={[0.55, 0.16, 0.55]} /></Canvas3>; };
/** title card like the reference record card */
const WeekCard: React.FC<ShotProps> = ({ start }) => {
  const f = useCurrentFrame(); const g = start + f;
  const crossed = Math.max(0, Math.min(7, Math.floor((g - F(36)) / 5) + 1));
  return <AbsoluteFill style={{ background: "#3b2f5f" }}>
    {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 211) % 1000 + 40, top: ((i * 389 + f * (4 + (i % 3))) % 2100) - 100, width: 26, height: 16, borderRadius: 4, background: ["#f4a8b8", "#9be0a8", "#f6d58a", "#a8c8f4"][i % 4], transform: `rotate(${i * 40 + f * 3}deg)` }} />)}
    <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 110, letterSpacing: 6, color: "#efe6ff" }}>OFFLINE</div>
    <div style={{ position: "absolute", left: 190, top: 520, width: 700, height: 700, borderRadius: 350, background: "radial-gradient(circle, #2a2146 0 18%, #4a3c78 18% 30%, #2a2146 30% 42%, #4a3c78 42% 54%, #2a2146 54% 66%, #4a3c78 66% 78%, #2a2146 78%)", transform: `rotate(${f * 2}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 230, height: 230, borderRadius: 115, background: "#f2b84b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#2a2146", transform: `rotate(${-f * 2}deg)` }}>{crossed}d</div></div>
    <div style={{ position: "absolute", top: 1300, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
      {"MTWTFSS".split("").map((d, i) => <div key={i} style={{ width: 92, height: 110, borderRadius: 16, background: i < crossed ? "#e5484d" : "#5a4b8c", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#fff" }}>{d}<span style={{ fontSize: 40 }}>{i < crossed ? "✕" : ""}</span></div>)}</div>
    <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, letterSpacing: 4, color: "#efe6ff" }}>THE WHOLE WEEK</div>
  </AbsoluteFill>;
};
const S7: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame();
  return <Canvas3><Rig p={[1.2, 2.3, 7.6]} l={[0, 1.9, 0]} p2={[0.9, 2.3, 6.8]} len={len} /><Rooftop />
    <Person look={HOST} pose={{ ...talkPose(g), armL: [0.05, 0.55, -1.9], armR: [0.05, 0.55, -1.9], mood: "smile", head: [0.05, Math.sin(g * 0.04) * 0.2, 0.06] }} /></Canvas3>; };
const S8: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame();
  const ear: Partial<Pose> = { armR: [-0.35, 0.95, -2.25], phoneR: "ear" };
  const hand: Partial<Pose> = { armR: [-0.85, 0.15, -1.4], phoneR: "hand", head: [0.32, 0, 0] };
  return <Canvas3><Rig p={[0, 2.35, 8.4]} l={[0, 1.95, 0]} p2={[0, 2.3, 7.4]} len={len} /><Rooftop />
    <Person look={FRIENDS[0]} pose={{ ...talkPose(g + 10), ...ear, mood: "talk", talk: Math.abs(Math.sin(g * 0.4)) }} pos={[-1.5, 0, -0.3]} rot={0.35} />
    <Person look={HOST} pose={{ ...talkPose(g), ...hand, mood: g > F(62) ? "flat" : "smile" }} pos={[0, 0, 0.4]} />
    <Person look={FRIENDS[1]} pose={{ ...talkPose(g + 30), ...hand, mood: "flat", head: [0.3, Math.sin(g * 0.45) * 0.3, 0] }} pos={[1.5, 0, -0.3]} rot={-0.35} />
    <Person look={FRIENDS[2]} pose={{ ...talkPose(g + 50), ...ear }} pos={[0.6, 0, -1.6]} rot={-0.1} /></Canvas3>; };

const S9: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame(); const k = ramp(g, F(74), F(74) + 10);
  return <Canvas3><Rig p={[0.2, 2.5, 5.0]} l={[0, 2.25, 0]} p2={[0.1, 2.45, 3.4]} len={len} /><PurpleStudio />
    <Person look={HOST} pose={{ ...talkPose(g), armL: [-0.3 - 1.9 * k, 0.35, -1.9 * k - 0.4], armR: [-0.3 - 1.9 * k, 0.35, -1.9 * k - 0.4], mood: k > 0.5 ? "shock" : "talk", head: [-0.12 * k, 0, 0] }} /></Canvas3>; };
/** the planet going dark, city lights switching off */
const WorldCard: React.FC<ShotProps> = ({ start }) => {
  const f = useCurrentFrame(); const g = start + f; const off = ramp(g, F(80), F(82) + 6);
  const dots = Array.from({ length: 60 }, (_, i) => ({ x: 120 + ((i * 97) % 520), y: 140 + ((i * 53) % 480), t: (i * 7) % 60 }));
  return <AbsoluteFill style={{ background: "#1c2440" }}>
    {Array.from({ length: 50 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 173) % 1080, top: (i * 311) % 1920, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: 0.35 + 0.3 * Math.sin(f * 0.1 + i) }} />)}
    <div style={{ position: "absolute", left: 160, top: 500, width: 760, height: 760, borderRadius: 380, overflow: "hidden", transform: `scale(${1 + f * 0.0015})`,
      background: `radial-gradient(circle at 35% 30%, ${off > 0.5 ? "#3a4f7a" : "#5fa8e8"}, ${off > 0.5 ? "#141d33" : "#2a5ea8"})`, boxShadow: `0 0 ${120 * (1 - off) + 20}px rgba(120,190,255,${0.5 * (1 - off) + 0.1})` }}>
      {[[120, 160, 260, 200], [420, 120, 220, 280], [200, 430, 300, 200], [480, 470, 180, 160]].map(([x, y, w, h], i) => <div key={i} style={{ position: "absolute", left: x - f * 0.8, top: y, width: w, height: h, borderRadius: "45% 55% 50% 40%", background: off > 0.5 ? "#26365a" : "#6cc28a" }} />)}
      {dots.map((d, i) => { const on = g < F(80) + d.t * 0.4; return <div key={`d${i}`} style={{ position: "absolute", left: d.x - f * 0.8, top: d.y, width: 12, height: 12, borderRadius: 6, background: "#ffe07a", opacity: on ? 1 : 0, boxShadow: "0 0 12px #ffd24a" }} />; })}
    </div>
    <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 96, letterSpacing: 6, color: "#e6ecff" }}>{off > 0.5 ? "OFFLINE" : "ONLINE"}</div>
    <div style={{ position: "absolute", top: 1360, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 42, letterSpacing: 4, color: "#e6ecff", opacity: off }}>EVERY COUNTRY · EVERY NETWORK</div>
  </AbsoluteFill>;
};
const S11: React.FC<ShotProps> = ({ start, len }) => { const g = start + useCurrentFrame();
  return <Canvas3><Rig p={[-0.8, 2.5, 6.0]} l={[0, 2.2, 0]} p2={[-0.3, 2.5, 4.2]} len={len} /><GreenStudio onAir />
    <Person look={HOST} pose={{ ...talkPose(g, {}, [F(86)]), mood: g > F(88) ? "smile" : "talk", lean: 0.08 * ramp(g, F(85), F(88)) }} pos={[0, 0.16, 0]} /><MicStand p={[0.55, 0.16, 0.55]} /></Canvas3>; };
/** chat app going silent, phone held in two hands */
const ChatPhone: React.FC<ShotProps> = ({ start }) => {
  const f = useCurrentFrame(); const g = start + f;
  const rows = [["Family Group 👨‍👩‍👧", "Mum: Good morning all"], ["Work Team", "Meeting at 10"], ["Tunde", "Bro, you dey?"], ["Class of 2019", "Photos from the party"], ["Mummy", "Call me"]];
  const gone = (i: number) => ramp(g, F(98) + i * 4, F(98) + i * 4 + 8);
  const empty = ramp(g, F(100), F(100) + 8);
  return <AbsoluteFill style={{ background: "#2f7d5f" }}>
    {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: -400 + i * 220, top: -200, width: 40, height: 2600, background: "rgba(255,255,255,0.06)", transform: "rotate(20deg)" }} />)}
    <div style={{ position: "absolute", left: 150, top: 230 + Math.sin(f * 0.08) * 6, width: 780, height: 1340, borderRadius: 34, background: "#1b1b1f", padding: 18, transform: `rotate(${2 + Math.sin(f * 0.05)}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 24, background: "#f4f1ea", overflow: "hidden", fontFamily: FONT }}>
        <div style={{ background: "#1f7a5a", color: "#fff", padding: "50px 34px 24px", fontSize: 46, fontWeight: 700 }}>Chats <span style={{ float: "right", fontSize: 30, opacity: 0.8, marginTop: 14 }}>{g > F(91) ? "Waiting for network…" : ""}</span></div>
        {rows.map(([n, m], i) => <div key={i} style={{ display: "flex", gap: 22, alignItems: "center", padding: "26px 30px", borderBottom: "2px solid #e3ded3", opacity: 1 - gone(i), transform: `translateX(${-80 * gone(i)}px)` }}>
          <div style={{ width: 86, height: 86, borderRadius: 43, background: ["#e46b8f", "#6d58b0", "#e7a83a", "#3e8ed0", "#2f9e6a"][i] }} />
          <div style={{ flex: 1 }}><div style={{ fontSize: 36, fontWeight: 700, color: "#1d1d1f" }}>{n}</div><div style={{ fontSize: 28, color: "#77736a" }}>{m}</div></div>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: "#25b36b", color: "#fff", fontSize: 26, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: g > F(93) ? 0 : 1 }}>{[47, 3, 1, 12, 2][i] > 9 ? "9+" : [47, 3, 1, 12, 2][i]}</div></div>)}
        <div style={{ textAlign: "center", marginTop: -380, fontSize: 44, fontWeight: 700, color: "#9a9488", opacity: empty }}>No new messages</div>
      </div>
    </div>
    {[[120, 760], [120, 880], [120, 1000], [890, 760], [890, 880], [890, 1000]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f * 0.08) * 6, width: 92, height: 104, borderRadius: 46, background: "radial-gradient(circle at 35% 30%, #9a6038, #6b3f22)", boxShadow: "0 8px 14px rgba(0,0,0,0.3)" }} />)}
  </AbsoluteFill>;
};

export const TOON_END = F(102) - 2;
export const TOON_FRAMES = TOON_END + 15;
const SHOTS: { a: number; b: number; C: React.FC<ShotProps>; ui?: React.ReactNode }[] = [
  { a: 0, b: F(10) - 2, C: S1 },
  { a: F(10) - 2, b: F(15) - 2, C: S2 },
  { a: F(15) - 2, b: F(19) - 2, C: S3 },
  { a: F(19) - 2, b: F(26) - 2, C: (p) => <PhoneShot {...p} gone={F(24)} /> },
  { a: F(26) - 2, b: F(34) - 2, C: S5, ui: <><Pill text="NOT SLOW" at={F(26)} /><Pill text="NOT THE NETWORK" at={F(28)} top={225} bg="#7a5cc6" /><Pill text="COMPLETELY GONE" at={F(32)} top={300} bg="#e5484d" /></> },
  { a: F(34) - 2, b: F(43) - 2, C: WeekCard },
  { a: F(43) - 2, b: F(50) - 2, C: S7, ui: <Pill text="NO PANIC… YET" at={F(46)} /> },
  { a: F(50) - 2, b: F(70) - 2, C: S8, ui: <Pill text="TRYING EVERYTHING" at={F(51)} bg="#e5484d" /> },
  { a: F(70) - 2, b: F(78) - 2, C: S9, ui: <Pill text="NOT YOUR NETWORK" at={F(75)} bg="#7a5cc6" /> },
  { a: F(78) - 2, b: F(83) - 2, C: WorldCard },
  { a: F(83) - 2, b: F(90) - 2, C: S11, ui: <Pill text="IT GETS INTERESTING" at={F(86)} /> },
  { a: F(90) - 2, b: TOON_FRAMES, C: ChatPhone, ui: <Pill text="WHATSAPP: SILENT" at={F(92)} /> },
];
export const ToonPreview: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(10) - 2 ? <Hook /> : null}
    <Caption until={TOON_END} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [TOON_END, TOON_FRAMES], [0, 1], clamp) }} />
    <Audio src={staticFile("media/voice.mp3")} endAt={TOON_END} />
    <Audio src={staticFile("music_ponpon.wav")} volume={(x) => (x < 6 ? x / 6 : 1) * (x > TOON_END ? Math.max(0, 1 - (x - TOON_END) / 15) : 1) * 0.3} />
  </AbsoluteFill>;
};
