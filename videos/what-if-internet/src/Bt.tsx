// YouTube Short (1080x1920, 24 fps): "Here's How Your Body Is Secretly Trolling You", the owner's script word for
// word, in the funny list style (six named items, each acted out, a "Small problem:" twist). Aj is "you"; Ty the
// new friend; Big_Vegas Dad, Elizabeth Mum, Kaya the sister. Owner's rules:
// wide shots, title on screen from frame 0 (the cover), small captions and tags, no end card, Voice E at 1.32 then 1.1x.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { BT_WORDS } from "./btWords";
import { YEL, NgRoom } from "./onePctSets";
import { Summit } from "./bfSets";
import { Stairs, ShopAisle, stepPos } from "./btSets";
import { FamilyHome, WBoard, SOFA_X, SOFA_Z } from "./ysSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = BT_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const BT_VOICE_END = WD[WD.length - 1].end + 2;
export const BT_FRAMES = BT_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const SIS = "Kaya", FRIEND = "Ty", DAD = "Big_Vegas", MUM = "Elizabeth";
const sofa = (i: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}, rot = 0): ActFn => seq([SOFA_X[i], 0, SOFA_Z + 0.1], rot, [[clip, -i * 9, { face: "flat", ...o }]]);
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);
const home = (o: Partial<React.ComponentProps<typeof FamilyHome>> = {}) => (s: number) => <FamilyHome s={s} {...o} />;
const WIDE = { p: [1.5, 5.4, 8.5] as V3, l: [-1.0, 2.2, -4.5] as V3, p2: [1.2, 5.2, 7.7] as V3, fov: 58 };
const SOFACAM = { p: [-2.6, 4.0, 3.8] as V3, l: [-2.6, 2.0, -4.4] as V3, p2: [-2.6, 3.9, 3.2] as V3, fov: 58 };
const BOARDCAM = { p: [-2.6, 3.95, 2.6] as V3, l: [-2.6, 3.95, -5.86] as V3, p2: [-2.6, 3.95, 1.9] as V3, fov: 50, hand: 0.01 };
const item = (n: number, l2: string, l3: string) => (at: number) => add({ at, set: home({ board: { lines: [`#${n}`, l2, l3], at, per: 0.5 } as WBoard }), cam: BOARDCAM });

// ---------------- small screens ----------------
const Panel: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => { const g = useCurrentFrame() + s; const k = ease((g - s) / 8);
  return <div style={{ position: "absolute", right: 40, top: 220, width: 380, borderRadius: 22, background: "rgba(250,250,252,0.97)", padding: "18px 20px", boxShadow: "0 30px 70px rgba(0,0,0,0.45)", fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>{children}</div>; };
const FileDel: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; const p = ramp(g, at - 6, at + 8); const gone = g >= at + 8;
  return <Panel s={s}><div style={{ fontSize: 18, fontWeight: 800, color: "#667" }}>BRAIN • MEMORY</div>
    <div style={{ fontSize: 30, fontWeight: 900, color: gone ? RED : "#1c2230", margin: "8px 0 10px", textDecoration: gone ? "line-through" : "none" }}>📁 why_i_came_in.txt</div>
    <div style={{ height: 14, borderRadius: 8, background: "#e3e6ea", overflow: "hidden" }}><div style={{ width: `${p * 100}%`, height: "100%", background: RED }} /></div>
    <div style={{ fontSize: 20, fontWeight: 900, color: RED, marginTop: 8, opacity: gone ? 1 : 0 }}>FILE DELETED 🗑️</div></Panel>; };
const Notif: React.FC<{ s: number; at: number; from: string; text: string }> = ({ s, at, from, text }) => { const g = useCurrentFrame() + s; if (g < at) return null; const k = ease((g - at) / 7);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 200, borderRadius: 26, background: "rgba(248,248,250,0.97)", padding: "18px 22px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", fontFamily: FONT, transform: `translateY(${(1 - k) * -120}px)`, display: "flex", gap: 16, alignItems: "center" }}>
    <div style={{ width: 64, height: 64, borderRadius: 16, background: "#2fb37a", color: "#fff", fontSize: 38, textAlign: "center", lineHeight: "64px" }}>🔔</div>
    <div><div style={{ fontSize: 22, fontWeight: 900, color: "#1c2230" }}>{from} <span style={{ color: "#889", fontWeight: 700 }}>• now</span></div><div style={{ fontSize: 26, fontWeight: 700, color: "#334" }}>{text}</div></div></div>; };

// ======================================================================================
// shots
// ======================================================================================
const MID: V3 = [0.2, 0, -0.6];
const CLOSE = { p: [0.4, 3.6, 4.2] as V3, l: [0.2, 2.0, -0.6] as V3, p2: [0.4, 3.5, 3.6] as V3, fov: 50 };
const LIE: V3 = [-1.8, 1.2, -2.9];
const ROOM_BED = { p: [3.8, 4.6, 4.6] as V3, l: [-1.4, 1.6, -2.8] as V3, p2: [3.4, 4.4, 4.0] as V3, fov: 50 };
// "Here's how your body is secretly trolling you." (title = cover): Aj patting his pockets, the phone right there on the table
add({ at: 0, set: home({ tphone: 1 }), cam: { p: [0.6, 4.4, 6.0], l: [-0.8, 1.9, -1.6], p2: [0.5, 4.3, 5.4], fov: 54 }, aj: stand(MID, 0.2, "Thinking", { face: "confused" }) });
// "First is the doorway reset."
item(1, "THE DOORWAY", "RESET")(W(8));
// "You walk into the kitchen to get something important."
add({ at: W(13), set: home(), cam: { p: [-1.0, 4.6, 6.4], l: [5.2, 2.0, -2.6], p2: [-0.7, 4.4, 5.8], fov: 54 }, aj: walk([-1.0, 0, 0.6], [5.0, 0, -2.6], 48, { face: "smile" }), ui: (s) => <TagAt s={s} at={W(20)} text="SOMETHING IMPORTANT ✅" /> });
// "The second you step through the door, your brain deletes the file."
add({ at: W(22), set: home(), cam: { p: [1.4, 4.2, 1.6], l: [6.8, 2.6, -4.8], p2: [1.8, 4.1, 1.1], fov: 50 }, aj: (g, s) => stand([5.0, 0, -2.8], 2.5, g < W(31) ? "Neutral_Idle" : "Surprised", { face: g < W(31) ? "flat" : "shock", once: g >= W(31) })(g, s),
  ui: (s) => <FileDel s={s} at={W(31)} /> });
// "You stand there, staring at the fridge like it owes you money."
add({ at: W(34), set: home(), cam: { p: [2.6, 4.0, 0.6], l: [6.9, 2.8, -4.9], p2: [2.9, 3.9, 0.2], fov: 46 }, aj: stand([5.2, 0, -3.1], 2.39, "Thinking", { face: "confused" }), ui: (s) => <TagAt s={s} at={W(43)} text="PAY UP 💸" /> });
// "You walk back out, and boom, you remember instantly."
add({ at: W(46), set: home(), cam: WIDE, aj: (g, s) => g < W(51) ? walk([5.0, 0, -2.6], [1.0, 0, -0.8], W(51) - s, { face: "flat" })(g, s) : stand([1.0, 0, -0.8], 0.4, "Surprised", { face: "shock", once: true }, W(51) - s)(g, s),
  ui: (s) => <TagAt s={s} at={W(51)} text="💡 THE REMOTE!" /> });
// "Next is the song trap."
item(2, "THE SONG", "TRAP")(W(55));
// "You hear five seconds of a song you hate in a shop."
add({ at: W(60), set: (s) => <ShopAisle s={s} />, cam: { p: [1.0, 4.0, 7.0], l: [0, 2.2, -3.0], p2: [0.8, 3.9, 6.2], fov: 52 },
  aj: (g, s) => g < W(66) ? walk([0, 0, 3.0], [0, 0, 0.4], W(66) - s, { face: "smile", hold: "bag" })(g, s) : stand([0, 0, 0.4], 0.3, "Shaking_Head_No", { face: "angry", hold: "bag" }, W(66) - s)(g, s),
  ui: (s) => <><TagAt s={s} at={W(62)} text="🎵 5 SECONDS" /><TagAt s={s} at={W(68)} text="NOT THIS SONG 😖" top={340} bg={RED} fg="#fff" /></> });
// "Now it plays in your head all day,"
add({ at: W(72), set: () => <NgRoom light="day" outside="day" />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 50 }, aj: stand([-0.2, 0.95, -1.4], 0.9, "Sitting_Idle", { face: "angry" }),
  ui: (s) => <TagAt s={s} at={W(77)} text="🎵 ALL DAY 🎵" /> });
// "on repeat, at full volume, with no skip button."
add({ at: W(80), set: home(), cam: CLOSE, aj: stand(MID, 0.1, "Shaking_Head_No", { face: "angry" }),
  ui: (s) => <>{[[W(81), "REPEAT 🔁", 260], [W(84), "FULL VOLUME 🔊", 340], [W(87), "NO SKIP ⛔", 420]].map(([at, t, top]) => <TagAt key={t as string} s={s} at={at as number} text={t as string} top={top as number} />)}</> });
// "Then there's the missing stair."
item(3, "THE MISSING", "STAIR")(W(89));
// "You're walking up the stairs in the dark, and your brain swears there's one more step."
const climb = (a: number, b: number, from: number, to: number): ActFn => (g) => { const t = Math.max(0, Math.min(1, (g - a) / Math.max(1, b - a))); const st = from + (to - from) * t; const i0 = Math.floor(st), fr = st - i0;
  const p0 = stepPos(i0), p1 = stepPos(Math.min(8, i0 + 1)); return { clip: "mx:Walking", t0: a, pos: [0, p0[1] + (p1[1] - p0[1]) * fr - 0.05, p0[2] + (p1[2] - p0[2]) * fr] as V3, rot: Math.PI, face: "flat" }; };
add({ at: W(94), set: () => <Stairs />, cam: { p: [0.5, 6.4, -8.2], l: [0, 2.0, -1.0], p2: [0.5, 6.2, -7.6], fov: 52 }, aj: climb(W(94), W(110), 0, 7.2), ui: (s) => <TagAt s={s} at={W(106)} text="ONE MORE STEP…" /> });
// "There isn't."
add({ at: W(110), set: () => <Stairs />, cam: { p: [0.6, 6.8, -10.0], l: [0, 4.6, -4.6], fov: 54 }, aj: stand([0, stepPos(7)[1] - 0.05, stepPos(7)[2]], Math.PI, "Surprised", { face: "shock", once: true }) });
// "Your leg stomps into thin air like you're trying to kill a cockroach that doesn't exist."
add({ at: W(112), set: () => <Stairs />, cam: { p: [0.8, 7.2, -10.8], l: [0, 4.4, -5.0], p2: [0.7, 7.0, -10.2], fov: 56 }, aj: stand([0, stepPos(8)[1] - 0.05, stepPos(8)[2]], Math.PI, "Shaking_Head_No", { face: "angry" }),
  ui: (s) => <><TagAt s={s} at={W(114)} text="STOMP! 👟💥" /><TagAt s={s} at={W(124)} text="🪳 ???" top={340} /></> });
// "There's also the name blackout."
item(4, "THE NAME", "BLACKOUT")(W(128));
// "Someone tells you their name, and your brain throws it in the bin before they've even finished saying it."
add({ at: W(133), set: home({ party: true }), cam: { p: [0.0, 4.0, 5.4], l: [0.0, 2.2, -1.0], p2: [0.0, 3.9, 4.8], fov: 52 }, aj: stand([-1.0, 0, -0.8], 1.2, "Happy_Idle", { face: "smile" }),
  cast: [c(FRIEND, stand([1.0, 0, -1.0], -1.2, "Waving", { face: "talk" })), c(SIS, stand([-3.8, 0, -3.0], 0.6, "Happy_Idle"))],
  ui: (s) => <><TagAt s={s} at={W(137)} text={'"HI, I\'M MARCUS!"'} /><TagAt s={s} at={W(145)} text="🧠 → 🗑️ DELETED" top={340} bg={RED} fg="#fff" /></> });
// "Three years later, it's far too late to ask."
add({ at: W(152), set: home(), cam: SOFACAM, aj: sofa(1, "Sitting_Laughing", { face: "flat" }), cast: [c(FRIEND, sofa(2, "Sitting_Laughing"))],
  ui: (s) => <><TagAt s={s} at={s + 2} text="3 YEARS LATER" /><TagAt s={s} at={W(157)} text="WHAT'S HIS NAME?! 😬" top={340} bg={RED} fg="#fff" /></> });
// "After that comes the falling-asleep betrayal."
item(5, "THE FALLING ASLEEP", "BETRAYAL")(W(161));
// "You're finally drifting off, warm and comfortable,"
add({ at: W(168), set: () => <NgRoom light="phone" />, cam: ROOM_BED, aj: seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "smile" }]]), ui: (s) => <TagAt s={s} at={s + 6} text="Zzz… 😌" /> });
// "and your body suddenly decides you're falling off a cliff."
add({ at: W(175), set: (s) => <Summit s={s} />, cam: { p: [4.2, 2.8, 6.6], l: [0.4, 1.7, 0.4], p2: [3.9, 2.5, 6.0], fov: 52 }, aj: stand([0.5, 0, 0.4], 0.4, "Edge_Slip", { face: "shock", once: true }, 4),
  ui: (s) => <TagAt s={s} at={W(181)} text="AAAAH! 😱" bg={RED} fg="#fff" /> });
// "You kick the whole bed."
add({ at: W(185), set: () => <NgRoom light="phone" />, cam: { p: [3.0, 4.0, 3.2], l: [-1.4, 1.6, -2.8], fov: 48 }, aj: seq(LIE, Math.PI * 1.5, [["Waking", 0, { face: "shock", once: true }]]), ui: (s) => <TagAt s={s} at={W(186)} text="KICK! 💥" /> });
// "Everyone in the house hears it."
add({ at: W(190), set: home({ night: true, clock: 1.3 }), cam: SOFACAM, cast: [c(DAD, sofa(0, "Sitting_Idle")), c(MUM, sofa(2, "Sitting_Idle")), c(SIS, stand([-0.6, 0, -2.4], 0.2, "Surprised", { once: true }))],
  ui: (s) => <TagAt s={s} at={W(193)} text="WHAT WAS THAT?! 😳" /> });
// "But the ultimate troll is the phantom buzz."
item(6, "THE PHANTOM", "BUZZ")(W(196));
// "You feel your phone vibrate in your pocket."
add({ at: W(204), set: home({ tphone: 1 }), cam: CLOSE, aj: (g, s) => stand(MID, 0.1, g < W(208) ? "Neutral_Idle" : "Surprised", { face: g < W(208) ? "flat" : "shock", once: g >= W(208) })(g, s), ui: (s) => <TagAt s={s} at={W(208)} text="BZZZ 📳" /> });
// "You check. Nothing."
add({ at: W(212), set: home({ tphone: 1 }), cam: { p: [1.8, 4.4, 5.0], l: [0.2, 1.9, -0.6], fov: 50 }, aj: stand(MID, 0.3, "Searching_Pockets", { face: "confused" }), ui: (s) => <TagAt s={s} at={W(214)} text="NOTHING" /> });
// "You check again. Nothing."
add({ at: W(215), set: home({ tphone: 1 }), cam: { p: [-1.4, 4.4, 5.0], l: [0.2, 1.9, -0.6], fov: 50 }, aj: stand(MID, -0.2, "Searching_Pockets", { face: "angry" }), ui: (s) => <TagAt s={s} at={W(218)} text="STILL NOTHING 😐" /> });
// "Small problem: your phone is on the table, charging, across the room."
add({ at: W(219), set: home({ tphone: 1 }), cam: { p: [-1.6, 1.9, -0.9], l: [-2.1, 0.95, -2.1], p2: [-3.8, 3.8, 3.4], l2: [-0.6, 1.6, -1.6], fov: 46 }, aj: stand([1.8, 0, -0.4], 0.0, "Searching_Pockets", { face: "confused" }),
  ui: (s) => <><TagAt s={s} at={s + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(227)} text="🔌 CHARGING" top={340} /></> });
// "Your body just sent you a fake notification." then a silent stare (no end card)
add({ at: W(231), set: home({ tphone: 1 }), cam: { p: [1.8, 3.4, 2.8], l: [1.8, 2.6, -0.4], p2: [1.8, 3.3, 2.2], fov: 46 }, aj: stand([1.8, 0, -0.4], -0.3, "Neutral_Idle", { face: "flat" }),
  ui: (s) => <Notif s={s} at={W(234)} from="YOUR BODY" text="New vibration! (not real) 😂" /> });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : BT_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 93: "stair.", 166: "asleep", 220: "problem:", 227: "charging," };
const KEY = /^(body|trolling|doorway|reset|kitchen|important|deletes|file|fridge|money|boom|remember|song|trap|hate|repeat|volume|skip|missing|stair|dark|step|stomps|cockroach|name|blackout|bin|late|falling|asleep|betrayal|cliff|kick|everyone|phantom|buzz|vibrate|nothing|small|problem|table|charging|fake|notification)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!"]$/.test(SHOW[i] ?? WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show.replace(/^"/, "")) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover) ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HERE'S HOW YOUR BODY IS</div>
      <div style={{ fontSize: 72, color: YEL }}>SECRETLY TROLLING</div>
      <div style={{ fontSize: 46 }}>YOU</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const MARKER = "bs:233049_Chalk_wav", POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", CRICKET = "ys:822935_cricket_chirping_slow_", SHOP = "bs:806511_School_Ambience_Kampot_Cambodia_May_10_2", VIB = "op:384485_cell_phone_vibrate_wood_table_loopable_w", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", PING = "fs:530480_Notification_Sound", TAP = "bf:378083_mechanical_key_soft_wav";
const ITEMS = [8, 55, 89, 128, 161, 196];
export const BT_SFX: Sfx[] = [
  ...ITEMS.map((i) => [W(i) + 1, MARKER, 0.7] as Sfx),
  [W(20), POP, 0.5], [W(31), TAP, 0.7], [W(31) + 8, STAMP, 0.5], [W(43), POP, 0.5], [W(51), PING, 0.6],
  [W(60), SHOP, 0.25, W(72) - W(60)], [W(62), POP, 0.5], [W(68), POP, 0.5], [W(81), POP, 0.5], [W(84), POP, 0.5], [W(87), POP, 0.5],
  [W(94), CRICKET, 0.3, W(128) - W(94)], [W(110), WHOOSH, 0.6], [W(114), STAMP, 0.8], [W(124), POP, 0.5],
  [W(137), POP, 0.5], [W(145), STAMP, 0.6], [W(152), POP, 0.4], [W(157), POP, 0.5],
  [W(168), CRICKET, 0.25, W(175) - W(168)], [W(175) + 6, WHOOSH, 0.8], [W(181), POP, 0.5], [W(186), STAMP, 0.9], [W(190), CRICKET, 0.25, W(196) - W(190)], [W(193), POP, 0.5],
  [W(206), VIB, 0.5, 18], [W(214), POP, 0.5], [W(218), POP, 0.5], [W(227), POP, 0.5], [W(234), PING, 0.7],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && BT_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/bodytroll/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={BT_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, BT_FRAMES - 16, BT_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const BodyTrollShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < BT_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [BT_FRAMES - BLACK - 6, BT_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const BodyTrollSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const BodyTrollVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const BodyTrollMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const BT_SHEET = SHOTS.length;
export const BodyTrollSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
