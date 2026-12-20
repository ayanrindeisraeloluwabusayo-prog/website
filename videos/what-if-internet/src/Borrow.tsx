// YouTube Short (1080x1920, 24 fps): "How to Escape That Friend Who Always Borrows Money", the owner's script word for word.
// Owner's rules (20 Dec 2026): the title card is fully on screen from frame 0 (it is the thumbnail), and there is no end card.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { BF_WORDS } from "./bfWords";
import { NgRoom, MarketStreet, YEL } from "./onePctSets";
import { Sign } from "./lawSets";
import { LondonStreet, LondonFlat, NetShop, Monastery, Summit, Bonfire, Thing, SaleTable } from "./bfSets";
import { NG_OUTLINE } from "./ngMap";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM, StageBG } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = BF_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const BF_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 48, BLACK = 10;
export const BF_FRAMES = BF_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string }> = ({ s, at, text, top = 260, bg = YEL }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- the friend and the monks ----------------
const FRIEND = "Big_Vegas";
const MONK = { robe: true, hat: "monk" as const };
const FMONK = { robe: true, robeK: 1.9 };

// ---------------- phone screens (2D, on the floating stage) ----------------
const NUMS = ["+234 803 555 0142", "+234 909 555 0177", "+234 701 555 0123", "+234 816 555 0190", "+234 813 555 0165"];
const Phone: React.FC<{ s: number; mode: "call" | "balance" | "numbers" | "blocked" | "delete" | "newcall"; stamp?: number[]; small?: boolean }> = ({ s, mode, stamp = [], small }) => {
  const g = useCurrentFrame() + s; const k = ease((g - s) / 14); const buzz = mode === "call" || mode === "newcall" ? 6 * Math.sin(g * 2.4) * (Math.floor(g / 10) % 2) : 0;
  const tilt = (1 - k) * 18;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    {!small && <StageBG glow={mode === "blocked" || mode === "delete" ? "#e5484d" : "#3b6cff"} />}
    <div style={{ position: "absolute", inset: 0, transform: small ? "scale(0.48)" : undefined, transformOrigin: "1010px 210px" }}>
    <div style={{ position: "absolute", left: 300, top: 190 + (1 - k) * 60, width: 480, height: 980, borderRadius: 64, background: "#121318", boxShadow: "0 60px 120px rgba(0,0,0,0.6), 0 0 0 6px #2a2d35 inset", transform: `perspective(1400px) rotateY(${tilt}deg) rotateZ(${buzz * 0.4}deg) translateX(${buzz}px)`, opacity: k, padding: 22 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 46, overflow: "hidden", background: mode === "balance" ? "#f4f6fa" : "#0f1726", fontFamily: FONT, color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", top: 14, left: "50%", width: 120, height: 30, marginLeft: -60, borderRadius: 20, background: "#000" }} />
        {(mode === "call" || mode === "newcall") && <div style={{ textAlign: "center", paddingTop: 170 }}>
          <div style={{ fontSize: 30, opacity: 0.7 }}>{mode === "newcall" ? "New number · incoming call" : "incoming call…"}</div>
          <div style={{ width: 170, height: 170, borderRadius: 100, background: "#e0a020", margin: "40px auto 24px", fontSize: 96, fontWeight: 900, lineHeight: "170px", color: "#111" }}>G</div>
          <div style={{ fontSize: 62, fontWeight: 900 }}>Guy</div><div style={{ fontSize: 30, color: YEL, marginTop: 8 }}>owes you ₦50,000</div>
          <div style={{ display: "flex", justifyContent: "space-around", marginTop: 220 }}>
            <div style={{ width: 120, height: 120, borderRadius: 70, background: "#e5484d", fontSize: 26, lineHeight: "120px" }}>Decline</div>
            <div style={{ width: 120, height: 120, borderRadius: 70, background: "#2fb37a", fontSize: 26, lineHeight: "120px" }}>Answer</div></div></div>}
        {mode === "balance" && (() => { const v = 12000 - (12000 - 3450.2) * ramp(g, s + 6, s + 34);
          return <div style={{ color: "#1c2230", padding: "90px 34px" }}><div style={{ fontSize: 34, fontWeight: 900, color: "#1e6bb8" }}>MYBANK</div>
            <div style={{ marginTop: 70, fontSize: 28, opacity: 0.6 }}>Available balance</div>
            <div style={{ fontSize: 76, fontWeight: 900, marginTop: 8, color: v < 5000 ? "#d52b1e" : "#1c2230" }}>₦{v.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            {["Transfer to Guy  −₦5,000", "Transfer to Guy  −₦2,000", "Transfer to Guy  −₦1,500"].map((t, i) => <div key={i} style={{ marginTop: i ? 18 : 70, fontSize: 26, padding: "20px 22px", borderRadius: 18, background: "#fff", boxShadow: "0 4px 14px rgba(0,0,0,0.08)", opacity: ramp(g, s + 10 + i * 6, s + 16 + i * 6) }}>{t}</div>)}</div>; })()}
        {(mode === "numbers" || mode === "blocked") && <div style={{ padding: "90px 26px" }}><div style={{ fontSize: 32, fontWeight: 900, marginBottom: 26 }}>Missed calls (47)</div>
          {NUMS.map((n, i) => { const t = mode === "numbers" ? ramp(g, s + 4 + i * 5, s + 9 + i * 5) : 1; const st = stamp[i] !== undefined && g >= stamp[i];
            return <div key={i} style={{ position: "relative", marginBottom: 18, padding: "22px 20px", borderRadius: 18, background: "#1c2840", fontSize: 30, opacity: t, transform: `translateX(${(1 - t) * 300}px)` }}>
              <span style={{ color: "#e5484d" }}>↙</span> {n}<div style={{ fontSize: 22, opacity: 0.6 }}>Nigeria · just now</div>
              {st && <div style={{ position: "absolute", right: 14, top: 22, border: "5px solid #e5484d", color: "#e5484d", fontWeight: 900, fontSize: 32, padding: "2px 12px", borderRadius: 10, transform: `rotate(-12deg) scale(${1 + 0.6 * Math.max(0, 1 - (g - stamp[i]) / 5)})`, background: "rgba(15,23,38,0.85)" }}>BLOCKED</div>}</div>; })}</div>}
        {mode === "delete" && (() => { const yes = g >= s + 16; const icons = ["#1877f2", "#e1306c", "#111", "#25d366", "#ff0050", "#1da1f2", "#ff4500", "#fffc00"];
          return <div style={{ padding: "90px 30px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>{icons.map((col, i) => { const fall = yes ? ramp(g, s + 18 + i * 2, s + 30 + i * 2) : 0;
              return <div key={i} style={{ height: 88, borderRadius: 22, background: col, transform: `translateY(${fall * 900}px) rotate(${fall * (i % 2 ? 60 : -60)}deg)` }} />; })}</div>
            <div style={{ marginTop: 120, background: "#1c2840", borderRadius: 26, padding: 30, textAlign: "center", opacity: yes ? 1 - ramp(g, s + 28, s + 34) : 1 }}>
              <div style={{ fontSize: 38, fontWeight: 900 }}>Delete all accounts?</div><div style={{ fontSize: 24, opacity: 0.7, margin: "10px 0 26px" }}>This can't be undone.</div>
              <div style={{ display: "flex", gap: 20 }}><div style={{ flex: 1, padding: 18, borderRadius: 16, background: "#2a3a58", fontSize: 28 }}>Cancel</div>
                <div style={{ flex: 1, padding: 18, borderRadius: 16, background: "#e5484d", fontSize: 28, fontWeight: 900, transform: `scale(${g >= s + 14 && g < s + 18 ? 0.9 : 1})` }}>YES</div></div></div></div>; })()}
      </div></div>
    </div>
  </AbsoluteFill>; };

// ---------------- maps (2D) ----------------
const ngPath = (() => { const xs = NG_OUTLINE.map(([lo]) => lo), ys = NG_OUTLINE.map(([, la]) => la); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = 300 / Math.max(x1 - x0, y1 - y0); return { d: NG_OUTLINE.map(([lo, la], i) => `${i ? "L" : "M"}${((lo - x0) * sc).toFixed(1)},${((y1 - la) * sc).toFixed(1)}`).join(" ") + "Z", lagos: [(3.38 - x0) * sc, (y1 - 6.52) * sc] }; })();
const MapCard: React.FC<{ s: number }> = ({ s }) => { const g = useCurrentFrame() + s; const k = ease((g - s - 4) / 12); const pin = ramp(g, s + 16, s + 24);
  return <div style={{ position: "absolute", left: 60, top: 300, width: 440, padding: 30, borderRadius: 30, background: "#f4efe2", boxShadow: "0 40px 90px rgba(0,0,0,0.45)", transform: `scale(${0.7 + 0.3 * k}) rotate(${(1 - k) * 8 - 2}deg)`, opacity: k }}>
    <svg width={380} height={330} viewBox="-20 -20 340 340"><path d={ngPath.d} fill="#cfe3c8" stroke="#1e6b3a" strokeWidth={4} />
      <g transform={`translate(${ngPath.lagos[0]},${ngPath.lagos[1] - 60 * (1 - pin)})`} opacity={pin}><circle r={12} fill="#e5484d" /><rect x={-4} y={0} width={8} height={26} fill="#e5484d" /></g></svg>
    <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#c8202a", opacity: pin }}>YOU ARE HERE</div></div>; };
// a simple world: Africa and Europe as soft shapes, Lagos and London as pins, a plane on a dashed curve
const WORLD = { lagos: [360, 990], london: [520, 560] };
const World: React.FC<{ s: number; mode: "fly" | "crack"; small?: boolean }> = ({ s, mode, small }) => { const g = useCurrentFrame() + s; const t = ramp(g, s + 6, s + 40);
  const P = (u: number) => { const [ax, ay] = WORLD.lagos, [bx, by] = WORLD.london; const cx = 820, cy = 860; const x = (1 - u) ** 2 * ax + 2 * (1 - u) * u * cx + u * u * bx, y = (1 - u) ** 2 * ay + 2 * (1 - u) * u * cy + u * u * by; return [x, y]; };
  const [px, py] = P(t); const [qx, qy] = P(Math.min(1, t + 0.02)); const ang = Math.atan2(qy - py, qx - px) * 180 / Math.PI;
  const cr = mode === "crack" ? ramp(g, s + 14, s + 30) : 0;
  const box = (x: React.ReactNode) => small ? <div style={{ position: "absolute", right: 40, top: 220, width: 432, height: 768, borderRadius: 28, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", border: "5px solid #fff", ...pop(g - s, 0, 8) }}><div style={{ width: 1080, height: 1920, transform: "scale(0.4)", transformOrigin: "0 0", position: "relative" }}>{x}</div></div> : x;
  return box(<AbsoluteFill style={{ background: "#1b4f7a" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.1) 2px, transparent 2.5px)", backgroundSize: "40px 40px" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", transform: `scale(${1.04 - 0.04 * t})`, transformOrigin: "50% 50%" }}>
      <path d="M300,880 C380,820 600,830 700,900 C760,980 760,1120 700,1250 C650,1420 600,1560 540,1600 C480,1560 430,1420 380,1300 C300,1200 250,1100 260,1000 C265,940 280,900 300,880Z" fill="#e8d9a8" />
      <path d="M330,700 C380,610 470,520 560,470 C640,440 720,470 760,520 C780,580 740,640 700,690 C640,760 520,780 430,770 C380,760 340,740 330,700Z" fill="#cfe3c8" />
      <path d="M470,430 C490,400 520,395 535,420 C545,450 530,480 505,485 C480,480 465,455 470,430Z" fill="#cfe3c8" stroke="#fff" strokeWidth={3} />
      {mode === "fly" && <path d={`M${WORLD.lagos.join(",")} Q820,860 ${WORLD.london.join(",")}`} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="18 16" pathLength={1000} style={{ strokeDashoffset: 0 }} opacity={0.85} />}
      {mode === "crack" && [[WORLD.lagos, 120], [WORLD.london, 90]].map(([p, r], i) => { const [x, y] = p as number[]; return <g key={i}>
        <circle cx={x} cy={y} r={r as number} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="22 14" opacity={1 - cr} transform={`rotate(${cr * 40} ${x} ${y})`} />
        {Array.from({ length: 6 }, (_, j) => { const a = j * 1.047 + i; return <line key={j} x1={x + Math.cos(a) * (r as number)} y1={y + Math.sin(a) * (r as number)} x2={x + Math.cos(a) * ((r as number) + 30)} y2={y + Math.sin(a) * ((r as number) + 30) + cr * 400} stroke={YEL} strokeWidth={7} opacity={cr * (1 - ramp(g, s + 40, s + 56))} />; })}</g>; })}
      {[["LAGOS", WORLD.lagos], ["LONDON", WORLD.london]].map(([n, p]) => { const [x, y] = p as number[]; return <g key={n as string}><circle cx={x} cy={y} r={16} fill="#e5484d" stroke="#fff" strokeWidth={5} />
        <text x={x + 30} y={y + 12} fill="#fff" fontFamily={FONT} fontWeight={900} fontSize={44}>{n as string}</text></g>; })}
      {mode === "fly" && <g transform={`translate(${px},${py}) rotate(${ang})`}><path d="M-34,-6 L20,-6 L40,0 L20,6 L-34,6Z M-6,-6 L-20,-36 L-8,-36 L14,-6Z M-6,6 L-20,36 L-8,36 L14,6Z M-34,-4 L-44,-18 L-36,-18 L-26,-4Z M-34,4 L-44,18 L-36,18 L-26,4Z" fill="#fff" /></g>}
    </svg></AbsoluteFill>); };

// ======================================================================================
// shots
// ======================================================================================
const MS = () => <MarketStreet wares="none" />;
// "You know that one friend who never seems to have money." (title card on top = thumbnail)
add({ at: 0, set: MS, cam: { p: [0.6, 5.0, 9.6], l: [0.2, 1.7, -1.4], p2: [0.5, 4.8, 8.8], l2: [0.2, 2.1, -1.4], fov: 48 },
  aj: walk([2.1, 0, -0.6], [1.4, 0, -0.8], 14, { face: "flat" }, "Walking", "Neutral_Idle"),
  cast: [c(FRIEND, seq([-0.9, 0, -1.6], 0.5, [["Searching_Pockets", 0, { face: "smile" }], ["Shrugging", 40, { face: "smile", once: true }]]))] });
// "Every time he looks at you, all he sees is money and not your face,"
const AJ_T: V3 = [1.4, 0, -1.0];
add({ at: W(11), set: (s) => <Live s={s} r={(g) => <><MarketStreet wares="none" />
    <group position={[AJ_T[0], 3.0 + 0.04 * Math.sin(g / 5), AJ_T[2] + 0.45]} rotation={[0, 0, 0]} scale={ramp(g, W(19), W(21))}><Sign p={[0, 0, 0]} w={1.3} h={0.68} text="₦1000" bg="#2f9a5a" fg="#f4f1e0" size={0.55} e={0.4} /></group></>} />,
  cam: { p: [0.2, 4.0, 8.8], l: [0, 2.4, -1.2], p2: [0.1, 3.9, 8.0], fov: 48 },
  aj: seq(AJ_T, -1.4, [["Talking", 0, { face: "talk" }]]), cast: [c(FRIEND, seq([-1.8, 0, -1.4], 1.45, [["Happy_Idle", 0, { face: "smile" }]]))],
  ui: (s) => <Live s={s} r={(g) => g >= W(19) ? <>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 420 + 140 * Math.cos(i * 1.3), top: 560 + 120 * Math.sin(i * 1.7) - (g - W(19)) * 2, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: YEL, WebkitTextStroke: "4px #111", paintOrder: "stroke fill", ...pop(g - W(19), i * 3, 6) } as React.CSSProperties}>₦</div>)}</> : null} /> });
// "so he loves borrowing money from you without paying back."
add({ at: W(26), set: MS, cam: { p: [0.6, 4.2, 9.8], l: [0.4, 2.4, -1.0], p2: [0.5, 4.1, 9.0], fov: 50 },
  aj: seq(AJ_T, -1.3, [["Putting_Down", 0, { hold: "cash", face: "flat", once: true }], ["Sad_Idle", 26, { face: "sad" }]]),
  cast: [c(FRIEND, (g, s) => g - s < 30 ? seq([-0.4, 0, -1.2], 1.6, [["Talking", 0, { face: "talk", hold: g - s > 16 ? "cash" : undefined }]])(g, s) : walk([-0.4, 0, -1.2], [-7, 0, 0.6], 50, { hold: "cash", face: "smile" })(g, s))],
  ui: (s) => <Live s={s} r={(g) => { const v = Math.round(50000 * ramp(g, s + 6, s + 40) / 500) * 500; return <div style={{ position: "absolute", right: 70, top: 260, background: "rgba(15,20,30,0.85)", borderRadius: 22, padding: "16px 26px", fontFamily: FONT, color: "#fff", ...pop(g - s, 2, 8) }}>
    <div style={{ fontSize: 26, opacity: 0.7 }}>HE OWES YOU</div><div style={{ fontSize: 58, fontWeight: 900, color: YEL }}>₦{v.toLocaleString("en-NG")}</div></div>; }} /> });
// "You see his name pop up on your phone,"
add({ at: W(36), set: () => <NgRoom light="on" fan />, cam: { p: [5.2, 4.0, 6.4], l: [-0.6, 2.2, -2.0], p2: [4.4, 3.8, 5.2], fov: 46 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -30, { phone: 1, look: 0.05, face: "flat", screen: "#e0a020" }]]),
  ui: (s) => <TagAt s={s} at={s + 6} text="GUY IS CALLING…" top={300} /> });
// "and before you even answer, you're already checking your account balance."
add({ at: W(45), set: () => <NgRoom light="on" fan />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 48 }, aj: seq([0.3, 0, -2.6], 0.6, [["Texting", 0, { face: "flat", hold: "phone" }]]), ui: (s) => <Phone s={s} mode="balance" small /> });
// "So you stop picking his calls."
add({ at: W(56), set: () => <NgRoom light="on" fan />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 48 },
  aj: seq([0.3, 0, -2.6], 0.6, [["Shaking_Head_No", 0, { face: "flat" }]]),
  ui: (s) => <Live s={s} r={(g) => <div style={{ position: "absolute", left: 600, top: 380, ...pop(g - s, 4, 8) }}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: "#e5484d", borderRadius: 18, padding: "12px 22px", transform: `rotate(${4 * Math.sin(g * 2.2)}deg)` }}>Guy · Declined (12)</div></div>} /> });
// "Small wahala:"
add({ at: W(62), set: MS, cam: { p: [1.0, 3.8, 7.8], l: [-1.2, 2.4, -1.4], p2: [0.7, 3.7, 7.0], fov: 46 },
  cast: [c(FRIEND, seq([-1.4, 0, -1.4], 0.3, [["Texting", 0, { face: "smile", hold: "phone" }]]))] });
// "he starts calling you from different numbers."
add({ at: W(64), set: () => <NgRoom light="on" fan />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 48 }, aj: seq([0.3, 0, -2.6], 0.6, [["Stunned", 0, { face: "shock" }]]), ui: (s) => <Phone s={s} mode="numbers" small /> });
// "You block those numbers."
add({ at: W(71), set: () => <NgRoom light="on" fan />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 48 }, aj: seq([0.3, 0, -2.6], 0.6, [["Texting", 0, { face: "flat", hold: "phone" }], ["Head_Nod_Yes", 26, { face: "smile", once: true }]]), ui: (s) => <Phone s={s} small mode="blocked" stamp={[0, 1, 2, 3, 4].map((i) => W(72) + i * 4)} /> });
// "He borrows another person's phone."
add({ at: W(75), set: MS, cam: { p: [5.4, 4.2, 7.4], l: [1.2, 2.2, -3.0], p2: [4.8, 4.0, 6.6], fov: 50 },
  cast: [c("Kaya", seq([0.6, 0, -3.8], 0.2, [["Talking", 0, { face: "talk", hold: "phone" }], ["Surprised", 22, { face: "shock", once: true }]])),
    c(FRIEND, (g, s) => g - s < 20 ? walk([5.2, 0, -1.2], [1.8, 0, -3.0], 20, { face: "smile" })(g, s) : seq([1.8, 0, -3.0], -0.9, [["Talking_Phone_Pacing", 20, { face: "smile", phoneEar: true }]])(g, s))] });
// "You change your number."
add({ at: W(80), set: () => <NetShop pct={12} />, cam: { p: [5.4, 4.2, 5.6], l: [0.4, 2.0, -1.8], p2: [4.8, 4.0, 4.8], fov: 48 },
  aj: seq([0.3, 0, -0.5], Math.PI, [["Picking_Up", 0, { face: "flat", once: true }], ["Standing_Thumbs_Up", 18, { face: "smile", once: true }]]),
  cast: [c("Elizabeth", seq([0.6, 0, -3.0], 0, [["Putting_Down", 0, { face: "smile", once: true }], ["Happy_Idle", 24, { face: "smile" }]]))],
  ui: (s) => <TagAt s={s} at={s + 10} text="NEW NUMBER" /> });
// "Somehow, he gets the new one before your network provider finishes registering it."
add({ at: W(84), set: (s) => <Live s={s} r={(g) => <NetShop pct={Math.min(47, 20 + (g - s) * 1.4)} />} />, cam: { p: [4.8, 4.0, 5.0], l: [0.8, 2.0, -1.8], p2: [4.3, 3.9, 4.4], fov: 48 },
  aj: seq([0.3, 0, -0.5], Math.PI * 0.75, [["Neutral_Idle", 0, { face: "flat" }], ["Surprised", W(90) - W(84), { face: "shock", once: true, phone: 0.6, screen: "#e0a020" }]]),
  cast: [c("Elizabeth", seq([0.6, 0, -3.0], 0.3, [["Texting", 0, { face: "flat" }]]))],
  ui: (s) => <TagAt s={s} at={W(90)} text="GUY IS CALLING…" top={300} bg="#e5484d" /> });
// "At this point, you decide the problem is your location."
add({ at: W(97), set: () => <NgRoom light="on" />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 48 },
  aj: seq([0.3, 0, -2.6], 0.6, [["Thinking", 0, { face: "flat" }]]), ui: (s) => <MapCard s={s} /> });
// "So you move to London."
add({ at: W(107), set: () => <NgRoom light="on" />, cam: { p: [4.6, 4.0, 6.6], l: [0.6, 2.2, -1.8], p2: [3.9, 3.8, 5.6], fov: 48 }, aj: walk([-0.6, 0, -2.8], [3.4, 0, -0.6], 44, { hold: "case", face: "smile" }), ui: (s) => <World s={s} mode="fly" small /> });
// "New country, new currency, fresh start."
add({ at: W(112), set: (s) => <Live s={s} r={(g) => <LondonStreet s={s} busX={-30 + (g - s) * 0.45} />} />, cam: { p: [3.0, 4.0, 11.0], l: [-1.0, 2.4, -1.8], p2: [2.6, 3.9, 10.0], fov: 48 },
  aj: walk([-5.0, 0.16, -2.2], [0.2, 0.16, -2.0], 36, { hold: "case", face: "smile" }, "Walking", "Waving"),
  ui: (s) => <TagAt s={s} at={W(114)} text="£ NEW CURRENCY" top={300} /> });
// "Three weeks later, your phone rings."
const SOFA: V3 = [-0.4, 0.95, -3.0];
add({ at: W(118), set: () => <LondonFlat />, cam: { p: [4.0, 4.0, 5.0], l: [-0.6, 1.8, -2.6], p2: [3.6, 3.9, 4.4], fov: 48 },
  aj: seq(SOFA, 0, [["Sitting_Idle", -30, { hold: "mug", face: "smile" }], ["Sitting_Idle", W(121) - W(118), { hold: "mug", face: "flat", look: 0.35 }]]),
  ui: (s) => <><TagAt s={s} at={s + 2} text="3 WEEKS LATER" /><Live s={s} r={(g) => g >= W(121) ? <div style={{ position: "absolute", left: 600, top: 1040, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: "#2fb37a", borderRadius: 18, padding: "10px 20px", transform: `rotate(${5 * Math.sin(g * 2.3)}deg)` }}>RING RING</div> : null} /></> });
// "Guy, how far? Abeg, can you lend me £50?" (the friend, in his own voice)
add({ at: W(124), set: MS, cam: { p: [2.2, 4.0, 8.2], l: [-0.6, 2.4, -1.4], p2: [1.9, 3.9, 7.4], fov: 48 },
  cast: [c(FRIEND, seq([-0.6, 0, -1.4], 0.4, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]))],
  ui: (s) => <TagAt s={s} at={s + 2} text="LAGOS → LONDON ☎" top={260} bg="#9fd8ff" /> });
// "I'll send it back tomorrow."
add({ at: W(135), set: () => <LondonFlat />, cam: { p: [3.6, 3.8, 4.2], l: [-0.6, 1.9, -2.8], p2: [3.2, 3.7, 3.6], fov: 48 },
  aj: seq(SOFA, 0, [["Sitting_Idle", -30, { phone: 0.8, face: "shock", screen: "#e0a020" }]]) });
// "You realise international borders are no longer protecting you."
add({ at: W(140), set: () => <LondonFlat />, cam: { p: [4.0, 4.0, 5.0], l: [-0.6, 1.8, -2.6], p2: [3.6, 3.9, 4.4], fov: 48 }, aj: seq(SOFA, 0, [["Sitting_Idle", -30, { face: "sad", look: 0.3 }]]), ui: (s) => <World s={s} mode="crack" small /> });
// "So you sell your belongings,"
add({ at: W(149), set: () => <LondonStreet rain={false}><SaleTable p={[1.2, 0.16, -2.6]} /></LondonStreet>, cam: { p: [5.0, 4.0, 7.4], l: [0.4, 2.0, -1.8], p2: [4.4, 3.9, 6.6], fov: 48 },
  aj: seq([-0.6, 0.16, -1.6], 1.2, [["Talking", 0, { face: "talk" }], ["Head_Nod_Yes", 14, { hold: "cash", face: "smile", once: true }]]),
  cast: [c("The_Boss", (g, s) => g - s < 12 ? seq([1.0, 0.16, -0.6], -2.0, [["Neutral_Idle", 0, { face: "smile" }]])(g, s) : walk([1.0, 0.16, -0.6], [6.5, 0.16, 1.0], 40, { face: "smile" }, "Carrying", "Neutral_Idle")(g, s))] });
// "delete your social media,"
add({ at: W(154), set: () => <LondonStreet rain={false}><SaleTable p={[1.2, 0.16, -2.6]} tv={false} /></LondonStreet>, cam: { p: [2.6, 3.8, 8.6], l: [0, 2.2, -2.0], p2: [2.3, 3.7, 7.8], fov: 48 }, aj: seq([-0.6, 0.16, -1.6], 0.3, [["Texting", 0, { face: "flat", hold: "phone" }]]), ui: (s) => <Phone s={s} mode="delete" small /> });
// "and disappear into the mountains of Tibet to become a monk."
add({ at: W(158), set: () => <Monastery tod={0.3} />, cam: { p: [7, 1.2, 24], l: [0, 1.0, 2], p2: [5.5, 2.4, 18], l2: [0, 1.6, 0], fov: 46 },
  aj: walk([0, -5.7, 13.2], [0, 0, 3.2], 60, { hold: "stick", face: "flat", ...MONK }, "Walking", "Neutral_Idle"), ui: (s) => <TagAt s={s} at={W(164)} text="TIBET" top={300} /> });
// "You abandon money, technology, relationships and every form of modern communication,"
const FIRE: V3 = [1.9, 0, 1.0], HAND: V3 = [0.6, 2.3, 1.2];
const THROWS: ["cash" | "laptop" | "heart" | "phone", number, string][] = [["cash", 171, "MONEY"], ["laptop", 172, "TECHNOLOGY"], ["heart", 173, "RELATIONSHIPS"], ["phone", 178, "PHONE"]];
add({ at: W(169), set: (s) => <Live s={s} r={(g) => <Monastery tod={0.45}><Bonfire p={FIRE} s={s} k={1.2} />
    {THROWS.map(([k, wi], i) => { const t = (g - W(wi)) / 12; if (t < 0 || t > 1) return null; const p: V3 = [HAND[0] + (FIRE[0] - HAND[0]) * t, HAND[1] + (1.0 - HAND[1]) * t + 1.6 * Math.sin(t * Math.PI), HAND[2] + (FIRE[2] - HAND[2]) * t];
      return <Thing key={i} kind={k} p={p} r={[t * 4, t * 3, 0]} k={1.2} />; })}</Monastery>} />,
  cam: { p: [-3.4, 3.8, 9.0], l: [1.0, 1.6, 0.6], p2: [-3.0, 3.7, 8.0], fov: 48 },
  aj: seq([0.0, 0, 1.2], Math.PI / 2, THROWS.map(([, wi], i) => ["Putting_Down", W(wi) - W(169) - 8 - (i ? 0 : 0), { face: "flat", once: true, ...MONK }] as [string, number, object]), MONK),
  ui: (s) => <>{THROWS.map(([, wi, label], i) => <Live key={i} s={s} r={(g) => g >= W(wi) && g < W(wi) + 30 ? <TagAt s={s} at={W(wi)} text={label} top={300 + (i % 2) * 120} /> : null} />)}</> });
// "just to stop him from reaching you."
add({ at: W(180), set: (s) => <Summit s={s} />, cam: { p: [5.0, 3.0, 8.0], l: [0, 1.4, 0], p2: [10, 5.5, 17], fov: 46 },
  aj: seq([0, 0, 0], 0.5, [["Neutral_Idle", 0, { face: "flat", ...MONK }]]) });
// "Ten years pass." (time-lapse)
const SEAT: V3 = [0, 0, -1.0];
add({ at: W(187), set: (s) => <Live s={s} r={(g) => <Monastery tod={((g - s) / 14) % 2} />} />, cam: { p: [7, 4.2, 13], l: [0, 2.2, -3], fov: 46, hand: 0 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...MONK }]]), ui: (s) => <TagAt s={s} at={s + 2} text="10 YEARS LATER" /> });
// "You've found inner peace. You've mastered meditation." (floating)
add({ at: W(190), set: (s) => <Live s={s} r={() => <Monastery tod={0.6}><pointLight position={[0, 1.6, 0]} intensity={12} distance={5} color="#ffd98a" /></Monastery>} />,
  cam: { p: [5.0, 3.2, 6.0], l: [0, 1.4, -1.0], p2: [-4.4, 3.4, 6.2], fov: 46 },
  aj: (g, s) => ({ ...seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...MONK }]])(g, s), pos: [SEAT[0], 0.45 + 0.12 * Math.sin((g - s) / 9), SEAT[2]] as V3 }) });
// "You no longer care about material possessions." (a banknote blows past)
add({ at: W(197), set: (s) => <Live s={s} r={(g) => { const t = (g - s) / 40; return <Monastery tod={0.6}>
    <group position={[-2.6 + 5 * t, 2.0 + 0.3 * Math.sin(t * 9), -0.3]} rotation={[Math.sin(t * 7), t * 6, Math.cos(t * 5) * 0.6]}><Sign p={[0, 0, 0]} w={0.5} h={0.26} text="₦1000" bg="#2f9a5a" fg="#f4f1e0" size={0.55} e={0.3} /></group></Monastery>; }} />,
  cam: { p: [3.0, 2.8, 5.2], l: [0, 1.5, -1.0], p2: [2.6, 2.7, 4.6], fov: 46 }, aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...MONK }]]) });
// "One morning, a new monk approaches you," (his back to us)
add({ at: W(204), set: () => <Monastery tod={0.15} mist />, cam: { p: [0.9, 2.4, 16], l: [0, 1.4, 0], p2: [0.6, 2.6, 11], fov: 44 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...FMONK }]]), cast: [c(FRIEND, walk([0.4, -4.5, 11.4], [0.2, 0, 1.6], 46, { face: "smile", ...FMONK }, "Walking", "Neutral_Idle"))] });
// "bows respectfully and whispers:"
add({ at: W(211), set: () => <Monastery tod={0.15} mist />, cam: { p: [7.0, 3.4, -4.0], l: [0, 1.6, 0.4], p2: [6.4, 3.3, -3.6], fov: 48 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...FMONK }]]), cast: [c(FRIEND, seq([0.2, 0, 1.4], Math.PI, [["Quick_Informal_Bow", 0, { face: "flat", once: true, ...FMONK }]]))] });
// "Brother, abeg… lend me five thousand. I'll send it back tomorrow." (whisper in his ear; the monk's face stays hidden)
add({ at: W(215), set: () => <Monastery tod={0.15} mist />, cam: { p: [-3.2, 3.0, 4.4], l: [0.2, 1.6, -0.6], p2: [-2.8, 2.9, 3.8], fov: 46 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...FMONK }]]), cast: [c(FRIEND, seq([0.75, 0, -0.55], -Math.PI / 2 - 0.4, [["Talking", 0, { face: "talk", ...FMONK }]]))] });
// "You look up."
add({ at: W(227), set: () => <Monastery tod={0.15} mist />, cam: { p: [2.4, 2.6, 3.6], l: [0, 1.7, -1.0], p2: [2.1, 2.5, 3.1], fov: 44 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "flat", ...MONK, look: 0 }], ["Sitting_Cross", 8, { face: "shock", ...MONK, look: -0.35 }]]) });
// "It's your friend." (the reveal)
add({ at: W(230), set: () => <Monastery tod={0.15} mist />, cam: { p: [0.8, 3.6, -5.2], l: [0.2, 2.6, 1.6], p2: [0.7, 3.5, -4.4], fov: 46 }, flash: true,
  cast: [c(FRIEND, seq([0.2, 0, 1.6], Math.PI, [["Happy_Idle", 0, { face: "smile", hold: "bowl", ...FMONK }]]))] });
// "And somehow, he's now a monk too."
add({ at: W(233), set: () => <Monastery tod={0.15} mist />, cam: { p: [6.4, 3.0, 4.6], l: [0, 1.4, 0.2], p2: [8.0, 3.6, 6.0], fov: 46 },
  aj: seq(SEAT, 0, [["Sitting_Cross", 0, { face: "shock", ...MONK }], ["Falling_Back_Death", 10, { face: "shock", once: true, ...MONK }]]),
  cast: [c(FRIEND, seq([0.2, 0, 1.6], Math.PI * 0.75, [["Waving", 0, { face: "smile", hold: "bowl", ...FMONK }]]))] });
// the silent stare, then black (no end card)
add({ at: BF_VOICE_END, set: () => <Monastery tod={0.15} mist />, cam: { p: [1.6, 4.6, 0.6], l: [0, 0.3, -2.2], p2: [1.4, 4.3, 0.2], fov: 46 },
  aj: seq(SEAT, 0, [["Falling_Back_Death", -400, { face: "flat", once: true, blinkOff: 20, ...MONK }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : BF_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 63: "wahala,", 124: "\"Guy,", 127: "", 128: "abeg,", 133: "£50?", 134: "", 139: "tomorrow.\"", 141: "realise", 215: "\"Brother,", 216: "", 217: "abeg…", 220: "five", 221: "thousand.", 226: "tomorrow.\"" };
const KEY = /^(money|face|borrowing|phone|balance|calls|wahala|numbers|block|number|location|london|currency|weeks|"guy|abeg|£50|realise|borders|sell|delete|social|tibet|monk|abandon|ten|peace|meditation|possessions|morning|whispers|"brother|five|thousand|friend|too)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (= thumbnail: fully on screen at frame 0) ----------------
const HOOK_END = 40; // about 1.5 s, fully on screen from frame 0 so it is the cover
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.7) 0%, rgba(8,12,22,0.55) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO ESCAPE THAT</div>
      <div style={{ fontSize: 72, color: YEL }}>FRIEND</div>
      <div style={{ fontSize: 46 }}>WHO ALWAYS BORROWS MONEY</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  [0, "bf:469704_Djemaa_el_Fna_in_Morocco", 0.5, W(36)], [W(19), "op:351304_Cha_Ching_wav", 0.8], [W(26) + 14, "bf:407138_Counting_Money_Bills_wav", 0.6, 30],
  [W(36), "op:384485_cell_phone_vibrate_wood_table_loopable_w", 0.8, W(45) - W(36)], [W(45) + 6, "bf:378083_mechanical_key_soft_wav", 0.6], [W(45) + 12, "bf:378083_mechanical_key_soft_wav", 0.6],
  [W(56), "op:384485_cell_phone_vibrate_wood_table_loopable_w", 0.4, W(62) - W(56)], [W(62), "bf:578376_Shock_Stab_02", 0.35],
  [W(64), "bf:773757_ring_tone", 0.5, W(71) - W(64)], ...[0, 1, 2, 3, 4].map((i) => [W(72) + i * 4, "bf:470710_traditional_stamp_wav", 0.8] as Sfx),
  [W(75), "bf:469704_Djemaa_el_Fna_in_Morocco", 0.45, W(80) - W(75)], [W(80), "op:726253_Shop_Door_Opens_with_Bell_Rings_SFX", 0.5], [W(80) + 10, "op:881010_Retro_UI_Click_42", 0.7],
  [W(84), "bf:378083_mechanical_key_soft_wav", 0.5], [W(86), "bf:378083_mechanical_key_soft_wav", 0.5], [W(90), "bf:773757_ring_tone", 0.6, W(97) - W(90)],
  [W(97) + 16, "op:706118_echopop_mp3", 0.6], [W(107), "bf:805168_Jet_Flyby_01", 0.7],
  [W(112), "fs:671409_forest_heavy_rain_loop_wav", 0.3, W(118) - W(112)], [W(112) + 10, "bf:264309_Bus_Passing_aif", 0.6], [W(114), "op:878619_Purchase_Ka_Ching", 0.5],
  [W(118), "fs:671409_forest_heavy_rain_loop_wav", 0.2, W(124) - W(118)], [W(118) + 6, "bf:320139_Drink_Sip_and_Swallow", 0.6], [W(121), "bf:773757_ring_tone", 0.6, W(124) - W(121)],
  [W(124), "bf:469704_Djemaa_el_Fna_in_Morocco", 0.25, W(135) - W(124)],
  [W(140) + 14, "bf:566448_break01_wav", 0.8], [W(149) + 14, "bf:407138_Counting_Money_Bills_wav", 0.5, 24],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W(154) + 18 + i * 2, "op:881010_Retro_UI_Click_42", 0.4] as Sfx),
  [W(158), "bf:693461_wind4_wav", 0.5, W(169) - W(158)], [W(160), "bf:535950_E_flat_Tibetan_singing_bowl_struck", 0.6],
  [W(169), "bf:676385_Fire_Crackling", 0.6, W(180) - W(169)], ...THROWS.map(([, wi]) => [W(wi), "fs:802465_Stick_Whoosh_7_Soft_", 0.6] as Sfx),
  [W(180), "bf:726317_wind_6", 0.6, W(187) - W(180)], [W(187), "bf:693461_wind4_wav", 0.5, W(190) - W(187)], [W(187), "fs:742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.5],
  [W(190), "op:879797_Shine_Chime", 0.5], [W(197) + 4, "bf:272015_Crumpling_Paper", 0.4],
  [W(204), "fs:422856_Footsteps_Cave_01_wav", 0.5, W(211) - W(204)], [W(211), "fs:494789_Jacket_Cloth_Rustle_3", 0.6],
  [W(227), "fs:877805_Slow_Heartbeat_Deep_Steady_Pulse", 0.6, W(230) - W(227)], [W(230), "fs:749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.9],
  [W(233), "bf:535950_E_flat_Tibetan_singing_bowl_struck", 0.6], [W(233) + 18, "op:584439_Bag_Drop_Hard_Surface_2", 0.6],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
export const BF_SFX_FILES = SFX.map(([, n]) => `sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/borrow/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={BF_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, BF_FRAMES - 16, BF_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const BorrowShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < BF_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [BF_FRAMES - BLACK - 6, BF_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const BorrowSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const BorrowVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const BorrowMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const BF_SHEET = SHOTS.length;
export const BorrowSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
