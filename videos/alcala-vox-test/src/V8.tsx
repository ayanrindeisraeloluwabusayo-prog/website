// The full 8-minute Alcala video (Script 4, approved) in the owner's new look (24 Dec 2026): real photos cut out like torn
// paper, stock footage from Pixabay, highlighter, tape labels, maps, kinetic type and a moving camera, cutting every few seconds.
// Voice: v8/ (expressive engine, our own voice). Every scene starts on a spoken line (S) and its pieces land on spoken words (at),
// from v8/voice.wav.words.json. Photos and their sources: CREDITS.md. Victims are shown with care: portraits or name cards only.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { CREAM, Clip, GOLD, Grain, INK, K, NARROW, RED, SANS, SERIF, TYPE, Vig, cam, clamp, on, pop, ramp } from "./Mix";
import { FPS } from "./Sample";
import { Sc } from "./T2";
import { S, SS, at, kw } from "./V8cue";

const END = SS[SS.length - 1].end;
export const V8_FRAMES = Math.ceil((END + 3.4) * FPS);
type P = { t: number; a: number; b: number };
const PAPER = "#EDE5D3";
// a word's time; "twenty|25" tries each spelling (the word checker writes some numbers as digits)
const A = (w: string, after: number) => {
  for (const alt of w.split("|")) { try { return at(alt, after); } catch { /* next spelling */ } }
  throw new Error(`cue not found: "${w}" after ${after}`);
};

// ---------- pieces ----------
const rnd = (seed: number) => { let s = seed * 7919 + 13; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const torn = (w: number, h: number, seed: number, amp = 7, step = 22) => {
  const r = rnd(seed), p: string[] = [];
  for (let x = 0; x < w; x += step) p.push(`${x}px ${(r() * amp).toFixed(1)}px`);
  for (let y = 0; y < h; y += step) p.push(`${(w - r() * amp).toFixed(1)}px ${y}px`);
  for (let x = w; x > 0; x -= step) p.push(`${x}px ${(h - r() * amp).toFixed(1)}px`);
  for (let y = h; y > 0; y -= step) p.push(`${(r() * amp).toFixed(1)}px ${y}px`);
  return `polygon(${p.join(",")})`;
};
const Cam: React.FC<{ t: number; k: K[]; children: React.ReactNode }> = ({ t, k, children }) => {
  const [x, y, z] = cam(t, k);
  return <AbsoluteFill style={{ transform: `translate(${960 - x * z}px, ${540 - y * z}px) scale(${z})`, transformOrigin: "0 0" }}>{children}</AbsoluteFill>;
};
const Paper: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill style={{ background: dark ? "#141216" : PAPER }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, rgba(255,255,255,${dark ? 0.05 : 0.4}), rgba(0,0,0,0) 62%)` }} />
    <Vig o={dark ? 0.75 : 0.32} />
  </AbsoluteFill>
);
// a real photo, torn out of paper, slapped down on its word
const Photo: React.FC<{ t: number; a: number; src: string; x: number; y: number; w: number; h: number; rot?: number; seed?: number; bw?: boolean; pos?: string; tint?: number; children?: React.ReactNode }> =
  ({ t, a, src, x, y, w, h, rot = -2, seed = 1, bw, pos = "50% 30%", tint = 0, children }) => {
    if (t < a) return null;
    const p = ramp(t, a, a + 0.28);
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: clamp((t - a) / 0.07), transform: `rotate(${rot + (1 - p) * 5}deg) scale(${1.2 - 0.2 * p})`, filter: "drop-shadow(12px 20px 24px rgba(0,0,0,0.45))" }}>
        <div style={{ width: w, height: h, background: "#F7F3EA", clipPath: torn(w, h, seed), padding: 16, boxSizing: "border-box" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: bw ? "grayscale(1) contrast(1.25) brightness(1.02)" : "sepia(0.12) contrast(1.05) saturate(0.9)" }} />
            {tint > 0 && <AbsoluteFill style={{ background: RED, mixBlendMode: "multiply", opacity: tint }} />}
          </div>
        </div>
        {children}
      </div>
    );
  };
// black tape with typewriter letters, wiped on
const Tape: React.FC<{ t: number; a: number; text: string; x: number; y: number; rot?: number; size?: number; bg?: string; fg?: string }> = ({ t, a, text, x, y, rot = -2, size = 34, bg = INK, fg = CREAM }) =>
  t < a ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, clipPath: `inset(0 ${100 - 100 * ramp(t, a, a + 0.3)}% 0 0)`, background: bg, color: fg, fontFamily: TYPE, fontWeight: 700, fontSize: size, padding: "6px 18px", whiteSpace: "nowrap", boxShadow: "4px 6px 10px rgba(0,0,0,0.3)" }}>{text}</div>
  );
const Hi: React.FC<{ t: number; a: number; children: React.ReactNode; c?: string }> = ({ t, a, children, c = GOLD }) => (
  <span style={{ background: `linear-gradient(${c},${c}) no-repeat 0 85% / ${100 * ramp(t, a, a + 0.35)}% 62%`, padding: "0 6px" }}>{children}</span>
);
const Stamp: React.FC<{ t: number; a: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string }> = ({ t, a, text, x, y, rot = -10, size = 90, color = RED }) =>
  t < a ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * ramp(t, a, a + 0.14)})`, opacity: ramp(t, a, a + 0.06), border: `${Math.max(6, size / 11)}px solid ${color}`, color, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "0.05em", padding: "2px 22px", whiteSpace: "nowrap", mixBlendMode: "multiply" }}>{text}</div>
  );
// words that rise in as they are spoken
const Say: React.FC<{ t: number; text: string; after: number; style?: React.CSSProperties; w?: React.CSSProperties }> = ({ t, text, after, style, w }) => (
  <div style={style}>{kw(text, after).map(([s, a0], i) => { const p = ramp(t, a0, a0 + 0.25); return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, marginRight: "0.25em", ...w }}>{s}</span>; })}</div>
);
const Slam: React.FC<{ t: number; a: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, a, children, style }) =>
  t < a ? null : <div style={{ position: "absolute", transform: `scale(${pop(t, a, 0.35)})`, ...style }}>{children}</div>;
const shake = (t: number, a: number, amt = 14) => (t >= a && t < a + 0.25 ? Math.sin((t - a) * 90) * amt * (1 - (t - a) / 0.25) : 0);
// an old TV set
const TV: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => (
  <div style={{ width: w, height: w * 0.78, background: "linear-gradient(160deg,#5A4632,#2B2018)", borderRadius: 38, padding: w * 0.06, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", position: "relative" }}>
    <div style={{ width: "78%", height: "100%", borderRadius: "40px / 30px", overflow: "hidden", position: "relative", background: "#000", boxShadow: "inset 0 0 40px rgba(0,0,0,0.9)" }}>
      {children}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 4px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 30%, rgba(255,255,255,0.12), rgba(0,0,0,0.45) 80%)" }} />
    </div>
    {[0.22, 0.42].map((y, i) => <div key={i} style={{ position: "absolute", right: w * 0.05, top: `${y * 100}%`, width: w * 0.1, height: w * 0.1, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#B9A58A,#4A3A2A)" }} />)}
    {[0.62, 0.7, 0.78].map((y, i) => <div key={i} style={{ position: "absolute", right: w * 0.05, top: `${y * 100}%`, width: w * 0.1, height: 6, background: "#1A140F" }} />)}
  </div>
);
// footage inside a torn paper frame, with an old-film grade
const Footage: React.FC<{ src: string; from?: number; grade?: string; x?: number; y?: number; w?: number; h?: number; seed?: number; rot?: number }> = ({ src, from = 0, grade = "sepia(0.45) contrast(1.15) saturate(0.8) brightness(0.92)", x = 0, y = 0, w = 1920, h = 1080, seed = 3, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, filter: "drop-shadow(10px 18px 22px rgba(0,0,0,0.5))" }}>
    <div style={{ width: w, height: h, clipPath: torn(w, h, seed, 10, 26), background: "#F7F3EA", padding: w < 1900 ? 14 : 0, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", overflow: "hidden", filter: grade }}><Clip src={src} from={from} /></div>
    </div>
  </div>
);
const Bubble: React.FC<{ t: number; a: number; text: string; x: number; y: number; w?: number; tail?: "l" | "r"; dark?: boolean }> = ({ t, a, text, x, y, w = 520, tail = "l", dark }) =>
  t < a ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${pop(t, a, 0.3)})`, transformOrigin: tail === "l" ? "10% 100%" : "90% 100%" }}>
      <div style={{ background: dark ? INK : "#FFFDF6", color: dark ? CREAM : INK, fontFamily: SERIF, fontStyle: "italic", fontSize: 44, lineHeight: 1.15, padding: "22px 30px", borderRadius: 26, boxShadow: "6px 10px 20px rgba(0,0,0,0.35)" }}>{text}</div>
      <div style={{ position: "absolute", bottom: -22, [tail === "l" ? "left" : "right"]: 50, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `26px solid ${dark ? INK : "#FFFDF6"}` }} />
    </div>
  );
const PORTRAIT = "photos/oxygen_rodney-alcala.jpg";

// ================= COLD OPEN =================
// "You're at home, and the TV is on. It's September 1978."
const P1: React.FC<P> = ({ t, a, b }) => {
  const sep = A("September", a);
  return (
    <AbsoluteFill>
      <Paper dark />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(120,150,255,0.18), rgba(0,0,0,0) 55%)" }} />
      <Cam t={t} k={[[a, 960, 560, 0.86], [b, 960, 530, 1.18]]}>
        <div style={{ position: "absolute", left: 560, top: 240 }}>
          <TV w={800}>
            {t < sep ? <Clip src="stock/27519_old_television.mp4" /> : (
              <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #F3B44A, #B4421E 55%, #3A0E10)", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 74, color: "#FFF4D8", textShadow: "0 0 24px rgba(255,200,120,0.9)", opacity: ramp(t, sep, sep + 0.3) }}>tonight, live</div>
              </AbsoluteFill>
            )}
          </TV>
        </div>
      </Cam>
      <Tape t={t} a={sep} text="SEPTEMBER 1978" x={700} y={900} size={52} rot={-1.5} bg={CREAM} fg={INK} />
    </AbsoluteFill>
  );
};
// the TV show set as a paper diagram: her on a stool, a wall, three men she can't see
const Stage: React.FC<{ t: number; her: number; men: number; blind: number; qs: number; laugh: number; spot?: number; pick?: number }> = ({ t, her, men, blind, qs, laugh, spot = -1, pick = 1e9 }) => {
  const dim = spot >= 0 ? 0.55 : 0;
  const man = (i: number) => {
    const x = 1150 + i * 250, a = men + i * 0.16, lit = t >= pick && i === 0;
    if (t < a) return null;
    return (
      <div key={i} style={{ position: "absolute", left: x, top: 470, width: 170, height: 330, transform: `translateY(${(1 - pop(t, a, 0.3)) * 60}px)` }}>
        <div style={{ position: "absolute", left: 50, top: 0, width: 70, height: 84, borderRadius: "50%", background: lit ? GOLD : INK }} />
        <div style={{ position: "absolute", left: 20, top: 90, width: 130, height: 150, borderRadius: "40px 40px 6px 6px", background: lit ? GOLD : INK }} />
        <div style={{ position: "absolute", left: 10, top: 230, width: 150, height: 18, background: "#6B4E2E" }} />
        <div style={{ position: "absolute", left: 22, top: 248, width: 12, height: 80, background: "#6B4E2E" }} /><div style={{ position: "absolute", left: 136, top: 248, width: 12, height: 80, background: "#6B4E2E" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -90, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: lit ? RED : INK }}>{i + 1}</div>
        {t >= qs + i * 0.2 && t < laugh + 1.2 && <div style={{ position: "absolute", left: 100, top: -40, fontFamily: SERIF, fontWeight: 800, fontSize: 90, color: RED, transform: `scale(${pop(t, qs + i * 0.2, 0.3)}) rotate(${12 + shake(t, laugh, 8)}deg)` }}>?</div>}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Paper />
      {/* her */}
      {t >= her && (
        <div style={{ position: "absolute", left: 300, top: 430, width: 220, height: 380, transform: `translateY(${(1 - pop(t, her, 0.3)) * 60}px)` }}>
          <div style={{ position: "absolute", left: 70, top: 0, width: 80, height: 96, borderRadius: "50%", background: RED }} />
          <div style={{ position: "absolute", left: 40, top: 60, width: 140, height: 130, borderRadius: "50% 50% 10px 10px", background: "#8E1F16" }} />
          <div style={{ position: "absolute", left: 50, top: 100, width: 120, height: 170, borderRadius: "40px 40px 8px 8px", background: RED }} />
          <div style={{ position: "absolute", left: 60, top: 262, width: 100, height: 16, background: "#6B4E2E" }} />
          <div style={{ position: "absolute", left: 104, top: 278, width: 12, height: 100, background: "#6B4E2E" }} />
          <Tape t={t} a={her + 0.15} text="HER" x={60} y={-80} size={36} />
        </div>
      )}
      {/* the wall */}
      <div style={{ position: "absolute", left: 860, top: 230, width: 120, height: 620, background: "#B89A6E", clipPath: torn(120, 620, 9, 9, 20), boxShadow: "inset 0 0 30px rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", left: 845, top: 180, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: INK }}>WALL</div>
      {[0, 1, 2].map(man)}
      <Tape t={t} a={men + 0.4} text="3 MEN SHE CAN'T SEE" x={1180} y={180} size={34} rot={1} />
      {/* her eye line stops at the wall */}
      {t >= blind && (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
            <line x1={460} y1={475} x2={460 + 380 * ramp(t, blind, blind + 0.35)} y2={475} stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
          </svg>
          {t >= blind + 0.35 && <div style={{ position: "absolute", left: 800, top: 420, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: RED, transform: `scale(${pop(t, blind + 0.35, 0.3)})` }}>✕</div>}
        </>
      )}
      {t >= laugh && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", whiteSpace: "pre", transform: `translateX(${shake(t, laugh, 10)}px)` }}>
          {"HA HA HA".split("").map((c, i) => <span key={i} style={{ display: "inline-block", fontFamily: i % 2 ? SERIF : SANS, fontWeight: 800, fontSize: 120, color: i % 3 ? INK : RED, transform: `rotate(${(i % 3 - 1) * 7}deg) scale(${pop(t, laugh + i * 0.04, 0.3)})`, margin: "0 2px" }}>{c}</span>)}
        </div>
      )}
      {spot >= 0 && (
        <AbsoluteFill style={{ background: `radial-gradient(circle 230px at ${spot}px 620px, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 70%, rgba(8,6,10,${0.6 + dim * 0.4}) 100%)` }} />
      )}
    </AbsoluteFill>
  );
};
// "A young woman is sitting on a stool. ... three men she can't see. She asks them cheeky questions. They make the audience laugh."
const P2s: React.FC<P> = ({ t, a, b }) => {
  const men = A("three men", a), blind = A("can't see", a), qs = A("cheeky", a), laugh = A("laugh", a);
  return (
    <Cam t={t} k={[[a, 900, 560, 1.12], [men - 0.2, 900, 560, 1.12], [men + 0.6, 1100, 560, 1.0], [qs, 960, 540, 0.96], [b, 960, 520, 1.02]]}>
      <Stage t={t} her={a + 0.15} men={men} blind={blind} qs={qs} laugh={laugh} />
    </Cam>
  );
};
// "And then she makes her choice. Bachelor Number One."
const P3: React.FC<P> = ({ t, a, b }) => {
  const one = A("Number One", a), sweep = clamp((t - a) / Math.max(0.5, one - a - 0.2));
  const spot = t < one - 0.2 ? 1235 + 500 * Math.sin(sweep * Math.PI * 2.2) * (1 - sweep) + 0 : 1235;
  return (
    <AbsoluteFill>
      <Cam t={t} k={[[a, 960, 540, 1.0], [one, 1100, 600, 1.15], [b, 1180, 600, 1.35]]}>
        <Stage t={t} her={-1} men={-1} blind={1e9} qs={1e9} laugh={1e9} spot={spot} pick={one} />
      </Cam>
      <Slam t={t} a={one} style={{ left: 120, top: 180 }}>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 220, color: CREAM, lineHeight: 0.9, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>Bachelor<br /><span style={{ color: GOLD }}>No. 1</span></div>
      </Slam>
    </AbsoluteFill>
  );
};
// "He's handsome. He's quick. The host calls him a successful photographer."
const P4: React.FC<P> = ({ t, a, b }) => {
  const rows: [string, number, boolean][] = [["HANDSOME", A("handsome", a), false], ["QUICK", A("quick", a), false], ["SUCCESSFUL PHOTOGRAPHER", A("photographer", a), true]];
  return (
    <AbsoluteFill>
      <Paper />
      <Cam t={t} k={[[a, 960, 540, 1.0], [b, 900, 520, 1.08]]}>
        <Photo t={t} a={a} src={PORTRAIT} x={200} y={150} w={600} h={760} rot={-3} seed={4} bw pos="50% 25%">
          <Tape t={t} a={a + 0.3} text="BACHELOR No. 1" x={150} y={700} size={38} rot={-4} bg={RED} fg={CREAM} />
        </Photo>
        {rows.map(([s, w, hi], i) => t < w ? null : (
          <div key={i} style={{ position: "absolute", left: 950, top: 260 + i * 170, display: "flex", alignItems: "center", gap: 30, opacity: ramp(t, w, w + 0.15), transform: `translateX(${(1 - ramp(t, w, w + 0.3)) * 40}px)` }}>
            <div style={{ width: 84, height: 84, border: `6px solid ${INK}`, position: "relative", flex: "none" }}>
              <svg width={84} height={84} style={{ position: "absolute", left: -6, top: -6 }}><path d="M14 44 L34 64 L74 14" fill="none" stroke={RED} strokeWidth={12} strokeDasharray={100} strokeDashoffset={100 - 100 * ramp(t, w + 0.1, w + 0.35)} strokeLinecap="round" /></svg>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: hi ? 62 : 80, color: INK, letterSpacing: "0.02em", maxWidth: 820, lineHeight: 1.05 }}>{hi ? <Hi t={t} a={w + 0.2}>{s}</Hi> : s}</div>
          </div>
        ))}
      </Cam>
    </AbsoluteFill>
  );
};
// "And what nobody in that studio knew, not her, not the host, not the people watching at home,"
const P5: React.FC<P> = ({ t, a, b }) => {
  const ns: [string, number][] = [["NOT HER", A("not her", a)], ["NOT THE HOST", A("not the host", a)], ["NOT THE PEOPLE AT HOME", A("not the people", a)]];
  return (
    <AbsoluteFill>
      <Paper dark />
      <Cam t={t} k={[[a, 960, 540, 1.06], [b, 960, 540, 0.98]]}>
        <Photo t={t} a={a} src={PORTRAIT} x={1180} y={170} w={520} h={660} rot={3} seed={6} bw pos="50% 25%" tint={ramp(t, a, b) * 0.35} />
        <Say t={t} text="what nobody in that studio knew," after={a - 0.3} style={{ position: "absolute", left: 140, top: 130, fontFamily: NARROW, fontStyle: "italic", fontSize: 110, color: CREAM, width: 1000, lineHeight: 1 }} />
        {ns.map(([s, w], i) => <Tape key={i} t={t} a={w} text={s} x={150 + i * 30} y={520 + i * 120} size={48} rot={i % 2 ? 1.5 : -1.5} bg={CREAM} fg={INK} />)}
      </Cam>
    </AbsoluteFill>
  );
};
// "is that the man she just picked | had already killed | at least five women."
const VICTIMS: [string, string, string | null][] = [
  ["Cornelia Crilley", "1971 · New York", null],
  ["Ellen Hover", "1977 · New York", null],
  ["Jill Barcomb", "1977 · Los Angeles", "photos/victim_alcala_barcomb_jill.jpg"],
  ["Georgia Wixted", "1977 · Malibu", "photos/victim_alcala_wixted_georgia.jpg"],
  ["Charlotte Lamb", "1978 · El Segundo", "photos/victim_alcala_lamb_charlotte.jpg"],
];
const P6: React.FC<P> = ({ t, a, b }) => {
  const killed = A("already killed", a), five = A("at least five", a);
  const up = ramp(t, killed - 0.1, killed + 0.4);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Cam t={t} k={[[a, 960, 540, 1.0], [five, 960, 560, 1.0], [b, 960, 580, 1.04]]}>
        <div style={{ position: "absolute", left: 960 - 330 + -560 * up, top: 120 - 40 * up, transform: `scale(${1 - 0.5 * up})`, transformOrigin: "50% 0" }}>
          <Photo t={t} a={a} src={PORTRAIT} x={0} y={0} w={660} h={820} rot={-2} seed={8} bw pos="50% 25%" tint={0.25 + 0.3 * up}>
            <Tape t={t} a={a + 0.4} text="THE MAN SHE PICKED" x={120} y={760} size={40} bg={CREAM} fg={INK} />
          </Photo>
        </div>
        {t >= killed && <Say t={t} text="had already killed" after={killed - 0.2} style={{ position: "absolute", left: 560, top: 140, fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: RED, whiteSpace: "nowrap" }} />}
        {VICTIMS.map(([name, sub, src], i) => {
          const w0 = five - 0.2 + i * 0.22, x = 110 + i * 350, y = 430;
          if (t < w0) return null;
          return (
            <React.Fragment key={i}>
              {src ? <Photo t={t} a={w0} src={src} x={x} y={y} w={310} h={400} rot={(i % 2 ? 2 : -2)} seed={20 + i} pos="50% 20%" /> : (
                <div style={{ position: "absolute", left: x, top: y, width: 310, height: 400, opacity: ramp(t, w0, w0 + 0.2), transform: `rotate(${i % 2 ? 2 : -2}deg)`, background: "#2A2630", clipPath: torn(310, 400, 30 + i), display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                  <div style={{ fontFamily: NARROW, fontSize: 64, color: CREAM, lineHeight: 1.05, padding: 20 }}>{name.split(" ").map((p, j) => <div key={j}>{p}</div>)}</div>
                </div>
              )}
              <div style={{ position: "absolute", left: x, top: y + 420, width: 310, textAlign: "center", opacity: ramp(t, w0 + 0.15, w0 + 0.45) }}>
                <div style={{ fontFamily: NARROW, fontSize: 44, color: CREAM }}>{name}</div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, letterSpacing: "0.2em", color: "#B9B0A2", marginTop: 4 }}>{sub.toUpperCase()}</div>
              </div>
            </React.Fragment>
          );
        })}
      </Cam>
    </AbsoluteFill>
  );
};
// "His face had been on an FBI wanted poster."  (the real 1971 poster, a US government work)
const P7: React.FC<P> = ({ t, a, b }) => {
  const fbi = A("FBI", a), w = 1240, h = Math.round(1240 * 416 / 537);
  return (
    <AbsoluteFill>
      <Paper />
      <Cam t={t} k={[[a, 960, 560, 0.92], [fbi, 960, 560, 0.92], [fbi + 0.5, 960, 320, 1.38], [b, 960, 320, 1.44]]}>
        <Photo t={t} a={a} src="photos/Alcala-FBI-Wanted1971.png" x={340} y={60} w={w} h={h} rot={-1} seed={11} pos="50% 50%">
          {t >= fbi && <div style={{ position: "absolute", left: w * 0.25, top: h * 0.085, width: (w * 0.52) * ramp(t, fbi, fbi + 0.35), height: h * 0.085, background: GOLD, mixBlendMode: "multiply", opacity: 0.85 }} />}
        </Photo>
        <Stamp t={t} a={fbi + 0.6} text="1971" x={1300} y={560} size={80} rot={-8} />
      </Cam>
    </AbsoluteFill>
  );
};
// "He'd been to prison. Twice."
const P8: React.FC<P> = ({ t, a, b }) => {
  const twice = A("Twice", a), bars = ramp(t, a + 0.1, a + 0.45);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Cam t={t} k={[[a, 960, 540, 1.0], [b, 960, 540, 1.1]]}>
        <Photo t={t} a={a} src={PORTRAIT} x={660} y={160} w={600} h={740} rot={1} seed={12} bw pos="50% 25%" />
        <div style={{ position: "absolute", left: 600, top: 120 - 820 * (1 - bars), width: 720, height: 820, display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ width: 26, height: "100%", background: "linear-gradient(90deg,#3A3A40,#9A9AA6 45%,#2A2A30)", boxShadow: "6px 0 14px rgba(0,0,0,0.6)" }} />)}
        </div>
        <div style={{ position: "absolute", left: 1400, top: 300, fontFamily: SANS, fontWeight: 800, fontSize: 300, color: t >= twice ? RED : CREAM, transform: `scale(${t >= twice ? pop(t, twice, 0.35) : 1})` }}>{t >= twice ? 2 : 1}</div>
        <Tape t={t} a={a + 0.2} text="PRISON" x={160} y={420} size={70} bg={CREAM} fg={INK} rot={-3} />
        <Stamp t={t} a={twice} text="TWICE" x={180} y={580} size={110} rot={-8} />
      </Cam>
    </AbsoluteFill>
  );
};
// "And there he was, on national television. Completely free."
const P9: React.FC<P> = ({ t, a, b }) => {
  const nat = A("national", a), free = A("Completely free", a);
  return (
    <AbsoluteFill>
      <Paper dark />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,170,80,0.16), rgba(0,0,0,0) 55%)" }} />
      <Cam t={t} k={[[a, 960, 540, 1.25], [nat, 960, 560, 0.95], [free, 960, 560, 0.95], [b, 960, 560, 1.05]]}>
        <div style={{ position: "absolute", left: 560, top: 240, transform: `translateX(${shake(t, free, 12)}px)` }}>
          <TV w={800}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #F3B44A, #B4421E 60%, #3A0E10)" }} />
            <Img src={staticFile(PORTRAIT)} style={{ position: "absolute", left: "12%", top: "6%", width: "76%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "grayscale(1) contrast(1.2)", mixBlendMode: "luminosity" }} />
          </TV>
        </div>
        <Tape t={t} a={nat} text="ON NATIONAL TV" x={300} y={210} size={46} rot={-3} bg={CREAM} fg={INK} />
      </Cam>
      <Slam t={t} a={free} style={{ left: 0, right: 0, top: 380, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: RED, letterSpacing: "0.02em", textShadow: "0 10px 40px rgba(0,0,0,0.7)", WebkitTextStroke: `4px ${CREAM}` }}>FREE.</div>
      </Slam>
    </AbsoluteFill>
  );
};

// ================= CHAPTER ONE =================
const ChapterCard: React.FC<{ t: number; a: number; n: string; title: string }> = ({ t, a, n, title }) => {
  const s = a - 1.0, v = ramp(t, s, s + 0.25) * (1 - ramp(t, a + 0.1, a + 0.4));
  if (t < s || t > a + 0.5) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(14,12,16,${v})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: v, transform: `rotate(-1.5deg) scale(${0.96 + 0.04 * v})`, background: PAPER, clipPath: torn(1200, 300, 41, 12, 24), width: 1200, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: "0.3em", color: RED }}>{n}</div>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 86, color: INK, lineHeight: 1.05, whiteSpace: "nowrap" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};
// "Los Angeles, September 1968."
const C1: React.FC<P> = ({ t, a, b }) => {
  const sep = A("September", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.06 * clamp((t - a) / (b - a))})` }}>
        <Footage src="stock/32864_palm_trees_street.mp4" from={2} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,8,6,0.75) 0%, rgba(0,0,0,0) 45%)" }} />
      <Say t={t} text="Los Angeles" after={a - 0.3} style={{ position: "absolute", left: 120, bottom: 190, fontFamily: NARROW, fontStyle: "italic", fontSize: 170, color: CREAM, whiteSpace: "nowrap" }} />
      <Tape t={t} a={sep} text="SEPTEMBER 1968" x={130} y={900} size={46} bg={GOLD} fg={INK} />
    </AbsoluteFill>
  );
};
// "Rodney Alcala is twenty-five, a fine arts graduate from U.C.L.A. Charming, and never without his camera."
const C2: React.FC<P> = ({ t, a, b }) => {
  const rows: [string, number][] = [["NAME: RODNEY ALCALA", a + 0.1], ["AGE: 25", A("twenty|25", a)], ["FINE ARTS GRADUATE, UCLA", A("fine arts", a)], ["CHARMING", A("Charming", a)], ["ALWAYS HAS A CAMERA", A("camera", a)]];
  return (
    <AbsoluteFill>
      <Paper />
      <Cam t={t} k={[[a, 960, 540, 1.0], [b, 1000, 560, 1.08]]}>
        <div style={{ position: "absolute", left: 130, top: 110, width: 1660, height: 880, background: "#D9BC85", borderRadius: 14, boxShadow: "10px 20px 40px rgba(0,0,0,0.35)" }}>
          <div style={{ position: "absolute", left: 40, top: -40, width: 360, height: 60, background: "#D9BC85", borderRadius: "14px 14px 0 0" }} />
          <div style={{ position: "absolute", left: 70, top: -30, fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: INK }}>FILE · 1968</div>
        </div>
        <Photo t={t} a={a} src={PORTRAIT} x={230} y={190} w={540} h={700} rot={-2} seed={14} bw pos="50% 25%" />
        <div style={{ position: "absolute", left: 880, top: 230, width: 820, height: 640, background: "#FBF8F0", boxShadow: "4px 8px 18px rgba(0,0,0,0.25)", transform: "rotate(1deg)", padding: "40px 50px", boxSizing: "border-box" }}>
          {rows.map(([s, w], i) => t < w ? null : (
            <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK, marginBottom: 34, whiteSpace: "nowrap" }}>
              {i === 3 ? <Hi t={t} a={w}>{s}</Hi> : i === 4 ? <span>{s.slice(0, Math.max(0, Math.floor((t - w) * 30)))}</span> : <span>{s.slice(0, Math.max(0, Math.floor((t - w) * 30)))}</span>}
            </div>
          ))}
        </div>
        <Stamp t={t} a={A("camera", a) + 0.5} text="PHOTOGRAPHER" x={1100} y={800} size={56} rot={-6} />
      </Cam>
    </AbsoluteFill>
  );
};
// the street map: Sunset Boulevard, his car, the girl, the driver behind
const MapStreets: React.FC = () => (
  <svg width={2400} height={1400} style={{ position: "absolute", left: -240, top: -160 }}>
    <rect width={2400} height={1400} fill="#E9DFC6" />
    {Array.from({ length: 16 }).map((_, i) => <line key={"v" + i} x1={120 + i * 150} y1={0} x2={60 + i * 150} y2={1400} stroke="#CDBF9E" strokeWidth={14} />)}
    {Array.from({ length: 9 }).map((_, i) => <line key={"h" + i} x1={0} y1={100 + i * 160} x2={2400} y2={60 + i * 160} stroke="#CDBF9E" strokeWidth={12} />)}
    <path d="M0 760 C 500 700, 900 820, 1300 720 S 2000 640, 2400 700" fill="none" stroke="#F7F1E2" strokeWidth={60} />
    <path d="M0 760 C 500 700, 900 820, 1300 720 S 2000 640, 2400 700" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="30 20" />
    <text x={1560} y={860} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={40} fill={INK} letterSpacing={6}>SUNSET BLVD</text>
    <text x={460} y={700} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={44} fill={INK} letterSpacing={6}>SUNSET BOULEVARD</text>
  </svg>
);
// point along the boulevard (u: 0..1 over screen x 0..1920)
const road = (u: number) => { const x = u * 1920; const y = 600 + Math.sin(u * Math.PI * 1.6 + 0.4) * 40 - u * 40; return [x, y]; };
const CarDot: React.FC<{ u: number; c: string; label?: string; show?: boolean }> = ({ u, c, label, show = true }) => {
  if (!show) return null;
  const [x, y] = road(u);
  return (
    <div style={{ position: "absolute", left: x - 45, top: y - 26 }}>
      <div style={{ width: 90, height: 52, background: c, borderRadius: 12, boxShadow: "4px 8px 12px rgba(0,0,0,0.35)", border: `4px solid ${INK}` }} />
      {label && <div style={{ position: "absolute", left: -20, top: -56, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap", background: CREAM, padding: "2px 10px" }}>{label}</div>}
    </div>
  );
};
// "One morning on Sunset Boulevard, he pulls up beside an eight-year-old girl on her way to school. Her name is Tali Shapiro."
const C3: React.FC<P> = ({ t, a, b }) => {
  const beside = A("beside", a), girl = A("eight|8", a), tali = A("Tali|Talisha", a);
  const u = 0.05 + 0.5 * ramp(t, a + 0.3, beside + 0.3);
  const [gx, gy] = road(0.6);
  return (
    <AbsoluteFill style={{ background: "#E9DFC6" }}>
      <Cam t={t} k={[[a, 960, 540, 1.0], [beside, 1050, 560, 1.15], [tali, 1150, 560, 1.6], [b, 1150, 560, 1.7]]}>
        <MapStreets />
        {t >= girl - 0.4 && (
          <div style={{ position: "absolute", left: gx - 22, top: gy - 120, transform: `scale(${pop(t, girl - 0.4, 0.3)})` }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#2D5BD8", border: `4px solid ${INK}` }} />
            <div style={{ position: "absolute", left: 50, top: -4, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap", background: CREAM, padding: "2px 10px" }}>GIRL, 8</div>
          </div>
        )}
        <CarDot u={u} c={RED} label="ALCALA" />
      </Cam>
      {t >= tali && (
        <div style={{ position: "absolute", left: 110, top: 120, opacity: ramp(t, tali, tali + 0.3), background: INK, padding: "26px 44px", transform: "rotate(-1.5deg)", boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: NARROW, fontSize: 100, color: CREAM, lineHeight: 1 }}>Tali Shapiro</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.25em", color: GOLD, marginTop: 10 }}>AGE 8 · ON HER WAY TO SCHOOL</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
// "He offers her a ride. She says she isn't supposed to talk to strangers. But he keeps talking. And she gets into his car."
const C4: React.FC<P> = ({ t, a, b }) => {
  const str = A("strangers", a), keeps = A("keeps talking", a), gets = A("gets into", a);
  return (
    <AbsoluteFill style={{ background: "#16130F" }}>
      <AbsoluteFill style={{ transform: `scale(${1.08 + 0.05 * clamp((t - a) / (b - a))})` }}><Footage src="stock/31140_vintage_car_driving.mp4" from={1} /></AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(10,8,8,${0.25 + 0.5 * ramp(t, gets, gets + 0.5)})` }} />
      {t < gets + 0.2 && <>
        <Bubble t={t} a={a + 0.3} text="Want a ride?" x={180} y={140} w={430} dark />
        <Bubble t={t} a={str - 0.6} text="I'm not supposed to talk to strangers." x={1040} y={300} w={700} tail="r" />
        {[0, 1, 2].map((i) => <Bubble key={i} t={t} a={keeps + i * 0.22} text="…" x={180 + i * 90} y={360 + i * 120} w={180} dark />)}
      </>}
      {t >= gets && <Say t={t} text="And she gets into his car." after={gets - 1.2} style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: CREAM }} />}
    </AbsoluteFill>
  );
};
// "One driver saw it, and something felt wrong. His name was Donald Haines."
const C5: React.FC<P> = ({ t, a, b }) => {
  const wrong = A("felt wrong", a), don = A("Donald", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 + 0.08 * clamp((t - a) / (b - a))})` }}>
        <Footage src="stock/116423_rear_view_mirror_driving.mp4" grade="sepia(0.35) contrast(1.15) saturate(0.7) brightness(0.85)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,8,6,0.7) 0%, rgba(0,0,0,0) 55%)" }} />
      {t >= wrong && t < don && <Say t={t} text="something felt wrong." after={wrong - 0.3} style={{ position: "absolute", left: 120, top: 400, fontFamily: NARROW, fontStyle: "italic", fontSize: 120, color: CREAM, width: 1100, lineHeight: 1 }} />}
      {t >= don && (
        <div style={{ position: "absolute", left: 120, top: 380, opacity: ramp(t, don, don + 0.3) }}>
          <div style={{ fontFamily: NARROW, fontSize: 130, color: CREAM, lineHeight: 1 }}>Donald Haines</div>
          <Tape t={t} a={don + 0.3} text="A DRIVER PASSING BY" x={0} y={170} size={40} bg={GOLD} fg={INK} />
        </div>
      )}
    </AbsoluteFill>
  );
};
// "Instead of driving on, he followed them, and called the police."
const C6: React.FC<P> = ({ t, a, b }) => {
  const fol = A("followed", a), pol = A("called the police", a);
  const u = 0.45 + 0.4 * ramp(t, a, pol), v = u - 0.16 * ramp(t, a, fol + 0.2);
  return (
    <AbsoluteFill style={{ background: "#E9DFC6" }}>
      <Cam t={t} k={[[a, 1100, 560, 1.25], [b, 1350, 540, 1.25]]}>
        <MapStreets />
        <CarDot u={u} c={RED} label="ALCALA + TALI" />
        <CarDot u={v} c="#2D5BD8" label="HAINES" show={t >= a + 0.1} />
        {t >= fol && <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}><path d={`M ${road(v)[0]} ${road(v)[1]} L ${road(u)[0] - 60} ${road(u)[1]}`} stroke={RED} strokeWidth={6} strokeDasharray="14 10" /></svg>}
      </Cam>
      {t >= pol && (
        <div style={{ position: "absolute", right: 140, top: 140, transform: `scale(${pop(t, pol, 0.3)}) rotate(2deg)`, background: INK, color: CREAM, padding: "24px 40px", display: "flex", alignItems: "center", gap: 26, boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
          <div style={{ fontSize: 80 }}>☎</div>
          <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 52 }}>CALLS THE POLICE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
// "Officers forced their way into Alcala's apartment in Hollywood and found Tali badly hurt. But alive. She would survive."
const C7: React.FC<P> = ({ t, a, b }) => {
  const hurt = A("badly hurt", a), alive = A("alive", a), surv = A("survive", a);
  const blink = Math.floor(t * 4) % 2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.05 * clamp((t - a) / (b - a))})` }}><Footage src="media/policecar.mp4" grade="grayscale(0.6) contrast(1.2) brightness(0.6)" /></AbsoluteFill>
      <AbsoluteFill style={{ background: blink ? "radial-gradient(ellipse at 15% 20%, rgba(255,30,30,0.45), rgba(0,0,0,0) 50%)" : "radial-gradient(ellipse at 85% 20%, rgba(40,80,255,0.45), rgba(0,0,0,0) 50%)", mixBlendMode: "screen" }} />
      <Tape t={t} a={a + 0.3} text="HOLLYWOOD · APARTMENT" x={120} y={130} size={48} bg={CREAM} fg={INK} />
      {t >= hurt && t < alive && <Say t={t} text="badly hurt." after={hurt - 0.2} style={{ position: "absolute", left: 120, top: 430, fontFamily: NARROW, fontStyle: "italic", fontSize: 150, color: CREAM }} />}
      <Slam t={t} a={alive} style={{ left: 120, top: 360 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, color: CREAM, letterSpacing: "0.02em" }}>ALIVE.</div>
      </Slam>
      <Tape t={t} a={surv} text="SHE WOULD SURVIVE" x={130} y={680} size={50} bg={GOLD} fg={INK} />
    </AbsoluteFill>
  );
};
// "And while they were helping her, Alcala slipped out the back door."
const C8: React.FC<P> = ({ t, a, b }) => {
  const door = A("back door", a), open = ramp(t, door - 0.3, door + 0.5);
  return (
    <AbsoluteFill>
      <Paper dark />
      <Cam t={t} k={[[a, 960, 540, 1.0], [b, 960, 520, 1.3]]}>
        <div style={{ position: "absolute", left: 760, top: 200, width: 400, height: 700, background: "#F4E4B8", boxShadow: "0 0 120px rgba(255,220,150,0.5)" }} />
        <div style={{ position: "absolute", left: 760, top: 200, width: 400, height: 700, background: "linear-gradient(90deg,#3A2A1E,#5A4230)", transformOrigin: "0 50%", transform: `perspective(1200px) rotateY(${-75 * open}deg)`, border: `6px solid #1A120C`, boxSizing: "border-box" }}>
          <div style={{ position: "absolute", right: 30, top: 340, width: 26, height: 26, borderRadius: "50%", background: GOLD }} />
        </div>
        <div style={{ position: "absolute", left: 740, top: 900, width: 440, height: 20, background: "#0A080A" }} />
        {Array.from({ length: 5 }).map((_, i) => { const w0 = a + 0.4 + i * 0.35; return t < w0 ? null : <div key={i} style={{ position: "absolute", left: 300 + i * 100, top: 940 - (i % 2) * 30, width: 34, height: 60, borderRadius: "50%", background: "rgba(200,190,170,0.5)", transform: "rotate(80deg)", opacity: ramp(t, w0, w0 + 0.2) }} />; })}
      </Cam>
      <Tape t={t} a={door} text="THE BACK DOOR" x={140} y={150} size={50} bg={CREAM} fg={INK} />
    </AbsoluteFill>
  );
};
// "Gone."
const C9: React.FC<P> = ({ t, a, b }) => {
  const g = ramp(t, a, a + 0.5), out = ramp(t, END + 1.4, END + 2.4);
  return (
    <AbsoluteFill style={{ background: "#0B0A0C" }}>
      <AbsoluteFill style={{ opacity: 0.18 * g, filter: "grayscale(1)" }}>
        <Img src={staticFile("photos/Alcala-FBI-Wanted1971.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.2 + 0.1 * clamp((t - a) / 3)})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: NARROW, fontStyle: "italic", fontSize: 300, color: CREAM, opacity: g, letterSpacing: `${0.02 + 0.1 * clamp((t - a) / 3)}em` }}>Gone.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: out }} />
    </AbsoluteFill>
  );
};

// "It would take three trials and more than forty years to stop him for good. And the strangest moment of all happens in a
// courtroom in 2010, when this man stands up | and starts asking himself questions."
const P10: React.FC<P> = ({ t, a, b }) => {
  const trials = A("three trials", a), forty = A("forty|40", a), court = A("courtroom", a), stands = A("stands up", a), asks = A("asking himself", a);
  const yrs = Math.round(40 * ramp(t, forty, forty + 1.2));
  const part2 = t >= court - 0.3;
  const marks: [string, number][] = [["1980", trials + 0.3], ["1986", trials + 0.6], ["2010", trials + 0.9]];
  return (
    <AbsoluteFill>
      <Paper dark={part2} />
      {!part2 ? (
        <Cam t={t} k={[[a, 960, 540, 1.0], [court, 960, 540, 1.06]]}>
          <div style={{ position: "absolute", left: 160, top: 600, width: 1600 * ramp(t, a, trials + 0.9), height: 8, background: INK }} />
          {marks.map(([y, w], i) => t < w ? null : (
            <div key={i} style={{ position: "absolute", left: 200 + i * 700, top: 520, transform: `scale(${pop(t, w, 0.3)})` }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: RED, border: `6px solid ${INK}`, marginLeft: 20 }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: INK, marginTop: 40 }}>{y}</div>
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: RED }}>TRIAL {i + 1}</div>
            </div>
          ))}
          <Say t={t} text="Three trials." after={a} style={{ position: "absolute", left: 160, top: 200, fontFamily: NARROW, fontStyle: "italic", fontSize: 140, color: INK }} />
          {t >= forty && <div style={{ position: "absolute", left: 1100, top: 170, fontFamily: SANS, fontWeight: 900, fontSize: 170, color: RED }}>{yrs}+ <span style={{ fontSize: 70, color: INK }}>YEARS</span></div>}
        </Cam>
      ) : (
        <Cam t={t} k={[[court - 0.3, 960, 540, 1.0], [stands, 960, 520, 1.12], [b, 960, 500, 1.22]]}>
          <Photo t={t} a={court - 0.3} src="photos/Rodney_Alcala_CDCR.jpg" x={690} y={170} w={540} h={620} rot={-1} seed={51} bw pos="50% 30%" />
          <Tape t={t} a={court} text="2010 · HIS THIRD TRIAL" x={200} y={140} size={44} bg={CREAM} fg={INK} />
          <Tape t={t} a={stands} text="HIS OWN LAWYER" x={1300} y={820} size={40} bg={GOLD} fg={INK} rot={2} />
          <Bubble t={t} a={asks} text="Q" x={330} y={360} w={150} dark />
          <Bubble t={t} a={asks + 0.45} text="A" x={1400} y={300} w={150} tail="r" />
          <Bubble t={t} a={asks + 0.9} text="Q" x={360} y={600} w={150} dark />
          <Bubble t={t} a={asks + 1.3} text="A" x={1440} y={560} w={150} tail="r" />
        </Cam>
      )}
    </AbsoluteFill>
  );
};
// "We'll get there. But first, we go back ten years, to a little girl, a passing car, | and a stranger who refused to look away."
const P11: React.FC<P> = ({ t, a, b }) => {
  const back = A("back ten years|back 10 years", a), girl = A("little girl", a), car = A("passing car", a), str = A("stranger", a);
  const yr = Math.round(1978 - 10 * ramp(t, back, back + 1.0));
  const items: [string, number][] = [["A LITTLE GIRL", girl], ["A PASSING CAR", car], ["A STRANGER WHO WOULDN'T LOOK AWAY", str]];
  return (
    <AbsoluteFill>
      <Paper />
      <Cam t={t} k={[[a, 960, 540, 1.08], [b, 960, 540, 1.0]]}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 260, color: t >= back + 1 ? RED : INK, transform: `translateX(${shake(t, back + 1, 10)}px)` }}>{yr}</div>
        {items.map(([s, w], i) => <Tape key={i} t={t} a={w} text={s} x={[260, 1100, 420][i]} y={[560, 600, 780][i]} size={48} rot={[-3, 2, -1][i]} bg={i === 2 ? GOLD : INK} fg={i === 2 ? INK : CREAM} />)}
      </Cam>
    </AbsoluteFill>
  );
};

// ================= CHAPTERS 2 TO 9 AND THE CLOSE =================
const SKETCH = "photos/Alcala-sketch.jpg", MUG = "photos/Rodney_Alcala_1979_mugshot.jpg", CDCR = "photos/Rodney_Alcala_CDCR.jpg", POSTER = "photos/Alcala-FBI-Wanted1971.png";
const V = {
  barcomb: "photos/victim_alcala_barcomb_jill.jpg", wixted: "photos/victim_alcala_wixted_georgia.jpg", lamb: "photos/victim_alcala_lamb_charlotte.jpg",
  parenteau: "photos/victim_alcala_paranteau_jill.jpg", samsoe: "photos/victim_alcala_samsoe_robin.jpg",
};
// a victim: real photo (or a quiet name card when there is none) with name and line underneath
const Victim: React.FC<{ t: number; a: number; name: string; sub: string; src?: string; x: number; y: number; w?: number; h?: number; rot?: number; seed?: number; light?: boolean }> = ({ t, a, name, sub, src, x, y, w = 300, h = 380, rot = 0, seed = 1, light }) => {
  if (t < a) return null;
  return (
    <>
      {src ? <Photo t={t} a={a} src={src} x={x} y={y} w={w} h={h} rot={rot} seed={seed} pos="50% 20%" /> : (
        <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: ramp(t, a, a + 0.2), transform: `rotate(${rot}deg)`, background: light ? "#D8CFBD" : "#2A2630", clipPath: torn(w, h, seed + 30), display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ fontFamily: NARROW, fontSize: w * 0.2, color: light ? INK : CREAM, lineHeight: 1.05, padding: 16 }}>{name.split(" ").map((p, j) => <div key={j}>{p}</div>)}</div>
        </div>
      )}
      <div style={{ position: "absolute", left: x - 20, top: y + h + 16, width: w + 40, textAlign: "center", opacity: ramp(t, a + 0.15, a + 0.45) }}>
        {src && <div style={{ fontFamily: NARROW, fontSize: Math.max(34, w * 0.14), color: light ? INK : CREAM, lineHeight: 1 }}>{name}</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 19, letterSpacing: "0.2em", color: light ? "#5A4E40" : "#B9B0A2", marginTop: 6 }}>{sub.toUpperCase()}</div>
      </div>
    </>
  );
};
// a typed official paper
const Doc: React.FC<{ t: number; a: number; x: number; y: number; w: number; h: number; rot?: number; title: string; lines: [string, number, ("hi" | "strike" | "")?][] }> = ({ t, a, x, y, w, h, rot = 1, title, lines }) =>
  t < a ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#FBF8F0", transform: `rotate(${rot}deg) translateY(${(1 - ramp(t, a, a + 0.35)) * 40}px)`, opacity: ramp(t, a, a + 0.15), boxShadow: "8px 14px 30px rgba(0,0,0,0.35)", padding: "44px 56px", boxSizing: "border-box",
      backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.035) 0 1px, rgba(0,0,0,0) 1px 52px)" }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 40, color: INK, borderBottom: `4px double ${INK}`, paddingBottom: 12, marginBottom: 30, letterSpacing: "0.08em" }}>{title}</div>
      {lines.map(([s, w0, k], i) => t < w0 ? null : (
        <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 36, color: INK, marginBottom: 22, whiteSpace: "nowrap", position: "relative", display: "table" }}>
          {k === "hi" ? <Hi t={t} a={w0}>{s}</Hi> : <span>{s.slice(0, Math.max(0, Math.floor((t - w0) * 34)))}</span>}
          {k === "strike" && <div style={{ position: "absolute", left: -6, top: "52%", height: 6, width: `${104 * ramp(t, w0 + 0.5, w0 + 0.9)}%`, background: RED }} />}
        </div>
      ))}
    </div>
  );
// a marker circle drawn around something
const Circle: React.FC<{ t: number; a: number; x: number; y: number; w: number; h: number; c?: string }> = ({ t, a, x, y, w, h, c = RED }) =>
  t < a ? null : (
    <svg style={{ position: "absolute", left: x - 20, top: y - 20, overflow: "visible" }} width={w + 40} height={h + 40}>
      <ellipse cx={(w + 40) / 2} cy={(h + 40) / 2} rx={w / 2 + 10} ry={h / 2 + 10} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - 100 * ramp(t, a, a + 0.45)} transform={`rotate(-4 ${(w + 40) / 2} ${(h + 40) / 2})`} />
    </svg>
  );
// a simple map of the United States places in the story (no borders, just the shape of the trip)
const US: Record<string, [number, number]> = { "LOS ANGELES": [330, 640], "NEW YORK": [1560, 400], "NEW HAMPSHIRE": [1630, 300], MEXICO: [520, 880], SEATTLE: [330, 230], WYOMING: [760, 420], "SANTA ANA": [360, 690] };
const Trip: React.FC<{ t: number; legs: [string, string, number][]; dots: [string, number][]; dark?: boolean }> = ({ t, legs, dots, dark }) => (
  <>
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d="M250 170 L700 150 L1250 190 L1700 230 L1750 330 L1600 520 L1560 700 L1380 860 L1100 820 L820 900 L560 820 L300 720 L240 520 Z" fill={dark ? "#24212A" : "#E2D6BA"} stroke={dark ? "#4A4552" : "#B9A47E"} strokeWidth={4} strokeDasharray="10 8" />
      {legs.map(([f, to, w0], i) => {
        if (t < w0) return null;
        const [x1, y1] = US[f], [x2, y2] = US[to], mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 160;
        return <path key={i} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * ramp(t, w0, w0 + 0.9)} />;
      })}
    </svg>
    {dots.map(([n, w0], i) => {
      if (t < w0) return null;
      const [x, y] = US[n];
      return (
        <div key={i} style={{ position: "absolute", left: x - 16, top: y - 16, transform: `scale(${pop(t, w0, 0.3)})` }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: RED, border: `5px solid ${dark ? CREAM : INK}` }} />
          <div style={{ position: "absolute", left: 40, top: -6, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: dark ? CREAM : INK, whiteSpace: "nowrap" }}>{n}</div>
        </div>
      );
    })}
  </>
);
const Dark: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill><Paper dark />{children}</AbsoluteFill>;
const Light: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill><Paper />{children}</AbsoluteFill>;
const Shade: React.FC<{ o?: number; side?: boolean }> = ({ o = 0.5, side }) => <AbsoluteFill style={{ background: side ? `linear-gradient(90deg, rgba(10,8,6,${o + 0.2}) 0%, rgba(0,0,0,0) 60%)` : `rgba(10,8,8,${o})` }} />;
const BigWord: React.FC<{ t: number; a: number; text: string; color?: string; size?: number; top?: number; serif?: boolean }> = ({ t, a, text, color = CREAM, size = 240, top = 400, serif }) => (
  <Slam t={t} a={a} style={{ left: 0, right: 0, top, textAlign: "center" }}>
    <div style={{ fontFamily: serif ? NARROW : SANS, fontStyle: serif ? "italic" : "normal", fontWeight: serif ? 400 : 900, fontSize: size, color, lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>{text}</div>
  </Slam>
);
const Kin: React.FC<{ t: number; text: string; after: number; x?: number; y?: number; size?: number; color?: string; w?: number; center?: boolean }> = ({ t, text, after, x = 140, y = 380, size = 110, color = CREAM, w = 1640, center }) => (
  <Say t={t} text={text} after={after} style={{ position: "absolute", left: center ? 0 : x, right: center ? 0 : undefined, top: y, width: center ? undefined : w, textAlign: center ? "center" : "left", fontFamily: NARROW, fontStyle: "italic", fontSize: size, color, lineHeight: 1.05 }} />
);

// ---------- chapter 2: the man with two names ----------
// "He ran to New York and enrolled at New York University's film school, as John Berger."
const D1: React.FC<P> = ({ t, a, b }) => {
  const nyu = A("enrolled", a), jb = A("John Berger", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t < nyu ? (
        <Light><Trip t={t} legs={[["LOS ANGELES", "NEW YORK", a + 0.1]]} dots={[["LOS ANGELES", a], ["NEW YORK", a + 0.9]]} /></Light>
      ) : (
        <>
          <AbsoluteFill style={{ transform: `scale(${1.04 + 0.05 * clamp((t - nyu) / (b - nyu))})` }}><Footage src="stock/1044_new_york_street.mp4" grade="grayscale(0.4) sepia(0.3) contrast(1.1) brightness(0.8)" /></AbsoluteFill>
          <Shade o={0.35} />
          <div style={{ position: "absolute", left: 220, top: 230, width: 820, height: 520, background: "#F3EEDF", borderRadius: 20, transform: `rotate(-3deg) scale(${pop(t, nyu, 0.35)})`, boxShadow: "12px 20px 40px rgba(0,0,0,0.5)", padding: 40, boxSizing: "border-box" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: RED }}>NEW YORK UNIVERSITY</div>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: "#5A4E40", marginTop: 6 }}>FILM SCHOOL · STUDENT CARD</div>
            <div style={{ position: "absolute", left: 40, top: 150, width: 230, height: 300, overflow: "hidden", border: `4px solid ${INK}` }}><Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1) contrast(1.2)" }} /></div>
            <div style={{ position: "absolute", left: 310, top: 190, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: "#5A4E40" }}>NAME</div>
            {t >= jb && <div style={{ position: "absolute", left: 310, top: 230, fontFamily: TYPE, fontWeight: 700, fontSize: 62, color: INK }}><Hi t={t} a={jb}>JOHN BERGER</Hi></div>}
          </div>
          <Stamp t={t} a={jb + 0.5} text="FAKE NAME" x={1120} y={600} size={90} rot={-8} />
        </>
      )}
    </AbsoluteFill>
  );
};
// "In the summer of 1971, he was working as a counselor at an arts camp for children in New Hampshire. Now he called himself
// John Burger. One letter different. A man wanted for nearly killing a child, hiding at a camp full of children."
const D2: React.FC<P> = ({ t, a, b }) => {
  const camp = A("counselor", a), burger = A("John Burger", a), one = A("One letter", a), wanted = A("A man wanted", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.08 * clamp((t - a) / (b - a))})` }}><Footage src="stock/132863_summer_camp_lake.mp4" grade={t >= wanted ? "grayscale(0.7) contrast(1.2) brightness(0.5)" : "sepia(0.4) saturate(0.85) contrast(1.1)"} /></AbsoluteFill>
      <Shade side o={0.3} />
      {t < burger && <>
        <Tape t={t} a={a + 0.2} text="SUMMER 1971" x={140} y={180} size={52} bg={GOLD} fg={INK} />
        <Tape t={t} a={A("New Hampshire", a)} text="ARTS CAMP · NEW HAMPSHIRE" x={140} y={280} size={46} bg={CREAM} fg={INK} />
        <Tape t={t} a={camp} text="JOB: CAMP COUNSELOR" x={140} y={380} size={46} bg={INK} fg={CREAM} />
      </>}
      {t >= burger && t < wanted && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: CREAM, padding: "26px 60px", transform: "rotate(-1deg)", boxShadow: "8px 14px 30px rgba(0,0,0,0.4)" }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 96, color: "#8A8070" }}>JOHN B<span style={{ color: INK, outline: t >= one ? `6px solid ${RED}` : "none", outlineOffset: 4 }}>E</span>RGER</div>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 96, color: INK }}>JOHN B<span style={{ color: RED, outline: t >= one ? `6px solid ${RED}` : "none", outlineOffset: 4 }}>U</span>RGER</div>
          </div>
          <Tape t={t} a={one + 0.2} text="ONE LETTER DIFFERENT" x={720} y={330} size={44} bg={RED} fg={CREAM} />
        </div>
      )}
      {t >= wanted && <>
        <Photo t={t} a={wanted} src={POSTER} x={1100} y={160} w={660} h={511} rot={3} seed={61} />
        <Kin t={t} text="A man wanted for nearly killing a child, hiding at a camp full of children." after={wanted - 0.3} x={120} y={300} size={92} w={950} />
      </>}
    </AbsoluteFill>
  );
};
// "But the people who caught him weren't detectives. They were kids. Two girls from the camp walked into the post office in
// town, and there on the wall was an FBI wanted poster. It was their counselor."
const D3: React.FC<P> = ({ t, a, b }) => {
  const kids = A("They were kids", a), girls = A("Two girls", a), wall = A("on the wall", a), coun = A("their counselor", a);
  if (t < girls) return (
    <Light>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 170, color: INK }}>
        <span style={{ position: "relative" }}>DETECTIVES<div style={{ position: "absolute", left: -20, top: "50%", height: 18, width: `${110 * ramp(t, a + 0.8, a + 1.2)}%`, background: RED }} /></span>
      </div>
      <BigWord t={t} a={kids} text="Kids." color={RED} size={260} top={560} serif />
    </Light>
  );
  return (
    <AbsoluteFill>
      <Paper />
      <Cam t={t} k={[[girls, 960, 560, 1.0], [wall, 960, 520, 1.05], [coun, 1200, 460, 1.5], [b, 1200, 460, 1.56]]}>
        {/* the post office wall */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#CFC3A6,#B8A986)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 260, background: "#7A5C3C" }} />
        <div style={{ position: "absolute", left: 140, top: 300, fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: "0.3em", color: "#5A4A33" }}>U.S. POST OFFICE</div>
        <Photo t={t} a={girls - 0.2} src={POSTER} x={860} y={190} w={680} h={527} rot={0.5} seed={62} />
        {/* two girls, seen from behind */}
        {[0, 1].map((i) => t < girls + i * 0.25 ? null : (
          <div key={i} style={{ position: "absolute", left: 420 + i * 200, top: 560, width: 150, height: 420, transform: `translateY(${(1 - pop(t, girls + i * 0.25, 0.35)) * 80}px)` }}>
            <div style={{ position: "absolute", left: 35, top: 0, width: 80, height: 92, borderRadius: "50%", background: i ? "#6B3A1E" : "#C9A24A" }} />
            <div style={{ position: "absolute", left: 15, top: 84, width: 120, height: 200, borderRadius: "40px 40px 10px 10px", background: i ? "#2D5BD8" : RED }} />
            <div style={{ position: "absolute", left: 30, top: 280, width: 30, height: 140, background: INK }} /><div style={{ position: "absolute", left: 90, top: 280, width: 30, height: 140, background: INK }} />
          </div>
        ))}
        <Circle t={t} a={coun - 0.1} x={900} y={590} w={600} h={120} />
      </Cam>
      <Tape t={t} a={girls + 0.3} text="TWO GIRLS FROM THE CAMP" x={110} y={950} size={42} bg={INK} fg={CREAM} />
      <Stamp t={t} a={coun + 0.4} text="THEIR COUNSELOR" x={150} y={90} size={86} rot={-6} />
    </AbsoluteFill>
  );
};
// "In August 1971, he was arrested. So that's it, right?"
const D4: React.FC<P> = ({ t, a, b }) => {
  const right = A("So that's it|But that's it|that's it", a);
  return (
    <Light>
      <Cam t={t} k={[[a, 960, 540, 1.0], [b, 960, 540, 1.06]]}>
        <Photo t={t} a={a} src={POSTER} x={260} y={180} w={900} h={697} rot={-2} seed={63} />
        <Stamp t={t} a={A("arrested", a)} text="ARRESTED · AUG 1971" x={300} y={640} size={70} rot={-9} />
        {t >= right && <Kin t={t} text="So that's it, right?" after={right - 0.3} x={1240} y={400} size={110} color={INK} w={640} />}
      </Cam>
    </Light>
  );
};
// "He was out in about three years."
const D5: React.FC<P> = ({ t, a, b }) => {
  const yr = 1971 + Math.round(3 * ramp(t, a + 0.3, A("three years", a) + 0.4)), open = ramp(t, A("three years", a) + 0.3, A("three years", a) + 1.0);
  return (
    <Dark>
      <div style={{ position: "absolute", left: 610, top: 160 - 760 * open, width: 700, height: 760, display: "flex", justifyContent: "space-between" }}>
        {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ width: 26, height: "100%", background: "linear-gradient(90deg,#3A3A40,#9A9AA6 45%,#2A2A30)" }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 260, color: yr === 1974 ? RED : CREAM }}>{yr}</div>
      <Tape t={t} a={A("out", a)} text="OUT ON PAROLE" x={780} y={720} size={52} bg={GOLD} fg={INK} />
    </Dark>
  );
};
// ---------- chapter 3: the deal ----------
// "Tali's family had moved to Mexico, and they would not let her testify. Without her, there was no attempted murder case.
// So prosecutors made a deal: he pleaded guilty to a lesser charge, and in 1974 the parole board let him go."
const E1: React.FC<P> = ({ t, a, b }) => {
  const testify = A("testify", a), without = A("Without her", a), deal = A("made a deal", a), lesser = A("lesser charge", a), go = A("let him go", a);
  return (
    <Light>
      {t < without ? (
        <>
          <Trip t={t} legs={[["LOS ANGELES", "MEXICO", a + 0.4]]} dots={[["LOS ANGELES", a], ["MEXICO", a + 1.1]]} />
          <Tape t={t} a={a + 0.2} text="TALI'S FAMILY MOVES" x={900} y={260} size={46} bg={INK} fg={CREAM} />
          <Stamp t={t} a={testify} text="NO TESTIMONY" x={950} y={560} size={84} rot={-8} />
        </>
      ) : (
        <Cam t={t} k={[[without, 960, 540, 1.0], [lesser, 960, 600, 1.12], [b, 960, 620, 1.15]]}>
          <Doc t={t} a={without - 0.2} x={420} y={140} w={1080} h={800} rot={1} title="PEOPLE v. ALCALA · 1972" lines={[
            ["CHARGE: ATTEMPTED MURDER", without + 0.2, "strike"],
            ["WITNESS: NONE", without + 1.0],
            ["DEAL: GUILTY PLEA", deal],
            ["TO A LESSER CHARGE", lesser, "hi"],
            ["PAROLE BOARD: RELEASED 1974", go - 0.8],
          ]} />
          <Stamp t={t} a={go} text="RELEASED" x={1080} y={720} size={100} rot={-10} />
        </Cam>
      )}
    </Light>
  );
};
// "Within weeks he was caught with a thirteen-year-old girl and sent back. Then, in June 1977, he was released again, with
// permission to travel to New York."
const E2: React.FC<P> = ({ t, a, b }) => {
  const back = A("sent back", a), june = A("June", a), perm = A("permission", a);
  return (
    <AbsoluteFill>
      <Paper dark />
      {t < june ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: CREAM }}>1974</div>
          <Tape t={t} a={a + 0.3} text="WITHIN WEEKS" x={760} y={520} size={52} bg={GOLD} fg={INK} />
          <Stamp t={t} a={back} text="BACK IN PRISON" x={560} y={650} size={100} rot={-6} />
        </>
      ) : (
        <Cam t={t} k={[[june, 960, 540, 1.0], [perm, 960, 560, 1.08], [b, 1000, 600, 1.2]]}>
          <Doc t={t} a={june - 0.1} x={460} y={150} w={1000} h={760} rot={-1.5} title="PAROLE RELEASE · JUNE 1977" lines={[
            ["NAME: RODNEY ALCALA", june + 0.2],
            ["STATUS: RELEASED", june + 0.7],
            ["PERMISSION TO TRAVEL:", perm],
            ["NEW YORK", perm + 0.8, "hi"],
          ]} />
          <Stamp t={t} a={perm + 1.3} text="APPROVED" x={1000} y={700} size={96} rot={-9} color="#1F6B3A" />
        </Cam>
      )}
    </AbsoluteFill>
  );
};
// "That July, in New York, a young woman named Ellen Hover disappeared. And back in 1971, a young flight attendant named
// Cornelia Crilley had been killed in her Manhattan apartment. Decades later, he would plead guilty to both murders."
const E3: React.FC<P> = ({ t, a, b }) => {
  const hover = A("Ellen Hover", a), crilley = A("Cornelia Crilley", a), guilty = A("plead guilty", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.06 * clamp((t - a) / (b - a))})` }}><Footage src="stock/1044_new_york_street.mp4" from={6} grade="grayscale(1) contrast(1.2) brightness(0.45)" /></AbsoluteFill>
      <Tape t={t} a={a + 0.2} text="NEW YORK" x={140} y={120} size={48} bg={CREAM} fg={INK} />
      <Victim t={t} a={hover} name="Ellen Hover" sub="disappeared · July 1977" x={430} y={240} w={420} h={480} rot={-2} seed={71} />
      <Victim t={t} a={crilley} name="Cornelia Crilley" sub="flight attendant · 1971" x={1070} y={240} w={420} h={480} rot={2} seed={72} />
      <Stamp t={t} a={guilty + 0.3} text="GUILTY PLEA · 2012" x={600} y={860} size={80} rot={-4} />
    </AbsoluteFill>
  );
};
// ---------- chapter 4: the photographer ----------
// "Back in Los Angeles, a registered sex offender got a job as a typesetter at the Los Angeles Times. Nobody checked."
const F1: React.FC<P> = ({ t, a, b }) => {
  const job = A("typesetter", a), nob = A("Nobody checked", a);
  return (
    <Light>
      <Cam t={t} k={[[a, 960, 540, 1.0], [nob, 960, 600, 1.1], [b, 960, 620, 1.14]]}>
        {/* a newspaper page */}
        <div style={{ position: "absolute", left: 160, top: 90, width: 760, height: 920, background: "#F2EDE0", boxShadow: "8px 14px 30px rgba(0,0,0,0.3)", transform: "rotate(-3deg)", padding: 34, boxSizing: "border-box" }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 62, textAlign: "center", color: INK, borderBottom: `3px solid ${INK}`, paddingBottom: 8 }}>The Daily Paper</div>
          {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ height: 12, background: "#B8B0A0", margin: "16px 0", width: `${70 + ((i * 37) % 30)}%` }} />)}
        </div>
        <Tape t={t} a={a + 0.2} text="LOS ANGELES · 1977" x={140} y={60} size={42} bg={GOLD} fg={INK} />
        <Doc t={t} a={job - 0.4} x={860} y={190} w={900} h={640} rot={2} title="NEW EMPLOYEE" lines={[
          ["NAME: R. ALCALA", job - 0.2],
          ["JOB: TYPESETTER", job + 0.2, "hi"],
          ["RECORD: SEX OFFENDER", job + 0.8],
          ["BACKGROUND CHECK: ___", nob - 0.6],
        ]} />
        <Stamp t={t} a={nob} text="NOBODY CHECKED" x={950} y={760} size={84} rot={-7} />
      </Cam>
    </Light>
  );
};
// "In his spare time, he walked up to young women with his camera and told them he was a fashion photographer."
const F2: React.FC<P> = ({ t, a, b }) => {
  const cam = A("his camera", a), fash = A("fashion photographer", a);
  const flash = (x: number) => on(t, x, x + 0.25) ? <AbsoluteFill style={{ background: "#fff", opacity: 0.7 * (1 - (t - x) / 0.25) }} /> : null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 + 0.06 * clamp((t - a) / (b - a))})` }}><Footage src="stock/5598_vintage_camera.mp4" grade="sepia(0.35) contrast(1.15) brightness(0.85)" /></AbsoluteFill>
      <Shade side o={0.4} />
      {/* a strip of film negatives */}
      {t >= cam && (
        <div style={{ position: "absolute", left: -40 + 200 * clamp((t - cam) / 4), top: 760, display: "flex", gap: 0, transform: "rotate(-3deg)", background: "#141210", padding: "18px 0", boxShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
          {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ width: 230, height: 150, margin: "0 14px", background: "linear-gradient(160deg,#3B3530,#1E1A17)", border: "2px solid #3A332C" }} />)}
        </div>
      )}
      <Tape t={t} a={a + 0.3} text="IN HIS SPARE TIME" x={130} y={150} size={44} bg={CREAM} fg={INK} />
      {t >= fash && <Kin t={t} text="“fashion photographer”" after={fash - 0.6} x={130} y={330} size={130} w={1500} />}
      {flash(cam + 0.1)}{flash(fash + 0.6)}
    </AbsoluteFill>
  );
};
// "Between November 1977 and June 1978, three women were killed around Los Angeles: Jill Barcomb, Georgia Wixted, and Charlotte Lamb."
const LA_PINS: [string, number, number][] = [["LOS ANGELES", 980, 430], ["MALIBU", 470, 470], ["EL SEGUNDO", 820, 720]];
const F3: React.FC<P> = ({ t, a, b }) => {
  const ws = [A("Jill Barcomb|Jill Barkham|Barcomb|Barkham|Jill", a), A("Georgia Wixted", a), A("Charlotte Lamb", a)];
  const srcs = [V.barcomb, V.wixted, V.lamb], dates = ["Nov 1977", "Dec 1977", "June 1978"], names = ["Jill Barcomb", "Georgia Wixted", "Charlotte Lamb"];
  return (
    <AbsoluteFill style={{ background: "#E9DFC6" }}>
      <Cam t={t} k={[[a, 960, 540, 1.0], [ws[0] - 0.2, 960, 540, 1.0], [b, 960, 560, 1.03]]}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M0 520 C 300 500, 520 470, 700 560 S 900 800, 1000 1080 L 0 1080 Z" fill="#9FC0D0" />
          <text x={120} y={760} fontFamily="'Courier Prime', monospace" fontSize={40} fill="#4E7487" letterSpacing={8}>PACIFIC OCEAN</text>
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={700 + i * 100} y1={0} x2={760 + i * 100} y2={1080} stroke="#CDBF9E" strokeWidth={8} />)}
          {Array.from({ length: 8 }).map((_, i) => <line key={"h" + i} x1={600} y1={80 + i * 130} x2={1920} y2={60 + i * 130} stroke="#CDBF9E" strokeWidth={8} />)}
        </svg>
        <Tape t={t} a={a + 0.2} text="NOV 1977 – JUNE 1978" x={1200} y={90} size={44} bg={INK} fg={CREAM} />
        {LA_PINS.map(([n, x, y], i) => t < ws[i] - 0.3 ? null : (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 18, top: y - 18, width: 36, height: 36, borderRadius: "50%", background: RED, border: `5px solid ${INK}`, transform: `scale(${pop(t, ws[i] - 0.3, 0.3)})` }} />
            <div style={{ position: "absolute", left: x + 30, top: y - 20, fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: INK }}>{n}</div>
            <Victim t={t} a={ws[i]} name={names[i]} sub={dates[i]} src={srcs[i]} x={[1180, 140, 1500][i]} y={[260, 120, 560][i]} w={260} h={330} rot={[2, -3, 3][i]} seed={80 + i} light />
          </React.Fragment>
        ))}
      </Cam>
    </AbsoluteFill>
  );
};
// "That's five."
const F4: React.FC<P> = ({ t, a, b }) => (
  <Dark>
    {VICTIMS.map(([name, sub, src], i) => <Victim key={i} t={t} a={a - 0.1 + i * 0.08} name={name} sub={sub} src={src || undefined} x={110 + i * 350} y={300} w={310} h={400} rot={i % 2 ? 2 : -2} seed={20 + i} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 170, color: RED, transform: `scale(${pop(t, A("five", a), 0.35)})` }}>5</div>
  </Dark>
);
// "Three months later, he walked into a television studio."
const F5: React.FC<P> = ({ t, a, b }) => {
  const st = A("television studio", a), lights = ramp(t, st, st + 0.6);
  return (
    <AbsoluteFill style={{ background: "#07060A" }}>
      {[300, 960, 1620].map((x, i) => <AbsoluteFill key={i} style={{ background: `radial-gradient(ellipse 260px 700px at ${x}px 0px, rgba(255,230,170,${0.5 * lights}), rgba(0,0,0,0) 70%)` }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 60, color: GOLD, opacity: ramp(t, a, a + 0.4) }}>+ 3 MONTHS</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: lights }}>
        <div style={{ display: "inline-block", border: `8px solid ${RED}`, padding: "10px 50px", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: RED, letterSpacing: "0.1em", boxShadow: `0 0 ${60 * lights}px rgba(198,43,30,0.8)`, background: Math.floor(t * 2) % 2 ? "rgba(198,43,30,0.15)" : "transparent" }}>ON AIR</div>
      </div>
      <Tape t={t} a={st + 0.4} text="SEPTEMBER 1978" x={790} y={680} size={46} bg={CREAM} fg={INK} />
    </AbsoluteFill>
  );
};
// ---------- chapter 5: Bachelor Number One ----------
// "On The Dating Game, the bachelorette was Cheryl Bradshaw. She picked Bachelor Number One."
const G1: React.FC<P> = ({ t, a, b }) => {
  const ch = A("Cheryl Bradshaw", a), one = A("Number One", a);
  return (
    <AbsoluteFill>
      <Cam t={t} k={[[a, 960, 540, 1.0], [one, 1100, 600, 1.12], [b, 1150, 600, 1.25]]}>
        <Stage t={t} her={a} men={a + 0.2} blind={1e9} qs={1e9} laugh={1e9} spot={t >= one ? 1235 : -1} pick={one} />
      </Cam>
      {t >= ch && (
        <div style={{ position: "absolute", left: 120, top: 120, opacity: ramp(t, ch, ch + 0.3), background: INK, padding: "22px 40px", transform: "rotate(-1.5deg)", boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: NARROW, fontSize: 90, color: CREAM, lineHeight: 1 }}>Cheryl Bradshaw</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.25em", color: GOLD, marginTop: 10 }}>THE BACHELORETTE</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
// "And then the cameras stopped. And off camera, Cheryl did something that may have saved her life."
const G2: React.FC<P> = ({ t, a, b }) => {
  const stop = A("cameras stopped", a) + 0.3, off = clamp((t - stop) / 0.35);
  return (
    <AbsoluteFill style={{ background: "#07060A" }}>
      <div style={{ position: "absolute", left: 560, top: 240 }}>
        <TV w={800}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #F3B44A, #B4421E 60%, #3A0E10)", transform: `scaleY(${1 - off * 0.995}) scaleX(${off > 0.8 ? 1 - (off - 0.8) * 4.5 : 1})` }} />
        </TV>
      </div>
      <Tape t={t} a={A("off camera", a)} text="OFF CAMERA" x={240} y={180} size={56} bg={CREAM} fg={INK} />
      {t >= A("saved", a) && <Kin t={t} text="may have saved her life." after={A("saved", a) - 0.6} y={880} size={90} center />}
    </AbsoluteFill>
  );
};
// "She said no."
const G3: React.FC<P> = ({ t, a, b }) => (
  <Light>
    <Kin t={t} text="She said" after={a - 0.2} y={250} size={120} color={INK} center />
    <BigWord t={t} a={A("no", a)} text="NO." color={RED} size={420} top={380} />
  </Light>
);
// "Something about him felt off. Reports say she found him creepy. No evidence. Just a feeling, and she listened to it.
// In 2024, that one decision became the Netflix film Woman of the Hour."
const G4: React.FC<P> = ({ t, a, b }) => {
  const creepy = A("creepy", a), noev = A("No evidence", a), feel = A("Just a feeling", a), y24 = A("In 2024", a), film = A("Woman of the Hour", a);
  const beat = 1 + 0.03 * Math.max(0, Math.sin(t * Math.PI * 2.4));
  if (t >= y24 - 0.2) return (
    <AbsoluteFill style={{ background: "#0B0A0C" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", gap: 10, opacity: ramp(t, y24, y24 + 0.4) }}>
        {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ width: 200, height: 130, background: "#1E1B22", border: "10px solid #111", boxShadow: "inset 0 0 30px rgba(255,190,120,0.25)" }} />)}
      </div>
      <Tape t={t} a={y24} text="2024 · A FEATURE FILM" x={140} y={120} size={42} bg={GOLD} fg={INK} />
      {t >= film && <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 180, color: CREAM, opacity: ramp(t, film, film + 0.5), letterSpacing: `${0.02 * ramp(t, film, film + 2)}em` }}>Woman of the Hour</div>}
      {t >= film && <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.3em", color: "#B9B0A2", opacity: ramp(t, film + 0.5, film + 1) }}>BASED ON THIS STORY</div>}
    </AbsoluteFill>
  );
  return (
    <Light>
      <AbsoluteFill style={{ transform: `scale(${beat})` }}>
        <Kin t={t} text="Something about him felt off." after={a - 0.2} y={150} size={110} color={INK} center />
        {t >= creepy && <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
          <span style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: "#6A5E4E" }}>reports say: </span>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: RED, display: "inline-block", transform: `scale(${pop(t, creepy, 0.3)})` }}>“CREEPY”</span>
        </div>}
        {t >= noev && <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 90, color: "#8A8070" }}>
          <span style={{ position: "relative" }}>NO EVIDENCE<div style={{ position: "absolute", left: -10, top: "50%", height: 10, width: `${105 * ramp(t, noev + 0.4, noev + 0.8)}%`, background: INK }} /></span>
        </div>}
        {t >= feel && <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 130, color: INK }}><Hi t={t} a={feel + 0.3}>just a feeling</Hi></div>}
      </AbsoluteFill>
    </Light>
  );
};
// "Think about it. A wanted poster. Prison, twice. Five women dead. And his face was beamed into homes all over America,
// and nothing happened. Because nobody was looking."
const G5: React.FC<P> = ({ t, a, b }) => {
  const ws = [A("A wanted poster", a), A("Prison twice", a), A("Five women dead", a)], beam = A("beamed", a), noth = A("nothing happened", a), look = A("nobody was looking", a);
  if (t < beam - 0.1) return (
    <Light>
      <Kin t={t} text="Think about it." after={a - 0.2} y={90} size={100} color={INK} center />
      {[0, 1, 2].map((i) => t < ws[i] ? null : (
        <div key={i} style={{ position: "absolute", left: 160 + i * 560, top: 300, width: 480, height: 560, transform: `scale(${pop(t, ws[i], 0.3)}) rotate(${(i - 1) * 2}deg)` }}>
          {i === 0 && <Photo t={t} a={ws[0]} src={POSTER} x={0} y={60} w={480} h={372} seed={91} />}
          {i === 1 && <div style={{ position: "absolute", left: 40, top: 20, width: 400, height: 460, background: "#26232B", display: "flex", justifyContent: "space-around", alignItems: "stretch", padding: "0 20px", boxSizing: "border-box" }}>{Array.from({ length: 6 }).map((_, j) => <div key={j} style={{ width: 22, background: "linear-gradient(90deg,#3A3A40,#9A9AA6 45%,#2A2A30)" }} />)}<div style={{ position: "absolute", fontFamily: SANS, fontWeight: 900, fontSize: 160, color: RED, top: 120 }}>×2</div></div>}
          {i === 2 && <div style={{ position: "absolute", left: 20, top: 40, display: "grid", gridTemplateColumns: "repeat(3, 140px)", gap: 14 }}>{[V.barcomb, V.wixted, V.lamb, null, null].map((s, j) => <div key={j} style={{ width: 140, height: 180, background: "#2A2630", overflow: "hidden" }}>{s && <Img src={staticFile(s)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} />}</div>)}</div>}
          <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: INK }}>{["A WANTED POSTER", "PRISON, TWICE", "FIVE WOMEN DEAD"][i]}</div>
        </div>
      ))}
    </Light>
  );
  return (
    <AbsoluteFill style={{ background: "#07060A" }}>
      <Cam t={t} k={[[beam, 960, 540, 2.4], [beam + 1.2, 960, 540, 1.0], [b, 960, 540, 0.95]]}>
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 40 + (i % 6) * 310, y = 40 + Math.floor(i / 6) * 260;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: 290, height: 230, background: "#2B2018", borderRadius: 18, padding: 14, boxSizing: "border-box", opacity: ramp(t, beam + Math.abs(i - 14) * 0.03, beam + 0.2 + Math.abs(i - 14) * 0.03) }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 14, overflow: "hidden", background: "#3A0E10" }}>
                <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1) contrast(1.2) sepia(0.4)" }} />
              </div>
            </div>
          );
        })}
      </Cam>
      <Shade o={0.35 * ramp(t, noth, noth + 0.4)} />
      {t >= noth && t < look && <BigWord t={t} a={noth} text="Nothing happened." size={150} top={430} serif />}
      {t >= look && <BigWord t={t} a={look} text="NOBODY WAS LOOKING" color={RED} size={130} top={450} />}
    </AbsoluteFill>
  );
};
// "And he wasn't finished."
const G6: React.FC<P> = ({ t, a, b }) => (
  <AbsoluteFill style={{ background: "#050406" }}>
    <AbsoluteFill style={{ opacity: 0.25 * ramp(t, a, a + 1.5) }}><Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1) contrast(1.3) blur(2px)", transform: `scale(${1.1 + 0.05 * clamp((t - a) / 3)})` }} /></AbsoluteFill>
    <Kin t={t} text="And he wasn't finished." after={a - 0.2} y={460} size={130} center />
  </AbsoluteFill>
);
// ---------- chapter 6: the girl with the borrowed bike ----------
// "June 1979. In Burbank, twenty-one-year-old Jill Parenteau was killed in her apartment. Her killer climbed in through a
// window, cut himself, and left his blood behind."
const H1: React.FC<P> = ({ t, a, b }) => {
  const jill = A("Jill Parenteau", a), win = A("window", a), blood = A("his blood", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.06 * clamp((t - a) / (b - a))})` }}><Footage src="stock/11722_window_night.mp4" grade="contrast(1.15) brightness(0.75) saturate(0.8)" /></AbsoluteFill>
      <Shade side o={0.35} />
      <Tape t={t} a={a} text="JUNE 1979 · BURBANK" x={130} y={130} size={50} bg={GOLD} fg={INK} />
      <Victim t={t} a={jill} name="Jill Parenteau" sub="21 · Burbank" src={V.parenteau} x={180} y={260} w={420} h={560} rot={-2} seed={101} />
      {t >= win && <Tape t={t} a={win} text="IN THROUGH A WINDOW" x={1060} y={380} size={46} bg={CREAM} fg={INK} rot={2} />}
      {t >= blood && <>
        <div style={{ position: "absolute", left: 1240, top: 520, width: 120, height: 160, background: RED, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", transform: `scale(${pop(t, blood, 0.35)}) rotate(180deg)` }} />
        <Tape t={t} a={blood + 0.3} text="HIS BLOOD WAS LEFT BEHIND" x={980} y={740} size={44} bg={RED} fg={CREAM} rot={-2} />
      </>}
    </AbsoluteFill>
  );
};
// "Six days later, in Huntington Beach, a man with a camera asked twelve-year-old Robin Samsoe and her friend if he could take
// their pictures. That afternoon, Robin borrowed a friend's bike to get to her ballet class."
const BikeIcon: React.FC<{ c?: string }> = ({ c = INK }) => (
  <svg width={150} height={100} viewBox="0 0 150 100"><g fill="none" stroke={c} strokeWidth={8} strokeLinecap="round"><circle cx={32} cy={68} r={26} /><circle cx={118} cy={68} r={26} /><path d="M32 68 L62 28 L100 28 L118 68 M62 28 L78 68 L32 68 M100 28 L94 14 M56 18 L72 18" /></g></svg>
);
const H2: React.FC<P> = ({ t, a, b }) => {
  const cam = A("a man with a camera", a), robin = A("Robin Samsoe", a), after = A("That afternoon", a), bike = A("bike", a), ballet = A("ballet class", a);
  if (t < after - 0.15) return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + 0.06 * clamp((t - a) / (after - a))})` }}><Footage src="stock/19609_beach_pier.mp4" grade="sepia(0.3) saturate(0.9) contrast(1.1) brightness(0.9)" /></AbsoluteFill>
      <Shade side o={0.3} />
      <Tape t={t} a={a} text="6 DAYS LATER · HUNTINGTON BEACH" x={130} y={110} size={44} bg={GOLD} fg={INK} />
      <Photo t={t} a={a + 0.4} src="photos/place_huntington_pier.jpg" x={1260} y={170} w={520} h={390} rot={3} seed={111} />
      {t >= cam && <Tape t={t} a={cam} text="A MAN WITH A CAMERA" x={1240} y={640} size={42} bg={INK} fg={CREAM} rot={-2} />}
      <Victim t={t} a={robin} name="Robin Samsoe" sub="age 12" src={V.samsoe} x={240} y={250} w={520} h={420} rot={-2} seed={112} />
      {on(t, cam + 0.5, cam + 0.75) && <AbsoluteFill style={{ background: "#fff", opacity: 0.6 * (1 - (t - cam - 0.5) / 0.25) }} />}
    </AbsoluteFill>
  );
  const u = ramp(t, bike, ballet + 1.2) * 0.62;
  return (
    <Light>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M200 760 C 600 760, 800 520, 1200 540 S 1650 400, 1760 300" fill="none" stroke="#B9A47E" strokeWidth={10} strokeDasharray="22 16" />
        <path d="M200 760 C 600 760, 800 520, 1200 540 S 1650 400, 1760 300" fill="none" stroke={RED} strokeWidth={10} pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * u} />
      </svg>
      <div style={{ position: "absolute", left: 120, top: 790, fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: INK }}>HOME</div>
      <div style={{ position: "absolute", left: 1580, top: 220, fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: INK, opacity: ramp(t, ballet, ballet + 0.3) }}>BALLET CLASS</div>
      <div style={{ position: "absolute", left: 170 + 1000 * (u / 0.62) * 0.95, top: 690 - 200 * (u / 0.62), opacity: ramp(t, bike - 0.2, bike + 0.1) }}><BikeIcon c={RED} /></div>
      <Photo t={t} a={after} src={V.samsoe} x={120} y={120} w={360} h={290} rot={-3} seed={113} />
      <Tape t={t} a={bike} text="A BORROWED BIKE" x={560} y={160} size={46} bg={INK} fg={CREAM} />
    </Light>
  );
};
// "She never got there."
const H3: React.FC<P> = ({ t, a, b }) => (
  <Light>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <path d="M200 760 C 600 760, 800 520, 1200 540 S 1650 400, 1760 300" fill="none" stroke="#B9A47E" strokeWidth={10} strokeDasharray="22 16" />
      <path d="M200 760 C 600 760, 800 520, 1200 540" fill="none" stroke={RED} strokeWidth={10} opacity={1 - ramp(t, a + 0.3, a + 1.6)} />
    </svg>
    <div style={{ position: "absolute", left: 1170, top: 490, opacity: 1 - ramp(t, a + 0.2, a + 1.4) }}><BikeIcon c={RED} /></div>
    <div style={{ position: "absolute", left: 1580, top: 220, fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: "#8A8070" }}>BALLET CLASS</div>
    <Kin t={t} text="She never got there." after={a - 0.2} y={820} size={110} color={INK} center />
  </Light>
);
// "A police sketch went out, and someone recognised it: Alcala's own parole officer. In a storage locker in Seattle, detectives
// found hundreds of photographs, and a pair of gold ball earrings. Robin's mother said they were her daughter's."
const H4: React.FC<P> = ({ t, a, b }) => {
  const po = A("parole officer", a), sea = A("storage locker", a), photos = A("hundreds of photographs", a), ear = A("gold ball earrings", a), mom = A("Robin's mother", a);
  if (t < sea - 0.15) return (
    <Light>
      <Photo t={t} a={a} src={SKETCH} x={300} y={140} w={560} h={683} rot={-2} seed={121} />
      <Tape t={t} a={a + 0.4} text="POLICE SKETCH · 1979" x={330} y={860} size={40} bg={INK} fg={CREAM} />
      {t >= A("recognised", a) && <Photo t={t} a={A("recognised", a)} src={PORTRAIT} x={1060} y={180} w={500} h={620} rot={3} seed={122} bw pos="50% 25%" />}
      <Stamp t={t} a={po} text="HIS OWN PAROLE OFFICER" x={900} y={820} size={60} rot={-5} />
    </Light>
  );
  const open = ramp(t, sea + 0.4, sea + 1.1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 1 - ramp(t, photos - 0.2, photos + 0.4) }}><Footage src="stock/15810_seattle.mp4" grade="contrast(1.1) brightness(0.7)" /></AbsoluteFill>
      <Tape t={t} a={sea} text="SEATTLE · A STORAGE LOCKER" x={130} y={110} size={46} bg={GOLD} fg={INK} />
      {t >= photos - 0.2 && (
        <AbsoluteFill style={{ background: "#121014" }}>
          {/* the locker door swings open on rows of photos */}
          <div style={{ position: "absolute", left: 360, top: 160, width: 1200, height: 800, background: "#1D1A20", boxShadow: "inset 0 0 80px rgba(0,0,0,0.9)" }}>
            {Array.from({ length: 40 }).map((_, i) => { const w0 = photos + (i % 10) * 0.05 + Math.floor(i / 10) * 0.12; return t < w0 ? null : (
              <div key={i} style={{ position: "absolute", left: 40 + (i % 10) * 114, top: 40 + Math.floor(i / 10) * 180, width: 100, height: 130, background: "#E9E2D2", padding: 6, boxSizing: "border-box", transform: `rotate(${((i * 37) % 9) - 4}deg)`, opacity: ramp(t, w0, w0 + 0.15) }}>
                <div style={{ width: "100%", height: 96, background: "linear-gradient(160deg,#6A6258,#3A342E)", filter: "blur(1px)" }} />
              </div>); })}
          </div>
          <div style={{ position: "absolute", left: 360, top: 160, width: 1200, height: 800, background: "linear-gradient(90deg,#77787F,#A9AAB2 40%,#6B6C73)", transformOrigin: "0 50%", transform: `perspective(1800px) rotateY(${-80 * open}deg)` }}>
            {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 60, right: 60, top: 60 + i * 20, height: 8, background: "rgba(0,0,0,0.3)" }} />)}
          </div>
          <Tape t={t} a={photos + 0.2} text="HUNDREDS OF PHOTOGRAPHS" x={140} y={80} size={46} bg={CREAM} fg={INK} />
        </AbsoluteFill>
      )}
      {t >= ear - 0.1 && (
        <AbsoluteFill style={{ background: `rgba(10,8,10,${0.8 * ramp(t, ear - 0.1, ear + 0.3)})` }}>
          {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 820 + i * 200, top: 420, width: 90, height: 90, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFF2B0, #D9A81E 45%, #7A5508)", boxShadow: "0 0 40px rgba(243,194,29,0.6)", transform: `scale(${pop(t, ear + i * 0.15, 0.35)})` }} />)}
          <Circle t={t} a={ear + 0.5} x={780} y={380} w={400} h={170} c={GOLD} />
          <Tape t={t} a={ear + 0.3} text="A PAIR OF GOLD BALL EARRINGS" x={640} y={640} size={46} bg={GOLD} fg={INK} />
          {t >= mom && <>
            <Photo t={t} a={mom} src={V.samsoe} x={140} y={300} w={420} h={340} rot={-3} seed={123} />
            <Tape t={t} a={mom + 0.4} text="ROBIN'S MOTHER: THEY WERE HERS" x={600} y={780} size={44} bg={CREAM} fg={INK} />
          </>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
// "In July 1979, he was arrested for murder."
const H5: React.FC<P> = ({ t, a, b }) => (
  <Dark>
    <Cam t={t} k={[[a, 960, 540, 1.15], [b, 960, 540, 1.0]]}>
      <Photo t={t} a={a} src={MUG} x={640} y={110} w={640} h={857} rot={-1} seed={131} />
      <Stamp t={t} a={A("murder", a)} text="ARRESTED FOR MURDER" x={480} y={700} size={90} rot={-8} />
    </Cam>
    <Tape t={t} a={a + 0.3} text="JULY 1979" x={140} y={140} size={56} bg={GOLD} fg={INK} />
  </Dark>
);
// ---------- chapter 7: three trials ----------
// "In 1980: guilty, and a death sentence. In 1984, the California Supreme Court threw it out... In 1986: guilty again. Then a
// federal judge found his lawyer had failed him, and in 2003 an appeals court agreed. Thrown out. Again."
const Verdict: React.FC<{ t: number; a: number; tear: number; yr: string; x: number; label?: string }> = ({ t, a, tear, yr, x, label = "GUILTY" }) => {
  if (t < a) return null;
  const tr = ramp(t, tear, tear + 0.5);
  const half = (side: 0 | 1) => (
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 460, background: "#FBF8F0", boxShadow: "8px 14px 26px rgba(0,0,0,0.4)", clipPath: tr > 0 ? (side ? "polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 55% 70%, 47% 45%, 56% 20%)" : "polygon(0 0, 52% 0, 56% 20%, 47% 45%, 55% 70%, 46% 100%, 0 100%)") : undefined,
      transform: `translateX(${(side ? 1 : -1) * 60 * tr}px) rotate(${(side ? 1 : -1) * 8 * tr}deg)`, opacity: 1 - 0.4 * tr, padding: 30, boxSizing: "border-box" }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: "#5A4E40" }}>VERDICT</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: INK, marginTop: 30 }}>{yr}</div>
      <div style={{ marginTop: 40, display: "inline-block", border: `8px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 900, fontSize: 56, padding: "4px 16px", transform: "rotate(-8deg)" }}>{label}</div>
    </div>
  );
  return <div style={{ position: "absolute", left: x, top: 330, width: 360, height: 460, transform: `scale(${pop(t, a, 0.35)})` }}>{half(0)}{tr > 0 && half(1)}</div>;
};
const I1: React.FC<P> = ({ t, a, b }) => {
  const y84 = A("In 1984", a), y86 = A("In 1986", a), y03 = A("in 2003", a), again = A("Thrown out|ran out|out again", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 0.35 }}><Footage src="stock/1985_courtroom.mp4" grade="grayscale(0.6) contrast(1.2) brightness(0.6)" /></AbsoluteFill>
      <Shade o={0.55} />
      <Verdict t={t} a={a} tear={y84 + 0.6} yr="1980" x={260} label="DEATH" />
      <Verdict t={t} a={y86} tear={y03 + 0.4} yr="1986" x={780} />
      {t >= y84 && t < y86 && <Tape t={t} a={y84 + 0.3} text="CALIFORNIA SUPREME COURT: UNFAIR TRIAL" x={180} y={860} size={40} bg={CREAM} fg={INK} />}
      {t >= A("federal judge", a) && <Tape t={t} a={A("federal judge", a)} text="FEDERAL JUDGE: HIS LAWYER FAILED HIM" x={180} y={860} size={40} bg={CREAM} fg={INK} />}
      {t >= again && <div style={{ position: "absolute", left: 1270, top: 360, fontFamily: SANS, fontWeight: 900, fontSize: 120, color: RED, lineHeight: 1, transform: `scale(${pop(t, again, 0.35)})` }}>THROWN<br />OUT.<br /><span style={{ color: CREAM }}>AGAIN.</span></div>}
      <Tape t={t} a={a} text="THE TRIALS" x={140} y={120} size={50} bg={GOLD} fg={INK} />
    </AbsoluteFill>
  );
};
// "Robin's family had heard "guilty" twice, and twice it was taken away. But those rules exist to protect the innocent, so they
// apply to everyone. Even him."
const I2: React.FC<P> = ({ t, a, b }) => {
  const taken = A("taken away", a), rules = A("those rules", a), every = A("everyone", a);
  const tilt = Math.sin(t * 1.4) * 4 * (1 - ramp(t, every, every + 1));
  return (
    <Light>
      {t < rules ? (
        <>
          <Photo t={t} a={a} src={V.samsoe} x={180} y={200} w={600} h={480} rot={-2} seed={141} />
          {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 960 + i * 60, top: 280 + i * 220, opacity: 1 - ramp(t, taken + i * 0.3, taken + 0.8 + i * 0.3), filter: `blur(${6 * ramp(t, taken + i * 0.3, taken + 0.8 + i * 0.3)}px)` }}><Stamp t={t} a={a + 0.6 + i * 0.5} text="GUILTY" x={0} y={0} size={110} rot={-6 + i * 5} /></div>)}
          <Tape t={t} a={taken} text="TWICE TAKEN AWAY" x={1000} y={760} size={46} bg={INK} fg={CREAM} />
        </>
      ) : (
        <>
          <svg width={600} height={500} style={{ position: "absolute", left: 660, top: 140 }} viewBox="0 0 600 500">
            <g stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round">
              <line x1={300} y1={60} x2={300} y2={440} /><line x1={180} y1={440} x2={420} y2={440} />
              <g transform={`rotate(${tilt} 300 90)`}><line x1={90} y1={90} x2={510} y2={90} /><path d="M90 90 L40 230 L140 230 Z M510 90 L460 230 L560 230 Z" /><path d="M40 230 Q90 280 140 230 M460 230 Q510 280 560 230" fill={GOLD} /></g>
            </g>
          </svg>
          <Kin t={t} text="to protect the innocent," after={rules} y={680} size={90} color={INK} center />
          {t >= every && <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 90, color: INK }}><Hi t={t} a={every}>EVERYONE.</Hi> {t >= A("Even him", a) && <span style={{ color: RED }}>EVEN HIM.</span>}</div>}
        </>
      )}
    </Light>
  );
};
// "And while the lawyers argued, science caught up. DNA linked him to the murders of Jill Barcomb, Georgia Wixted, Charlotte Lamb, and Jill Parenteau."
const Helix: React.FC<{ t: number; x: number; y: number; h: number }> = ({ t, x, y, h }) => (
  <svg width={240} height={h} style={{ position: "absolute", left: x, top: y }}>
    {Array.from({ length: 22 }).map((_, i) => { const yy = i * (h / 22), ph = t * 3 + i * 0.5, x1 = 120 + Math.sin(ph) * 90, x2 = 120 - Math.sin(ph) * 90; return (
      <g key={i}><line x1={x1} y1={yy} x2={x2} y2={yy} stroke={i % 2 ? GOLD : "#6FA8D8"} strokeWidth={5} opacity={0.8} /><circle cx={x1} cy={yy} r={9} fill={CREAM} /><circle cx={x2} cy={yy} r={9} fill={RED} /></g>); })}
  </svg>
);
const I3: React.FC<P> = ({ t, a, b }) => {
  const sci = A("science caught up", a), ws = [A("Jill Barcomb|Jill Barkham|Barcomb|Barkham|Jill", a), A("Georgia Wixted", a), A("Charlotte Lamb", a), A("and Jill Parenteau", a) + 0.15];
  const srcs = [V.barcomb, V.wixted, V.lamb, V.parenteau], names = ["Jill Barcomb", "Georgia Wixted", "Charlotte Lamb", "Jill Parenteau"];
  return (
    <Dark>
      <Helix t={t} x={840} y={90} h={900} />
      <Tape t={t} a={sci} text="DNA" x={1100} y={110} size={60} bg={GOLD} fg={INK} />
      {[0, 1, 2, 3].map((i) => {
        const x = [200, 200, 1440, 1440][i], y = [110, 560, 110, 560][i];
        return (
          <React.Fragment key={i}>
            {t >= ws[i] && <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><line x1={i < 2 ? x + 300 : x} y1={y + 180} x2={960} y2={540} stroke={RED} strokeWidth={4} strokeDasharray="10 8" pathLength={100} strokeDashoffset={100 - 100 * ramp(t, ws[i], ws[i] + 0.4)} /></svg>}
            <Victim t={t} a={ws[i]} name={names[i]} sub="DNA match" src={srcs[i]} x={x} y={y} w={280} h={330} rot={i % 2 ? 2 : -2} seed={150 + i} />
          </React.Fragment>
        );
      })}
      {t < ws[0] && <Kin t={t} text="And while the lawyers argued," after={a - 0.2} y={420} size={90} center />}
    </Dark>
  );
};
// "So the third trial wasn't about one girl anymore. It was about five."
const I4: React.FC<P> = ({ t, a, b }) => {
  const five = A("about five", a);
  const all: [string, string, string][] = [["Robin Samsoe", "12", V.samsoe], ["Jill Barcomb", "18", V.barcomb], ["Georgia Wixted", "27", V.wixted], ["Charlotte Lamb", "32", V.lamb], ["Jill Parenteau", "21", V.parenteau]];
  return (
    <Dark>
      {all.map(([n, age, s], i) => {
        const w0 = i === 0 ? a : five + (i - 1) * 0.12;
        const x = t < five ? 810 : 110 + i * 350;
        return <Victim key={i} t={t} a={w0} name={n} sub={`age ${age}`} src={s} x={x} y={300} w={300} h={380} rot={i % 2 ? 2 : -2} seed={160 + i} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: t >= five ? RED : CREAM }}>{t >= five ? 5 : 1}</div>
      <Tape t={t} a={a + 0.3} text="THE THIRD TRIAL" x={140} y={120} size={46} bg={GOLD} fg={INK} />
    </Dark>
  );
};
// ---------- chapter 8: Mr. Alcala, meet Mr. Alcala ----------
// "2010. Santa Ana, California. Alcala is sixty-six, and he decides to be his own lawyer. He even plays the jury his Dating Game clip."
const J1: React.FC<P> = ({ t, a, b }) => {
  const law = A("own lawyer", a), clip = A("plays the jury", a);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 0.45 }}><Footage src="stock/1985_courtroom.mp4" from={3} grade="sepia(0.4) contrast(1.15) brightness(0.6)" /></AbsoluteFill>
      <Shade o={0.4} />
      <Tape t={t} a={a} text="2010 · SANTA ANA, CALIFORNIA" x={130} y={110} size={48} bg={GOLD} fg={INK} />
      {t < clip ? (
        <>
          <Photo t={t} a={a + 0.3} src={CDCR} x={720} y={220} w={480} h={560} rot={-1} seed={171} bw pos="50% 30%" />
          <Tape t={t} a={A("sixty-six", a)} text="AGE 66" x={1260} y={330} size={56} bg={CREAM} fg={INK} />
          <Stamp t={t} a={law} text="HIS OWN LAWYER" x={1160} y={560} size={80} rot={-6} />
        </>
      ) : (
        <div style={{ position: "absolute", left: 560, top: 230 }}>
          <TV w={800}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #F3B44A, #B4421E 60%, #3A0E10)" }} />
            <Img src={staticFile(PORTRAIT)} style={{ position: "absolute", left: "12%", top: "6%", width: "76%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "grayscale(1) contrast(1.2)", mixBlendMode: "luminosity" }} />
          </TV>
          <Tape t={t} a={clip + 0.3} text="HE PLAYED THE JURY HIS TV CLIP" x={-120} y={-70} size={42} bg={CREAM} fg={INK} />
        </div>
      )}
    </AbsoluteFill>
  );
};
// "On the stand, he asks the questions in a deeper, formal voice, "Mister Alcala", and then answers them as himself. Question.
// Answer. Back and forth, while the families of the women he killed sat and watched."
const J2: React.FC<P> = ({ t, a, b }) => {
  const mr = A("Mister Alcala", a), ans = A("answers them", a), qa = A("Question", a), fam = A("families", a);
  const turn = t >= qa ? Math.floor((t - qa) / 0.55) % 2 : t >= ans ? 1 : 0;
  return (
    <Dark>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: i ? 1000 : 160, top: 180, width: 760, opacity: turn === i ? 1 : 0.35, transition: "none", transform: `scale(${turn === i ? 1 : 0.94})` }}>
          <div style={{ width: 520, height: 600, margin: "0 auto", overflow: "hidden", transform: i ? "scaleX(-1)" : "none", border: `10px solid ${i ? GOLD : CREAM}` }}>
            <Img src={staticFile(CDCR)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1) contrast(1.2)" }} />
          </div>
          <div style={{ textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: i ? GOLD : CREAM, marginTop: 16 }}>{i ? "THE WITNESS" : "THE LAWYER"}</div>
        </div>
      ))}
      <Bubble t={t} a={mr} text="“Mister Alcala…”" x={170} y={90} w={460} />
      <Bubble t={t} a={ans} text="(answers as himself)" x={1290} y={90} w={480} tail="r" dark />
      {t >= fam && <AbsoluteFill style={{ background: `rgba(8,6,10,${0.75 * ramp(t, fam, fam + 0.5)})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 30 }}>
          {[V.samsoe, V.barcomb, V.wixted, V.lamb, V.parenteau].map((s, i) => <div key={i} style={{ width: 230, height: 290, overflow: "hidden", opacity: ramp(t, fam + i * 0.12, fam + 0.4 + i * 0.12), border: "8px solid #EDE5D3" }}><Img src={staticFile(s)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} /></div>)}
        </div>
        <Kin t={t} text="sat and watched." after={A("sat and watched", a) - 0.3} y={700} size={100} center />
      </AbsoluteFill>}
    </Dark>
  );
};
// "On February 25th, 2010, the jury found him guilty of all five murders."
const J3: React.FC<P> = ({ t, a, b }) => {
  const g = A("guilty", a);
  const all: [string, string][] = [["Robin Samsoe", V.samsoe], ["Jill Barcomb", V.barcomb], ["Georgia Wixted", V.wixted], ["Charlotte Lamb", V.lamb], ["Jill Parenteau", V.parenteau]];
  return (
    <Dark>
      <Tape t={t} a={a} text="FEBRUARY 25, 2010" x={140} y={110} size={50} bg={GOLD} fg={INK} />
      {all.map(([n, s], i) => <Victim key={i} t={t} a={a + 0.2 + i * 0.1} name={n} sub="" src={s} x={110 + i * 350} y={270} w={300} h={380} rot={i % 2 ? 2 : -2} seed={180 + i} />)}
      {all.map((_, i) => <Stamp key={i} t={t} a={g + 0.1 + i * 0.16} text="GUILTY" x={130 + i * 350} y={420} size={62} rot={-12} />)}
      <Kin t={t} text="all five murders." after={A("all five", a) - 0.3} y={860} size={90} center />
    </Dark>
  );
};
// "And at sentencing, a woman stood up to speak. Forty-two years earlier, she was the eight-year-old on Sunset Boulevard. Tali Shapiro."
const J4: React.FC<P> = ({ t, a, b }) => {
  const fy = A("Forty-two years", a), sun = A("Sunset Boulevard", a), tali = A("Tali Shapiro|Tally Shapiro|Shapiro", a);
  const [gx, gy] = road(0.6);
  return (
    <AbsoluteFill style={{ background: "#E9DFC6" }}>
      {t < fy ? (
        <Dark>
          <div style={{ position: "absolute", left: 900, top: 330, width: 120, height: 420, opacity: ramp(t, a + 0.3, a + 0.9), transform: `translateY(${(1 - ramp(t, a + 0.3, a + 0.9)) * 60}px)` }}>
            <div style={{ position: "absolute", left: 25, top: 0, width: 70, height: 84, borderRadius: "50%", background: CREAM }} />
            <div style={{ position: "absolute", left: 0, top: 90, width: 120, height: 330, borderRadius: "40px 40px 6px 6px", background: CREAM }} />
          </div>
          <Kin t={t} text="a woman stood up to speak." after={A("a woman", a) - 0.3} y={820} size={90} center />
        </Dark>
      ) : (
        <>
          <Cam t={t} k={[[fy, 1150, 560, 1.6], [b, 1150, 560, 1.75]]}>
            <MapStreets />
            <div style={{ position: "absolute", left: gx - 22, top: gy - 120 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#2D5BD8", border: `4px solid ${INK}` }} />
              <div style={{ position: "absolute", left: 50, top: -4, fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap", background: CREAM, padding: "2px 10px" }}>GIRL, 8 · 1968</div>
            </div>
          </Cam>
          <Tape t={t} a={fy} text="42 YEARS EARLIER" x={130} y={110} size={50} bg={GOLD} fg={INK} />
          {t >= tali && (
            <div style={{ position: "absolute", left: 110, top: 600, opacity: ramp(t, tali, tali + 0.3), background: INK, padding: "26px 44px", transform: "rotate(-1.5deg)", boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
              <div style={{ fontFamily: NARROW, fontSize: 120, color: CREAM, lineHeight: 1 }}>Tali Shapiro</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.25em", color: GOLD, marginTop: 10 }}>SHE SURVIVED · AND SHE SPOKE</div>
            </div>
          )}
          {on(t, sun, sun + 0.01) && null}
        </>
      )}
    </AbsoluteFill>
  );
};
// "He was sentenced to death. For the third time."
const J5: React.FC<P> = ({ t, a, b }) => {
  const third = A("third time", a);
  return (
    <Dark>
      {["1980", "1986", "2010"].map((y, i) => {
        const w0 = i < 2 ? a + 0.2 + i * 0.25 : third;
        return t < w0 ? null : (
          <div key={i} style={{ position: "absolute", left: 230 + i * 520, top: 300, width: 420, height: 480, background: "#FBF8F0", transform: `rotate(${(i - 1) * 3}deg) scale(${pop(t, w0, 0.35)})`, padding: 34, boxSizing: "border-box", boxShadow: "8px 14px 26px rgba(0,0,0,0.5)" }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: "#5A4E40" }}>SENTENCE</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: INK, marginTop: 30 }}>{y}</div>
            <div style={{ marginTop: 50, display: "inline-block", border: `8px solid ${RED}`, color: RED, fontFamily: SANS, fontWeight: 900, fontSize: 64, padding: "4px 18px", transform: "rotate(-8deg)" }}>DEATH</div>
          </div>
        );
      })}
      <Kin t={t} text="For the third time." after={third - 0.3} y={860} size={90} center />
    </Dark>
  );
};
// ---------- chapter 9: the photographs ----------
// "That same year, police released more than a hundred of the photos from his locker and asked: do you recognise anyone?
// At least twenty-one women identified themselves. Alive."
const K1: React.FC<P> = ({ t, a, b }) => {
  const asked = A("do you recognise", a), tw = A("twenty-one women", a), alive = A("Alive", a);
  const n = Math.round(21 * ramp(t, tw, tw + 1.4));
  return (
    <AbsoluteFill style={{ background: "#121014" }}>
      <Cam t={t} k={[[a, 960, 540, 1.25], [asked, 960, 540, 1.0], [b, 960, 540, 0.96]]}>
        {Array.from({ length: 60 }).map((_, i) => {
          const w0 = a + (i % 12) * 0.04 + Math.floor(i / 12) * 0.1, lit = t >= tw && (i * 7) % 60 < Math.round(n * 60 / 120);
          return t < w0 ? null : (
            <div key={i} style={{ position: "absolute", left: 30 + (i % 12) * 158, top: 40 + Math.floor(i / 12) * 205, width: 140, height: 180, background: lit ? GOLD : "#E9E2D2", padding: 8, boxSizing: "border-box", transform: `rotate(${((i * 37) % 9) - 4}deg)`, opacity: ramp(t, w0, w0 + 0.2) }}>
              <div style={{ width: "100%", height: 130, background: "linear-gradient(160deg,#6A6258,#3A342E)", filter: "blur(2px)" }} />
            </div>
          );
        })}
      </Cam>
      <Shade o={0.4} />
      {t >= asked && t < tw && <Kin t={t} text="do you recognise anyone?" after={asked - 0.3} y={440} size={130} center />}
      {t >= tw && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, color: GOLD, lineHeight: 1 }}>{n}</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 44, color: CREAM, marginTop: 10 }}>WOMEN IDENTIFIED THEMSELVES</div>
      </div>}
      <BigWord t={t} a={alive} text="Alive." size={170} top={720} serif />
      <Tape t={t} a={a + 0.3} text="2010 · PHOTOS RELEASED BY POLICE" x={130} y={980} size={36} bg={CREAM} fg={INK} />
    </AbsoluteFill>
  );
};
// "In 2012, he pleaded guilty in New York to the murders of Cornelia Crilley and Ellen Hover. And in 2013, a woman looking at the
// photos recognised her sister, Christine Thornton, who had disappeared in 1977. Wyoming charged him. He never stood trial."
const K2: React.FC<P> = ({ t, a, b }) => {
  const y13 = A("And in 2013", a), sis = A("her sister", a), wy = A("Wyoming charged", a), never = A("never stood trial", a);
  return (
    <AbsoluteFill>
      {t < y13 ? (
        <Dark>
          <Tape t={t} a={a} text="2012 · NEW YORK" x={140} y={110} size={50} bg={GOLD} fg={INK} />
          <Victim t={t} a={A("Cornelia Crilley", a)} name="Cornelia Crilley" sub="1971" x={480} y={240} w={400} h={460} rot={-2} seed={191} />
          <Victim t={t} a={A("Ellen Hover", a)} name="Ellen Hover" sub="1977" x={1040} y={240} w={400} h={460} rot={2} seed={192} />
          <Stamp t={t} a={a + 0.5} text="GUILTY PLEA" x={720} y={840} size={80} rot={-5} />
        </Dark>
      ) : t < wy ? (
        <AbsoluteFill style={{ background: "#121014" }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 60 + (i % 8) * 230, top: 80 + Math.floor(i / 8) * 300, width: 200, height: 250, background: i === 10 && t >= sis ? GOLD : "#E9E2D2", padding: 10, boxSizing: "border-box", transform: `rotate(${((i * 37) % 9) - 4}deg)`, opacity: i === 10 ? 1 : 1 - 0.7 * ramp(t, sis, sis + 0.5) }}>
              <div style={{ width: "100%", height: 180, background: "linear-gradient(160deg,#6A6258,#3A342E)", filter: "blur(2px)" }} />
            </div>
          ))}
          <Tape t={t} a={y13} text="2013 · A SISTER RECOGNISES HER" x={130} y={30} size={44} bg={GOLD} fg={INK} />
          {t >= A("Christine Thornton", a) && <div style={{ position: "absolute", left: 1100, top: 700, opacity: ramp(t, A("Christine Thornton", a), A("Christine Thornton", a) + 0.3), background: INK, padding: "22px 40px", boxShadow: "8px 12px 24px rgba(0,0,0,0.4)" }}>
            <div style={{ fontFamily: NARROW, fontSize: 90, color: CREAM, lineHeight: 1 }}>Christine Thornton</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.25em", color: GOLD, marginTop: 8 }}>DISAPPEARED 1977</div>
          </div>}
        </AbsoluteFill>
      ) : (
        <Light>
          <Trip t={t} legs={[]} dots={[["WYOMING", wy]]} />
          <Tape t={t} a={wy + 0.3} text="WYOMING CHARGES HIM · 2016" x={900} y={300} size={46} bg={INK} fg={CREAM} />
          <Stamp t={t} a={never} text="NEVER STOOD TRIAL" x={760} y={600} size={90} rot={-6} />
        </Light>
      )}
    </AbsoluteFill>
  );
};
// "On July 24th, 2021, Rodney Alcala died of natural causes, still on death row, at seventy-seven. He was convicted of seven
// murders. Investigators believe there were more."
const K3: React.FC<P> = ({ t, a, b }) => {
  const seven = A("seven murders", a), more = A("there were more", a);
  const names = ["Robin Samsoe", "Jill Barcomb", "Georgia Wixted", "Charlotte Lamb", "Jill Parenteau", "Cornelia Crilley", "Ellen Hover"];
  return (
    <Dark>
      {t < seven ? (
        <>
          <Photo t={t} a={a} src={CDCR} x={700} y={160} w={520} h={600} rot={-1} seed={201} bw pos="50% 30%" />
          <Tape t={t} a={a + 0.3} text="JULY 24, 2021" x={140} y={140} size={52} bg={GOLD} fg={INK} />
          <Tape t={t} a={A("death row", a)} text="STILL ON DEATH ROW · AGE 77" x={140} y={240} size={42} bg={CREAM} fg={INK} />
          <Tape t={t} a={A("natural causes", a)} text="DIED OF NATURAL CAUSES" x={1250} y={680} size={40} bg={INK} fg={CREAM} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: RED }}>7</div>
          {names.map((n, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 270 + i * 74, textAlign: "center", fontFamily: NARROW, fontSize: 62, color: CREAM, opacity: ramp(t, seven + 0.1 + i * 0.1, seven + 0.4 + i * 0.1) }}>{n}</div>)}
          {t >= more && Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i < 3 ? 120 + i * 140 : 1420 + (i - 3) * 140, top: 420, fontFamily: NARROW, fontSize: 160, color: "#5A5460", opacity: ramp(t, more + i * 0.12, more + 0.5 + i * 0.12) }}>?</div>)}
        </>
      )}
    </Dark>
  );
};
// ---------- close ----------
// "Go back to that studio one more time. Three chairs. A wall. Bright lights."
const L1: React.FC<P> = ({ t, a, b }) => {
  const ch = A("Three chairs", a), wall = A("A wall", a), lights = A("Bright lights", a);
  return (
    <AbsoluteFill>
      <Cam t={t} k={[[a, 1250, 600, 1.35], [ch, 1250, 600, 1.35], [wall, 920, 540, 1.3], [lights, 960, 540, 1.0], [b, 960, 540, 0.96]]}>
        <Stage t={t} her={a} men={a} blind={1e9} qs={1e9} laugh={1e9} />
      </Cam>
      {t >= lights && [400, 960, 1520].map((x, i) => <AbsoluteFill key={i} style={{ background: `radial-gradient(ellipse 240px 640px at ${x}px 0px, rgba(255,240,200,${0.45 * ramp(t, lights + i * 0.1, lights + 0.4 + i * 0.1)}), rgba(0,0,0,0) 70%)` }} />)}
    </AbsoluteFill>
  );
};
// "A wanted poster didn't stop him. Prison didn't stop him. National television didn't stop him."
const L2: React.FC<P> = ({ t, a, b }) => {
  const ws = [a, A("Prison didn't", a), A("National television", a)];
  return (
    <Light>
      {[0, 1, 2].map((i) => t < ws[i] ? null : (
        <div key={i} style={{ position: "absolute", left: 150 + i * 560, top: 240, width: 500, height: 520, transform: `scale(${pop(t, ws[i], 0.3)})` }}>
          {i === 0 && <Photo t={t} a={ws[0]} src={POSTER} x={10} y={70} w={480} h={372} seed={211} />}
          {i === 1 && <div style={{ position: "absolute", left: 50, top: 30, width: 400, height: 440, background: "#26232B", display: "flex", justifyContent: "space-around", padding: "0 20px", boxSizing: "border-box" }}>{Array.from({ length: 6 }).map((_, j) => <div key={j} style={{ width: 22, background: "linear-gradient(90deg,#3A3A40,#9A9AA6 45%,#2A2A30)" }} />)}</div>}
          {i === 2 && <div style={{ position: "absolute", left: 40, top: 80 }}><TV w={420}><Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1)" }} /></TV></div>}
          <div style={{ position: "absolute", left: 60, top: 120, fontFamily: SANS, fontWeight: 900, fontSize: 300, color: RED, lineHeight: 1, opacity: ramp(t, ws[i] + 0.7, ws[i] + 0.9), transform: `scale(${t >= ws[i] + 0.7 ? pop(t, ws[i] + 0.7, 0.3) : 0})` }}>✕</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center", fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: INK }}>DIDN'T STOP HIM</div>
        </div>
      ))}
    </Light>
  );
};
// "But two people did the one thing that mattered. A driver who saw something wrong, and didn't drive on. And a woman who felt
// that something was off, and said no."
const L3: React.FC<P> = ({ t, a, b }) => {
  const drv = A("A driver", a), wom = A("And a woman", a), no = A("said no", a);
  return (
    <AbsoluteFill style={{ background: "#0B0A0C" }}>
      {t < drv && <Kin t={t} text="But two people did the one thing that mattered." after={a - 0.2} y={420} size={100} center />}
      {t >= drv && (
        <div style={{ position: "absolute", left: 60, top: 140, width: 880, height: 640, overflow: "hidden", opacity: ramp(t, drv, drv + 0.3) }}>
          <Footage src="stock/116423_rear_view_mirror_driving.mp4" w={880} h={640} grade="sepia(0.35) contrast(1.15) brightness(0.85)" />
          <div style={{ position: "absolute", left: 30, bottom: 30, fontFamily: NARROW, fontSize: 80, color: CREAM, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>Donald Haines</div>
        </div>
      )}
      {t >= wom && (
        <div style={{ position: "absolute", left: 980, top: 140, width: 880, height: 640, background: PAPER, opacity: ramp(t, wom, wom + 0.3), overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 40, top: 40, fontFamily: NARROW, fontSize: 80, color: INK }}>Cheryl Bradshaw</div>
          {t >= no && <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 300, color: RED, transform: `scale(${pop(t, no, 0.35)})` }}>NO.</div>}
        </div>
      )}
      {t >= drv && <Tape t={t} a={A("didn't drive on", a)} text="DIDN'T DRIVE ON" x={120} y={830} size={44} bg={GOLD} fg={INK} />}
      {t >= wom && <Tape t={t} a={A("felt that", a)} text="TRUSTED THE FEELING" x={1040} y={830} size={44} bg={GOLD} fg={INK} />}
    </AbsoluteFill>
  );
};
// "So if someone ever gives you that feeling, however charming they are, don't argue with it."
const L4: React.FC<P> = ({ t, a, b }) => {
  const charm = A("however charming", a), dont = A("don't argue", a);
  return (
    <Light>
      <Kin t={t} text="If someone ever gives you that feeling," after={a} y={200} size={100} color={INK} center />
      {t >= charm && <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: NARROW, fontStyle: "italic", fontSize: 90, color: "#8A8070", opacity: ramp(t, charm, charm + 0.3) }}>however charming they are,</div>}
      {t >= dont && <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 130, color: INK, transform: `scale(${pop(t, dont, 0.35)})` }}><Hi t={t} a={dont + 0.3}>DON'T ARGUE WITH IT.</Hi></div>}
    </Light>
  );
};
// "And tell me in the comments: in Cheryl's place, would you have trusted your gut, or gone on the date?"
const L5: React.FC<P> = ({ t, a, b }) => {
  const gut = A("trusted your gut", a), date = A("gone on the date", a), click = date + 1.0;
  const cx = 1500 - 560 * ramp(t, date + 0.2, click - 0.1), cy = 900 - 330 * ramp(t, date + 0.2, click - 0.1);
  const pressed = on(t, click, click + 0.15);
  return (
    <AbsoluteFill style={{ background: "#0B0A0C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(243,194,29,0.12), rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", left: 360, top: 200, width: 1200, height: 560, background: "#FBF8F0", borderRadius: 26, boxShadow: "0 40px 100px rgba(0,0,0,0.6)", transform: `perspective(1600px) rotateX(${8 * (1 - ramp(t, a, a + 0.8))}deg) translateY(${(1 - ramp(t, a, a + 0.6)) * 60}px)`, opacity: ramp(t, a, a + 0.3), padding: 50, boxSizing: "border-box" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.2em", color: RED }}>TELL ME IN THE COMMENTS</div>
        <div style={{ fontFamily: NARROW, fontSize: 76, color: INK, marginTop: 16, lineHeight: 1.05 }}>In Cheryl's place, would you…</div>
        <div style={{ display: "flex", gap: 40, marginTop: 60 }}>
          {[["Trust my gut", gut], ["Go on the date", date]].map(([s, w0], i) => (
            <div key={i} style={{ flex: 1, padding: "30px 0", textAlign: "center", borderRadius: 18, fontFamily: SANS, fontWeight: 800, fontSize: 48, opacity: ramp(t, w0 as number, (w0 as number) + 0.3), transform: `scale(${i === 0 && pressed ? 0.95 : 1})`,
              background: i === 0 && t >= click ? INK : "transparent", color: i === 0 && t >= click ? GOLD : INK, border: `5px solid ${INK}` }}>{s}</div>
          ))}
        </div>
      </div>
      {t >= date + 0.2 && <svg width={70} height={90} style={{ position: "absolute", left: cx, top: cy, filter: "drop-shadow(4px 6px 8px rgba(0,0,0,0.5))", transform: `scale(${pressed ? 0.85 : 1})` }} viewBox="0 0 70 90"><path d="M6 4 L6 70 L22 56 L34 84 L46 78 L34 52 L56 52 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></svg>}
    </AbsoluteFill>
  );
};

const SCENES: [string, React.FC<P>][] = [
  ["You're at home", P1],
  ["A young woman is sitting", P2s],
  ["And then she makes", P3],
  ["He's handsome", P4],
  ["And what nobody", P5],
  ["@is that the man she just", P6],
  ["His face had been", P7],
  ["He'd been to prison", P8],
  ["And there he was", P9],
  ["It would take three trials", P10],
  ["We'll get there", P11],
  ["Los Angeles, September 1968", C1],
  ["Rodney Alcala is twenty", C2],
  ["One morning on Sunset", C3],
  ["He offers her a ride", C4],
  ["One driver saw it", C5],
  ["Instead of driving on", C6],
  ["Officers forced", C7],
  ["And while they were helping", C8],
  ["@gone", C9],
  ["He ran to New York", D1], ["In the summer of 1971", D2], ["But the people who caught", D3], ["In August 1971", D4], ["He was out in about", D5],
  ["Tali's family had moved", E1], ["Within weeks", E2], ["That July, in New York", E3],
  ["Back in Los Angeles", F1], ["In his spare time", F2], ["Between November 1977", F3], ["That's five", F4], ["Three months later", F5],
  ["On The Dating Game", G1], ["And then the cameras stopped", G2], ["She said no", G3], ["Something about him", G4], ["Think about it", G5], ["And he wasn't finished", G6],
  ["June 1979", H1], ["Six days later", H2], ["She never got there", H3], ["A police sketch", H4], ["In July 1979", H5],
  ["In 1980", I1], ["Robin's family", I2], ["And while the lawyers", I3], ["So the third trial", I4],
  ["2010", J1], ["On the stand", J2], ["On February 25th", J3], ["And at sentencing", J4], ["He was sentenced to death", J5],
  ["That same year", K1], ["In 2012", K2], ["On July 24th", K3],
  ["Go back to that studio", L1], ["A wanted poster didn't", L2], ["But two people", L3], ["So if someone ever", L4], ["And tell me in the comments", L5],
];
const TIMES = (() => {
  let last = 0;
  return SCENES.map(([lead], i) => { const s = i === 0 ? 0 : (lead.startsWith("@") ? at(lead.slice(1), last) : S(lead, last)) - 0.12; last = s + 0.2; return s; });
})();
export const V8_SCENE_TIMES = TIMES;
const CHAPTERS: [string, string][] = [
  ["Los Angeles, September 1968", "The driver who didn't look away"],
  ["He ran to New York", "The man with two names"],
  ["Tali's family had moved", "The deal"],
  ["Back in Los Angeles", "The photographer"],
  ["On The Dating Game", "Bachelor Number One"],
  ["June 1979", "The girl with the borrowed bike"],
  ["In 1980", "Three trials"],
  ["2010", "Mr. Alcala, meet Mr. Alcala"],
  ["That same year", "The photographs"],
];
const CH = CHAPTERS.map(([lead]) => S(lead, 60));


export const V8: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map(([, C], i) => {
        const a = TIMES[i], b = i + 1 < SCENES.length ? TIMES[i + 1] : END + 3.4;
        return <Sc key={i} a={a} b={b}><C t={t} a={a + 0.12} b={b} /></Sc>;
      })}
      {CHAPTERS.map(([lead, title], i) => <ChapterCard key={i} t={t} a={CH[i]} n={`CHAPTER ${["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"][i]}`} title={title} />)}
      {/* a white flash on the hardest cuts */}
      {[S("He's handsome"), at("at least five", 20), S("His face had been"), at("gone", 100), S("She said no"), S("In July 1979"), S("A wanted poster didn't")].map((x, i) => on(t, x - 0.1, x + 0.25) ? <AbsoluteFill key={i} style={{ background: i === 1 ? RED : "#fff", opacity: 0.8 * (1 - clamp((t - x + 0.1) / 0.35)) }} /> : null)}
      <Grain t={t} o={0.12} />
      {/* the chosen thumbnail (option 3, "Same man") baked into the first 2 frames, as the owner's thumbnail rule asks */}
      {t < 2 / FPS && <AbsoluteFill><Img src={staticFile("photos/alcala-thumbnail.jpg")} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
export { torn, Photo, Stamp, TV, Tape, Hi, Paper, PAPER };
