// The 2-minute preview in the owner's new look (24 Dec 2026): real photos cut out like torn paper, highlighter, tape labels,
// a map, kinetic type and a moving camera, cutting every few seconds. Voice: p2/ (expressive engine, our own voice).
// Every scene starts on a spoken line (S) and its pieces land on spoken words (at), from p2/voice.wav.words.json.
// Photos and their sources: CREDITS.md ("2-minute photo preview"). Victims are shown with care: portraits only.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { CREAM, Clip, GOLD, Grain, INK, K, NARROW, RED, SANS, SERIF, TYPE, Vig, cam, clamp, on, pop, ramp } from "./Mix";
import { FPS } from "./Sample";
import { Sc } from "./T2";
import { S, SS, at, kw } from "./P2cue";

const END = SS[SS.length - 1].end;
export const P2_FRAMES = Math.ceil((END + 2.6) * FPS);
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
];
const TIMES = (() => {
  let last = 0;
  return SCENES.map(([lead], i) => { const s = i === 0 ? 0 : (lead.startsWith("@") ? at(lead.slice(1), last) : S(lead, last)) - 0.12; last = s + 0.2; return s; });
})();
export const P2_SCENE_TIMES = TIMES;
export const P2_CHAPTER = S("Los Angeles, September 1968");

export const P2: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map(([, C], i) => {
        const a = TIMES[i], b = i + 1 < SCENES.length ? TIMES[i + 1] : END + 2.6;
        return <Sc key={i} a={a} b={b}><C t={t} a={a + 0.12} b={b} /></Sc>;
      })}
      <ChapterCard t={t} a={P2_CHAPTER} n="CHAPTER ONE" title="The driver who didn't look away" />
      {/* a white flash on the hardest cuts */}
      {[S("He's handsome"), at("at least five", 20), S("His face had been"), at("gone", 100)].map((x, i) => on(t, x - 0.1, x + 0.25) ? <AbsoluteFill key={i} style={{ background: i === 1 ? RED : "#fff", opacity: 0.8 * (1 - clamp((t - x + 0.1) / 0.35)) }} /> : null)}
      <Grain t={t} o={0.12} />
    </AbsoluteFill>
  );
};
