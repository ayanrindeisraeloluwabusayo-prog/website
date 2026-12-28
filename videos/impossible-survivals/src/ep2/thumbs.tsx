// Four thumbnail options for episode 2, in the same "three peeks" family as episode 1's chosen thumbnail:
// three terrified survivors, each in a panel that shows what happened to them, a short label on each, white and red text, icy cyan.
// Peeks (from the script): 33,000 FT (Vesna in the falling tail) / STRUCK 7 TIMES (Roy, hat smoking) / SUCKED INTO A STORM (Ewa, iced).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Look } from "../w/gn";
import { A, Ink, Bust, CYAN, EMBERS } from "../ep1/thumbs";
import { INK, CREAM } from "../w/md";
const RED = "#e0261b";
const VESNA: Look = { skin: "#f2d4ba", hair: "#3a2416", shirt: "#26345a", shorts: "#1e2a4a", rim: "#ffc08a", light: 1, hairStyle: "long", dress: true };
const ROY: Look = { skin: "#e4bb94", hair: "#2a1e14", shirt: "#6a7046", shorts: "#4a4a30", rim: "#d8f0ff", light: -1, hairStyle: "short" };
const EWA: Look = { skin: "#f0d0b4", hair: "#d8b070", shirt: "#2a5ab0", shorts: "#1a2a4a", rim: "#bfe6ff", light: 1, hairStyle: "long", dress: true };
export type Kind = "tail" | "struck" | "storm";
const LABEL: Record<Kind, string> = { tail: "33,000 FT FALL", struck: "STRUCK 7 TIMES", storm: "SUCKED INTO A STORM" };
const bolt = (x: number, y: number, s: number, flip = 1) => `${x},${y} ${x - 40 * s * flip},${y + 120 * s} ${x + 10 * s * flip},${y + 130 * s} ${x - 50 * s * flip},${y + 270 * s} ${x + 5 * s * flip},${y + 280 * s} ${x - 30 * s * flip},${y + 400 * s}`;

export const Scene: React.FC<{ kind: Kind; w: number; h: number; style?: React.CSSProperties; tag?: boolean; face?: number }> = ({ kind, w, h, style, tag = true, face = 1 }) => {
  const bw = Math.min(w * 1.25, h * 1.15) * face;
  const bust = (look: Look, lookX: number, tilt: number, glow: string, lookY = -0.35) =>
    <div style={{ position: "absolute", left: w / 2 - bw / 2, top: h - bw * 0.56, filter: `drop-shadow(0 0 30px ${glow}) drop-shadow(10px 10px 0 #000)`, transform: `rotate(${tilt}deg)` }}>
      <Bust look={look} pose={{ expr: "terror", armL: [8, 6], armR: [8, 6], lookX, lookY, tilt: tilt * 0.8 }} w={bw} style={{ position: "relative" }} /></div>;
  return <div style={{ position: "absolute", width: w, height: h, overflow: "hidden", ...style }}>
    {kind === "tail" && <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2a1838 0%, #8a3a4a 38%, #f08a4a 62%, #3a2030 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 22% at 50% 60%, rgba(255,200,120,0.75), transparent 70%)" }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {[[0.05, 0.72, 0.3], [0.4, 0.8, 0.36], [0.85, 0.74, 0.34], [0.2, 0.9, 0.4], [0.75, 0.95, 0.42]].map(([x, y, r], i) =>
          <ellipse key={i} cx={x * w} cy={y * h} rx={r * w} ry={r * w * 0.42} fill="#5a3050" stroke="#0a0d0d" strokeWidth={6} />)}
        <g transform={`translate(${w * 0.46} ${h * 0.34}) rotate(-30) scale(${w / 1000})`}>
          {[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={-240 - i * 22} cy={-20 - i * 80} r={38 + i * 14} fill="#2a2228" opacity={0.85 - i * 0.12} stroke="#0a0d0d" strokeWidth={5} />)}
          <path d="M-210 -40 L150 -30 Q240 -20 255 10 L150 42 L-210 50 Z" fill="#e9e6de" stroke="#0a0d0d" strokeWidth={10} />
          <path d="M-206 18 L190 22 L180 32 L-206 32 Z" fill="#2a4aa0" />
          {[-170, -130, -90, -50, -10, 30, 70].map(x => <circle key={x} cx={x} cy={-8} r={8} fill="#3a4a62" stroke="#0a0d0d" strokeWidth={3} />)}
          <path d="M70 -32 L170 -240 L240 -240 L215 -24 Z" fill="#e9e6de" stroke="#0a0d0d" strokeWidth={10} />
          <path d="M160 -220 L238 -220 L236 -200 L150 -200 Z" fill="#2a4aa0" />
          <path d="M110 -252 L300 -252 L312 -236 L100 -236 Z" fill="#dcd8ce" stroke="#0a0d0d" strokeWidth={8} />
          <path d="M-210 -40 L-192 -22 L-216 -4 L-194 14 L-214 30 L-200 50" fill="none" stroke="#0a0d0d" strokeWidth={12} />
          <path d="M-206 -36 L-192 -22 L-212 -4 L-194 14 L-210 30 L-204 46 L-216 46 L-216 -36 Z" fill="#3a2a22" />
          {[[-270, 60], [-300, 120], [-250, 150], [-330, 70]].map(([x, y], i) => <rect key={i} x={x} y={y} width={22 - i * 3} height={14} fill="#cfcac0" stroke="#0a0d0d" strokeWidth={4} transform={`rotate(${i * 37} ${x} ${y})`} />)}
        </g>
        {Array.from({ length: 18 }, (_, i) => <line key={i} x1={((i * 151) % 100) / 100 * w} y1={((i * 67) % 100) / 100 * h * 0.6} x2={((i * 151) % 100) / 100 * w + 60} y2={((i * 67) % 100) / 100 * h * 0.6 - 140} stroke="rgba(255,240,230,0.35)" strokeWidth={3} />)}
      </svg>
      {bust(VESNA, -0.4, 4, "rgba(255,150,90,0.75)")}
    </>}
    {kind === "struck" && <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0c1222 0%, #1c2a48 55%, #0a0f18 100%)" }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {[[0.08, 0.62], [0.24, 0.55], [0.78, 0.58], [0.93, 0.5], [0.62, 0.66]].map(([x, y], i) =>
          <polygon key={i} points={`${x * w},${y * h - 220} ${x * w - 90},${y * h + 200} ${x * w + 90},${y * h + 200}`} fill="#0f2a22" stroke="#05080a" strokeWidth={6} />)}
        <polyline points={bolt(w * 0.56, -20, h / 1080 * 1.05)} fill="none" stroke="#eaf6ff" strokeWidth={16} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 26px #9fdcff) drop-shadow(0 0 60px #6ac8ff)" }} />
        <polyline points={bolt(w * 0.25, -10, h / 1080 * 0.55, -1)} fill="none" stroke="#dff2ff" strokeWidth={7} opacity={0.75} style={{ filter: "drop-shadow(0 0 16px #9fdcff)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 45% 35% at 52% 52%, rgba(160,220,255,0.45), transparent 70%)", mixBlendMode: "screen" }} />
      {bust(ROY, 0.35, -5, "rgba(140,210,255,0.85)", -0.5)}
      {[0, 1, 2, 3, 4, 5].map(i => { const r = 36 + i * 14; return <div key={i} style={{ position: "absolute", left: w / 2 - r + Math.sin(i * 1.7) * 40 + i * 6, top: h - bw * 0.5 - 60 - i * 62, width: r * 2, height: r * 2, borderRadius: "50%", background: "rgba(150,150,158,0.5)", filter: "blur(6px)" }} />; })}
      {EMBERS.slice(0, 18).map((e, i) => <div key={i} style={{ position: "absolute", left: w / 2 + (e.x - 50) * bw / 160, top: h - bw * 0.5 + (e.y - 50) * 3, width: e.r, height: e.r, borderRadius: e.r, background: "#e8f6ff", opacity: e.o, boxShadow: `0 0 ${e.r * 3}px #9fdcff` }} />)}
    </>}
    {kind === "storm" && <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #05070c 0%, #121a2a 55%, #0a0f18 100%)" }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${w * 0.5} ${h * 0.21}) scale(${w / 820})`}>
          <path d="M-330 60 Q0 -120 330 60 L300 95 Q0 -70 -300 95 Z" fill="#d83a22" stroke="#0a0d0d" strokeWidth={9} />
          {[-240, -120, 0, 120, 240].map(x => <path key={x} d={`M${x - 30} ${x * x / 900 - 50} L${x + 30} ${x * x / 900 - 50} L${x + 28} ${x * x / 900 - 15} L${x - 28} ${x * x / 900 - 15} Z`} fill="#f2c22a" opacity={0.9} />)}
          {[-260, -130, 0, 130, 260].map(x => <line key={x} x1={x} y1={70 + x * x / 4000} x2={0} y2={560} stroke="#cfd6e0" strokeWidth={2.5} opacity={0.6} />)}
        </g>
        {[[0.0, 0.3, 0.42], [1.0, 0.35, 0.45], [0.15, 0.6, 0.35], [0.88, 0.68, 0.38], [0.5, 0.05, 0.3]].map(([x, y, r], i) =>
          <ellipse key={i} cx={x * w} cy={y * h} rx={r * w} ry={r * w * 0.6} fill="#1a2232" stroke="#05070a" strokeWidth={7} />)}
        <polyline points={bolt(w * 0.86, h * 0.2, h / 1080 * 0.7)} fill="none" stroke="#eaf6ff" strokeWidth={9} style={{ filter: "drop-shadow(0 0 20px #9fdcff)" }} />
      </svg>
      {bust(EWA, -0.3, 3, "rgba(150,230,255,0.8)", -0.6)}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(190,235,255,0.35), transparent 40%)", mixBlendMode: "screen" }} />
      {Array.from({ length: 34 }, (_, i) => { const s = 6 + (i % 5) * 5; return <div key={i} style={{ position: "absolute", left: ((i * 83) % 100) / 100 * w, top: ((i * 47) % 100) / 100 * h, width: s, height: s, borderRadius: 3, transform: "rotate(45deg)", background: "rgba(235,250,255,0.9)", border: "2px solid #0a0d0d" }} />; })}
    </>}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
    {tag && <div style={{ position: "absolute", left: "50%", top: 26, transform: "translateX(-50%) rotate(-2deg)", whiteSpace: "nowrap", background: kind === "tail" ? CREAM : CYAN, border: `6px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, padding: "2px 16px 6px", fontFamily: A, fontSize: Math.max(40, Math.min(58, w / 11)), color: kind === "tail" ? "#c0180f" : INK }}>{LABEL[kind]}</div>}
  </div>;
};
const Title: React.FC<{ size: number; style?: React.CSSProperties; line?: boolean; series?: boolean }> = ({ size, style, line, series }) =>
  <div style={{ position: "absolute", ...style }}>
    {series ? (line ? <Ink size={size}><span style={{ color: RED }}>7</span> IMPOSSIBLE <span style={{ color: RED }}>SURVIVORS</span></Ink>
      : <><Ink size={size * 1.6} color={RED}>7</Ink><Ink size={size}>IMPOSSIBLE</Ink><Ink size={size} color={RED}>SURVIVORS</Ink></>)
      : (line ? <Ink size={size}>THE SKY <span style={{ color: RED }}>COULDN'T</span> KILL THEM</Ink>
        : <><Ink size={size}>THE SKY</Ink><Ink size={size} color={RED}>COULDN'T</Ink><Ink size={size}>KILL THEM</Ink></>)}
  </div>;
const ORDER: Kind[] = ["tail", "struck", "storm"];

/** 1: episode 1's layout, three slanted panels, the series title across the bottom */
export const T2a: React.FC = () => <AbsoluteFill style={{ background: INK }}>
  {ORDER.map((k, i) => <Scene key={k} kind={k} w={760} h={1080} style={{ left: -60 + i * 640, clipPath: "polygon(90px 0, 100% 0, 670px 100%, 0 100%)" }} />)}
  {[1, 2].map(i => <div key={i} style={{ position: "absolute", left: -60 + i * 640 - 6, top: 0, width: 12, height: 1080, background: RED, transform: "skewX(-4.75deg)", transformOrigin: "0 0", marginLeft: 90 }} />)}
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "linear-gradient(180deg, transparent, rgba(5,0,0,0.92) 45%)" }} />
  <Title size={168} line series style={{ left: 0, right: 0, bottom: 40, textAlign: "center" }} />
</AbsoluteFill>;
/** 2: the same three panels with the episode's own line across the bottom */
export const T2b: React.FC = () => <AbsoluteFill style={{ background: INK }}>
  {ORDER.map((k, i) => <Scene key={k} kind={k} w={760} h={1080} style={{ left: -60 + i * 640, clipPath: "polygon(90px 0, 100% 0, 670px 100%, 0 100%)" }} />)}
  {[1, 2].map(i => <div key={i} style={{ position: "absolute", left: -60 + i * 640 - 6, top: 0, width: 12, height: 1080, background: RED, transform: "skewX(-4.75deg)", transformOrigin: "0 0", marginLeft: 90 }} />)}
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "linear-gradient(180deg, transparent, rgba(5,0,0,0.92) 45%)" }} />
  <Title size={150} line style={{ left: 0, right: 0, bottom: 46, textAlign: "center" }} />
</AbsoluteFill>;
/** 3: #1 huge on the right (the falling tail), the other two as cards on the left */
export const T2c: React.FC = () => <AbsoluteFill style={{ background: INK }}>
  <Scene kind="tail" w={1240} h={1080} style={{ left: 680 }} tag={false} />
  <AbsoluteFill style={{ background: "linear-gradient(90deg, #070102 0%, #070102 38%, transparent 56%)" }} />
  <div style={{ position: "absolute", right: 50, bottom: 60, transform: "rotate(-4deg)", background: CREAM, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "0 26px 8px", fontFamily: A, fontSize: 96, color: "#c0180f" }}>33,000 FT FALL</div>
  {(["struck", "storm"] as Kind[]).map((k, i) => <div key={k} style={{ position: "absolute", left: 40 + i * 330, top: 560 + i * 20, transform: `rotate(${[-7, 5][i]}deg)`, border: `10px solid ${CREAM}`, outline: `6px solid ${INK}`, boxShadow: "16px 16px 0 rgba(0,0,0,0.85)" }}>
    <Scene kind={k} w={360} h={470} style={{ position: "relative" }} tag={false} /></div>)}
  <Title size={128} series style={{ left: 56, top: 30 }} />
</AbsoluteFill>;
/** 4: three shards split by red cracks, the episode's line over a black band */
export const T2d: React.FC = () => <AbsoluteFill style={{ background: RED }}>
  <Scene kind="tail" w={760} h={1080} style={{ left: 0, clipPath: "polygon(0 0, 100% 0, 88% 22%, 96% 46%, 82% 70%, 92% 100%, 0 100%)" }} />
  <Scene kind="struck" w={760} h={1080} style={{ left: 600, clipPath: "polygon(10% 0, 92% 0, 80% 26%, 90% 50%, 78% 76%, 86% 100%, 4% 100%, 14% 70%, 0 46%, 8% 22%)" }} />
  <Scene kind="storm" w={760} h={1080} style={{ left: 1200, clipPath: "polygon(12% 0, 100% 0, 100% 100%, 8% 100%, 18% 76%, 6% 50%, 16% 26%)" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, height: 240, background: "rgba(5,0,0,0.9)", transform: "rotate(-3deg)", borderTop: `8px solid ${CYAN}`, borderBottom: `8px solid ${CYAN}` }} />
  <Title size={160} line style={{ left: 0, right: 0, top: 272, textAlign: "center", transform: "rotate(-3deg)" }} />
</AbsoluteFill>;
