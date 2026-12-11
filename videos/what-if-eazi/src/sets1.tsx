// "What if Davido was a Lapo baby?" in the owner's reference What If look (toon people, pastel sets, yellow captions).
// A friendly caricature built from Davido's signature style (round face, beard, chains); named on screen with pills.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WORDS } from "./speech";
import { FONT, Foam, GreenStudio, Lights, Look, MicStand, Person, Pose, PurpleStudio, Rooftop, V3, clamp, ease, mat, ramp, voiceAt } from "./kit";

const W = WORDS;
const F = (i: number) => W[i].at;
type ShotProps = { start: number; len: number };
const useG = (start: number) => start + useCurrentFrame();

// ---------------- cast ----------------
const BASE = { skin: "#6a3f27", hair: "short" as const, hairColor: "#141110", beard: "#141110", wide: 1.08 };
export const RICH: Look = { ...BASE, top: "jacket", topColor: "#1c1c22", under: "#f3f0e6", pants: "#2b2f3a", chain: true, glasses: "sun" };
export const LAPO: Look = { ...BASE, top: "tee", topColor: "#d9c9a3", pants: "#4a5a7a", slippers: true };
export const STAR: Look = { ...BASE, top: "tee", topColor: "#f3f0e6", pants: "#2b2f3a", chain: true };
export const DAD: Look = { skin: "#5e3a22", hair: "short", hairColor: "#cfcfcf", beard: "#d8d8d8", glasses: "clear", fila: "#34508f", top: "jacket", topColor: "#34508f", under: "#34508f", pants: "#34508f", shoes: "#2a1d14", scale: 1.05 };
export const PRODUCER: Look = { skin: "#7b4a2c", hair: "beanie", hatColor: "#b03a2e", top: "hoodie", topColor: "#2f3e5a", pants: "#2c3140", headphones: "#16161a" };
export const FRIENDS: Look[] = [
  { skin: "#8a5534", hair: "puffs", top: "tee", topColor: "#e46b8f", pants: "#3e4f86", hoops: true },
  { skin: "#5e3a24", hair: "twists", top: "hoodie", topColor: "#6d58b0", pants: "#2c3140" },
  { skin: "#9b6440", hair: "bun", top: "tee", topColor: "#e7a83a", pants: "#3c5c9e", hoops: true },
  { skin: "#714429", hair: "beanie", hatColor: "#2f9e6a", top: "tee", topColor: "#3e8ed0", pants: "#2c3140" },
];

export const blink = (g: number, o = 0) => { const p = (g + o) % 103; return p < 4 ? Math.sin((p / 4) * Math.PI) : 0; };
/** calm standing pose that talks with the voice; gest = frames where the left hand makes a point */
const talkPose = (g: number, extra: Partial<Pose> = {}, gest: number[] = []): Pose => {
  const v = voiceAt(g); const gst = Math.max(0, ...gest.map((a) => ramp(g, a, a + 9) * (1 - ramp(g, a + 34, a + 48))));
  return { armL: [-0.15 - gst * 0.8, 0.22 + gst * 0.2, -0.9 - gst * 0.8], armR: [-0.12 + Math.sin(g * 0.07) * 0.04, 0.2, -0.5],
    head: [Math.sin(g * 0.09) * 0.04 - v * 0.05, Math.sin(g * 0.045) * 0.15 + gst * 0.1, Math.sin(g * 0.06) * 0.03],
    talk: v, blink: blink(g), mood: "talk", bounce: Math.abs(Math.sin(g * 0.11)) * 0.015, ...extra };
};
/** quiet listener: no lip sync */
const still = (g: number, o: number, extra: Partial<Pose> = {}): Pose => ({ ...talkPose(g + o), talk: 0, mood: "smile", ...extra });
const dance = (g: number, o = 0, k = 1): Partial<Pose> => {
  const s = (Math.sin((g + o) * 0.36) + 1) / 2;
  return { armL: [-0.4 - 0.9 * s * k, 0.45, -1.5], armR: [-0.4 - 0.9 * (1 - s) * k, 0.45, -1.5], bounce: Math.abs(Math.sin((g + o) * 0.36)) * 0.09 * k, head: [0.08 * Math.sin((g + o) * 0.72), 0.1 * Math.sin((g + o) * 0.18), 0] };
};
const ARMS_UP: Partial<Pose> = { armL: [-2.7, 0.45, -0.2], armR: [-2.7, 0.45, -0.2] };

// ---------------- camera + canvas ----------------
export const Rig: React.FC<{ p: V3; l: V3; p2?: V3; l2?: V3; len: number }> = ({ p, l, p2, l2, len }) => {
  const f = useCurrentFrame(); const { camera } = useThree(); const t = ease(Math.min(1, f / len));
  camera.position.copy(new THREE.Vector3(...p).lerp(new THREE.Vector3(...(p2 ?? p)), t)); camera.lookAt(new THREE.Vector3(...l).lerp(new THREE.Vector3(...(l2 ?? l)), t)); return null;
};
export const Canvas3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, near: 0.05, far: 120 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>
);

// ---------------- new sets ----------------
export const Confetti3D: React.FC<{ g: number; n?: number; area?: [number, number, number] }> = ({ g, n = 90, area = [8, 7, 4] }) => {
  const cols = ["#f4a8b8", "#9be0a8", "#f6d58a", "#a8c8f4", "#ffffff"];
  return <>{Array.from({ length: n }, (_, i) => { const y = area[1] - (((g * (0.03 + (i % 5) * 0.006)) + i * 0.37) % area[1]);
    return <mesh key={i} position={[((i * 0.618) % 1 - 0.5) * area[0], y, ((i * 0.377) % 1 - 0.5) * area[2] + 0.5]} rotation={[g * 0.1 + i, g * 0.07 + i * 2, i]}>
      <planeGeometry args={[0.09, 0.05]} /><meshBasicMaterial color={cols[i % 5]} side={THREE.DoubleSide} /></mesh>; })}</>;
};
export const Stage: React.FC<{ g: number; confetti?: boolean }> = ({ g, confetti }) => (
  <><Lights bg="#2a1f4a" floor="#231a3d" warm="#fff0f6" fog={[16, 34]} />
    <mesh position={[0, 0.25, -0.5]} receiveShadow castShadow><boxGeometry args={[9, 0.5, 4.5]} /><meshStandardMaterial color="#3a2e63" roughness={0.6} /></mesh>
    <mesh position={[0, 0.51, 1.74]}><boxGeometry args={[9, 0.03, 0.06]} /><meshBasicMaterial color="#ffd24a" /></mesh>
    <mesh position={[0, 3.6, -2.9]}><boxGeometry args={[8, 4.4, 0.1]} /><meshStandardMaterial color="#1a1430" /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-3.3 + i * 1.32, 3.6, -2.83]}><planeGeometry args={[1.22, 4.2]} />
      <meshBasicMaterial color={["#ff5d8f", "#ffb84a", "#6dd3a8", "#5aa8ff", "#a77bff", "#ff7a59"][(i + Math.floor(g / 8)) % 6]} transparent opacity={0.55 + 0.25 * Math.sin(g * 0.2 + i)} /></mesh>)}
    {[-3, -1, 1, 3].map((x, i) => <mesh key={x} position={[x, 4.4, 0]} rotation={[0, 0, Math.sin(g * 0.05 + i) * 0.3]}>
      <coneGeometry args={[0.9, 4.4, 20, 1, true]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    {confetti ? <Confetti3D g={g} area={[9, 7, 6]} /> : null}
  </>
);
const crowdPose = (g: number, i: number, hype = 1): Pose => { const s = Math.abs(Math.sin(g * 0.3 + i * 1.7));
  return { armL: [-2.3 - 0.4 * s * hype, 0.4, -0.3], armR: [-0.5 - 1.8 * hype * ((i % 2) ? s : 1 - s), 0.4, -0.8], head: [-0.15, 0, 0], talk: 0, blink: 0, mood: "smile", bounce: s * 0.12 * hype };
};
export const Crowd: React.FC<{ g: number; z?: number }> = ({ g, z = 3.6 }) => {
  const looks: Look[] = [...FRIENDS, PRODUCER, { ...FRIENDS[1], topColor: "#e5484d" }, { ...FRIENDS[0], topColor: "#2f9e6a", hair: "bun" }, { ...FRIENDS[3], topColor: "#f2b84b" }];
  return <>{Array.from({ length: 9 }, (_, i) => <Person key={i} look={looks[i % looks.length]} pose={crowdPose(g, i)} pos={[[-4.2, -3.2, -2.2, -1.4, 1.4, 2.2, 3.2, 4.2, 5.2][i], 0, z + (i % 3) * 0.6]} rot={Math.PI + Math.sin(i) * 0.2} />)}</>;
};
export const TinyStudio: React.FC<{ g: number; night?: boolean }> = ({ g, night }) => (
  <><Lights bg={night ? "#241d36" : "#3d3550"} floor="#3a2f2a" warm="#ffd9a0" fog={[10, 22]} />
    <mesh position={[0, 3, -2.3]} receiveShadow><boxGeometry args={[12, 6, 0.2]} /><meshStandardMaterial color={night ? "#3a3152" : "#4c4266"} roughness={0.95} /></mesh>
    {[[-1.6, 3.2], [-0.6, 3.6], [1.2, 3.0], [1.9, 3.9], [-2.4, 2.2]].map(([x, y], i) => <mesh key={i} position={[x, y, -2.15]} rotation={[0, 0, (i - 2) * 0.08]}><boxGeometry args={[0.8, 0.8, 0.14]} /><meshStandardMaterial color={i % 2 ? "#2b2b33" : "#36363f"} flatShading /></mesh>)}
    <mesh position={[2.3, 2.6, -2.18]}><boxGeometry args={[1.0, 1.4, 0.05]} /><meshStandardMaterial color="#e9d3b0" /></mesh>
    <group position={[Math.sin(g * 0.05) * 0.08, 4.3, 0]}>
      <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.01, 0.01, 1.2, 4]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh><sphereGeometry args={[0.12, 12, 10]} /><meshBasicMaterial color="#ffe6a8" /></mesh>
      <pointLight intensity={night ? 5 : 3} distance={8} color="#ffcf80" /></group>
    {/* plastic chair + laptop */}
    <group position={[-1.7, 0, -0.6]}>
      <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[0.9, 0.08, 0.9]} /><meshStandardMaterial color="#e8e8e2" /></mesh>
      <mesh position={[0, 1.45, -0.42]} castShadow><boxGeometry args={[0.9, 1.0, 0.08]} /><meshStandardMaterial color="#e8e8e2" /></mesh>
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.45, z]}><cylinderGeometry args={[0.04, 0.04, 0.9, 6]} /><meshStandardMaterial color="#d8d8d2" /></mesh>)}
      <mesh position={[0, 0.96, 0.05]} castShadow><boxGeometry args={[0.7, 0.04, 0.48]} /><meshStandardMaterial color="#9aa0aa" metalness={0.4} roughness={0.4} /></mesh>
      <mesh position={[0, 1.18, -0.18]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.7, 0.45, 0.03]} /><meshStandardMaterial color="#9aa0aa" metalness={0.4} roughness={0.4} /></mesh>
      <mesh position={[0, 1.18, -0.16]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.64, 0.39]} /><meshBasicMaterial color="#5ab0ff" /></mesh>
    </group>
  </>
);
export const MicPop: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><MicStand p={[0, 0, 0]} />
    <mesh position={[0, 2.68, 0.32]}><torusGeometry args={[0.16, 0.015, 6, 20]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0, 2.68, 0.32]}><circleGeometry args={[0.15, 20]} /><meshBasicMaterial color="#222" transparent opacity={0.45} side={THREE.DoubleSide} /></mesh></group>
);
export const Parlour: React.FC = () => (
  <><Lights bg="#e9d3b0" floor="#b07a4f" warm="#fff2dc" />
    <mesh position={[0, 3, -2.4]} receiveShadow><boxGeometry args={[14, 6, 0.2]} /><meshStandardMaterial color="#efdcb9" roughness={0.95} /></mesh>
    <mesh position={[0, 0.6, -2.28]}><boxGeometry args={[14, 1.2, 0.05]} /><meshStandardMaterial color="#c88f5f" /></mesh>
    <group position={[-2.3, 0, -1.6]}>
      <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[2.6, 0.7, 1.1]} /><meshStandardMaterial color="#8a2f3c" flatShading /></mesh>
      <mesh position={[0, 1.25, -0.4]} castShadow><boxGeometry args={[2.6, 0.9, 0.3]} /><meshStandardMaterial color="#8a2f3c" flatShading /></mesh>
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.95, 0]} castShadow><boxGeometry args={[0.3, 0.9, 1.1]} /><meshStandardMaterial color="#7a2834" flatShading /></mesh>)}</group>
    <mesh position={[1.9, 3.3, -2.28]}><boxGeometry args={[1.3, 1.0, 0.06]} /><meshStandardMaterial color="#c9a227" metalness={0.4} roughness={0.4} /></mesh>
    <mesh position={[1.9, 3.3, -2.24]}><planeGeometry args={[1.1, 0.8]} /><meshStandardMaterial color="#6d8fb5" /></mesh>
    <mesh position={[-2.3, 3.4, -2.28]}><boxGeometry args={[0.9, 1.1, 0.06]} /><meshStandardMaterial color="#5c3a22" /></mesh>
    <mesh position={[-2.3, 3.4, -2.24]}><planeGeometry args={[0.7, 0.9]} /><meshStandardMaterial color="#e7c27a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.01, 0.4]} receiveShadow><circleGeometry args={[2.2, 32]} /><meshStandardMaterial color="#2f7d5f" roughness={0.95} /></mesh>
  </>
);

// ---------------- 2D pieces ----------------
export const strokeText: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontStyle: "italic", letterSpacing: -1, paintOrder: "stroke fill", WebkitTextStroke: "16px #0d0d10", filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.25))" } as React.CSSProperties;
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
const FIRST = 7;
const PHR: { a: number; b: number }[] = (() => { const o: { a: number; b: number }[] = []; let a = FIRST; for (let i = FIRST; i < W.length; i++) { if (/[.,?!:;"]$/.test(W[i].w) || i - a >= 5) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame(); if (f < F(FIRST) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.18, color: "#ffe23b",
    WebkitTextStroke: "7px #141414", paintOrder: "stroke fill", textShadow: "0 3px 0 rgba(0,0,0,0.55)" } as React.CSSProperties}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>;
};
export const Pill: React.FC<{ text: string; at: number; top?: number; bg?: string }> = ({ text, at, top = 150, bg = "#2f9e6a" }) => {
  const f = useCurrentFrame(); const k = ramp(f, at, at + 8);
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
    <div style={{ background: bg, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 42, letterSpacing: 1, padding: "12px 30px", borderRadius: 12, border: "3px solid rgba(255,255,255,0.75)", transform: `scale(${0.8 + 0.2 * k})` }}>{text}</div></div>;
};
export const Stripes: React.FC<{ bg: string }> = ({ bg }) => <>{<AbsoluteFill style={{ background: bg }} />}{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: -400 + i * 220, top: -200, width: 40, height: 2600, background: "rgba(255,255,255,0.06)", transform: "rotate(20deg)" }} />)}</>;
export const Hands: React.FC<{ f: number }> = ({ f }) => <>{[[120, 760], [120, 880], [120, 1000], [890, 760], [890, 880], [890, 1000]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f * 0.08) * 6, width: 92, height: 104, borderRadius: 46, background: "radial-gradient(circle at 35% 30%, #8a5534, #5e3620)", boxShadow: "0 8px 14px rgba(0,0,0,0.3)" }} />)}</>;

/** record title card like the reference */
const VinylCard: React.FC<ShotProps> = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#3b2f5f" }}>
    {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 211) % 1000 + 40, top: ((i * 389 + f * (4 + (i % 3))) % 2100) - 100, width: 26, height: 16, borderRadius: 4, background: ["#f4a8b8", "#9be0a8", "#f6d58a", "#a8c8f4"][i % 4], transform: `rotate(${i * 40 + f * 3}deg)` }} />)}
    <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 92, letterSpacing: 5, color: "#efe6ff", lineHeight: 1.1, transform: `scale(${interpolate(f, [0, 8], [0.85, 1], clamp)})` }}>OMO BABA<br />OLOWO</div>
    <div style={{ position: "absolute", left: 190, top: 560, width: 700, height: 700, borderRadius: 350, background: "radial-gradient(circle, #2a2146 0 18%, #4a3c78 18% 30%, #2a2146 30% 42%, #4a3c78 42% 54%, #2a2146 54% 66%, #4a3c78 66% 78%, #2a2146 78%)", transform: `rotate(${f * 2}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 230, height: 230, borderRadius: 115, background: "#f2b84b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#2a2146", transform: `rotate(${-f * 2}deg)` }}>2012</div></div>
    <div style={{ position: "absolute", top: 1330, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, letterSpacing: 4, color: "#efe6ff" }}>"SON OF A RICH MAN"</div>
  </AbsoluteFill>;
};
/** bank app with a tiny balance, held in two hands */
const BankPhone: React.FC<ShotProps> = ({ start }) => {
  const f = useCurrentFrame(); const g = start + f; const n = Math.round(interpolate(g, [F(54), F(57)], [250000, 2350], clamp));
  return <AbsoluteFill><Stripes bg="#26374f" />
    <div style={{ position: "absolute", left: 150, top: 230 + Math.sin(f * 0.08) * 6, width: 780, height: 1340, borderRadius: 34, background: "#1b1b1f", padding: 18, transform: `rotate(${-2 + Math.sin(f * 0.05)}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 24, background: "#f4f1ea", overflow: "hidden", fontFamily: FONT, color: "#1d1d1f" }}>
        <div style={{ background: "#5a3fa8", color: "#fff", padding: "60px 40px 50px" }}>
          <div style={{ fontSize: 32, opacity: 0.8 }}>Available balance</div>
          <div style={{ fontSize: 96, fontWeight: 800, marginTop: 10 }}>₦{n.toLocaleString("en-US")}.00</div></div>
        {[["Studio session", "-₦15,000"], ["Data bundle", "-₦1,000"], ["Transport", "-₦800"], ["Indomie (5)", "-₦1,250"]].map(([a, b], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "30px 40px", borderBottom: "2px solid #e3ded3", fontSize: 36, opacity: ramp(g, F(53) + i * 5, F(53) + i * 5 + 6) }}>
          <span>{a}</span><span style={{ color: "#e5484d", fontWeight: 700 }}>{b}</span></div>)}
      </div></div>
    <Hands f={f} />
  </AbsoluteFill>;
};
/** money goes down, hustle goes up */
const BarsCard: React.FC<ShotProps> = ({ start }) => {
  const f = useCurrentFrame(); const g = start + f; const k = ramp(g, F(118), F(123) + 6);
  const bar = (label: string, h: number, c: string, arrow: string) => <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 80, color: c }}>{arrow}</div>
    <div style={{ width: 240, height: 620, display: "flex", alignItems: "flex-end", background: "rgba(255,255,255,0.08)", borderRadius: 20 }}><div style={{ width: "100%", height: h, background: c, borderRadius: 20 }} /></div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: 2 }}>{label}</div></div>;
  return <AbsoluteFill><Stripes bg="#2f7d5f" />
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 120 }}>
      {bar("MONEY", 460 - 380 * k, "#e5484d", "↓")}{bar("HUSTLE", 140 + 480 * k, "#ffe23b", "↑")}</div>
  </AbsoluteFill>;
};

// ---------------- 3D shots ----------------
const Hook3D: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.4, 2.6, 6.2]} l={[0, 2.2, 0]} p2={[0.3, 2.6, 5.2]} len={len} /><GreenStudio />
    <Person look={RICH} pose={talkPose(g, {}, [F(2), F(5)])} pos={[0, 0.16, 0]} /><MicStand p={[0.6, 0.16, 0.6]} /></Canvas3>; };
const Swap: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const t = F(11) + 4;
  const pop = g < t ? 1 - 0.25 * ramp(g, t - 6, t) : 0.75 + 0.25 * ramp(g, t, t + 8);
  return <Canvas3><Rig p={[-0.6, 2.4, 6.4]} l={[0, 2.0, 0]} p2={[-0.4, 2.4, 5.6]} len={len} /><PurpleStudio />
    <group scale={[1, pop, 1]}><Person look={g < t ? RICH : LAPO} pose={{ ...talkPose(g, {}, [F(8)]), ...(g >= t ? { armL: [0.05, 0.55, -1.9] as V3, armR: [0.05, 0.55, -1.9] as V3, mood: "shock" as const } : {}) }} /></group></Canvas3>; };
const Same: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.8, 2.3, 7.0]} l={[0, 1.9, 0]} p2={[0.4, 2.3, 6.0]} len={len} /><GreenStudio />
    <Person look={LAPO} pose={{ ...talkPose(g), ...dance(g), mood: "smile" }} pos={[0, 0.16, 0]} /></Canvas3>; };
const Fall: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const k = ramp(g, F(29) - 2, F(29) + 8); const land = g > F(29) + 8 ? Math.sin((g - F(29) - 8) * 0.6) * 0.04 * Math.max(0, 1 - (g - F(29) - 8) / 12) : 0;
  return <Canvas3><Rig p={[3.6, 2.4, 7.4]} l={[0, 1.8, 1.4]} p2={[3.4, 2.0, 7.0]} l2={[0, 0.7, 0.4]} len={len} /><PurpleStudio />
    <group position={[0, 0, 1.4]} rotation={[-1.42 * k + land, 0, 0]}><Person look={LAPO} pose={{ ...talkPose(g), talk: 0, mood: k > 0.2 ? "shock" : "flat", ...(k > 0.05 ? ARMS_UP : { armL: [0.05, 0.55, -1.9] as V3, armR: [0.05, 0.55, -1.9] as V3 }) }} rot={0.5} /></group></Canvas3>; };
const Intro: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const chest = ramp(g, F(44), F(44) + 8) * (1 - ramp(g, F(49), F(49) + 8));
  return <Canvas3><Rig p={[1.0, 2.4, 7.2]} l={[0, 2.0, 0]} p2={[0.5, 2.45, 5.4]} len={len} /><Rooftop />
    <Person look={LAPO} pose={{ ...talkPose(g, {}, [F(51)]), armR: [-0.5 * chest - 0.12, 0.2 - 0.5 * chest, -0.5 - 1.6 * chest], mood: "talk" }} /></Canvas3>; };
const DamiDuro: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 4.6, 12.5]} l={[0, 2.5, 0]} p2={[0, 4.2, 10.8]} len={len} /><Stage g={g} confetti />
    <Person look={LAPO} pose={{ ...talkPose(g), ...dance(g, 0, 0.6), armR: [-1.25, 0.2, -1.85], phoneR: "mic", mood: "talk", talk: 0.3 + 0.7 * Math.abs(Math.sin(g * 0.4)) }} pos={[0, 0.5, 0]} />
    <Crowd g={g} /></Canvas3>; };
const Studio1: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.9, 2.5, 6.4]} l={[0, 2.2, 0]} p2={[0.4, 2.55, 4.6]} len={len} /><TinyStudio g={g} />
    <Person look={LAPO} pose={{ ...talkPose(g), talk: 0.25 + 0.75 * Math.abs(Math.sin(g * 0.37)), armL: [-0.9, 0.2, -1.8], head: [0.05, 0, Math.sin(g * 0.08) * 0.06] }} pos={[0.1, 0, 0.2]} rot={-0.35} />
    <MicPop p={[-0.45, 0, 0.75]} /></Canvas3>; };
const PayUp: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const count = Math.sin(g * 0.5) * 0.15;
  return <Canvas3><Rig p={[0, 2.4, 9.2]} l={[0, 2.0, 0]} p2={[0, 2.35, 8.2]} len={len} /><TinyStudio g={g} />
    <Person look={PRODUCER} pose={{ ...talkPose(g), armL: [-1.3, 0.15, -0.25], mood: "talk" }} pos={[1.0, 0, 0]} rot={-0.55} />
    <Person look={LAPO} pose={{ ...still(g, 20), armR: [-0.85 + count, 0.05, -1.4], armL: [-0.85, 0.05, -1.4], phoneR: "cash", head: [0.35, 0.1 * Math.sin(g * 0.2), 0], mood: g > F(78) ? "flat" : "smile" }} pos={[-0.9, 0, 0.2]} rot={0.45} /></Canvas3>; };
const DadNo: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const wag = Math.sin(g * 0.55);
  return <Canvas3><Rig p={[0.1, 2.6, 10.2]} l={[0, 2.0, 0]} p2={[0.05, 2.55, 9.0]} len={len} /><Parlour />
    <Person look={DAD} pose={{ ...talkPose(g), armR: [-1.55, 0.3 + 0.12 * wag, -1.2], mood: "talk", head: [0, 0.4 + 0.05 * wag, 0] }} pos={[-1.05, 0, 0]} rot={0.5} />
    <Person look={LAPO} pose={{ ...still(g, 40), armL: [0.05, 0.1, -0.3], armR: [0.05, 0.1, -0.3], head: [g > F(103) ? 0.05 : 0.38, -0.3, 0], mood: g > F(103) ? "shock" : "flat" }} pos={[1.05, 0, 0.1]} rot={-0.55} /></Canvas3>; };
const Grind: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[-0.8, 2.5, 6.0]} l={[0, 2.2, 0]} p2={[-0.3, 2.5, 4.8]} len={len} /><TinyStudio g={g} night />
    <Person look={LAPO} pose={{ ...talkPose(g), ...dance(g, 0, 0.5), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: 0.3 + 0.7 * Math.abs(Math.sin(g * 0.42)), mood: "talk" }} /></Canvas3>; };
const Vibes: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 2.4, 9.6]} l={[0, 1.9, 0]} p2={[0, 2.3, 8.2]} len={len} /><Rooftop />
    <Person look={LAPO} pose={{ ...talkPose(g), ...dance(g), mood: "smile" }} pos={[0, 0, 0.5]} />
    {FRIENDS.map((l, i) => <Person key={i} look={l} pose={{ ...still(g, i * 13), ...dance(g, i * 9, 0.8) }} pos={[[-1.7, 1.7, -0.9, 0.9][i], 0, [-0.4, -0.4, -1.6, -1.6][i]]} rot={[0.4, -0.4, 0.2, -0.2][i]} />)}</Canvas3>; };
const Superstar: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start); const up = ramp(g, F(145), F(146) + 4);
  return <Canvas3><Rig p={[0, 3.6, 9.0]} l={[0, 2.6, 0]} p2={[0, 4.8, 13.0]} l2={[0, 2.4, 0]} len={len} /><Stage g={g} confetti={g > F(146)} />
    <Person look={g > F(146) ? STAR : LAPO} pose={{ ...talkPose(g), ...(up > 0 ? { armL: [-2.7 * up - 0.1, 0.45, -0.2] as V3, armR: [-2.7 * up - 0.1, 0.45, -0.2] as V3 } : {}), mood: up > 0.5 ? "smile" : "talk" }} pos={[0, 0.5, 0]} />
    <Crowd g={g} /></Canvas3>; };
const Route: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[1.2, 2.3, 7.8]} l={[0, 1.9, 0]} p2={[0.7, 2.35, 6.4]} len={len} /><Rooftop />
    <Person look={STAR} pose={{ ...talkPose(g, {}, [F(152), F(158)]), mood: "talk" }} /></Canvas3>; };
const Question: React.FC<ShotProps> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.4, 2.6, 6.2]} l={[0, 2.25, 0]} p2={[0.15, 2.55, 4.1]} len={len} /><GreenStudio onAir />
    <Person look={LAPO} pose={{ ...talkPose(g, {}, [F(167)]), ...(g > F(176) ? { armL: [0.05, 0.55, -1.9] as V3, armR: [0.05, 0.55, -1.9] as V3 } : {}) }} pos={[0, 0.16, 0]} /><MicStand p={[0.6, 0.16, 0.6]} /></Canvas3>; };
const EndCard: React.FC<ShotProps> = ({ start }) => { const f = useCurrentFrame(); const g = start + f;
  return <AbsoluteFill>
    <Canvas3><Rig p={[0, 2.4, 7.2]} l={[0, 2.0, 0]} len={1} /><GreenStudio onAir />
      <Person look={LAPO} pose={{ ...still(g, 0), armL: [0.05, 0.55, -1.9], armR: [0.05, 0.55, -1.9], mood: "smile", head: [0, Math.sin(g * 0.06) * 0.15, 0.1] }} pos={[0, 0.16, 0]} /></Canvas3>
    <div style={{ ...strokeText, position: "absolute", top: 180, left: 40, right: 40, textAlign: "center", fontSize: 112, lineHeight: 1.05, color: "#fff", transform: `scale(${interpolate(f, [0, 8], [0.7, 1], clamp)})` }}>What do you<br /><span style={{ color: "#ffe23b" }}>think?</span></div>
    <Pill text="COMMENT BELOW 👇" at={start + 12} top={1300} />
  </AbsoluteFill>; };

// ---------------- timeline ----------------
export const END_CARD = 1640;
export const DAVIDO_FRAMES = END_CARD + 90;
const NAME = (at: number) => <Pill text="DAVIDO" at={at} top={150} />;
const SHOTS: { a: number; b: number; C: React.FC<ShotProps>; ui?: React.ReactNode }[] = [
  { a: 0, b: F(7) - 2, C: Hook3D },
  { a: F(7) - 2, b: F(18) - 2, C: Swap, ui: <>{NAME(F(7))}<Pill text="NO WEALTH" at={F(13)} top={228} bg="#e5484d" /></> },
  { a: F(18) - 2, b: F(24) - 2, C: Same, ui: <><Pill text="SAME TALENT ✓" at={F(19)} /><Pill text="SAME CONFIDENCE ✓" at={F(21)} top={228} bg="#7a5cc6" /><Pill text="SAME ENERGY ✓" at={F(23)} top={306} bg="#e58a2b" /></> },
  { a: F(24) - 2, b: F(32) - 2, C: Fall, ui: <Pill text="NO BILLIONAIRE DAD" at={F(26)} bg="#e5484d" /> },
  { a: F(32) - 2, b: F(37) - 2, C: VinylCard },
  { a: F(37) - 2, b: F(54) - 2, C: Intro, ui: <>{NAME(F(37))}<Pill text="BIG DREAM" at={F(51)} top={228} bg="#7a5cc6" /></> },
  { a: F(54) - 2, b: F(58) - 2, C: BankPhone, ui: <Pill text="VERY SMALL BUDGET" at={F(55)} bg="#e5484d" /> },
  { a: F(58) - 2, b: F(65) - 2, C: DamiDuro, ui: <Pill text="DAMI DURO · 2011" at={F(61)} /> },
  { a: F(65) - 2, b: F(73) - 2, C: Studio1, ui: <Pill text="A DIFFERENT STORY" at={F(70)} bg="#7a5cc6" /> },
  { a: F(73) - 2, b: F(84) - 2, C: PayUp, ui: <><Pill text="STUDIO RAT" at={F(76)} /><Pill text="PAY FIRST" at={F(79)} top={228} bg="#e5484d" /></> },
  { a: F(84) - 2, b: F(105) - 2, C: DadNo, ui: <><Pill text="DAD SAYS NO" at={F(85)} bg="#e5484d" /><Pill text="OSUN STATE UNI ✓" at={F(100)} top={228} /><Pill text="BABCOCK ✗" at={F(103)} top={306} bg="#e5484d" /></> },
  { a: F(105) - 2, b: F(118) - 2, C: Grind, ui: <Pill text="WORK ETHIC" at={F(107)} /> },
  { a: F(118) - 2, b: F(124) - 2, C: BarsCard },
  { a: F(124) - 2, b: F(137) - 2, C: Vibes, ui: <><Pill text="CONSISTENCY" at={F(125)} /><Pill text="ENERGY" at={F(127)} top={228} bg="#e58a2b" /><Pill text="PEOPLE" at={F(131)} top={306} bg="#7a5cc6" /></> },
  { a: F(137) - 2, b: F(147) - 2, C: Superstar, ui: <Pill text="SUPERSTAR" at={F(146)} bg="#e5b82b" /> },
  { a: F(147) - 2, b: F(162) - 2, C: Route, ui: <><Pill text="DIFFERENT ROUTE" at={F(150)} bg="#7a5cc6" /><Pill text="SAME DAVIDO" at={F(155)} top={228} /></> },
  { a: F(162) - 2, b: END_CARD, C: Question, ui: <Pill text="OMO BABA OLOWO?" at={F(173)} bg="#e5484d" /> },
  { a: END_CARD, b: DAVIDO_FRAMES, C: EndCard },
];
const talking = (x: number) => W.some((w) => x >= w.at - 3 && x < w.end + 3);
const musicLevel = (x: number) => {
  let duck = 0; for (let d = -6; d <= 6; d += 3) duck += talking(x + d) ? 1 : 0;
  let lv = 0.3 - 0.09 * (duck / 5);
  if (x < 6) lv *= x / 6;
  if (x > END_CARD) lv *= 1.25;
  if (x > DAVIDO_FRAMES - 30) lv *= Math.max(0, (DAVIDO_FRAMES - x) / 30);
  return lv * 1.275;
};
export const DavidoVideo: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(7) - 2 ? <Hook /> : null}
    <Caption until={END_CARD} />
    <Audio src={staticFile("media/voice.mp3")} />
    <Audio src={staticFile("music.wav")} volume={(x) => musicLevel(x)} />
  </AbsoluteFill>;
};
// keep tree-shaking honest for helpers only some shots use
export const _unused = { Foam, mat, useMemo };
