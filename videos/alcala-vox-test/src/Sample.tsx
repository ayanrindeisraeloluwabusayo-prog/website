// Alcala Vox-style sample (16:9, 24 fps). Every visual is timed from the Voice E word timings in voice/sample.wav.words.json.
// Look: warm paper, black ink, one red, a 70s studio palette for the dating show, film grain. No real faces are shown:
// people are drawn silhouettes; the few stock clips are Pixabay (see CREDITS.md).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const FPS = 24;
export const FRAMES = Math.round(67.6 * FPS);

for (const w of ["400", "500", "700", "800"]) loadFont({ family: "Inter Tight", url: staticFile(`fonts/inter-tight-latin-${w}-normal.woff2`), weight: w, format: "woff2" });
loadFont({ family: "Newsreader", url: staticFile("fonts/newsreader-latin-500-normal.woff2"), weight: "500", format: "woff2" });
loadFont({ family: "Newsreader", url: staticFile("fonts/newsreader-latin-500-italic.woff2"), weight: "500", style: "italic", format: "woff2" });
for (const w of ["400", "700"]) loadFont({ family: "Courier Prime", url: staticFile(`fonts/courier-prime-latin-${w}-normal.woff2`), weight: w, format: "woff2" });

const SANS = "'Inter Tight', Arial, sans-serif";
const SERIF = "Newsreader, 'Times New Roman', serif";
const TYPE = "'Courier Prime', 'Courier New', monospace";
const PAPER = "#ECE4D3", INK = "#16130F", RED = "#C62B1E", DARK = "#100E0C", CREAM = "#F6F0E2";
const ORANGE = "#D9772B", BROWN = "#6E4326", MUSTARD = "#D9A42B", TEAL = "#2F6F6A";

// ---------- time helpers (seconds) ----------
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
// a small overshoot "pop" (0 -> 1), 0.35 s long
const pop = (t: number, a: number) => {
  const x = clamp((t - a) / 0.35);
  if (x <= 0) return 0;
  return 1 + Math.sin(x * Math.PI) * 0.12 * (1 - x) - Math.pow(1 - x, 3);
};
const on = (t: number, a: number, b = 1e9) => t >= a && t < b;

// ---------- shared pieces ----------
const Grain: React.FC<{ t: number; o?: number }> = ({ t, o = 0.09 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o, mixBlendMode: "overlay" }}>
    <Img src={staticFile(`media/grain${Math.floor(t * 12) % 4}.png`)} style={{ width: "100%", height: "100%" }} />
  </AbsoluteFill>
);
const Vignette: React.FC<{ o?: number }> = ({ o = 0.55 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${o}) 100%)` }} />
);
const Paper: React.FC<{ c?: string }> = ({ c = PAPER }) => (
  <AbsoluteFill style={{ background: c }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.35), rgba(0,0,0,0) 60%)" }} />
  </AbsoluteFill>
);
const Clip: React.FC<{ src: string; from?: number; style?: React.CSSProperties }> = ({ src, from = 0, style }) => (
  <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
);

// typewriter text: characters appear from `a`, `cps` characters per second
const Typed: React.FC<{ t: number; a: number; text: string; cps?: number; style?: React.CSSProperties }> = ({ t, a, text, cps = 22, style }) => {
  const n = Math.max(0, Math.floor((t - a) * cps));
  if (t < a) return null;
  return <span style={{ fontFamily: TYPE, whiteSpace: "pre", ...style }}>{text.slice(0, n)}<span style={{ opacity: n < text.length && Math.floor(t * 6) % 2 ? 1 : 0 }}>▌</span></span>;
};

// a hand-drawn marker ellipse that draws itself
const MarkerCircle: React.FC<{ t: number; a: number; cx: number; cy: number; rx: number; ry: number; color?: string; w?: number }> = ({ t, a, cx, cy, rx, ry, color = RED, w = 9 }) => {
  const p = ramp(t, a, a + 0.45);
  if (p <= 0) return null;
  // slightly open spiral: start a bit above, overshoot past the start
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60, ang = -Math.PI * 0.55 + k * Math.PI * 2.15;
    const r = 1 + 0.06 * Math.sin(k * 7) - 0.05 * k;
    pts.push(`${(cx + Math.cos(ang) * rx * r).toFixed(1)},${(cy + Math.sin(ang) * ry * r).toFixed(1)}`);
  }
  const len = 2 * Math.PI * Math.max(rx, ry) * 1.15;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.92} />
    </svg>
  );
};

// seated silhouette, drawn facing the camera. (x, y) = bottom centre of the stool.
const Person: React.FC<{ x: number; y: number; s?: number; color?: string; woman?: boolean; smile?: number; o?: number }> = ({ x, y, s = 1, color = INK, woman, smile = 0, o = 1 }) => (
  <svg width={260} height={420} viewBox="-130 -400 260 420" style={{ position: "absolute", left: x - 130 * s, top: y - 400 * s, width: 260 * s, height: 420 * s, opacity: o, overflow: "visible" }}>
    {/* stool */}
    <rect x={-46} y={-150} width={92} height={14} rx={7} fill={BROWN} />
    <rect x={-6} y={-136} width={12} height={128} fill={BROWN} />
    <rect x={-40} y={-12} width={80} height={10} rx={5} fill={BROWN} />
    <rect x={-34} y={-80} width={68} height={7} rx={3} fill={BROWN} />
    {/* legs */}
    <path d="M-38,-160 L-44,-60 L-60,-60 L-60,-48 L-28,-48 L-20,-150 Z" fill={color} />
    <path d="M38,-160 L44,-60 L60,-60 L60,-48 L28,-48 L20,-150 Z" fill={color} />
    {/* torso */}
    <path d="M-62,-160 Q-66,-262 -40,-282 Q0,-296 40,-282 Q66,-262 62,-160 Z" fill={color} />
    {/* neck + head */}
    <rect x={-13} y={-305} width={26} height={30} fill={color} />
    {woman ? (
      <>
        <path d="M-52,-292 Q-58,-388 0,-392 Q58,-388 52,-292 Q40,-270 30,-300 L-30,-300 Q-40,-270 -52,-292 Z" fill={color} />
        <ellipse cx={0} cy={-338} rx={36} ry={44} fill={color} />
      </>
    ) : (
      <ellipse cx={0} cy={-340} rx={38} ry={46} fill={color} />
    )}
    {smile > 0 && (
      <path d="M-18,-326 Q0,-308 18,-326" fill="none" stroke={CREAM} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={50} strokeDashoffset={50 * (1 - smile)} />
    )}
  </svg>
);

// the 70s dating-show set: the woman on the left, a dividing wall, three bachelors on the right
type SetProps = { t: number; wallAt?: number; womanAt?: number; menAt?: [number, number, number]; smileAt?: number; dimOthers?: number; numbers?: boolean };
const SET_Y = 940, WOMAN_X = 470, MEN_X = [1230, 1480, 1730];
const DatingSet: React.FC<SetProps> = ({ t, wallAt = -9, womanAt = -9, menAt = [-9, -9, -9], smileAt = 1e9, dimOthers = 0, numbers = true }) => {
  const w = pop(t, wallAt);
  return (
    <AbsoluteFill>
      {/* 70s backdrop: stripes and circles */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${CREAM} 0%, #EADCC0 100%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={0} y={120 + i * 34} width={1920} height={20} fill={[ORANGE, MUSTARD, BROWN, TEAL][i]} opacity={0.18 * clamp(t - wallAt + 1)} />
        ))}
        {[300, 1600].map((cx, j) => [0, 1, 2].map((i) => (
          <circle key={`${j}${i}`} cx={cx} cy={560} r={120 + i * 46} fill="none" stroke={[ORANGE, MUSTARD, TEAL][i]} strokeWidth={14} opacity={0.12} />
        )))}
        <rect x={0} y={SET_Y} width={1920} height={140} fill="#CDBB98" />
      </svg>
      {/* dividing wall */}
      <div style={{ position: "absolute", left: 880, top: 170, width: 160, height: SET_Y - 170, transformOrigin: "50% 100%", transform: `scaleY(${w})`,
        background: `repeating-linear-gradient(90deg, ${ORANGE} 0 26px, ${MUSTARD} 26px 52px, ${BROWN} 52px 78px)`, borderRadius: "18px 18px 0 0",
        boxShadow: "0 30px 60px rgba(0,0,0,0.25)" }} />
      <Person x={WOMAN_X} y={SET_Y} s={1.25 * pop(t, womanAt)} woman o={womanAt > t ? 0 : 1} />
      {MEN_X.map((x, i) => (
        <React.Fragment key={i}>
          <Person x={x} y={SET_Y} s={1.25 * pop(t, menAt[i])} o={menAt[i] > t ? 0 : i === 0 ? 1 : 1 - 0.75 * dimOthers}
            smile={i === 0 ? ramp(t, smileAt, smileAt + 0.4) : 0} />
          {numbers && t > menAt[i] + 0.2 && (
            <div style={{ position: "absolute", left: x - 30, top: SET_Y + 22, width: 60, textAlign: "center", fontFamily: SERIF, fontSize: 64, color: INK,
              opacity: (i === 0 ? 1 : 1 - 0.75 * dimOthers) * ramp(t, menAt[i] + 0.2, menAt[i] + 0.5) }}>{i + 1}</div>
          )}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

// an old TV set with whatever is passed in on its screen
const TV: React.FC<{ children: React.ReactNode; power: number }> = ({ children, power }) => (
  <div style={{ position: "absolute", left: 640, top: 120, width: 1120, height: 800, background: "linear-gradient(160deg,#6B4529,#3E2614)", borderRadius: 46,
    boxShadow: "0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 10px rgba(0,0,0,0.25)" }}>
    <div style={{ position: "absolute", left: 50, top: 50, width: 820, height: 620, borderRadius: 70, overflow: "hidden", background: "#0B0B0B",
      boxShadow: "inset 0 0 60px rgba(0,0,0,0.9)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${820 / 1920}, ${620 / 1080})`, transformOrigin: "0 0",
        clipPath: `inset(${50 * (1 - power)}% 0 ${50 * (1 - power)}% 0)`, filter: `brightness(${0.6 + 0.5 * power}) saturate(0.85)` }}>
        {children}
      </div>
      {power > 0 && power < 1 && <div style={{ position: "absolute", left: 0, top: 310 - 4, width: 820, height: 8, background: "white", boxShadow: "0 0 30px white" }} />}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 35% 25%, rgba(255,255,255,0.18), rgba(0,0,0,0) 45%)" }} />
    </div>
    {[180, 330].map((y) => <div key={y} style={{ position: "absolute", left: 930, top: y, width: 110, height: 110, borderRadius: 55, background: "#2A1A0E", boxShadow: "inset 0 0 0 10px #8C6A44" }} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 925, top: 520 + i * 22, width: 120, height: 8, borderRadius: 4, background: "#2A1A0E" }} />)}
  </div>
);

const Tag: React.FC<{ t: number; a: number; x: number; y: number; text: string; rot?: number; bg?: string; fg?: string }> = ({ t, a, x, y, text, rot = 0, bg = INK, fg = CREAM }) => {
  const p = pop(t, a);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${p})`, background: bg, color: fg,
      fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "0.04em", padding: "10px 26px 12px", borderRadius: 6, boxShadow: "0 12px 30px rgba(0,0,0,0.25)" }}>{text}</div>
  );
};

const Small: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: "0.22em", textTransform: "uppercase", ...style }}>{children}</div>
);

// ================= the scenes =================
export const Sample: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: DARK }}>
      {on(t, 0, 4.25) && <S1 t={t} />}
      {on(t, 4.25, 16.06) && <S2 t={t} />}
      {on(t, 16.06, 22.3) && <S4 t={t} />}
      {on(t, 22.3, 25.95) && <S4b t={t} />}
      {on(t, 25.95, 31.0) && <S5 t={t} />}
      {on(t, 31.0, 33.0) && <S6 t={t} />}
      {on(t, 33.0, 37.0) && <S7 t={t} />}
      {on(t, 37.0, 42.0) && <S7b t={t} />}
      {on(t, 42.0, 44.15) && <S8 t={t} />}
      {on(t, 44.15, 49.75) && <S9 t={t} />}
      {on(t, 49.75, 54.25) && <S10 t={t} />}
      {on(t, 54.25, 61.6) && <S11 t={t} />}
      {on(t, 61.6, 65.35) && <S12 t={t} />}
      {on(t, 65.35) && <S13 t={t} />}
      {/* static bursts on the big cuts */}
      {[[25.88, 26.12], [16.02, 16.18], [60.25, 60.6]].map(([a, b], i) => on(t, a, b) && (
        <AbsoluteFill key={i} style={{ opacity: 0.85 }}><Clip src="media/static.mp4" from={i} /></AbsoluteFill>
      ))}
      <Grain t={t} />
      <Audio src={staticFile("voice.wav")} />
    </AbsoluteFill>
  );
};

// 0-4.25  "It's 1978. You're at home, and the TV is on."
const S1: React.FC<{ t: number }> = ({ t }) => {
  const power = ramp(t, 3.38, 3.7);
  const zoom = interpolate(t, [0, 3.7, 4.25], [1, 1.08, 2.3], { easing: Easing.bezier(0.6, 0, 0.4, 1), extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 50%, #2A2018, #0B0907 70%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "1105px 495px" }}>
        <TV power={power}>
          <AbsoluteFill style={{ background: DARK }}>
            {t < 3.5 ? <Clip src="media/static.mp4" from={2} /> : <DatingSet t={t} wallAt={-9} numbers={false} />}
          </AbsoluteFill>
        </TV>
        {/* lamp glow on the room */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 60% 45%, rgba(170,200,255,${0.16 * power}), rgba(0,0,0,0) 55%)` }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 300, opacity: ramp(t, 0.24, 0.5) * (1 - ramp(t, 3.7, 3.9)), transform: `translateY(${20 * (1 - ramp(t, 0.24, 0.6))}px)` }}>
        <Small style={{ color: "#BFA98A" }}>It's</Small>
        <div style={{ fontFamily: SERIF, fontSize: 250, color: CREAM, lineHeight: 0.9, letterSpacing: "-0.04em" }}>1978</div>
        <div style={{ marginTop: 26 }}><Typed t={t} a={2.02} text="you're at home." style={{ color: "#BFA98A", fontSize: 40 }} /></div>
      </div>
      <Vignette o={0.7} />
    </AbsoluteFill>
  );
};

// 4.25-16.06  the set builds; spotlight on Bachelor No. 1; tags; she picks him
const S2: React.FC<{ t: number }> = ({ t }) => {
  // camera: wide, then push toward the bachelors from 7.7, back to wide-ish for "she picks him"
  const push = ramp(t, 7.7, 8.8) * (1 - 0.55 * ramp(t, 14.4, 15.0));
  const sc = 1 + 0.42 * push, ox = 1350, oy = 620;
  const spot = ramp(t, 8.66, 9.2);
  const flash = on(t, 13.38, 13.52) ? 1 - (t - 13.38) / 0.14 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: `${ox}px ${oy}px` }}>
        <DatingSet t={t} wallAt={4.3} womanAt={4.34} menAt={[6.02, 6.16, 6.3]} smileAt={9.64} dimOthers={spot} />
        {/* spotlight on No. 1 */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${MEN_X[0]}px 650px, rgba(0,0,0,0) 190px, rgba(20,14,8,${0.55 * spot}) 420px)` }} />
        <Tag t={t} a={10.8} x={MEN_X[0] - 30} y={250} text="FUNNY" rot={-4} />
        <Tag t={t} a={11.94} x={MEN_X[0] + 150} y={330} text="CONFIDENT" rot={3} />
        <Tag t={t} a={13.38} x={MEN_X[0] + 40} y={410} text="PHOTOGRAPHER" rot={-2} bg={RED} />
        <MarkerCircle t={t} a={14.86} cx={MEN_X[0]} cy={720} rx={150} ry={300} />
      </AbsoluteFill>
      {/* "can't see" */}
      {on(t, 6.74, 7.7) && (
        <div style={{ position: "absolute", left: 960, top: 90, transform: `translateX(-50%) scale(${pop(t, 6.74)})`, background: INK, color: CREAM, padding: "10px 24px",
          fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.06em", borderRadius: 6 }}>SHE CAN'T SEE THEM</div>
      )}
      {/* caption bar */}
      <div style={{ position: "absolute", left: 90, top: 70, opacity: ramp(t, 8.66, 9.0) * (1 - ramp(t, 15.6, 16.0)) }}>
        <Small style={{ color: INK }}>Bachelor No. 1</Small>
      </div>
      {flash > 0 && <AbsoluteFill style={{ background: "white", opacity: flash }} />}
      <Vignette o={0.35} />
    </AbsoluteFill>
  );
};

// 16.06-22.3  the dark turn: "...has already killed at least four women."
const S4: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.min(4, Math.floor(interpolate(t, [21.34, 21.6], [0, 4.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 55%, #2B1512, #0A0807 70%)" }}>
      <div style={{ position: "absolute", left: 1220, top: 0, transform: `scale(${1 + 0.05 * lin(t, 16.06, 22.3)})`, transformOrigin: "300px 900px" }}>
        <Person x={300} y={1180} s={2.7} color="#050404" />
      </div>
      {/* red rim light on the silhouette */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 1520px 560px, rgba(198,43,30,${0.28 * ramp(t, 16.2, 17)}), rgba(0,0,0,0) 40%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 120, top: 150 }}>
        <Typed t={t} a={16.3} text="WHAT NOBODY IN THAT STUDIO KNEW:" cps={26} style={{ color: "#C9B79B", fontSize: 40, fontWeight: 700 }} />
      </div>
      {t > 20.5 && (
        <div style={{ position: "absolute", left: 120, top: 260 }}>
          <Small style={{ color: CREAM, opacity: ramp(t, 20.5, 20.8) }}>He had already killed</Small>
          <Small style={{ color: "#C9B79B", opacity: ramp(t, 21.04, 21.3), marginTop: 10 }}>at least</Small>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 40, marginTop: 60 }}>
            <div style={{ fontFamily: SERIF, fontSize: 470, lineHeight: 0.82, color: RED, opacity: t > 21.34 ? 1 : 0, transform: `scale(${pop(t, 21.34)})`, transformOrigin: "0 80%" }}>{n}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 130, color: CREAM, letterSpacing: "-0.03em", paddingBottom: 30, opacity: ramp(t, 21.64, 21.9) }}>women.</div>
          </div>
        </div>
      )}
      <Vignette o={0.6} />
    </AbsoluteFill>
  );
};

// 22.3-25.95  "...on national television, completely free."
const S4b: React.FC<{ t: number }> = ({ t }) => {
  const zoom = interpolate(t, [22.3, 25.95], [1.12, 1], { easing: ease });
  const lamp = t > 23.4;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 50%, #2A2018, #0B0907 70%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "1200px 520px" }}>
        <TV power={1}>
          <DatingSet t={t} numbers={false} smileAt={-9} dimOthers={1} />
          <MarkerCircle t={t} a={-9} cx={MEN_X[0]} cy={720} rx={150} ry={300} />
        </TV>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 140, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: lamp ? "#FF3B2B" : "#4A1A14", boxShadow: lamp ? "0 0 40px #FF3B2B" : "none" }} />
        <Small style={{ color: lamp ? CREAM : "#6B5A48" }}>On air</Small>
      </div>
      <div style={{ position: "absolute", left: 120, top: 220, opacity: ramp(t, 23.4, 23.7) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: CREAM, lineHeight: 1 }}>national<br />television</div>
      </div>
      {t > 24.96 && (
        <div style={{ position: "absolute", left: 90, top: 560, transform: `rotate(-6deg) scale(${interpolate(t, [24.96, 25.12], [2.2, 1], { extrapolateRight: "clamp" })})`,
          opacity: ramp(t, 24.96, 25.05), border: `10px solid ${RED}`, color: RED, fontFamily: TYPE, fontWeight: 700, fontSize: 80, padding: "4px 24px", borderRadius: 10 }}>STILL FREE</div>
      )}
      <Vignette o={0.7} />
    </AbsoluteFill>
  );
};

// 25.95-31  "three chairs, a wall, and a list of cheeky questions"
const S5: React.FC<{ t: number }> = ({ t }) => {
  const chair = (x: number, a: number) => {
    const p = ramp(t, a, a + 0.5);
    return (
      <svg key={x} width={240} height={360} viewBox="0 0 240 360" style={{ position: "absolute", left: x, top: 470 }}>
        <path d="M70,40 L170,40 M120,40 L120,300 M60,300 L180,300 M80,170 L160,170" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round"
          strokeDasharray={900} strokeDashoffset={900 * (1 - p)} />
      </svg>
    );
  };
  const wall = ramp(t, 28.76, 29.2);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 120, top: 110, opacity: ramp(t, 26.06, 26.4) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 84, color: INK, lineHeight: 1 }}>Remember when a dating show was just…</div>
      </div>
      {chair(170, 27.62)}{chair(400, 27.74)}{chair(630, 27.86)}
      <div style={{ position: "absolute", left: 430, top: 880, opacity: ramp(t, 27.7, 28), fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", color: INK }}>3 CHAIRS</div>
      <div style={{ position: "absolute", left: 960, top: 420, width: 70, height: 430, background: `repeating-linear-gradient(90deg, ${ORANGE} 0 23px, ${MUSTARD} 23px 46px, ${BROWN} 46px 70px)`,
        transformOrigin: "50% 100%", transform: `scaleY(${wall})`, borderRadius: "10px 10px 0 0" }} />
      <div style={{ position: "absolute", left: 925, top: 880, opacity: ramp(t, 28.8, 29.1), fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", color: INK }}>1 WALL</div>
      {[0, 1, 2].map((i) => {
        const p = ramp(t, 29.56 + i * 0.12, 29.95 + i * 0.12);
        return (
          <div key={i} style={{ position: "absolute", left: 1150 + i * 70, top: 450 + i * 22, width: 380, height: 250, background: "white", borderRadius: 10,
            boxShadow: "0 16px 36px rgba(0,0,0,0.18)", transform: `rotate(${-10 + i * 9}deg) translateY(${(1 - p) * 500}px)`, opacity: p, padding: 30, boxSizing: "border-box" }}>
            <div style={{ fontFamily: SERIF, fontSize: 90, color: RED, lineHeight: 0.8 }}>?</div>
            {[0, 1, 2].map((k) => <div key={k} style={{ height: 12, width: `${85 - k * 18}%`, background: "#D8D0C0", borderRadius: 6, marginTop: 18 }} />)}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 1210, top: 880, opacity: ramp(t, 30.0, 30.3), fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", color: INK }}>CHEEKY QUESTIONS</div>
      <Vignette o={0.3} />
    </AbsoluteFill>
  );
};

// 31-33  "That show was The Dating Game."
const S6: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: CREAM }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {[ORANGE, MUSTARD, BROWN, TEAL].map((c, i) => (
        <circle key={i} cx={960} cy={1250} r={(720 - i * 90) * ramp(t, 31.0 + i * 0.06, 31.6 + i * 0.06)} fill={c} opacity={0.9} />
      ))}
    </svg>
    <div style={{ position: "absolute", left: 0, top: 260, width: 1920, textAlign: "center" }}>
      <Small style={{ color: INK, opacity: ramp(t, 31.08, 31.4) }}>That show was</Small>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 190, letterSpacing: "-0.04em", color: INK, lineHeight: 0.95, marginTop: 20 }}>
        <span style={{ opacity: ramp(t, 31.76, 31.9) }}>THE </span>
        <span style={{ display: "inline-block", transform: `scale(${pop(t, 31.94)})` }}>DATING</span>
        <br />
        <span style={{ display: "inline-block", transform: `scale(${pop(t, 32.24)})`, color: RED }}>GAME</span>
      </div>
    </div>
    <Vignette o={0.3} />
  </AbsoluteFill>
);

// 33-37  calendar: September 13, 1978
const S7: React.FC<{ t: number }> = ({ t }) => {
  const tear = ramp(t, 34.4, 34.85);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 120, top: 150, opacity: ramp(t, 33.3, 33.6) }}>
        <Small style={{ color: INK }}>The episode aired</Small>
      </div>
      <div style={{ position: "absolute", left: 660, top: 170, width: 600, height: 760, background: "white", borderRadius: 14, boxShadow: "0 30px 70px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ height: 150, background: RED, color: CREAM, fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: "0.06em", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {t > 34.56 ? "SEPTEMBER" : "AUGUST"}
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 380, color: INK, textAlign: "center", lineHeight: 1.05 }}>{t > 34.86 ? "13" : "31"}</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 90, color: INK, textAlign: "center", opacity: ramp(t, 35.74, 36.0) }}>1978</div>
        {/* the page being torn off */}
        {tear < 1 && t > 33.0 && (
          <div style={{ position: "absolute", inset: 0, background: "white", transformOrigin: "0 0", transform: `rotate(${-70 * tear}deg) translateY(${-200 * tear}px)`, opacity: 1 - tear,
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }}>
            <div style={{ height: 150, background: "#8E8579" }} />
            <div style={{ fontFamily: SERIF, fontSize: 380, color: "#8E8579", textAlign: "center", lineHeight: 1.05 }}>12</div>
          </div>
        )}
      </div>
      <Vignette o={0.3} />
    </AbsoluteFill>
  );
};

// 37-42  the woman asking the questions: Cheryl Bradshaw. She chose Bachelor No. 1.
const S7b: React.FC<{ t: number }> = ({ t }) => {
  const toMen = ramp(t, 40.0, 40.9);
  const sc = 1.55 - 0.55 * toMen, ox = 470 + (1300 - 470) * toMen;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: `${ox}px 640px` }}>
        <DatingSet t={t} smileAt={-9} />
        {/* arrow over the wall to No. 1 */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M560,430 Q900,120 1180,380" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - ramp(t, 40.16, 40.9))} />
          {t > 40.9 && <path d="M1150,330 L1185,385 L1125,395" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <MarkerCircle t={t} a={41.0} cx={MEN_X[0]} cy={720} rx={150} ry={300} />
      </AbsoluteFill>
      {/* lower third */}
      <div style={{ position: "absolute", left: 110, top: 760, opacity: ramp(t, 38.6, 38.9) * (1 - ramp(t, 39.9, 40.2)), transform: `translateX(${-40 * (1 - ramp(t, 38.6, 39))}px)` }}>
        <div style={{ background: INK, color: CREAM, padding: "14px 30px", fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "-0.01em" }}>CHERYL BRADSHAW</div>
        <div style={{ background: RED, color: CREAM, padding: "8px 30px", fontFamily: TYPE, fontSize: 34, display: "inline-block" }}>asking the questions</div>
      </div>
      {t > 40.9 && (
        <div style={{ position: "absolute", left: 110, top: 90, opacity: ramp(t, 40.9, 41.2) }}>
          <Small style={{ color: INK }}>She chose</Small>
          <div style={{ fontFamily: SERIF, fontSize: 110, color: INK, lineHeight: 1 }}>Bachelor No. 1</div>
        </div>
      )}
      <Vignette o={0.3} />
    </AbsoluteFill>
  );
};

// 42-44.15  case file: Rodney Alcala
const S8: React.FC<{ t: number }> = ({ t }) => {
  const slide = ramp(t, 42.0, 42.45);
  return (
    <AbsoluteFill style={{ background: "#2B2520" }}>
      <div style={{ position: "absolute", left: 210, top: 140 + 900 * (1 - slide), width: 1500, height: 840, background: "#D9BE85", borderRadius: "0 18px 18px 18px",
        boxShadow: "0 40px 90px rgba(0,0,0,0.5)", transform: `rotate(${-1.5 + 1.5 * slide}deg)` }}>
        <div style={{ position: "absolute", left: 0, top: -64, width: 360, height: 66, background: "#D9BE85", borderRadius: "16px 16px 0 0", fontFamily: TYPE, fontWeight: 700,
          fontSize: 38, color: "#5A4426", paddingLeft: 30, lineHeight: "70px" }}>CASE FILE</div>
        <div style={{ position: "absolute", left: 70, top: 80, width: 560, height: 680, background: "#111", padding: 16, boxSizing: "border-box", transform: "rotate(-2deg)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
          <div style={{ width: "100%", height: 560, overflow: "hidden" }}>
            <Clip src="media/camera.mp4" from={1} style={{ filter: "grayscale(1) contrast(1.15) brightness(0.9)" }} />
          </div>
          <div style={{ fontFamily: TYPE, color: "#ddd", fontSize: 30, marginTop: 18, textAlign: "center" }}>"a photographer"</div>
        </div>
        <div style={{ position: "absolute", left: 700, top: 110, fontFamily: TYPE, fontSize: 46, color: INK, lineHeight: 1.65 }}>
          <div><Typed t={t} a={42.2} text="NAME: " cps={30} style={{ color: "#6B5535" }} /><Typed t={t} a={42.72} text="RODNEY ALCALA" cps={20} style={{ color: RED, fontWeight: 700, fontSize: 64 }} /></div>
          <div><Typed t={t} a={43.4} text="AGE:  35" cps={30} /></div>
          <div><Typed t={t} a={43.6} text="JOB:  PHOTOGRAPHER" cps={34} /></div>
          <div><Typed t={t} a={43.85} text="TV:   BACHELOR NO. 1" cps={40} /></div>
        </div>
      </div>
      <Vignette o={0.6} />
    </AbsoluteFill>
  );
};

// 44.15-49.75  the cameras stop; she says no
const S9: React.FC<{ t: number }> = ({ t }) => {
  const lampOff = t > 45.3;
  const dim = ramp(t, 45.3, 45.9);
  const no = t > 48.74;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `brightness(${1 - 0.55 * dim}) saturate(${1 - 0.6 * dim})`, transform: `scale(${1.25})`, transformOrigin: "470px 620px" }}>
        <DatingSet t={t} smileAt={-9} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(10,8,6,0) 48%, rgba(10,8,6,${0.9 * ramp(t, 45.5, 46.2)}) 60%)` }} />
      {/* a soft light stays on her */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 600px, rgba(0,0,0,0) 200px, rgba(10,8,6,${0.6 * ramp(t, 45.9, 46.6)}) 520px)` }} />
      <div style={{ position: "absolute", left: 1180, top: 130, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: lampOff ? "#4A1A14" : "#FF3B2B", boxShadow: lampOff ? "none" : "0 0 40px #FF3B2B" }} />
        <Small style={{ color: lampOff ? "#8A7A66" : INK }}>{lampOff ? "Cameras off" : "On air"}</Small>
      </div>
      <div style={{ position: "absolute", left: 1180, top: 300, width: 640, opacity: ramp(t, 46.3, 46.7) * (no ? 0.25 : 1) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: CREAM, lineHeight: 1.05 }}>she did something that may have <span style={{ color: "#FF6A55" }}>saved her life</span></div>
      </div>
      {no && (
        <div style={{ position: "absolute", left: 1170, top: 500, fontFamily: SERIF, fontSize: 360, lineHeight: 1, color: RED,
          transform: `scale(${interpolate(t, [48.74, 48.9], [1.8, 1], { extrapolateRight: "clamp" })}) translateX(${Math.sin(t * 90) * 6 * (1 - lin(t, 48.74, 49.1))}px)` }}>NO.</div>
      )}
      <Vignette o={0.5} />
    </AbsoluteFill>
  );
};

// 49.75-54.25  "So how did a man like that end up on one of America's most popular dating shows?"
const S10: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Paper />
    <div style={{ position: "absolute", left: 140, top: 250 }}>
      <Small style={{ color: INK, opacity: ramp(t, 50.0, 50.3) }}>So how did a man like that</Small>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 170, letterSpacing: "-0.045em", color: INK, lineHeight: 0.95, marginTop: 24 }}>
        <span style={{ opacity: ramp(t, 51.0, 51.2) }}>end up on </span><br />
        <span style={{ opacity: ramp(t, 51.62, 51.8) }}>national </span>
        <span style={{ display: "inline-block", color: RED, transform: `scale(${pop(t, 53.26)})` }}>TV?</span>
      </div>
    </div>
    <Vignette o={0.3} />
  </AbsoluteFill>
);

// timeline geometry shared by S11/S12
const T0 = 1968, T1 = 2010, LX = 200, RX = 1720;
const yx = (y: number) => LX + ((y - T0) / (T1 - T0)) * (RX - LX);

// 54.25-61.6  "more than forty years, and three separate trials" then rewind to 1968
const S11: React.FC<{ t: number }> = ({ t }) => {
  const line = ramp(t, 54.3, 55.0);
  const years = Math.round(interpolate(t, [55.18, 55.84], [0, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const trials: [number, number, string][] = [[1980, 56.66, "TRIAL 1"], [1986, 56.92, "TRIAL 2"], [2010, 57.26, "TRIAL 3"]];
  // playhead: sits at 1978 (the TV show), jumps forward to 2010 on "stop him", rewinds to 1968
  const head = t < 58.22 ? 1978 : t < 60.28 ? interpolate(t, [58.22, 58.6], [1978, 2010], { extrapolateRight: "clamp", easing: ease }) : interpolate(t, [60.28, 60.88], [2010, 1968], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const rew = on(t, 60.28, 60.9);
  return (
    <AbsoluteFill style={{ filter: rew ? `hue-rotate(${Math.sin(t * 60) * 20}deg)` : undefined }}>
      <Paper />
      <div style={{ position: "absolute", left: 200, top: 170, opacity: ramp(t, 55.18, 55.5) }}>
        <div style={{ fontFamily: SERIF, fontSize: 200, color: INK, lineHeight: 0.9 }}>{years}<span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: "0.02em" }}> YEARS</span></div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line x1={LX} y1={640} x2={LX + (RX - LX) * line} y2={640} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {[1968, 1978, 1990, 2000, 2010].map((y) => line > (y - T0) / (T1 - T0) && <line key={y} x1={yx(y)} y1={622} x2={yx(y)} y2={658} stroke={INK} strokeWidth={5} />)}
      </svg>
      {[1968, 2010].map((y) => (
        <div key={y} style={{ position: "absolute", left: yx(y) - 100, top: 690, width: 200, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: INK, opacity: line > 0.95 || y === 1968 ? ramp(t, 54.4, 54.7) : 0 }}>{y}</div>
      ))}
      <div style={{ position: "absolute", left: yx(1978) - 100, top: 690, width: 200, textAlign: "center", fontFamily: TYPE, fontSize: 30, color: "#6B5535", opacity: ramp(t, 54.6, 54.9) }}>1978<br />ON TV</div>
      {trials.map(([y, a, label]) => {
        const p = pop(t, a);
        return p > 0 && (
          <div key={y} style={{ position: "absolute", left: yx(y), top: 570, transform: `translate(-50%,-100%) scale(${p})`, textAlign: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: CREAM, background: RED, padding: "8px 18px", borderRadius: 4, letterSpacing: "0.06em" }}>{label}</div>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 36, color: INK, marginTop: 6 }}>{y}</div>
          </div>
        );
      })}
      {/* playhead */}
      <div style={{ position: "absolute", left: yx(head) - 3, top: 600, width: 6, height: 80, background: RED, opacity: ramp(t, 54.6, 54.9) }} />
      <div style={{ position: "absolute", left: yx(head) - 18, top: 584, width: 36, height: 36, borderRadius: 18, background: RED, opacity: ramp(t, 54.6, 54.9) }} />
      {t > 58.3 && t < 60.28 && (
        <div style={{ position: "absolute", left: yx(2010) - 160, top: 840, width: 320, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: RED, opacity: ramp(t, 58.3, 58.6) }}>FINALLY STOPPED</div>
      )}
      {t > 59.22 && t < 60.28 && (
        <div style={{ position: "absolute", left: 1100, top: 190, opacity: ramp(t, 59.22, 59.5) }}><Small style={{ color: INK }}>To answer that…</Small></div>
      )}
      {t > 60.88 && (
        <div style={{ position: "absolute", left: yx(1968) - 20, top: 860, fontFamily: SERIF, fontSize: 150, color: RED, transform: `scale(${pop(t, 60.88)})`, transformOrigin: "0 50%" }}>1968</div>
      )}
      {rew && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0 3px, rgba(0,0,0,0) 3px 9px)" }} />}
      {rew && <div style={{ position: "absolute", right: 120, top: 120, fontFamily: TYPE, fontWeight: 700, fontSize: 60, color: RED }}>◀◀ REWIND</div>}
      <Vignette o={0.3} />
    </AbsoluteFill>
  );
};

// 61.6-65.35  "a little girl, a passing car, and a stranger who refused to look away."
const S12: React.FC<{ t: number }> = ({ t }) => {
  const card = (i: number, a: number, label: string, inner: React.ReactNode) => {
    const p = ramp(t, a, a + 0.4);
    return (
      <div key={i} style={{ position: "absolute", left: 130 + i * 575, top: 230, width: 520, height: 600, background: "#111", borderRadius: 8, overflow: "hidden",
        transform: `translateY(${(1 - p) * 700}px) rotate(${[-2, 1, -1][i]}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
        <div style={{ position: "absolute", inset: 0 }}>{inner}</div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", background: CREAM, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: "0.06em", padding: "18px 22px", boxSizing: "border-box" }}>{label}</div>
      </div>
    );
  };
  const eye = ramp(t, 64.3, 64.75);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 130, top: 110 }}><div style={{ fontFamily: SERIF, fontSize: 110, color: RED, lineHeight: 0.9 }}>1968</div></div>
      {card(0, 61.66, "A LITTLE GIRL", (
        <AbsoluteFill style={{ background: "#2E2620", alignItems: "center", justifyContent: "center" }}>
          <svg width={220} height={420} viewBox="-110 -400 220 420" style={{ marginTop: -60 }}>
            <ellipse cx={0} cy={-300} rx={46} ry={52} fill="#0C0A08" />
            <path d="M-46,-300 Q-60,-240 -40,-230 L40,-230 Q60,-240 46,-300 Z" fill="#0C0A08" />
            <path d="M-50,-230 L50,-230 L80,-40 L-80,-40 Z" fill="#0C0A08" />
            <rect x={-36} y={-40} width={20} height={50} fill="#0C0A08" /><rect x={16} y={-40} width={20} height={50} fill="#0C0A08" />
          </svg>
        </AbsoluteFill>
      ))}
      {card(1, 62.54, "A PASSING CAR", <Clip src="media/headlights.mp4" from={1} style={{ filter: "contrast(1.1)" }} />)}
      {card(2, 63.44, "A STRANGER WHO WOULDN'T LOOK AWAY", (
        <AbsoluteFill style={{ background: "#2E2620", alignItems: "center", justifyContent: "center" }}>
          <svg width={420} height={260} viewBox="-210 -130 420 260" style={{ marginTop: -60 }}>
            <path d={`M-180,0 Q0,${-120 * eye} 180,0 Q0,${120 * eye} -180,0 Z`} fill={CREAM} stroke={CREAM} strokeWidth={8} />
            {eye > 0.3 && <circle cx={0} cy={0} r={58 * eye} fill={RED} />}
            {eye > 0.3 && <circle cx={0} cy={0} r={26 * eye} fill="#0C0A08" />}
          </svg>
        </AbsoluteFill>
      ))}
      <Vignette o={0.3} />
    </AbsoluteFill>
  );
};

// 65.35-end  chapter card
const S13: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: DARK, opacity: 1 - ramp(t, 67.0, 67.6) }}>
    <div style={{ position: "absolute", left: 0, top: 380, width: 1920, textAlign: "center", opacity: ramp(t, 65.45, 65.9) }}>
      <Small style={{ color: RED }}>Chapter one</Small>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 120, color: CREAM, lineHeight: 1.05, marginTop: 30 }}>The driver who didn't<br />look away</div>
    </div>
    <Vignette o={0.7} />
  </AbsoluteFill>
);
