// Episode 2 motion design: small overlays (chips, stamps, body diagrams) and full-screen cards for the numbers that need
// explaining (altitude meters, the strike counter, the watch, the records, the roster, the GPS trace, the book, 27 of 28).
// Same inks and stage as the channel (src/w/md.tsx). Laid out at 1920x1080; T = episode seconds, t = seconds into a card.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CREAM, GOLD, INK, RED, TEAL, ease, back, count, MdStage, Face, Cursor } from "../w/md";

const F = "Anton, sans-serif";
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const L: React.FC<{ s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 48, c = INK, children, style }) =>
  <div style={{ fontFamily: F, fontSize: s, color: c, lineHeight: 1.05, letterSpacing: 1, ...style }}>{children}</div>;

// ---------------------------------------------------------------- overlays (episode time T)
export const Chip: React.FC<{ T: number; a: number; b: number; text: string; color?: string; x?: number; y?: number }> = ({ T, a, b, text, color = GOLD, x = 90, y = 80 }) => {
  if (T < a || T > b) return null; const k = ease((T - a) / 0.3); const o = cl01((b - T) / 0.2);
  return <div style={{ position: "absolute", left: x, top: y, background: color, color: INK, fontFamily: F, fontSize: 40, padding: "6px 22px 10px", border: `5px solid ${INK}`, borderRadius: 12, boxShadow: `8px 8px 0 ${INK}`, opacity: k * o, transform: `translateY(${(1 - k) * 20}px)`, letterSpacing: 2 }}>{text}</div>;
};
/** a big word that lands like a stamp, then a line that wipes in under it */
export const Stamp: React.FC<{ T: number; a: number; b: number; text: string; sub?: string; color?: string; y?: "top" | "bottom" | "middle"; size?: number }> = ({ T, a, b, text, sub, color = GOLD, y = "bottom", size = 170 }) => {
  if (T < a || T > b) return null; const t = T - a; const k = Math.min(1, t / 0.25); const s = t < 0.25 ? 2.4 - 1.4 * ease(k) : 1 + 0.03 * Math.exp(-(t - 0.25) * 8) * Math.sin((t - 0.25) * 40);
  const w = ease((t - 0.7) / 0.6); const fade = cl01((b - T) / 0.4);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: y === "bottom" ? "flex-end" : y === "top" ? "flex-start" : "center", padding: "110px 0", opacity: fade }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 75% 42% at 50% ${y === "bottom" ? 78 : y === "top" ? 22 : 50}%, rgba(10,13,13,${0.55 * k}), transparent 75%)` }} />
    <div style={{ fontFamily: F, fontSize: size, color, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${INK}`, transform: `scale(${s}) rotate(-4deg)`, opacity: k, lineHeight: 1, textAlign: "center" }}>{text}</div>
    {sub ? <div style={{ marginTop: 34, background: CREAM, border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, padding: "12px 40px 16px", fontFamily: F, fontSize: 60, color: INK, clipPath: `inset(0 ${100 - w * 100}% 0 0)` }}>{sub}</div> : null}
  </AbsoluteFill>;
};
/** a floating card with a body outline and marks: a spreading bruise, a burn line down a leg, breaks (X), a head mark */
export type Mark = { kind: "bruise" | "line" | "x" | "ring"; x: number; y: number; x2?: number; y2?: number; at?: number };
export const BodyCard: React.FC<{ T: number; a: number; b: number; title: string; foot: string; marks: Mark[]; side?: "left" | "right" }> = ({ T, a, b, title, foot, marks, side = "right" }) => {
  if (T < a || T > b) return null; const t = T - a; const k = ease(t / 0.6); const out = cl01((b - T) / 0.25);
  return <div style={{ position: "absolute", [side]: 90, top: 150, width: 420, height: 640, opacity: k * out } as React.CSSProperties}>
    <div style={{ width: "100%", height: "100%", background: CREAM, border: `6px solid ${INK}`, borderRadius: 26, boxShadow: `0 40px 80px rgba(0,0,0,0.5), 12px 12px 0 ${INK}`, transform: `perspective(1200px) rotateY(${(1 - k) * (side === "right" ? -25 : 25)}deg) scale(${0.85 + 0.15 * back(t / 0.6)})`, overflow: "hidden" }}>
      <div style={{ fontFamily: F, fontSize: 40, color: INK, padding: "16px 26px 0" }}>{title}</div>
      <svg viewBox="0 0 200 300" width={400} height={540} style={{ position: "absolute", left: 4, top: 80 }}>
        <defs><radialGradient id="brz"><stop offset="0%" stopColor="#5b2a7a" stopOpacity="0.95" /><stop offset="60%" stopColor="#7a3a8a" stopOpacity="0.6" /><stop offset="100%" stopColor="#7a3a8a" stopOpacity="0" /></radialGradient></defs>
        <circle cx="100" cy="34" r="20" fill="#e9dcc8" stroke={INK} strokeWidth="4" />
        <path d="M70 62 Q100 54 130 62 L138 150 Q140 170 132 182 L128 286 L108 286 L102 196 L98 196 L92 286 L72 286 L68 182 Q60 170 62 150 Z" fill="#e9dcc8" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M70 66 L46 150 L56 154 L76 92 M130 66 L154 150 L144 154 L124 92" fill="#e9dcc8" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        {marks.map((m, i) => { const sp = ease((t - (m.at ?? 0.7)) / 1.6); if (sp <= 0) return null;
          if (m.kind === "bruise") return <ellipse key={i} cx={m.x} cy={m.y} rx={4 + 26 * sp} ry={6 + 40 * sp} fill="url(#brz)" />;
          if (m.kind === "line") return <path key={i} d={`M${m.x} ${m.y} L${m.x + 4} ${m.y + (m.y2! - m.y) * 0.3} L${m.x - 3} ${m.y + (m.y2! - m.y) * 0.6} L${m.x2} ${m.y2}`} fill="none" stroke={RED} strokeWidth={5} strokeDasharray={300} strokeDashoffset={300 * (1 - sp)} strokeLinecap="round" />;
          if (m.kind === "x") return <g key={i} transform={`translate(${m.x} ${m.y}) scale(${back(sp)})`}><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={RED} strokeWidth={6} strokeLinecap="round" /></g>;
          return <circle key={i} cx={m.x} cy={m.y} r={6 + 10 * sp} fill="none" stroke={RED} strokeWidth={4} />; })}
      </svg>
      <div style={{ position: "absolute", bottom: 18, left: 26, right: 26, fontFamily: F, fontSize: 30, color: "#5a2a1a", opacity: ease((t - 1.2) / 0.5) }}>{foot}</div>
    </div>
  </div>;
};

// ---------------------------------------------------------------- full-screen cards (t = seconds into the card)
/** the episode title: three words land one by one over a stormy glow */
export const mdTitle = (dur: number) => (t: number) => {
  const words = ["THE SKY", "TRIED TO", "KILL THEM"]; const sub = ease((t - 2.2) / 0.5);
  return <MdStage t={t} dur={dur} glow="#6a8cff" w={1500} h={640} tilt={0.6}>
    <Face bg="#101522" style={{ borderColor: INK }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
        {words.map((w, i) => { const k = back((t - 0.25 - i * 0.45) / 0.35); return <L key={i} s={150} c={i === 2 ? GOLD : CREAM} style={{ transform: `scale(${k})`, opacity: cl01(k * 3), WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${INK}` }}>{w}</L>; })}
        <L s={48} c="#9fb0d0" style={{ opacity: sub, marginTop: 20, letterSpacing: 6 }}>7 TRUE STORIES · COUNTING DOWN</L>
      </AbsoluteFill>
    </Face>
  </MdStage>;
};
/** a vertical altitude meter that climbs (or falls) through labelled marks */
export const mdMeter = (o: { dur: number; title: string; from: number; to: number; max: number; unit: string; marks: [number, string][]; t0?: number; t1?: number; color?: string; sub?: string }) => (t: number) => {
  const v = Number(count(t, o.t0 ?? 0.5, o.t1 ?? o.dur - 1, o.from, o.to)); const H = 760, y = (x: number) => 860 - (x / o.max) * H;
  return <MdStage t={t} dur={o.dur} glow={o.color ?? TEAL} w={1500} h={900} tilt={0.5}>
    <Face bg="#0f1420" style={{ borderColor: INK }}>
      <div style={{ position: "absolute", left: 60, top: 40 }}><L s={64} c={CREAM}>{o.title}</L>{o.sub ? <L s={34} c="#8fa0bf" style={{ marginTop: 6 }}>{o.sub}</L> : null}</div>
      <svg width={1500} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={700} y={y(o.max)} width={60} height={H} rx={30} fill="#1d2536" stroke={CREAM} strokeWidth={4} />
        <rect x={706} y={y(v)} width={48} height={Math.max(0, 860 - y(v))} rx={24} fill={o.color ?? TEAL} />
        {o.marks.map(([m, lab], i) => { const on = v >= m; return <g key={i} opacity={0.35 + 0.65 * (on ? 1 : 0)}>
          <line x1={640} x2={820} y1={y(m)} y2={y(m)} stroke={on ? GOLD : CREAM} strokeWidth={4} strokeDasharray="12 8" />
          <text x={850} y={y(m) + 14} fontFamily={F} fontSize={40} fill={on ? GOLD : CREAM}>{lab}</text></g>; })}
        <g transform={`translate(560 ${y(v)})`}><rect x={-230} y={-44} width={260} height={88} rx={14} fill={CREAM} stroke={INK} strokeWidth={5} />
          <text x={-100} y={18} textAnchor="middle" fontFamily={F} fontSize={56} fill={INK}>{Number(v).toLocaleString("en-US")} {o.unit}</text></g>
      </svg>
    </Face>
  </MdStage>;
};
/** the lightning counter: a big number clicks up 1..7, a bolt per strike, each with what he was doing */
export const mdStrikes = (o: { dur: number; at: number[]; where: string[] }) => (t: number) => {
  const n = o.at.filter((x) => t >= x).length; const last = o.at[Math.max(0, n - 1)] ?? 0; const pop = n ? back((t - last) / 0.3) : 0;
  return <MdStage t={t} dur={o.dur} glow={GOLD} w={1500} h={760} tilt={0.5}>
    <Face bg="#121626" style={{ borderColor: INK }}>
      <div style={{ position: "absolute", left: 70, top: 50 }}><L s={56} c="#9fb0d0">TIMES STRUCK BY LIGHTNING</L></div>
      <div style={{ position: "absolute", left: 70, top: 150, width: 420, height: 520, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <L s={460} c={GOLD} style={{ transform: `scale(${0.8 + 0.2 * pop})`, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", textShadow: `14px 14px 0 ${INK}` }}>{n}</L></div>
      <div style={{ position: "absolute", left: 560, top: 150, width: 880 }}>
        {o.where.map((w, i) => { const k = ease((t - o.at[i]) / 0.3); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 76, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
          <svg width={44} height={60}><path d="M26 2 L6 34 L20 34 L14 58 L38 22 L24 22 L32 2 Z" fill={GOLD} stroke={INK} strokeWidth={3} /></svg><L s={46} c={CREAM}>{w}</L></div>; })}
      </div>
    </Face>
  </MdStage>;
};
/** odds card: "1 IN 15,000" for once, against his seven */
export const mdOdds = (dur: number) => (t: number) => {
  const dots = 300; const lit = Math.round(ease((t - 0.6) / 1.2) * 1);
  return <MdStage t={t} dur={dur} glow={RED} w={1500} h={760} tilt={0.5}>
    <Face>
      <div style={{ position: "absolute", left: 70, top: 50 }}><L s={56} c="#5a4a3a">CHANCE OF BEING STRUCK EVEN ONCE IN A LIFETIME</L></div>
      <div style={{ position: "absolute", left: 70, top: 140 }}><L s={190} c={INK}>1 IN {count(t, 0.4, 1.6, 1, 15000).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</L></div>
      <svg width={1360} height={260} style={{ position: "absolute", left: 70, top: 380 }}>{Array.from({ length: dots }, (_, i) => <circle key={i} cx={10 + (i % 50) * 27} cy={14 + Math.floor(i / 50) * 40} r={9} fill={i < lit ? RED : "#cbbfa6"} opacity={ease((t - 0.3 - i * 0.002) / 0.3)} />)}</svg>
      <div style={{ position: "absolute", right: 70, bottom: 50, opacity: ease((t - 2.4) / 0.4), transform: `scale(${back((t - 2.4) / 0.4)}) rotate(-5deg)`, border: `9px solid ${RED}`, padding: "6px 26px", borderRadius: 12 }}><L s={80} c={RED}>ROY: 7 TIMES</L></div>
    </Face>
  </MdStage>;
};
/** a generic world-record certificate (no brand): title, the record line, date, a seal that stamps in */
export const mdRecord = (o: { dur: number; head: string; line: string; value: string; foot: string; click?: boolean }) => (t: number) => {
  const st = back((t - 1.9) / 0.35);
  return <MdStage t={t} dur={o.dur} glow={GOLD} w={1440} h={820} tilt={0.6}>
    <Face style={{ background: "#f6f0de" }}>
      <div style={{ position: "absolute", inset: 26, border: `4px solid ${INK}`, borderRadius: 18 }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 70 }}>
        <L s={44} c="#7a6a4a" style={{ letterSpacing: 10 }}>{o.head}</L>
        <L s={92} style={{ marginTop: 26, textAlign: "center", maxWidth: 1200, opacity: ease((t - 0.4) / 0.4) }}>{o.line}</L>
        <L s={150} c={RED} style={{ marginTop: 20, opacity: ease((t - 0.9) / 0.3), transform: `scale(${back((t - 0.9) / 0.4)})` }}>{o.value}</L>
        <L s={40} c="#5a4a3a" style={{ marginTop: 18, opacity: ease((t - 1.4) / 0.4) }}>{o.foot}</L>
      </AbsoluteFill>
      <svg width={210} height={210} style={{ position: "absolute", right: 70, bottom: 50, transform: `scale(${t > 1.9 ? 2.2 - 1.2 * st : 0}) rotate(-14deg)` }}>
        <circle cx={105} cy={105} r={92} fill={GOLD} stroke={INK} strokeWidth={6} /><circle cx={105} cy={105} r={70} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" />
        <text x={105} y={98} textAnchor="middle" fontFamily={F} fontSize={34} fill={INK}>STILL</text><text x={105} y={138} textAnchor="middle" fontFamily={F} fontSize={34} fill={INK}>UNBEATEN</text></svg>
    </Face>
    {o.click ? <Cursor t={t} keys={[[0.3, 1500, 980], [1.6, 1380, 820]]} clicks={[1.9]} /> : null}
  </MdStage>;
};
/** the watch: 6:00 when he jumped, the hands spin round to 6:40 when he landed; bars compare 10 min with 40 min */
export const mdWatch = (dur: number) => (t: number) => {
  const m = Number(count(t, 0.8, 3.2, 0, 40)); const ang = (m / 60) * 360; const hr = 180 + (m / 60) * 30;
  const bar = (lab: string, v: number, at: number, c: string) => { const k = ease((t - at) / 0.8); return <div style={{ marginBottom: 34 }}><L s={42} c={CREAM}>{lab}</L>
    <div style={{ marginTop: 10, height: 56, width: 640 * (v / 40) * k, background: c, border: `5px solid ${INK}`, borderRadius: 12 }} /></div>; };
  return <MdStage t={t} dur={dur} glow="#7aa0ff" w={1500} h={800} tilt={0.5}>
    <Face bg="#101522" style={{ borderColor: INK }}>
      <svg width={600} height={600} style={{ position: "absolute", left: 80, top: 100 }}>
        <circle cx={300} cy={300} r={270} fill={CREAM} stroke={INK} strokeWidth={14} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={300 + Math.sin(a) * 230} y1={300 - Math.cos(a) * 230} x2={300 + Math.sin(a) * 255} y2={300 - Math.cos(a) * 255} stroke={INK} strokeWidth={8} />; })}
        <path d={`M300 300 L${300 + Math.sin(0) * 240} ${300 - 240} A240 240 0 ${ang > 180 ? 1 : 0} 1 ${300 + Math.sin((ang * Math.PI) / 180) * 240} ${300 - Math.cos((ang * Math.PI) / 180) * 240} Z`} fill={RED} opacity={0.35} />
        <line x1={300} y1={300} x2={300 + Math.sin((hr * Math.PI) / 180) * 140} y2={300 - Math.cos((hr * Math.PI) / 180) * 140} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <line x1={300} y1={300} x2={300 + Math.sin((ang * Math.PI) / 180) * 220} y2={300 - Math.cos((ang * Math.PI) / 180) * 220} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={300} cy={300} r={16} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: 760, top: 110 }}><L s={110} c={GOLD}>6:{String(Math.round(m)).padStart(2, "0")}</L><L s={36} c="#9fb0d0" style={{ marginTop: 4 }}>JUMPED AT 6:00 · LANDED AT 6:40</L></div>
      <div style={{ position: "absolute", left: 760, top: 360 }}>{bar("A NORMAL FALL: ABOUT 10 MIN", 10, 3.4, "#9fb0d0")}{bar("RANKIN: ABOUT 40 MIN", 40, 4.0, RED)}</div>
    </Face>
  </MdStage>;
};
/** the duty roster: two names that both say VESNA, a cursor circles the wrong one */
export const mdRoster = (dur: number) => (t: number) => {
  const rows: [string, string][] = [["FLIGHT 364 · COPENHAGEN", ""], ["CAPTAIN", "· · ·"], ["CABIN CREW", "VESNA"], ["", ""], ["ANOTHER FLIGHT", ""], ["CABIN CREW", "VESNA"]];
  const ring = ease((t - 2.0) / 0.6);
  return <MdStage t={t} dur={dur} glow={GOLD} w={1300} h={800} tilt={0.6}>
    <Face>
      <div style={{ position: "absolute", left: 70, top: 46 }}><L s={60}>CREW ROSTER · 26 JAN 1972</L></div>
      {rows.map(([a, b], i) => <div key={i} style={{ position: "absolute", left: 70, top: 160 + i * 96, width: 1150, display: "flex", justifyContent: "space-between", borderBottom: a ? `3px dashed #b9ad94` : "none", opacity: ease((t - 0.2 - i * 0.12) / 0.3) }}>
        <L s={50} c={i === 0 || i === 4 ? RED : INK}>{a}</L><L s={64}>{b}</L></div>)}
      <svg width={1300} height={800} style={{ position: "absolute", left: 0, top: 0 }}><ellipse cx={1080} cy={384} rx={150} ry={56} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={700} strokeDashoffset={700 * (1 - ring)} /></svg>
      <div style={{ position: "absolute", left: 70, bottom: 40, opacity: ease((t - 2.8) / 0.4) }}><L s={44} c="#5a2a1a">SAME FIRST NAME. THE WRONG FLIGHT.</L></div>
    </Face>
    <Cursor t={t} keys={[[0.5, 1500, 950], [1.9, 1450, 560]]} clicks={[2.0]} />
  </MdStage>;
};
/** the GPS trace: a line climbs straight up to 9,940 m, a frozen stretch, then comes back down */
export const mdGps = (dur: number) => (t: number) => {
  const pts = [[0, 600], [80, 650], [200, 3000], [300, 7000], [380, 9940], [620, 9500], [760, 6000], [900, 2500], [1100, 0]];
  const W = 1200, H = 560; const X = (x: number) => 100 + (x / 1100) * W, Y = (y: number) => 640 - (y / 10000) * H;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y)}`).join(" "); const k = ease((t - 0.4) / (dur - 1.6));
  return <MdStage t={t} dur={dur} glow={TEAL} w={1500} h={800} tilt={0.5}>
    <Face bg="#0d1a14" style={{ borderColor: INK }}>
      <div style={{ position: "absolute", left: 70, top: 40 }}><L s={60} c={TEAL}>GPS · EVERY METRE RECORDED</L></div>
      <svg width={1500} height={800} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 2500, 5000, 7500, 10000].map((y) => <g key={y}><line x1={100} x2={1300} y1={Y(y)} y2={Y(y)} stroke="#1f3a2e" strokeWidth={3} /><text x={1320} y={Y(y) + 12} fontFamily={F} fontSize={34} fill="#5fa080">{y.toLocaleString("en-US")} M</text></g>)}
        <line x1={100} x2={1300} y1={Y(8849)} y2={Y(8849)} stroke={GOLD} strokeWidth={4} strokeDasharray="14 10" /><text x={110} y={Y(8849) - 14} fontFamily={F} fontSize={34} fill={GOLD}>EVEREST 8,849 M</text>
        <path d={d} fill="none" stroke={TEAL} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </svg>
      <div style={{ position: "absolute", left: X(380) - 140, top: Y(9940) - 120, opacity: ease((t - dur * 0.45) / 0.4) }}><L s={52} c={CREAM}>9,940 M</L></div>
    </Face>
  </MdStage>;
};
/** a book cover lands on a desk */
export const mdBook = (dur: number) => (t: number) => <MdStage t={t} dur={dur} glow={GOLD} w={620} h={880} tilt={1.2}>
  <Face bg="#1b2a44" style={{ borderColor: INK }}>
    <svg width={620} height={880} style={{ position: "absolute" }}><path d="M330 120 L220 420 L300 420 L240 700 L430 340 L340 340 L400 120 Z" fill={GOLD} stroke={INK} strokeWidth={6} opacity={0.9} /></svg>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 60 }}><L s={78} c={CREAM} style={{ textAlign: "center", WebkitTextStroke: `4px ${INK}`, paintOrder: "stroke fill" }}>THE MAN<br />WHO RODE<br />THE THUNDER</L></AbsoluteFill>
    <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center" }}><L s={40} c="#c9d4ea">WILLIAM H. RANKIN</L></div>
  </Face>
</MdStage>;
/** 28 seats: 27 go dark one by one, one stays lit */
export const md27of28 = (dur: number) => (t: number) => {
  const dark = Math.floor(ease((t - 0.6) / 2.2) * 27);
  return <MdStage t={t} dur={dur} glow={RED} w={1500} h={760} tilt={0.5}>
    <Face bg="#111520" style={{ borderColor: INK }}>
      <div style={{ position: "absolute", left: 70, top: 44 }}><L s={60} c={CREAM}>28 PEOPLE ON BOARD</L></div>
      <div style={{ position: "absolute", left: 70, top: 160, display: "grid", gridTemplateColumns: "repeat(14, 86px)", gap: 14 }}>
        {Array.from({ length: 28 }, (_, i) => { const lit = i === 21 || i >= dark; return <svg key={i} width={86} height={150}>
          <circle cx={43} cy={30} r={22} fill={i === 21 ? GOLD : lit ? "#8b97b3" : "#2a3040"} stroke={INK} strokeWidth={4} />
          <rect x={18} y={58} width={50} height={80} rx={18} fill={i === 21 ? GOLD : lit ? "#8b97b3" : "#2a3040"} stroke={INK} strokeWidth={4} /></svg>; })}
      </div>
      <div style={{ position: "absolute", left: 70, bottom: 50, opacity: ease((t - 2.9) / 0.4) }}><L s={70} c={GOLD}>ONE SURVIVOR: VESNA</L></div>
    </Face>
  </MdStage>;
};
/** speed against time as he falls: the line stays high, the glass roof takes a bite out of it, then the floor */
export const mdGlass = (dur: number) => (t: number) => {
  const k = ease((t - 0.4) / (dur - 1.4)); const W = 1200; const pts = [[0, 0.95], [0.55, 0.95], [0.6, 0.55], [0.66, 0.5], [0.7, 0.05]];
  const X = (x: number) => 140 + x * W / 0.7, Y = (y: number) => 650 - y * 420;
  return <MdStage t={t} dur={dur} glow={TEAL} w={1500} h={800} tilt={0.5}>
    <Face>
      <div style={{ position: "absolute", left: 70, top: 44 }}><L s={60}>HOW FAST HE WAS FALLING</L></div>
      <svg width={1500} height={800} style={{ position: "absolute" }}>
        <line x1={140} x2={1360} y1={650} y2={650} stroke={INK} strokeWidth={5} /><line x1={140} x2={140} y1={200} y2={650} stroke={INK} strokeWidth={5} />
        <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y)}`).join(" ")} fill="none" stroke={RED} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        <rect x={X(0.57)} y={180} width={X(0.66) - X(0.57)} height={480} fill="#7fb4d8" opacity={0.35 * ease((t - dur * 0.5) / 0.4)} />
        <text x={X(0.57)} y={170} fontFamily={F} fontSize={40} fill={INK} opacity={ease((t - dur * 0.5) / 0.4)}>THE GLASS ROOF</text>
      </svg>
    </Face>
  </MdStage>;
};
/** the hospital ceiling: a blank white screen that slowly comes into focus */
export const mdWake = (dur: number) => (t: number) => {
  const k = ease((t - 0.8) / (dur - 1.2));
  return <AbsoluteFill style={{ background: "#f4f2ec" }}>
    <AbsoluteFill style={{ filter: `blur(${40 * (1 - k)}px)`, opacity: k }}>
      <AbsoluteFill style={{ background: "linear-gradient(#e8e6df, #cfd3d0)" }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 260 + i * 520, top: 300, width: 360, height: 120, background: "#fffdf2", border: `6px solid #9aa0a0`, borderRadius: 10, boxShadow: "0 0 80px #fff8d8" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 10, background: "#b8bcb8" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent ${40 + 30 * k}%, rgba(0,0,0,${0.5 * (1 - k)}) 100%)` }} />
    {(() => { // eyelids: a first flutter open, they sink shut again, then open properly
      const o = t < 0.45 ? 0.35 * ease(t / 0.45) : t < 0.8 ? 0.35 - 0.3 * ease((t - 0.45) / 0.35) : 0.05 + 0.95 * ease((t - 0.8) / 0.8); const g = 560 * (1 - o) + 30;
      return <><div style={{ position: "absolute", left: -200, right: -200, top: -400, height: 400 + g, background: "#0a0606", borderRadius: "0 0 50% 50%" }} />
        <div style={{ position: "absolute", left: -200, right: -200, bottom: -400, height: 400 + g, background: "#0a0606", borderRadius: "50% 50% 0 0" }} /></>; })()}
  </AbsoluteFill>;
};

/** the close: seven cards, the cursor drifts across them, "tell us in the comments" lands (no invented poll numbers) */
export const mdSurvive = (dur: number) => (t: number) => {
  const cards: [string, string][] = [["ANN", "A ROCK FROM SPACE"], ["ROY", "LIGHTNING ×7"], ["EWA", "INSIDE A STORM CLOUD"], ["WILLIAM", "40 MIN IN THE THUNDER"], ["NICHOLAS", "PINE TREES + SNOW"], ["ALAN", "A GLASS ROOF"], ["VESNA", "10,160 M"]];
  const hov = Math.min(6, Math.max(0, Math.floor((t - 1.0) / 0.32))); const ask = back((t - 3.4) / 0.4);
  return <MdStage t={t} dur={dur} glow={GOLD} w={1700} h={820} tilt={0.5}>
    <Face bg="#101522" style={{ borderColor: INK }}>
      <L s={92} c={CREAM} style={{ position: "absolute", top: 60, width: "100%", textAlign: "center", WebkitTextStroke: `4px ${INK}`, opacity: ease(t / 0.4) }}>WHICH ONE COULD YOU SURVIVE?</L>
      <div style={{ position: "absolute", top: 230, left: 50, right: 50, display: "flex", gap: 20 }}>
        {cards.map(([n, w], i) => { const k = back((t - 0.2 - i * 0.08) / 0.35); const on = t > 1.0 && hov === i && t < 3.4;
          return <div key={n} style={{ flex: 1, height: 360, background: on ? GOLD : CREAM, border: `6px solid ${INK}`, borderRadius: 20, boxShadow: `10px 10px 0 ${INK}`, transform: `translateY(${(1 - k) * 80 - (on ? 18 : 0)}px) rotate(${(i % 2 ? 1.5 : -1.5)}deg)`, opacity: cl01(k * 2), display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "26px 14px" }}>
            <L s={58} style={{ textAlign: "center" }}>#{7 - i}</L><L s={44} style={{ textAlign: "center" }}>{n}</L><L s={28} c="#5a2a1a" style={{ textAlign: "center" }}>{w}</L></div>; })}
      </div>
      <div style={{ position: "absolute", bottom: 60, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ background: GOLD, border: `6px solid ${INK}`, borderRadius: 16, boxShadow: `10px 10px 0 ${INK}`, padding: "10px 44px 16px", transform: `scale(${ask})`, opacity: cl01(ask * 2) }}><L s={64}>TELL US IN THE COMMENTS</L></div>
      </div>
    </Face>
    <Cursor t={t} keys={[[0.9, 1500, 900], [1.2, 270, 460], [3.2, 1450, 460], [3.8, 1060, 900]]} clicks={[3.9]} />
  </MdStage>;
};
/** the performed end card: the logo lands, the name wipes in, the cursor clicks Subscribe */
export const EndCard2: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  if (T < a) return null; const t = T - a; const cl2 = (x: number) => cl01(x);
  const bg = cl2(t / 0.5) * 0.82; const logo = ease((t - 0.2) / 0.5); const wipe = cl2((t - 0.7) / 0.7) * 100; const btn = ease((t - 1.4) / 0.4);
  const m = ease((t - 2.0) / 0.9); const cx = 1500 + (1010 - 1500) * m, cy = 980 + (742 - 980) * m; const press = t > 3.0 && t < 3.2 ? 0.92 : 1; const done = t > 3.1; const ring = cl2((t - 3.05) / 0.55); const tease = ease((t - 3.8) / 0.5);
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: `rgba(8,10,14,${bg})` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34, marginTop: -60 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ width: 170, height: 170, borderRadius: 30, background: GOLD, border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 120, color: INK, transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)` }}>?</div>
        <div style={{ fontFamily: F, fontSize: 120, color: CREAM, WebkitTextStroke: `4px ${INK}`, clipPath: `inset(0 ${100 - wipe}% 0 0)`, letterSpacing: 2 }}>SCARY CURIOSITY</div>
      </div>
      <div style={{ position: "relative", transform: `scale(${btn * press})`, opacity: btn }}>
        <div style={{ background: done ? "#2a2e36" : "#d9342b", color: "#fff", fontFamily: F, fontSize: 64, padding: "16px 56px 20px", borderRadius: 16, border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}` }}>{done ? "SUBSCRIBED ✓" : "SUBSCRIBE"}</div>
        {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 400 * ring, height: 400 * ring, marginLeft: -200 * ring, marginTop: -200 * ring, borderRadius: "50%", border: `6px solid ${GOLD}`, opacity: 1 - ring }} /> : null}
      </div>
      <div style={{ fontFamily: F, fontSize: 54, color: GOLD, opacity: tease, transform: `translateY(${(1 - tease) * 30}px)` }}>MORE TRUE STORIES THAT SHOULD BE IMPOSSIBLE</div>
    </AbsoluteFill>
    {t > 1.9 ? <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${cx},${cy}) scale(${press === 1 ? 2.2 : 1.9})`}><path d="M0 0 L0 34 L9 26 L15 40 L21 37 L15 24 L27 24 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /></g></svg> : null}
  </AbsoluteFill>;
};
