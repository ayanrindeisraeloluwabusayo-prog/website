// Four thumbnail options for episode 1, in the episode's own graphic-novel look. Few words, huge, readable at phone size.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FileCard, FILES } from "../w/files";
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
