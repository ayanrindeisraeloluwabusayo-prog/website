// 2D pop-up cards over the 3D shots (our own designs; no app logos). Each pops in with a small overshoot on its line.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const FONT = "Poppins, sans-serif";
export const GREEN = "#22c55e", YELLOW = "#FFE23B", RED = "#ef4444", INK = "#0b0b10";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0..1 with a little overshoot, starting at frame `at` */
export const pop = (f: number, at: number, len = 9) => {
  const t = interpolate(f, [at, at + len], [0, 1], clamp);
  return t === 0 ? 0 : 1 + Math.sin(t * Math.PI) * 0.12 * (1 - t) + (t < 1 ? -(1 - t) * 0.3 : 0);
};
const show = (f: number, at: number) => interpolate(f, [at, at + 5], [0, 1], clamp);
const cardBox: React.CSSProperties = { background: "#ffffff", borderRadius: 34, boxShadow: "0 24px 60px rgba(0,0,0,0.35)", fontFamily: FONT, color: INK };

/** Rounded pill: "DAY 3", "1 WEEK LATER" */
export const Pill: React.FC<{ text: string; at: number; bg?: string; color?: string; top?: number; size?: number }> = ({ text, at, bg = GREEN, color = "#fff", top = 230, size = 54 }) => {
  const f = useCurrentFrame(); const k = pop(f, at);
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: show(f, at) }}>
    <div style={{ background: bg, color, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: 2, padding: "16px 44px", borderRadius: 999,
      transform: `scale(${k}) rotate(-2deg)`, boxShadow: "0 14px 34px rgba(0,0,0,0.35)" }}>{text}</div></div>;
};

/** Green label badge (square corners), e.g. "THE MONEY PROBLEM" */
export const Badge: React.FC<{ text: string; at: number; top?: number; bg?: string }> = ({ text, at, top = 260, bg = GREEN }) => {
  const f = useCurrentFrame(); const w = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: bg, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 62, letterSpacing: 1, padding: "14px 50px", borderBottom: "8px solid rgba(255,255,255,0.85)",
      clipPath: `inset(0 ${(1 - w) * 50}% 0 ${(1 - w) * 50}%)` }}>{text}</div></div>;
};

/** Checklist card; each item ticks (ok) or crosses (bad) at its frame */
export const Checklist: React.FC<{ title?: string; items: { t: string; at: number; ok: boolean }[]; top?: number; at: number }> = ({ title, items, top = 300, at }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top, left: 120, right: 120, transform: `scale(${pop(f, at)})`, opacity: show(f, at) }}>
    <div style={{ ...cardBox, padding: "36px 44px" }}>
      {title ? <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 3, color: "#6b7280", marginBottom: 18 }}>{title}</div> : null}
      {items.map((it, i) => { const on = f >= it.at; return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, padding: "14px 0", opacity: f >= it.at - 6 ? 1 : 0.35 }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: on ? (it.ok ? GREEN : RED) : "#e5e7eb", color: "#fff", fontSize: 40, fontWeight: 800,
            display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? pop(f, it.at, 7) : 1})` }}>{on ? (it.ok ? "✓" : "✕") : ""}</div>
          <div style={{ fontSize: 50, fontWeight: 700, textDecoration: on && !it.ok ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 5 }}>{it.t}</div>
        </div>); })}
    </div></div>;
};

/** Our own phone mock (no real app UI). Screens: offline, transfer, music, nosongs, maps */
export const Phone: React.FC<{ at: number; screen: "offline" | "transfer" | "music" | "nosongs" | "maps" | "sad"; top?: number; tilt?: number }> = ({ at, screen, top = 260, tilt = -4 }) => {
  const f = useCurrentFrame(); const k = pop(f, at);
  const spin = (f * 9) % 360;
  const body: Record<string, React.ReactNode> = {
    offline: <><WifiOff /><div style={{ fontSize: 46, fontWeight: 800, marginTop: 30 }}>No internet</div><div style={{ fontSize: 30, color: "#6b7280", marginTop: 10 }}>connection</div></>,
    transfer: <><div style={{ width: 120, height: 120, borderRadius: 60, border: "12px solid #e5e7eb", borderTopColor: f > at + 30 ? RED : "#3a86ff", transform: `rotate(${f > at + 30 ? 0 : spin}deg)` }} />
      <div style={{ fontSize: 42, fontWeight: 800, marginTop: 30, color: f > at + 30 ? RED : INK }}>{f > at + 30 ? "Transfer failed" : "Sending…"}</div>
      <div style={{ fontSize: 28, color: "#6b7280", marginTop: 8 }}>{f > at + 30 ? "no connection" : "please wait"}</div></>,
    music: <><div style={{ fontSize: 130 }}>🎵</div><div style={{ fontSize: 44, fontWeight: 800, marginTop: 16 }}>Music player</div><div style={{ fontSize: 28, color: "#6b7280", marginTop: 8 }}>was here all along</div></>,
    nosongs: <><div style={{ fontSize: 150, fontWeight: 800, color: RED, lineHeight: 1 }}>0</div><div style={{ fontSize: 42, fontWeight: 800, marginTop: 16 }}>songs downloaded</div></>,
    maps: <><svg viewBox="0 0 200 200" style={{ width: 300, height: 300 }}><rect width="200" height="200" rx="24" fill="#e8f4e8" />
      {[40, 90, 140].map((v) => <g key={v}><rect x={v} y="0" width="14" height="200" fill="#ffffff" /><rect x="0" y={v} width="200" height="14" fill="#ffffff" /></g>)}
      <path d="M30 170 L47 97 L97 97 L147 47 L170 30" fill="none" stroke="#3a86ff" strokeWidth="8" strokeDasharray="12 10" opacity={f > at + 20 ? 0.15 : 1} />
      <circle cx="30" cy="170" r="10" fill="#3a86ff" /><text x="100" y="112" textAnchor="middle" fontSize="40" opacity={f > at + 20 ? 1 : 0}>?</text></svg>
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 14, color: f > at + 20 ? RED : INK }}>{f > at + 20 ? "No route found" : "Finding route…"}</div></>,
    sad: <><div style={{ width: 200, height: 200, borderRadius: 50, background: "linear-gradient(135deg,#111 0%,#2b2b2b 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120 }}>🥺</div>
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 24 }}>0 viewers online</div></>,
  };
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: show(f, at) }}>
    <div style={{ width: 460, height: 860, borderRadius: 70, background: "#16161d", padding: 22, transform: `scale(${k}) rotate(${tilt}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.45)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 52, background: "#ffffff", fontFamily: FONT, color: INK, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: 18, width: 120, height: 30, borderRadius: 15, background: "#16161d" }} />
        <div style={{ position: "absolute", top: 60, left: 40, right: 40, display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, color: "#6b7280" }}><span>07:02</span><span>{screen === "offline" || screen === "maps" || screen === "transfer" ? "No service ✕" : "▮▮▮"}</span></div>
        {body[screen]}
      </div></div></div>;
};
const WifiOff = () => <svg viewBox="0 0 100 100" style={{ width: 220, height: 220 }}>
  {[38, 26, 14].map((r, i) => <path key={i} d={`M${50 - r} ${70 - r * 0.55} Q50 ${70 - r * 1.45} ${50 + r} ${70 - r * 0.55}`} fill="none" stroke="#9ca3af" strokeWidth="7" strokeLinecap="round" />)}
  <circle cx="50" cy="74" r="6" fill="#9ca3af" /><line x1="18" y1="18" x2="82" y2="86" stroke={RED} strokeWidth="9" strokeLinecap="round" /></svg>;

/** Chat card: a family group with an unread counter; at `quietAt` the chat goes silent */
export const Chat: React.FC<{ at: number; countTo?: number; countAt?: number; quietAt: number; top?: number }> = ({ at, countTo = 47, countAt, quietAt, top = 250 }) => {
  const f = useCurrentFrame();
  const n = countAt ? Math.round(interpolate(f, [countAt, countAt + 30], [0, countTo], clamp)) : 0;
  const quiet = f >= quietAt;
  return <div style={{ position: "absolute", top, left: 110, right: 110, transform: `scale(${pop(f, at)})`, opacity: show(f, at) }}>
    <div style={{ ...cardBox, padding: "30px 36px", filter: quiet ? "grayscale(1)" : "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 90, height: 90, borderRadius: 45, background: "#ffd23f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>👨‍👩‍👧</div>
        <div style={{ flex: 1 }}><div style={{ fontSize: 44, fontWeight: 800 }}>Family Group</div><div style={{ fontSize: 28, color: "#6b7280" }}>{quiet ? "waiting for network…" : "Mum, Dad, Aunty + 9"}</div></div>
        {countAt ? <div style={{ minWidth: 90, height: 90, borderRadius: 45, background: GREEN, color: "#fff", fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 18px" }}>{n}</div> : null}
      </div>
      {["Good morning family 🌞", "Did you see this?", "Forward to 10 groups!!"].map((t, i) => (
        <div key={i} style={{ marginTop: 20, background: "#dcf8c6", borderRadius: 22, padding: "16px 24px", fontSize: 34, fontWeight: 600, opacity: quiet ? 0.25 : f >= at + 4 + i * 5 ? 1 : 0, width: "fit-content" }}>{t}</div>))}
      <div style={{ marginTop: 22, fontSize: 30, fontWeight: 700, color: quiet ? RED : "#9ca3af" }}>{quiet ? "✕  Messages not sent" : "typing…"}</div>
    </div></div>;
};

/** A big stamp that slams in */
export const Stamp: React.FC<{ text: string; at: number; top?: number; color?: string; rot?: number }> = ({ text, at, top = 1300, color = RED, rot = -8 }) => {
  const f = useCurrentFrame(); const s = interpolate(f, [at, at + 6], [2.2, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: f >= at ? 1 : 0 }}>
    <div style={{ border: `10px solid ${color}`, color, fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: "6px 34px", borderRadius: 18, transform: `scale(${s}) rotate(${rot}deg)`, background: "rgba(255,255,255,0.85)", letterSpacing: 2 }}>{text}</div></div>;
};

/** Speech bubble at a screen position */
export const Bubble: React.FC<{ text: string; at: number; x: number; y: number; blue?: boolean; size?: number }> = ({ text, at, x, y, blue, size = 46 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, at)})`, opacity: show(f, at) }}>
    <div style={{ background: blue ? "#3a86ff" : "#fff", color: blue ? "#fff" : INK, fontFamily: FONT, fontWeight: 800, fontSize: size, padding: "18px 34px", borderRadius: 40, whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(0,0,0,0.3)" }}>{text}</div></div>;
};

/** Seven-day calendar; days cross off one by one */
export const Week: React.FC<{ at: number; top?: number }> = ({ at, top = 280 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top, left: 90, right: 90, transform: `scale(${pop(f, at)})`, opacity: show(f, at) }}>
    <div style={{ ...cardBox, padding: "30px 30px 36px" }}>
      <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 3, color: "#6b7280", textAlign: "center", marginBottom: 22 }}>INTERNET STATUS</div>
      <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => { const on = f >= at + 6 + i * 4; return (
          <div key={i} style={{ width: 104, height: 130, borderRadius: 20, background: on ? "#fee2e2" : "#f3f4f6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 34, fontWeight: 800 }}>{d}</div><div style={{ fontSize: 46, fontWeight: 900, color: RED, opacity: on ? 1 : 0, transform: `scale(${on ? pop(f, at + 6 + i * 4, 6) : 0})` }}>✕</div></div>); })}
      </div></div></div>;
};

/** Small grid of generic app tiles that grey out one by one (names only in words, no logos) */
export const Tiles: React.FC<{ at: number; items: { t: string; c: string; e: string; off: number }[]; top?: number }> = ({ at, items, top = 300 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top, left: 110, right: 110, display: "flex", flexWrap: "wrap", gap: 36, justifyContent: "center", opacity: show(f, at) }}>
    {items.map((it, i) => { const off = f >= it.off; return (
      <div key={i} style={{ width: 380, height: 300, borderRadius: 40, background: off ? "#9ca3af" : it.c, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        transform: `scale(${pop(f, at + i * 3)})`, boxShadow: "0 18px 40px rgba(0,0,0,0.3)", position: "relative", fontFamily: FONT }}>
        <div style={{ fontSize: 110, filter: off ? "grayscale(1)" : "none" }}>{it.e}</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#fff", marginTop: 6 }}>{it.t}</div>
        {off ? <div style={{ position: "absolute", top: -18, right: -18, width: 76, height: 76, borderRadius: 38, background: RED, color: "#fff", fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, it.off, 6)})` }}>✕</div> : null}
      </div>); })}
  </div>;
};

/** Network map: a cloud in the middle, everyday things wired to it; wires snap at `snapAt` */
export const Web: React.FC<{ at: number; snapAt: number; top?: number }> = ({ at, snapAt, top = 250 }) => {
  const f = useCurrentFrame();
  const items = ["💳", "🗺️", "📺", "💬", "📧", "🎵", "🏫", "🛒"];
  return <div style={{ position: "absolute", top, left: 90, right: 90, height: 820, transform: `scale(${pop(f, at)})`, opacity: show(f, at) }}>
    <svg viewBox="0 0 900 820" style={{ position: "absolute", inset: 0 }}>
      {items.map((_, i) => { const a = (i / items.length) * Math.PI * 2 - Math.PI / 2; const x = 450 + Math.cos(a) * 330, y = 410 + Math.sin(a) * 330;
        const cut = f >= snapAt + i * 2; const k = cut ? 0.55 : 1;
        return <line key={i} x1={450 + Math.cos(a) * 110} y1={410 + Math.sin(a) * 110} x2={450 + (x - 450) * k} y2={410 + (y - 410) * k} stroke={cut ? RED : "#ffffff"} strokeWidth="10" strokeDasharray={cut ? "14 12" : "0"} strokeLinecap="round" />; })}
    </svg>
    <div style={{ position: "absolute", left: 340, top: 300, width: 220, height: 220, borderRadius: 110, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, boxShadow: "0 20px 50px rgba(0,0,0,0.35)", filter: f >= snapAt ? "grayscale(1)" : "none" }}>☁️</div>
    {items.map((e, i) => { const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
      return <div key={i} style={{ position: "absolute", left: 450 + Math.cos(a) * 330 - 70, top: 410 + Math.sin(a) * 330 - 70, width: 140, height: 140, borderRadius: 34, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 76, boxShadow: "0 14px 30px rgba(0,0,0,0.3)", transform: `scale(${pop(f, at + 4 + i * 2)})` }}>{e}</div>; })}
  </div>;
};

/** Cash: floating banknote stack card */
export const Cash: React.FC<{ at: number; top?: number }> = ({ at, top = 280 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: show(f, at) }}>
    <div style={{ position: "relative", width: 640, height: 330, transform: `scale(${pop(f, at)}) rotate(${-6 + Math.sin(f / 12) * 2}deg)` }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: i * 18, top: i * 16, width: 600, height: 290, borderRadius: 24, background: "#2f9e44", border: "8px solid #c3f0c8", boxShadow: "0 16px 34px rgba(0,0,0,0.3)",
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 130, color: "#e6ffe9" }}>{i === 2 ? "CASH" : ""}</div>)}
    </div></div>;
};

/** Full-frame darkening at the top so cards read on bright sets */
export const TopShade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 40%)" }} />;
