// Alcala "mix" sample (16:9, 24 fps): the four looks the owner approved, switched on the narration's beats.
//   A = Blender reconstruction shots (media/shot_*.mp4, rendered by blender/studio.py)
//   B = evidence wall (cork, polaroids, typed cards, red string) with a moving camera
//   C = serif cinema (huge narrow serif words over a blue-graded image)
//   D = isometric miniature of the studio
// Every cue is timed from voice/sample.wav.words.json. Same voice as the first sample.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { FPS } from "./Sample";
import { Box, Callout, Fig, P, Pin, Stool, ransom } from "./Styles";

export const MIX_FRAMES = Math.round(67.6 * FPS);
loadFont({ family: "Instrument Serif", url: staticFile("fonts/instrument-serif-latin-400-normal.woff2"), weight: "400", format: "woff2" });
loadFont({ family: "Instrument Serif", url: staticFile("fonts/instrument-serif-latin-400-italic.woff2"), weight: "400", style: "italic", format: "woff2" });

export const SANS = "'Inter Tight', Arial, sans-serif";
export const SERIF = "Newsreader, 'Times New Roman', serif";
export const NARROW = "'Instrument Serif', Newsreader, serif";
export const TYPE = "'Courier Prime', 'Courier New', monospace";
export const RED = "#C62B1E", CREAM = "#F6F0E2", INK = "#16130F", GOLD = "#F3C21D", BLUE = "#0243F1";

// ---------- time helpers (seconds) ----------
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const inout = Easing.bezier(0.65, 0, 0.35, 1);
export const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));
export const pop = (t: number, a: number, d = 0.35) => {
  const x = clamp((t - a) / d);
  if (x <= 0) return 0;
  return 1 + Math.sin(x * Math.PI) * 0.12 * (1 - x) - Math.pow(1 - x, 3);
};
export const on = (t: number, a: number, b = 1e9) => t >= a && t < b;
// keyframed camera: [time, x, y, zoom][] with eased moves between holds
export type K = [number, number, number, number];
export const cam = (t: number, ks: K[]) => {
  if (t <= ks[0][0]) return ks[0].slice(1) as [number, number, number];
  for (let i = 0; i < ks.length - 1; i++) {
    const [a, ...p] = ks[i], [b, ...q] = ks[i + 1];
    if (t <= b) { const k = inout(clamp((t - a) / (b - a))); return p.map((v, j) => v + (q[j] - v) * k) as [number, number, number]; }
  }
  return ks[ks.length - 1].slice(1) as [number, number, number];
};

// ---------- shared pieces ----------
export const Grain: React.FC<{ t: number; o?: number }> = ({ t, o = 0.1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o, mixBlendMode: "overlay" }}>
    <Img src={staticFile(`media/grain${Math.floor(t * 12) % 4}.png`)} style={{ width: "100%", height: "100%" }} />
  </AbsoluteFill>
);
export const Vig: React.FC<{ o?: number }> = ({ o = 0.55 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,${o}) 100%)` }} />;
export const Bars: React.FC<{ h?: number }> = ({ h = 96 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: h, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 1920, height: h, background: "#000" }} />
  </>
);
export const Shot: React.FC<{ name: string; from?: number; style?: React.CSSProperties }> = ({ name, from = 0, style }) => (
  <OffthreadVideo src={staticFile(`media/shot_${name}.mp4`)} muted startFrom={Math.round(from * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
);
export const Clip: React.FC<{ src: string; from?: number; style?: React.CSSProperties }> = ({ src, from = 0, style }) => (
  <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
);
// a word that rises in on its spoken time
export const W: React.FC<{ t: number; a: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, a, children, style }) => {
  const p = ramp(t, a, a + 0.28);
  return <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)`, marginRight: "0.26em", ...style }}>{children}</span>;
};
export const words = (t: number, list: [string, number][], style?: React.CSSProperties) => list.map(([w, a], i) => <W key={i} t={t} a={a} style={style}>{w}</W>);
export const Typed: React.FC<{ t: number; a: number; text: string; cps?: number; style?: React.CSSProperties }> = ({ t, a, text, cps = 24, style }) => {
  if (t < a) return null;
  const n = Math.floor((t - a) * cps);
  return <span style={{ fontFamily: TYPE, whiteSpace: "pre", ...style }}>{text.slice(0, n)}<span style={{ opacity: n < text.length && Math.floor(t * 6) % 2 ? 1 : 0 }}>▌</span></span>;
};
export const Small: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.32em", textTransform: "uppercase", ...style }}>{children}</div>
);
// blue serif-cinema grade over any picture
export const BlueGrade: React.FC<{ children: React.ReactNode; zoom?: number; blur?: number; side?: number }> = ({ children, zoom = 1, blur = 0, side = 0.85 }) => (
  <AbsoluteFill style={{ background: "#020A2A" }}>
    <AbsoluteFill style={{ transform: `scale(${zoom})`, filter: `grayscale(1) contrast(1.25) brightness(0.85) blur(${blur}px)` }}>{children}</AbsoluteFill>
    <AbsoluteFill style={{ background: BLUE, mixBlendMode: "multiply", opacity: 0.88 }} />
    <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(1,10,60,${side}) 0%, rgba(1,10,60,0.15) 70%)` }} />
  </AbsoluteFill>
);
export const Flash: React.FC<{ t: number; a: number; d?: number; c?: string }> = ({ t, a, d = 0.3, c = "#fff" }) =>
  on(t, a - 0.05, a + d) ? <AbsoluteFill style={{ background: c, opacity: 1 - clamp((t - a) / d) }} /> : null;
export const Static: React.FC<{ t: number; a: number; b: number; from?: number }> = ({ t, a, b, from = 0 }) =>
  on(t, a, b) ? <AbsoluteFill style={{ opacity: 0.8 }}><Clip src="media/static.mp4" from={from} /></AbsoluteFill> : null;

// ================= the edit =================
export const Mix: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {on(t, 0, 4.16) && <M1 t={t} />}
      {on(t, 4.16, 7.74) && <M2 t={t} />}
      {on(t, 7.74, 16.06) && <M3 t={t} />}
      {on(t, 16.06, 22.3) && <M4 t={t} />}
      {on(t, 22.3, 25.95) && <M5 t={t} />}
      {on(t, 25.95, 31.0) && <M6 t={t} />}
      {on(t, 31.0, 44.15) && <M7 t={t} />}
      {on(t, 44.15, 49.8) && <M8 t={t} />}
      {on(t, 49.8, 54.28) && <M9 t={t} />}
      {on(t, 54.28, 65.35) && <M10 t={t} />}
      {on(t, 65.35) && <M12 t={t} />}
      <Flash t={t} a={4.16} d={0.25} />
      <Static t={t} a={15.98} b={16.16} from={1} />
      <Static t={t} a={25.88} b={26.06} from={2} />
      <Flash t={t} a={44.15} d={0.45} />
      <Grain t={t} />
      <Audio src={staticFile("voice.wav")} />
    </AbsoluteFill>
  );
};

// 0-4.16  "It's 1978. You're at home, and the TV is on."  (C → a TV that switches on into the 3D studio)
const M1: React.FC<{ t: number }> = ({ t }) => {
  const yr = ramp(t, 0.2, 0.9), yrOut = ramp(t, 1.9, 2.4);
  const tvIn = ramp(t, 2.0, 2.6), power = ramp(t, 3.38, 3.62);
  const push = interpolate(t, [3.55, 4.16], [1, 2.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#05060C" }}>
      {/* the year */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: yr * (1 - yrOut), transform: `scale(${1.08 - 0.08 * yr + 0.1 * yrOut})` }}>
        <div style={{ fontFamily: NARROW, fontSize: 420, color: GOLD, letterSpacing: `${-0.02 + 0.06 * (1 - yr)}em`, lineHeight: 1 }}>1978.</div>
      </AbsoluteFill>
      {/* the living-room TV, lit only by its own screen */}
      <AbsoluteFill style={{ opacity: tvIn, transform: `scale(${push * (0.96 + 0.04 * tvIn)})`, transformOrigin: "50% 46%" }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, rgba(120,150,255,${0.25 * power}), rgba(0,0,0,0) 55%)` }} />
        <div style={{ position: "absolute", left: 560, top: 190, width: 800, height: 600, borderRadius: 40, background: "linear-gradient(160deg,#4A3020,#241509)",
          boxShadow: `0 50px 120px rgba(0,0,0,0.8), 0 0 ${160 * power}px rgba(120,150,255,${0.35 * power})` }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 560, height: 420, borderRadius: 50, overflow: "hidden", background: "#0B0C10", boxShadow: "inset 0 0 50px rgba(0,0,0,0.9)" }}>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(${50 * (1 - power)}% 0 ${50 * (1 - power)}% 0)`, filter: "saturate(0.8) contrast(1.1)" }}>
              <Shot name="wide" from={0} />
            </div>
            {power > 0 && power < 1 && <div style={{ position: "absolute", left: 0, top: 206, width: 560, height: 8, background: "#fff", boxShadow: "0 0 30px #fff" }} />}
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.16), rgba(0,0,0,0) 45%)" }} />
          </div>
          {[120, 240].map((y) => <div key={y} style={{ position: "absolute", left: 650, top: y, width: 90, height: 90, borderRadius: 45, background: "#1C1008", boxShadow: "inset 0 0 0 8px #6E5033" }} />)}
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 645, top: 380 + i * 18, width: 100, height: 6, borderRadius: 3, background: "#1C1008" }} />)}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 860, width: 1920, textAlign: "center", opacity: tvIn * (1 - ramp(t, 3.5, 3.7)) }}>
        <Small style={{ color: "#8C93B8" }}>You're at home</Small>
      </div>
      <Vig o={0.7} />
    </AbsoluteFill>
  );
};

// ---------- D: the isometric miniature of the studio ----------
export const MEN: [number, number][] = [[1.4, -2.2], [1.9, -0.5], [2.4, 1.2]];
export type DioProps = { t: number; plat: number; stripes: number; woman: number; wall: number; men: [number, number, number]; cam?: number;
  sight?: number; stoolHi?: [number, number, number]; wallHi?: number; cards?: number; dimMen?: number };
export const Diorama: React.FC<DioProps> = ({ t, plat, stripes, woman, wall, men, cam: z = 1, sight = 1e9, stoolHi, wallHi = 1e9, cards = 1e9, dimMen = 0 }) => {
  const drop = (a: number, h = 90) => { const p = pop(t, a, 0.45); return { transform: `translate(0px, ${-(1 - Math.min(1, p)) * h}px)`, opacity: clamp((t - a) / 0.15) }; };
  const wallP = ramp(t, wall, wall + 0.5);
  const sp = ramp(t, sight, sight + 0.5);
  const [wx, wy] = P(-2.6, -0.4, 1.95), [mx, my] = P(1.9, -0.5, 1.95), [cx, cy] = P(0, -0.45, 1.95);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${z})`, transformOrigin: "52% 50%" }}>
      <g style={drop(plat, 40)}><Box x={-5} y={-4} w={10} d={8} h={0.4} c={["#3B2F4A", "#231C2E", "#2C2338"]} /></g>
      {Array.from({ length: 10 }).map((_, i) => (
        <g key={i} style={drop(stripes + i * 0.05, 120)}>
          <Box x={-5 + i} y={-4.2} z={0.4} w={1} d={0.2} h={3.2} c={[["#D9772B", "#D9A42B", "#6E4326"][i % 3], ["#A65A20", "#A67D20", "#4E2F1B"][i % 3], ["#B8641F", "#B88A22", "#5C381F"][i % 3]]} />
        </g>
      ))}
      {/* the wall grows up out of the floor */}
      <g style={{ opacity: wallP > 0 ? 1 : 0 }}>
        <Box x={-0.25} y={-3.2} z={0.4} w={0.5} d={5.4} h={2.2 * Math.max(0.01, wallP)} c={["#E8A23C", "#B07220", "#C9852A"]} stroke={t > wallHi ? GOLD : "#0E1020"} />
      </g>
      <g style={drop(woman)}><Stool x={-2.6} y={-0.4} /><Fig x={-2.6} y={-0.4} z={1.35} c="#E8E2D2" /></g>
      {MEN.map(([x, y], i) => (
        <g key={i} style={{ ...drop(men[i]), opacity: clamp((t - men[i]) / 0.15) * (i === 0 ? 1 : 1 - 0.6 * dimMen) }}>
          <Stool x={x} y={y} /><Fig x={x} y={y} z={1.35} c={i === 0 ? "#0E0F1A" : "#2B2E46"} />
          {stoolHi && t > stoolHi[i] && (() => { const [sx, sy] = P(x, y, 0.9); const p = pop(t, stoolHi[i]); return (
            <g transform={`translate(${sx},${sy + 46}) scale(${p})`}><circle r={24} fill={GOLD} /><text y={9} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill={INK}>{i + 1}</text></g>
          ); })()}
        </g>
      ))}
      {/* her line of sight, stopped by the wall */}
      {sp > 0 && (
        <g>
          <line x1={wx} y1={wy} x2={wx + (cx - wx) * sp} y2={wy + (cy - wy) * sp} stroke={CREAM} strokeWidth={3} strokeDasharray="10 10" />
          <line x1={cx} y1={cy} x2={mx} y2={my} stroke={CREAM} strokeWidth={3} strokeDasharray="10 10" opacity={0.25 * sp} />
          {t > sight + 0.45 && <g transform={`translate(${cx},${cy}) scale(${pop(t, sight + 0.45)})`}><path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke={RED} strokeWidth={9} strokeLinecap="round" /></g>}
        </g>
      )}
      {/* cheeky question cards float out of her seat */}
      {[0, 1, 2].map((i) => {
        const a = cards + i * 0.22, p = ramp(t, a, a + 0.9);
        if (p <= 0) return null;
        const [qx, qy] = P(-2.6, -0.4, 2.6);
        return (
          <g key={i} transform={`translate(${qx + (i - 1) * 90 * p - 40},${qy - 40 - 130 * p - i * 20}) rotate(${(i - 1) * 8})`} opacity={Math.min(1, p * 2)}>
            <rect x={-46} y={-32} width={92} height={64} rx={5} fill={CREAM} stroke="#0E1020" strokeWidth={2} />
            <text y={18} textAnchor="middle" fontFamily={NARROW} fontSize={56} fill={RED}>?</text>
          </g>
        );
      })}
    </svg>
  );
};

// 4.16-7.74  "A young woman is about to choose a date from three men she can't see."
const M2: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1C2340, #0A0C18 75%)" }}>
    <Diorama t={t} plat={4.16} stripes={4.2} woman={4.34} wall={6.6} men={[6.02, 6.16, 6.3]} cam={interpolate(t, [4.16, 7.74], [1.0, 1.07])} sight={6.74} wallHi={6.74} />
    <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${interpolate(t, [4.16, 7.74], [1.0, 1.07])})`, transformOrigin: "52% 50%" }}>
      {t > 4.6 && <g opacity={ramp(t, 4.6, 4.9)}><Callout from={P(-2.6, -0.4, 2.2)} to={[520, 560]} text="A YOUNG WOMAN" /></g>}
      {t > 6.4 && <g opacity={ramp(t, 6.4, 6.7)}><Callout from={P(1.9, -0.5, 2.3)} to={[1560, 330]} text="THREE MEN" red /></g>}
    </svg>
    <div style={{ position: "absolute", left: 90, top: 860 }}>
      <Small style={{ color: "#9AA3C8" }}>Studio · September 1978</Small>
      <div style={{ fontFamily: SERIF, fontSize: 70, color: CREAM, marginTop: 8 }}>{words(t, [["Three", 6.02], ["men", 6.3], ["she", 6.54], ["can't", 6.74], ["see", 7.02]])}</div>
    </div>
    <Vig o={0.5} />
  </AbsoluteFill>
);

// 7.74-16.06  A: slow push on Bachelor No. 1. "Behind the wall… smiling. Funny, confident, a photographer. She picks him."
const M3: React.FC<{ t: number }> = ({ t }) => {
  const picked = ramp(t, 14.86, 15.1);
  const line = (w: string, a: number, gold = false) => {
    const p = ramp(t, a, a + 0.35);
    return (
      <div style={{ fontFamily: NARROW, fontSize: 118, lineHeight: 1.0, color: gold ? GOLD : CREAM, opacity: p * (1 - 0.55 * picked), transform: `translateX(${(1 - p) * -40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>{w}</div>
    );
  };
  return (
    <AbsoluteFill>
      <Shot name="push" />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: 150, top: 250 }}>
        <div style={{ opacity: ramp(t, 8.66, 9.0) }}>
          <Small style={{ color: "#E7C9A9" }}>Behind the wall</Small>
          <div style={{ fontFamily: SERIF, fontSize: 64, color: CREAM, marginTop: 10 }}>Bachelor No. 1</div>
          <div style={{ width: 110 * ramp(t, 8.9, 9.4), height: 3, background: RED, marginTop: 22, marginBottom: 34 }} />
        </div>
        {line("Funny.", 10.8)}
        {line("Confident.", 11.94)}
        {line("A photographer.", 13.38, true)}
        {t > 14.86 && (
          <div style={{ display: "inline-block", marginTop: 34, transform: `scale(${pop(t, 14.86)}) rotate(-3deg)`, transformOrigin: "0 50%", background: RED, color: CREAM,
            fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "0.08em", padding: "10px 24px", boxShadow: "0 14px 30px rgba(0,0,0,0.5)" }}>SHE PICKS HIM</div>
        )}
      </div>
      <Bars />
      <Vig o={0.45} />
    </AbsoluteFill>
  );
};

// 16.06-22.3  C: "What she doesn't know… has already killed at least four women."
const M4: React.FC<{ t: number }> = ({ t }) => {
  const first = 1 - ramp(t, 19.0, 19.3);
  const four = pop(t, 21.34, 0.45);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [16.06, 22.3], [1.25, 1.4])} blur={3} side={0.9}>
        <Img src={staticFile("media/studio.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "65% 40%" }} />
      </BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 300, opacity: first, fontFamily: SANS, fontSize: 64, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.35 }}>
        <div>{words(t, [["What", 16.06], ["she", 16.18], ["doesn't", 16.3], ["know,", 16.56]])}</div>
        <div style={{ color: "#C9D6FF" }}>{words(t, [["what", 17.04], ["nobody", 17.22], ["in", 17.58], ["that", 17.84], ["studio", 17.94], ["knows…", 18.26]])}</div>
      </div>
      {t > 19.2 && (
        <div style={{ position: "absolute", left: 140, top: 190 }}>
          <div style={{ fontFamily: SANS, fontSize: 54, color: "#fff", letterSpacing: "-0.02em" }}>
            {words(t, [["this", 19.36], ["charming", 19.56], ["man", 19.88], ["has", 20.2], ["already", 20.4], ["killed", 20.72], ["at", 21.04], ["least", 21.18]])}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", marginTop: -10 }}>
            <div style={{ fontFamily: NARROW, fontSize: 560, color: GOLD, lineHeight: 0.95, transform: `scale(${four})`, transformOrigin: "30% 80%", opacity: four > 0 ? 1 : 0 }}>4</div>
            <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: "#fff", marginLeft: 30, opacity: ramp(t, 21.64, 21.9), transform: `translateY(${(1 - ramp(t, 21.64, 21.9)) * 30}px)` }}>women.</div>
          </div>
        </div>
      )}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 22.3-25.95  A: the wide studio. "And he's sitting there, on national television, completely free."
const M5: React.FC<{ t: number }> = ({ t }) => {
  const free = ramp(t, 24.96, 25.3);
  return (
    <AbsoluteFill>
      <Shot name="wide" from={0} />
      <div style={{ position: "absolute", right: 120, top: 140, display: "flex", alignItems: "center", gap: 14, background: "rgba(0,0,0,0.5)", padding: "10px 20px", borderRadius: 4,
        border: "2px solid #C62B1E", opacity: ramp(t, 22.5, 22.8) }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: Math.floor(t * 2) % 2 ? "#FF3B2A" : "#6E1A12" }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: "#fff" }}>ON AIR</div>
      </div>
      {/* lower third */}
      <div style={{ position: "absolute", left: 150, bottom: 170, overflow: "hidden" }}>
        <div style={{ transform: `translateX(${(1 - ramp(t, 23.4, 23.8)) * -110}%)`, background: CREAM, padding: "14px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: "0.08em" }}>LIVE</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK }}>National television · 1978</div>
        </div>
      </div>
      {t > 24.9 && (
        <div style={{ position: "absolute", left: 1080, top: 300, opacity: free }}>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 300, color: CREAM, lineHeight: 0.9, transform: `scale(${1.15 - 0.15 * free})`, transformOrigin: "0 50%",
            textShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>free.</div>
          <div style={{ width: 300 * free, height: 4, background: RED, marginTop: 10 }} />
        </div>
      )}
      <Bars />
      <Vig o={0.4} />
    </AbsoluteFill>
  );
};

// 25.95-31.0  D: "Remember when a dating show was just three chairs, a wall, and a list of cheeky questions?"
const M6: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #241B33, #0B0910 75%)" }}>
    <Diorama t={t} plat={-9} stripes={-9} woman={-9} wall={-9} men={[-9, -9, -9]} cam={interpolate(t, [25.95, 31.0], [1.12, 1.0])}
      stoolHi={[27.62, 27.78, 27.92]} wallHi={28.76} cards={29.56} />
    <div style={{ position: "absolute", left: 90, top: 100 }}>
      <Small style={{ color: "#B9A9D0" }}>{words(t, [["Remember", 26.06], ["when…", 26.36]])}</Small>
    </div>
    <div style={{ position: "absolute", left: 90, top: 860, fontFamily: SERIF, fontSize: 64, color: CREAM }}>
      {words(t, [["Three chairs,", 27.62], ["a wall,", 28.76], ["and a list of", 29.42]])}
      <W t={t} a={29.88} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 84 }}>cheeky questions.</W>
    </div>
    <Vig o={0.5} />
  </AbsoluteFill>
);

// ---------- B: the evidence wall (one big board, a moving camera) ----------
export const Board: React.FC<{ w: number; h: number; x: number; y: number; z: number; blur?: number; children: React.ReactNode }> = ({ w, h, x, y, z, blur = 0, children }) => (
  <AbsoluteFill style={{ background: "#5E4529", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `translate(${960 - x * z}px, ${540 - y * z}px) scale(${z})`, filter: blur ? `blur(${blur}px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 40% 35%, #8E6E48, #5A4128 80%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.3, mixBlendMode: "multiply", backgroundImage: `url(${staticFile("media/grain2.png")})`, backgroundSize: "960px 540px" }} />
      {children}
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(255,228,180,0.16), rgba(0,0,0,0.6) 88%)" }} />
  </AbsoluteFill>
);
export const Polaroid: React.FC<{ x: number; y: number; w: number; h: number; rot: number; t: number; a: number; caption?: string; children: React.ReactNode }> = ({ x, y, w, h, rot, t, a, caption, children }) => {
  const p = pop(t, a, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#F4F1EA", padding: "20px 20px 76px", boxSizing: "border-box",
      transform: `rotate(${rot}deg) scale(${p})`, boxShadow: "10px 18px 34px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#111" }}>{children}</div>
      {caption && <div style={{ fontFamily: TYPE, fontSize: 30, color: INK, marginTop: 14 }}>{caption}</div>}
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w: number; rot: number; t: number; a: number; children: React.ReactNode; bg?: string }> = ({ x, y, w, rot, t, a, children, bg = "#FBF8EF" }) => {
  const p = pop(t, a, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, background: bg, padding: "36px 40px", boxSizing: "border-box", transform: `rotate(${rot}deg) scale(${p})`,
      boxShadow: "8px 14px 26px rgba(0,0,0,0.45)", backgroundImage: bg === "#FBF8EF" ? "repeating-linear-gradient(180deg, transparent 0 50px, #9CC3E6 50px 52px)" : undefined }}>{children}</div>
  );
};
export const RedString: React.FC<{ t: number; a: number; from: [number, number]; to: [number, number]; sag?: number }> = ({ t, a, from, to, sag = 80 }) => {
  const p = ramp(t, a, a + 0.6);
  if (p <= 0) return null;
  const d = `M${from[0]},${from[1]} Q${(from[0] + to[0]) / 2},${(from[1] + to[1]) / 2 + sag} ${to[0]},${to[1]}`;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) * 1.15;
  return <path d={d} fill="none" stroke="#B3140C" strokeWidth={5} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};
export const Silhouette: React.FC<{ woman?: boolean }> = ({ woman }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#C98A3E,#6E4326)", alignItems: "center", justifyContent: "flex-end" }}>
    <svg width={260} height={330} viewBox="-130 -330 260 330">
      {woman && <path d="M-62,-210 Q-70,-320 0,-324 Q70,-320 62,-210 Q50,-180 36,-220 L-36,-220 Q-50,-180 -62,-210 Z" fill="#1A120C" />}
      <ellipse cx={0} cy={-255} rx={44} ry={52} fill="#1A120C" />
      <path d="M-90,0 Q-96,-140 -50,-178 Q0,-196 50,-178 Q96,-140 90,0 Z" fill="#1A120C" />
    </svg>
  </AbsoluteFill>
);

// 31.0-44.15  "That show was The Dating Game… September 13th, 1978… Cheryl Bradshaw… She chose Bachelor No. 1. His name was Rodney Alcala."
const M7: React.FC<{ t: number }> = ({ t }) => {
  const [x, y, z] = cam(t, [[31.0, 1000, 420, 1.0], [33.1, 1060, 430, 1.04], [33.6, 2320, 520, 1.15], [37.0, 2360, 540, 1.2], [37.5, 880, 1400, 1.12],
    [40.0, 900, 1420, 1.15], [40.5, 1520, 1320, 0.78], [42.0, 1540, 1330, 0.8], [42.5, 2280, 1420, 1.2], [43.45, 2300, 1400, 1.28], [44.15, 2288, 1290, 4.6]]);
  const zin = interpolate(t, [43.45, 44.15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Board w={3400} h={2200} x={x} y={y} z={z} blur={zin > 0.5 ? (zin - 0.5) * 6 : 0}>
        {/* the show's name in cut-out letters */}
        <div style={{ position: "absolute", left: 330, top: 300, width: 1500, opacity: t > 31.0 ? 1 : 0 }}>
          <div style={{ fontFamily: TYPE, fontSize: 40, color: "#F4EEDF", marginBottom: 24, opacity: ramp(t, 31.08, 31.4) }}>THE SHOW:</div>
          {t > 31.94 && <div style={{ transform: `scale(${pop(t, 31.94)})`, transformOrigin: "0 50%" }}>{ransom("THE DATING GAME", 5)}</div>}
        </div>
        {/* TV listing clipping */}
        <Card x={1980} y={260} w={700} rot={2.5} t={t} a={33.3} bg="#E9DFC4">
          <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 34, color: INK, borderBottom: "3px solid #16130F", paddingBottom: 8, marginBottom: 18 }}>TELEVISION · TONIGHT</div>
          <div style={{ fontFamily: TYPE, fontSize: 40, color: INK, lineHeight: 1.4 }}>
            <Typed t={t} a={33.7} text={"THE DATING GAME"} /><br />
            <Typed t={t} a={34.56} text={"aired Sept. 13, 1978"} cps={20} style={{ background: t > 35.8 ? GOLD : "transparent" }} />
          </div>
        </Card>
        <Pin x={2330} y={275} c="#2A57C9" />
        {/* the bachelorette */}
        <Polaroid x={520} y={1080} w={520} h={560} rot={-3} t={t} a={37.1} caption="the bachelorette"><Silhouette woman /></Polaroid>
        <Card x={1080} y={1180} w={540} rot={1.5} t={t} a={38.5}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "52px" }}>
            <Typed t={t} a={38.72} text={"CHERYL\nBRADSHAW"} cps={18} />
          </div>
        </Card>
        {/* Bachelor No. 1: a still of our 3D reconstruction */}
        <Polaroid x={1960} y={1060} w={660} h={560} rot={2} t={t} a={40.3} caption="Bachelor No. 1">
          <Img src={staticFile("media/studio.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% 45%", filter: "sepia(0.3) contrast(1.1)" }} />
        </Polaroid>
        <Card x={2060} y={1700} w={520} rot={-2} t={t} a={42.3} bg="#F4EEDF">
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK }}><Typed t={t} a={42.72} text={"RODNEY ALCALA"} cps={22} /></div>
        </Card>
        <svg width={3400} height={2200} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <RedString t={t} a={40.5} from={[780, 1095]} to={[2290, 1075]} sag={160} />
          <RedString t={t} a={38.0} from={[2330, 275]} to={[780, 1095]} sag={120} />
          {t > 43.18 && (() => { const p = ramp(t, 43.18, 43.6); const len = 1300; return (
            <ellipse cx={2320} cy={1780} rx={300} ry={95} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform="rotate(-3 2320 1780)" />
          ); })()}
        </svg>
        <Pin x={780} y={1095} /><Pin x={2290} y={1075} /><Pin x={1350} y={1195} c="#2A57C9" />
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 44.15-49.8  A: the lights go out. "And then, once the cameras stopped, she did something… She said no."
const M8: React.FC<{ t: number }> = ({ t }) => {
  const no = ramp(t, 48.38, 48.6);
  return (
    <AbsoluteFill>
      <Shot name="lightsoff" />
      <div style={{ position: "absolute", left: 150, bottom: 170, opacity: ramp(t, 45.3, 45.6) * (1 - no) }}>
        <Small style={{ color: "#E7C9A9" }}>After the cameras stopped</Small>
      </div>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * no})` }} />
      {t > 48.3 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: SANS, fontSize: 56, color: "#fff", opacity: ramp(t, 48.38, 48.6) }}>She said</div>
          <div style={{ fontFamily: NARROW, fontSize: 520, color: RED, lineHeight: 0.85, transform: `scale(${pop(t, 48.74, 0.4)})`, textShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>no.</div>
        </div>
      )}
      <Bars />
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// 49.8-54.28  C: "So how did a man like that end up on one of America's most popular dating shows?"
const M9: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <BlueGrade zoom={interpolate(t, [49.8, 54.28], [1.0, 1.12])} side={0.85}><Shot name="push" from={2} /></BlueGrade>
    <div style={{ position: "absolute", left: 140, top: 300 }}>
      <div style={{ fontFamily: SANS, fontSize: 60, color: "#fff", letterSpacing: "-0.02em" }}>
        {words(t, [["So", 49.8], ["how", 50.0], ["did", 50.16], ["a", 50.34], ["man", 50.48], ["like", 50.64], ["that", 50.82]])}
      </div>
      <div style={{ fontFamily: SANS, fontSize: 60, color: "#C9D6FF", letterSpacing: "-0.02em", marginTop: 6 }}>
        {words(t, [["end", 51.02], ["up", 51.22], ["on", 51.44], ["one", 51.62], ["of", 51.74], ["America's", 51.88]])}
      </div>
      <div style={{ fontFamily: NARROW, fontSize: 250, color: GOLD, lineHeight: 0.95, marginTop: 20, letterSpacing: "-0.02em" }}>
        {words(t, [["most", 52.38], ["popular", 52.72]])}
      </div>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: "#fff", lineHeight: 1 }}>{words(t, [["dating", 53.26], ["shows?", 53.54]])}</div>
    </div>
    <Vig o={0.5} />
  </AbsoluteFill>
);

// 54.28-65.35  B: the 40-year timeline on the wall, three trials, then a whip back to 1968:
//              "a little girl, a passing car, and a stranger who refused to look away."
export const YX = (yr: number) => 500 + (yr - 1968) * 130;
const M10: React.FC<{ t: number }> = ({ t }) => {
  const [x, y, z] = cam(t, [[54.28, 1800, 900, 0.95], [55.1, 1800, 900, 0.95], [55.7, 3230, 700, 0.31], [58.1, 3230, 700, 0.32], [58.6, 5960, 980, 0.85],
    [60.28, 5980, 980, 0.88], [60.9, 560, 900, 0.95], [61.55, 560, 920, 1.0], [62.1, 1040, 1990, 0.82], [65.35, 1040, 1990, 0.86]]);
  const whip = t > 60.28 && t < 60.9 ? Math.sin(clamp((t - 60.28) / 0.62) * Math.PI) * 14 : 0;
  const years = Math.round(interpolate(t, [55.4, 56.1], [0, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const trials: [number, number, string][] = [[1980, 56.66, "TRIAL 1"], [1986, 56.92, "TRIAL 2"], [2010, 57.26, "TRIAL 3"]];
  const items: [number, string, string, boolean][] = [[1968, "1968", "the first case", true], [1971, "1971", "arrested · New Hampshire", false], [1978, "1978", "The Dating Game", true],
    [1980, "1980", "first conviction", false], [1986, "1986", "convicted again", true], [2003, "2003", "overturned again", false], [2010, "2010", "guilty · death sentence", true]];
  return (
    <AbsoluteFill>
      <Board w={6400} h={2500} x={x} y={y} z={z} blur={whip}>
        {/* the string timeline */}
        <svg width={6400} height={2500} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${YX(1966)},900 L${YX(2012)},900`} stroke="#B3140C" strokeWidth={7} />
        </svg>
        {items.map(([yr, label, sub, up]) => (
          <div key={yr} style={{ position: "absolute", left: YX(yr) - 200, top: up ? 520 : 960, width: 400, background: yr === 1978 ? "#F2D23C" : "#FBF8EF", padding: "22px 20px",
            boxSizing: "border-box", transform: `rotate(${((yr * 7) % 5) - 2}deg)`, boxShadow: "6px 12px 22px rgba(0,0,0,0.45)", textAlign: "center" }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 76, color: INK }}>{label}</div>
            <div style={{ fontFamily: TYPE, fontSize: 32, color: "#4A3A28", marginTop: 6 }}>{sub}</div>
          </div>
        ))}
        {items.map(([yr]) => <Pin key={yr} x={YX(yr)} y={900} />)}
        {/* "40+ years" in cut-out letters across the top */}
        {t > 55.4 && (
          <div style={{ position: "absolute", left: YX(1968), top: 60, transform: `scale(${3.2 * pop(t, 55.4)})`, transformOrigin: "0 0" }}>
            {ransom(`${years}  YEARS`, 2)}
          </div>
        )}
        {trials.map(([yr, a, label]) => t > a && (
          <div key={yr} style={{ position: "absolute", left: YX(yr) - 260, top: yr === 1980 ? 1180 : 230, width: 520, textAlign: "center",
            transform: `rotate(-8deg) scale(${1.6 - 0.6 * ramp(t, a, a + 0.18)})`, opacity: ramp(t, a, a + 0.1),
            border: "10px solid #C62B1E", color: "#C62B1E", fontFamily: SANS, fontWeight: 800, fontSize: 120, letterSpacing: "0.06em", padding: "6px 0", mixBlendMode: "multiply" }}>{label}</div>
        ))}
        {t > 58.3 && (
          <div style={{ position: "absolute", left: YX(2010) - 450, top: 1280, width: 900, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 110, color: CREAM,
            opacity: ramp(t, 58.4, 58.8), textShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>finally stopped.</div>
        )}
        {/* 1968: three polaroids below the first card */}
        <Polaroid x={130} y={1640} w={560} h={600} rot={-2} t={t} a={61.66} caption="a little girl">
          <AbsoluteFill style={{ background: "linear-gradient(180deg,#5C6E7A,#2E2620)", alignItems: "center", justifyContent: "flex-end" }}>
            <svg width={220} height={340} viewBox="-110 -340 220 340">
              <ellipse cx={0} cy={-260} rx={40} ry={46} fill="#0C0A08" />
              <path d="M-46,-205 L46,-205 L76,-40 L-76,-40 Z" fill="#0C0A08" />
              <rect x={-34} y={-40} width={20} height={40} fill="#0C0A08" /><rect x={14} y={-40} width={20} height={40} fill="#0C0A08" />
            </svg>
          </AbsoluteFill>
        </Polaroid>
        <Polaroid x={760} y={1620} w={560} h={600} rot={1.5} t={t} a={62.54} caption="a passing car">
          <Clip src="media/headlights.mp4" from={1} style={{ filter: "contrast(1.1) sepia(0.2)" }} />
        </Polaroid>
        <Polaroid x={1390} y={1650} w={560} h={600} rot={-1} t={t} a={63.44} caption="a stranger">
          {(() => { const eye = ramp(t, 64.14, 64.6); return (
            <AbsoluteFill style={{ background: "#2E2620", alignItems: "center", justifyContent: "center" }}>
              <svg width={420} height={260} viewBox="-210 -130 420 260">
                <path d={`M-180,0 Q0,${-120 * Math.max(0.05, eye)} 180,0 Q0,${120 * Math.max(0.05, eye)} -180,0 Z`} fill={CREAM} />
                {eye > 0.3 && <circle r={58 * eye} fill={RED} />}{eye > 0.3 && <circle r={26 * eye} fill="#0C0A08" />}
              </svg>
            </AbsoluteFill>
          ); })()}
        </Polaroid>
        <Pin x={410} y={1660} /><Pin x={1040} y={1640} /><Pin x={1670} y={1670} />
      </Board>
      {t > 60.28 && t < 60.9 && <div style={{ position: "absolute", right: 120, top: 110, fontFamily: TYPE, fontWeight: 700, fontSize: 60, color: CREAM, textShadow: "0 0 20px #000" }}>◀◀ 10 YEARS</div>}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// 65.35-end  C: chapter card
const M12: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ opacity: 1 - ramp(t, 67.05, 67.6) }}>
    <BlueGrade zoom={interpolate(t, [65.35, 67.6], [1.05, 1.12])} blur={4} side={0.6}><Clip src="media/headlights.mp4" from={3} /></BlueGrade>
    <div style={{ position: "absolute", left: 0, top: 360, width: 1920, textAlign: "center", opacity: ramp(t, 65.45, 65.9), transform: `translateY(${(1 - ramp(t, 65.45, 66.0)) * 24}px)` }}>
      <Small style={{ color: GOLD }}>Chapter one</Small>
      <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: "#fff", lineHeight: 1.0, marginTop: 30 }}>The driver who didn't<br />look away</div>
    </div>
    <Vig o={0.6} />
  </AbsoluteFill>
);
