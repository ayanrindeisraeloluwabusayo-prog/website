// The channel's comic overlays (same on every chapter so the series stays consistent): caption boxes, counters,
// the chapter card, the twist card and an ink-blot transition.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

const CREAM = "#f1ead8", INKC = "#0a0d0d", GOLD = "#ffcc33";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (k: number) => 1 - Math.pow(1 - k, 3);
type Pos = "tl" | "tr" | "bl" | "br";
const place = (p: Pos): React.CSSProperties => ({ position: "absolute", ...(p[0] === "t" ? { top: 70 } : { bottom: 80 }), ...(p[1] === "l" ? { left: 80 } : { right: 80 }) });

const Box: React.FC<{ T: number; a: number; b: number; pos: Pos; big?: boolean; children: React.ReactNode }> = ({ T, a, b, pos, big, children }) => {
  if (T < a || T > b) return null;
  const k = ease(interpolate(T, [a, a + 0.28], [0, 1], cl)); const out = interpolate(T, [b - 0.2, b], [1, 0], cl);
  const dx = (pos[1] === "l" ? -1 : 1) * 60 * (1 - k);
  return <div style={{ ...place(pos), transform: `translateX(${dx}px) rotate(${(pos[1] === "l" ? -1 : 1) * 1.2}deg) scale(${0.92 + 0.08 * k})`, opacity: k * out,
    background: CREAM, border: `6px solid ${INKC}`, boxShadow: `10px 10px 0 ${INKC}`, padding: big ? "18px 40px 22px" : "12px 30px 16px", fontFamily: "Anton, sans-serif", color: INKC }}>{children}</div>;
};
export const Caption: React.FC<{ T: number; a: number; b: number; text: string; sub?: string; pos: Pos; big?: boolean }> = ({ text, sub, big, ...p }) => (
  <Box {...p} big={big}><div style={{ fontSize: big ? 96 : 64, lineHeight: 1.05, letterSpacing: 1 }}>{text}</div>{sub ? <div style={{ fontSize: 34, marginTop: 6, color: "#5a2a1a" }}>{sub}</div> : null}</Box>
);
export const Counter: React.FC<{ T: number; a: number; b: number; until: number; from: number; to: number; unit: string; prefix?: string; decimals?: number; pos: Pos; sub?: string; plain?: boolean }> =
  ({ T, a, b, until, from, to, unit, prefix = "", decimals = 0, pos, sub, plain = false }) => {
    const v = from + (to - from) * ease(interpolate(T, [a, b], [0, 1], cl));
    const txt = decimals ? (v >= to - 0.001 && to === 2.5 ? "2½" : v.toFixed(decimals)) : (plain ? String(Math.round(v)) : Math.round(v).toLocaleString("en-US"));
    return <Box T={T} a={a - 0.1} b={until} pos={pos}><div style={{ fontSize: 72, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{prefix}{txt}{unit}</div>{sub ? <div style={{ fontSize: 34, marginTop: 6, color: "#5a2a1a" }}>{sub}</div> : null}</Box>;
  };
export const ChapterCard: React.FC<{ T: number; a: number; b: number; num: string; title: string }> = ({ T, a, b, num, title }) => {
  if (T < a - 0.3 || T > b) return null;
  const k = ease(interpolate(T, [a, a + 0.4], [0, 1], cl)); const out = interpolate(T, [b - 0.35, b], [1, 0], cl);
  const words = title.split(" "); const shown = Math.floor(interpolate(T, [a + 1.6, a + 3.0], [0, words.length], cl));
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
    <div style={{ fontFamily: "Anton, sans-serif", fontSize: 300, color: GOLD, WebkitTextStroke: `10px ${INKC}`, paintOrder: "stroke fill", transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k, textShadow: `14px 14px 0 ${INKC}`, lineHeight: 1 }}>{num}</div>
    <div style={{ marginTop: 30, background: CREAM, border: `6px solid ${INKC}`, boxShadow: `12px 12px 0 ${INKC}`, padding: "14px 40px 18px", fontFamily: "Anton, sans-serif", fontSize: 76, color: INKC, opacity: shown ? 1 : 0, minWidth: 200 }}>
      {words.map((w, i) => <span key={i} style={{ opacity: i < shown ? 1 : 0 }}>{w}{i < words.length - 1 ? " " : ""}</span>)}
    </div>
  </AbsoluteFill>;
};
export const TwistCard: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  if (T < a || T > b) return null;
  const k = ease(interpolate(T, [a, a + 0.25], [0, 1], cl));
  const rays = Array.from({ length: 18 }, (_, i) => i);
  return <AbsoluteFill style={{ background: "#0b0b0b", alignItems: "center", justifyContent: "center" }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>{rays.map((i) => { const a0 = (i / 18) * Math.PI * 2 + T * 0.2, a1 = a0 + 0.12; return <path key={i} d={`M960 540 L${960 + 1400 * Math.cos(a0)} ${540 + 1400 * Math.sin(a0)} L${960 + 1400 * Math.cos(a1)} ${540 + 1400 * Math.sin(a1)} Z`} fill="#1d1a10" />; })}</svg>
    <div style={{ fontFamily: "Anton, sans-serif", fontSize: 170, color: GOLD, WebkitTextStroke: `9px ${INKC}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 #000`, transform: `scale(${0.5 + 0.5 * k}) rotate(-4deg)` }}>BUT HERE'S THE TWIST</div>
  </AbsoluteFill>;
};
export const InkWipe: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  const u = T - at; if (u < -0.32 || u > 0.32) return null;
  const k = 1 - Math.abs(u) / 0.32; const r = 1400 * ease(Math.min(1, k * 1.6));
  return <AbsoluteFill>
    <svg width={1920} height={1080}><defs><filter id="iw"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={Math.round(at)} /><feDisplacementMap in="SourceGraphic" scale={160} /></filter></defs>
      <g filter="url(#iw)">{[[700, 460, 1], [1250, 620, 0.85], [960, 540, 1.1]].map(([x, y, s], i) => <circle key={i} cx={x} cy={y} r={r * s} fill={INKC} />)}</g></svg>
  </AbsoluteFill>;
};
/** a real quote, set big on a cream comic panel, words appearing in time with the narrator */
export const QuoteCard: React.FC<{ T: number; a: number; b: number; text: string; who: string }> = ({ T, a, b, text, who }) => {
  if (T < a || T > b) return null;
  const k = ease(interpolate(T, [a, a + 0.3], [0, 1], cl)); const out = interpolate(T, [b - 0.3, b], [1, 0], cl);
  const words = text.split(" "); const shown = interpolate(T, [a + 0.2, b - 1.2], [0, words.length], cl);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
    <div style={{ width: 1300, background: CREAM, border: `7px solid ${INKC}`, boxShadow: `16px 16px 0 ${INKC}`, padding: "50px 70px 44px", transform: `scale(${0.9 + 0.1 * k}) rotate(-1deg)`, opacity: k, fontFamily: "Anton, sans-serif", color: INKC }}>
      <div style={{ fontSize: 180, lineHeight: 0.6, color: GOLD, WebkitTextStroke: `6px ${INKC}`, paintOrder: "stroke fill" }}>“</div>
      <div style={{ fontSize: 84, lineHeight: 1.12 }}>{words.map((w, i) => <span key={i} style={{ opacity: i < shown ? 1 : 0.12 }}>{w} </span>)}</div>
      <div style={{ fontSize: 44, marginTop: 20, color: "#5a2a1a" }}>— {who}</div>
    </div>
  </AbsoluteFill>;
};
