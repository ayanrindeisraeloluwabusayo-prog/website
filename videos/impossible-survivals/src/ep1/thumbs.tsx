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
