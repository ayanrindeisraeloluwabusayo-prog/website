// Four thumbnail options for the full Alcala video, in the video's own look (torn paper, red stamps, gold tape, the real
// 1978 portrait on an old TV). No victim photos on the thumbnail. Render with: npx remotion still <bundle> Thumb<A-D> out.png
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CREAM, GOLD, INK, NARROW, RED, SANS, TYPE } from "./Mix";
import { Paper, Photo, Tape, TV, torn } from "./V8";

const PORTRAIT = "photos/oxygen_rodney-alcala.jpg", POSTER = "photos/Alcala-FBI-Wanted1971.png";
const T = 10; // every piece fully landed
const OnTV: React.FC<{ w: number; bw?: boolean }> = ({ w, bw }) => (
  <TV w={w}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #F3B44A, #B4421E 60%, #3A0E10)" }} />
    <Img src={staticFile(PORTRAIT)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", filter: bw ? "grayscale(1) contrast(1.3)" : "sepia(0.25) contrast(1.15) saturate(1.1)" }} />
  </TV>
);
const Glow: React.FC<{ x: number; y: number; c?: string; r?: number }> = ({ x, y, c = "rgba(243,194,29,0.35)", r = 700 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle ${r}px at ${x}px ${y}px, ${c}, rgba(0,0,0,0) 70%)` }} />
);

// A: the turn of the story
export const ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: "#0E0C10" }}>
    <Glow x={520} y={560} />
    <div style={{ position: "absolute", left: 90, top: 170, transform: "rotate(-3deg)" }}><OnTV w={860} /></div>
    <div style={{ position: "absolute", left: 1010, top: 150, width: 840, height: 760, background: "#EDE5D3", clipPath: torn(840, 760, 7, 14, 30), transform: "rotate(2deg)" }} />
    <div style={{ position: "absolute", left: 1060, top: 250, width: 760, fontFamily: SANS, fontWeight: 900, fontSize: 210, lineHeight: 0.9, color: RED, transform: "rotate(2deg)" }}>SHE<br />SAID<br />NO.</div>
    <Tape t={T} a={0} text="THE DATING GAME · 1978" x={1080} y={110} size={48} bg={INK} fg={CREAM} rot={-2} />
  </AbsoluteFill>
);
// B: the bachelor
export const ThumbB: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A090C" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 520px 900px at 960px -60px, rgba(255,236,190,0.55), rgba(0,0,0,0) 75%)" }} />
    <div style={{ position: "absolute", left: 560, top: 120 }}><OnTV w={800} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: CREAM, lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,0.8)" }}>Bachelor No. 1</div>
    <div style={{ position: "absolute", left: 1150, top: 560, transform: "rotate(-10deg)", border: `10px solid ${RED}`, color: RED, background: "rgba(14,12,16,0.85)", fontFamily: SANS, fontWeight: 900, fontSize: 92, padding: "0 24px", letterSpacing: "0.04em" }}>SERIAL KILLER</div>
  </AbsoluteFill>
);
// C: the same man, two places
export const ThumbC: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <div style={{ position: "absolute", left: 70, top: 230, transform: "rotate(-3deg)" }}><OnTV w={780} /></div>
    <Photo t={T} a={0} src={POSTER} x={1000} y={250} w={860} h={666} rot={3} seed={9} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: INK, lineHeight: 1 }}>SAME <span style={{ color: RED }}>MAN</span></div>
    <Tape t={T} a={0} text="ON TV · 1978" x={170} y={880} size={52} bg={GOLD} fg={INK} />
    <Tape t={T} a={0} text="FBI MOST WANTED · 1971" x={1100} y={930} size={52} bg={RED} fg={CREAM} />
  </AbsoluteFill>
);
// D: the close-up
export const ThumbD: React.FC = () => (
  <AbsoluteFill style={{ background: "#0E0C10" }}>
    <div style={{ position: "absolute", right: 0, top: 0, width: 1060, height: 1080, overflow: "hidden" }}>
      <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "grayscale(1) contrast(1.35) brightness(0.95)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, #0E0C10 0%, rgba(14,12,16,0.6) 25%, rgba(14,12,16,0) 60%)" }} />
      <AbsoluteFill style={{ background: RED, mixBlendMode: "multiply", opacity: 0.25 }} />
    </div>
    <div style={{ position: "absolute", left: 100, top: 200, width: 1000, fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: CREAM, lineHeight: 1 }}>He won the<br />dating show.</div>
    <div style={{ position: "absolute", left: 100, top: 560, display: "inline-block", background: GOLD, padding: "8px 26px", fontFamily: SANS, fontWeight: 900, fontSize: 84, color: INK, transform: "rotate(-1.5deg)" }}>ALREADY A KILLER</div>
    <div style={{ position: "absolute", left: 100, top: 700, fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: "#B9B0A2", letterSpacing: "0.1em" }}>THE ALCALA STORY</div>
  </AbsoluteFill>
);
