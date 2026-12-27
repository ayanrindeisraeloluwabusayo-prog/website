// Three richer looks for the survival channel (27 Dec 2026), after the owner said the first ink samples were "too flat and bland".
// All three draw the same moment (Harrison Okene in the air pocket, the boat upside down on the seabed) so they can be compared.
// RichA = lit cartoon (our ink characters, plus light, shadow, depth and texture)
// RichB = graphic novel (thin ink, cross-hatched shadows, high contrast, teal and orange)
// RichC = paper diorama (cut-paper layers with real shadows, like a shadow box)
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ANTON, Head, INK, SKIN } from "./ink";

const H_HEAD = { skin: SKIN.dark, hair: INK, hairStyle: "short" as const };
const wave = (y: number, amp: number, ph: number, x0 = -60, x1 = 1980, n = 14) => {
  const w = (x1 - x0) / n; let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += ` q${w / 2} ${(i % 2 ? 1 : -1) * amp * (0.7 + 0.3 * Math.sin(ph + i))} ${w} 0`;
  return d;
};
const Grain: React.FC<{ id: string; o?: number; f?: number }> = ({ id, o = 0.09, f = 0.85 }) => (
  <><filter id={id}><feTurbulence type="fractalNoise" baseFrequency={f} numOctaves={3} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1920} height={1080} filter={`url(#${id})`} opacity={o} style={{ mixBlendMode: "overlay" }} /></>
);
const Title: React.FC<{ text: string; color?: string }> = ({ text, color = "#ffffff" }) => (
  <div style={{ position: "absolute", left: 60, top: 44, fontFamily: ANTON, fontSize: 64, color, letterSpacing: 1, textShadow: "0 4px 18px rgba(0,0,0,.55)" }}>{text}</div>
);

// ------------------------------------------------------------------ A: lit cartoon
export const RichA: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 24;
  return <AbsoluteFill style={{ background: "#061419" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="aAir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d2a33" /><stop offset="1" stopColor="#15434d" /></linearGradient>
        <linearGradient id="aSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d6f7d" /><stop offset="1" stopColor="#04161c" /></linearGradient>
        <radialGradient id="aPort" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#c9fff4" /><stop offset="0.5" stopColor="#58c8c0" stopOpacity="0.6" /><stop offset="1" stopColor="#58c8c0" stopOpacity="0" /></radialGradient>
        <radialGradient id="aVig" cx="0.5" cy="0.48" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.8" /></radialGradient>
        <linearGradient id="aRay" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#a8fff0" stopOpacity="0.45" /><stop offset="1" stopColor="#a8fff0" stopOpacity="0" /></linearGradient>
        <filter id="aBlur8"><feGaussianBlur stdDeviation="9" /></filter><filter id="aBlur3"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="aBlur20"><feGaussianBlur stdDeviation="22" /></filter>
        <clipPath id="aFace"><circle r={90} /></clipPath><clipPath id="aAbove"><rect x={0} y={0} width={1920} height={612} /></clipPath>
      </defs>
      {/* the air pocket: the old floor is now the ceiling */}
      <rect width={1920} height={640} fill="url(#aAir)" />
      <rect y={0} width={1920} height={150} fill="#22353a" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 160 - 20} 0 v150`} stroke="#0c1a1e" strokeWidth={5} />)}
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={i * 80 + 30} cy={138} r={5} fill="#0c1a1e" />)}
      <rect y={150} width={1920} height={16} fill="#0c1a1e" />
      {/* caustic light dancing on the ceiling */}
      <g opacity={0.28} filter="url(#aBlur3)">{Array.from({ length: 9 }, (_, i) => <path key={i} d={wave(40 + i * 13, 10, t * 2 + i, 900, 1900, 8)} fill="none" stroke="#9ff5e8" strokeWidth={3} />)}</g>
      {/* upside-down table and chair, still bolted to the old floor */}
      <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
        <rect x={210} y={160} width={22} height={210} fill="#5b4632" /><rect x={500} y={160} width={22} height={210} fill="#5b4632" />
        <rect x={170} y={360} width={400} height={34} rx={6} fill="#7a5c3e" /><path d="M175 392 h390" stroke="#3a2a1c" strokeWidth={6} />
        <rect x={1560} y={160} width={18} height={150} fill="#455a60" /><rect x={1700} y={160} width={18} height={150} fill="#455a60" />
        <rect x={1540} y={300} width={200} height={26} rx={6} fill="#5c7a80" /><rect x={1540} y={320} width={26} height={160} fill="#5c7a80" />
      </g>
      {/* the pipe he holds on to */}
      <rect x={-20} y={226} width={1960} height={34} rx={16} fill="#8aa1a6" stroke={INK} strokeWidth={8} />
      <path d="M-20 236 h1960" stroke="#c9dadd" strokeWidth={6} opacity={0.6} />
      {[380, 1320].map((x) => <rect key={x} x={x} y={218} width={40} height={50} rx={8} fill="#6d8388" stroke={INK} strokeWidth={7} />)}
      {/* soft light coming up from the water onto the wall */}
      <ellipse cx={980} cy={600} rx={720} ry={170} fill="#53c2b6" opacity={0.18} filter="url(#aBlur20)" />
      {/* Harrison */}
      <g transform={`translate(${1050} ${506 + 5 * Math.sin(t * 1.6)})`}>
        <path d={`M30 30 Q60 -120 64 ${-262 + 4 * Math.sin(t * 1.6)}`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" />
        <path d={`M30 30 Q60 -120 64 ${-262 + 4 * Math.sin(t * 1.6)}`} fill="none" stroke={SKIN.dark} strokeWidth={32} strokeLinecap="round" />
        <circle cx={64} cy={-268} r={30} fill={SKIN.dark} stroke={INK} strokeWidth={8} />
        <g transform="translate(-60 0)">
          <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><Head {...H_HEAD} mouth="frown" brows="worried" look={[0.5, -1]} sweat /></g>
          {/* shadow on the face (light comes from below-left) and a cold rim light */}
          <g clipPath="url(#aFace)"><circle cx={70} cy={-60} r={120} fill="#000" opacity={0.32} /></g>
          <path d="M-82 30 A90 90 0 0 0 30 86" fill="none" stroke="#8ff3e6" strokeWidth={6} opacity={0.8} />
        </g>
      </g>
      {/* the water */}
      <path d={`${wave(612, 9, t * 2.4)} V1080 H-60 z`} fill="url(#aSea)" />
      <path d={wave(612, 9, t * 2.4)} fill="none" stroke={INK} strokeWidth={8} />
      <path d={wave(622, 6, t * 2.4 + 1)} fill="none" stroke="#bff9ef" strokeWidth={4} opacity={0.5} />
      {/* a porthole deep under water, letting in faint light */}
      <circle cx={640} cy={900} r={210} fill="url(#aPort)" opacity={0.75} />
      <circle cx={640} cy={900} r={74} fill="#7fe1d3" stroke="#0a2a30" strokeWidth={16} /><circle cx={640} cy={900} r={58} fill="#c9fff4" opacity={0.6} />
      {[[-120, 40], [-40, 60], [60, 70], [150, 45]].map(([dx, w], i) => <path key={i} d={`M${640 + dx - w / 2} 880 L${640 + dx * 3.2 - w} 612 L${640 + dx * 3.2 + w} 612 L${640 + dx + w / 2} 880 Z`}
        fill="url(#aRay)" opacity={0.5 + 0.2 * Math.sin(t * 1.3 + i)} />)}
      {/* things that floated loose: a sandal, a cup, a pot */}
      <g stroke={INK} strokeWidth={7}>
        <g transform={`translate(560 ${606 + 4 * Math.sin(t * 2)}) rotate(-12)`}><ellipse rx={56} ry={16} fill="#d9a441" /><path d="M-20 -10 q20 -20 40 0" fill="none" /></g>
        <g transform={`translate(1460 ${604 + 4 * Math.sin(t * 2 + 1)}) rotate(18)`}><rect x={-26} y={-30} width={52} height={50} rx={8} fill="#e8e2d0" /><path d="M26 -16 q22 0 22 16 q0 14 -22 14" fill="none" /></g>
        <g transform={`translate(330 ${610 + 3 * Math.sin(t * 2 + 2)}) rotate(-6)`}><path d="M-60 -18 h120 l-12 34 h-96 z" fill="#8f9ea3" /><path d="M60 -10 h40" /></g>
      </g>
      {/* bubbles and floating specks */}
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={420 + (i * 137) % 1100} cy={1060 - ((t * 60 + i * 83) % 440)} r={3 + (i % 4) * 3} fill="none" stroke="#bff9ef" strokeWidth={3} opacity={0.7} />)}
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 211) % 1920} cy={650 + (i * 97) % 420} r={2} fill="#bff9ef" opacity={0.35} />)}
      {/* out-of-focus foreground: a loose rope and a beam right in front of the camera */}
      <g filter="url(#aBlur8)"><path d="M-40 1100 Q160 820 120 560" fill="none" stroke="#0b0b0b" strokeWidth={70} /><path d="M1800 -40 Q1760 500 1840 1120 H1980 V-40 Z" fill="#050b0d" opacity={0.85} /></g>
      <rect width={1920} height={1080} fill="url(#aVig)" />
      <Grain id="aGr" o={0.12} />
    </svg>
    <Title text="A · LIT CARTOON" />
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ B: graphic novel
const BFace: React.FC = () => (
  <g stroke="#08100f" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-78 -40 Q-82 -128 0 -132 Q82 -128 78 -40 L72 40 Q60 112 0 124 Q-60 112 -72 40 Z" fill="#7a4a33" />
    <path d="M-80 -36 Q-86 -138 0 -142 Q88 -138 80 -36 Q70 -84 30 -98 Q-6 -84 -40 -100 Q-74 -80 -80 -36 Z" fill="#0d0d0d" />
    <path d="M-78 -10 q-22 6 -14 34 q6 16 18 12" fill="#6a3f2b" /><path d="M78 -10 q22 6 14 34 q-6 16 -18 12" fill="#6a3f2b" />
    {/* shadow side, cross-hatched */}
    <path d="M10 -128 Q82 -128 78 -40 L72 40 Q60 112 0 124 Q30 60 26 -10 Q22 -80 10 -128 Z" fill="url(#bHatch)" stroke="none" />
    <path d="M-52 -30 q22 -12 40 -2" fill="none" strokeWidth={6} /><path d="M52 -30 q-22 -12 -40 -2" fill="none" strokeWidth={6} />
    <path d="M-50 -6 q16 -10 32 0 q-16 10 -32 0 z" fill="#f2efe6" /><path d="M50 -6 q-16 -10 -32 0 q16 10 32 0 z" fill="#f2efe6" />
    <circle cx={-33} cy={-8} r={6} fill="#08100f" /><circle cx={33} cy={-8} r={6} fill="#08100f" />
    <circle cx={-31} cy={-10} r={2} fill="#fff" stroke="none" /><circle cx={35} cy={-10} r={2} fill="#fff" stroke="none" />
    <path d="M0 0 q-10 36 -4 44 q8 6 16 0" fill="none" />
    <path d="M-28 76 q28 -14 56 0" fill="none" strokeWidth={5} />
    <path d="M-60 60 q-6 20 6 34 M60 56 q4 16 -4 28" fill="none" strokeWidth={3} opacity={0.6} />
    {/* water droplets and sweat */}
    <path d="M60 -70 q8 14 0 22 q-8 -8 0 -22 z" fill="#e9b26a" strokeWidth={3} />
    {/* rim light from the orange lamp */}
    <path d="M-78 -40 L-72 40 Q-60 112 0 124" fill="none" stroke="#ff9a3c" strokeWidth={7} />
  </g>
);
export const RichB: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 24;
  return <AbsoluteFill style={{ background: "#071012" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
      <defs>
        <pattern id="bHatch" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width={10} height={10} fill="#3a2016" /><path d="M0 0 V10" stroke="#0b0706" strokeWidth={4} /></pattern>
        <pattern id="bHatchD" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0 V12" stroke="#020606" strokeWidth={5} /></pattern>
        <pattern id="bCross" width={14} height={14} patternUnits="userSpaceOnUse"><path d="M0 0 L14 14 M14 0 L0 14" stroke="#020606" strokeWidth={3} /></pattern>
        <radialGradient id="bLamp" cx="0.32" cy="0.3" r="0.6"><stop offset="0" stopColor="#ffb35c" stopOpacity="0.95" /><stop offset="0.35" stopColor="#c35f22" stopOpacity="0.55" /><stop offset="1" stopColor="#0b1414" stopOpacity="0" /></radialGradient>
        <linearGradient id="bSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f5a5c" /><stop offset="1" stopColor="#030b0c" /></linearGradient>
        <filter id="bRough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={Math.floor(f / 3) % 5} /><feDisplacementMap in="SourceGraphic" scale={3} /></filter>
      </defs>
      <rect width={1920} height={1080} fill="#0b1617" />
      <g filter="url(#bRough)">
        {/* steel bulkhead with ribs and rivets */}
        {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={i * 260 - 40} y={0} width={46} height={640} fill="#162628" stroke="#020606" strokeWidth={4} />
          {Array.from({ length: 7 }, (_, j) => <circle key={j} cx={i * 260 - 17} cy={60 + j * 84} r={5} fill="#020606" />)}</g>)}
        <rect width={1920} height={130} fill="#101c1d" stroke="#020606" strokeWidth={5} />
        <path d="M0 130 H1920" stroke="#020606" strokeWidth={10} />
        {/* the emergency lamp still glowing, upside down */}
        <rect width={1920} height={640} fill="url(#bLamp)" />
        <g transform="translate(610 130)"><rect x={-40} y={0} width={80} height={40} fill="#2a2a2a" stroke="#020606" strokeWidth={4} /><path d="M-50 40 h100 l-16 50 h-68 z" fill="#ffcf7a" stroke="#020606" strokeWidth={4} />
          <path d="M-50 40 l-200 560 h500 l-200 -560" fill="#ffb35c" opacity={0.08} /></g>
        {/* deep shadows, hatched */}
        <path d="M1240 130 H1920 V640 H1360 Q1300 400 1240 130 Z" fill="url(#bHatchD)" />
        <path d="M1500 130 H1920 V640 H1600 Z" fill="url(#bCross)" opacity={0.8} />
        <path d="M0 130 H180 Q140 380 120 640 H0 Z" fill="url(#bHatchD)" />
        {/* pipe and valve wheel */}
        <rect x={-20} y={196} width={1960} height={30} fill="#5d6e6c" stroke="#020606" strokeWidth={4} />
        <path d="M-20 204 H1940" stroke="#ffb35c" strokeWidth={3} opacity={0.7} />
        <g transform="translate(1500 300)"><circle r={60} fill="none" stroke="#3b4a49" strokeWidth={14} /><circle r={60} fill="none" stroke="#020606" strokeWidth={3} /><path d="M-60 0 H60 M0 -60 V60" stroke="#3b4a49" strokeWidth={10} /></g>
        {/* Harrison: arm up to the pipe, face lit orange from one side */}
        <g transform={`translate(980 ${470 + 4 * Math.sin(t * 1.6)})`}>
          <path d="M70 80 Q120 -60 110 -248" fill="none" stroke="#020606" strokeWidth={46} strokeLinecap="round" />
          <path d="M70 80 Q120 -60 110 -248" fill="none" stroke="#6e4430" strokeWidth={36} strokeLinecap="round" />
          <path d="M100 60 Q130 -60 122 -240" fill="none" stroke="#2b1810" strokeWidth={14} strokeLinecap="round" />
          <path d="M84 -256 q26 -26 52 0 q6 22 -10 30 h-34 q-14 -8 -8 -30 z" fill="#6e4430" stroke="#020606" strokeWidth={4} />
          <g transform="scale(1.1)"><BFace /></g>
        </g>
        {/* the water: dark, with orange glints */}
        <path d={`${wave(610, 7, t * 2.2)} V1080 H-60 z`} fill="url(#bSea)" stroke="#020606" strokeWidth={5} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${300 + i * 90 + 20 * Math.sin(t + i)} ${628 + (i % 4) * 12} h${30 + (i % 3) * 20}`} stroke="#ffb35c" strokeWidth={4} opacity={0.75} />)}
        <path d="M0 760 H1920 V1080 H0 Z" fill="url(#bHatchD)" opacity={0.6} />
        {/* floating bottle and sandal */}
        <g transform={`translate(700 ${600 + 3 * Math.sin(t * 2)}) rotate(70)`}><path d="M-12 -70 h24 v24 q20 14 20 40 v70 h-64 v-70 q0 -26 20 -40 z" fill="#2c6b46" stroke="#020606" strokeWidth={4} /></g>
        <g transform={`translate(1320 ${606 + 3 * Math.sin(t * 2 + 1)}) rotate(10)`}><ellipse rx={52} ry={14} fill="#a36a2c" stroke="#020606" strokeWidth={4} /></g>
      </g>
      {/* comic panel border and caption box */}
      <rect x={14} y={14} width={1892} height={1052} fill="none" stroke="#f1ead8" strokeWidth={10} />
      <g transform="translate(1180 860)"><rect width={640} height={150} fill="#f1ead8" stroke="#020606" strokeWidth={6} />
        <text x={30} y={66} fontFamily="Anton" fontSize={46} fill="#141414">HOUR 41.</text><text x={30} y={122} fontFamily="Anton" fontSize={40} fill="#141414">THE AIR IS GETTING THIN.</text></g>
      <Grain id="bGr" o={0.16} f={1.1} />
    </svg>
    <Title text="B · GRAPHIC NOVEL" color="#f1ead8" />
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ C: paper diorama
const tornEdge = (y: number, amp: number, seed: number, x0 = -40, x1 = 1960) => {
  let d = `M${x0} ${y}`; const n = 60, w = (x1 - x0) / n;
  for (let i = 1; i <= n; i++) d += ` L${x0 + i * w} ${y + amp * Math.sin(i * 1.7 + seed) * Math.cos(i * 0.6 + seed * 2)}`;
  return d;
};
export const RichC: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 24;
  const layer = (d: string, fill: string, dy: number, sh = 14) => <path d={d} fill={fill} filter={`url(#cSh${sh})`} transform={`translate(0 ${dy})`} />;
  return <AbsoluteFill style={{ background: "#0e2a31" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
      <defs>
        {[6, 10, 14, 22].map((s) => <filter key={s} id={`cSh${s}`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx={0} dy={s * 0.6} stdDeviation={s * 0.7} floodColor="#000" floodOpacity={0.55} /></filter>)}
        <filter id="cPaper"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={4} /><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.15" /></filter>
        <filter id="cFar"><feGaussianBlur stdDeviation="2.5" /></filter>
        <radialGradient id="cGlow" cx="0.55" cy="0.62" r="0.55"><stop offset="0" stopColor="#bdf3e2" stopOpacity="0.55" /><stop offset="1" stopColor="#bdf3e2" stopOpacity="0" /></radialGradient>
        <radialGradient id="cVig" cx="0.5" cy="0.5" r="0.72"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.75" /></radialGradient>
      </defs>
      {/* back wall: a sheet of teal card with a porthole cut out */}
      <rect width={1920} height={1080} fill="#2d5d66" />
      <g filter="url(#cFar)">
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={i * 300 - 60} y={120} width={22} height={560} fill="#24505a" />)}
        <circle cx={1480} cy={380} r={92} fill="#173840" /><circle cx={1480} cy={380} r={70} fill="#6fc7b9" opacity={0.7} />
      </g>
      <rect width={1920} height={1080} fill="url(#cGlow)" />
      {/* the old floor, now the ceiling: torn dark card */}
      {layer(`${tornEdge(150, 8, 1)} V-40 H-40 Z`, "#1c3338", 0, 22)}
      {/* upside-down table and chair, cut from brown and grey paper */}
      <g filter="url(#cSh10)"><rect x={230} y={140} width={26} height={200} fill="#6b4f36" /><rect x={520} y={140} width={26} height={200} fill="#6b4f36" />
        <path d="M190 330 h400 l-6 34 h-388 z" fill="#8a6745" /></g>
      <g filter="url(#cSh10)"><rect x={1580} y={140} width={20} height={150} fill="#58737a" /><rect x={1720} y={140} width={20} height={150} fill="#58737a" />
        <path d="M1560 286 h200 v26 h-200 z M1560 300 h26 v170 h-26 z" fill="#6f8f96" /></g>
      {/* pipe: a strip of silver card */}
      <path d="M-40 220 H1960 V256 H-40 Z" fill="#a9bcc0" filter="url(#cSh14)" />
      <path d="M-40 228 H1960" stroke="#e5f0f1" strokeWidth={5} />
      {/* back water layer */}
      {layer(`${tornEdge(626, 10, 3)} V1120 H-40 Z`, "#2f8b97", -6 + 4 * Math.sin(t * 1.4), 10)}
      {/* Harrison: a paper puppet with a white cut edge */}
      <g filter="url(#cSh22)" transform={`translate(1000 ${520 + 5 * Math.sin(t * 1.6)})`}>
        <g stroke="#ffffff" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" fill="#ffffff">
          <path d="M40 40 Q70 -120 74 -268" fill="none" strokeWidth={56} /><circle cx={74} cy={-274} r={40} /><circle cx={-50} cy={0} r={100} />
        </g>
        <path d="M40 40 Q70 -120 74 -268" fill="none" stroke={SKIN.dark} strokeWidth={34} strokeLinecap="round" /><circle cx={74} cy={-274} r={28} fill={SKIN.dark} />
        <g transform="translate(-50 0)" stroke={INK} strokeWidth={8} strokeLinejoin="round"><Head {...H_HEAD} mouth="frown" brows="worried" look={[0.4, -1]} sweat /></g>
      </g>
      {/* floating paper objects */}
      <g filter="url(#cSh10)">
        <g transform={`translate(560 ${612 + 4 * Math.sin(t * 2)}) rotate(-10)`}><ellipse rx={58} ry={17} fill="#e3b04b" stroke="#fff" strokeWidth={6} /></g>
        <g transform={`translate(1430 ${606 + 4 * Math.sin(t * 2 + 1)}) rotate(16)`}><rect x={-28} y={-32} width={56} height={54} rx={8} fill="#ece6d4" stroke="#fff" strokeWidth={6} /></g>
      </g>
      {/* front water layers, each one a separate sheet, closer = darker */}
      {layer(`${tornEdge(650, 12, 5)} V1120 H-40 Z`, "#1f6f7c", 4 * Math.sin(t * 1.6 + 1), 14)}
      {layer(`${tornEdge(760, 16, 7)} V1120 H-40 Z`, "#175663", 5 * Math.sin(t * 1.3 + 2), 14)}
      {layer(`${tornEdge(900, 18, 9)} V1120 H-40 Z`, "#0f3f4a", 6 * Math.sin(t * 1.1 + 3), 22)}
      {/* paper bubbles on sticks of light */}
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={460 + i * 130} cy={1020 - ((t * 50 + i * 90) % 320)} r={8 + (i % 3) * 5} fill="#dff7f2" filter="url(#cSh6)" />)}
      {/* paper texture over everything, and the shadow-box frame */}
      <rect width={1920} height={1080} filter="url(#cPaper)" opacity={0.35} style={{ mixBlendMode: "multiply" }} />
      <rect width={1920} height={1080} fill="url(#cVig)" />
      <path d="M0 0 H1920 V1080 H0 Z M40 40 V1040 H1880 V40 Z" fillRule="evenodd" fill="#141110" filter="url(#cSh22)" />
    </svg>
    <Title text="C · PAPER DIORAMA" />
  </AbsoluteFill>;
};
