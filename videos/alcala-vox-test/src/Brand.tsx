// Channel branding for "True Crime. Real AJ." (the owner's YouTube channel, @Real_AJYT), in the same look as the
// Alcala video: torn paper, red stamps, typed labels, gold tape. Logo1-4 are 800x800 profile pictures (shown in a
// circle by YouTube); Banner is 2560x1440 with everything important inside the 1546x423 centre that every screen shows.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CREAM, GOLD, INK, NARROW, RED, SANS, TYPE } from "./Mix";
import { torn } from "./V8";

const PAPER = "#EDE5D3", DARK = "#0E0C10";
const grain = "repeating-radial-gradient(circle at 30% 40%, rgba(0,0,0,0.03) 0 1px, rgba(0,0,0,0) 1px 3px)";

// 1: rubber stamp
export const Logo1: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, backgroundImage: grain }}>
    <svg viewBox="0 0 800 800" style={{ position: "absolute", inset: 0, transform: "rotate(-8deg)" }}>
      <defs><path id="ring" d="M400,400 m-268,0 a268,268 0 1,1 536,0 a268,268 0 1,1 -536,0" /></defs>
      <circle cx="400" cy="400" r="330" fill="none" stroke={RED} strokeWidth="18" />
      <circle cx="400" cy="400" r="208" fill="none" stroke={RED} strokeWidth="8" />
      <text fill={RED} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 64, letterSpacing: 10 }}>
        <textPath href="#ring" startOffset="0">TRUE CRIME ✦ REAL AJ ✦ TRUE CRIME ✦ REAL AJ ✦</textPath>
      </text>
      <text x="400" y="468" textAnchor="middle" fill={RED} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 210, letterSpacing: -6 }}>AJ</text>
    </svg>
  </AbsoluteFill>
);
// 2: case file
export const Logo2: React.FC = () => (
  <AbsoluteFill style={{ background: DARK }}>
    <div style={{ position: "absolute", left: 150, top: 150, width: 500, height: 500, background: PAPER, clipPath: torn(500, 500, 5, 10, 26), transform: "rotate(-4deg)" }} />
    <div style={{ position: "absolute", left: 150, top: 205, width: 500, textAlign: "center", transform: "rotate(-4deg)", fontFamily: TYPE, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: INK }}>CASE FILE</div>
    <div style={{ position: "absolute", left: 150, top: 230, width: 500, textAlign: "center", transform: "rotate(-4deg)", fontFamily: NARROW, fontStyle: "italic", fontSize: 330, lineHeight: 1, color: INK }}>AJ</div>
    <div style={{ position: "absolute", left: 120, top: 540, width: 560, transform: "rotate(5deg)", background: RED, color: CREAM, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 54, padding: "6px 0", letterSpacing: 6, boxShadow: "6px 8px 14px rgba(0,0,0,0.4)" }}>TRUE CRIME</div>
  </AbsoluteFill>
);
// 3: redacted
export const Logo3: React.FC = () => (
  <AbsoluteFill style={{ background: DARK, alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 64, letterSpacing: 18, color: CREAM, marginBottom: -10 }}>REAL</div>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 330, lineHeight: 0.9, color: CREAM, letterSpacing: -10 }}>AJ</div>
    <div style={{ width: 430, height: 66, background: RED, marginTop: 18, transform: "rotate(-2deg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, letterSpacing: 8, color: DARK }}>TRUE CRIME</div>
  </AbsoluteFill>
);
// 4: evidence tag
export const Logo4: React.FC = () => (
  <AbsoluteFill style={{ background: RED, alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 50, letterSpacing: 12, color: CREAM }}>TRUE CRIME</div>
    <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 400, lineHeight: 1, color: CREAM, marginTop: 30 }}>AJ</div>
    <div style={{ position: "absolute", left: 170, top: 560, width: 460, transform: "rotate(-4deg)", background: GOLD, color: INK, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 46, padding: "6px 0", letterSpacing: 6 }}>REAL AJ</div>
  </AbsoluteFill>
);

// Banner: corkboard edges (seen on TV and desktop), the name strip in the always-visible centre
const Polaroid: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 260 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.15, background: "#E9E2D2", transform: `rotate(${r}deg)`, boxShadow: "8px 12px 24px rgba(0,0,0,0.5)", padding: w * 0.07, boxSizing: "border-box" }}>
    <div style={{ width: "100%", height: "78%", background: "linear-gradient(160deg,#2A2622,#141110)" }} />
  </div>
);
const Pin: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: RED, boxShadow: "3px 4px 6px rgba(0,0,0,0.5)" }} />
);
export const Banner: React.FC = () => {
  const pins: [number, number][] = [[300, 260], [640, 1180], [2260, 230], [1960, 1210], [150, 760], [2420, 780]];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, #2A211A, ${DARK} 75%)` }}>
      <Polaroid x={160} y={160} r={-8} /><Polaroid x={520} y={1040} r={6} w={230} /><Polaroid x={2140} y={120} r={7} />
      <Polaroid x={1860} y={1060} r={-5} w={230} /><Polaroid x={40} y={640} r={4} w={220} /><Polaroid x={2300} y={640} r={-6} w={220} />
      <svg width="2560" height="1440" style={{ position: "absolute", inset: 0 }}>
        {[[0, 1], [1, 3], [2, 3], [0, 4], [2, 5], [4, 1], [5, 3]].map(([a, b], i) => (
          <line key={i} x1={pins[a][0]} y1={pins[a][1]} x2={pins[b][0]} y2={pins[b][1]} stroke={RED} strokeWidth="5" opacity="0.75" />
        ))}
      </svg>
      {pins.map(([x, y], i) => <Pin key={i} x={x} y={y} />)}
      <div style={{ position: "absolute", left: 470, top: 470, width: 1620, height: 500, background: PAPER, clipPath: torn(1620, 500, 11, 14, 34), boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: 470, top: 545, width: 1620, textAlign: "center", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, color: RED }}>TRUE CRIME. </span>
        <span style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 180, color: INK }}>Real AJ.</span>
      </div>
      <div style={{ position: "absolute", left: 470, top: 790, width: 1620, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 52, letterSpacing: 4, color: INK }}>The warning signs everyone missed.</div>
      <div style={{ position: "absolute", left: 1640, top: 440, transform: "rotate(4deg)", background: GOLD, color: INK, fontFamily: TYPE, fontWeight: 700, fontSize: 40, padding: "6px 24px", letterSpacing: 4, boxShadow: "4px 6px 10px rgba(0,0,0,0.4)" }}>NEW CASES WEEKLY</div>
    </AbsoluteFill>
  );
};
