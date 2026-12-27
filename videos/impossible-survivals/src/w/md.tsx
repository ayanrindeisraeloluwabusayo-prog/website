// Motion-design scenes (the SaaS-launch treatment) for the data moments: one "product" card floating on a layered stage
// (glow, dot grid, long soft shadow, a 3D tilt that settles, a slow push-in), a big cursor whose clicks cause the next thing,
// numbers that count up. Drawn in HTML/SVG only, so these frames render far faster than the 3D shots.
// Laid out at 1920x1080; t is in seconds from the start of the shot. Same inks as the comic look: cream, ink, gold, red.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";

export const CREAM = "#f1ead8", INK = "#0a0d0d", GOLD = "#ffcc33", RED = "#c0392b", TEAL = "#5af2a0";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
export const back = (k: number) => { const x = Math.min(1, Math.max(0, k)), c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const F = "Anton, sans-serif";

/** the layered stage: deep backdrop, glow, dot grid, grain, and the floating card with a settling tilt */
export const MdStage: React.FC<{ t: number; dur: number; glow?: string; bg?: string; children: React.ReactNode; w?: number; h?: number; tilt?: number }> =
  ({ t, dur, glow = GOLD, bg = "#0d1016", children, w = 1240, h = 700, tilt = 1 }) => {
    const k = ease(t / 0.9); const push = 1 + 0.045 * ramp(t, 0.9, dur);
    const rx = (1 - k) * 16 * tilt, ry = (1 - k) * -12 * tilt, s = (0.9 + 0.1 * back(t / 0.9)) * push;
    const gx = 50 + 8 * Math.sin(t * 0.4), gy = 46 + 6 * Math.cos(t * 0.3);
    return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 50% at ${gx}% ${gy}%, ${glow}33 0%, ${glow}10 40%, transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(150,170,210,0.22) 2px, transparent 2.5px)", backgroundSize: "44px 44px", backgroundPosition: `${-t * 6}px ${-t * 3}px`, opacity: 0.8 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1600 }}>
        <div style={{ width: w, height: h, position: "relative", transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`, opacity: ease(t / 0.4) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 28, boxShadow: `0 60px 120px rgba(0,0,0,0.55), 0 18px 40px rgba(0,0,0,0.35), 18px 18px 0 ${INK}` }} />
          {children}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>;
  };
/** a cream card face with an ink border, filling the stage card */
export const Face: React.FC<{ children: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({ children, bg = CREAM, style }) =>
  <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: bg, border: `7px solid ${INK}`, overflow: "hidden", ...style }}>{children}</div>;
/** a big cursor: moves through [time, x, y] keys (stage pixels, 1920x1080) and clicks at the given times */
export const Cursor: React.FC<{ t: number; keys: [number, number, number][]; clicks?: number[] }> = ({ t, keys, clicks = [] }) => {
  if (t < keys[0][0] - 0.2) return null;
  let x = keys[0][1], y = keys[0][2];
  for (let i = 1; i < keys.length; i++) if (t >= keys[i - 1][0]) { const u = ease((t - keys[i - 1][0]) / Math.max(0.01, keys[i][0] - keys[i - 1][0])); x = keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * u; y = keys[i - 1][2] + (keys[i][2] - keys[i - 1][2]) * u; }
  const c = clicks.find((c) => t >= c && t < c + 0.6); const press = c !== undefined && t - c < 0.14 ? 0.86 : 1; const r = c !== undefined ? (t - c) / 0.6 : 1;
  return <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    {c !== undefined ? <circle cx={x} cy={y} r={10 + 70 * r} fill="none" stroke={GOLD} strokeWidth={6} opacity={1 - r} /> : null}
    <g transform={`translate(${x},${y}) scale(${2.4 * press})`} opacity={ease((t - keys[0][0] + 0.2) / 0.3)}>
      <path d="M0 0 L0 34 L9 26 L15 40 L21 37 L15 24 L27 24 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" style={{ filter: "drop-shadow(4px 6px 4px rgba(0,0,0,0.45))" }} />
    </g>
  </svg>;
};
/** a number that counts from a to b between t0 and t1 */
export const count = (t: number, t0: number, t1: number, a: number, b: number, dec = 0) => { const v = a + (b - a) * ease((t - t0) / Math.max(0.01, t1 - t0)); return dec ? v.toFixed(dec) : String(Math.round(v)); };
export const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 48, color = INK, style }) =>
  <div style={{ fontFamily: F, fontSize: size, color, lineHeight: 1.05, ...style }}>{children}</div>;
/** a small "chip" tag at the top of a card */
export const Chip: React.FC<{ text: string; color?: string; t?: number; at?: number }> = ({ text, color = INK, t = 9, at = 0 }) =>
  <div style={{ display: "inline-block", background: color, color: color === INK ? CREAM : INK, fontFamily: F, fontSize: 30, padding: "6px 18px 8px", borderRadius: 10, letterSpacing: 1.5, opacity: ease((t - at) / 0.3), transform: `translateY(${(1 - ease((t - at) / 0.3)) * 14}px)` }}>{text}</div>;

// ------------------------------------------------------------------ the scenes

/** a heart monitor app: beating then flat ("stop"), or flat then beating again ("back") */
export const mdMonitor = (mode: "stop" | "back", dur = 4) => (t: number) => {
  const alive = (u: number) => (mode === "stop" ? u < dur * 0.5 : u > dur * 0.4);
  const beat = (u: number) => { const p = (u * 1.2) % 1; return p < 0.05 ? -Math.sin((p / 0.05) * Math.PI) * 0.12 : p < 0.09 ? Math.sin(((p - 0.05) / 0.04) * Math.PI) : p < 0.13 ? -Math.sin(((p - 0.09) / 0.04) * Math.PI) * 0.35 : p > 0.3 && p < 0.42 ? -Math.sin(((p - 0.3) / 0.12) * Math.PI) * 0.18 : 0; };
  const W = 1100, H = 380, span = 3.2; const head = t;
  let d = ""; for (let x = 0; x <= W; x += 5) { const u = head - span + (x / W) * span; if (u < 0) continue; const y = H / 2 - (alive(u) ? beat(u) * 150 : 0); d += (d ? " L" : "M") + x + " " + y.toFixed(1); }
  const on = alive(t); const bpm = on ? (mode === "back" ? 41 : 38) : 0;
  return <MdStage t={t} dur={dur} glow={on ? TEAL : RED} bg="#081010">
    <Face bg="#06120e" style={{ borderColor: "#0a0d0d" }}>
      <div style={{ position: "absolute", left: 46, top: 36 }}><Chip text={mode === "stop" ? "HEART MONITOR · LIVE" : "HOURS LATER · LIVE"} color={on ? TEAL : RED} t={t} at={0.3} /></div>
      <div style={{ position: "absolute", right: 56, top: 26, textAlign: "right" }}>
        <Label size={150} color={on ? TEAL : RED}>{bpm}</Label><Label size={40} color={on ? TEAL : RED}>BPM</Label></div>
      <svg width={W} height={H} style={{ position: "absolute", left: 60, top: 240 }}>
        {Array.from({ length: 23 }, (_, i) => <line key={i} x1={i * 50} y1={0} x2={i * 50} y2={H} stroke="rgba(90,242,160,0.10)" strokeWidth={2} />)}
        <path d={d} fill="none" stroke={on ? TEAL : RED} strokeWidth={8} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${on ? TEAL : RED})` }} />
      </svg>
      {!on ? <div style={{ position: "absolute", left: 60, bottom: 40 }}><Label size={58} color={RED}>{mode === "stop" ? "NO HEARTBEAT" : "WAITING…"}</Label></div> : null}
    </Face>
  </MdStage>;
};
/** a body-temperature gauge falling from 37 to 13.7 °C, with the normal mark */
export const mdThermo = (dur = 7.5) => (t: number) => {
  const v = 37 - (37 - 13.7) * ease((t - 0.7) / 3.2); const pct = (v - 10) / 30;
  return <MdStage t={t} dur={dur} glow="#3a86b8">
    <Face>
      <div style={{ position: "absolute", left: 60, top: 50 }}><Chip text="BODY TEMPERATURE" t={t} at={0.3} /></div>
      <div style={{ position: "absolute", left: 60, top: 150 }}><Label size={230} color={v < 20 ? "#2a6ab0" : RED}>{v.toFixed(1)}°C</Label></div>
      <div style={{ position: "absolute", left: 66, top: 420, opacity: ease((t - 4.2) / 0.4) }}><Label size={52}>A HEALTHY BODY: ABOUT 37°C</Label><Label size={40} color="#5a4a3a" style={{ marginTop: 12 }}>THE LOWEST AN ADULT HAD EVER SURVIVED</Label></div>
      <div style={{ position: "absolute", right: 120, top: 70, width: 90, height: 500, borderRadius: 45, border: `7px solid ${INK}`, background: "#fff", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${pct * 100}%`, background: `linear-gradient(${RED}, ${v < 20 ? "#3a86b8" : RED})` }} />
        <div style={{ position: "absolute", left: -8, right: -8, bottom: `${((37 - 10) / 30) * 100}%`, borderTop: `6px dashed ${INK}` }} />
      </div>
      <div style={{ position: "absolute", right: 100, top: 545, width: 130, height: 130, borderRadius: 65, background: v < 20 ? "#3a86b8" : RED, border: `7px solid ${INK}` }} />
    </Face>
  </MdStage>;
};
/** body heat falls, and the brain's need for oxygen falls with it */
export const mdCold = (dur = 5) => (t: number) => {
  const k = ease((t - 0.5) / 2.6);
  const bar = (label: string, v: number, c: string, x: number) => <div style={{ position: "absolute", left: x, top: 150, width: 300 }}>
    <Label size={44}>{label}</Label>
    <div style={{ marginTop: 16, height: 300, border: `7px solid ${INK}`, borderRadius: 18, background: "#fff", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${v * 100}%`, background: c }} /></div>
    <Label size={64} style={{ marginTop: 10 }}>{Math.round(v * 100)}%</Label></div>;
  return <MdStage t={t} dur={dur} glow="#3a86b8">
    <Face>
      <div style={{ position: "absolute", left: 60, top: 46 }}><Chip text="WHY THE COLD SAVED HER" t={t} at={0.2} /></div>
      {bar("BODY HEAT", 1 - 0.63 * k, RED, 90)}{bar("BRAIN'S OXYGEN NEED", 1 - 0.88 * k, "#3a86b8", 470)}
      <div style={{ position: "absolute", right: 70, top: 200, width: 330, opacity: ease((t - 2.8) / 0.4), transform: `translateX(${(1 - ease((t - 2.8) / 0.4)) * 40}px)` }}>
        <Label size={60}>COLD BODY</Label><Label size={60} color="#3a86b8">=</Label><Label size={60}>A BRAIN THAT NEEDS ALMOST NO OXYGEN</Label></div>
    </Face>
  </MdStage>;
};
/** the 2009 recognition: the cursor ticks both bombs, then the stamp lands */
export const mdCert = (dur = 9) => (t: number) => {
  const tick = (at: number) => { const k = ease((t - at) / 0.35); return <svg width={70} height={70} style={{ position: "absolute", right: 0, top: -8 }}><rect x={6} y={6} width={58} height={58} fill="#fff" stroke={INK} strokeWidth={6} /><path d="M16 36 L30 50 L60 12" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={80} strokeDashoffset={80 * (1 - k)} /></svg>; };
  const stamp = back((t - 3.2) / 0.35);
  return <MdStage t={t} dur={dur} glow={GOLD}>
    <Face>
      <div style={{ position: "absolute", left: 70, top: 50 }}><Chip text="OFFICIAL RECORD · 2009" t={t} at={0.3} /></div>
      <div style={{ position: "absolute", left: 70, top: 130 }}><Label size={96}>SURVIVOR OF BOTH BOMBS</Label></div>
      {[["HIROSHIMA · 6 AUG 1945", 1.0], ["NAGASAKI · 9 AUG 1945", 2.0]].map(([txt, at], i) =>
        <div key={i} style={{ position: "absolute", left: 76, top: 300 + i * 110, width: 760 }}><Label size={64}>{txt}</Label>{tick(at as number)}</div>)}
      <div style={{ position: "absolute", right: 70, bottom: 70, transform: `rotate(-12deg) scale(${t > 3.2 ? 2.2 - 1.2 * stamp : 0})`, opacity: t > 3.2 ? 1 : 0, border: `9px solid ${RED}`, borderRadius: 16, padding: "14px 26px", color: RED, fontFamily: F, fontSize: 54, textAlign: "center", lineHeight: 1.05 }}>THE ONLY<br />PERSON EVER</div>
      <div style={{ position: "absolute", left: 76, bottom: 60, opacity: ease((t - 4.3) / 0.4) }}><Label size={50} color="#5a4a3a">1945 → 2009: {count(t, 4.3, 5.6, 0, 64)} YEARS TO MAKE IT OFFICIAL</Label></div>
    </Face>
    <Cursor t={t} keys={[[0.4, 1500, 960], [1.0, 1185, 545], [1.9, 1185, 655], [2.6, 1300, 800]]} clicks={[1.0, 2.0]} />
  </MdStage>;
};
/** two cities, the same man about 3 km away both times */
export const mdTwoCities = (dur = 3.4) => (t: number) => {
  const city = (name: string, date: string, at: number) => { const k = ease((t - at) / 0.4); return <div style={{ width: 520, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, textAlign: "center" }}>
    <Label size={70}>{name}</Label><Label size={38} color={RED}>{date}</Label>
    <svg width={420} height={420} style={{ marginTop: 10 }}><circle cx={210} cy={210} r={180 * k} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="20 14" />
      <circle cx={210} cy={210} r={20} fill={RED} /><line x1={210} y1={210} x2={210 + 127 * k} y2={210 - 127 * k} stroke={INK} strokeWidth={6} />
      <circle cx={210 + 127 * k} cy={210 - 127 * k} r={24} fill={INK} /><text x={250} y={180} fontFamily="Anton" fontSize={50} fill={INK}>3 KM</text></svg></div>; };
  return <MdStage t={t} dur={dur} glow={RED}>
    <Face><div style={{ display: "flex", justifyContent: "space-around", paddingTop: 40 }}>{city("HIROSHIMA", "6 AUGUST", 0.2)}{city("NAGASAKI", "9 AUGUST", 0.9)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", opacity: ease((t - 1.8) / 0.4) }}><Label size={48}>THE SAME MAN. ABOUT 3 KM AWAY. TWICE.</Label></div></Face>
  </MdStage>;
};
/** the countdown board: seven tiles flip in, the cursor clicks number 1 */
export const mdBoard = (dur = 7) => (t: number) => <MdStage t={t} dur={dur} glow={GOLD} w={1500} h={560} tilt={0.7}>
  <Face bg="#131823" style={{ borderColor: INK }}>
    <div style={{ position: "absolute", left: 50, top: 40 }}><Chip text="THE COUNTDOWN" color={GOLD} t={t} at={0.2} /></div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 150, display: "flex", justifyContent: "space-between" }}>
      {Array.from({ length: 7 }, (_, i) => { const k = back((t - 0.5 - i * 0.25) / 0.4); const sel = i === 6 && t > 4.2;
        return <div key={i} style={{ width: 170, height: 250, background: sel ? GOLD : CREAM, border: `7px solid ${INK}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", transform: `scaleY(${Math.max(0, k)}) translateY(${sel ? -14 : 0}px)`, boxShadow: sel ? `0 0 50px ${GOLD}` : `10px 10px 0 ${INK}` }}>
          <Label size={170}>{7 - i}</Label></div>; })}
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, opacity: ease((t - 4.5) / 0.4) }}><Label size={44} color={GOLD}>NUMBER ONE TOOK 64 YEARS TO MAKE OFFICIAL</Label></div>
  </Face>
  <Cursor t={t} keys={[[2.6, 1500, 980], [4.1, 1555, 560], [6.0, 1530, 600]]} clicks={[4.2]} />
</MdStage>;
/** 92 seats, one survivor */
export const mdSeats = (dur = 5) => (t: number) => {
  const shown = Math.floor(92 * ease((t - 0.3) / 1.6)); const gold = 37;
  return <MdStage t={t} dur={dur} glow={GOLD}>
    <Face bg="#131823">
      <div style={{ position: "absolute", left: 50, top: 40 }}><Chip text="LANSA FLIGHT 508 · 24 DEC 1971" color={GOLD} t={t} at={0.2} /></div>
      <div style={{ position: "absolute", left: 60, top: 130, width: 700, display: "grid", gridTemplateColumns: "repeat(12, 50px)", gap: 8 }}>
        {Array.from({ length: 92 }, (_, i) => { const g = i === gold && t > 2.2; return <div key={i} style={{ width: 50, height: 50, borderRadius: 10, border: `4px solid ${INK}`, background: i >= shown ? "transparent" : g ? GOLD : "#3a4252", opacity: i >= shown ? 0.15 : 1, boxShadow: g ? `0 0 30px ${GOLD}` : "none", transform: `scale(${g ? 1.15 : 1})` }} />; })}
      </div>
      <div style={{ position: "absolute", right: 70, top: 170, width: 400, textAlign: "right" }}>
        <Label size={60} color={CREAM}>{count(t, 0.3, 1.9, 0, 92)} ON BOARD</Label>
        <div style={{ opacity: ease((t - 2.3) / 0.4) }}><Label size={190} color={GOLD}>1</Label><Label size={60} color={CREAM}>SURVIVED</Label></div></div>
    </Face>
    <Cursor t={t} keys={[[1.4, 1500, 960], [2.2, 744, 383], [3.6, 860, 470]]} clicks={[2.2]} />
  </MdStage>;
};
/** her father's rule: small streams lead to a big river, and rivers lead to people */
export const mdRule = (dur = 4.8) => (t: number) => {
  const node = (txt: string, at: number, x: number, c: string) => { const k = back((t - at) / 0.4); return <div style={{ position: "absolute", left: x, top: 260, width: 290, height: 190, borderRadius: 22, background: c, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", transform: `scale(${Math.max(0, k)})`, boxShadow: `10px 10px 0 ${INK}` }}><Label size={52}>{txt}</Label></div>; };
  const arrow = (at: number, x: number) => <svg width={110} height={60} style={{ position: "absolute", left: x, top: 325, opacity: ease((t - at) / 0.3) }}><path d={`M5 30 L${5 + 85 * ease((t - at) / 0.4)} 30`} stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M78 12 L100 30 L78 48" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={ease((t - at - 0.3) / 0.2)} /></svg>;
  return <MdStage t={t} dur={dur} glow="#5aa0f2">
    <Face>
      <div style={{ position: "absolute", left: 60, top: 50 }}><Chip text="HER FATHER'S RULE" t={t} at={0.2} /></div>
      {node("SMALL STREAMS", 0.4, 60, "#bfe0ea")}{arrow(1.0, 372)}{node("A BIG RIVER", 1.3, 470, "#7fb8cc")}{arrow(1.9, 782)}{node("PEOPLE", 2.2, 880, GOLD)}
      <div style={{ position: "absolute", left: 70, bottom: 50, opacity: ease((t - 2.8) / 0.4) }}><Label size={46} color="#5a4a3a">FOLLOW THE WATER DOWNHILL</Label></div>
    </Face>
  </MdStage>;
};
/** the closing question: a vote card, the cursor picks one */
export const mdPoll = (names: string[], dur = 4.4) => (t: number) => {
  const pct = [11, 14, 9, 17, 10, 22, 17];
  return <MdStage t={t} dur={dur} glow={GOLD} w={1100} h={820}>
    <Face>
      <div style={{ position: "absolute", left: 50, top: 40 }}><Chip text="YOUR VOTE" t={t} at={0.2} /></div>
      <div style={{ position: "absolute", left: 50, top: 110 }}><Label size={68}>WHO HAD IT HARDEST?</Label></div>
      {names.map((n, i) => { const k = ease((t - 0.5 - i * 0.12) / 0.35); const w = ease((t - 2.4) / 0.9) * pct[i];
        return <div key={n} style={{ position: "absolute", left: 50, right: 50, top: 205 + i * 76, height: 64, border: `5px solid ${INK}`, borderRadius: 14, opacity: k, transform: `translateX(${(1 - k) * 40}px)`, background: "#fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w * 3}%`, background: i === 5 ? GOLD : "#d8d0bc" }} />
          <div style={{ position: "absolute", left: 20, top: 6 }}><Label size={42}>#{7 - i} {n}</Label></div>
          <div style={{ position: "absolute", right: 20, top: 6, opacity: ease((t - 2.4) / 0.4) }}><Label size={42}>{Math.round(w)}%</Label></div></div>; })}
      <div style={{ position: "absolute", left: 50, bottom: 22, opacity: ease((t - 2.8) / 0.4) }}><Label size={38} color={RED}>TELL US IN THE COMMENTS</Label></div>
    </Face>
    <Cursor t={t} keys={[[1.2, 1600, 1000], [2.2, 1150, 666], [3.4, 1250, 720]]} clicks={[2.3]} />
  </MdStage>;
};
/** a plain dark stage for the end card to play over */
export const mdEndStage = (dur = 9) => (t: number) => <AbsoluteFill style={{ background: "#0d1016" }}>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 45% at 50% 45%, ${GOLD}30, transparent 70%)` }} />
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(150,170,210,0.22) 2px, transparent 2.5px)", backgroundSize: "44px 44px", backgroundPosition: `${-t * 6}px ${-t * 3}px` }} />
  <AbsoluteFill style={{ opacity: dur * 0 }} />
</AbsoluteFill>;
