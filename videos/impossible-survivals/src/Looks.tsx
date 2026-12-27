// Three look options for the owner's new "true stories, explained simply" channel (27 Dec 2026).
// Each is the same thumbnail idea in a different look: "10,000 FT" (Juliane falling in her plane seat) and
// "60 HOURS" (Harrison Okene in the air pocket). Our own drawings, made in code.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Ball, Person, type Look, type Pose, type V3 } from "./kit";

const ANTON = "Anton, sans-serif";
const W = 1920, H = 1080;

// ---------- shared: the two big words ----------
const Word: React.FC<{ text: string; x: number; color?: string; stroke?: string; size?: number; y?: number }> = ({ text, x, color = "#fff", stroke = "#000", size = 150, y = 28 }) => (
  <div style={{ position: "absolute", left: x, width: W / 2, top: y, textAlign: "center", fontFamily: ANTON, fontSize: size, lineHeight: 1, color,
    WebkitTextStroke: stroke === "none" ? undefined : `14px ${stroke}`, paintOrder: "stroke fill", letterSpacing: 2 }}>{text}</div>
);

// ================= A: 3D toon (the What If cartoon kit, adapted to 16:9) =================
const Cam: React.FC<{ p: V3; l: V3 }> = ({ p, l }) => { const { camera } = useThree(); camera.position.set(...p); camera.lookAt(new THREE.Vector3(...l)); return null; };
const Half: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={W / 2} height={H} shadows camera={{ fov: 30, near: 0.05, far: 120 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>
);
const JULIANE: Look = { skin: "#f3cdb0", hair: "bun", hairColor: "#caa060", top: "tee", topColor: "#e8f1f8", pants: "#4f6fa8", shoes: "#f4f4f2" };
const HARRISON: Look = { skin: "#6a4330", hair: "short", hairColor: "#141010", top: "tee", topColor: "#6a4330", pants: "#2b3550" };
const Cloud: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = "#7d8aa6" }) => (
  <group position={p} scale={s}>{[[0, 0, 0, 1], [0.9, 0.1, 0, 0.8], [-0.9, -0.1, 0, 0.85], [0.4, 0.5, -0.2, 0.75], [-0.4, 0.45, 0.1, 0.7]].map(([x, y, z, r], i) =>
    <Ball key={i} r={r} c={c} p={[x, y, z]} d={2} />)}</group>
);
const Bolt: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const pts: [number, number][] = [[0, 0], [0.35, -0.8], [0.05, -0.85], [0.45, -1.8], [-0.1, -0.7], [0.2, -0.65], [-0.15, 0]];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return <mesh position={p} scale={s}><shapeGeometry args={[shape]} /><meshBasicMaterial color="#ffe45a" /></mesh>;
};
const fallPose: Pose = { armL: [-2.7, 0.7, -0.3], armR: [-2.7, 0.7, -0.3], head: [-0.25, 0, 0], talk: 0, blink: 0, mood: "shock", brow: 1, legL: [-1.45, 1.2, 0.15], legR: [-1.45, 1.35, 0.1], look: [0, -1] };
const FallPanel: React.FC = () => (
  <Half><Cam p={[0, 2.2, 11]} l={[0, 1.9, 0]} />
    <color attach="background" args={["#3b4a6e"]} /><fog attach="fog" args={["#3b4a6e", 12, 30]} />
    <hemisphereLight args={["#ffffff", "#2a3350", 1.4]} /><directionalLight position={[3, 6, 8]} intensity={2} />
    <Cloud p={[-3.2, 5.2, -4]} s={1.3} /><Cloud p={[3.4, 4.4, -5]} s={1.5} c="#6f7c99" /><Cloud p={[-2.8, -1.2, -2]} s={1.1} c="#8d99b3" /><Cloud p={[2.9, -0.6, -1]} s={0.9} c="#95a1ba" />
    <Bolt p={[2.2, 6.2, -3]} s={1.6} /><Bolt p={[-3.6, 3.8, -3.5]} s={1.0} />
    <group rotation={[0.35, 0.5, -0.35]} position={[0, 0.3, 0]}>
      {/* plane seat: cushion, back, armrests, belt */}
      <mesh position={[0, 1.0, 0.05]}><boxGeometry args={[1.1, 0.28, 1.0]} /><meshStandardMaterial color="#2f4f9a" flatShading /></mesh>
      <mesh position={[0, 2.0, -0.5]} rotation={[-0.12, 0, 0]}><boxGeometry args={[1.1, 2.1, 0.3]} /><meshStandardMaterial color="#2f4f9a" flatShading /></mesh>
      <mesh position={[0, 3.1, -0.58]}><boxGeometry args={[0.9, 0.45, 0.32]} /><meshStandardMaterial color="#e9e9ef" flatShading /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.62, 1.35, 0.05]}><boxGeometry args={[0.14, 0.12, 0.95]} /><meshStandardMaterial color="#9aa2b4" /></mesh>)}
      <Person look={JULIANE} pose={fallPose} pos={[0, -0.02, 0.05]} />
      <mesh position={[0, 1.2, 0.36]}><boxGeometry args={[0.86, 0.08, 0.06]} /><meshStandardMaterial color="#d8c27a" metalness={0.4} roughness={0.4} /></mesh>
    </group>
  </Half>
);
const bubblePose: Pose = { armL: [-0.2, 0.25, -0.3], armR: [-2.95, 0.05, -0.05], head: [-0.4, -0.15, 0], talk: 0.35, blink: 0, mood: "talk", brow: 1, look: [0.3, 1] };
const BubblePanel: React.FC = () => (
  <Half><Cam p={[0.25, 2.45, 4.6]} l={[0, 2.35, 0]} />
    <color attach="background" args={["#071a22"]} /><fog attach="fog" args={["#071a22", 5, 14]} />
    <hemisphereLight args={["#9fe3ff", "#06141a", 0.55]} />
    <pointLight position={[-1.2, 2.7, 2.4]} intensity={30} distance={9} color="#d8f7ff" castShadow />
    <spotLight position={[0.4, 2.6, 3.5]} target-position={[0, 2.4, 0]} angle={0.5} penumbra={0.8} intensity={40} distance={8} color="#fff4e0" />
    <pointLight position={[1.5, 1.6, 1.0]} intensity={4} distance={5} color="#2fb3c8" />
    {/* upside-down cabin: the floor is now the ceiling, with a bunk hanging from it */}
    <mesh position={[0, 3.35, -0.5]}><boxGeometry args={[7, 0.3, 6]} /><meshStandardMaterial color="#2c3d42" roughness={0.9} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-3.1 + i * 0.9, 3.19, -0.5]}><boxGeometry args={[0.04, 0.04, 6]} /><meshStandardMaterial color="#1a2629" /></mesh>)}
    <mesh position={[1.8, 2.95, -1.4]}><boxGeometry args={[2.0, 0.5, 1.0]} /><meshStandardMaterial color="#4a5559" /></mesh>
    <mesh position={[-0.25, 3.0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 3.4, 10]} /><meshStandardMaterial color="#8a9499" metalness={0.6} roughness={0.35} /></mesh>
    <mesh position={[0, 1.5, -3.2]}><boxGeometry args={[7, 4, 0.2]} /><meshStandardMaterial color="#1e2d31" /></mesh>
    <Person look={HARRISON} pose={bubblePose} pos={[0, 0.05, 0]} />
    {/* the water: chin-high, with rings around him */}
    <mesh position={[0, 1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#0f5563" transparent opacity={0.86} roughness={0.15} metalness={0.2} /></mesh>
    {[0.55, 0.85, 1.2].map((r, i) => <mesh key={i} position={[0, 1.995, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.03, 40]} /><meshBasicMaterial color="#8fe6f2" transparent opacity={0.5 - i * 0.12} /></mesh>)}
    {[[-0.9, 2.2, 0.4], [0.8, 2.5, 0.2], [-0.5, 2.75, -0.3], [1.1, 2.1, 0.5]].map((p, i) => <mesh key={i} position={p as V3}><sphereGeometry args={[0.06 + i * 0.015, 10, 8]} /><meshStandardMaterial color="#cdf6ff" transparent opacity={0.6} /></mesh>)}
  </Half>
);
export const LookA: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ position: "absolute", left: 0, top: 0 }}><FallPanel /></div>
    <div style={{ position: "absolute", left: W / 2, top: 0 }}><BubblePanel /></div>
    <div style={{ position: "absolute", left: W / 2 - 5, top: 0, width: 10, height: H, background: "#fff" }} />
    <Word text="10,000 FT" x={0} /><Word text="60 HOURS" x={W / 2} color="#7ff0ff" />
  </AbsoluteFill>
);

// ================= B: 2D ink drawing on white =================
const INK = "#121212";
const Wobble: React.FC = () => (
  <filter id="wob"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
);
const InkFall: React.FC = () => (
  <svg width={W / 2} height={H} viewBox="0 0 960 1080"><defs><Wobble /></defs>
    <g filter="url(#wob)" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      {/* clouds and wind lines */}
      {[[150, 900, 1], [800, 820, 0.8], [130, 330, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#e9eef5">
        <path d="M-120 40 q-10 -70 60 -70 q20 -60 90 -40 q60 -40 100 20 q70 0 60 70 z" /></g>)}
      {[[250, 520], [700, 470], [300, 690], [690, 700]].map(([x, y], i) => <path key={i} d={`M${x} ${y} v90`} fill="none" strokeWidth={6} stroke="#9aa3ad" />)}
      <g transform="translate(480 640) rotate(-18)">
        {/* seat */}
        <path d="M-130 -260 q0 -40 40 -40 h180 q40 0 40 40 v300 h-260 z" fill="#3f6fd1" />
        <rect x="-150" y="30" width="300" height="70" rx="22" fill="#3f6fd1" />
        <rect x="-110" y="-300" width="220" height="50" rx="14" fill="#f2f2f2" />
        {/* legs flailing up */}
        <path d="M-40 80 q-60 30 -120 -40" fill="none" strokeWidth={30} stroke="#3e5da0" />
        <path d="M40 80 q80 10 120 -70" fill="none" strokeWidth={30} stroke="#3e5da0" />
        <path d="M-180 -55 l-25 -30 M178 -10 l22 -34" strokeWidth={22} />
        {/* body + belt */}
        <path d="M-75 -120 q75 -30 150 0 v150 h-150 z" fill="#e9f1fa" />
        <path d="M-95 10 h190" strokeWidth={14} stroke="#c9a23a" />
        {/* arms up */}
        <path d="M-70 -100 q-90 -60 -110 -170" fill="none" strokeWidth={26} stroke="#f3cdb0" />
        <path d="M70 -100 q90 -60 100 -175" fill="none" strokeWidth={26} stroke="#f3cdb0" />
        <circle cx="-182" cy="-280" r="22" fill="#f3cdb0" /><circle cx="172" cy="-286" r="22" fill="#f3cdb0" />
        {/* head: hair flying, huge eyes, screaming */}
        <path d="M-80 -260 q-70 -10 -95 -80 M-60 -300 q-40 -60 -20 -110 M70 -300 q60 -40 90 -100 M85 -250 q80 -10 110 -60" fill="none" strokeWidth={14} stroke="#caa060" />
        <circle cx="0" cy="-230" r="92" fill="#f3cdb0" />
        <path d="M-92 -240 q10 -90 92 -90 q80 0 92 80 q-50 -40 -92 -40 q-50 0 -92 50 z" fill="#caa060" />
        <ellipse cx="-34" cy="-235" rx="26" ry="32" fill="#fff" /><ellipse cx="34" cy="-235" rx="26" ry="32" fill="#fff" />
        <circle cx="-30" cy="-226" r="9" fill={INK} /><circle cx="30" cy="-226" r="9" fill={INK} />
        <path d="M-62 -280 l40 12 M62 -280 l-40 12" strokeWidth={8} />
        <ellipse cx="0" cy="-172" rx="26" ry="34" fill="#5a1418" />
      </g>
    </g>
  </svg>
);
const InkBubble: React.FC = () => (
  <svg width={W / 2} height={H} viewBox="0 0 960 1080"><defs><Wobble /></defs>
    <g filter="url(#wob)" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      {/* ceiling planks and a pipe */}
      <path d="M40 250 h880" /><path d="M40 250 v-40 M200 250 v-40 M360 250 v-40 M520 250 v-40 M680 250 v-40 M840 250 v-40" strokeWidth={6} />
      <rect x="120" y="275" width="720" height="34" rx="17" fill="#c9cfd4" />
      {/* water from chin down */}
      <path d="M40 640 q60 -25 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V1040 H40 z" fill="#3d8fd6" />
      {[[300, 760, 16], [640, 820, 22], [520, 920, 12], [760, 700, 10]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#d9f0ff" strokeWidth={5} />)}
      {/* his hand gripping the pipe */}
      <path d="M600 640 q30 -170 20 -330" fill="none" strokeWidth={34} stroke="#6a4330" />
      <circle cx="618" cy="296" r="30" fill="#6a4330" />
      {/* head above water, looking up, terrified */}
      <path d="M352 650 q-12 -230 128 -232 q140 2 128 232 z" fill="#6a4330" />
      <path d="M356 520 q10 -110 124 -112 q114 2 124 112 q-60 -60 -124 -60 q-64 0 -124 60 z" fill={INK} />
      <ellipse cx="430" cy="545" rx="34" ry="42" fill="#fff" /><ellipse cx="530" cy="545" rx="34" ry="42" fill="#fff" />
      <circle cx="434" cy="526" r="11" fill={INK} /><circle cx="534" cy="526" r="11" fill={INK} />
      <path d="M392 490 l50 -14 M568 490 l-50 -14" strokeWidth={8} />
      <path d="M455 612 q25 -22 50 0" fill="#5a1418" />
      <path d="M612 470 q14 20 0 34 q-14 -14 0 -34 z" fill="#bfe6ff" strokeWidth={4} />
      <path d="M352 650 q60 -25 120 0 t136 0" fill="none" />
    </g>
  </svg>
);
export const LookB: React.FC = () => (
  <AbsoluteFill style={{ background: "#fbfaf6" }}>
    <div style={{ position: "absolute", left: 0, top: 0 }}><InkFall /></div>
    <div style={{ position: "absolute", left: W / 2, top: 0 }}><InkBubble /></div>
    <Word text="10,000 FT" x={0} color={INK} stroke="none" size={160} y={20} />
    <Word text="60 HOURS" x={W / 2} color={INK} stroke="none" size={160} y={20} />
    <div style={{ position: "absolute", left: W / 2 - 4, top: 40, width: 8, height: H - 80, background: INK, borderRadius: 4 }} />
  </AbsoluteFill>
);

// ================= C: dark documentary motion design =================
const Grid: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(150,210,255,0.16) 1.6px, transparent 1.6px)", backgroundSize: "34px 34px" }} />
);
const DocFall: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, background: "radial-gradient(circle at 50% 40%, #1d2b48, #070b14 75%)", overflow: "hidden" }}>
    <Grid />
    {/* altitude ruler */}
    <svg width={W / 2} height={H} style={{ position: "absolute" }}>
      <line x1={140} y1={230} x2={140} y2={1000} stroke="#7fa6d8" strokeWidth={4} />
      {Array.from({ length: 11 }, (_, i) => <g key={i}><line x1={140} y1={230 + i * 77} x2={i % 5 === 0 ? 190 : 170} y2={230 + i * 77} stroke="#7fa6d8" strokeWidth={4} />
        <text x={200} y={238 + i * 77} fill="#7fa6d8" fontFamily="Poppins" fontWeight={700} fontSize={22}>{i % 5 === 0 ? `${(10 - i) * 1000} ft` : ""}</text></g>)}
      <path d="M150 240 C 260 420, 380 640, 520 990" fill="none" stroke="#ffd84a" strokeWidth={5} strokeDasharray="14 12" />
      {/* the plane breaking apart in a lightning flash */}
      <g transform="translate(560 300) rotate(12)" fill="#e6edf7">
        <path d="M-200 -14 h150 l10 28 h-160 q-20 -14 0 -28 z" /><path d="M-10 -14 h160 q30 14 0 28 h-150 z" />
        <path d="M-120 0 l-40 -70 h30 l50 70 z M60 0 l40 70 h-30 l-50 -70 z" />
      </g>
      <path d="M545 180 l-30 70 h26 l-24 70" stroke="#fff6b0" strokeWidth={8} fill="none" />
      <circle cx={520} cy={990} r={14} fill="#ffd84a" /><circle cx={520} cy={990} r={34} fill="none" stroke="#ffd84a" strokeWidth={3} opacity={0.6} />
      <text x={560} y={1000} fill="#ffd84a" fontFamily="Poppins" fontWeight={800} fontSize={28}>AMAZON RAINFOREST</text>
    </svg>
    {/* the seat as a small glowing card on the path */}
    <div style={{ position: "absolute", left: 300, top: 560, padding: "12px 20px", background: "rgba(255,216,74,0.12)", border: "2px solid #ffd84a", borderRadius: 12,
      fontFamily: "Poppins", fontWeight: 800, color: "#ffd84a", fontSize: 26, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>STILL BUCKLED IN HER SEAT</div>
  </div>
);
const DocBubble: React.FC = () => (
  <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: "linear-gradient(#0b2a3a, #03101a 80%)", overflow: "hidden" }}>
    <Grid />
    <svg width={W / 2} height={H} style={{ position: "absolute" }}>
      {/* seabed and the upside-down tug in cross-section */}
      <path d="M0 960 q240 -30 480 0 t480 0 V1080 H0 z" fill="#2a2416" />
      <g transform="translate(480 760)">
        {/* hull on top (upside down), deck line, wheelhouse hanging below onto the seabed */}
        <path d="M-330 -60 L-270 -230 Q0 -290 270 -230 L330 -60 Z" fill="#1d3a46" stroke="#6fd3e6" strokeWidth={4} />
        <path d="M-330 -60 h660" stroke="#6fd3e6" strokeWidth={6} />
        <path d="M-140 -60 h250 v110 h-250 z" fill="#16303a" stroke="#6fd3e6" strokeWidth={4} />
        <path d="M-110 -40 h50 v34 h-50 z M-30 -40 h50 v34 h-50 z M50 -40 h40 v34 h-40 z" fill="#0b1c24" stroke="#6fd3e6" strokeWidth={3} />
        <path d="M150 50 v120" stroke="#6fd3e6" strokeWidth={5} />
        {/* the air pocket, glowing */}
        <path d="M-200 -200 h110 v60 h-110 z" fill="#e9fbff" />
        <circle cx={-145} cy={-170} r={95} fill="rgba(160,240,255,0.18)" />
        <circle cx={-140} cy={-158} r={15} fill="#6a4330" />
      </g>
      <line x1={90} y1={60} x2={90} y2={960} stroke="#6fd3e6" strokeWidth={3} strokeDasharray="10 10" />
      <text x={110} y={520} fill="#6fd3e6" fontFamily="Poppins" fontWeight={800} fontSize={30}>30 m DEEP</text>
      <text x={480} y={1040} textAnchor="middle" fill="#6fd3e6" fontFamily="Poppins" fontWeight={800} fontSize={26} letterSpacing={3}>TUGBOAT JASCON-4 · UPSIDE DOWN</text>
    </svg>
    <div style={{ position: "absolute", left: 210, top: 380, fontFamily: "Poppins", fontWeight: 800, fontSize: 24, color: "#e9fbff", background: "rgba(0,0,0,0.45)",
      padding: "10px 16px", borderRadius: 10, border: "2px solid #6fd3e6" }}>AIR POCKET · 1.2 m</div>
  </div>
);
export const LookC: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <DocFall /><DocBubble />
    <div style={{ position: "absolute", left: W / 2 - 3, top: 0, width: 6, height: H, background: "#ffd84a" }} />
    <Word text="10,000 FT" x={0} color="#fff" stroke="#000" /><Word text="60 HOURS" x={W / 2} color="#ffd84a" stroke="#000" />
  </AbsoluteFill>
);
