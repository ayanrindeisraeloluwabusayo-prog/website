// The 8-minute video, part A: shared pieces, the cold open, chapters 1 to 3.
// Times come from the voice (F8cue.ts): at("words") is when those words are spoken.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import {
  Bars, BlueGrade, Board, CREAM, Card, Clip, Diorama, GOLD, INK, NARROW, Polaroid, RED, RedString, SANS, SERIF, Silhouette, Small, TYPE, Typed, Vig, W,
  cam, clamp, on, pop, ramp, words,
} from "./Mix";
import { Box, Callout, Fig, P, Pin, ransom } from "./Styles";
import { Car, Kid, OnAir, Palm, Vid, isoCam } from "./T2";
import { S, at, kw } from "./F8cue";

// ---------- shared ----------
export const Line: React.FC<{ t: number; text: string; after?: number; style?: React.CSSProperties; ws?: React.CSSProperties }> = ({ t, text, after = 0, style, ws }) => (
  <div style={style}>{words(t, kw(text, after), ws)}</div>
);
export const Big: React.FC<{ t: number; a: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, a, children, style }) => (
  <div style={{ transform: `scale(${pop(t, a, 0.4)})`, opacity: t >= a ? 1 : 0, ...style }}>{children}</div>
);
export const Stamp: React.FC<{ t: number; a: number; text: string; rot?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ t, a, text, rot = -8, size = 80, color = RED, style }) =>
  t < a ? null : (
    <div style={{ display: "inline-block", transform: `rotate(${rot}deg) scale(${1.5 - 0.5 * ramp(t, a, a + 0.16)})`, opacity: ramp(t, a, a + 0.08), border: `${Math.max(6, size / 10)}px solid ${color}`,
      color, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", padding: "4px 24px", mixBlendMode: "multiply", whiteSpace: "nowrap", ...style }}>{text}</div>
  );
// chapter card: full frame in the pause before a chapter, then a small tag in the corner while it starts
export const Chapter: React.FC<{ t: number; a: number; n: number; title: string }> = ({ t, a, n, title }) => {
  const s = a - 1.15, full = ramp(t, s, s + 0.3) * (1 - ramp(t, a + 0.15, a + 0.55));
  const tag = ramp(t, a + 0.4, a + 0.8) * (1 - ramp(t, a + 3.6, a + 4.1));
  if (t < s || t > a + 4.2) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {full > 0 && (
        <AbsoluteFill style={{ background: `rgba(2,8,40,${0.94 * full})`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ opacity: full, transform: `translateY(${(1 - full) * 20}px)`, textAlign: "center" }}>
            <Small style={{ color: GOLD }}>Chapter {["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n - 1]}</Small>
            <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: "#fff", marginTop: 24 }}>{title}</div>
          </div>
        </AbsoluteFill>
      )}
      {tag > 0 && (
        <div style={{ position: "absolute", left: 70, bottom: 120, opacity: tag, display: "flex", alignItems: "center", gap: 18, background: "rgba(0,0,0,0.45)", padding: "10px 18px", borderLeft: `4px solid ${GOLD}` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: "0.25em", color: GOLD }}>{String(n).padStart(2, "0")}</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 40, color: "#fff" }}>{title}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
// our own period-style wanted poster (no real photo)
export const Poster: React.FC<{ hi?: boolean; stamp?: boolean }> = ({ hi, stamp }) => (
  <div style={{ width: 600, height: 860, background: "#EFE6CF", padding: 36, boxSizing: "border-box", textAlign: "center", position: "relative", boxShadow: "12px 20px 40px rgba(0,0,0,0.5)" }}>
    <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 92, color: INK, letterSpacing: "0.06em", lineHeight: 1 }}>WANTED</div>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: INK, marginTop: 6, background: hi ? GOLD : "transparent" }}>BY THE F.B.I.</div>
    <div style={{ width: 300, height: 380, margin: "24px auto 0", position: "relative", border: "3px solid #16130F", overflow: "hidden" }}><Silhouette /></div>
    <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, marginTop: 22 }}>RODNEY ALCALA</div>
    <div style={{ fontFamily: TYPE, fontSize: 26, color: "#4A3A28", marginTop: 6 }}>1971</div>
    {stamp && <div style={{ position: "absolute", left: 90, top: 300, transform: "rotate(-14deg)", border: `7px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 800, fontSize: 44, padding: "2px 18px", mixBlendMode: "multiply", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>TEN MOST WANTED</div>}
  </div>
);
const Dark: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#08070B" }) => <AbsoluteFill style={{ background: bg }}>{children}<Vig o={0.6} /></AbsoluteFill>;
// a quiet name card for a victim: name, place, date. No photos.
export const NameCard: React.FC<{ t: number; a: number; name: string; sub: string; x: number; y: number; w?: number }> = ({ t, a, name, sub, x, y, w = 760 }) => {
  const p = ramp(t, a, a + 0.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ fontFamily: NARROW, fontSize: 96, color: CREAM, lineHeight: 1 }}>{name}</div>
      <div style={{ width: 80 * p, height: 2, background: GOLD, margin: "14px 0" }} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: "0.26em", color: "#A9B2D6", textTransform: "uppercase" }}>{sub}</div>
    </div>
  );
};

// ================= COLD OPEN =================
// "You're at home, and the TV is on. It's September 1978."
export const O1: React.FC<{ t: number }> = ({ t }) => {
  const onT = at("is on"), sepT = at("September 1978"), yrT = at("1978");
  const tvIn = ramp(t, 0.05, 0.6), power = ramp(t, onT, onT + 0.25);
  const push = interpolate(t, [sepT - 0.15, sepT + 0.5], [1, 3.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * x });
  const full = ramp(t, sepT + 0.3, sepT + 0.55);
  const sep = ramp(t, sepT, sepT + 0.35), yr = pop(t, yrT, 0.45);
  return (
    <AbsoluteFill style={{ background: "#07060A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 18% 30%, rgba(255,170,90,0.10), rgba(0,0,0,0) 45%)" }} />
      <AbsoluteFill style={{ opacity: tvIn * (1 - full), transform: `scale(${push * (0.97 + 0.03 * tvIn)})`, transformOrigin: "880px 440px" }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 46% 42%, rgba(120,150,255,${0.22 * power}), rgba(0,0,0,0) 50%)` }} />
        <div style={{ position: "absolute", left: 560, top: 190, width: 800, height: 600, borderRadius: 40, background: "linear-gradient(160deg,#4A3020,#241509)",
          boxShadow: `0 50px 120px rgba(0,0,0,0.85), 0 0 ${160 * power}px rgba(120,150,255,${0.32 * power})` }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 560, height: 420, borderRadius: 50, overflow: "hidden", background: "#0B0C10", boxShadow: "inset 0 0 50px rgba(0,0,0,0.9)" }}>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(${50 * (1 - power)}% 0 ${50 * (1 - power)}% 0)`, filter: "saturate(0.8) contrast(1.1)" }}>
              {t > onT && <Vid name="t2wide" rate={0.85} />}
              {on(t, onT + 0.2, onT + 0.6) && <AbsoluteFill style={{ opacity: 0.85 }}><Clip src="media/static.mp4" from={2} /></AbsoluteFill>}
            </div>
            {power > 0 && power < 1 && <div style={{ position: "absolute", left: 0, top: 206, width: 560, height: 8, background: "#fff", boxShadow: "0 0 30px #fff" }} />}
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)" }} />
          </div>
          {[120, 240].map((y) => <div key={y} style={{ position: "absolute", left: 650, top: y, width: 90, height: 90, borderRadius: 45, background: "#1C1008", boxShadow: "inset 0 0 0 8px #6E5033" }} />)}
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 645, top: 380 + i * 18, width: 100, height: 6, borderRadius: 3, background: "#1C1008" }} />)}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 880, width: 1920, textAlign: "center", opacity: tvIn * (1 - ramp(t, sepT - 0.3, sepT)) }}>
        <Small style={{ color: "#8C93B8" }}>{words(t, kw("You're at home"))}</Small>
      </div>
      {full > 0 && (
        <AbsoluteFill style={{ opacity: full }}>
          <AbsoluteFill style={{ filter: "saturate(0.85) contrast(1.08)" }}><Vid name="t2wide" from={1.4} rate={0.85} /></AbsoluteFill>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.5em", color: CREAM, opacity: sep }}>SEPTEMBER</div>
            <div style={{ fontFamily: NARROW, fontSize: 380, color: GOLD, lineHeight: 0.95, transform: `scale(${yr})`, opacity: yr > 0 ? 1 : 0, textShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>1978</div>
          </AbsoluteFill>
          <Bars />
        </AbsoluteFill>
      )}
      <Vig o={0.65} />
    </AbsoluteFill>
  );
};

// "A young woman is sitting on a stool… three men she can't see. She asks them cheeky questions."
export const O2: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const z = interpolate(t, [a, b], [1.0, 1.1]);
  const woman = at("young woman"), wall = at("a wall are"), men = at("three men"), see = at("can't see"), q = at("cheeky questions");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1C2340, #0A0C18 75%)" }}>
      <Diorama t={t} plat={a - 0.1} stripes={a - 0.05} woman={woman} wall={wall} men={[men, men + 0.18, men + 0.36]} cam={z} sight={see} wallHi={see} cards={q} />
      <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${z})`, transformOrigin: "52% 50%" }}>
        {t > woman + 0.2 && <g opacity={ramp(t, woman + 0.2, woman + 0.5)}><Callout from={P(-2.6, -0.4, 2.2)} to={[520, 560]} text="A YOUNG WOMAN" /></g>}
        {t > men + 0.1 && <g opacity={ramp(t, men + 0.1, men + 0.4)}><Callout from={P(1.9, -0.5, 2.3)} to={[1560, 330]} text="THREE MEN" red /></g>}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 860 }}>
        <Small style={{ color: "#9AA3C8" }}>Television studio · Los Angeles</Small>
        <div style={{ fontFamily: SERIF, fontSize: 70, color: CREAM, marginTop: 8, height: 90 }}>
          {t < q - 0.5 ? words(t, kw("three men she can't see.", woman))
            : <>{words(t, kw("She asks them", see))}<W t={t} a={q} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 92 }}>cheeky questions.</W></>}
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// "They make the audience laugh."
export const O3: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <AbsoluteFill>
    <Vid name="t2wide" from={0.6} />
    <OnAir t={t} a={a + 0.1} />
    <Line t={t} text="They make the audience" after={a - 0.2} style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SERIF, fontSize: 72, color: CREAM, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }} />
    <div style={{ position: "absolute", left: 1000, bottom: 158 }}><W t={t} a={at("laugh", a - 0.2)} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 110 }}>laugh.</W></div>
    <Bars /><Vig o={0.4} />
  </AbsoluteFill>
);

// "And then she makes her choice. Bachelor Number One."  Three doors; a spotlight hunts, then lands on No. 1.
export const O4: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const choice = at("her choice"), one = at("bachelor number one", a);
  const sx = cam(t, [[choice, 1460, 0, 1], [choice + 0.5, 1460, 0, 1], [one - 1.4, 960, 0, 1], [one - 0.9, 460, 0, 1], [one - 0.5, 760, 0, 1], [one - 0.05, 560, 0, 1]])[0];
  const lit = ramp(t, one - 0.05, one + 0.15), spot = ramp(t, choice - 0.3, choice + 0.1);
  return (
    <AbsoluteFill style={{ background: "#0B0810" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${sx}px 470px, rgba(255,226,160,${0.34 * spot}), rgba(0,0,0,0) 300px)` }} />
      {[0, 1, 2].map((i) => {
        const p = pop(t, a + 0.06 + i * 0.12, 0.4), x = 360 + i * 500, isOne = i === 0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 200, width: 400, height: 560, transform: `scale(${p}) translateY(${isOne ? -14 * lit : 0}px)`, opacity: p > 0 ? (isOne ? 1 : 1 - 0.6 * lit) : 0,
            background: isOne && lit > 0 ? `linear-gradient(180deg, ${GOLD}, #C9921A)` : "linear-gradient(180deg,#3A2E4C,#221A2E)", border: `3px solid ${isOne && lit > 0 ? GOLD : "#5A4A70"}`,
            boxShadow: isOne ? `0 0 ${120 * lit}px rgba(243,194,29,0.55), 0 30px 60px rgba(0,0,0,0.6)` : "0 30px 60px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: NARROW, fontSize: 360, color: isOne && lit > 0 ? INK : "#8E7FA8", lineHeight: 1 }}>{i + 1}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 820, width: 1920, textAlign: "center", fontFamily: SERIF, fontSize: 64, color: CREAM, height: 120 }}>
        {t < one - 0.1 ? words(t, kw("And then she makes her choice.", a - 0.3)) : <div style={{ display: "inline-block", transform: `scale(${pop(t, one)})` }}>{ransom("BACHELOR No. 1", 3)}</div>}
      </div>
      <Vig o={0.55} />
    </AbsoluteFill>
  );
};

// "He's handsome. He's quick. The host calls him a successful photographer."
export const O5: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const line = (w: string, s: number, gold = false, size = 118) => {
    const p = ramp(t, s, s + 0.35);
    return <div style={{ fontFamily: NARROW, fontSize: size, lineHeight: 1.0, color: gold ? GOLD : CREAM, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>{w}</div>;
  };
  return (
    <AbsoluteFill>
      <Vid name="t2push" from={0.4} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 58%)" }} />
      <div style={{ position: "absolute", left: 150, top: 230 }}>
        <Small style={{ color: "#E7C9A9", opacity: ramp(t, a, a + 0.3) }}>Bachelor No. 1</Small>
        <div style={{ width: 110 * ramp(t, a + 0.1, a + 0.6), height: 3, background: RED, marginTop: 18, marginBottom: 30 }} />
        {line("Handsome.", at("handsome", a))}
        {line("Quick.", at("quick", a))}
        <div style={{ height: 30 }} />
        <Small style={{ color: "#E7C9A9", opacity: ramp(t, at("the host calls", a), at("the host calls", a) + 0.3), fontSize: 24 }}>The host calls him</Small>
        <div style={{ height: 10 }} />
        {line("a successful", at("successful", a), true, 96)}
        {line("photographer.", at("photographer", a), true, 96)}
      </div>
      <Bars /><Vig o={0.45} />
    </AbsoluteFill>
  );
};

// "And what nobody in that studio knew, not her, not the host, not the people watching at home,"
export const O6: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const items: [string, string][] = [["not her,", "not her"], ["not the host,", "not the host"], ["not the people watching at home,", "not the people"]];
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, a + 6], [1.05, 1.18])} blur={4} side={0.85}><Vid name="t2wide" from={0} rate={0.8} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 230 }}>
        <Line t={t} text="What nobody in that studio" after={a} style={{ fontFamily: SANS, fontSize: 62, color: "#fff", letterSpacing: "-0.02em" }} />
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: GOLD, lineHeight: 1 }}>{words(t, kw("knew,", a))}</div>
        <div style={{ marginTop: 30 }}>
          {items.map(([s, k], i) => { const p = ramp(t, at(k, a), at(k, a) + 0.3); return <div key={i} style={{ fontFamily: SERIF, fontSize: 56, color: i === 2 ? "#fff" : "#C9D6FF", opacity: p, transform: `translateX(${(1 - p) * -30}px)`, lineHeight: 1.3 }}>{s}</div>; })}
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// "is that the man she just picked"  red brackets close on him
export const O7: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const m = at("man she just", a), b = ramp(t, m - 0.08, m + 0.3), s = 1.4 - 0.4 * b;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "contrast(1.15) brightness(0.8) saturate(0.7)" }}><Vid name="t2push" from={6.0} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 58% 48%, rgba(0,0,0,0) 20%, rgba(0,0,0,0.75) 70%)" }} />
      {b > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g transform={`translate(1110 520) scale(${s})`} opacity={b} stroke={RED} strokeWidth={6} fill="none">
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <path key={i} d={`M${sx * 230},${sy * 300 - sy * 70} L${sx * 230},${sy * 300} L${sx * 230 - sx * 70},${sy * 300}`} />)}
          </g>
        </svg>
      )}
      <div style={{ position: "absolute", left: 150, bottom: 170, fontFamily: SANS, fontSize: 56, color: "#fff" }}>
        {words(t, kw("is that the", a))}<W t={t} a={m} style={{ color: "#FF6A55", fontWeight: 700 }}>man</W>{words(t, kw("she just picked…", m))}
      </div>
      <Bars />
    </AbsoluteFill>
  );
};

// "had already killed at least five women."
export const O8: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const f = at("five women", a), five = pop(t, f, 0.45);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, a + 3.5], [1.25, 1.38])} blur={3} side={0.9}>
        <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 40%" }} />
      </BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 190 }}>
        <Line t={t} text="had already killed at least" after={a - 0.1} style={{ fontFamily: SANS, fontSize: 58, color: "#fff", letterSpacing: "-0.02em" }} />
        <div style={{ display: "flex", alignItems: "baseline", marginTop: -10 }}>
          <div style={{ fontFamily: NARROW, fontSize: 560, color: GOLD, lineHeight: 0.95, transform: `scale(${five})`, transformOrigin: "30% 80%", opacity: five > 0 ? 1 : 0 }}>5</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 200, color: "#fff", marginLeft: 30, opacity: ramp(t, f + 0.35, f + 0.6) }}>women.</div>
        </div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// "His face had been on an FBI wanted poster. He'd been to prison. Twice."
export const O9: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const fbi = at("FBI", a), pr = at("prison", a), tw = at("twice", a);
  const bars = ramp(t, pr - 0.1, pr + 0.08);
  return (
    <AbsoluteFill>
      <Board w={2000} h={1300} x={1000} y={650} z={interpolate(t, [a, pr], [0.9, 1.02], { extrapolateRight: "clamp" })}>
        <div style={{ position: "absolute", left: 700, top: 200, transform: `rotate(1.5deg) scale(${pop(t, a + 0.1, 0.45)})` }}><Poster hi={t > fbi} stamp={t > fbi + 0.9} /></div>
        <Pin x={1000} y={220} />
      </Board>
      {bars > 0 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - bars) * -100}%)` }}>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
          {Array.from({ length: 11 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 180, top: 0, width: 26, height: 1080, background: "linear-gradient(90deg,#2A2A2E,#8A8A92 45%,#1A1A1E)", boxShadow: "8px 0 20px rgba(0,0,0,0.6)" }} />)}
          <div style={{ position: "absolute", left: 0, top: 120, width: 1920, height: 30, background: "linear-gradient(180deg,#5A5A62,#1A1A1E)" }} />
        </AbsoluteFill>
      )}
      {t > pr && (
        <div style={{ position: "absolute", left: 0, top: 380, width: 1920, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: CREAM, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "0.12em", padding: "12px 36px", transform: `scale(${pop(t, pr)})` }}>PRISON</div>
          {t > tw && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 250, color: GOLD, lineHeight: 1, marginTop: 10, transform: `scale(${pop(t, tw)})`, textShadow: "0 20px 50px rgba(0,0,0,0.8)" }}>Twice.</div>}
        </div>
      )}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// "And there he was, on national television. Completely free."
export const O10: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const nat = at("national television", a), c = at("completely free", a), free = ramp(t, c + 0.45, c + 0.8);
  return (
    <AbsoluteFill>
      <Vid name="t2wide" rate={0.6} />
      <OnAir t={t} a={a + 0.1} />
      <div style={{ position: "absolute", left: 150, bottom: 170, overflow: "hidden" }}>
        <div style={{ transform: `translateX(${(1 - ramp(t, nat, nat + 0.4)) * -110}%)`, background: CREAM, padding: "14px 26px", display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: RED, letterSpacing: "0.08em" }}>LIVE</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK }}>National television · 1978</div>
        </div>
      </div>
      {t > c - 0.1 && (
        <div style={{ position: "absolute", left: 1040, top: 260 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: "#E7C9A9", opacity: ramp(t, c, c + 0.3) }}>COMPLETELY</div>
          <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 300, color: CREAM, lineHeight: 0.9, opacity: free, transform: `scale(${1.15 - 0.15 * free})`, transformOrigin: "0 50%", textShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>free.</div>
          <div style={{ width: 300 * free, height: 4, background: RED, marginTop: 10 }} />
        </div>
      )}
      <Bars /><Vig o={0.4} />
    </AbsoluteFill>
  );
};

// "It would take three trials and more than forty years to stop him for good."
const YX = (yr: number) => 500 + (yr - 1968) * 130;
export const O11: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const tr = at("three trials", a), fy = at("40 years", a), good = at("for good", a);
  const span = ramp(t, fy - 0.2, fy + 1.0);
  return (
    <AbsoluteFill>
      <Board w={6400} h={2000} x={cam(t, [[a, 1500, 1000, 0.5], [tr - 0.25, 1500, 1000, 0.5], [tr + 0.9, 3250, 1000, 0.31], [good + 1, 3300, 1000, 0.32]])[0]} y={cam(t, [[a, 1500, 1000, 0.5], [tr - 0.25, 1500, 1000, 0.5], [tr + 0.9, 3250, 1000, 0.31], [good + 1, 3300, 1000, 0.32]])[1]} z={cam(t, [[a, 1500, 1000, 0.5], [tr - 0.25, 1500, 1000, 0.5], [tr + 0.9, 3250, 1000, 0.31], [good + 1, 3300, 1000, 0.32]])[2]}>
        <svg width={6400} height={2000} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${YX(1966)},900 L${YX(2012)},900`} stroke="#B3140C" strokeWidth={7} />
          {span > 0 && <path d={`M${YX(1968)},430 L${YX(1968) + (YX(2010) - YX(1968)) * span},430`} stroke={GOLD} strokeWidth={16} />}
        </svg>
        {[[1968, "1968"], [1980, "TRIAL 1"], [1986, "TRIAL 2"], [2010, "TRIAL 3"]].map(([yr, l], i) => (
          i === 0 ? <div key={i} style={{ position: "absolute", left: YX(1968) - 200, top: 960, width: 400, background: "#FBF8EF", padding: 20, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 76, boxShadow: "6px 12px 22px rgba(0,0,0,0.45)" }}>1968</div>
            : <div key={i} style={{ position: "absolute", left: YX(yr as number) - 330, top: 1050 + (i === 2 ? 260 : 0), width: 660, display: "flex", justifyContent: "center" }}><Stamp t={t} a={tr + (i - 1) * 0.22} text={l as string} size={150} /></div>
        ))}
        {span > 0 && <div style={{ position: "absolute", left: (YX(1968) + YX(2010)) / 2 - 900, top: 40, width: 1800, textAlign: "center", transform: "scale(2.8)", transformOrigin: "50% 0" }}>{ransom("40+ YEARS", 2)}</div>}
        {t > good && <div style={{ position: "absolute", left: YX(2010) - 900, top: 1500, width: 1100, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 220, color: CREAM, opacity: ramp(t, good, good + 0.4) }}>for good.</div>}
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// courtroom miniature, shared by the cold open and chapter 8
export const Court: React.FC<{ t: number; a: number; cams: [number, number, number, number][]; qa?: number[]; standUp?: number; tv?: number; rise?: number; label?: React.ReactNode }> = ({ t, a, cams, qa = [], standUp = 1e9, tv = 1e9, rise = 1e9, label }) => {
  const [fx, fy, z] = cam(t, cams);
  const drop = (d: number, h = 80) => { const p = pop(t, a + d, 0.45); return { transform: `translate(0px, ${-(1 - Math.min(1, p)) * h}px)`, opacity: clamp((t - a - d) / 0.15) }; };
  const stand = ramp(t, standUp, standUp + 0.35), up = ramp(t, rise, rise + 0.5);
  const cur = qa.map((x, i) => [x, i % 2 ? "A" : "Q"] as [number, string]).filter(([x]) => t >= x).pop();
  const [mx, my] = P(1.6, 0.6, 1.0);
  const tvP = ramp(t, tv, tv + 0.4);
  const [gx, gy] = P(1.0, 2.3, 0.8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2A2017, #0C0906 75%)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}>
          <g style={drop(0, 40)}><Box x={-5} y={-4} w={10} d={8} h={0.3} c={["#4A3626", "#2C2016", "#3A2A1C"]} /></g>
          {Array.from({ length: 10 }).map((_, i) => <g key={i} style={drop(0.06 + i * 0.03, 100)}><Box x={-5 + i} y={-4.2} z={0.3} w={1} d={0.2} h={3.4} c={["#6E4E32", "#4A3420", "#5A4028"]} /></g>)}
          <g style={drop(0.5)}><Box x={-1.6} y={-3.4} z={0.3} w={3.2} d={1.0} h={1.6} c={["#8A6440", "#5C4028", "#6E5032"]} /><Fig x={0} y={-3.7} z={1.9} c="#151210" /></g>
          <g style={drop(0.7)}><Box x={-4.6} y={-2.2} z={0.3} w={1.2} d={3.6} h={0.9} c={["#7A5A3A", "#523A24", "#64482E"]} />{[-1.8, -0.9, 0, 0.9].map((yy) => <Fig key={yy} x={-4.0} y={yy} z={1.0} c="#3A3026" />)}</g>
          <g style={drop(0.9)}><Box x={1.2} y={-1.0} z={0.3} w={1.0} d={1.0} h={1.0} c={["#8A6440", "#5C4028", "#6E5032"]} /></g>
          {tvP > 0 && <g opacity={tvP}><Box x={-1.4} y={0.2} z={0.3} w={0.6} d={0.8} h={0.7} c={["#3A3A40", "#222228", "#2C2C32"]} />
            {(() => { const q = [P(-0.8, 0.25, 1.15), P(-0.8, 0.95, 1.15), P(-0.8, 0.95, 1.85), P(-0.8, 0.25, 1.85)]; return <polygon points={q.map((p) => p.join(",")).join(" ")} fill="#9DB4FF" opacity={0.6 + 0.2 * Math.sin(t * 9)} />; })()}</g>}
          {[2.0, 3.0].map((yy, i) => <g key={yy} style={drop(1.1 + i * 0.08)}><Box x={-3} y={yy} z={0.3} w={6} d={0.5} h={0.5} c={["#6E4E32", "#4A3420", "#5A4028"]} /></g>)}
          {[[-2.2, 2.3], [-0.8, 2.3], [1.0, 2.3], [-1.6, 3.3], [0.4, 3.3], [2.0, 3.3]].map(([xx, yy], i) => (
            <g key={i} style={drop(1.3 + i * 0.04)}><Fig x={xx} y={yy} z={0.8 + (i === 2 ? 0.45 * up : 0)} c={i === 2 && up > 0 ? "#E8D9B8" : "#2A241E"} hi={i === 2 && up > 0.5} /></g>
          ))}
          <g style={drop(1.5)}><Box x={1.3} y={0.4} z={0.3} w={0.5} d={0.4} h={1.1} c={["#9A7450", "#6A4A2E", "#7E5C3A"]} /><Fig x={1.6} y={0.9} z={0.65 + 0.35 * stand} c="#0B0B10" hi={stand > 0.5 && up <= 0} /></g>
        </g>
        {cur && (() => {
          const [q0, k] = cur, p = pop(t, q0, 0.3), sx = 960 + (mx - fx) * z, sy = 540 + (my - fy) * z - 150, off = k === "Q" ? -120 : 120;
          return (
            <g transform={`translate(${sx + off},${sy}) scale(${p})`}>
              <rect x={-62} y={-52} width={124} height={96} rx={14} fill={k === "Q" ? "#2A57C9" : CREAM} stroke="#0E1020" strokeWidth={3} />
              <text y={20} textAnchor="middle" fontFamily={NARROW} fontSize={80} fill={k === "Q" ? "#fff" : INK}>{k}</text>
            </g>
          );
        })()}
        {up > 0 && <g opacity={up}><Callout from={[960 + (gx - fx) * z, 540 + (gy - fy) * z - 80 * z]} to={[960 + (gx - fx) * z + 300, 540 + (gy - fy) * z - 300]} text="TALI SHAPIRO" /></g>}
      </svg>
      {label}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};

// "And the strangest moment of all happens in a courtroom in 2010, when this man stands up and starts asking himself questions."
export const O12: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const y = at("2010", a), st = at("stands up", a), asks = at("asking himself", a), b = at("We'll get there", a);
  const qa = [asks, asks + 0.5, asks + 1.0, asks + 1.5, asks + 2.0].filter((x) => x < b - 0.2);
  return (
    <Court t={t} a={a} qa={qa} standUp={st} cams={[[a, 1000, 520, 0.9], [y, 1000, 520, 0.98], [st, 1180, 470, 1.35], [b, 1190, 470, 1.45]]}
      label={<>
        <div style={{ position: "absolute", left: 90, top: 90 }}>
          <Line t={t} text="the strangest moment of all" after={a} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 76, color: CREAM }} />
          <div style={{ fontFamily: NARROW, fontSize: 200, color: GOLD, lineHeight: 1, transform: `scale(${pop(t, y)})`, transformOrigin: "0 50%", opacity: t > y ? 1 : 0 }}>2010</div>
        </div>
        <div style={{ position: "absolute", left: 90, top: 880, fontFamily: SERIF, fontSize: 62, color: CREAM }}>
          {words(t, kw("starts asking", st))}<W t={t} a={at("himself", st)} style={{ fontFamily: NARROW, fontStyle: "italic", color: GOLD, fontSize: 86 }}>himself</W>{words(t, kw("questions.", st))}
        </div>
      </>} />
  );
};

// "We'll get there. But first, we go back ten years, to a little girl, a passing car, and a stranger who refused to look away."
export const O13: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const back = at("go back", a), girl = at("little girl", a), car = at("passing car", a), str = at("stranger who", a), look = at("look away", a);
  const roll = Math.round(interpolate(t, [back, back + 0.8], [1978, 1968], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const [x, y, z] = cam(t, [[a, 1040, 700, 0.85], [girl, 1040, 720, 0.85], [look + 2, 1040, 730, 0.92]]);
  return (
    <AbsoluteFill>
      <Board w={2100} h={1400} x={x} y={y} z={z} blur={t < girl - 0.1 ? 6 : 0}>
        <Polaroid x={130} y={420} w={560} h={600} rot={-2} t={t} a={girl} caption="a little girl">
          <AbsoluteFill style={{ background: "linear-gradient(180deg,#5C6E7A,#2E2620)", alignItems: "center", justifyContent: "flex-end" }}>
            <svg width={220} height={340} viewBox="-110 -340 220 340"><ellipse cx={0} cy={-260} rx={40} ry={46} fill="#0C0A08" /><path d="M-46,-205 L46,-205 L76,-40 L-76,-40 Z" fill="#0C0A08" /><rect x={-34} y={-40} width={20} height={40} fill="#0C0A08" /><rect x={14} y={-40} width={20} height={40} fill="#0C0A08" /></svg>
          </AbsoluteFill>
        </Polaroid>
        <Polaroid x={760} y={400} w={560} h={600} rot={1.5} t={t} a={car} caption="a passing car"><Clip src="media/headlights.mp4" from={1} style={{ filter: "contrast(1.1) sepia(0.2)" }} /></Polaroid>
        <Polaroid x={1390} y={430} w={560} h={600} rot={-1} t={t} a={str} caption="a stranger">
          {(() => { const eye = ramp(t, look - 0.2, look + 0.3); return (
            <AbsoluteFill style={{ background: "#2E2620", alignItems: "center", justifyContent: "center" }}>
              <svg width={420} height={260} viewBox="-210 -130 420 260"><path d={`M-180,0 Q0,${-120 * Math.max(0.05, eye)} 180,0 Q0,${120 * Math.max(0.05, eye)} -180,0 Z`} fill={CREAM} />{eye > 0.3 && <circle r={58 * eye} fill={RED} />}{eye > 0.3 && <circle r={26 * eye} fill="#0C0A08" />}</svg>
            </AbsoluteFill>
          ); })()}
        </Polaroid>
        <Pin x={410} y={440} /><Pin x={1040} y={420} /><Pin x={1670} y={450} />
      </Board>
      {t < girl && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)", flexDirection: "column" }}>
          {t < back ? <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 170, color: "#fff", opacity: ramp(t, a, a + 0.3) }}>We'll get there.</div>
            : <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 90, color: CREAM }}>◀◀ {roll}</div>}
        </AbsoluteFill>
      )}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};

// ================= CHAPTER 1: the street (Sunset Boulevard, 1968) =================
export type StreetCues = { arrive: number; inCar: number; leave: number; blueIn: number; follow: number };
export const streetState = (u: number, c: StreetCues) => {
  const kidX = u < c.arrive + 0.9 ? interpolate(u, [c.arrive - 15, c.arrive + 0.9], [-7.2, 0.2], { extrapolateLeft: "clamp" }) : 0.2;
  const kidY = u < c.inCar ? 1.9 : interpolate(u, [c.inCar, c.inCar + 0.8], [1.9, 1.0], { extrapolateRight: "clamp" });
  const kidO = u < c.inCar + 0.5 ? 1 : 1 - ramp(u, c.inCar + 0.5, c.inCar + 0.85);
  const walk = u < c.arrive + 0.9 ? u : u < c.inCar ? c.arrive + 0.9 : u;
  const carIn = interpolate(u, [c.arrive - 0.9, c.arrive + 0.9], [-24, -1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const carX = u < c.leave ? carIn : -1.2 + Math.pow(Math.max(0, u - c.leave), 2) * 2.0;
  const door = u < c.inCar - 0.2 ? 0 : u < c.inCar + 0.95 ? ramp(u, c.inCar - 0.2, c.inCar + 0.1) : 1 - ramp(u, c.inCar + 0.95, c.inCar + 1.08);
  const blueIn = interpolate(u, [c.blueIn, c.blueIn + 1.6], [-24, -6.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const blueX = u < c.follow ? blueIn : -6.2 + Math.pow(Math.max(0, u - c.follow), 2) * 2.2;
  return { kidX, kidY, kidO, walk, carX, door, blueX };
};
export const Street: React.FC<{ u: number; s: ReturnType<typeof streetState>; sign?: number; schoolHi?: number }> = ({ u, s, sign = 1e9, schoolHi = 1e9 }) => {
  const sp = ramp(u, sign, sign + 0.4);
  return (
    <g>
      <Box x={-30} y={-4.5} w={60} d={3.1} h={0.15} c={["#B9A88A", "#8E7E64", "#A08F72"]} />
      <Box x={-30} y={-1.4} w={60} d={2.8} h={0.02} c={["#3A3634", "#2A2624", "#302C2A"]} />
      {Array.from({ length: 30 }).map((_, i) => { const a = P(-29 + i * 2, 0, 0.03), b = P(-28.1 + i * 2, 0, 0.03); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E8D9A0" strokeWidth={4} />; })}
      <Box x={-30} y={1.4} w={60} d={1.6} h={0.15} c={["#C9B898", "#9E8E72", "#B0A082"]} />
      <Box x={-8.5} y={-4.4} z={0.15} w={3.4} d={2.2} h={3.6} c={["#E9DCC0", "#C2A880", "#D6C29C"]} />
      {(() => { const [hx, hy] = P(-6.8, -2.2, 3.2); return <text x={hx - 40} y={hy + 30} fontFamily={SANS} fontWeight={800} fontSize={26} fill={RED} letterSpacing="3" transform={`rotate(-30 ${hx - 40} ${hy + 30})`}>HOTEL</text>; })()}
      <Box x={-3.6} y={-4.4} z={0.15} w={2.4} d={2.0} h={2.2} c={["#D9B48A", "#A88460", "#BE9A72"]} />
      <Box x={0.2} y={-4.4} z={0.15} w={2.8} d={2.0} h={1.6} c={["#C9C2B0", "#9A9282", "#AEA694"]} />
      <Box x={5.0} y={-4.4} z={0.15} w={3.8} d={2.2} h={2.4} c={["#D8A27A", "#A8704E", "#BE8862"]} stroke={u > schoolHi ? GOLD : "#0E1020"} />
      {(() => { const [hx, hy] = P(7.0, -2.2, 1.9); return <text x={hx - 50} y={hy + 30} fontFamily={SANS} fontWeight={800} fontSize={24} fill={INK} letterSpacing="3" transform={`rotate(-30 ${hx - 50} ${hy + 30})`}>SCHOOL</text>; })()}
      <Box x={10.5} y={-4.4} z={0.15} w={3} d={2.0} h={2.8} c={["#E2CFA8", "#B09A72", "#C8B48C"]} />
      <Palm x={-4.6} y={-1.9} /><Palm x={-0.6} y={-1.9} h={3.6} /><Palm x={3.6} y={-1.9} /><Palm x={9.6} y={-1.9} />
      <Car x={s.blueX} y={0.2} c={["#3E5E9A", "#28406E", "#324E84"]} />
      <Car x={s.carX} y={0.2} door={s.door} />
      <Kid x={s.kidX} y={s.kidY} walk={s.walk} o={s.kidO} />
      <Palm x={-6.5} y={2.6} h={3.4} /><Palm x={6.5} y={2.6} h={3.0} />
      {sp > 0 && (() => { const [a, b] = P(-2.4, 2.5, 0.15), [c, d] = P(-2.4, 2.5, 2.4); return (
        <g transform={`translate(${c},${d}) scale(${pop(u, sign)}) translate(${-c},${-d})`}>
          <line x1={a} y1={b} x2={c} y2={d} stroke="#888" strokeWidth={5} />
          <rect x={c - 120} y={d - 46} width={240} height={46} rx={6} fill="#1F6B3A" stroke="#fff" strokeWidth={3} />
          <text x={c} y={d - 13} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={26} fill="#fff" letterSpacing="2">SUNSET BLVD</text>
        </g>
      ); })()}
    </g>
  );
};
const SKY = "linear-gradient(180deg,#F2C58A 0%, #E9A86E 45%, #C98A5A 100%)";
const TopLeftWash: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ background: "radial-gradient(ellipse 1300px 520px at 0% 0%, rgba(244,206,150,0.92) 30%, rgba(244,206,150,0) 100%)", opacity: o }} />;
export const streetCues = (): StreetCues => {
  const a = at("One morning on Sunset");
  return { arrive: at("pulls up beside", a), inCar: at("gets into his car", a) + 0.4, leave: at("followed them", a), blueIn: at("One driver saw", a) - 0.3, follow: at("followed them", a) + 0.5 };
};

// "Los Angeles, September 1968."
export const C1a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const s = streetState(t, streetCues());
  const [fx, fy, z] = cam(t, [[a, 840, 400, 0.78], [b, 820, 400, 0.84]]);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={isoCam(fx, fy, z)}><Street u={t} s={s} /></g></svg>
      <TopLeftWash />
      <div style={{ position: "absolute", left: 90, top: 90 }}>
        <Line t={t} text="Los Angeles," after={a - 0.3} style={{ fontFamily: NARROW, fontSize: 170, color: INK, lineHeight: 0.95 }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: "0.4em", color: RED, marginTop: 10, opacity: ramp(t, at("September 1968"), at("September 1968") + 0.3) }}>SEPTEMBER 1968</div>
      </div>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// "Rodney Alcala is twenty-five, a fine arts graduate from UCLA. Charming, and never without his camera."
export const C1b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const age = at("25", a), ucla = at("fine arts", a), camT = at("camera", a);
  const [x, y, z] = cam(t, [[a, 1100, 700, 0.75], [ucla - 0.3, 1100, 700, 0.78], [camT - 0.4, 1200, 720, 0.74], [b, 1220, 730, 0.78]]);
  return (
    <AbsoluteFill>
      <Board w={2400} h={1400} x={x} y={y} z={z}>
        <Polaroid x={200} y={300} w={560} h={640} rot={-2.5} t={t} a={a} caption="1968">
          <Img src={staticFile("media/t2still.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "58% 35%", filter: "grayscale(1) sepia(0.35) contrast(1.15) brightness(0.9)" }} />
        </Polaroid>
        <Card x={840} y={330} w={640} rot={1.5} t={t} a={a + 0.2} bg="#F4EEDF">
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK, lineHeight: "60px" }}>
            <Typed t={t} a={a + 0.3} text={"RODNEY ALCALA"} cps={22} /><br />
            <Typed t={t} a={age} text={"AGE: 25"} cps={14} style={{ background: t > age + 0.4 ? GOLD : "transparent" }} />
          </div>
        </Card>
        <Card x={900} y={760} w={700} rot={-1.5} t={t} a={ucla}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "52px" }}><Typed t={t} a={ucla + 0.1} text={"FINE ARTS GRADUATE"} cps={24} /><br /><Typed t={t} a={ucla + 0.8} text={"U.C.L.A."} cps={14} /></div>
        </Card>
        <Polaroid x={1660} y={360} w={560} h={560} rot={3} t={t} a={camT - 0.2} caption="never without it">
          <Clip src="media/camera.mp4" from={0.5} style={{ filter: "grayscale(1) contrast(1.15)" }} />
        </Polaroid>
        <Pin x={480} y={318} /><Pin x={1160} y={342} c="#2A57C9" /><Pin x={1250} y={772} /><Pin x={1940} y={378} />
        <svg width={2400} height={1400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <RedString t={t} a={a + 0.4} from={[480, 318]} to={[1160, 342]} sag={70} />
          <RedString t={t} a={ucla + 0.2} from={[1160, 342]} to={[1250, 772]} sag={60} />
          <RedString t={t} a={camT} from={[1160, 342]} to={[1940, 378]} sag={80} />
        </svg>
      </Board>
      <div style={{ position: "absolute", left: 120, bottom: 120 }}><W t={t} a={at("charming", a)} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110, color: CREAM, textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>Charming.</W></div>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// the street, one continuous miniature: the girl, the car, the second driver who follows
export const C1c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const c = streetCues(), s = streetState(t, c);
  const kid = P(s.kidX, s.kidY, 0.15), carC = P(-0.1, 0.7, 0.6);
  const name = at("Shapiro", a) - 0.24, ride = at("offers her a ride", a), str = at("strangers", a), keeps = at("keeps talking", a), gets = at("she gets into", a);
  const drv = at("One driver saw", a), dh = at("Donald", a), fol = at("followed them", a), pol = at("called the police", a);
  const blue = P(-5.1, 0.7, 0.6);
  const [fx, fy, z] = cam(t, [[a, 960, 520, 0.8], [c.arrive - 1.2, 960, 520, 0.8], [c.arrive + 0.9, kid[0] - 60, kid[1] - 40, 1.05], [name - 0.6, kid[0] - 60, kid[1] - 40, 1.12],
    [name + 0.2, kid[0], kid[1] - 50, 1.6], [ride - 0.6, kid[0], kid[1] - 50, 1.66], [ride + 0.2, carC[0] + 30, carC[1] + 10, 1.55], [gets + 1.6, carC[0] + 30, carC[1] + 10, 1.7],
    [drv + 0.2, (blue[0] + carC[0]) / 2, carC[1], 1.0], [fol, (blue[0] + carC[0]) / 2, carC[1], 1.05], [fol + 2.0, 1500, 640, 0.8], [b, 1600, 660, 0.82]]);
  const sc = (p: readonly [number, number]) => [960 + (p[0] - fx) * z, 540 + (p[1] - fy) * z] as const;
  const kS = sc(kid), cS = sc(P(-0.1, 0.6, 1.1)), bS = sc(P(s.blueX + 1.1, 0.6, 1.1));
  const talk = (x: number, y: number) => (on(t, x, y) ? Math.floor((t - x) * 3) % 3 : -1);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}><Street u={t} s={s} sign={at("Sunset Boulevard", a)} schoolHi={at("way to school", a)} /></g>
        {on(t, c.arrive + 0.4, ride - 0.3) && <g opacity={ramp(t, c.arrive + 0.4, c.arrive + 0.7) * (1 - ramp(t, ride - 0.6, ride - 0.3))}><Callout from={[kS[0], kS[1] - 60 * z]} to={[kS[0] + 260, kS[1] - 230]} text={t < name ? "8 YEARS OLD" : "TALI SHAPIRO, 8"} /></g>}
        {[[ride, ride + 1.4], [keeps, gets - 0.2]].map(([x, y], i) => on(t, x, y) && (
          <g key={i} transform={`translate(${cS[0] + 70},${cS[1] - 120})`} opacity={ramp(t, x, x + 0.2) * (1 - ramp(t, y - 0.2, y))}>
            <rect x={-70} y={-40} width={140} height={70} rx={30} fill={CREAM} stroke="#0E1020" strokeWidth={3} />
            {[0, 1, 2].map((d) => <circle key={d} cx={-30 + d * 30} cy={-5} r={9} fill={INK} opacity={talk(x, y) >= d ? 1 : 0.25} />)}
          </g>
        ))}
        {on(t, drv + 0.6, fol + 1.5) && <g opacity={ramp(t, drv + 0.6, drv + 0.9)}><Callout from={[bS[0], bS[1] - 30]} to={[bS[0] - 120, bS[1] - 260]} text={t < dh ? "ONE DRIVER" : "DONALD HAINES"} /></g>}
        {on(t, at("felt wrong", a) - 0.1, fol) && <text x={bS[0] + 10} y={bS[1] - 90} fontFamily={NARROW} fontSize={90} fill={RED} textAnchor="middle" opacity={ramp(t, at("felt wrong", a) - 0.1, at("felt wrong", a) + 0.2)}>?</text>}
      </svg>
      <TopLeftWash />
      <div style={{ position: "absolute", left: 70, top: 60, maxWidth: 1150, background: "rgba(246,228,196,0.9)", padding: "18px 34px 22px", borderRadius: 6, boxShadow: "0 16px 40px rgba(80,40,10,0.25)" }}>
        {on(t, a, name - 0.3) && <>
          <Small style={{ color: "#6E3A1E", opacity: 1 - ramp(t, name - 0.6, name - 0.3) }}>{words(t, kw("One morning", a))}</Small>
          <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, marginTop: 12, opacity: 1 - ramp(t, name - 0.6, name - 0.3) }}>{words(t, kw("on her way to school.", a))}</div></>}
        {on(t, name - 0.3, ride - 0.2) && <div style={{ fontFamily: NARROW, fontSize: 150, color: INK, lineHeight: 1 }}>{words(t, [["Tali", name], ["Shapiro.", name + 0.24]])}</div>}
        {on(t, ride - 0.2, str - 1.2) && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK, lineHeight: 1 }}>{words(t, kw("He offers her a ride.", a))}</div>}
        {on(t, str - 1.2, keeps - 0.1) && <div style={{ fontFamily: SERIF, fontSize: 60, color: INK, lineHeight: 1.25 }}>{words(t, kw("She says she isn't supposed to talk to", ride))}<br /><W t={t} a={str} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: RED }}>strangers.</W></div>}
        {on(t, keeps - 0.1, gets - 0.3) && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK, lineHeight: 1 }}>{words(t, kw("But he keeps talking.", ride))}</div>}
        {on(t, gets - 0.3, drv - 0.2) && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK, lineHeight: 1 }}>{words(t, kw("And she gets into his", ride))}<W t={t} a={at("car", gets)} style={{ color: RED }}>car.</W></div>}
        {on(t, drv - 0.2, fol - 0.2) && <div style={{ fontFamily: SERIF, fontSize: 64, color: INK }}>{words(t, kw("One driver saw it,", ride))}<br /><span style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110 }}>{words(t, kw("and something felt wrong.", ride))}</span></div>}
        {on(t, fol - 0.2, b) && <div style={{ fontFamily: SERIF, fontSize: 64, color: INK }}>{words(t, kw("Instead of driving on,", ride))}<br /><span style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 110 }}>{words(t, kw("he followed them,", ride))}</span></div>}
      </div>
      {t > pol && <div style={{ position: "absolute", right: 140, bottom: 160 }}><Stamp t={t} a={pol} text="CALLED THE POLICE" size={64} /></div>}
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// "Officers forced their way into Alcala's apartment in Hollywood and found Tali badly hurt. But alive. She would survive."
export const C1d: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const hurt = at("badly hurt", a), alive = at("but alive", a), surv = at("would survive", a);
  return (
    <AbsoluteFill>
      <BlueGrade zoom={interpolate(t, [a, b], [1.0, 1.12])} side={0.7}><Clip src="media/policecar.mp4" from={0.5} /></BlueGrade>
      <div style={{ position: "absolute", left: 140, top: 200 }}>
        <Small style={{ color: "#C9D6FF", opacity: ramp(t, a, a + 0.3) }}>Hollywood · his apartment</Small>
        <Line t={t} text="Officers forced their way into" after={a} style={{ fontFamily: SANS, fontSize: 58, color: "#fff", marginTop: 20 }} />
        <div style={{ fontFamily: SERIF, fontSize: 70, color: "#C9D6FF", marginTop: 30, opacity: ramp(t, hurt, hurt + 0.3) }}>Badly hurt.</div>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 220, color: GOLD, lineHeight: 1, transform: `scale(${pop(t, at("alive", alive))})`, transformOrigin: "0 50%", opacity: t > at("alive", alive) ? 1 : 0 }}>But alive.</div>
        <div style={{ fontFamily: SANS, fontSize: 48, color: "#fff", opacity: ramp(t, surv - 0.2, surv + 0.2) }}>She would survive.</div>
      </div>
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
// "And while they were helping her, Alcala slipped out the back door. Gone."
export const C1e: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const door = at("back door", a), gone = S("Gone", a);
  const op = ramp(t, door - 0.2, door + 0.6), fig = 1 - ramp(t, door + 0.3, door + 1.1);
  return (
    <Dark bg="#0B0A0E">
      <div style={{ position: "absolute", left: 760, top: 200, width: 400, height: 700, background: "#1A1820", border: "10px solid #2E2A34" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#F6E2B0,#D8A860)", opacity: op }} />
        <div style={{ position: "absolute", left: 140, top: 330, width: 120, height: 370, opacity: fig * op }}><svg width={120} height={370} viewBox="-60 -370 120 370"><ellipse cx={0} cy={-320} rx={34} ry={40} fill="#0B0A0E" /><path d="M-48,-275 L48,-275 L58,0 L-58,0 Z" fill="#0B0A0E" /></svg></div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 400, height: 700, background: "linear-gradient(90deg,#3A2E24,#2A2018)", transformOrigin: "0 50%", transform: `perspective(1200px) rotateY(${-70 * op}deg)` }} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, rgba(246,226,176,${0.18 * op}), rgba(0,0,0,0) 50%)` }} />
      <Line t={t} text="Alcala slipped out the back door." after={a} style={{ position: "absolute", left: 0, top: 940, width: 1920, textAlign: "center", fontFamily: SANS, fontSize: 48, color: "#fff", opacity: 1 - ramp(t, gone - 0.3, gone) }} />
      {t > gone && <AbsoluteFill style={{ background: "rgba(0,0,0,0.7)", alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 320, color: CREAM, opacity: ramp(t, gone, gone + 0.4), letterSpacing: `${0.1 * ramp(t, gone, b)}em` }}>Gone.</div></AbsoluteFill>}
    </Dark>
  );
};

// ================= CHAPTER 2: the man with two names =================
// "He ran to New York and enrolled at New York University's film school, as John Berger."
export const C2a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const ny = at("New York and", a), nyu = at("University's", a), jb = at("as John", a);
  const [x, y, z] = cam(t, [[a, 1300, 700, 0.72], [nyu - 0.3, 1300, 700, 0.74], [nyu + 0.4, 1500, 800, 0.86], [b, 1520, 810, 0.9]]);
  return (
    <AbsoluteFill>
      <Board w={2600} h={1400} x={x} y={y} z={z}>
        <Card x={150} y={420} w={480} rot={-2} t={t} a={a} bg="#F4EEDF"><div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 52, color: INK }}>LOS ANGELES</div></Card>
        <Card x={1900} y={260} w={480} rot={2} t={t} a={ny} bg="#F4EEDF"><div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 52, color: INK }}>NEW YORK</div></Card>
        <Pin x={390} y={430} /><Pin x={2140} y={270} />
        <svg width={2600} height={1400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><RedString t={t} a={a + 0.3} from={[390, 430]} to={[2140, 270]} sag={-200} /></svg>
        <Card x={1250} y={620} w={820} rot={-1} t={t} a={nyu}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: "52px" }}><Typed t={t} a={nyu + 0.1} text={"NEW YORK UNIVERSITY"} cps={26} /><br /><Typed t={t} a={nyu + 0.9} text={"FILM SCHOOL"} cps={20} /></div>
        </Card>
        {t > jb && (
          <div style={{ position: "absolute", left: 1350, top: 1000, transform: `rotate(2deg) scale(${pop(t, jb)})`, background: "#fff", border: `6px solid ${RED}`, borderRadius: 16, padding: "12px 30px", textAlign: "center", boxShadow: "8px 14px 26px rgba(0,0,0,0.45)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", background: RED, margin: "-12px -30px 10px", padding: "6px 0", letterSpacing: "0.1em" }}>HELLO, MY NAME IS</div>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 70, color: INK }}>JOHN BERGER</div>
          </div>
        )}
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// the camp miniature: "In the summer of 1971… a counselor at an arts camp for children in New Hampshire. Now he called himself John Burger. One letter different."
export const C2b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const camp = at("arts camp", a), now = at("Now he called", a), one = at("one letter", a), hid = at("hiding at a camp", a);
  const flip = ramp(t, one - 0.1, one + 0.25);
  const [fx, fy, z] = cam(t, [[a, 1000, 560, 0.8], [now, 1000, 560, 0.88], [hid, 1000, 540, 0.95], [b, 1000, 540, 1.0]]);
  const kids: [number, number][] = [[-2.5, 1.5], [-1.6, 2.2], [0.4, 2.6], [1.5, 1.4], [2.6, 2.4], [-3.4, 0.4], [3.2, 0.2]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#BFD7C8,#8FB39B 60%, #6E957C)" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={isoCam(fx, fy, z)}>
          <Box x={-7} y={-5} w={14} d={10} h={0.2} c={["#7FA36A", "#5A7A4A", "#6A8E58"]} />
          <Box x={2.5} y={-4.8} z={0.2} w={4.2} d={3.2} h={0.02} c={["#5C8FB8", "#3E6E96", "#4E80AA"]} />
          {[[-5, -4], [-2.8, -4], [-0.6, -4]].map(([x, y], i) => <g key={i} style={{ opacity: ramp(t, a + 0.1 * i, a + 0.1 * i + 0.3) }}><Box x={x} y={y} z={0.2} w={1.6} d={1.2} h={0.9} c={["#8A5A3A", "#5E3C26", "#724A30"]} /><Box x={x - 0.05} y={y - 0.05} z={1.1} w={1.7} d={1.3} h={0.25} c={["#4A2E20", "#33201A", "#3E2A1E"]} /></g>)}
          {[[-6, -1], [-6.2, 2], [5.5, 2.5], [-4.6, 4], [5.8, -0.8], [4, 4.2]].map(([x, y], i) => { const [bx, by] = P(x, y, 0.2), [tx, ty] = P(x, y, 2.6); return <g key={i}><line x1={bx} y1={by} x2={tx} y2={ty + 40} stroke="#4A3626" strokeWidth={6} /><path d={`M${tx},${ty - 20} L${tx - 34},${ty + 60} L${tx + 34},${ty + 60} Z`} fill="#2E5A3A" /><path d={`M${tx},${ty + 10} L${tx - 44},${ty + 100} L${tx + 44},${ty + 100} Z`} fill="#2A5234" /></g>; })}
          {(() => { const [bx, by] = P(0, 0, 0.2), [tx, ty] = P(0, 0, 3.2); return <g><line x1={bx} y1={by} x2={tx} y2={ty} stroke="#DDD" strokeWidth={4} /><rect x={tx} y={ty} width={46} height={28} fill={RED} /></g>; })()}
          {kids.map(([x, y], i) => <g key={i} style={{ opacity: ramp(t, camp + 0.08 * i, camp + 0.08 * i + 0.3) }}><Kid x={x} y={y} walk={t + i} /></g>)}
          <Fig x={-0.8} y={1.0} z={0.2} c="#0E0F1A" hi={t > hid} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 90, top: 80 }}>
        <Small style={{ color: "#1E3A28" }}>New Hampshire · Summer 1971</Small>
        <Line t={t} text="an arts camp for children" after={a} style={{ fontFamily: SERIF, fontSize: 60, color: INK, marginTop: 12 }} />
      </div>
      {t > now - 0.2 && (
        <div style={{ position: "absolute", right: 120, top: 90, transform: `rotate(-2deg) scale(${pop(t, now - 0.2)})`, background: "#fff", border: `6px solid ${RED}`, borderRadius: 16, padding: "12px 30px", textAlign: "center", boxShadow: "8px 14px 26px rgba(0,0,0,0.35)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", background: RED, margin: "-12px -30px 10px", padding: "6px 0", letterSpacing: "0.1em" }}>HELLO, MY NAME IS</div>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 70, color: INK }}>JOHN B<span style={{ display: "inline-block", background: flip > 0.5 ? GOLD : "transparent", transform: `rotateX(${flip < 0.5 ? flip * 180 : (1 - flip) * 180}deg)` }}>{flip < 0.5 ? "E" : "U"}</span>RGER</div>
          {t > one && <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 50, color: RED, marginTop: 6, opacity: ramp(t, one, one + 0.3) }}>one letter different</div>}
        </div>
      )}
      {t > hid && <Line t={t} text="hiding at a camp full of children." after={hid - 0.1} style={{ position: "absolute", left: 90, bottom: 110, fontFamily: NARROW, fontStyle: "italic", fontSize: 90, color: INK }} />}
      <Vig o={0.3} />
    </AbsoluteFill>
  );
};
// "But the people who caught him weren't detectives. They were kids. … an FBI wanted poster. It was their counselor."
export const C2c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const kids = at("they were kids", a), po = at("post office", a), wall = at("on the wall", a), coun = at("their counselor", a);
  const z = interpolate(t, [wall, coun + 0.3], [1, 1.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * (3 - 2 * x) });
  return (
    <AbsoluteFill style={{ background: "#D9CCB0" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 38%" }}>
        <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg,#D9CCB0 0 118px,#CFC1A4 118px 120px)" }} />
        <div style={{ position: "absolute", left: 0, top: 700, width: 1920, height: 380, background: "linear-gradient(180deg,#8A6A48,#5E4630)" }} />
        <div style={{ position: "absolute", left: 120, top: 120, fontFamily: SERIF, fontWeight: 700, fontSize: 54, letterSpacing: "0.2em", color: "#4A3A28", opacity: ramp(t, po - 0.2, po + 0.2) }}>U.S. POST OFFICE</div>
        <div style={{ position: "absolute", left: 810, top: 90, transform: `scale(0.62) rotate(1deg)`, transformOrigin: "0 0", opacity: ramp(t, wall - 0.3, wall + 0.1) }}><Poster /></div>
      </AbsoluteFill>
      {/* two girls seen from behind, looking up */}
      <svg width={1920} height={1080} style={{ position: "absolute", opacity: ramp(t, kids - 0.1, kids + 0.3) * (1 - ramp(t, coun - 0.4, coun)) }}>
        {[[820, 0], [1040, 1]].map(([x, i]) => <g key={x} transform={`translate(${x},${1080})`}><ellipse cx={0} cy={-330} rx={58} ry={66} fill="#2A2018" /><path d={`M-90,0 Q-96,-180 -50,-250 Q0,-270 50,-250 Q96,-180 90,0 Z`} fill={i ? "#6E3A2A" : "#3A4E6E"} /></g>)}
      </svg>
      {t < kids + 1.2 && <div style={{ position: "absolute", left: 0, top: 300, width: 1920, textAlign: "center" }}><Line t={t} text="They were kids." after={a} style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: INK }} /></div>}
      {t > coun && <div style={{ position: "absolute", left: 0, top: 850, width: 1920, height: 170, background: "rgba(10,8,6,0.82)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 120, color: GOLD, opacity: ramp(t, coun, coun + 0.3) }}>It was their counselor.</div>}
      <Vig o={0.4} />
    </AbsoluteFill>
  );
};
// "In August 1971, he was arrested. So that's it, right? He was out in about three years."
export const C2d: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const arr = at("arrested", a), so = at("so that's it", a), out = at("He was out", a), three = at("three years", a);
  return (
    <Dark>
      {t < out - 0.2 && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 }}>
        <Stamp t={t} a={arr} text="ARRESTED · AUGUST 1971" size={86} color="#E0503E" style={{ mixBlendMode: "normal" }} />
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 120, color: CREAM, opacity: ramp(t, so, so + 0.3) }}>So that's it, right?</div>
      </AbsoluteFill>}
      {t > out - 0.2 && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Line t={t} text="He was out in about" after={out - 0.2} style={{ fontFamily: SANS, fontSize: 60, color: "#fff" }} />
        <Big t={t} a={three} style={{ marginTop: 20 }}>{ransom("3 YEARS", 4)}</Big>
      </AbsoluteFill>}
    </Dark>
  );
};

// ================= CHAPTER 3: the deal =================
// "Tali's family had moved to Mexico, and they would not let her testify. Without her, there was no attempted murder case. So prosecutors made a deal…"
export const C3a: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const mex = at("Mexico", a), test = at("let her testify", a), wo = at("Without her", a), deal = at("made a deal", a), less = at("lesser charge", a), pb = at("parole board", a);
  const [x, y, z] = cam(t, [[a, 1000, 700, 0.82], [wo - 0.2, 1100, 700, 0.82], [deal - 0.1, 1250, 760, 0.72], [b, 1300, 800, 0.75]]);
  return (
    <AbsoluteFill>
      <Board w={2600} h={1500} x={x} y={y} z={z}>
        <Card x={280} y={380} w={760} rot={-1.5} t={t} a={a} bg="#F4EEDF">
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 42, color: INK, lineHeight: "56px" }}>KEY WITNESS:<br /><Typed t={t} a={a + 0.3} text={"TALI SHAPIRO"} cps={20} /><br />
            <Typed t={t} a={mex - 0.2} text={"family moved: MEXICO"} cps={24} style={{ fontWeight: 400, fontSize: 36 }} /></div>
        </Card>
        <div style={{ position: "absolute", left: 420, top: 820 }}><Stamp t={t} a={test} text="WON'T TESTIFY" size={70} /></div>
        <Card x={1180} y={420} w={680} rot={1.2} t={t} a={wo}>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK, position: "relative" }}>ATTEMPTED MURDER
            <div style={{ position: "absolute", left: -10, top: 26, height: 8, width: `${110 * ramp(t, at("no attempted", a), at("no attempted", a) + 0.5)}%`, background: RED }} /></div>
        </Card>
        <div style={{ position: "absolute", left: 1350, top: 760, width: 760, minHeight: 560, background: "#FBF8EF", transform: `rotate(-1deg) scale(${pop(t, deal, 0.4)})`, boxShadow: "10px 18px 34px rgba(0,0,0,0.5)", padding: 40, boxSizing: "border-box" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: INK, borderBottom: "3px solid #16130F", paddingBottom: 10 }}>PLEA AGREEMENT · 1972</div>
          <div style={{ fontFamily: TYPE, fontSize: 36, color: INK, marginTop: 24, lineHeight: "50px" }}><Typed t={t} a={less - 0.3} text={"Plea: GUILTY"} cps={20} /><br /><Typed t={t} a={less} text={"to a lesser charge"} cps={22} style={{ background: t > less + 0.8 ? GOLD : "transparent" }} /></div>
          <div style={{ marginTop: 60, borderTop: "2px solid #16130F", width: 380, fontFamily: TYPE, fontSize: 24, color: "#4A3A28", paddingTop: 6 }}>signed</div>
          <div style={{ position: "absolute", right: 30, bottom: 30 }}><Stamp t={t} a={pb} text="PAROLED · 1974" size={56} /></div>
        </div>
        <Pin x={660} y={395} /><Pin x={1520} y={435} c="#2A57C9" /><Pin x={1730} y={775} />
      </Board>
      <Vig o={0.35} />
    </AbsoluteFill>
  );
};
// "Within weeks he was caught with a thirteen-year-old girl and sent back. Then, in June 1977, he was released again, with permission to travel to New York."
export const C3b: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const back = at("sent back", a), rel = at("released again", a), perm = at("with permission", a), ny = at("travel to New York", a);
  const rows: [string, string, number, string][] = [["1974", "OUT", a - 0.2, CREAM], ["WEEKS LATER", "BACK IN", back, "#FF8A75"], ["JUNE 1977", "OUT AGAIN", rel, CREAM]];
  return (
    <Dark bg="#0C0B12">
      <div style={{ position: "absolute", left: 140, top: 170 }}>
        {rows.map(([d, l, s, c], i) => { const p = ramp(t, s, s + 0.3); return (
          <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 40, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, marginBottom: 30 }}>
            <div style={{ width: 360, fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: "#9AA3C8" }}>{d}</div>
            <div style={{ fontFamily: NARROW, fontSize: 130, color: c, lineHeight: 1 }}>{l}</div>
          </div>
        ); })}
      </div>
      {t > perm - 0.2 && (
        <div style={{ position: "absolute", right: 140, top: 250, width: 640, background: "#F4EEDF", padding: 40, transform: `rotate(2deg) scale(${pop(t, perm - 0.2)})`, boxShadow: "10px 18px 34px rgba(0,0,0,0.6)" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: INK, borderBottom: "3px solid #16130F", paddingBottom: 10 }}>PAROLE · TRAVEL REQUEST</div>
          <div style={{ fontFamily: TYPE, fontSize: 40, color: INK, marginTop: 24 }}><Typed t={t} a={ny} text={"DESTINATION: NEW YORK"} cps={24} /></div>
          <div style={{ marginTop: 40 }}><Stamp t={t} a={ny + 1.0} text="APPROVED" size={80} color="#2E7D4A" /></div>
        </div>
      )}
    </Dark>
  );
};
// "That July, in New York, a young woman named Ellen Hover disappeared. And back in 1971, … Cornelia Crilley … Decades later, he would plead guilty to both murders."
export const C3c: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const eh = at("Ellen Hover", a), cc = at("back in 1971", a), dec = at("Decades later", a);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #142050, #05081C 80%)" }}>
      <NameCard t={t} a={eh} name="Ellen Hover" sub="New York · July 1977" x={170} y={250} />
      <NameCard t={t} a={cc + 0.3} name="Cornelia Crilley" sub="Manhattan · 1971" x={1000} y={250} />
      {t > dec && <div style={{ position: "absolute", left: 0, top: 760, width: 1920, textAlign: "center", opacity: ramp(t, dec, dec + 0.4) }}>
        <Small style={{ color: GOLD }}>Decades later</Small>
        <div style={{ fontFamily: SERIF, fontSize: 60, color: "#fff", marginTop: 14 }}>{words(t, kw("he would plead guilty to both murders.", dec))}</div>
      </div>}
      <Vig o={0.5} />
    </AbsoluteFill>
  );
};
