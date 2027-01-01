// Motion graphic for the brain-freeze science part: a clean medical-style side view of a head (SVG), drawn in the
// owner's SaaS motion style (navy stage, dot grid, glow), with labelled parts that light up in order: the cold ice
// cream on the roof of the mouth, the blood vessels tightening then widening, the pain nerve carrying the signal up,
// the brain's alarm, the pain "showing up" behind the eyes, and the two tips (front of the mouth, tongue up).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "./cards";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
export type MGStage = { cold?: number; vessels?: number; nerve?: number; alarm?: number; referred?: number; front?: number; tongue?: number; title?: string };

const HEAD = "M 330 1400 C 300 1200 250 1000 280 820 C 300 640 400 520 560 505 C 700 495 790 560 805 690 C 810 730 805 760 830 800 C 860 840 900 870 885 895 C 872 915 830 915 820 925 C 835 945 845 965 825 985 C 840 1000 845 1020 822 1040 C 830 1080 810 1120 770 1135 C 720 1150 680 1160 660 1200 C 650 1260 655 1330 660 1400 Z";
const NERVE = "M 650 955 C 630 900 600 860 620 820 C 640 790 690 790 720 760 C 750 730 760 680 770 630";
const NERVE_B = "M 620 820 C 680 830 740 860 790 880";

const Label: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; on: number; color?: string; align?: "left" | "right" }> = ({ x, y, tx, ty, text, on, color = "#ffd23f", align = "left" }) => {
  if (on <= 0.01) return null; const k = ease(on);
  return <g opacity={k}>
    <line x1={x} y1={y} x2={x + (tx - x) * k} y2={y + (ty - y) * k} stroke={color} strokeWidth={5} strokeLinecap="round" />
    <circle cx={x} cy={y} r={11} fill={color} />
    <g transform={`translate(${tx} ${ty}) scale(${0.7 + 0.3 * k})`}>
      <rect x={align === "left" ? 0 : -330} y={-38} width={330} height={76} rx={18} fill="#0c1324" stroke={color} strokeWidth={4} />
      <text x={align === "left" ? 165 : -165} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">{text}</text></g></g>; };

export const BrainFreezeMG: React.FC<{ s: number; stage: (g: number) => MGStage }> = ({ s, stage }) => {
  const f = useCurrentFrame(); const g = f + s; const st = stage(g);
  const cold = st.cold ?? 0, ves = st.vessels ?? 0, nerve = st.nerve ?? 0, alarm = st.alarm ?? 0, ref = st.referred ?? 0, front = st.front ?? 0, tongue = st.tongue ?? 0;
  const intro = ease(f / 6); const zoom = 1 + 0.04 * ease(f / 60);
  // vessels: tighten (thin) in the first half of their animation, then widen (thick, pulsing)
  const vw = ves < 0.5 ? 14 - 12 * ves : 8 + 14 * (ves - 0.5) * 2 + 2 * Math.sin(g * 0.5) * (ves > 0.5 ? 1 : 0);
  const palateCol = cold > 0.01 ? `rgba(${Math.round(255 - 120 * cold * (1 - tongue))}, ${Math.round(160 + 70 * cold * (1 - tongue))}, ${Math.round(170 + 85 * cold * (1 - tongue))}, 1)` : "#f08a9c";
  const dash = 900, off = dash * (1 - nerve);
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1d3b6e 0%, #0b1428 70%)" }}>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: 0.35 + 0.65 * intro }}>
      <defs>
        <pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="rgba(255,255,255,0.08)" /></pattern>
        <radialGradient id="skin" cx="60%" cy="45%" r="70%"><stop offset="0%" stopColor="#ffe3c8" /><stop offset="100%" stopColor="#f2b98f" /></radialGradient>
        <radialGradient id="glowR" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(255,70,70,0.9)" /><stop offset="100%" stopColor="rgba(255,70,70,0)" /></radialGradient>
        <radialGradient id="glowB" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(150,220,255,0.9)" /><stop offset="100%" stopColor="rgba(150,220,255,0)" /></radialGradient>
        <radialGradient id="glowO" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(255,170,60,0.85)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" /></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="1080" height="1920" fill="url(#dots)" />
      <g transform={`translate(540 960) scale(${zoom}) translate(-560 -960)`}>
        {/* soft shadow and head */}
        <path d={HEAD} fill="rgba(0,0,0,0.35)" transform="translate(18 26)" filter="url(#soft)" />
        <path d={HEAD} fill="url(#skin)" stroke="#c98a62" strokeWidth={6} />
        {/* brain */}
        <ellipse cx={530} cy={690} rx={200} ry={150} fill={alarm > 0.01 && Math.sin(g * 0.8) > 0 ? "#ff7a8a" : "#f7b3c2"} stroke="#d9889a" strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${380 + i * 70} ${610 + (i % 2) * 20} q 30 40 0 80 q -30 40 0 80`} stroke="#d9889a" strokeWidth={5} fill="none" />)}
        {alarm > 0.01 && <circle cx={530} cy={690} r={200 + 40 * Math.abs(Math.sin(g * 0.4))} fill="url(#glowR)" opacity={alarm * 0.7} />}
        {/* eye */}
        <ellipse cx={765} cy={760} rx={34} ry={22} fill="#fff" stroke="#a06a4a" strokeWidth={4} /><circle cx={778} cy={760} r={12} fill="#2a1a10" />
        {/* mouth cavity, roof of the mouth, tongue, teeth */}
        <path d="M 560 960 C 620 925 760 925 820 955 L 820 1030 C 760 1060 620 1060 560 1030 Z" fill="#6a1f2c" />
        <path d="M 560 962 C 620 925 760 925 822 956" stroke={palateCol} strokeWidth={22} fill="none" strokeLinecap="round" />
        {cold > 0.01 && <ellipse cx={690} cy={945} rx={170} ry={60} fill="url(#glowB)" opacity={cold * (1 - tongue)} />}
        {cold > 0.01 && Array.from({ length: 7 }, (_, i) => { const x = 590 + i * 34; const y = 920 - 10 * Math.sin(g * 0.15 + i); return <text key={i} x={x} y={y} fontSize={30} textAnchor="middle" opacity={cold * (1 - tongue)} fill="#e8f8ff">❄</text>; })}
        <path d={`M 590 ${1020 - 60 * tongue} C 640 ${985 - 60 * tongue} 740 ${985 - 60 * tongue} 800 ${1012 - 50 * tongue} L 800 1040 C 740 1055 640 1055 590 1040 Z`} fill="#e46e84" />
        {tongue > 0.3 && <ellipse cx={690} cy={945} rx={150} ry={50} fill="url(#glowO)" opacity={(tongue - 0.3) * 1.3} />}
        {[0, 1, 2].map((i) => <rect key={i} x={800 - i * 4} y={955 + i * 0} width={18} height={26} rx={4} fill="#ffffff" transform={`translate(${-i * 20} 0)`} />)}
        {front > 0.01 && <g transform={`translate(${900 - 80 * ease(front)} 1000)`}><circle r={34} fill="#ffb6d0" stroke="#e07a9c" strokeWidth={4} /><circle cx={-8} cy={-10} r={8} fill="#fff" opacity={0.6} /></g>}
        {/* blood vessels along the roof of the mouth */}
        {ves > 0.01 && [0, 1].map((i) => <path key={i} d={`M 575 ${948 - i * 16} C 640 ${915 - i * 16} 740 ${915 - i * 16} 805 ${940 - i * 16}`} stroke="#d4202a" strokeWidth={vw} fill="none" strokeLinecap="round" opacity={0.9} />)}
        {/* the pain nerve: a signal travels up from the mouth to the forehead */}
        <path d={NERVE} stroke="rgba(255,210,63,0.25)" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={NERVE_B} stroke="rgba(255,210,63,0.25)" strokeWidth={10} fill="none" strokeLinecap="round" />
        {nerve > 0.01 && <><path d={NERVE} stroke="#ffd23f" strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={off} />
          <path d={NERVE_B} stroke="#ffd23f" strokeWidth={10} fill="none" strokeLinecap="round" opacity={nerve} />
          <path d={NERVE} stroke="#fffbe0" strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray="50 850" strokeDashoffset={-((g * 28) % 900)} opacity={nerve} /></>}
        {/* the pain shows up behind the eyes / forehead */}
        {ref > 0.01 && <><circle cx={760} cy={650} r={90} fill="url(#glowR)" opacity={ref} />
          <circle cx={760} cy={650} r={60 + 12 * Math.sin(g * 0.5)} fill="none" stroke="#ff4d4d" strokeWidth={8} opacity={ref} />
          {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3 + g * 0.05; return <line key={i} x1={760 + Math.cos(a) * 80} y1={650 + Math.sin(a) * 80} x2={760 + Math.cos(a) * (110 + 10 * Math.sin(g * 0.6))} y2={650 + Math.sin(a) * (110 + 10 * Math.sin(g * 0.6))} stroke="#ff4d4d" strokeWidth={8} strokeLinecap="round" opacity={ref} />; })}</>}
        {/* labels */}
        <Label x={690} y={935} tx={120} ty={1470} text="ROOF OF MOUTH" on={cold} color="#9fe0ff" />
        <Label x={760} y={925} tx={630} ty={1560} text="BLOOD VESSELS" on={ves} color="#ff5a5a" />
        <Label x={620} y={830} tx={90} ty={420} text="PAIN NERVE" on={nerve} />
        <Label x={460} y={640} tx={90} ty={300} text="BRAIN" on={alarm} color="#ff8aa0" />
        <Label x={790} y={610} tx={990} ty={420} text="FEELS LIKE HERE" on={ref} color="#ff5a5a" align="right" />
        <Label x={850} y={1000} tx={990} ty={1470} text="FRONT ONLY" on={front} color="#ffb6d0" align="right" />
        <Label x={700} y={990} tx={120} ty={1560} text="TONGUE UP" on={tongue} color="#ffaa3c" />
      </g>
      {st.title && <g opacity={intro}><rect x={190} y={1560} width={700} height={90} rx={24} fill="#ffd23f" /><text x={540} y={1620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#111">{st.title}</text></g>}
    </svg>
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#9fb8e0", letterSpacing: 6, opacity: interpolate(f, [0, 10], [0, 1], clamp) }}>INSIDE YOUR HEAD</div>
  </AbsoluteFill>; };
