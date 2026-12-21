// YouTube Short (1080x1920, 24 fps): "How to Get the Present You Actually Want", the owner's script word for word.
// Owner's rules: wide shots, roommate-size title on screen from frame 0 for about 1.5 s (the cover), small captions and
// tags, no end card, Voice E at 1.32 then 1.1x; the uncle's last line in his own voice.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { XM_WORDS } from "./xmWords";
import { NgRoom, MarketStreet, YEL } from "./onePctSets";
import { Compound, Confetti } from "./onePctSets2";
import { Notes } from "./mosqSets";
import { LondonFlat, SaleTable } from "./bfSets";
import { B } from "./lawSets";
import { XmasTree, FairyLights, PhonePoster, Billboard, Party, usePhonePic } from "./xmSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";
import type { Prop } from "./AjHost";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = XM_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const XM_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 40, BLACK = 10;
export const XM_FRAMES = XM_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- the small phone screen (top right) ----------------
const PhonePicImg: React.FC = () => <div style={{ width: 230, height: 324, borderRadius: 16, background: "linear-gradient(#1b2a5a,#0b1230)", position: "relative", overflow: "hidden", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
  <div style={{ fontSize: 17, fontWeight: 900, color: YEL, marginTop: 10 }}>THIS ONE PLEASE</div>
  <div style={{ width: 84, height: 166, margin: "10px auto", borderRadius: 14, border: "4px solid #c9ced6", background: "linear-gradient(135deg,#6a5cff,#ff5ca8)" }} />
  <div style={{ fontSize: 13, fontWeight: 800 }}>X PRO 256GB · MIDNIGHT BLUE</div><div style={{ fontSize: 17, fontWeight: 900, color: "#7ee0a0" }}>₦650,000</div></div>;
const Phone: React.FC<{ s: number; mode: "send" | "msg" | "credit"; lines?: [number, string][] }> = ({ s, mode, lines = [] }) => { const g = useCurrentFrame() + s; const k = ease((g - s) / 10);
  return <div style={{ position: "absolute", right: 40, top: 210, width: 330, height: 640, borderRadius: 46, background: "#121318", padding: 14, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", background: mode === "credit" ? "#f4f6fa" : "#e9ddd0", fontFamily: FONT, position: "relative" }}>
      <div style={{ background: mode === "credit" ? "#1e6bb8" : "#1f6b4a", color: "#fff", padding: "40px 18px 12px", fontSize: 20, fontWeight: 900 }}>{mode === "credit" ? "MYBANK" : "FAMILY 🎄"}</div>
      {mode === "send" && <div style={{ padding: 12 }}><div style={{ marginLeft: "auto", width: 250, background: "#d4f5c4", borderRadius: 14, padding: 10, opacity: ramp(g, s + 6, s + 12) }}><PhonePicImg />
        {lines.map(([at, t], i) => g >= at ? <div key={i} style={{ fontSize: 16, fontWeight: 800, color: "#1c2230", marginTop: 4, ...pop(g - at, 0, 5) }}>{t}</div> : null)}</div></div>}
      {mode === "msg" && <div style={{ padding: 12 }}>{lines.map(([at, t], i) => g >= at ? <div key={i} style={{ marginLeft: "auto", marginBottom: 10, width: 240, background: "#d4f5c4", borderRadius: 14, padding: "10px 12px", fontSize: 19, fontWeight: 800, color: "#1c2230", ...pop(g - at, 0, 5) }}>{t}</div> : null)}</div>}
      {mode === "credit" && <div style={{ padding: 18, color: "#1c2230" }}><div style={{ fontSize: 18, opacity: 0.6, marginTop: 30 }}>Credit alert</div>
        <div style={{ fontSize: 46, fontWeight: 900, color: "#2fb37a", opacity: ramp(g, s + 8, s + 14) }}>+₦2,000</div>
        <div style={{ marginTop: 18, fontSize: 19, background: "#fff", borderRadius: 14, padding: 12, opacity: ramp(g, s + 16, s + 22) }}>From: GRANDMA<br />"For data. God bless you."</div></div>}
    </div></div>; };
// skywriting: white smoke letters appear behind a little plane
const SkyWrite: React.FC<{ s: number; a: number; b: number }> = ({ s, a, b }) => { const g = useCurrentFrame() + s; const t = ramp(g, a, b); const text = "I WANT A NEW PHONE";
  const n = Math.floor(t * text.length); const px = 80 + t * 920;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 330, left: 60, right: 60, textAlign: "center", fontFamily: "'Comic Sans MS', 'Poppins', sans-serif", fontWeight: 900, fontSize: 82, color: "#fff", textShadow: "0 0 18px rgba(255,255,255,0.9), 0 0 6px #fff", letterSpacing: 2, opacity: 0.95 }}>
      {text.split("").map((ch, i) => <span key={i} style={{ opacity: i < n ? 1 : 0, filter: "blur(1.2px)" }}>{ch}</span>)}</div>
    {t < 1 && <svg width={120} height={60} style={{ position: "absolute", left: px - 60, top: 300 + 120 * (n > 9 ? 1 : 0) }} viewBox="-60 -30 120 60"><path d="M-40,-5 L30,-5 L50,0 L30,5 L-40,5Z M-5,-5 L-20,-28 L-6,-28 L15,-5Z M-5,5 L-20,28 L-6,28 L15,5Z M-40,-4 L-52,-18 L-42,-18 L-30,-4Z" fill="#e8eef6" stroke="#333" strokeWidth={2} /></svg>}
  </AbsoluteFill>; };
const SavingsBox: React.FC<{ s: number; from: number; to: number; a: number; b: number; label?: string }> = ({ s, from, to, a, b, label = "SAVINGS" }) => <Live s={s} r={(g) => { const v = Math.round((from + (to - from) * ramp(g, a, b)) / 1000) * 1000;
  return <div style={{ position: "absolute", right: 60, top: 270, background: "#fff", borderRadius: 18, padding: "14px 22px", fontFamily: FONT, boxShadow: "0 20px 40px rgba(0,0,0,0.35)", ...pop(g - s, 2, 7) }}>
    <div style={{ fontSize: 22, color: "#555" }}>{label}</div><div style={{ fontSize: 44, fontWeight: 900, color: v >= 650000 ? "#2fb37a" : "#1c2230" }}>₦{v.toLocaleString("en-NG")}</div>
    <div style={{ width: 240, height: 12, background: "#e5e7eb", borderRadius: 6, marginTop: 6 }}><div style={{ width: `${Math.min(100, v / 6500)}%`, height: 12, background: "#2fb37a", borderRadius: 6 }} /></div></div>; }} />;

// ---------------- places and people ----------------
const UNCLE = "The_Boss", AUNT = "Elizabeth", UNCLE2 = "Ty", GRANDMA = "Kaya", FATHER = "Big_Vegas";
const living = (o: { poster?: number; party?: boolean; s?: number } = {}) => <LondonFlat s={o.s ?? 0} phone={false}>
  <B p={[0, 8.5, -5]} s={[14, 5.2, 0.2]} c="#cdd3c8" /><B p={[-5.5, 8.5, 0]} s={[0.2, 5.2, 12]} c="#c4cabf" /><B p={[0, -0.05, 9.5]} s={[14, 0.1, 7.2]} c="#7a5a40" />
  <XmasTree p={[-3.4, 0, -1.6]} /><FairyLights a={[-5.4, 5.2, -4.85]} b={[5.4, 5.2, -4.85]} />
  {(o.poster ?? 0) > 0 && <PhonePoster p={[4.4, 3.0, -4.86]} k={o.poster} />}
  {o.party && <><Party banner={[0.4, 4.9, -4.84]} balloons={[[-1.8, 3.6, -4.4], [3.0, 3.8, -4.3], [5.0, 3.4, -3.6], [-4.8, 3.2, -3.0]]} /></>}</LondonFlat>;
const LIV = { p: [3.6, 5.0, 11.0] as V3, l: [1.6, 1.8, -1.4] as V3, p2: [3.3, 4.8, 10.0] as V3, fov: 52 };
const AJ_L: V3 = [1.6, 0, 1.4];
const FAM: [string, V3][] = [[UNCLE, [0.2, 0, -2.0]], [AUNT, [1.5, 0, -2.4]], [UNCLE2, [2.8, 0, -2.4]], [GRANDMA, [4.1, 0, -2.0]], [FATHER, [5.2, 0, -1.2]]];
const face = (p: V3, to: V3) => Math.atan2(to[0] - p[0], to[2] - p[2]);
const family = (clip = "Neutral_Idle", o: Record<string, unknown> = {}, who = FAM, give?: [string, string, number]) => who.map(([m, p], i) => c(m, seq(p, face(p, AJ_L), [[clip, -i * 9, { face: "smile", ...o, ...(give && give[0] === m ? { hold: give[1] as Prop } : {}) }]])));
const ROOMCAM2 = { p: [4.6, 4.0, 6.6] as V3, l: [-0.4, 2.2, -2.4] as V3, p2: [3.9, 3.8, 5.6] as V3, fov: 50 };
const STAND: V3 = [0.3, 0, -2.6];
const COMP = { p: [0.5, 4.6, 14] as V3, l: [1.0, 2.6, -2] as V3, p2: [0.4, 4.4, 13] as V3, fov: 52 };

// ======================================================================================
// shots
// ======================================================================================
// "Christmas is two days from now," (title on top = the cover)
add({ at: 0, set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, 0.4, [["Happy_Idle", 0, { face: "smile" }]]), ui: (s) => <TagAt s={s} at={42} text="2 DAYS TO CHRISTMAS" /> });
// "your uncles and auntie asked what you want for Christmas like they've always asked,"
add({ at: W(6), set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat" }]]), cast: family("Talking", { face: "talk" }, FAM.slice(0, 3)) });
// "and you always tell them exactly what you want,"
add({ at: W(20), set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Counting", 0, { face: "talk" }]]), cast: family("Head_Nod_Yes", {}, FAM.slice(0, 3)) });
// "but they still buy you something completely different."
add({ at: W(29), set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat", hold: "gift" }], ["Shrugging", 10, { face: "flat", once: true }]]), cast: family("Happy_Idle", {}, FAM.slice(0, 3)),
  ui: (s) => <TagAt s={s} at={W(35)} text="SOCKS. AGAIN." bg="#e5484d" fg="#fff" /> });
// "So this year, you decide to make things easier."
add({ at: W(37), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Thinking", 0, { face: "flat" }]]) });
// "You send everyone a picture of the exact phone you want, including the model, color, and price."
add({ at: W(46), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Texting", 0, { face: "smile", hold: "phone" }]]),
  ui: (s) => <Phone s={s} mode="send" lines={[[W(59), "✓ MODEL"], [W(60), "✓ COLOUR"], [W(62), "✓ PRICE"]]} /> });
// "Small wahala: your uncle buys you a phone pouch."
add({ at: W(63), set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat" }], ["Stunned", W(70) - W(63), { face: "shock", hold: "pouch" }]]),
  cast: [c(UNCLE, seq([1.4, 0, -0.6], face([1.4, 0, -0.6], AJ_L), [["Happy_Idle", 0, { face: "smile", hold: "pouch" }], ["Happy_Idle", W(70) - W(63), { face: "smile" }]]))], ui: (s) => <TagAt s={s} at={W(70)} text="PHONE POUCH" /> });
// "So you send another message, explaining that you don't need a pouch. You need the actual phone."
add({ at: W(72), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Texting", 0, { face: "flat", hold: "phone" }]]),
  ui: (s) => <Phone s={s} mode="msg" lines={[[W(77), "I don't need a pouch."], [W(84), "I need the ACTUAL PHONE."], [W(86) + 6, "The PHONE. 📱📱📱"]]} /> });
// "Your aunt buys you a phone charger."
add({ at: W(89), set: (s) => living({ s }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Sad_Idle", 0, { face: "sad", hold: "charger" }]]),
  cast: [c(AUNT, seq([1.4, 0, -0.6], face([1.4, 0, -0.6], AJ_L), [["Happy_Idle", 0, { face: "smile" }]]))], ui: (s) => <TagAt s={s} at={W(94)} text="PHONE CHARGER" /> });
// "At this point, you decide subtle hints are no longer working."
add({ at: W(96), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Shaking_Head_No", 0, { face: "flat" }]]) });
// "You print a giant poster of the phone and hang it in your family house living room."
add({ at: W(107), set: (s) => <Live s={s} r={(g) => living({ s, poster: ramp(g, W(116), W(116) + 8) })} />, cam: { p: [1.0, 4.6, 9.0], l: [3.4, 2.4, -3.6], p2: [1.2, 4.4, 8.0], fov: 52 },
  aj: walk([1.0, 0, 0.6], [4.0, 0, -3.6], 30, { face: "smile", hold: "bar" }, "Walking", "Lifting") });
// "Nobody gets the message."
add({ at: W(124), set: (s) => living({ s, poster: 1 }), cam: LIV, aj: seq([4.0, 0, -3.0], 0.4, [["Pointing", 0, { face: "talk" }]]),
  cast: [c(UNCLE, seq([0.6, 0, -1.0], 2.6, [["Texting", 0, { face: "flat", hold: "phone" }]])), c(AUNT, seq([-0.4, 0.95, -3.0], 0, [["Sitting_Idle", -30, { face: "flat" }]])), c(UNCLE2, seq([2.2, 0, 0.4], -2.2, [["Happy_Idle", 0, { face: "smile" }]]))] });
// "So you rent a billboard outside your family house and display the phone you wanted."
add({ at: W(128), set: (s) => <Live s={s} r={(g) => <><Compound table={false} gens={0} /><Billboard p={[5.0, 0, -3.0]} rot={-0.3} up={ramp(g, W(132), W(140))} /></>} />, cam: COMP,
  aj: seq([-1.0, 0, 1.6], 1.0, [["Pointing", 0, { face: "smile" }]]) });
// "Still, your second uncle got you a power bank instead."
add({ at: W(143), set: () => <><Compound table={false} gens={0} /><Billboard p={[5.0, 0, -3.0]} rot={-0.3} /></>, cam: { p: [-0.4, 4.4, 10.4], l: [1.6, 2.6, -1.0], p2: [-0.3, 4.2, 9.4], fov: 52 },
  aj: seq([0.0, 0, 1.4], 1.2, [["Neutral_Idle", 0, { face: "flat" }], ["Sad_Idle", W(150) - W(143), { face: "sad", hold: "bank" }]]),
  cast: [c(UNCLE2, seq([1.6, 0, 1.4], -1.5, [["Happy_Idle", 0, { face: "smile", hold: "bank" }], ["Waving", W(150) - W(143), { face: "smile" }]]))], ui: (s) => <TagAt s={s} at={W(150)} text="POWER BANK" /> });
// "Still nothing."
add({ at: W(153), set: () => <><Compound table={false} gens={0} /><Billboard p={[5.0, 0, -3.0]} rot={-0.3} /></>, cam: COMP, aj: seq([0.0, 0, 1.4], 0.6, [["Defeated", 0, { face: "sad", once: true }]]) });
// "Then you hire a plane to write it across the sky: I want a new phone."
add({ at: W(155), set: () => <Compound table={false} gens={0} />, cam: { p: [0.2, 1.6, 14], l: [0.2, 9.0, -6], fov: 58 }, aj: seq([0.2, 0, 4.0], Math.PI, [["Pointing", 0, { face: "smile" }]]),
  ui: (s) => <SkyWrite s={s} a={W(159)} b={W(170) + 4} /> });
// "Your grandmother sees it and sends you two thousand naira to buy data."
add({ at: W(171), set: () => <Compound table={false} gens={0} />, cam: COMP, cast: [c(GRANDMA, seq([-1.0, 0, 1.0], 0.2, [["Neutral_Idle", 0, { face: "smile", look: -0.5 }], ["Texting", W(176) - W(171), { face: "smile", hold: "phone" }]]))],
  ui: (s) => <Live s={s} r={(g) => g >= W(176) ? <Phone s={W(176)} mode="credit" /> : null} /> });
// "You decide to take matters into your own hands."
add({ at: W(183), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Standing_Thumbs_Up", 0, { face: "smile", once: true }]]) });
// "You start a savings contribution,"
add({ at: W(192), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq([0.4, 0, -3.3], Math.PI * 0.85, [["Putting_Down", 0, { face: "smile", once: true, hold: "cash" }]]), ui: (s) => <SavingsBox s={s} from={0} to={45000} a={s + 4} b={W(197)} /> });
// "sell your old belongings,"
add({ at: W(197), set: () => <><Compound table={false} gens={0} /><SaleTable p={[1.2, 0, 0.6]} prices={["₦40k", "₦15k", "₦5k"]} /></>, cam: { p: [2.6, 4.2, 9.6], l: [0.6, 2.0, 0.2], p2: [2.3, 4.0, 8.6], fov: 52 },
  aj: seq([-0.8, 0, 1.4], 1.4, [["Talking", 0, { face: "talk", hold: "cash" }]]), cast: [c(AUNT, seq([3.4, 0, 2.6], -2.0, [["Neutral_Idle", 0, { face: "smile" }]]))], ui: (s) => <SavingsBox s={s} from={45000} to={180000} a={s} b={W(201)} /> });
// "and even get a part-time job."
add({ at: W(201), set: () => <MarketStreet wares="none" />, cam: { p: [1.0, 4.2, 11], l: [0, 2.2, 0], p2: [0.8, 4.0, 10], fov: 52 }, aj: walk([-5, 0, 1.2], [4, 0, 1.2], 70, { face: "flat", hold: "box" }, "Carrying", "Neutral_Idle"),
  ui: (s) => <><TagAt s={s} at={W(205)} text="PART-TIME JOB" /><SavingsBox s={s} from={180000} to={260000} a={s} b={W(208)} /></> });
// "After six months, you finally have enough money to buy the phone you wanted yourself."
add({ at: W(208), set: () => <NgRoom light="on" fan />, cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Neutral_Idle", 0, { face: "flat" }], ["Victory", W(212) - W(208), { face: "smile", once: true }]]),
  ui: (s) => <><TagAt s={s} at={s + 2} text="6 MONTHS LATER" /><SavingsBox s={s} from={260000} to={650000} a={s + 4} b={W(215)} /></> });
// "You walk into the shop, pay for it, and leave feeling happy."
add({ at: W(223), set: () => <MarketStreet wares="none" />, cam: { p: [-8.6, 4.0, 7.4], l: [-11, 2.6, -4], p2: [-8.8, 3.9, 6.6], fov: 50 },
  aj: (g, s) => g < W(231) ? walk([-9.5, 0, 0.5], [-11, 0, -4.2], W(226) - s + 4, { face: "smile" })(g, s) : walk([-11, 0, -4.2], [-8.4, 0, 2.0], 40, { face: "smile", hold: "phone" }, "Walking", "Cheering")(g, W(231)),
  ui: (s) => <TagAt s={s} at={W(228)} text="PAID: ₦650,000" /> });
// "When you get home, the entire family is waiting for you."
add({ at: W(235), set: (s) => living({ s, poster: 1 }), cam: LIV, aj: walk([6.4, 0, 3.4], AJ_L, 30, { face: "smile", hold: "phone" }), cast: family("Neutral_Idle", { face: "flat" }) });
// "They've organized a surprise birthday party."
add({ at: W(246), set: (s) => <>{living({ s, poster: 1, party: true })}<Confetti s={s} at={s + 2} c={[2.0, 0, -1.0]} area={6} /></>, cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Surprised", 0, { face: "shock", once: true, hold: "phone" }]]),
  cast: family("Cheering"), ui: (s) => <TagAt s={s} at={W(249)} text="SURPRISE!" /> });
// the presents, one by one
const GIFTS: [number, string, string][] = [[252, UNCLE, "pouch"], [260, AUNT, "charger"], [266, UNCLE2, "bank"], [275, GRANDMA, "cash"], [282, FATHER, "bible"]];
const LABEL: Record<string, string> = { pouch: "PHONE POUCH", charger: "CHARGER", bank: "POWER BANK", cash: "₦2,000", bible: "A BIBLE" };
GIFTS.forEach(([wi, who, prop], i) => add({ at: W(wi), set: (s) => living({ s, poster: 1, party: true }), cam: LIV,
  aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat", hold: "phone" }]]),
  cast: FAM.map(([m, p]) => m === who ? c(m, seq([AJ_L[0] - 0.6, 0, AJ_L[2] - 1.6], face([AJ_L[0] - 0.6, 0, AJ_L[2] - 1.6], AJ_L), [["Happy_Idle", 0, { face: "smile", hold: prop as Prop }]])) : c(m, seq(p, face(p, AJ_L), [["Clapping", -i * 7, { face: "smile" }]]))),
  ui: (s) => <TagAt s={s} at={s + 6} text={LABEL[prop]} /> }));
// "Then everyone starts singing Christmas song."
add({ at: W(289), set: (s) => <>{living({ s, poster: 1, party: true })}<Notes c={[2.4, 3.6, -1.6]} s={s} /></>, cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat", hold: "phone" }]]), cast: family("Clapping", { face: "talk" }) });
// "Apparently, they all contributed to your presents."
add({ at: W(295), set: (s) => living({ s, poster: 1, party: true }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat", hold: "phone" }]]), cast: family("Happy_Idle"),
  ui: (s) => <Live s={s} r={(g) => <div style={{ position: "absolute", right: 60, top: 260, background: "#fff", borderRadius: 18, padding: "14px 22px", fontFamily: FONT, boxShadow: "0 20px 40px rgba(0,0,0,0.35)", ...pop(g - s, 4, 7) }}>
    <div style={{ fontSize: 22, color: "#555" }}>FAMILY CONTRIBUTION</div>{["Pouch", "Charger", "Power bank", "₦2,000", "Bible"].map((x, i) => <div key={i} style={{ fontSize: 26, fontWeight: 800, color: "#1c2230", opacity: ramp(g, s + 8 + i * 4, s + 12 + i * 4) }}>✓ {x}</div>)}</div>} /> });
// "You look at your new phone."
add({ at: W(302), set: (s) => living({ s, poster: 1, party: true }), cam: { p: [4.6, 4.2, 7.6], l: [1.6, 2.0, 0.4], p2: [4.2, 4.0, 6.8], fov: 50 }, aj: seq(AJ_L, Math.PI * 0.75, [["Texting", 0, { face: "flat", hold: "phone" }]]) });
// "They look at you."
add({ at: W(308), set: (s) => living({ s, poster: 1, party: true }), cam: { p: [2.6, 4.0, 4.8], l: [2.6, 2.4, -2.0], p2: [2.6, 3.9, 4.2], fov: 52 }, cast: family("Neutral_Idle", { face: "flat" }) });
// "And your uncle said: 'Oh, you should have told us this is what you wanted.'" then a silent beat, then black
add({ at: W(312), set: (s) => living({ s, poster: 1, party: true }), cam: LIV, aj: seq(AJ_L, Math.PI * 0.9, [["Neutral_Idle", 0, { face: "flat", hold: "phone" }]]),
  cast: [c(UNCLE, seq([AJ_L[0] - 0.8, 0, AJ_L[2] - 1.8], face([AJ_L[0] - 0.8, 0, AJ_L[2] - 1.8], AJ_L), [["Talking", 0, { face: "talk", hold: "pouch" }]])), ...family("Neutral_Idle", { face: "smile" }, FAM.slice(1))] });
add({ at: XM_VOICE_END, set: (s) => living({ s, poster: 1, party: true }), cam: { p: [3.4, 4.0, 6.8], l: [1.6, 2.2, 0.6], p2: [3.0, 3.8, 5.8], fov: 48, hand: 0.003 }, aj: seq(AJ_L, 0.3, [["Neutral_Idle", 0, { face: "flat", hold: "phone", blinkOff: 20 }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : XM_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 7: "uncles'", 60: "colour,", 145: "2nd", 150: "powerbank", 151: "", 161: "write", 162: "it", 166: "\"I", 170: "PHONE.\"", 178: "₦2,000", 179: "", 247: "organised", 273: "powerbank.", 274: "", 280: "₦2,000.", 281: "", 301: "presents.", 316: "\"Ohh,", 326: "wanted.\"" };
const KEY = /^(christmas|want|exactly|different|easier|phone|model|colour|price|wahala|pouch|charger|hints|poster|nobody|billboard|2nd|powerbank|nothing|plane|sky|"i|phone\."|grandmother|₦2,000|data|savings|belongings|job|six|months|shop|happy|family|surprise|birthday|bible|singing|presents|look|"ohh)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3 || i === 315) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover): roommate size, on screen from frame 0, about 1.5 s ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO GET THE</div>
      <div style={{ fontSize: 72, color: YEL }}>PRESENT</div>
      <div style={{ fontSize: 46 }}>YOU ACTUALLY WANT</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const TAP = "bf:378083_mechanical_key_soft_wav";
export const XM_SFX: Sfx[] = [
  [0, "fs:817016_Morning_Birds_from_Balcony", 0.25, W(37)], [W(29) + 10, "fs:494789_Jacket_Cloth_Rustle_3", 0.6],
  [W(46) + 6, TAP, 0.6], [W(50), "op:879797_Shine_Chime", 0.4], [W(70), "fs:494789_Jacket_Cloth_Rustle_3", 0.6],
  [W(77), TAP, 0.6], [W(84), TAP, 0.6], [W(94), "fs:494789_Jacket_Cloth_Rustle_3", 0.6], [W(116), "op:113152_hits_bathroomStomp1_wav", 0.5],
  [W(132), "op:858786_Robotic_Excavation_FX", 0.35, W(140) - W(132)], [W(150), "fs:494789_Jacket_Cloth_Rustle_3", 0.6], [W(153), "op:825292_Fail_Jingle_Party_Horn", 0.4],
  [W(157), "op:369482_Small_Aircraft_Katana_DV20_outside", 0.6, W(171) - W(157)], [W(176) + 8, "op:878619_Purchase_Ka_Ching", 0.6],
  [W(192) + 6, "op:512216_Coins", 0.5], [W(197), "bf:407138_Counting_Money_Bills_wav", 0.5, 30], [W(201), "bf:469704_Djemaa_el_Fna_in_Morocco", 0.35, W(208) - W(201)],
  [W(212), "op:777709_Synced_applause_edited_1", 0.4, 30], [W(223), "op:726253_Shop_Door_Opens_with_Bell_Rings_SFX", 0.5], [W(228), "op:878619_Purchase_Ka_Ching", 0.6],
  [W(235), "fs:553297_Knock_on_Door_Wood_Knocking_3_Times_on_W", 0.0], [W(246), "op:170583_Party_horn_wav", 0.7], [W(246) + 4, "op:267246_BerlinGameScene_com_Crowd_Cheer_4", 0.5],
  ...GIFTS.map(([wi]) => [W(wi) + 4, "fs:494789_Jacket_Cloth_Rustle_3", 0.5] as Sfx), [W(289), "op:862957_26_07_12_Applause_Crowd_Clapping_in_a_Ca", 0.35, W(295) - W(289)],
  [W(308), "fs:877805_Slow_Heartbeat_Deep_Steady_Pulse", 0.4, W(312) - W(308)], [XM_VOICE_END + 4, "op:825292_Fail_Jingle_Party_Horn", 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && XM_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/xmas/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={XM_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, XM_FRAMES - 16, XM_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const XmasShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < XM_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [XM_FRAMES - BLACK - 6, XM_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const XmasSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const XmasVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const XmasMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const XM_SHEET = SHOTS.length;
export const XmasSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
export { usePhonePic };
