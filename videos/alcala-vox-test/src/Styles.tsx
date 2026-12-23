// Four visual directions for the same moment ("Behind the wall, Bachelor Number One is smiling… He's a photographer."),
// shown to the owner as stills before the full build. A = Blender reconstruction, B = evidence wall, C = serif cinema,
// D = isometric miniature. Fonts are loaded by Sample.tsx (imported for its side effect).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FPS } from "./Sample";

export const STYLE_FPS = FPS;
const SANS = "'Inter Tight', Arial, sans-serif";
const SERIF = "Newsreader, 'Times New Roman', serif";
const TYPE = "'Courier Prime', 'Courier New', monospace";
const RED = "#C62B1E", CREAM = "#F6F0E2", INK = "#16130F", GOLD = "#F3C21D", BLUE = "#0243F1";

const Grain: React.FC<{ o?: number }> = ({ o = 0.1 }) => (
  <AbsoluteFill style={{ opacity: o, mixBlendMode: "overlay" }}><Img src={staticFile("media/grain1.png")} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>
);
const Vig: React.FC<{ o?: number }> = ({ o = 0.6 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,${o}) 100%)` }} />;
const Label: React.FC<{ l: string }> = ({ l }) => (
  <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "8px 18px", borderRadius: 6, letterSpacing: "0.06em" }}>{l}</div>
);

// ---------------- A: cinematic 3D reconstruction (Blender) ----------------
export const StyleA: React.FC<{ label?: boolean }> = ({ label = true }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("media/studio.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.05)" }} />
    {/* letterbox bars */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 90, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 1920, height: 90, background: "#000" }} />
    <div style={{ position: "absolute", left: 470, top: 330 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.32em", color: "#E7C9A9" }}>SEPTEMBER 1978 · LOS ANGELES</div>
      <div style={{ fontFamily: SERIF, fontSize: 132, color: CREAM, lineHeight: 0.95, letterSpacing: "-0.03em", marginTop: 14 }}>Bachelor<br />No. 1</div>
      <div style={{ width: 120, height: 3, background: RED, marginTop: 30 }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: "#D9CBB8", marginTop: 22 }}>“a successful photographer”</div>
    </div>
    <Grain o={0.12} />
    {label && <Label l="A · 3D RECONSTRUCTION (BLENDER)" />}
  </AbsoluteFill>
);

// ---------------- B: evidence wall ----------------
export const Pin: React.FC<{ x: number; y: number; c?: string }> = ({ x, y, c = RED }) => (
  <div style={{ position: "absolute", left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: 13, background: `radial-gradient(circle at 35% 35%, #fff8, ${c} 45%, #3a0a06)`, boxShadow: "3px 5px 6px rgba(0,0,0,0.5)" }} />
);
export const ransom = (word: string, seed: number) => word.split("").map((ch, i) => {
  const k = (i * 7 + seed * 13) % 6;
  const bg = ["#F4EEDF", "#111", "#E9D9A8", "#fff", "#C62B1E", "#DCD3C2"][k];
  const fg = k === 1 || k === 4 ? "#fff" : "#111";
  const font = [SERIF, SANS, TYPE, SERIF, SANS, TYPE][(i + seed) % 6];
  return ch === " " ? <span key={i} style={{ display: "inline-block", width: 34 }} /> : (
    <span key={i} style={{ display: "inline-block", background: bg, color: fg, fontFamily: font, fontWeight: k % 2 ? 800 : 500, fontSize: 70 + ((i * 5 + seed) % 3) * 12,
      padding: "2px 10px", margin: "0 3px", transform: `rotate(${((i * 37 + seed) % 11) - 5}deg) translateY(${((i * 13) % 7) - 3}px)`, boxShadow: "2px 4px 6px rgba(0,0,0,0.35)", lineHeight: 1.1 }}>{ch}</span>
  );
});
export const StyleB: React.FC<{ label?: boolean }> = ({ label = true }) => (
  <AbsoluteFill style={{ background: "#6E5234" }}>
    {/* cork */}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 30%, #8E6E48, #5A4128 75%)" }} />
    <AbsoluteFill style={{ opacity: 0.35, mixBlendMode: "multiply" }}><Img src={staticFile("media/grain2.png")} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>
    {/* polaroid of the 3D studio */}
    <div style={{ position: "absolute", left: 120, top: 130, width: 700, height: 520, background: "#F4F1EA", padding: "22px 22px 80px", boxSizing: "border-box", transform: "rotate(-4deg)", boxShadow: "8px 16px 30px rgba(0,0,0,0.5)" }}>
      <Img src={staticFile("media/studio.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% 50%", filter: "sepia(0.35) contrast(1.1)" }} />
      <div style={{ fontFamily: TYPE, fontSize: 30, color: INK, marginTop: 14 }}>Bachelor No. 1 — Sept 13, 1978</div>
    </div>
    <Pin x={470} y={150} />
    {/* index card */}
    <div style={{ position: "absolute", left: 960, top: 170, width: 620, height: 380, background: "#FBF8EF", transform: "rotate(2.5deg)", boxShadow: "6px 12px 24px rgba(0,0,0,0.45)",
      backgroundImage: "repeating-linear-gradient(180deg, transparent 0 52px, #9CC3E6 52px 54px)", padding: "40px 44px", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 0, top: 46, width: "100%", height: 3, background: "#E59A9A" }} />
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "54px" }}>BACHELOR No. 1<br />funny. confident.<br /><span style={{ background: GOLD, padding: "0 6px" }}>photographer.</span><br />she picks him.</div>
    </div>
    <Pin x={1270} y={180} />
    {/* sticky note */}
    <div style={{ position: "absolute", left: 1490, top: 590, width: 330, height: 300, background: "#F2D23C", transform: "rotate(-6deg)", boxShadow: "6px 10px 20px rgba(0,0,0,0.45)", padding: 30, boxSizing: "border-box" }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: "#2A1A06", lineHeight: 1.05 }}>already killed at least <span style={{ color: RED, fontSize: 90 }}>4</span></div>
    </div>
    <Pin x={1650} y={605} c="#2A57C9" />
    {/* ransom headline */}
    <div style={{ position: "absolute", left: 150, top: 740, width: 1300 }}>{ransom("WHO IS HE", 3)}</div>
    {/* red string */}
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {[[470, 150, 1270, 180], [1270, 180, 1650, 605], [470, 150, 1650, 605]].map(([a, b, c, d], i) => (
        <path key={i} d={`M${a},${b} Q${(a + c) / 2},${(b + d) / 2 + 60} ${c},${d}`} fill="none" stroke="#B3140C" strokeWidth={4} opacity={0.9} />
      ))}
    </svg>
    <Pin x={470} y={150} /><Pin x={1270} y={180} /><Pin x={1650} y={605} c="#2A57C9" />
    {/* desk-lamp light */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 35%, rgba(255,230,180,0.18), rgba(0,0,0,0.55) 85%)" }} />
    <Grain o={0.1} />
    {label && <Label l="B · EVIDENCE WALL (COLLAGE)" />}
  </AbsoluteFill>
);

// ---------------- C: serif cinema (the owner's blue explainer DNA, widescreen) ----------------
export const StyleC: React.FC<{ label?: boolean }> = ({ label = true }) => (
  <AbsoluteFill style={{ background: "#020A2A" }}>
    <Img src={staticFile("media/spot.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "70% 40%", filter: "grayscale(1) contrast(1.25) brightness(0.8)" }} />
    {/* blue duotone */}
    <AbsoluteFill style={{ background: BLUE, mixBlendMode: "multiply", opacity: 0.85 }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(1,10,60,0.85) 0%, rgba(1,10,60,0.2) 60%)" }} />
    <div style={{ position: "absolute", left: 140, top: 330 }}>
      <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 54, color: "#fff", letterSpacing: "-0.02em", marginBottom: 46 }}>Behind the wall, Bachelor No. 1 is</div>
      <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 330, color: "#fff", letterSpacing: "-0.05em", lineHeight: 0.85, transform: "scaleX(0.88)", transformOrigin: "0 50%" }}>
        <span style={{ color: GOLD }}>smiling.</span>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 40, color: "#C9D6FF", marginTop: 30 }}>funny · confident · a photographer</div>
    </div>
    <Grain o={0.14} />
    <Vig o={0.5} />
    {label && <Label l="C · SERIF CINEMA (YOUR BLUE EXPLAINER, WIDESCREEN)" />}
  </AbsoluteFill>
);

// ---------------- D: isometric miniature (anatomy-style diorama) ----------------
export const ISO = { x: 1000, y: 545, s: 72 };
export const P = (x: number, y: number, z: number) => [ISO.x + (x - y) * ISO.s * 0.866, ISO.y + (x + y) * ISO.s * 0.5 - z * ISO.s] as const;
export const poly = (pts: (readonly [number, number])[]) => pts.map((p) => p.join(",")).join(" ");
export const Box: React.FC<{ x: number; y: number; z?: number; w: number; d: number; h: number; c: [string, string, string]; stroke?: string }> = ({ x, y, z = 0, w, d, h, c, stroke = "#0E1020" }) => {
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  return <g strokeWidth={1.6} stroke={stroke} strokeLinejoin="round"><polygon points={poly(left)} fill={c[1]} /><polygon points={poly(right)} fill={c[2]} /><polygon points={poly(top)} fill={c[0]} /></g>;
};
export const Fig: React.FC<{ x: number; y: number; z?: number; c?: string; hi?: boolean }> = ({ x, y, z = 0.9, c = "#1A1C2E", hi }) => {
  const [px, py] = P(x, y, z);
  return (
    <g>
      {hi && <ellipse cx={px} cy={py + 4} rx={44} ry={22} fill="none" stroke={RED} strokeWidth={4} />}
      <rect x={px - 11} y={py - 56} width={22} height={44} rx={9} fill={c} />
      <circle cx={px} cy={py - 70} r={11} fill={c} />
    </g>
  );
};
export const Stool: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const [ax, ay] = P(x, y, 0), [bx, by] = P(x, y, 0.9);
  return <g><line x1={ax} y1={ay} x2={bx} y2={by} stroke="#C9CCD8" strokeWidth={4} /><ellipse cx={bx} cy={by} rx={20} ry={10} fill="#3A2A22" stroke="#0E1020" strokeWidth={1.5} /></g>;
};
export const Callout: React.FC<{ from: readonly [number, number]; to: [number, number]; text: string; red?: boolean }> = ({ from, to, text, red }) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={red ? RED : "#E8E2D2"} strokeWidth={2} />
    <circle cx={from[0]} cy={from[1]} r={5} fill={red ? RED : "#E8E2D2"} />
    <text x={to[0] + (to[0] < 960 ? -12 : 12)} y={to[1] + 9} textAnchor={to[0] < 960 ? "end" : "start"} fontFamily={SANS} fontWeight={800} fontSize={27} letterSpacing="2" fill={red ? "#FF6A55" : "#E8E2D2"}>{text}</text>
  </g>
);
export const StyleD: React.FC<{ label?: boolean }> = ({ label = true }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1C2340, #0A0C18 75%)" }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {/* stage platform */}
      <Box x={-5} y={-4} w={10} d={8} h={0.4} c={["#3B2F4A", "#231C2E", "#2C2338"]} />
      {/* back wall with 70s stripes */}
      {Array.from({ length: 10 }).map((_, i) => <Box key={i} x={-5 + i} y={-4.2} z={0.4} w={1} d={0.2} h={3.2} c={[["#D9772B", "#D9A42B", "#6E4326"][i % 3], ["#A65A20", "#A67D20", "#4E2F1B"][i % 3], ["#B8641F", "#B88A22", "#5C381F"][i % 3]]} />)}
      {/* divider wall */}
      <Box x={-0.25} y={-3.2} z={0.4} w={0.5} d={5.4} h={2.2} c={["#E8A23C", "#B07220", "#C9852A"]} />
      {/* bachelorette side */}
      <Stool x={-2.6} y={-0.4} />
      <Fig x={-2.6} y={-0.4} z={1.35} c="#2B2E46" />
      {/* the three bachelors */}
      {[[1.4, -2.2], [1.9, -0.5], [2.4, 1.2]].map(([x, y], i) => <React.Fragment key={i}><Stool x={x} y={y} /><Fig x={x} y={y} z={1.35} hi={i === 0} c={i === 0 ? "#0E0F1A" : "#2B2E46"} /></React.Fragment>)}
      {/* studio camera on the floor in front */}
      <Box x={5.6} y={2.6} w={0.8} d={0.5} h={0.5} z={1.2} c={["#5A5F78", "#353A52", "#454A64"]} />
      <Box x={5.9} y={2.75} w={0.15} d={0.15} h={1.2} c={["#8A8FA8", "#5A5F78", "#6A6F88"]} />
      {/* audience rows */}
      {[0, 1, 2].map((r) => <Box key={r} x={-3.5} y={5 + r * 0.9} w={7} d={0.8} h={0.3 + r * 0.35} c={["#2A3050", "#1A1E36", "#222844"]} />)}
      {/* light cone on No. 1 */}
      <polygon points={poly([P(1.4, -2.2, 5.2), P(0.9, -2.7, 0.4), P(1.9, -1.7, 0.4)])} fill="rgba(255,235,190,0.10)" />
      <Callout from={P(-2.6, -0.4, 2.2)} to={[520, 560]} text="THE BACHELORETTE" />
      <Callout from={P(0, -2.6, 2.7)} to={[760, 330]} text="THE WALL" />
      <Callout from={P(1.4, -2.2, 2.3)} to={[1560, 330]} text="BACHELOR No. 1" red />
      <Callout from={P(6, 2.85, 1.8)} to={[1700, 900]} text="ON AIR" />
    </svg>
    <div style={{ position: "absolute", left: 90, top: 860 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.3em", color: "#9AA3C8" }}>STUDIO · SEPTEMBER 1978</div>
      <div style={{ fontFamily: SERIF, fontSize: 70, color: CREAM, marginTop: 8 }}>Three men she can't see</div>
    </div>
    <Grain o={0.08} />
    {label && <Label l="D · ISOMETRIC MINIATURE (ANATOMY STYLE)" />}
  </AbsoluteFill>
);
