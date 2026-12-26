// Shared building blocks for the Missed Signs Petito video (PT.tsx = cold open to sign one, PT2.tsx = sign two to the end).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { CREAM, NARROW, RED, SANS, TYPE, clamp, ramp } from "../Mix";
import { FPS } from "../Sample";
import { at, kw } from "./cue";

export type P = { t: number; a: number; b: number };
export const NIGHT = "#0B0E13", PINK = "#F0B8A8";
export const A = (w: string, after: number) => {
  for (const alt of w.split("|")) { try { return at(alt, after); } catch { /* next spelling */ } }
  throw new Error(`cue not found: "${w}" after ${after}`);
};
export const ph = (f: string) => `petito/photos/${f}`;

// ---------- building blocks ----------
export const Vig: React.FC<{ o?: number }> = ({ o = 0.7 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${o}) 100%)`, pointerEvents: "none" }} />;
export const Bars: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 110 * p, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 1920, height: 110 * p, background: "#000" }} />
  </>
);
// stock footage, graded cold and cinematic, with a slow push
export const Foot: React.FC<{ t: number; a: number; src: string; from?: number; z0?: number; z1?: number; dur?: number; grade?: string; x?: number; y?: number }> =
  ({ t, a, src, from = 0, z0 = 1.04, z1 = 1.16, dur = 7, grade = "saturate(0.72) contrast(1.12) brightness(0.78) hue-rotate(-6deg)", x = 0, y = 0 }) => {
    const k = clamp((t - a) / dur);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo src={staticFile(`petito/stock/${src}.mp4`)} muted startFrom={Math.round(from * FPS)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: grade, transform: `scale(${z0 + (z1 - z0) * k}) translate(${x * k}px, ${y * k}px)` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,14,24,0.35), rgba(8,10,14,0.05) 40%, rgba(10,6,4,0.35))", mixBlendMode: "multiply" }} />
      </AbsoluteFill>
    );
  };
// a hand-drawn red marker loop that draws itself
export const Loop: React.FC<{ t: number; a: number; cx: number; cy: number; rx: number; ry: number; w?: number; rot?: number; d?: number; c?: string }> =
  ({ t, a, cx, cy, rx, ry, w = 10, rot = -6, d = 0.45, c = RED }) => {
    if (t < a) return null;
    const p = ramp(t, a, a + d);
    return (
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
        <g transform={`rotate(${rot} ${cx} ${cy})`} fill="none" stroke={c} strokeLinecap="round" strokeWidth={w}>
          <path pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 0 10px rgba(255,60,40,0.55))" }}
            d={`M ${cx + rx * 0.55} ${cy - ry * 1.02} C ${cx + rx * 1.15} ${cy - ry * 0.7}, ${cx + rx * 1.08} ${cy + ry * 0.95}, ${cx} ${cy + ry}
            C ${cx - rx * 1.1} ${cy + ry * 0.98}, ${cx - rx * 1.06} ${cy - ry * 1.0}, ${cx + rx * 0.05} ${cy - ry * 1.02}
            C ${cx + rx * 0.45} ${cy - ry * 1.03}, ${cx + rx * 0.8} ${cy - ry * 0.9}, ${cx + rx * 0.92} ${cy - ry * 0.62}`} />
        </g>
      </svg>
    );
  };
// a typewriter label on a dark strip with a red edge
export const Tag: React.FC<{ t: number; a: number; text: string; x: number; y: number; size?: number; sub?: string; align?: "l" | "r" }> = ({ t, a, text, x, y, size = 30, sub, align = "l" }) => {
  if (t < a) return null;
  const n = Math.floor((t - a) * 34);
  return (
    <div style={{ position: "absolute", left: align === "l" ? x : undefined, right: align === "r" ? 1920 - x : undefined, top: y, textAlign: align === "l" ? "left" : "right" }}>
      <div style={{ display: "inline-block", fontFamily: TYPE, fontWeight: 700, fontSize: size, color: CREAM, background: "rgba(8,10,14,0.8)", padding: "5px 14px", borderLeft: `5px solid ${RED}`, whiteSpace: "pre" }}>
        {text.slice(0, n)}<span style={{ opacity: n < text.length ? 1 : 0 }}>▌</span>
      </div>
      {sub && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size * 0.62, letterSpacing: "0.22em", color: PINK, marginTop: 8, opacity: ramp(t, a + 0.4, a + 0.8) }}>{sub}</div>}
    </div>
  );
};
// words that rise in, one by one, on their spoken time
export const Say: React.FC<{ t: number; text: string; after: number; style?: React.CSSProperties; hi?: string[]; hc?: string }> = ({ t, text, after, style, hi = [], hc = RED }) => (
  <div style={style}>
    {kw(text, after).map(([s, a0], i) => {
      const p = ramp(t, a0 - 0.05, a0 + 0.25), h = hi.some((x) => s.toLowerCase().replace(/[^a-z0-9]/g, "") === x);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 6}px)`, marginRight: "0.24em", color: h ? hc : undefined }}>{s}</span>;
    })}
  </div>
);
// a real photo on a card, floating in depth: it tilts in from the dark and settles, then drifts
export const Photo3D: React.FC<{ t: number; a: number; src: string; x: number; y: number; w: number; h: number; rot?: number; ry?: number; pos?: string; bw?: boolean; z?: number; out?: number; children?: React.ReactNode }> =
  ({ t, a, src, x, y, w, h, rot = -2, ry = 18, pos = "50% 35%", bw, z = 0, out = 1e9, children }) => {
    if (t < a) return null;
    const p = ramp(t, a, a + 0.7), o = 1 - ramp(t, out, out + 0.3), drift = (t - a) * 6;
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1400, opacity: clamp((t - a) / 0.15) * o }}>
        <div style={{ width: w, height: h, transform: `translateZ(${z + (1 - p) * -300}px) rotateY(${(1 - p) * ry}deg) rotateZ(${rot + (1 - p) * 4}deg) translateY(${-drift}px)`, background: "#F4F1EA", padding: 14, boxSizing: "border-box",
          boxShadow: "0 40px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)" }}>
          <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
            <Img src={staticFile(ph(src))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: bw ? "grayscale(1) contrast(1.15)" : "contrast(1.04) saturate(0.92)", transform: `scale(${1.08 - 0.06 * clamp((t - a) / 6)})` }} />
            <AbsoluteFill style={{ background: "linear-gradient(130deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 40%)" }} />
          </div>
          {children}
        </div>
      </div>
    );
  };
// a phone on a lit stage: glow, dot grid, long soft shadow, a 3D tilt that settles
export const Phone: React.FC<{ t: number; a: number; x?: number; y?: number; s?: number; children: React.ReactNode; tilt?: number }> = ({ t, a, x = 960, y = 560, s = 1, children, tilt = 24 }) => {
  const p = ramp(t, a, a + 0.9);
  return (
    <div style={{ position: "absolute", left: x - 230 * s, top: y - 470 * s, width: 460 * s, height: 940 * s, perspective: 1800 }}>
      <div style={{ width: "100%", height: "100%", transform: `rotateX(${(1 - p) * tilt}deg) rotateY(${(1 - p) * -tilt}deg) translateY(${(1 - p) * 120}px) rotateZ(${(1 - p) * 4 - 1}deg)`, opacity: clamp((t - a) / 0.2) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 70 * s, background: "#0D0F13", boxShadow: `0 ${60 * s}px ${120 * s}px rgba(0,0,0,0.75), 0 0 0 ${3 * s}px #2B2F36, inset 0 0 0 ${2 * s}px #444A53` }} />
        <div style={{ position: "absolute", left: 18 * s, top: 18 * s, right: 18 * s, bottom: 18 * s, borderRadius: 54 * s, overflow: "hidden", background: "#0F1217" }}>{children}</div>
        <div style={{ position: "absolute", left: "50%", top: 34 * s, width: 120 * s, height: 34 * s, marginLeft: -60 * s, borderRadius: 20 * s, background: "#000" }} />
      </div>
    </div>
  );
};
export const StageBg: React.FC<{ c?: string }> = ({ c = "rgba(200,60,40,0.22)" }) => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.6px)", backgroundSize: "34px 34px", maskImage: "radial-gradient(ellipse at 50% 50%, #000 20%, transparent 70%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 20%, transparent 70%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 52%, ${c}, rgba(0,0,0,0) 55%)` }} />
  </AbsoluteFill>
);
export const Black: React.FC = () => <AbsoluteFill style={{ background: "#050608" }} />;
export const shakeAt = (t: number, a: number, amt = 12) => (t >= a && t < a + 0.3 ? Math.sin((t - a) * 80) * amt * (1 - (t - a) / 0.3) : 0);
export const Flash: React.FC<{ t: number; a: number; d?: number; c?: string }> = ({ t, a, d = 0.25, c = "#fff" }) =>
  t >= a && t < a + d ? <AbsoluteFill style={{ background: c, opacity: 1 - (t - a) / d, mixBlendMode: "screen" }} /> : null;
// light leak: a warm film burn that sweeps across at a cut
export const Leak: React.FC<{ t: number; a: number; d?: number }> = ({ t, a, d = 0.8 }) => {
  if (t < a || t > a + d) return null;
  const k = (t - a) / d;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${-20 + 140 * k}% 40%, rgba(255,140,60,${0.7 * Math.sin(k * Math.PI)}), rgba(255,60,30,0) 45%)`, mixBlendMode: "screen" }} />;
};
// glitch: RGB split and slice offsets for a few frames
export const Glitch: React.FC<{ t: number; a: number; d?: number; children: React.ReactNode }> = ({ t, a, d = 0.22, children }) => {
  const g = t >= a && t < a + d;
  if (!g) return <>{children}</>;
  const k = Math.floor((t - a) * 48);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${(k % 3) * 14 - 14}px)`, filter: "drop-shadow(8px 0 0 rgba(255,0,40,0.7)) drop-shadow(-8px 0 0 rgba(0,220,255,0.6))" }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${20 + (k * 17) % 60}%, rgba(255,255,255,0.14) ${21 + (k * 17) % 60}%, transparent ${24 + (k * 17) % 60}%)` }} />
    </AbsoluteFill>
  );
};
export const Big: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 0, width: 1920, textAlign: "center", fontFamily: NARROW, color: CREAM, lineHeight: 1.0, ...style }}>{children}</div>
);

// ---------- the sign counter (series signature) ----------
export const ICONS: string[] = ["phone", "cam", "fork", "text", "thumb", "pin", "van"];
export const Icon: React.FC<{ k: string; s?: number; c?: string }> = ({ k, s = 60, c = CREAM }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={s} height={s} viewBox="0 0 64 64">
      {k === "phone" && <path {...st} d="M18 10l8 2 3 10-5 4c3 7 7 11 14 14l4-5 10 3 2 8c-1 4-5 7-9 6C27 49 15 37 12 19c-1-4 2-8 6-9z" />}
      {k === "cam" && <><rect {...st} x="8" y="18" width="36" height="28" rx="4" /><path {...st} d="M44 27l12-7v24l-12-7z" /><circle cx="17" cy="26" r="3.5" fill={RED} /></>}
      {k === "fork" && <><path {...st} d="M20 8v18c0 4 3 6 6 6v24M14 8v14M26 8v14" /><path {...st} d="M44 8c-6 4-7 14-7 22h7v26" /></>}
      {k === "text" && <><path {...st} d="M10 14h44v28H30l-12 10v-10h-8z" /><path {...st} d="M18 24h28M18 32h18" /></>}
      {k === "thumb" && <path {...st} d="M22 56V30l8-18c4 0 6 3 5 7l-2 9h15c4 0 6 3 5 7l-4 16c-1 3-3 5-6 5z M10 30h12v26H10z" />}
      {k === "pin" && <><path {...st} d="M32 58S14 38 14 25a18 18 0 0136 0c0 13-18 33-18 33z" /><circle {...st} cx="32" cy="25" r="6" /></>}
      {k === "van" && <><path {...st} d="M6 42V20h34l10 10h8v12z" /><circle {...st} cx="18" cy="44" r="5" /><circle {...st} cx="46" cy="44" r="5" /></>}
    </svg>
  );
};
export const Counter: React.FC<{ t: number; show: number; found: number[] }> = ({ t, show, found }) => {
  if (t < show) return null;
  const p = ramp(t, show, show + 0.6), n = found.filter((f) => t >= f).length;
  return (
    <div style={{ position: "absolute", right: 56, top: 46, opacity: p, transform: `translateY(${(1 - p) * -20}px)`, textAlign: "right" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: "0.32em", color: PINK }}>MISSED SIGNS <span style={{ color: CREAM }}>{n}/7</span></div>
      <div style={{ display: "flex", gap: 12, marginTop: 10, justifyContent: "flex-end" }}>
        {Array.from({ length: 7 }, (_, i) => {
          const f = found[i] ?? 1e9, q = ramp(t, f, f + 0.4);
          return (
            <div key={i} style={{ width: 30, height: 30, borderRadius: 15, border: `2px solid rgba(246,240,226,${0.35 + 0.65 * q})`, background: q > 0 ? `rgba(198,43,30,${0.9 * q})` : "rgba(0,0,0,0.3)", transform: `scale(${1 + 0.4 * Math.sin(q * Math.PI)})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 14, color: CREAM }}>{i + 1}</div>
          );
        })}
      </div>
    </div>
  );
};

// chapter card, e.g. "THE DREAM TRIP"
export const Chapter: React.FC<{ t: number; a: number; n: string; title: string }> = ({ t, a, n, title }) => {
  if (t < a || t > a + 1.6) return null;
  const p = ramp(t, a, a + 0.35), o = 1 - ramp(t, a + 1.25, a + 1.6);
  return (
    <AbsoluteFill style={{ background: `rgba(5,6,8,${0.92 * o})`, alignItems: "center", justifyContent: "center", opacity: o }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.5em", color: PINK, opacity: p }}>{n}</div>
      <div style={{ fontFamily: NARROW, fontSize: 150, color: CREAM, marginTop: 16, letterSpacing: `${0.12 - 0.12 * p}em`, opacity: p }}>{title}</div>
      <div style={{ width: 600 * p, height: 3, background: RED, marginTop: 22 }} />
    </AbsoluteFill>
  );
};
