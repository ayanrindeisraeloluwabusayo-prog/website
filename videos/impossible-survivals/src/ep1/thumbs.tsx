// Four thumbnail options for episode 1, in the episode's own graphic-novel look. Few words, huge, readable at phone size.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FileCard, FILES } from "../w/files";
import { drawPerson, HARRISON } from "../w/gn";
import { JUL } from "./ch4";

import { GOLD, INK, RED, CREAM } from "../w/md";
const A = "Anton, sans-serif";
const Ink: React.FC<{ children: React.ReactNode; size: number; color?: string; stroke?: number; style?: React.CSSProperties }> = ({ children, size, color = CREAM, stroke = 10, style }) =>
  <div style={{ fontFamily: A, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${stroke}px ${INK}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${INK}`, ...style }}>{children}</div>;
const Chip: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 50, top: 46, background: GOLD, border: `7px solid ${INK}`, padding: "6px 22px 10px", fontFamily: A, fontSize: 56, color: INK, boxShadow: `8px 8px 0 ${INK}` }}>{text}</div>;
const Vig = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />;

export const ThumbA: React.FC = () => <AbsoluteFill style={{ background: "#5b7378" }}>
  <Img src={staticFile("thumb/h3.2.jpg")} style={{ position: "absolute", left: 300, top: -140, width: 2100, transform: "rotate(-6deg)" }} /><Vig />
  <div style={{ position: "absolute", left: 60, top: 300 }}><Ink size={250}>SHE FELL</Ink><Ink size={250} color={RED}>10,000 FT</Ink><Ink size={150} color={GOLD}>AND LIVED</Ink></div>
  <Chip text="#4 OF 7" />
</AbsoluteFill>;
export const ThumbB: React.FC = () => <AbsoluteFill style={{ background: "#2c5a8c" }}>
  <Img src={staticFile("thumb/h21.8.jpg")} style={{ position: "absolute", left: -900, top: -380, width: 3400 }} /><Vig />
  <div style={{ position: "absolute", right: 70, top: 120, textAlign: "right" }}><Ink size={300} color={GOLD}>2</Ink><Ink size={170}>ATOMIC BOMBS</Ink><Ink size={170} color={RED}>1 MAN</Ink></div>
  <div style={{ position: "absolute", right: 80, bottom: 70, transform: "rotate(-8deg)", border: `12px solid ${RED}`, background: "rgba(241,234,216,0.9)", padding: "4px 30px", fontFamily: A, fontSize: 110, color: RED }}>SURVIVED</div>
</AbsoluteFill>;
export const ThumbC: React.FC = () => <AbsoluteFill style={{ background: "#2a2016" }}>
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.3) 3px, transparent 4px)", backgroundSize: "26px 26px", background: "#3b2d1f" }} />
  {[3, 5, 6].map((i, k) => <div key={i} style={{ position: "absolute", left: 640 + k * 380, top: 60 + (k % 2) * 50, transform: `rotate(${[-8, 3, 9][k]}deg) scale(0.92)`, transformOrigin: "0 0" }}><FileCard d={FILES[i]} t={9} stampAt={0} /></div>)}
  <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(20,16,12,0.95) 0%, rgba(20,16,12,0.7) 38%, transparent 60%)" }} />
  <div style={{ position: "absolute", left: 60, top: 230 }}><Ink size={200}>THEY</Ink><Ink size={200}>SHOULD</Ink><Ink size={200}>BE <span style={{ color: RED }}>DEAD</span></Ink></div>
  <Chip text="7 TRUE STORIES" />
</AbsoluteFill>;
export const ThumbD: React.FC = () => <AbsoluteFill style={{ background: "#05070c" }}>
  <Img src={staticFile("thumb/h27.5.jpg")} style={{ position: "absolute", left: -260, top: -230, width: 2440, filter: "brightness(1.7) contrast(1.1)" }} />
  <AbsoluteFill style={{ background: "linear-gradient(#05070c 0%, #05070c 22%, transparent 45%)" }} />
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 60% at 50% 55%, ${GOLD}40, transparent 70%)` }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center" }}><Ink size={190}>7 IMPOSSIBLE</Ink><Ink size={190} color={GOLD}>SURVIVALS</Ink></div>
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center" }}><Ink size={120} color={RED}>#1 WILL SHOCK YOU</Ink></div>
</AbsoluteFill>;

/** the owner's pick: option D made deadlier. White and red only, a blood-red sky, the bomb cloud and storm behind the seven */
export const ThumbD2: React.FC = () => <AbsoluteFill style={{ background: "#0a0203", overflow: "hidden" }}>
  <Img src={staticFile("thumb/h21.8.jpg")} style={{ position: "absolute", left: 120, top: -330, width: 1700, filter: "grayscale(1) contrast(1.6) brightness(0.7)", opacity: 0.85 }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(150,10,10,0.75) 0%, rgba(90,0,0,0.6) 40%, rgba(10,0,0,0.95) 78%)", mixBlendMode: "multiply" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 45% 35% at 50% 32%, rgba(255,60,30,0.45), transparent 70%)", mixBlendMode: "screen" }} />
  <Img src={staticFile("thumb/h27.5.jpg")} style={{ position: "absolute", left: -260, top: -150, width: 2440, filter: "brightness(2.3) contrast(1.35) saturate(0.35)", mixBlendMode: "lighten" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 28% at 50% 98%, rgba(200,20,10,0.75), transparent 75%)" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 35%, rgba(0,0,0,0.85) 100%)" }} />
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1.5px)", backgroundSize: "5px 5px", mixBlendMode: "overlay" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center" }}>
    <Ink size={200}>7 IMPOSSIBLE</Ink><Ink size={200} color={RED} style={{ color: "#e0261b" }}>SURVIVORS</Ink></div>
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center" }}><Ink size={120} style={{ color: "#e0261b" }}>#1 WILL SHOCK YOU</Ink></div>
</AbsoluteFill>;

/** the owner's layout: text on the left (white and red), two terrified survivors big on the right, a deadly red sky behind */
const Face: React.FC<{ look: Parameters<typeof drawPerson>[0]; pose: Parameters<typeof drawPerson>[1]; w: number; style: React.CSSProperties }> = ({ look, pose, w, style }) => {
  const src = React.useMemo(() => drawPerson(look, pose, 900, 1000).toDataURL(), [look, pose]);
  return <img src={src} style={{ position: "absolute", width: w, ...style }} />;
};
const EMBERS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % 1000 / 10, y: (i * 613) % 1000 / 10, r: 2 + (i * 7) % 6, o: 0.35 + ((i * 13) % 10) / 16 }));
export const ThumbE: React.FC = () => <AbsoluteFill style={{ background: "#070102", overflow: "hidden" }}>
  <Img src={staticFile("thumb/h21.8.jpg")} style={{ position: "absolute", left: 540, top: -470, width: 2000, filter: "grayscale(1) contrast(1.9) brightness(0.75)" }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #b3140d 0%, #6a0606 38%, #140203 70%)", mixBlendMode: "multiply" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 38% 40% at 72% 30%, rgba(255,90,30,0.55), transparent 70%)", mixBlendMode: "screen" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 70% 105%, rgba(230,40,10,0.7), transparent 70%)" }} />
  {EMBERS.map((e, i) => <div key={i} style={{ position: "absolute", left: `${40 + e.x * 0.6}%`, top: `${e.y}%`, width: e.r, height: e.r, borderRadius: e.r, background: i % 3 ? "#ff6a2a" : "#ffd09a", opacity: e.o, boxShadow: `0 0 ${e.r * 3}px #ff4a1a` }} />)}
  <div style={{ position: "absolute", left: 980, top: 40, width: 760, height: 1100, filter: "drop-shadow(0 0 28px rgba(255,40,20,0.85)) drop-shadow(14px 14px 0 #000)" }}>
    <Face look={JUL} pose={{ expr: "scream", armL: [150, 30], armR: [150, 30], lookY: -0.6, lookX: -0.3, tilt: 6 }} w={980} style={{ left: 300, top: 20, transform: "rotate(6deg)" }} />
  </div>
  <div style={{ position: "absolute", left: 640, top: 160, width: 900, height: 1100, filter: "drop-shadow(0 0 34px rgba(255,40,20,0.9)) drop-shadow(16px 16px 0 #000)" }}>
    <Face look={HARRISON} pose={{ expr: "scream", armL: [140, 40], armR: [130, 45], lookX: 0.5, lookY: -0.2, tilt: -5 }} w={1180} style={{ left: 0, top: 60, transform: "rotate(-4deg)" }} />
  </div>
  <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,0,0,0.96) 0%, rgba(5,0,0,0.85) 34%, rgba(5,0,0,0) 55%)" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 50%, transparent 50%, rgba(0,0,0,0.75) 100%)" }} />
  <div style={{ position: "absolute", left: 60, top: 120 }}>
    <Ink size={330} style={{ color: "#e0261b" }}>7</Ink>
    <Ink size={190}>IMPOSSIBLE</Ink>
    <Ink size={190} style={{ color: "#e0261b" }}>SURVIVORS</Ink>
  </div>
  <div style={{ position: "absolute", left: 66, bottom: 70, background: "#e0261b", border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "4px 26px 10px", fontFamily: A, fontSize: 88, color: CREAM }}>#1 WILL SHOCK YOU</div>
</AbsoluteFill>;

/** ThumbE made scarier: tight head-and-shoulder close-ups (no raised arms), red under-light, the bomb cloud between them */
const Bust: React.FC<{ look: Parameters<typeof drawPerson>[0]; pose: Parameters<typeof drawPerson>[1]; w: number; style: React.CSSProperties }> = ({ look, pose, w, style }) => {
  const src = React.useMemo(() => { const c = drawPerson(look, pose, 900, 1000); const o = document.createElement("canvas"); o.width = 900; o.height = 520;
    o.getContext("2d")!.drawImage(c, 0, -20); return o.toDataURL(); }, [look, pose]);
  return <div style={{ position: "absolute", width: w, height: w * 520 / 900, WebkitMaskImage: "linear-gradient(180deg, #000 62%, transparent 98%)", ...style }}>
    <img src={src} style={{ width: "100%", height: "100%" }} />
    <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%", background: "linear-gradient(0deg, rgba(255,40,10,0.55) 0%, rgba(255,40,10,0.15) 45%, rgba(0,0,0,0.35) 100%)", mixBlendMode: "multiply" }} />
  </div>;
};
export const ThumbF: React.FC = () => <AbsoluteFill style={{ background: "#070102", overflow: "hidden" }}>
  <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, WebkitMaskImage: "linear-gradient(90deg, transparent 38%, #000 62%)" }}><Img src={staticFile("thumb/h21.8.jpg")} style={{ position: "absolute", left: 60, top: -40, width: 2700, filter: "grayscale(1) contrast(1.9) brightness(1.15)" }} /></div>
  <div style={{ position: "absolute", left: 0, top: 0, width: 1340, height: 240, background: "linear-gradient(90deg, #070102 88%, transparent 100%)", WebkitMaskImage: "linear-gradient(180deg, #000 80%, transparent 100%)" }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #c0180f 0%, #7a0707 35%, #1a0203 62%)", mixBlendMode: "multiply" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 22% 30% at 73% 22%, rgba(255,120,40,0.6), transparent 70%)", mixBlendMode: "screen" }} />
  <AbsoluteFill style={{ background: "linear-gradient(0deg, #050000 0%, rgba(5,0,0,0.9) 22%, transparent 50%)" }} />
  {EMBERS.map((e, i) => <div key={i} style={{ position: "absolute", left: `${42 + e.x * 0.58}%`, top: `${e.y}%`, width: e.r, height: e.r, borderRadius: e.r, background: i % 3 ? "#ff6a2a" : "#ffd09a", opacity: e.o, boxShadow: `0 0 ${e.r * 3}px #ff4a1a` }} />)}
  <div style={{ position: "absolute", left: 1180, top: -10, filter: "drop-shadow(0 0 26px rgba(255,30,10,0.8)) drop-shadow(12px 12px 0 #000)", transform: "rotate(9deg)" }}>
    <Bust look={JUL} pose={{ expr: "terror", armL: [8, 6], armR: [8, 6], lookX: -0.6, lookY: -0.3, tilt: 10 }} w={1250} style={{ position: "relative" }} />
  </div>
  <div style={{ position: "absolute", left: 360, top: 200, filter: "drop-shadow(0 0 36px rgba(255,30,10,0.9)) drop-shadow(16px 16px 0 #000)", transform: "rotate(-6deg)" }}>
    <Bust look={HARRISON} pose={{ expr: "terror", armL: [8, 6], armR: [8, 6], lookX: 0.5, lookY: -0.2, tilt: -8 }} w={1750} style={{ position: "relative" }} />
  </div>
  <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,0,0,0.97) 0%, rgba(5,0,0,0.88) 33%, rgba(5,0,0,0) 52%)" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 62% 50%, transparent 48%, rgba(0,0,0,0.8) 100%)" }} />
  <div style={{ position: "absolute", left: 60, top: 110 }}>
    <Ink size={330} style={{ color: "#e0261b" }}>7</Ink>
    <Ink size={190}>IMPOSSIBLE</Ink>
    <Ink size={190} style={{ color: "#e0261b" }}>SURVIVORS</Ink>
  </div>
  <div style={{ position: "absolute", left: 66, bottom: 70, background: "#e0261b", border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "4px 26px 10px", fontFamily: A, fontSize: 88, color: CREAM }}>#1 WILL SHOCK YOU</div>
</AbsoluteFill>;

/* ===== "Three of seven" thumbnails: a peek at three survivals (the fall, the sunken tug, the bomb), each with a terrified close-up.
   Text in white and red, with icy cyan as the third colour (red's opposite: sea, sky, cold). ===== */
import { TOM } from "./ch1";
const CYAN = "#3fe0f0";
type Kind = "fall" | "sea" | "bomb";
const Scene: React.FC<{ kind: Kind; w: number; h: number; style?: React.CSSProperties; tag?: boolean }> = ({ kind, w, h, style, tag = true }) => {
  const bw = Math.min(w * 1.25, h * 1.15);
  const bust = (look: typeof JUL, lookX: number, tilt: number, glow: string) =>
    <div style={{ position: "absolute", left: w / 2 - bw / 2, top: h - bw * 0.56, filter: `drop-shadow(0 0 30px ${glow}) drop-shadow(10px 10px 0 #000)`, transform: `rotate(${tilt}deg)` }}>
      <Bust look={look} pose={{ expr: "terror", armL: [8, 6], armR: [8, 6], lookX, lookY: -0.35, tilt: tilt * 0.8 }} w={bw} style={{ position: "relative" }} /></div>;
  const label = { fall: "10,000 FT FALL", sea: "TRAPPED UNDER THE SEA", bomb: "2 ATOMIC BOMBS" }[kind];
  return <div style={{ position: "absolute", width: w, height: h, overflow: "hidden", ...style }}>
    {kind === "fall" && <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0d1626 0%, #2c4562 50%, #0a101c 100%)" }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <polyline points={`${w * 0.78},0 ${w * 0.66},${h * 0.16} ${w * 0.75},${h * 0.18} ${w * 0.6},${h * 0.38}`} fill="none" stroke="#eaf6ff" strokeWidth={9} style={{ filter: "drop-shadow(0 0 18px #9fdcff)" }} />
        {[[0.1, 0.12, 0.42], [0.95, 0.42, 0.36], [0.0, 0.62, 0.3], [0.62, 0.05, 0.3], [1.0, 0.85, 0.4]].map(([x, y, r], i) =>
          <ellipse key={i} cx={x * w} cy={y * h} rx={r * w} ry={r * w * 0.62} fill="#1b2a40" stroke="#0a0d0d" strokeWidth={7} />)}
      </svg>
      {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: ((i * 137) % 100) / 100 * w, top: ((i * 71) % 100) / 100 * h - 200, width: 3 + (i % 3) * 2, height: 160 + (i % 5) * 70, background: "linear-gradient(180deg, transparent, rgba(220,240,255,0.55), transparent)" }} />)}
      <div style={{ position: "absolute", inset: 0, transform: "rotate(-10deg)", transformOrigin: "50% 80%" }}>
        {[-1, 1].map(sd => <div key={sd} style={{ position: "absolute", left: w / 2 - bw * 0.2 + sd * bw * 0.44, top: h - bw * 0.6, width: bw * 0.4, height: bw * 0.7, background: "#1d3e9a", border: "8px solid #0a0d0d", borderRadius: "34px 34px 10px 10px", boxShadow: "inset -24px 0 0 rgba(0,0,0,0.3)" }} />)}
        <div style={{ position: "absolute", left: w / 2 - bw * 0.25, top: h - bw * 0.66, width: bw * 0.5, height: bw * 0.8, background: "#2450b8", border: "8px solid #0a0d0d", borderRadius: "40px 40px 10px 10px", boxShadow: "inset -26px 0 0 rgba(0,0,0,0.3)" }} />
        {bust(JUL, -0.4, 0, "rgba(120,200,255,0.7)")}
      </div>
    </>}
    {kind === "sea" && <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #02080c 0%, #06222a 45%, #0b3d44 100%)" }} />
      <div style={{ position: "absolute", left: w * 0.62, top: h * 0.12, width: w * 0.3, height: h * 0.55, background: "#0e4a50", border: "7px solid #0a0d0d", boxShadow: "inset 0 0 0 18px #0a2e33" }} />
      <div style={{ position: "absolute", left: -20, right: -20, top: h * 0.1, height: 38, background: "#2a3a3c", border: "7px solid #0a0d0d", transform: "rotate(-3deg)" }} />
      <div style={{ position: "absolute", left: w * 0.2, top: h * 0.1 + 24, width: 70, height: 26, borderRadius: 8, background: "#ffb35c", boxShadow: "0 0 60px 30px rgba(255,170,80,0.45)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 40% at 30% 20%, rgba(120,255,240,0.22), transparent 70%)" }} />
      {bust(HARRISON, 0.5, -5, "rgba(60,230,230,0.75)")}
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.8, bottom: 0, background: "linear-gradient(180deg, rgba(40,190,200,0.55), rgba(4,30,40,0.95))", borderTop: "6px solid rgba(190,255,250,0.8)" }} />
      {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: ((i * 53) % 100) / 100 * w, top: h * 0.2 + ((i * 37) % 60) / 100 * h, width: 10 + (i % 4) * 8, height: 10 + (i % 4) * 8, borderRadius: 99, border: "3px solid rgba(200,255,255,0.7)" }} />)}
    </>}
    {kind === "bomb" && <>
      <Img src={staticFile("thumb/Ch1_575.png")} style={{ position: "absolute", width: h * 2.9, left: w / 2 - h * 1.58, top: -h * 0.18, filter: "grayscale(1) contrast(1.6) brightness(1.1)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #ff5a1a 0%, #c0180f 45%, #2a0405 100%)", mixBlendMode: "multiply" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 40% 30% at 50% 22%, rgba(255,190,90,0.7), transparent 70%)", mixBlendMode: "screen" }} />
      {EMBERS.slice(0, 40).map((e, i) => <div key={i} style={{ position: "absolute", left: `${e.x}%`, top: `${e.y}%`, width: e.r, height: e.r, borderRadius: e.r, background: i % 3 ? "#ff7a2a" : "#ffe0a0", opacity: e.o, boxShadow: `0 0 ${e.r * 3}px #ff4a1a` }} />)}
      {bust(TOM, 0.3, -4, "rgba(255,90,20,0.85)")}
    </>}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
    {tag && <div style={{ position: "absolute", left: "50%", top: 26, transform: "translateX(-50%) rotate(-2deg)", whiteSpace: "nowrap", background: kind === "bomb" ? CREAM : CYAN, border: `6px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, padding: "2px 16px 6px", fontFamily: A, fontSize: Math.max(40, Math.min(58, w / 11)), color: kind === "bomb" ? "#c0180f" : INK }}>{label}</div>}
  </div>;
};
const Title: React.FC<{ size: number; style?: React.CSSProperties; oneLine?: boolean }> = ({ size, style, oneLine }) =>
  <div style={{ position: "absolute", ...style }}>
    {oneLine ? <Ink size={size}><span style={{ color: "#e0261b" }}>7</span> IMPOSSIBLE <span style={{ color: "#e0261b" }}>SURVIVORS</span></Ink>
      : <><Ink size={size * 1.6} color="#e0261b">7</Ink><Ink size={size}>IMPOSSIBLE</Ink><Ink size={size} color="#e0261b">SURVIVORS</Ink></>}
  </div>;

/** G: three slanted columns, title across the bottom */
export const ThumbG: React.FC = () => <AbsoluteFill style={{ background: INK }}>
  {(["fall", "sea", "bomb"] as Kind[]).map((k, i) => <Scene key={k} kind={k} w={760} h={1080} style={{ left: -60 + i * 640, clipPath: "polygon(90px 0, 100% 0, 670px 100%, 0 100%)" }} />)}
  {[1, 2].map(i => <div key={i} style={{ position: "absolute", left: -60 + i * 640 - 6, top: 0, width: 12, height: 1080, background: "#e0261b", transform: "skewX(-4.75deg)", transformOrigin: "0 0", marginLeft: 90 }} />)}
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "linear-gradient(180deg, transparent, rgba(5,0,0,0.92) 45%)" }} />
  <Title size={168} oneLine style={{ left: 0, right: 0, bottom: 40, textAlign: "center" }} />
</AbsoluteFill>;

/** H: title on the left, three tilted photo cards on the right */
export const ThumbH: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 50%, #3a0608, #070102 70%)" }}>
  {(["fall", "sea", "bomb"] as Kind[]).map((k, i) => <div key={k} style={{ position: "absolute", left: 760 + i * 370, top: [150, 90, 170][i], transform: `rotate(${[-6, 2, 7][i]}deg)`, border: `12px solid ${CREAM}`, outline: `6px solid ${INK}`, boxShadow: "18px 18px 0 rgba(0,0,0,0.8)" }}>
    <Scene kind={k} w={420} h={760} style={{ position: "relative" }} /></div>)}
  <Title size={176} style={{ left: 60, top: 120 }} />
  <div style={{ position: "absolute", left: 64, bottom: 70, background: CYAN, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "4px 24px 10px", fontFamily: A, fontSize: 74, color: INK }}>#1 WILL SHOCK YOU</div>
</AbsoluteFill>;

/** I: the bomb huge on the right (#1), the fall and the sea as two cards on the left */
export const ThumbI: React.FC = () => <AbsoluteFill style={{ background: INK }}>
  <Scene kind="bomb" w={1240} h={1080} style={{ left: 680 }} tag={false} />
  <AbsoluteFill style={{ background: "linear-gradient(90deg, #070102 0%, #070102 38%, transparent 56%)" }} />
  <div style={{ position: "absolute", right: 50, bottom: 60, transform: "rotate(-4deg)", background: CREAM, border: `8px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "0 26px 8px", fontFamily: A, fontSize: 96, color: "#c0180f" }}>2 ATOMIC BOMBS</div>
  {(["fall", "sea"] as Kind[]).map((k, i) => <div key={k} style={{ position: "absolute", left: 40 + i * 330, top: 560 + i * 20, transform: `rotate(${[-7, 5][i]}deg)`, border: `10px solid ${CREAM}`, outline: `6px solid ${INK}`, boxShadow: "16px 16px 0 rgba(0,0,0,0.85)" }}>
    <Scene kind={k} w={360} h={470} style={{ position: "relative" }} tag={false} /></div>)}
  <Title size={128} style={{ left: 56, top: 30 }} />
</AbsoluteFill>;

/** J: three shards split by red cracks, title over a black band through the middle */
export const ThumbJ: React.FC = () => <AbsoluteFill style={{ background: "#e0261b" }}>
  <Scene kind="fall" w={760} h={1080} style={{ left: 0, clipPath: "polygon(0 0, 100% 0, 88% 22%, 96% 46%, 82% 70%, 92% 100%, 0 100%)" }} />
  <Scene kind="sea" w={760} h={1080} style={{ left: 600, clipPath: "polygon(10% 0, 92% 0, 80% 26%, 90% 50%, 78% 76%, 86% 100%, 4% 100%, 14% 70%, 0 46%, 8% 22%)" }} />
  <Scene kind="bomb" w={760} h={1080} style={{ left: 1200, clipPath: "polygon(12% 0, 100% 0, 100% 100%, 8% 100%, 18% 76%, 6% 50%, 16% 26%)" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, height: 250, background: "rgba(5,0,0,0.9)", transform: "rotate(-3deg)", borderTop: `8px solid ${CYAN}`, borderBottom: `8px solid ${CYAN}` }} />
  <Title size={190} oneLine style={{ left: 0, right: 0, top: 270, textAlign: "center", transform: "rotate(-3deg)" }} />
</AbsoluteFill>;

/* ===== Channel brand: 3 profile picture options (800x800, read as a small circle) and the banner (2560x1440) ===== */
/** P1: the #1 story's terrified face in front of the red bomb cloud */
export const Pfp1: React.FC = () => <AbsoluteFill style={{ background: INK }}><Scene kind="bomb" w={800} h={800} tag={false} /></AbsoluteFill>;
/** P2: IS monogram, white I and red S, a cyan heartbeat running through */
export const Pfp2: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3a0608, #070102 70%)", alignItems: "center", justifyContent: "center" }}>
  <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 999, border: "22px solid #e0261b", boxShadow: "0 0 40px rgba(224,38,27,0.6), inset 0 0 40px rgba(224,38,27,0.5)" }} />
  <div style={{ display: "flex", gap: 6, marginTop: -20 }}><Ink size={430} stroke={14}>I</Ink><Ink size={430} stroke={14} color="#e0261b">S</Ink></div>
  <svg width={800} height={800} style={{ position: "absolute", inset: 0 }}><polyline points="60,560 300,560 340,500 380,640 430,420 470,600 500,560 740,560" fill="none" stroke={CYAN} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${CYAN})` }} /></svg>
</AbsoluteFill>;
/** P3: a flatline that comes back to life, white on red */
export const Pfp3: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #ff3a28, #b01008 75%)" }}>
  <svg width={800} height={800} style={{ position: "absolute", inset: 0 }}>
    <polyline points="40,430 330,430 380,340 440,560 510,200 570,520 610,430 760,430" fill="none" stroke="#0a0d0d" strokeWidth={56} strokeLinejoin="round" strokeLinecap="round" transform="translate(12,12)" />
    <polyline points="40,430 330,430 380,340 440,560 510,200 570,520 610,430 760,430" fill="none" stroke="#f1ead8" strokeWidth={40} strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={510} cy={200} r={30} fill={CYAN} stroke="#0a0d0d" strokeWidth={8} />
  </svg>
</AbsoluteFill>;
/** banner: text inside the 1546x423 safe area (x 507-2053, y 508-931); the fall and the bomb as panels at the sides */
export const Banner: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 40% at 50% 50%, #4a0709, #070102 80%)" }}>
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 3px)", backgroundSize: "34px 34px" }} />
  <Scene kind="fall" w={560} h={760} tag={false} style={{ left: -20, top: 360, clipPath: "polygon(0 0, 100% 0, 86% 100%, 0 100%)" }} />
  <Scene kind="sea" w={480} h={760} tag={false} style={{ left: 2150, top: 360, clipPath: "polygon(14% 0, 100% 0, 100% 100%, 0 100%)", display: "none" }} />
  <Scene kind="bomb" w={560} h={760} tag={false} style={{ left: 2020, top: 360, clipPath: "polygon(14% 0, 100% 0, 100% 100%, 0 100%)" }} />
  <div style={{ position: "absolute", left: 507, width: 1546, top: 540, textAlign: "center" }}>
    <Ink size={210} stroke={12}>IMPOSSIBLE <span style={{ color: "#e0261b" }}>SURVIVALS</span></Ink>
    <div style={{ marginTop: 22, fontFamily: A, fontSize: 58, color: CYAN, letterSpacing: 2, textShadow: `5px 5px 0 ${INK}` }}>TRUE STORIES OF PEOPLE WHO SHOULD NOT HAVE SURVIVED</div>
    <div style={{ display: "inline-block", marginTop: 22, background: "#e0261b", border: `7px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: "0 26px 6px", fontFamily: A, fontSize: 50, color: CREAM }}>NEW EPISODES EVERY WEEK</div>
  </div>
</AbsoluteFill>;
