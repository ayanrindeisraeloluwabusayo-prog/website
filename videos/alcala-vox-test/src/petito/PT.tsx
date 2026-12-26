// Missed Signs, episode 2 (Gabby Petito): the 2-minute preview (cold open, "The dream trip", "Sign one").
// The upgraded look (25 Dec 2026, owner: "more crazy, more creative, nothing but the best"): a night palette instead of paper,
// a real 3D road-trip map with a driving van, a sign counter that fills as the story goes, real photos floating in depth,
// phone screens on a lit stage, film-camera viewfinders, kinetic serif type, and graded stock footage, cutting every few seconds.
// Every scene starts on a spoken line (S) and its pieces land on spoken words (A), from pt/voice.wav.words.json.
// Photos (news-published, used for commentary) and footage sources: videos/missed-signs-petito/CREDITS.md.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { CREAM, Grain, NARROW, RED, SANS, SERIF, TYPE, clamp, inout, pop, ramp } from "../Mix";
import { FPS } from "../Sample";
import { S, SS, at, kw } from "./cue";
import { CK, Map3D, PL, uAt } from "./Map3D";

const END = SS[SS.length - 1].end;
export const PT_FRAMES = Math.ceil((END + 3.2) * FPS);
type P = { t: number; a: number; b: number };
const NIGHT = "#0B0E13", PINK = "#F0B8A8";
const A = (w: string, after: number) => {
  for (const alt of w.split("|")) { try { return at(alt, after); } catch { /* next spelling */ } }
  throw new Error(`cue not found: "${w}" after ${after}`);
};
const ph = (f: string) => `petito/photos/${f}`;

// ---------- building blocks ----------
const Vig: React.FC<{ o?: number }> = ({ o = 0.7 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${o}) 100%)`, pointerEvents: "none" }} />;
const Bars: React.FC<{ p?: number }> = ({ p = 1 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 110 * p, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 1920, height: 110 * p, background: "#000" }} />
  </>
);
// stock footage, graded cold and cinematic, with a slow push
const Foot: React.FC<{ t: number; a: number; src: string; from?: number; z0?: number; z1?: number; dur?: number; grade?: string; x?: number; y?: number }> =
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
const Loop: React.FC<{ t: number; a: number; cx: number; cy: number; rx: number; ry: number; w?: number; rot?: number; d?: number; c?: string }> =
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
const Tag: React.FC<{ t: number; a: number; text: string; x: number; y: number; size?: number; sub?: string; align?: "l" | "r" }> = ({ t, a, text, x, y, size = 30, sub, align = "l" }) => {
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
const Say: React.FC<{ t: number; text: string; after: number; style?: React.CSSProperties; hi?: string[]; hc?: string }> = ({ t, text, after, style, hi = [], hc = RED }) => (
  <div style={style}>
    {kw(text, after).map(([s, a0], i) => {
      const p = ramp(t, a0 - 0.05, a0 + 0.25), h = hi.some((x) => s.toLowerCase().replace(/[^a-z0-9]/g, "") === x);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 6}px)`, marginRight: "0.24em", color: h ? hc : undefined }}>{s}</span>;
    })}
  </div>
);
// a real photo on a card, floating in depth: it tilts in from the dark and settles, then drifts
const Photo3D: React.FC<{ t: number; a: number; src: string; x: number; y: number; w: number; h: number; rot?: number; ry?: number; pos?: string; bw?: boolean; z?: number; out?: number; children?: React.ReactNode }> =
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
const Phone: React.FC<{ t: number; a: number; x?: number; y?: number; s?: number; children: React.ReactNode; tilt?: number }> = ({ t, a, x = 960, y = 560, s = 1, children, tilt = 24 }) => {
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
const StageBg: React.FC<{ c?: string }> = ({ c = "rgba(200,60,40,0.22)" }) => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.6px)", backgroundSize: "34px 34px", maskImage: "radial-gradient(ellipse at 50% 50%, #000 20%, transparent 70%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 20%, transparent 70%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 52%, ${c}, rgba(0,0,0,0) 55%)` }} />
  </AbsoluteFill>
);
const Black: React.FC = () => <AbsoluteFill style={{ background: "#050608" }} />;
const shakeAt = (t: number, a: number, amt = 12) => (t >= a && t < a + 0.3 ? Math.sin((t - a) * 80) * amt * (1 - (t - a) / 0.3) : 0);
const Flash: React.FC<{ t: number; a: number; d?: number; c?: string }> = ({ t, a, d = 0.25, c = "#fff" }) =>
  t >= a && t < a + d ? <AbsoluteFill style={{ background: c, opacity: 1 - (t - a) / d, mixBlendMode: "screen" }} /> : null;
// light leak: a warm film burn that sweeps across at a cut
const Leak: React.FC<{ t: number; a: number; d?: number }> = ({ t, a, d = 0.8 }) => {
  if (t < a || t > a + d) return null;
  const k = (t - a) / d;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${-20 + 140 * k}% 40%, rgba(255,140,60,${0.7 * Math.sin(k * Math.PI)}), rgba(255,60,30,0) 45%)`, mixBlendMode: "screen" }} />;
};
// glitch: RGB split and slice offsets for a few frames
const Glitch: React.FC<{ t: number; a: number; d?: number; children: React.ReactNode }> = ({ t, a, d = 0.22, children }) => {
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
const Big: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 0, width: 1920, textAlign: "center", fontFamily: NARROW, color: CREAM, lineHeight: 1.0, ...style }}>{children}</div>
);

// ---------- the sign counter (series signature) ----------
const ICONS: string[] = ["phone", "cam", "fork", "text", "thumb", "pin", "van"];
const Icon: React.FC<{ k: string; s?: number; c?: string }> = ({ k, s = 60, c = CREAM }) => {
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
const Counter: React.FC<{ t: number; show: number; found: number[] }> = ({ t, show, found }) => {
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

// ================= COLD OPEN =================
// "September 19th, 2021. Wyoming."
const C1: React.FC<P> = ({ t, a }) => {
  const w = A("Wyoming", a);
  return (
    <AbsoluteFill>
      <Black />
      <div style={{ opacity: 0.55 * ramp(t, a, a + 2.5) }}><Foot t={t} a={a} src="moon_branches" z0={1.15} z1={1.05} dur={6} /></div>
      <Vig o={0.9} />
      <Tag t={t} a={a + 0.1} text="SEPTEMBER 19, 2021" x={160} y={420} size={44} />
      {t >= w && <Big style={{ top: 500, fontSize: 260, letterSpacing: `${0.3 - 0.22 * ramp(t, w, w + 1.4)}em`, opacity: ramp(t, w, w + 0.5), filter: `blur(${(1 - ramp(t, w, w + 0.5)) * 12}px)` }}>WYOMING</Big>}
    </AbsoluteFill>
  );
};
// "Search teams are walking through a campsite at the edge of Grand Teton National Park, a place called Spread Creek."
const C2: React.FC<P> = ({ t, a }) => {
  const gt = A("Grand Teton", a), sc = A("Spread Creek", a);
  const [x, , z] = PL("SPREAD CREEK, WY");
  const cams: CK[] = [[gt - 0.3, 0.5, 4.6, 3.0, -0.6, 0, -0.3], [sc + 0.2, x + 0.5, 1.0, z + 1.2, x, 0, z], [sc + 3, x + 0.36, 0.7, z + 0.85, x, 0, z]];
  return (
    <AbsoluteFill>
      {t < gt ? (
        <AbsoluteFill>
          <Foot t={t} a={a} src="flashlight2" z0={1.1} z1={1.22} dur={4} grade="saturate(0.6) contrast(1.25) brightness(1.15)" />
          <Bars />
          <Tag t={t} a={A("campsite", a)} text="SEARCH TEAMS" x={150} y={810} size={30} sub="SEPTEMBER 19, 2021" />
        </AbsoluteFill>
      ) : (
        <Glitch t={t} a={gt} d={0.18}>
          <Map3D t={t} cams={cams} pins={[{ name: "SPREAD CREEK, WY", a: sc - 0.1, label: "SPREAD CREEK", sub: "GRAND TETON · WYOMING" }]} hi={["Wyoming"]} hiA={ramp(t, gt, gt + 1)} />
        </Glitch>
      )}
    </AbsoluteFill>
  );
};
// "And there, a few weeks too late, they find her."
const C3: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Foot t={t} a={a} src="wy_valley" z0={1.05} z1={1.28} dur={b - a + 1} grade="saturate(0.45) contrast(1.2) brightness(0.55)" />
    <Bars />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.85 * ramp(t, A("find her", a), b - 0.05)})` }} />
    <Say t={t} text="a few weeks too late" after={a} style={{ position: "absolute", left: 0, width: 1920, top: 470, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: CREAM, opacity: 1 - ramp(t, A("they find", a), A("find her", a) + 0.3) }} />
  </AbsoluteFill>
);
// "Gabby Petito. Twenty-two years old."
const C4: React.FC<P> = ({ t, a }) => {
  const tw = A("Twenty-two", a);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(240,180,150,0.16)" />
      <Photo3D t={t} a={a} src="ig-6.jpg" x={250} y={150} w={640} h={780} rot={-3} pos="50% 30%" />
      <div style={{ position: "absolute", left: 990, top: 360 }}>
        <Say t={t} text="Gabby Petito." after={a} style={{ fontFamily: NARROW, fontSize: 190, color: CREAM, lineHeight: 0.95 }} />
        {t >= tw && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 52, color: PINK, marginTop: 24, opacity: ramp(t, tw, tw + 0.3) }}>22 YEARS OLD</div>}
      </div>
      <Leak t={t} a={a - 0.1} />
    </AbsoluteFill>
  );
};
// "By then, millions of people knew her face. Her disappearance had taken over the internet."
const FACES = ["ig-6.jpg", "ig-2.jpg", "ig-3.jpg", "ig-5.jpg", "ig-1.jpg", "ig-4.jpg", "ig-7.jpg", "nbc-gabby-petito.jpg"];
const C5: React.FC<P> = ({ t, a, b }) => {
  const mil = A("millions", a), dis = A("disappearance", a);
  const zoom = 3.2 - 2.45 * inout(clamp((t - mil + 0.3) / 2.6));
  const cols = 26, rows = 15;
  return (
    <AbsoluteFill style={{ background: "#07090C", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 960, top: 540, width: cols * 150, height: rows * 150, transform: `translate(-50%,-50%) scale(${zoom}) rotate(-4deg)` }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols), d = Math.hypot(c - cols / 2, r - rows / 2);
          const show = mil - 0.4 + d * 0.11;
          if (t < show) return null;
          const p = ramp(t, show, show + 0.3);
          return (
            <div key={i} style={{ position: "absolute", left: c * 150 + 6, top: r * 150 + 6, width: 138, height: 138, opacity: p * (0.55 + 0.45 * ((i * 37) % 7) / 6), transform: `scale(${0.6 + 0.4 * p})`, overflow: "hidden", borderRadius: 6 }}>
              <Img src={staticFile(ph(FACES[(i * 5) % FACES.length]))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "grayscale(0.5) contrast(1.1) brightness(0.8)" }} />
            </div>
          );
        })}
      </div>
      <Vig o={0.85} />
      <Big style={{ top: 420, fontSize: 210, opacity: ramp(t, mil, mil + 0.3) * (1 - ramp(t, dis - 0.3, dis)), textShadow: "0 10px 40px rgba(0,0,0,0.9)" }}>millions</Big>
      {t >= dis && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 460, top: 400, width: 1000, height: 110, borderRadius: 55, background: "rgba(246,240,226,0.95)", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", opacity: ramp(t, dis, dis + 0.3), transform: `scale(${0.9 + 0.1 * ramp(t, dis, dis + 0.3)})`, display: "flex", alignItems: "center", paddingLeft: 50, boxSizing: "border-box" }}>
            <svg width={44} height={44} viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" stroke="#333" strokeWidth="2.4" fill="none" /><path d="M15 15l6 6" stroke="#333" strokeWidth="2.4" strokeLinecap="round" /></svg>
            <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 52, color: "#1A1A1A", marginLeft: 26 }}>{"gabby petito".slice(0, Math.floor((t - dis - 0.2) * 16))}</span>
          </div>
          {["missing", "update", "van", "where is"].map((s, i) => {
            const q = ramp(t, dis + 1.0 + i * 0.18, dis + 1.3 + i * 0.18);
            return <div key={s} style={{ position: "absolute", left: 520, top: 530 + i * 72, opacity: q, transform: `translateY(${(1 - q) * 20}px)`, fontFamily: SANS, fontSize: 40, color: CREAM }}><span style={{ opacity: 0.6 }}>gabby petito </span><b>{s}</b></div>;
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
// "Strangers were studying her videos frame by frame, looking for clues."
const C6: React.FC<P> = ({ t, a, b }) => {
  const fr = A("frame by frame", a), cl = A("clues", a);
  const slide = (t - a) * 160;
  return (
    <AbsoluteFill style={{ background: "#08090C" }}>
      <div style={{ position: "absolute", left: 0, top: 300, width: 1920, height: 420, background: "#111", borderTop: "2px solid #222", borderBottom: "2px solid #222" }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: i * 520 - slide % 520 - 200, top: 30, width: 480, height: 360, overflow: "hidden", border: "3px solid #2A2A2A" }}>
            <Img src={staticFile(ph(FACES[(i + Math.floor(slide / 520)) % FACES.length]))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "grayscale(0.25) contrast(1.1) brightness(0.85)" }} />
          </div>
        ))}
        {Array.from({ length: 40 }, (_, i) => <div key={"h" + i} style={{ position: "absolute", left: i * 52 - (slide % 52), top: 6, width: 26, height: 14, borderRadius: 3, background: "#000" }} />)}
        {Array.from({ length: 40 }, (_, i) => <div key={"g" + i} style={{ position: "absolute", left: i * 52 - (slide % 52), bottom: 6, width: 26, height: 14, borderRadius: 3, background: "#000" }} />)}
      </div>
      {/* scrub bar */}
      <div style={{ position: "absolute", left: 260, top: 800, width: 1400, height: 6, background: "#333", borderRadius: 3 }}>
        <div style={{ width: `${20 + 60 * clamp((t - a) / (b - a))}%`, height: "100%", background: RED, borderRadius: 3 }} />
      </div>
      <div style={{ position: "absolute", left: 260, top: 830, fontFamily: TYPE, fontSize: 30, color: PINK }}>FRAME {String(Math.floor(400 + (t - a) * 24)).padStart(5, "0")}</div>
      {t >= fr && <Loop t={t} a={fr + 0.2} cx={1000} cy={510} rx={190} ry={150} w={9} />}
      {t >= cl && <Tag t={t} a={cl} text="LOOKING FOR CLUES" x={1220} y={830} size={30} />}
      <Vig o={0.8} />
    </AbsoluteFill>
  );
};
// "But here's what most of them missed."
const C7: React.FC<P> = ({ t, a }) => {
  const m = A("missed", a);
  return (
    <AbsoluteFill>
      <Black />
      <Say t={t} text="what most of them" after={a} style={{ position: "absolute", left: 0, width: 1920, top: 380, textAlign: "center", fontFamily: SERIF, fontSize: 80, color: "rgba(246,240,226,0.75)" }} />
      {t >= m && <Big style={{ top: 480, fontSize: 250, color: CREAM, transform: `scale(${pop(t, m, 0.4)})` }}>missed</Big>}
      {t >= m && <Loop t={t} a={m + 0.25} cx={960} cy={600} rx={390} ry={150} w={12} />}
    </AbsoluteFill>
  );
};
// "Before that day, there were signs. Seven of them."
const C8: React.FC<P> = ({ t, a }) => {
  const sg = A("signs", a), sv = A("Seven", a);
  return (
    <AbsoluteFill>
      <StageBg />
      {t < sv && <Say t={t} text="Before that day, there were signs." after={a} hi={["signs"]} style={{ position: "absolute", left: 0, width: 1920, top: 460, textAlign: "center", fontFamily: NARROW, fontSize: 130, color: CREAM }} />}
      {t >= sv && <Big style={{ top: 200, fontSize: 460, color: RED, transform: `scale(${pop(t, sv, 0.4)})`, textShadow: "0 0 60px rgba(255,60,40,0.5)" }}>7</Big>}
      {t >= sv && Array.from({ length: 7 }, (_, i) => {
        const q = ramp(t, sv + 0.25 + i * 0.09, sv + 0.5 + i * 0.09);
        return <div key={i} style={{ position: "absolute", left: 960 - 3 * 150 + i * 150 - 50, top: 760, width: 100, height: 100, borderRadius: 50, border: `4px solid ${CREAM}`, opacity: q, transform: `scale(${0.5 + 0.5 * q})` }} />;
      })}
      {t >= sg && t < sv && <Loop t={t} a={sg + 0.2} cx={1330} cy={530} rx={170} ry={95} w={10} />}
    </AbsoluteFill>
  );
};
// "One was a phone call to the police." / "One was caught on a police camera." / "One was a fight in a restaurant."
const Cards: React.FC<{ t: number; tm: number[]; labels: string[] }> = ({ t, tm, labels }) => (
  <AbsoluteFill>
    <StageBg />
    {Array.from({ length: 7 }, (_, i) => {
      const live = i < tm.length && t >= tm[i];
      const p = live ? ramp(t, tm[i], tm[i] + 0.5) : 0;
      const x = 960 - 3 * 240 + i * 240;
      return (
        <div key={i} style={{ position: "absolute", left: x - 100, top: 300 - 40 * p, width: 200, height: 270, borderRadius: 18, background: live ? `rgba(198,43,30,${0.15 + 0.75 * p})` : "rgba(255,255,255,0.04)", border: `2px solid rgba(246,240,226,${live ? 0.9 : 0.2})`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * p})`, boxShadow: live ? "0 30px 60px rgba(0,0,0,0.6)" : "none" }}>
          <div style={{ opacity: live ? 1 : 0.25 }}><Icon k={i < tm.length ? ICONS[i] : "pin"} s={84} c={live ? CREAM : "rgba(246,240,226,0.3)"} /></div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: "0.2em", color: CREAM, marginTop: 16, opacity: live ? 1 : 0.3 }}>SIGN {i + 1}</div>
        </div>
      );
    })}
    {tm.map((m, i) => (i === tm.length - 1 && t >= m ? (
      <div key={i} style={{ position: "absolute", left: 0, width: 1920, top: 720, textAlign: "center", fontFamily: NARROW, fontSize: 104, color: CREAM, opacity: ramp(t, m, m + 0.3), transform: `translateY(${(1 - ramp(t, m, m + 0.3)) * 20}px)` }}>{labels[i]}</div>
    ) : null))}
  </AbsoluteFill>
);
const C9: React.FC<P> = ({ t, a }) => <Cards t={t} tm={[A("phone call", a)]} labels={["a phone call to the police"]} />;
const C10: React.FC<P> = ({ t, a }) => <Cards t={t} tm={[a - 10, A("police camera", a)]} labels={["", "caught on a police camera"]} />;
const C11: React.FC<P> = ({ t, a }) => <Cards t={t} tm={[a - 10, a - 10, A("restaurant", a)]} labels={["", "", "a fight in a restaurant"]} />;
// "And one was a single word in a text message, a name, that told her mother something was very wrong."
const C12: React.FC<P> = ({ t, a, b }) => {
  const tx = A("text message", a), nm = A("a name", a), wr = A("very wrong", a);
  const n = Math.floor(t * 20);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(40,90,200,0.18)" />
      <Phone t={t} a={a} x={1260} y={560} s={0.95}>
        <AbsoluteFill style={{ background: "#0F1217" }}>
          <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, color: CREAM }}>Gabby<div style={{ fontWeight: 400, fontSize: 18, opacity: 0.6, marginTop: 4 }}>August 27, 2021</div></div>
          {t >= tx && (
            <div style={{ position: "absolute", left: 30, top: 230, width: 330, padding: "20px 24px", borderRadius: 28, background: "#2A2E36", fontFamily: SANS, fontSize: 30, lineHeight: 1.3, color: CREAM, opacity: ramp(t, tx, tx + 0.25), transform: `scale(${0.85 + 0.15 * ramp(t, tx, tx + 0.25)})`, transformOrigin: "0 0" }}>
              Can you help <span style={{ background: t >= nm ? `rgba(198,43,30,${0.6 + 0.4 * (n % 2)})` : "#555", color: "transparent", borderRadius: 6, padding: "0 6px", filter: `blur(${n % 3}px)` }}>Stan</span>, I just keep getting his voicemails and missed calls
            </div>
          )}
        </AbsoluteFill>
      </Phone>
      <div style={{ position: "absolute", left: 160, top: 360, width: 760 }}>
        <Say t={t} text="a single word" after={a} style={{ fontFamily: NARROW, fontSize: 120, color: CREAM, lineHeight: 1.0 }} />
        {t >= nm && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: PINK, marginTop: 30, opacity: ramp(t, nm, nm + 0.3) }}>A NAME.</div>}
        {t >= wr && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: CREAM, marginTop: 30, opacity: ramp(t, wr, wr + 0.3) }}>her mother knew.</div>}
      </div>
      {t >= nm && <Loop t={t} a={nm + 0.1} cx={1196} cy={348} rx={92} ry={46} w={8} />}
    </AbsoluteFill>
  );
};
// "People saw these signs. Some of them even wrote them down."
const C13: React.FC<P> = ({ t, a }) => {
  const wr = A("wrote them down", a);
  const lines = ["AUG 12, 2021 · MOAB, UTAH", "911 CALL: MAN SEEN SLAPPING WOMAN", "WHITE VAN, FLORIDA PLATES", "", "COUPLE SEPARATED FOR THE NIGHT", "NO CHARGES"];
  return (
    <AbsoluteFill>
      <Foot t={t} a={a} src="police_bar" z0={1.2} z1={1.3} dur={5} grade="blur(14px) saturate(0.8) brightness(0.45)" />
      <div style={{ position: "absolute", left: 560, top: 140, width: 800, height: 860, background: "#EEE9DD", transform: `rotate(-2deg) translateY(${(1 - ramp(t, a, a + 0.6)) * 600}px)`, boxShadow: "0 50px 100px rgba(0,0,0,0.7)", padding: 60, boxSizing: "border-box" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: "#222", borderBottom: "3px solid #222", paddingBottom: 14 }}>CASE NOTES</div>
        {lines.map((l, i) => {
          const la = wr - 0.6 + i * 0.32;
          return <div key={i} style={{ fontFamily: TYPE, fontSize: 30, color: "#1A1A1A", marginTop: 22, minHeight: 30, whiteSpace: "pre" }}>{t >= la ? l.slice(0, Math.floor((t - la) * 40)) : ""}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
// "And still, nobody stopped what was coming."
const C14: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Foot t={t} a={a} src="desert_road" z0={1.02} z1={1.14} dur={b - a + 1} grade="saturate(0.6) contrast(1.15) brightness(0.62) sepia(0.15)" />
    <Bars />
    <Say t={t} text="nobody stopped what was coming." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 800, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: CREAM }} />
  </AbsoluteFill>
);
// "So let's count them together. And at the end, I'll ask you one question. Which sign would you have caught?"
const C15: React.FC<P> = ({ t, a }) => {
  const q = A("one question", a), wh = A("Which sign", a);
  const fly = ramp(t, a + 0.3, a + 1.4);
  return (
    <AbsoluteFill>
      <StageBg />
      {Array.from({ length: 7 }, (_, i) => {
        const x0 = 960 - 3 * 150 + i * 150, y0 = 540, x1 = 1920 - 56 - 30 - (6 - i) * 42 + 15, y1 = 46 + 28 + 15;
        const x = x0 + (x1 - x0) * fly, y = y0 + (y1 - y0) * fly, s = 100 - 70 * fly;
        return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s / 2, border: `${4 - 2 * fly}px solid ${CREAM}`, opacity: 1 - ramp(t, a + 1.3, a + 1.5) }} />;
      })}
      {t < wh && <Say t={t} text="let's count them together." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 640, textAlign: "center", fontFamily: NARROW, fontSize: 110, color: CREAM, opacity: 1 - ramp(t, q - 0.2, q) }} />}
      {t >= q && t < wh && <Say t={t} text="one question" after={a} style={{ position: "absolute", left: 0, width: 1920, top: 460, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 60, letterSpacing: "0.1em", color: PINK }} />}
      {t >= wh && (
        <AbsoluteFill>
          <Say t={t} text="Which sign would you have caught?" after={a} hi={["you"]} style={{ position: "absolute", left: 200, width: 1520, top: 380, textAlign: "center", fontFamily: NARROW, fontSize: 150, color: CREAM, lineHeight: 1.0 }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
// chapter card, e.g. "THE DREAM TRIP"
const Chapter: React.FC<{ t: number; a: number; n: string; title: string }> = ({ t, a, n, title }) => {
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

// ================= CHAPTER 1: THE DREAM TRIP =================
// "Gabby grew up on Long Island, New York."
const D1: React.FC<P> = ({ t, a, b }) => {
  const [x, , z] = PL("BLUE POINT, NY");
  const cams: CK[] = [[a, x - 1.2, 2.4, z + 2.4, x - 0.3, 0, z], [b + 0.4, x + 0.2, 0.9, z + 1.1, x, 0, z]];
  return <Map3D t={t} cams={cams} pins={[{ name: "BLUE POINT, NY", a: A("Long Island", a), label: "LONG ISLAND, NEW YORK", sub: "WHERE GABBY GREW UP" }]} hi={["New York"]} hiA={ramp(t, a, a + 1)} />;
};
// "She was bright, funny, a little bit of a dreamer." / "She loved yoga, painting, and the outdoors."
const D2: React.FC<P> = ({ t, a }) => {
  const words: [string, string, number, number][] = [["bright", "bright", 1180, 250], ["funny", "funny", 1380, 420], ["dreamer", "a dreamer", 1180, 600]];
  return (
    <AbsoluteFill>
      <StageBg c="rgba(240,170,120,0.18)" />
      <Photo3D t={t} a={a - 0.1} src="ig-2.jpg" x={180} y={170} w={560} h={420} rot={-5} z={-80} />
      <Photo3D t={t} a={a + 0.3} src="ig-3.jpg" x={560} y={360} w={420} h={560} rot={4} ry={-18} />
      {words.map(([w, label, x, y]) => {
        const s = A(w, a);
        return t >= s ? <div key={w} style={{ position: "absolute", left: x, top: y, fontFamily: NARROW, fontStyle: "italic", fontSize: 120, color: CREAM, opacity: ramp(t, s, s + 0.25), transform: `translateX(${(1 - ramp(t, s, s + 0.4)) * 40}px)` }}>{label}</div> : null;
      })}
      <Leak t={t} a={a} />
    </AbsoluteFill>
  );
};
const D3: React.FC<P> = ({ t, a }) => {
  const items: [string, string, string][] = [["yoga", "ig-7.jpg", "50% 30%"], ["painting", "ig-4.jpg", "50% 30%"], ["outdoors", "ig-5.jpg", "50% 25%"]];
  return (
    <AbsoluteFill>
      <StageBg c="rgba(240,170,120,0.14)" />
      {items.map(([w, src, pos], i) => {
        const s = A(w, a);
        return (
          <Photo3D key={w} t={t} a={s - 0.15} src={src} x={170 + i * 540} y={210 + (i % 2) * 60} w={480} h={600} rot={[-4, 2, -1][i]} pos={pos}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -86, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: CREAM }}>{w.toUpperCase()}</div>
          </Photo3D>
        );
      })}
    </AbsoluteFill>
  );
};
// "Her fiancé was Brian Laundrie. They'd known each other since school."
const D4: React.FC<P> = ({ t, a, b }) => {
  const br = A("Brian", a), sc = A("since school", a);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(120,170,220,0.16)" />
      <Photo3D t={t} a={a} src="nbc-couple.jpg" x={260} y={170} w={1400} h={760} rot={-1} ry={10} pos="50% 30%" />
      {t >= br && <Loop t={t} a={br + 0.1} cx={640} cy={430} rx={240} ry={250} w={9} rot={4} />}
      <Tag t={t} a={br} text="BRIAN LAUNDRIE" x={300} y={840} size={40} sub="HER FIANCÉ" />
      <Tag t={t} a={sc} text="KNEW EACH OTHER SINCE SCHOOL" x={1620} y={110} size={30} align="r" />
    </AbsoluteFill>
  );
};
// "They were living with his parents in North Port, Florida."
const D5: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill>
    <Foot t={t} a={a} src="florida_aerial" z0={1.0} z1={1.12} dur={b - a + 1} grade="saturate(0.85) contrast(1.08) brightness(0.85)" />
    <Bars />
    <Tag t={t} a={A("North Port", a)} text="NORTH PORT, FLORIDA" x={150} y={780} size={40} sub="LIVING WITH HIS PARENTS" />
  </AbsoluteFill>
);
// "And in the summer of 2021, they set off on the trip of a lifetime."
const D6: React.FC<P> = ({ t, a, b }) => {
  const so = A("set off", a), um = uAt("MOAB, UT");
  const cams: CK[] = [[a, 2.6, 2.2, 1.9, 2.3, 0, -0.2], [so + 0.2, 2.0, 2.6, 2.6, 1.2, 0, -0.2], [b + 0.8, -0.3, 3.4, 3.2, -0.7, 0, -0.2]];
  return (
    <Map3D t={t} cams={cams} route={[[so, 0], [b + 0.8, um * 0.62]]} van={[[so, 0], [b + 0.8, um * 0.62]]}
      pins={[{ name: "BLUE POINT, NY", a: a, label: "BLUE POINT, NY", sub: "JULY 2, 2021" }, { name: "MONUMENT ROCKS, KS", a: b - 0.2, label: "KANSAS", sub: "FIRST STOP · JULY 4" }]} />
  );
};
// "A white Ford Transit van, turned into a tiny home, and months of national parks ahead of them."
const D7: React.FC<P> = ({ t, a, b }) => {
  const th = A("tiny home", a), mo = A("months", a);
  const parks: [string, number][] = [["delicate_arch", 0], ["teton_road", 0.75], ["aspens", 1.5], ["mountain_road", 2.25]];
  return (
    <AbsoluteFill>
      {t < th ? (
        <AbsoluteFill>
          <Img src={staticFile(ph("nbc-van-spread-creek.jpg"))} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", objectPosition: "10% 80%", transform: `scale(${2.15 - 0.15 * clamp((t - a) / 2)})`, transformOrigin: "14% 88%", filter: "saturate(0.8) contrast(1.1) brightness(0.8)" }} />
          <Vig o={0.85} />
          <Tag t={t} a={a + 0.1} text="WHITE FORD TRANSIT VAN" x={150} y={180} size={40} />
        </AbsoluteFill>
      ) : t < mo ? (
        <AbsoluteFill>
          <Foot t={t} a={th} src="van_interior" z0={1.05} z1={1.15} dur={3} grade="saturate(0.9) contrast(1.05) brightness(0.9)" />
          <Tag t={t} a={th} text="A TINY HOME ON WHEELS" x={150} y={800} size={36} />
        </AbsoluteFill>
      ) : (
        (() => {
          const k = t - mo, idx = Math.min(3, Math.floor(k / 0.75));
          const [src] = parks[idx];
          return <AbsoluteFill><Foot t={t} a={mo + idx * 0.75} src={src} z0={1.1} z1={1.0} dur={1} grade="saturate(0.95) contrast(1.08) brightness(0.9)" /><Bars p={0.6} /><Flash t={t} a={mo + idx * 0.75} d={0.12} c="rgba(255,255,255,0.5)" /></AbsoluteFill>;
        })()
      )}
      <Leak t={t} a={th - 0.2} />
    </AbsoluteFill>
  );
};
// "Gabby filmed everything. Sunrises. Mountain roads. The two of them laughing."
const Viewfinder: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const s = Math.floor(t - a + 12);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[[80, 80, 1, 1], [1840, 80, -1, 1], [80, 1000, 1, -1], [1840, 1000, -1, -1]].map(([x, y, sx, sy], i) => (
        <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 70 : 0), top: y - (sy < 0 ? 70 : 0), width: 70, height: 70, borderTop: sy > 0 ? `4px solid ${CREAM}` : undefined, borderBottom: sy < 0 ? `4px solid ${CREAM}` : undefined, borderLeft: sx > 0 ? `4px solid ${CREAM}` : undefined, borderRight: sx < 0 ? `4px solid ${CREAM}` : undefined }} />
      ))}
      <div style={{ position: "absolute", left: 130, top: 110, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: CREAM }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: Math.floor(t * 2) % 2 ? RED : "rgba(198,43,30,0.3)" }} />REC
      </div>
      <div style={{ position: "absolute", right: 130, top: 110, fontFamily: TYPE, fontSize: 32, color: CREAM }}>00:00:{String(s % 60).padStart(2, "0")}:{String(Math.floor((t * 24) % 24)).padStart(2, "0")}</div>
      <div style={{ position: "absolute", left: 930, top: 510, width: 60, height: 60, border: "2px solid rgba(246,240,226,0.6)" }} />
    </AbsoluteFill>
  );
};
const D8: React.FC<P> = ({ t, a }) => {
  const su = A("Sunrises", a), mr = A("Mountain roads", a), la = A("two of them", a);
  return (
    <AbsoluteFill>
      {t < su ? <StageBg /> : t < mr ? <Foot t={t} a={su} src="sunrise" z0={1.0} z1={1.08} dur={2} grade="saturate(1.0) contrast(1.05) brightness(0.95)" />
        : t < la ? <Foot t={t} a={mr} src="mountain_road" z0={1.08} z1={1.0} dur={2} grade="saturate(0.95) contrast(1.05) brightness(0.9)" />
        : <AbsoluteFill><Img src={staticFile(ph("nbc-couple.jpg"))} style={{ width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1.05 + 0.05 * clamp((t - la) / 2)})` }} /></AbsoluteFill>}
      {t < su && <Say t={t} text="Gabby filmed everything." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 460, textAlign: "center", fontFamily: NARROW, fontSize: 140, color: CREAM }} />}
      <Viewfinder t={t} a={a} />
      <Flash t={t} a={su} d={0.15} c="rgba(255,255,255,0.6)" /><Flash t={t} a={mr} d={0.15} c="rgba(255,255,255,0.6)" /><Flash t={t} a={la} d={0.15} c="rgba(255,255,255,0.6)" />
    </AbsoluteFill>
  );
};
// "To anyone watching, it looked perfect."
const D9: React.FC<P> = ({ t, a }) => {
  const pf = A("perfect", a);
  const grid = ["ig-2.jpg", "ig-6.jpg", "ig-3.jpg", "ig-7.jpg", "ig-5.jpg", "ig-1.jpg", "nbc-gabby-petito.jpg", "ig-4.jpg", "nbc-couple.jpg"];
  return (
    <AbsoluteFill>
      <StageBg c="rgba(240,170,120,0.16)" />
      <Phone t={t} a={a - 0.2} x={760} y={560} s={0.98}>
        <AbsoluteFill style={{ background: "#FAFAF7" }}>
          <div style={{ position: "absolute", top: 70, left: 26, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, overflow: "hidden" }}><Img src={staticFile(ph("ig-6.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#111" }}>Gabby<div style={{ fontWeight: 400, fontSize: 18, color: "#666" }}>on the road</div></div>
          </div>
          <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
            {grid.map((g, i) => <div key={i} style={{ height: 140, overflow: "hidden", opacity: ramp(t, a + i * 0.08, a + 0.3 + i * 0.08) }}><Img src={staticFile(ph(g))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} /></div>)}
          </div>
        </AbsoluteFill>
      </Phone>
      {Array.from({ length: 9 }, (_, i) => {
        const h0 = a + 0.4 + i * 0.22, k = clamp((t - h0) / 1.6);
        if (k <= 0 || k >= 1) return null;
        return <div key={i} style={{ position: "absolute", left: 900 + ((i * 53) % 160), top: 700 - k * 420, opacity: Math.sin(k * Math.PI), fontSize: 44 + (i % 3) * 10, color: "#FF4D6D", transform: `scale(${0.6 + k})` }}>♥</div>;
      })}
      {t >= pf && <div style={{ position: "absolute", left: 1150, top: 440, fontFamily: NARROW, fontStyle: "italic", fontSize: 190, color: CREAM, opacity: ramp(t, pf, pf + 0.3), transform: `translateY(${(1 - ramp(t, pf, pf + 0.4)) * 30}px)` }}>perfect.</div>}
    </AbsoluteFill>
  );
};
// "And that's the thing about warning signs. They almost never show up in the pictures we post."
const D10: React.FC<P> = ({ t, a, b }) => {
  const ws = A("warning signs", a), nv = A("never show up", a);
  const grey = ramp(t, nv, nv + 1.2);
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <Photo3D t={t} a={a - 0.3} src="nbc-couple.jpg" x={360} y={150} w={1200} h={720} rot={-2} ry={-8} />
      <AbsoluteFill style={{ background: `rgba(11,14,19,${0.55 * grey})` }} />
      {t >= ws && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {[[960, 510, 700, 260], [960, 510, 1310, 330], [960, 510, 840, 860], [960, 510, 1420, 790], [960, 510, 520, 640]].map(([x1, y1, x2, y2], i) => {
            const p = ramp(t, ws + i * 0.07, ws + 0.25 + i * 0.07);
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="rgba(255,255,255,0.85)" strokeWidth={3} />;
          })}
        </svg>
      )}
      <Say t={t} text="They almost never show up in the pictures we post." after={a} hi={["never"]} style={{ position: "absolute", left: 160, width: 1600, top: 900, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: CREAM, textShadow: "0 6px 30px #000" }} />
      <Vig o={0.8} />
    </AbsoluteFill>
  );
};

// ================= CHAPTER 2: SIGN ONE, THE PHONE CALL =================
// "August 12th. Moab, Utah."
const E1: React.FC<P> = ({ t, a, b }) => {
  const um = uAt("MOAB, UT"), [x, , z] = PL("MOAB, UT");
  const mo = A("Moab|Emoab|Utah", a);
  const cams: CK[] = [[a, -0.3, 3.0, 2.8, -0.9, 0, -0.1], [mo + 0.3, x + 0.8, 1.3, z + 1.4, x, 0, z], [b + 0.5, x + 0.5, 0.95, z + 1.0, x, 0, z]];
  return (
    <Map3D t={t} cams={cams} route={[[a, um * 0.62], [mo + 0.2, um]]} van={[[a, um * 0.62], [mo + 0.2, um]]} hi={["Utah"]} hiA={ramp(t, mo, mo + 0.8)}
      pins={[{ name: "MOAB, UT", a: mo, label: "MOAB, UTAH", sub: "AUGUST 12, 2021" }]} />
  );
};
// "A man picks up the phone, and calls nine one one."
const Keypad: React.FC<{ t: number; taps: number[] }> = ({ t, taps }) => {
  const typed = ["9", "1", "1"].filter((_, i) => t >= taps[i]).join("");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  return (
    <AbsoluteFill style={{ background: "#0F1217", alignItems: "center" }}>
      <div style={{ marginTop: 150, fontFamily: SANS, fontWeight: 400, fontSize: 84, color: CREAM, letterSpacing: "0.1em", height: 100 }}>{typed}</div>
      <div style={{ marginTop: 60, display: "grid", gridTemplateColumns: "repeat(3, 100px)", gap: 26 }}>
        {keys.map((k) => {
          const hit = taps.findIndex((tp, i) => ["9", "1", "1"][i] === k && t >= tp && t < tp + 0.25) >= 0;
          return <div key={k} style={{ width: 100, height: 100, borderRadius: 50, background: hit ? "#C9CED6" : "#2A2E36", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 44, color: hit ? "#111" : CREAM }}>{k}</div>;
        })}
      </div>
      <div style={{ marginTop: 40, width: 100, height: 100, borderRadius: 50, background: "#2EBD59", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon k="phone" s={56} /></div>
    </AbsoluteFill>
  );
};
const E2: React.FC<P> = ({ t, a }) => {
  const nn = A("nine|911", a);
  const taps = [nn - 0.05, nn + 0.3, nn + 0.6];
  return (
    <AbsoluteFill>
      <StageBg c="rgba(46,189,89,0.12)" />
      <Phone t={t} a={a - 0.1} x={1240} y={560} s={0.95}><Keypad t={t} taps={taps} /></Phone>
      <div style={{ position: "absolute", left: 170, top: 400, width: 760 }}>
        <Say t={t} text="A man picks up the phone," after={a} style={{ fontFamily: NARROW, fontSize: 110, color: CREAM, lineHeight: 1.0 }} />
        {t >= nn && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 120, color: RED, marginTop: 20, transform: `scale(${pop(t, nn + 0.6, 0.35)})`, transformOrigin: "0 50%" }}>9-1-1</div>}
      </div>
    </AbsoluteFill>
  );
};
// "He tells the dispatcher he's just seen a couple by a white van with Florida plates."
const Wave: React.FC<{ t: number; w?: number; h?: number; on?: boolean }> = ({ t, w = 380, h = 90, on = true }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 5, width: w, height: h }}>
    {Array.from({ length: 30 }, (_, i) => {
      const v = on ? 0.2 + 0.8 * Math.abs(Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.3 + i * 0.6)) : 0.08;
      return <div key={i} style={{ width: 7, height: h * v, borderRadius: 4, background: i % 5 === 0 ? RED : CREAM, opacity: 0.85 }} />;
    })}
  </div>
);
const CallScreen: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const s = Math.max(0, Math.floor(t - a));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1A2030,#0F1217)", alignItems: "center" }}>
      <div style={{ marginTop: 130, fontFamily: SANS, fontSize: 30, color: "rgba(246,240,226,0.6)" }}>Emergency call</div>
      <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 80, color: CREAM }}>911</div>
      <div style={{ marginTop: 10, fontFamily: TYPE, fontSize: 34, color: CREAM }}>{`0${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}</div>
      <div style={{ marginTop: 110 }}><Wave t={t} /></div>
      <div style={{ position: "absolute", bottom: 90, width: 110, height: 110, borderRadius: 55, background: "#E5443A", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(135deg)" }}><Icon k="phone" s={56} /></div>
    </AbsoluteFill>
  );
};
const Chip: React.FC<{ t: number; a: number; text: string; x: number; y: number; k?: string }> = ({ t, a, text, x, y, k }) => {
  if (t < a) return null;
  const p = ramp(t, a, a + 0.35);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: p, transform: `translateX(${(1 - p) * -40}px) scale(${0.9 + 0.1 * p})`, display: "flex", alignItems: "center", gap: 18, padding: "16px 30px", borderRadius: 18, background: "rgba(20,24,30,0.9)", border: "2px solid rgba(246,240,226,0.25)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
      {k && <Icon k={k} s={52} />}<span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.08em", color: CREAM }}>{text}</span>
    </div>
  );
};
const E3: React.FC<P> = ({ t, a, b }) => {
  const cp = A("a couple", a), wv = A("white van", a), fp = A("Florida plates", a);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(70,110,220,0.16)" />
      <Phone t={t} a={a - 0.3} x={1300} y={560} s={0.95} tilt={8}><CallScreen t={t} a={a - 6} /></Phone>
      <Tag t={t} a={a} text="CALLER → DISPATCHER" x={170} y={250} size={32} />
      <Chip t={t} a={cp} text="A COUPLE" x={170} y={400} k="thumb" />
      <Chip t={t} a={wv} text="WHITE VAN" x={170} y={540} k="van" />
      <Chip t={t} a={fp} text="FLORIDA PLATES" x={170} y={680} k="pin" />
    </AbsoluteFill>
  );
};
// "And he says the man was slapping the woman. That they ran up and down the sidewalk. That he hit her, and they drove off."
const Street: React.FC<{ t: number; run: number; hit: number; drive: number }> = ({ t, run, hit, drive }) => {
  // top-down street: a sidewalk, two figures, the van
  const rk = t >= run ? Math.sin((t - run) * 2.4) : 0;
  const gone = ramp(t, drive, drive + 1.6);
  const inVan = t >= drive - 0.3;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1920} height={1080} fill="#0C0F14" />
      <rect x={0} y={560} width={1920} height={300} fill="#151A22" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 130 - ((t * 60) % 130) * 0} y={705} width={70} height={8} fill="rgba(246,240,226,0.25)" />)}
      <rect x={0} y={420} width={1920} height={140} fill="#232A35" />
      {Array.from({ length: 20 }, (_, i) => <line key={i} x1={i * 100} y1={420} x2={i * 100} y2={560} stroke="rgba(255,255,255,0.06)" strokeWidth={2} />)}
      <text x={60} y={400} fontFamily={TYPE} fontWeight={700} fontSize={26} fill={PINK}>SIDEWALK</text>
      {/* van */}
      <g transform={`translate(${1100 + gone * 1100}, 600)`}>
        <rect x={0} y={0} width={300} height={130} rx={18} fill="#F2F0EA" />
        <rect x={230} y={14} width={56} height={102} rx={8} fill="#26303D" />
        <text x={90} y={78} fontFamily={SANS} fontWeight={800} fontSize={26} fill="#C62B1E">FL</text>
      </g>
      {!inVan && (
        <g>
          <circle cx={700 + rk * 260} cy={470} r={26} fill={CREAM} />
          <circle cx={770 + rk * 260} cy={505} r={26} fill={RED} />
          {t >= hit && t < hit + 0.5 && <circle cx={735 + rk * 260} cy={488} r={60 + 80 * (t - hit)} fill="none" stroke={RED} strokeWidth={6} opacity={1 - (t - hit) * 2} />}
        </g>
      )}
    </svg>
  );
};
const E4: React.FC<P> = ({ t, a, b }) => {
  const sl = A("slapping", a), ru = A("ran up", a), hi = A("he hit her", a), dr = A("drove off", a);
  return (
    <AbsoluteFill>
      <Street t={t} run={ru} hit={hi} drive={dr} />
      <div style={{ position: "absolute", left: 160, top: 120, width: 1600, opacity: ramp(t, sl - 0.3, sl) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 74, color: CREAM, lineHeight: 1.15 }}>“...the gentleman was <span style={{ color: RED }}>slapping</span> the girl...”</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.25em", color: PINK, marginTop: 16 }}>911 CALLER · MOAB · AUGUST 12, 2021</div>
      </div>
      <Tag t={t} a={ru} text="UP AND DOWN THE SIDEWALK" x={160} y={900} size={32} />
      {t >= dr && <Tag t={t} a={dr} text="THEY DROVE OFF" x={1760} y={900} size={32} align="r" />}
      <Vig o={0.6} />
    </AbsoluteFill>
  );
};
// "That's sign one. A stranger saw something, and he didn't look away. He made the call."
const E5: React.FC<P> = ({ t, a, b }) => {
  const one = A("sign one", a), st = A("A stranger", a), mc = A("made the call", a);
  return (
    <AbsoluteFill>
      <Glitch t={t} a={one} d={0.2}>
        <StageBg c="rgba(198,43,30,0.3)" />
        {t < st + 0.1 ? (
          <AbsoluteFill style={{ transform: `translateX(${shakeAt(t, one + 0.25)}px)` }}>
            <div style={{ position: "absolute", left: 0, width: 1920, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.5em", color: PINK, opacity: ramp(t, one, one + 0.2) }}>SIGN</div>
            <Big style={{ top: 300, fontSize: 480, color: CREAM, transform: `scale(${pop(t, one + 0.1, 0.4)})` }}>01</Big>
            <Loop t={t} a={one + 0.3} cx={960} cy={560} rx={300} ry={230} w={16} />
            <div style={{ position: "absolute", left: 0, width: 1920, top: 860, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: CREAM, opacity: ramp(t, one + 0.5, one + 0.8) }}>THE PHONE CALL</div>
          </AbsoluteFill>
        ) : (
          <AbsoluteFill>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <defs><radialGradient id="sp" cx="50%" cy="30%" r="60%"><stop offset="0%" stopColor="rgba(255,240,220,0.35)" /><stop offset="100%" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>
              <polygon points="860,0 1060,0 1260,1080 660,1080" fill="url(#sp)" opacity={ramp(t, st, st + 0.6)} />
              <g transform="translate(960,560)" opacity={ramp(t, st, st + 0.6)}>
                <circle cx={0} cy={-170} r={70} fill="#06070A" />
                <path d="M-150 180 C-150 30 -90 -80 0 -80 C90 -80 150 30 150 180 Z" fill="#06070A" />
                <rect x={56} y={-200} width={30} height={70} rx={8} fill="#06070A" />
                {t >= mc && <circle cx={72} cy={-166} r={20 + 40 * ((t - mc) % 0.8)} fill="none" stroke={RED} strokeWidth={4} opacity={1 - ((t - mc) % 0.8) / 0.8} />}
              </g>
            </svg>
            <Say t={t} text="he didn't look away." after={st} style={{ position: "absolute", left: 0, width: 1920, top: 850, textAlign: "center", fontFamily: NARROW, fontSize: 96, color: CREAM }} />
          </AbsoluteFill>
        )}
      </Glitch>
    </AbsoluteFill>
  );
};
// "Remember him. Because nobody ever took his statement."
const E6: React.FC<P> = ({ t, a, b }) => {
  const nb = A("nobody", a), ts = A("statement", a);
  return (
    <AbsoluteFill>
      <StageBg c="rgba(198,43,30,0.18)" />
      <div style={{ position: "absolute", left: 560, top: 180, width: 800, height: 720, background: "#EEE9DD", transform: "rotate(-1.5deg)", boxShadow: "0 50px 100px rgba(0,0,0,0.7)", padding: 56, boxSizing: "border-box" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.2em", color: "#222", borderBottom: "3px solid #222", paddingBottom: 12 }}>WITNESS</div>
        <div style={{ display: "flex", gap: 30, marginTop: 34 }}>
          <div style={{ width: 200, height: 250, background: "#BDB6A7", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>
            <svg width={200} height={250}><circle cx={100} cy={95} r={48} fill="#7D7568" /><path d="M10 250 C10 160 50 150 100 150 C150 150 190 160 190 250Z" fill="#7D7568" /><text x={100} y={112} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={60} fill="#EEE9DD">?</text></svg>
          </div>
          <div style={{ fontFamily: TYPE, fontSize: 28, color: "#1A1A1A", lineHeight: 1.7 }}>
            <div>ROLE: 911 CALLER</div><div>NAME: NEVER RELEASED</div><div>SAW: THE ARGUMENT</div>
          </div>
        </div>
        <div style={{ fontFamily: TYPE, fontSize: 30, color: "#1A1A1A", marginTop: 50 }}>STATEMENT:</div>
        <div style={{ borderBottom: "2px dashed #999", height: 50 }} /><div style={{ borderBottom: "2px dashed #999", height: 50 }} />
      </div>
      {t >= ts && (
        <div style={{ position: "absolute", left: 640, top: 690, transform: `rotate(-9deg) scale(${1.7 - 0.7 * ramp(t, ts, ts + 0.14)})`, opacity: ramp(t, ts, ts + 0.06), border: `9px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: "0.04em", padding: "4px 26px", whiteSpace: "nowrap", mixBlendMode: "multiply" }}>NEVER TAKEN</div>
      )}
      <Say t={t} text="Remember him." after={a} style={{ position: "absolute", left: 0, width: 1920, top: 70, textAlign: "center", fontFamily: NARROW, fontSize: 90, color: CREAM, opacity: 1 - ramp(t, nb - 0.2, nb) }} />
      <Vig o={0.7} />
    </AbsoluteFill>
  );
};
// end card of the preview: "6 signs left"
const Outro: React.FC<P> = ({ t, a }) => (
  <AbsoluteFill style={{ background: "#050608", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.5em", color: PINK, opacity: ramp(t, a, a + 0.4) }}>MISSED SIGNS</div>
    <div style={{ fontFamily: NARROW, fontSize: 170, color: CREAM, marginTop: 10, opacity: ramp(t, a + 0.2, a + 0.6) }}>6 signs left.</div>
  </AbsoluteFill>
);

// ---------- the timeline ----------
type Sc = [string, React.FC<P>];
const SCENES: Sc[] = [
  ["September 19th", C1], ["Search teams", C2], ["And there, a few weeks", C3], ["Her name was", C4], ["By then, millions", C5],
  ["Strangers were studying", C6], ["But here's what most", C7], ["Before that day", C8], ["One was a phone call", C9], ["One was caught", C10],
  ["One was a fight", C11], ["And one was a single", C12], ["People saw these", C13], ["And still, nobody", C14], ["So let's count", C15],
  ["Gabby grew up", D1], ["She was bright", D2], ["She loved yoga", D3], ["Her fiancé was|Her fiance was", D4], ["They were living", D5],
  ["And in the summer", D6], ["A white Ford", D7], ["Gabby filmed everything", D8], ["To anyone watching", D9], ["And that's the thing", D10],
  ["August 12th", E1], ["A man picks up", E2], ["He tells the dispatcher", E3], ["And he says the man", E4], ["That's sign one", E5], ["Remember him", E6],
];
const lead = (l: string, after: number) => { for (const alt of l.split("|")) { try { return S(alt, after); } catch { /* next */ } } throw new Error(`line not found: ${l}`); };
const STARTS: number[] = [];
SCENES.forEach(([l], i) => STARTS.push(Math.max(0, lead(l, i ? STARTS[i - 1] + 0.1 : 0) - 0.12)));
// scenes that are cut by later lines inside them (several sentences share one scene) are handled by the S() leads above
const MERGE: Record<number, true> = {};
void MERGE;

export const PT: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = Math.max(0, STARTS.findIndex((s, k) => t >= s && (k === STARTS.length - 1 || t < STARTS[k + 1])));
  const a = STARTS[i], b = i < STARTS.length - 1 ? STARTS[i + 1] : END + 0.6;
  const Cmp = SCENES[i][1];
  const c1 = lead("Gabby grew up", 0) - 0.12, c2 = lead("August 12th", 0) - 0.12, hud = at("count them", 0);
  const found = [at("sign one", 0)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t < END + 0.6 ? <Cmp t={t} a={a} b={b} /> : <Outro t={t} a={END + 0.6} b={END + 3.2} />}
      <Counter t={t} show={hud + 1.0} found={found} />
      <Chapter t={t} a={c1 - 1.3} n="CHAPTER 1" title="The Dream Trip" />
      <Chapter t={t} a={c2 - 1.3} n="SIGN 01" title="The Phone Call" />
      <Grain t={t} o={0.09} />
    </AbsoluteFill>
  );
};
