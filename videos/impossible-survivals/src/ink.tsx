// Ink drawing kit for the "B" look (owner's pick, 27 Dec 2026): thick black outlines, flat colours, off-white paper,
// lines that "boil" (redrawn slightly every 3 frames, like a hand-drawn cartoon). Our own characters, drawn in code.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export const INK = "#141414";
export const PAPER = "#fbfaf5";
export const ANTON = "Anton, sans-serif";
export const SKIN = { dark: "#6a4330", light: "#f3cdb0", tan: "#c98d5e" };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const ramp = (t: number, a: number, b: number) => ease(interpolate(t, [a, b], [0, 1], clamp));
export const pop = (t: number, a: number, d = 0.35) => { const k = interpolate(t, [a, a + d], [0, 1], clamp); return k <= 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.12 * (1 - k) + (k < 1 ? (k - 1) * 0.0 : 0) - (1 - ease(k)); };

/** the boiling-line filter: same drawing, a slightly different wobble every 3 frames */
export const Boil: React.FC<{ id?: string; amt?: number }> = ({ id = "boil", amt = 4 }) => {
  const f = useCurrentFrame(); const seed = Math.floor(f / 3) % 7;
  return <filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed={seed} /><feDisplacementMap in="SourceGraphic" scale={amt} /></filter>;
};
/** a full-frame ink canvas (1920x1080) */
export const Ink: React.FC<{ children: React.ReactNode; bg?: string; zoom?: number; cx?: number; cy?: number }> = ({ children, bg = PAPER, zoom = 1, cx = 960, cy = 540 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: bg }}>
    <defs><Boil /></defs>
    <g transform={`translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>
      <g filter="url(#boil)" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">{children}</g>
    </g>
  </svg>
);

export type Mouth = "o" | "scream" | "smile" | "frown" | "flat" | "teeth";
/** a cartoon head, centred on (0,0), radius ~90 */
export const Head: React.FC<{ skin: string; hair?: string; hairStyle?: "short" | "bun" | "long" | "bald" | "cap" | "runcap"; capColor?: string; mouth?: Mouth;
  look?: [number, number]; blink?: number; brows?: "up" | "worried" | "angry" | "none"; sweat?: boolean; eyes?: number }> =
  ({ skin, hair = INK, hairStyle = "short", capColor = "#ffffff", mouth = "flat", look = [0, 0], blink = 0, brows = "up", sweat, eyes = 1 }) => {
    const ey = Math.max(0.08, 1 - blink);
    return <g>
      {hairStyle === "long" ? <path d="M-96 -10 q-10 -110 96 -110 q106 0 96 110 l10 120 h-60 l-10 -90 h-72 l-10 90 h-60 z" fill={hair} /> : null}
      <circle r={90} fill={skin} />
      {hairStyle === "short" ? <path d="M-90 -10 q4 -96 90 -96 q86 0 90 96 q-36 -50 -90 -50 q-54 0 -90 50 z" fill={hair} /> : null}
      {hairStyle === "bun" || hairStyle === "long" ? <><path d="M-90 -14 q6 -94 90 -94 q84 0 90 94 q-50 -46 -96 -46 q-46 0 -84 46 z" fill={hair} />{hairStyle === "bun" ? <circle cx={0} cy={-112} r={34} fill={hair} /> : null}</> : null}
      {hairStyle === "runcap" ? <><path d="M-90 -20 q0 -90 90 -90 q90 0 90 90 z" fill={capColor} /><path d="M-100 -22 h-70 q-10 22 20 26 h50 z" fill={capColor} /></> : null}
      {hairStyle === "cap" ? <><path d="M-80 -40 q0 -80 80 -80 q80 0 80 80 z" fill={capColor} /><path d="M-70 -120 q-30 -60 20 -70 q30 -40 70 0 q50 10 20 70 z" fill={capColor} /></> : null}
      {[-34, 34].map((x) => <g key={x}><ellipse cx={x} cy={-6} rx={24 * eyes} ry={30 * eyes * ey} fill="#fff" />
        {ey > 0.3 ? <circle cx={x + look[0] * 9} cy={-4 + look[1] * 11} r={9} fill={INK} stroke="none" /> : null}</g>)}
      {brows === "up" ? <><path d="M-58 -52 q22 -14 44 -4" fill="none" strokeWidth={8} /><path d="M58 -52 q-22 -14 -44 -4" fill="none" strokeWidth={8} /></> : null}
      {brows === "worried" ? <><path d="M-58 -40 l40 -16" fill="none" strokeWidth={8} /><path d="M58 -40 l-40 -16" fill="none" strokeWidth={8} /></> : null}
      {brows === "angry" ? <><path d="M-58 -54 l40 16" fill="none" strokeWidth={8} /><path d="M58 -54 l-40 16" fill="none" strokeWidth={8} /></> : null}
      {mouth === "o" ? <ellipse cx={0} cy={50} rx={14} ry={18} fill="#5a1418" /> : null}
      {mouth === "scream" ? <ellipse cx={0} cy={52} rx={24} ry={30} fill="#5a1418" /> : null}
      {mouth === "smile" ? <path d="M-30 40 q30 30 60 0" fill="none" /> : null}
      {mouth === "frown" ? <path d="M-26 58 q26 -24 52 0" fill="none" /> : null}
      {mouth === "flat" ? <path d="M-22 50 h44" fill="none" /> : null}
      {mouth === "teeth" ? <><rect x={-32} y={36} width={64} height={28} rx={8} fill="#fff" /><path d="M-32 50 h64 M-12 36 v28 M10 36 v28" fill="none" strokeWidth={5} /></> : null}
      {sweat ? <path d="M78 -40 q14 22 0 36 q-14 -14 0 -36 z" fill="#bfe6ff" strokeWidth={5} /> : null}
    </g>;
  };

/** a whole cartoon person, feet at (0,0), about 520 px tall at scale 1. Arm/leg angles in degrees (0 = straight down, + = outwards/up) */
export const Guy: React.FC<{ x?: number; y?: number; s?: number; rot?: number; skin: string; shirt: string; pants: string; shoes?: string;
  armL?: number; armR?: number; elbowL?: number; elbowR?: number; legL?: number; legR?: number; head?: Partial<React.ComponentProps<typeof Head>>; headTilt?: number;
  apron?: boolean; noLegs?: boolean }> = (p) => {
  const { x = 0, y = 0, s = 1, rot = 0, armL = 10, armR = 10, elbowL = 0, elbowR = 0, legL = 4, legR = 4 } = p;
  const arm = (side: 1 | -1, a: number, e: number) => (
    <g transform={`translate(${side * 70} -380) rotate(${-side * a})`}>
      <path d={`M0 0 L0 110`} fill="none" strokeWidth={44} stroke={INK} /><path d="M0 0 L0 110" fill="none" strokeWidth={28} stroke={p.shirt} />
      <g transform={`translate(0 110) rotate(${-side * e})`}><path d="M0 0 L0 100" fill="none" strokeWidth={40} stroke={INK} /><path d="M0 0 L0 100" fill="none" strokeWidth={24} stroke={p.skin} />
        <circle cx={0} cy={112} r={24} fill={p.skin} /></g>
    </g>);
  const leg = (side: 1 | -1, a: number) => (
    <g transform={`translate(${side * 38} -180) rotate(${-side * a})`}>
      <path d="M0 0 L0 160" fill="none" strokeWidth={56} stroke={INK} /><path d="M0 0 L0 160" fill="none" strokeWidth={40} stroke={p.pants} />
      <path d={`M${-10} 160 h${side * 0 + 50} q16 0 16 22 h-80 q0 -22 14 -22 z`} transform={side === -1 ? "scale(-1 1)" : undefined} fill={p.shoes ?? INK} />
    </g>);
  return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    {p.noLegs ? null : <>{leg(1, legL)}{leg(-1, legR)}</>}
    {arm(1, armL, elbowL)}{arm(-1, armR, elbowR)}
    <path d="M-80 -400 q80 -30 160 0 l-10 230 h-140 z" fill={p.shirt} />
    {p.apron ? <path d="M-55 -330 h110 l-6 160 h-98 z" fill="#ffffff" /> : null}
    <rect x={-74} y={-200} width={148} height={34} rx={10} fill={p.pants} />
    <g transform={`translate(0 -480) rotate(${p.headTilt ?? 0})`}><Head {...(p.head ?? {})} skin={p.head?.skin ?? p.skin} /></g>
  </g>;
};

/** big Anton label on paper, with a little pop when it appears */
export const Label: React.FC<{ t: number; at: number; x: number; y: number; text: string; size?: number; color?: string; bg?: string; rot?: number }> =
  ({ t, at, x, y, text, size = 90, color = INK, bg, rot = 0 }) => {
    const k = interpolate(t, [at, at + 0.25], [0, 1], clamp); if (k <= 0) return null;
    const sc = 0.6 + 0.4 * ease(k) + Math.sin(k * Math.PI) * 0.08;
    return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`, opacity: k, fontFamily: ANTON, fontSize: size,
      color, lineHeight: 1.05, whiteSpace: "nowrap", padding: bg ? "6px 26px 10px" : 0, background: bg, border: bg ? `6px solid ${INK}` : undefined, borderRadius: 14 }}>{text}</div>;
  };

/** wavy water surface from x0 to x1 at height y, filled down to the bottom */
export const Water: React.FC<{ y: number; t: number; color?: string; x0?: number; x1?: number; amp?: number; bottom?: number }> = ({ y, t, color = "#3d8fd6", x0 = -40, x1 = 1960, amp = 18, bottom = 1120 }) => {
  const n = 16, w = (x1 - x0) / n; let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) { const ph = t * 3 + i; d += ` q${w / 2} ${Math.sin(ph) * amp - amp} ${w} 0`; }
  return <path d={`${d} V${bottom} H${x0} z`} fill={color} />;
};
export const Bubble: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <circle cx={x} cy={y} r={r} fill="#dff3ff" strokeWidth={5} />;
