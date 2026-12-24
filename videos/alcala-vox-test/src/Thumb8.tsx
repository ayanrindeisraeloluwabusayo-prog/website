// Four thumbnail options for the 8-minute video (1920x1080, saved as 1280x720 JPG). Same look as the video:
// blue-graded 3D still, cream / gold / red type, ransom letters. Short words that read on a phone.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BlueGrade, CREAM, GOLD, INK, NARROW, RED, SANS, SERIF, Vig } from "./Mix";
import { ransom } from "./Styles";
import { Poster } from "./F8a";

const Still: React.FC<{ pos?: string; zoom?: number; grade?: boolean }> = ({ pos = "60% 40%", zoom = 1.1, grade }) => {
  const img = <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />;
  return grade ? <BlueGrade zoom={zoom} side={0.9}>{img}</BlueGrade> : <AbsoluteFill style={{ transform: `scale(${zoom})` }}>{img}</AbsoluteFill>;
};
const Brackets: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <svg width={1920} height={1080} style={{ position: "absolute" }}>
    <g stroke={RED} strokeWidth={14} fill="none">
      {[[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].map(([px, py, sx, sy], i) => <path key={i} d={`M${px},${py + sy * 110} L${px},${py} L${px + sx * 110},${py}`} />)}
    </g>
  </svg>
);

export const Thumb8: React.FC<{ v: number }> = ({ v }) => {
  if (v === 1) // the man, targeted: "BACHELOR No. 1" / "WAS A KILLER"
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <AbsoluteFill style={{ filter: "contrast(1.2) brightness(0.85) saturate(0.8)" }}><Still pos="62% 35%" zoom={1.25} /></AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0) 70%)" }} />
        <Brackets x={780} y={400} w={600} h={620} />
        <div style={{ position: "absolute", left: 80, top: 170, transform: "scale(1.75)", transformOrigin: "0 0" }}>{ransom("BACHELOR No. 1", 3)}</div>
        <div style={{ position: "absolute", left: 80, top: 520, fontFamily: NARROW, fontSize: 250, color: CREAM, lineHeight: 0.9 }}>was a</div>
        <div style={{ position: "absolute", left: 80, top: 740, fontFamily: NARROW, fontStyle: "italic", fontSize: 280, color: RED, lineHeight: 0.9, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>killer.</div>
        <Vig o={0.5} />
      </AbsoluteFill>
    );
  if (v === 2) // three doors, door 1 glows: "SHE SAID NO."
    return (
      <AbsoluteFill style={{ background: "#0B0810" }}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 400px 500px, rgba(255,226,160,0.45), rgba(0,0,0,0) 420px)" }} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 120 + i * 330, top: 200, width: 290, height: 640, background: i === 0 ? `linear-gradient(180deg, ${GOLD}, #C9921A)` : "linear-gradient(180deg,#3A2E4C,#221A2E)",
            border: `4px solid ${i === 0 ? GOLD : "#5A4A70"}`, opacity: i === 0 ? 1 : 0.45, boxShadow: i === 0 ? "0 0 140px rgba(243,194,29,0.6)" : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: NARROW, fontSize: 300, color: i === 0 ? INK : "#8E7FA8" }}>{i + 1}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 1150, top: 230, fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: "0.12em", color: CREAM }}>SHE SAID</div>
        <div style={{ position: "absolute", left: 1120, top: 300, fontFamily: NARROW, fontSize: 520, color: RED, lineHeight: 1 }}>NO.</div>
        <div style={{ position: "absolute", left: 1160, top: 840, fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: GOLD }}>she trusted her gut</div>
        <Vig o={0.5} />
      </AbsoluteFill>
    );
  if (v === 3) // wanted poster + TV: "WANTED. ON TV."
    return (
      <AbsoluteFill style={{ background: "#14110E" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 50%, #3A2A1C, #0C0906 75%)" }} />
        <div style={{ position: "absolute", left: 110, top: 90, transform: "rotate(-4deg) scale(1.05)", transformOrigin: "0 0" }}><Poster hi stamp /></div>
        <div style={{ position: "absolute", left: 980, top: 180, width: 820, height: 560, borderRadius: 40, background: "linear-gradient(160deg,#4A3020,#241509)", boxShadow: "0 0 160px rgba(120,150,255,0.45)", transform: "rotate(3deg)" }}>
          <div style={{ position: "absolute", left: 36, top: 36, width: 600, height: 440, borderRadius: 46, overflow: "hidden", background: "#0B0C10" }}>
            <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 35%", filter: "saturate(0.8) contrast(1.15)" }} />
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
          </div>
          {[110, 230].map((y) => <div key={y} style={{ position: "absolute", left: 680, top: y, width: 90, height: 90, borderRadius: 45, background: "#1C1008", boxShadow: "inset 0 0 0 8px #6E5033" }} />)}
        </div>
        <div style={{ position: "absolute", left: 960, top: 780, background: RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 92, padding: "6px 30px", transform: "rotate(-2deg)", letterSpacing: "0.04em" }}>THEN WENT ON TV</div>
        <Vig o={0.45} />
      </AbsoluteFill>
    );
  // v === 4: huge "5" over the blue still: "5 WOMEN. THEN A DATING SHOW."
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Still grade zoom={1.3} pos="60% 40%" />
      <div style={{ position: "absolute", left: 90, top: 40, fontFamily: NARROW, fontSize: 900, color: GOLD, lineHeight: 0.9, textShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>5</div>
      <div style={{ position: "absolute", left: 640, top: 200, fontFamily: SANS, fontWeight: 800, fontSize: 120, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1 }}>WOMEN.</div>
      <div style={{ position: "absolute", left: 640, top: 360, fontFamily: NARROW, fontStyle: "italic", fontSize: 170, color: CREAM, lineHeight: 1 }}>then a</div>
      <div style={{ position: "absolute", left: 640, top: 540, background: CREAM, color: RED, fontFamily: SANS, fontWeight: 800, fontSize: 130, padding: "0 26px", lineHeight: 1.15 }}>DATING SHOW</div>
      <Vig o={0.45} />
    </AbsoluteFill>
  );
};
