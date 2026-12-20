import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { PTS } from "./pts";
import { WORDS } from "./words";
import { Rain, Dust, Cracks, FlyingShards, Steam, Fog, Grain } from "./fx";

export const FPS = 24;
export const W = 1920, H = 1080;
export const DURATION = Math.round(65.2 * FPS);

type Trans = "cut" | "zoom" | "whip" | "light";
type Shot = {
  id: string; start: number; end: number;
  layers: ("ch" | "fg")[];
  zoom: [number, number];        // camera push: scale at start -> end
  pan?: [number, number];        // sideways drift in px (start -> end), at depth 1
  rise?: [number, number];       // vertical drift
  focus: [number, number];       // the point the push goes toward (0..1)
  depth?: { ch?: number; fg?: number };
  bgBlur?: [number, number];     // depth-of-field on the background (px), start -> end
  out?: Trans; outFocus?: [number, number];
  fx?: (f: number, dur: number) => React.ReactNode;   // extra things on top of the background
  fxTop?: (f: number, dur: number) => React.ReactNode; // on top of everything
  chStyle?: React.CSSProperties;
};

const P = (shot: string, k: string): [number, number] => { const p = PTS[shot]?.[k]; return p ? [p[0], p[1]] : [0.5, 0.5]; };
const sec = (s: number) => Math.round(s * FPS);
const ease = Easing.bezier(0.33, 0, 0.2, 1);

// ------------------------------------------------------------------ the shot list (times from the voice)
const SHOTS: Shot[] = [
  { id: "b02", start: 0, end: 2.35, layers: [], zoom: [1.0, 1.12], focus: P("b02", "clock"), out: "cut",
    fx: (f) => <ClockGlow at={P("b02", "clock")} f={f} />, fxTop: (f) => <Rain f={f} window={null} density={0.25} /> },
  { id: "b01", start: 2.35, end: 5.75, layers: [], zoom: [1.0, 1.16], focus: P("b01", "phone"), pan: [20, -20], out: "zoom", outFocus: P("b01", "phone"),
    fx: (f) => <><Rain f={f} window={["win0", "win1", "win2", "win3"].map((k) => P("b01", k))} density={1} /><Dust f={f} seed={1} /></> },
  { id: "b03", start: 5.75, end: 6.95, layers: [], zoom: [1.06, 1.14], focus: P("b03", "phone"), bgBlur: [0, 0], out: "cut" },
  { id: "b04", start: 6.95, end: 9.05, layers: ["ch"], zoom: [1.0, 1.08], focus: P("b04", "head"), pan: [0, -12], rise: [60, 50], depth: { ch: 1.35 }, bgBlur: [1.5, 2], out: "cut",
    fx: (f) => <Dust f={f} seed={4} /> },
  { id: "b05", start: 9.05, end: 11.3, layers: ["ch"], zoom: [1.02, 1.14], focus: P("b05", "phone"), rise: [10, -10], depth: { ch: 1.3 }, out: "zoom", outFocus: P("b05", "phone") },
  { id: "b06", start: 11.3, end: 17.55, layers: ["ch"], zoom: [1.0, 1.12], focus: P("b06", "scr0"), depth: { ch: 1.15 }, out: "whip",
    fx: (f, d) => <><Cracks f={f} quad={["scr0", "scr1", "scr2", "scr3"].map((k) => P("b06", k))} closeFrom={sec(0.0)} closeTo={sec(5.0)} glintAt={sec(5.1)} />
      <FlyingShards f={f} quad={["scr0", "scr1", "scr2", "scr3"].map((k) => P("b06", k))} from={sec(0.3)} to={sec(4.6)} /></> },
  { id: "b07", start: 17.55, end: 24.45, layers: ["fg"], zoom: [1.0, 1.1], focus: P("b07", "phone"), bgBlur: [0, 0], out: "cut",
    fx: (f) => <ClockGlow at={P("b07", "clock")} f={f} soft /> },
  { id: "b08", start: 24.45, end: 30.95, layers: ["ch"], zoom: [1.0, 1.15], focus: P("b08", "head"), pan: [30, -10], depth: { ch: 1.4 }, out: "cut",
    fx: (f) => <><Rain f={f} window={["win0", "win1", "win2", "win3"].map((k) => P("b08", k))} density={1.3} /><Dust f={f} seed={8} /></> },
  { id: "b09", start: 30.95, end: 35.95, layers: ["ch"], zoom: [1.0, 1.22], focus: P("b09", "door"), depth: { ch: 1.5 }, out: "light", outFocus: P("b09", "door"),
    fx: (f, d) => <DoorGlow at={P("b09", "door")} k={interpolate(f, [d - 36, d], [0.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /> },
  { id: "s01", start: 35.95, end: 40.6, layers: ["ch"], zoom: [1.04, 1.16], focus: P("s01", "liz"), pan: [40, -30], depth: { ch: 1.3 }, out: "zoom", outFocus: P("s01", "tea"),
    fx: (f) => <Fog f={f} seed={1} />, chStyle: { filter: "contrast(0.9) brightness(1.02)" } },
  { id: "s02", start: 40.6, end: 46.95, layers: ["ch"], zoom: [1.0, 1.1], focus: P("s02", "tea"), depth: { ch: 1.15 }, out: "cut",
    fxTop: (f) => <Steam f={f} at={P("s02", "tea")} width={Math.abs(P("s02", "tea_r")[0] - P("s02", "tea_l")[0])} /> },
  { id: "s03", start: 46.95, end: 51.3, layers: ["ch", "fg"], zoom: [1.0, 1.08], focus: P("s03", "liz"), pan: [-25, 10], depth: { ch: 1.2, fg: 2.0 }, bgBlur: [2.5, 3], out: "cut",
    fx: (f) => <Fog f={f} seed={3} light /> },
  { id: "s04", start: 51.3, end: 54.75, layers: ["ch"], zoom: [1.0, 1.12], focus: P("s04", "liz"), depth: { ch: 1.25 }, out: "whip",
    fx: (f) => <Fog f={f} seed={4} light /> },
  { id: "s05", start: 54.75, end: 61.95, layers: ["ch"], zoom: [1.0, 1.06], focus: P("s05", "busrear"), pan: [0, -15], depth: { ch: 1.2 }, out: "cut",
    fx: (f) => <><Fog f={f} seed={5} /><Bus f={f} /></> },
  { id: "s06", start: 61.95, end: 65.2, layers: ["ch"], zoom: [1.0, 1.08], focus: P("s06", "remy"), pan: [20, 0], depth: { ch: 1.3 }, out: "cut",
    fx: (f) => <Fog f={f} seed={6} light /> },
];

// ------------------------------------------------------------------ pieces
const plate = (id: string, layer: string) => staticFile(`plates/${id}_${layer}.${layer === "bg" ? "jpg" : "png"}`);

const ClockGlow: React.FC<{ at: [number, number]; f: number; soft?: boolean }> = ({ at, f, soft }) => {
  const flick = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.23 + 1);
  return <div style={{ position: "absolute", left: at[0] * W - 220, top: at[1] * H - 160, width: 440, height: 320, borderRadius: "50%",
    background: "radial-gradient(closest-side, rgba(255,30,10,0.35), rgba(255,20,5,0))", opacity: (soft ? 0.5 : 0.9) * flick, mixBlendMode: "screen" }} />;
};

const DoorGlow: React.FC<{ at: [number, number]; k: number }> = ({ at, k }) => (
  <div style={{ position: "absolute", left: at[0] * W - 500 * k - 150, top: at[1] * H - 450 * k - 150, width: 1000 * k + 300, height: 900 * k + 300, borderRadius: "50%",
    background: "radial-gradient(closest-side, rgba(255,190,120,0.75), rgba(255,160,90,0.25) 55%, rgba(255,150,80,0))", mixBlendMode: "plus-lighter", opacity: 0.35 + 0.65 * k }} />
);

// the bus reversing out of the fog: one render, moved along the road toward the vanishing point
const Bus: React.FC<{ f: number }> = ({ f }) => {
  const vp = P("s05", "vp");
  const t0 = sec(56.8 - 54.75), t1 = sec(60.95 - 54.75), tOpen = sec(59.72 - 54.75);
  const t = interpolate(f, [t0, t1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const s = interpolate(t, [0, 1], [0.08, 1]);
  const haze = interpolate(t, [0, 0.7, 1], [0.85, 0.25, 0]);
  const open = interpolate(f, [tOpen, tOpen + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rock = f > t1 ? Math.sin((f - t1) * 0.6) * Math.exp(-(f - t1) * 0.15) * 3 : 0;   // settles on its springs
  const blink = (Math.floor(f / 6) % 2) * 0.3;
  const style: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H,
    transformOrigin: `${vp[0] * W}px ${vp[1] * H}px`, transform: `scale(${s}) translateY(${rock}px)`,
    filter: `brightness(${1 + haze * 0.6}) contrast(${1 - haze * 0.6}) saturate(${1 - haze * 0.7})` };
  if (f < t0 - 2) return null;
  return <AbsoluteFill style={{ opacity: interpolate(f, [t0 - 2, t0 + 10], [0, 1], { extrapolateRight: "clamp" }) }}>
    <Img src={plate("s05", "fg")} style={{ ...style, opacity: 1 - open }} />
    <Img src={plate("s05open", "fg")} style={{ ...style, opacity: open }} />
    {/* reversing light flare */}
    <div style={{ position: "absolute", left: vp[0] * W + (P("s05", "busrear")[0] - vp[0]) * W * s - 160 * s, top: vp[1] * H + (P("s05", "busrear")[1] - vp[1]) * H * s - 10,
      width: 320 * s, height: 220 * s, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,250,235,0.45), rgba(255,240,220,0))",
      mixBlendMode: "screen", opacity: 0.4 + blink }} />
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ one shot with its layers and camera move
const ShotView: React.FC<{ s: Shot; prevOut: Trans }> = ({ s, prevOut }) => {
  const f = useCurrentFrame();
  const dur = sec(s.end) - sec(s.start);
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const z = interpolate(t, [0, 1], s.zoom);
  const px = s.pan ? interpolate(t, [0, 1], s.pan) : 0;
  const py = s.rise ? interpolate(t, [0, 1], s.rise) : 0;
  // transitions: way out of this shot / way in from the last one
  const TO = 8, TI = 8;
  const outK = interpolate(f, [dur - TO, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const inK = interpolate(f, [0, TI], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  let extraScale = 1, extraX = 0, blur = 0, bright = 1, white = 0;
  let origin = s.focus;
  if (s.out === "zoom") { extraScale *= 1 + outK * 1.6; blur += outK * 10; origin = s.outFocus ?? s.focus; }
  if (s.out === "whip") { extraX -= outK * 900; blur += outK * 18; }
  if (s.out === "light") { extraScale *= 1 + outK * 1.2; bright += outK * 3; white = Math.max(white, outK * 0.9); origin = s.outFocus ?? s.focus; }
  if (prevOut === "zoom") { extraScale *= 1 + inK * 0.5; blur += inK * 10; }
  if (prevOut === "whip") { extraX += inK * 900; blur += inK * 18; }
  if (prevOut === "light") { white = Math.max(white, inK * 0.9); bright += inK * 1.5; }
  const layerStyle = (depth: number): React.CSSProperties => {
    const sc = (1 + (z - 1) * depth) * extraScale;
    return { position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: `${origin[0] * W}px ${origin[1] * H}px`,
      transform: `translate(${px * depth + extraX}px, ${py * depth}px) scale(${sc})` };
  };
  const bgBlur = s.bgBlur ? interpolate(t, [0, 1], s.bgBlur) : 0;
  const whipBlur = s.out === "whip" || prevOut === "whip";
  const camFilter = `brightness(${bright})` + (blur > 0.3 ? (whipBlur ? ` url(#hblur${Math.round(blur)})` : ` blur(${blur}px)`) : "");
  return <AbsoluteFill style={{ filter: camFilter, overflow: "hidden", backgroundColor: "#000" }}>
    <div style={layerStyle(1)}>
      <Img src={plate(s.id, "bg")} style={{ width: W, height: H, filter: bgBlur > 0.2 ? `blur(${bgBlur}px)` : undefined }} />
      {s.fx?.(f, dur)}
    </div>
    {s.layers.includes("ch") && <div style={layerStyle(s.depth?.ch ?? 1.25)}><Img src={plate(s.id, "ch")} style={{ width: W, height: H, ...s.chStyle }} /></div>}
    {s.layers.includes("fg") && s.id !== "b07" && <div style={layerStyle(s.depth?.fg ?? 1.6)}><Img src={plate(s.id, "fg")} style={{ width: W, height: H, filter: "blur(3px)" }} /></div>}
    {s.id === "b07" && <div style={layerStyle(1.05)}><PhoneJump f={f} /></div>}
    {s.fxTop?.(f, dur)}
    {white > 0.01 && <AbsoluteFill style={{ background: `radial-gradient(circle at ${origin[0] * 100}% ${origin[1] * 100}%, rgba(255,236,210,${white}), rgba(255,236,210,${white * 0.7}))` }} />}
  </AbsoluteFill>;
};

// the phone jumps out of your hand and lands softly on the table edge (its own render, moved in 2D)
const PhoneJump: React.FC<{ f: number }> = ({ f }) => {
  const p = P("b07", "phone");
  const t0 = sec(18.2 - 17.55), tl = sec(19.9 - 17.55);
  const t = interpolate(f, [t0, tl], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = (1 - t) * -420;
  const arc = -Math.sin(t * Math.PI) * 260;
  const y = (1 - t) * 760 + arc;
  const rot = (1 - t) * -160;
  const settle = f > tl ? Math.sin((f - tl) * 0.9) * Math.exp(-(f - tl) * 0.35) * 6 : 0;
  const speed = t > 0 && t < 1 ? 1 : 0;
  return <Img src={plate("b07", "fg")} style={{ position: "absolute", width: W, height: H, transformOrigin: `${p[0] * W}px ${p[1] * H}px`,
    transform: `translate(${x}px, ${y}px) rotate(${rot + settle}deg)`, filter: speed ? "blur(2px)" : undefined, opacity: f < t0 ? 0 : 1 }} />;
};

// ------------------------------------------------------------------ captions: small, out of the top/bottom 12%
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const now = f / FPS;
  // group into short lines at punctuation (max 7 words)
  const lines: { s: number; e: number; words: typeof WORDS }[] = [];
  let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const brk = /[.,?!…"]$/.test(w.w) || cur.length >= 7;
    if (brk || i === WORDS.length - 1) { lines.push({ s: cur[0].s, e: cur[cur.length - 1].e, words: cur }); cur = []; }
  });
  const ln = lines.find((l, i) => now >= l.s - 0.05 && now < (lines[i + 1]?.s ?? l.e + 1.2) - 0.05 && now < l.e + 1.2);
  if (!ln) return null;
  const a = interpolate(now, [ln.s - 0.05, ln.s + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 0, right: 0, top: 862, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 6}px)` }}>
    <span style={{ fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif", fontSize: 38, fontWeight: 600, letterSpacing: 0.2, lineHeight: 1.2,
      padding: "6px 16px", borderRadius: 8, background: "rgba(0,0,0,0.28)", textShadow: "0 2px 8px rgba(0,0,0,0.85)" }}>
      {ln.words.map((w, i) => <span key={i} style={{ color: now >= w.s ? "#fff" : "rgba(255,255,255,0.55)" }}>{w.w}{i < ln.words.length - 1 ? " " : ""}</span>)}
    </span>
  </div>;
};

export const Preview: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 14, DURATION - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: "#000", color: "#fff" }}>
    <svg width="0" height="0" style={{ position: "absolute" }}>
      {Array.from({ length: 30 }, (_, i) => <filter key={i} id={`hblur${i}`}><feGaussianBlur stdDeviation={`${i * 2} 0`} /></filter>)}
    </svg>
    {SHOTS.map((s, i) => <Sequence key={s.id} from={sec(s.start)} durationInFrames={sec(s.end) - sec(s.start)} premountFor={24}>
      <ShotView s={s} prevOut={i ? SHOTS[i - 1].out ?? "cut" : "cut"} />
    </Sequence>)}
    <Grain f={f} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    <Captions />
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeOut }} />
  </AbsoluteFill>;
};
