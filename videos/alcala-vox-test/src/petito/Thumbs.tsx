// Four thumbnail options for Missed Signs ep 2 (Gabby Petito), 1920x1080 rendered, saved as 1280x720 JPG.
// Built on the pattern of the fastest-rising true-crime channels (research/true-crime-rising/REPORT.md): one real face, close,
// a piece of real evidence (bodycam frame, her phone, the couple photo), 2-4 big words in a hard colour block, nothing busy.
// Real photos only (news-published), nothing graphic. Our own marks: the red marker loop and the seven circles.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CREAM, Grain, NARROW, RED, SANS, SERIF } from "../Mix";

const ph = (f: string) => staticFile(`petito/photos/${f}`);
const Vig: React.FC<{ o?: number }> = ({ o = 0.6 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${o}) 100%)` }} />;

// hand-drawn red marker loop (two passes that don't quite meet, like a real pen)
const Loop: React.FC<{ x: number; y: number; w: number; h: number; sw?: number; rot?: number }> = ({ x, y, w, h, sw = 16, rot = -6 }) => {
  const cx = w / 2, cy = h / 2, rx = w / 2 - sw, ry = h / 2 - sw;
  const pts = (k: number, a0: number, a1: number, j: number) => {
    const out: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const a = a0 + (a1 - a0) * (i / 60), wob = 1 + j * Math.sin(a * 3 + k);
      out.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)},${(cy + Math.sin(a) * ry * wob).toFixed(1)}`);
    }
    return "M" + out.join(" L");
  };
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, overflow: "visible", filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.45))" }}>
      <path d={pts(0.4, -2.6, 3.5, 0.03)} stroke={RED} strokeWidth={sw} fill="none" strokeLinecap="round" />
      <path d={pts(1.7, 3.2, 4.3, 0.06)} stroke={RED} strokeWidth={sw * 0.8} fill="none" strokeLinecap="round" opacity={0.9} />
    </svg>
  );
};

const Block: React.FC<{ x: number; y: number; size: number; bg?: string; fg?: string; rot?: number; children: React.ReactNode }> = ({ x, y, size, bg = RED, fg = "#fff", rot = -2, children }) => (
  <div style={{ position: "absolute", left: x, top: y, background: bg, color: fg, fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.05, padding: `${size * 0.06}px ${size * 0.22}px`, transform: `rotate(${rot}deg)`, letterSpacing: "0.01em", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>{children}</div>
);

const Brand: React.FC<{ right?: boolean }> = ({ right }) => (
  <div style={{ position: "absolute", [right ? "right" : "left"]: 56, bottom: 44, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.32em", color: "rgba(255,255,255,0.75)" }}>MISSED SIGNS</div>
);

export const PTThumb: React.FC<{ v: number }> = ({ v }) => {
  if (v === 1) // the one ordinary detail: her text, "Stan" circled
    return (
      <AbsoluteFill style={{ background: "#0A0C10" }}>
        <Img src={ph("ig-6.jpg")} style={{ position: "absolute", left: -40, top: -60, width: 1080, height: 1200, objectFit: "cover", objectPosition: "50% 30%", filter: "saturate(0.85) contrast(1.08)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,12,16,0) 0%, rgba(10,12,16,0) 34%, rgba(10,12,16,0.8) 46%, #0A0C10 52%)" }} />
        <div style={{ position: "absolute", left: 1000, top: 110, fontFamily: SANS, fontWeight: 900, fontSize: 104, color: CREAM, lineHeight: 1, letterSpacing: "-0.01em" }}>ONE WORD<br />WAS WRONG.</div>
        <div style={{ position: "absolute", left: 960, top: 400, padding: "40px 60px", background: "#E9E9EB", borderRadius: 64, transform: "rotate(-3deg)", boxShadow: "0 40px 90px rgba(0,0,0,0.6)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 92, color: "#111", lineHeight: 1.08, whiteSpace: "nowrap" }}>Can you help <span style={{ fontWeight: 800 }}>Stan</span>…</div>
        </div>
        <Loop x={1548} y={372} w={290} h={215} sw={16} rot={-4} />
        <div style={{ position: "absolute", left: 990, top: 680, fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: "rgba(255,255,255,0.85)" }}>…and her mom noticed.</div>
        <Grain t={0} o={0.05} /><Vig o={0.45} /><Brand right />
      </AbsoluteFill>
    );
  if (v === 2) // real Moab police bodycam: the stop two weeks before
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Img src={ph("nbc-bodycam-moab.jpg")} style={{ position: "absolute", left: 40, top: -120, width: 2688, height: 1512, objectFit: "cover", filter: "contrast(1.12) saturate(0.9) brightness(0.95)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 60%, rgba(0,0,0,0.9) 80%)" }} />
        <div style={{ position: "absolute", left: 60, top: 50, display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: "0.12em" }}>
          <div style={{ width: 30, height: 30, borderRadius: 15, background: "#FF2A2A", boxShadow: "0 0 22px #FF2A2A" }} />REC · POLICE BODYCAM
        </div>
        <Loop x={300} y={150} w={560} h={700} sw={18} rot={-4} />
        <div style={{ position: "absolute", right: 70, top: 300, textAlign: "right" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#fff", lineHeight: 0.95 }}>POLICE</div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#fff", lineHeight: 0.95 }}>SAW IT</div>
        </div>
        <Block x={1235} y={640} size={74}>2 WEEKS BEFORE</Block>
        <Grain t={0} o={0.05} /><Vig o={0.4} /><Brand right />
      </AbsoluteFill>
    );
  if (v === 3) // the channel's series look: her photo + seven circles
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 50%, #2A1416 0%, #0A0B0E 70%)" }}>
        <div style={{ position: "absolute", left: 90, top: 120, width: 700, height: 840, background: "#F4EFE6", padding: "30px 30px 120px", transform: "rotate(-5deg)", boxShadow: "0 50px 110px rgba(0,0,0,0.7)" }}>
          <Img src={ph("ig-6.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "contrast(1.05)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: "#222" }}>Gabby, 22</div>
        </div>
        <div style={{ position: "absolute", left: 880, top: 90, fontFamily: NARROW, fontSize: 470, color: RED, lineHeight: 0.85, textShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>7</div>
        <div style={{ position: "absolute", left: 1150, top: 150, fontFamily: SANS, fontWeight: 900, fontSize: 190, color: "#fff", lineHeight: 0.92 }}>SIGNS</div>
        <div style={{ position: "absolute", left: 1158, top: 335, fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: CREAM, lineHeight: 1 }}>everyone missed</div>
        <div style={{ position: "absolute", left: 900, top: 620, display: "flex", gap: 22 }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <svg key={i} width={118} height={118} style={{ overflow: "visible" }}>
              <circle cx={59} cy={59} r={48} stroke={RED} strokeWidth={12} fill={i < 6 ? "rgba(214,40,40,0.2)" : "none"} transform={`rotate(${i * 37} 59 59)`} strokeDasharray={i < 6 ? "none" : "260 60"} />
              <text x={59} y={77} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={50} fill="#fff">{i + 1}</text>
            </svg>
          ))}
        </div>
        <Grain t={0} o={0.05} /><Vig o={0.35} /><Brand right />
      </AbsoluteFill>
    );
  // v === 4: the "perfect" couple photo, cracked between them; PERFECT struck out in marker
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={ph("nbc-couple-hd.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05) saturate(0.95)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.65) 30%, rgba(0,0,0,0) 52%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M1150,0 L1120,180 L1175,330 L1105,520 L1160,700 L1110,880 L1150,1080" stroke="#fff" strokeWidth={9} fill="none" opacity={0.95} filter="drop-shadow(0 0 10px rgba(0,0,0,0.8))" />
        <path d="M1175,330 L1260,380 M1105,520 L1020,560 M1160,700 L1250,760" stroke="#fff" strokeWidth={5} fill="none" opacity={0.85} />
      </svg>
      <div style={{ position: "absolute", left: 70, top: 470, fontFamily: SERIF, fontStyle: "italic", fontSize: 90, color: CREAM, lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>the</div>
      <div style={{ position: "absolute", left: 60, top: 550, fontFamily: SANS, fontWeight: 900, fontSize: 210, color: "#fff", lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
        PERFECT
        <svg width={860} height={120} style={{ position: "absolute", left: -20, top: 70, overflow: "visible" }}><path d="M0,70 C200,40 500,30 840,20" stroke={RED} strokeWidth={26} fill="none" strokeLinecap="round" /></svg>
      </div>
      <Block x={70} y={800} size={120} rot={-2}>TRIP</Block>
      <Grain t={0} o={0.05} /><Vig o={0.35} /><Brand right />
    </AbsoluteFill>
  );
};
