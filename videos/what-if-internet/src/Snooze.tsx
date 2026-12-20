// YouTube Short (1080x1920, 24 fps): "How to Stop Snoozing Your Alarm", the owner's script word for word.
// Owner's rules: wide shots (characters head to toe, the set visible), roommate-size title on screen from frame 0 for
// about 1.5 s (it is the cover), small captions and tags, no end card, Voice E at 1.32 then 1.1x.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { SZ_WORDS } from "./szWords";
import { NgRoom, MarketStreet, YEL } from "./onePctSets";
import { Compound, Jeep } from "./onePctSets2";
import { Kitchen, Mallet } from "./rmSets";
import { AlarmClock, Office, CeoTV } from "./szSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = SZ_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const SZ_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 40, BLACK = 10;
export const SZ_FRAMES = SZ_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- places and people ----------------
const BOSS = "The_Boss";
const LIE: V3 = [-1.8, 1.2, -2.9], SIT: V3 = [-0.2, 0.95, -1.4], STAND: V3 = [0.3, 0, -2.6], CLOCK: V3 = [0.55, 1.1, -4.4];
const ROOMCAM = { p: [4.8, 4.6, 4.8] as V3, l: [-0.6, 1.8, -2.8] as V3, p2: [4.2, 4.4, 4.0] as V3, fov: 48 };
const ROOMCAM2 = { p: [4.6, 4.0, 6.6] as V3, l: [-0.4, 2.2, -2.4] as V3, p2: [3.9, 3.8, 5.6] as V3, fov: 48 };
const room = (time: string, o: { ring?: boolean; day?: boolean; medal?: boolean } = {}) => (s: number) => <><NgRoom light={o.day ? "day" : "phone"} outside={o.day ? "day" : "dark"} fan medal={o.medal} /><AlarmClock p={CLOCK} time={time} ring={o.ring} s={s} rot={0.6} /></>;
const sleep = (o: Record<string, unknown> = {}): ActFn => seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "flat", ...o }]]);
const OFFICE_CAM = { p: [3.0, 4.4, 7.4] as V3, l: [0.6, 2.2, -1.2] as V3, p2: [1.7, 4.2, 6.6] as V3, fov: 50 };
const COMPOUND_CAM = { p: [0.5, 4.6, 13] as V3, l: [0, 2.4, -3] as V3, p2: [0.4, 4.4, 12] as V3, fov: 50 };

// ======================================================================================
// shots
// ======================================================================================
// "You've always wanted to wake up early," (title on top = the cover)
add({ at: 0, set: (s) => <><NgRoom light="on" outside="dark" fan /><AlarmClock p={CLOCK} time="5:00" s={s} rot={0.6} /></>, cam: { p: [3.8, 4.6, 4.6], l: [-1.4, 1.6, -2.8], p2: [3.4, 4.4, 4.0], fov: 48 }, aj: sleep() });
// "so you can beat your meat"
add({ at: W(7), set: (s) => <Kitchen fridge="plain" pot={false}><Mallet p={[-2.8, 2.08, -4.9]} s={s} /></Kitchen>, cam: { p: [1.4, 4.6, 5.0], l: [-2.6, 2.2, -4.0], p2: [1.1, 4.4, 4.4], fov: 50 },
  aj: seq([-2.8, 0, -3.4], Math.PI, [["Counting", 0, { face: "smile" }]]) });
// "so you keep setting your alarm clock for 5 AM,"
add({ at: W(13), set: room("5:00", { day: true }), cam: ROOMCAM2, aj: seq([0.4, 0, -3.3], Math.PI * 0.85, [["Texting", 0, { face: "smile" }], ["Standing_Thumbs_Up", 26, { face: "smile", once: true }]]),
  ui: (s) => <TagAt s={s} at={W(21)} text="ALARM: 5:00 AM" /> });
// "but every morning the alarm rings you hit snooze"
add({ at: W(24), set: (s) => <Live s={s} r={(g) => room("5:00", { ring: g < W(32) })(s)} />, cam: ROOMCAM, aj: sleep(), ui: (s) => <TagAt s={s} at={W(32)} text="SNOOZE" /> });
// "and wake up three hours later."
add({ at: W(33), set: room("8:00", { day: true }), cam: ROOMCAM, aj: (g, s) => g - s < 10 ? sleep()(g, s) : seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock", look: 0.3 }]])(g, s),
  ui: (s) => <TagAt s={s} at={W(36)} text="8:00 AM" bg="#e5484d" fg="#fff" /> });
// "It got to a point the alarm clock was doing too much and becomes a problem,"
add({ at: W(39), set: room("5:00", { ring: true }), cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Shaking_Head_No", 0, { face: "flat" }]]) });
// "So you decide to put your alarm clock in your neighbour's room."
add({ at: W(55), set: () => <Compound table={false} gens={0} morning />, cam: COMPOUND_CAM, aj: walk([-6.5, 0, 0], [4.2, 0, -2.6], 60, { hold: "clock", face: "smile" }, "Sneak_Walk", "Neutral_Idle") });
// "Since he wakes up at 5 every morning, you'll have no choice but to wake up when he does."
add({ at: W(67), set: room("5:00", { ring: true, medal: true }), cam: ROOMCAM2, cast: [c(BOSS, seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat" }]]))],
  ui: (s) => <TagAt s={s} at={W(72)} text="HE WAKES AT 5:00" /> });
// "Small wahala:"
add({ at: W(86), set: room("5:00", { ring: true, medal: true }), cam: ROOMCAM2, cast: [c(BOSS, seq(SIT, 0.9, [["Sitting_Disapproval", 0, { face: "flat" }]]))] });
// "your neighbour gets tired of your alarm disturbing his sleep,"
add({ at: W(88), set: room("5:00", { ring: true, medal: true }), cam: ROOMCAM, cast: [c(BOSS, (g, s) => g - s < 24 ? seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "flat" }]])(g, s) : seq(SIT, 0.9, [["Sitting_Yell", 24, { face: "talk" }]])(g, s))] });
// "so he starts waking up even earlier to switch it off before it rings."
add({ at: W(98), set: (s) => <Live s={s} r={(g) => room("4:00", { medal: true })(s)} />, cam: ROOMCAM2,
  cast: [c(BOSS, (g, s) => g - s < 34 ? walk([-1.2, 0, -0.6], [0.4, 0, -3.5], 34, { face: "smile" }, "Sneak_Walk")(g, s) : seq([0.4, 0, -3.5], Math.PI * 0.85, [["Putting_Down", 34, { face: "smile", once: true }]])(g, s))],
  ui: (s) => <TagAt s={s} at={s + 4} text="4:00 AM" /> });
// "Eventually, he develops such a strong morning routine that he starts exercising,"
add({ at: W(112), set: () => <Compound table={false} gens={0} morning />, cam: COMPOUND_CAM,
  cast: [c(BOSS, (g, s) => g - W(121) < 0 ? seq([0.5, 0, 1.0], Math.PI / 2, [["Push_Up", 0, { face: "flat" }]])(g, s) : walk([0.5, 0, 1.0], [6, 0, 2.5], 40, { face: "smile" }, "Running", "Neutral_Idle")(g, W(121)))] });
// "reading books"
add({ at: W(124), set: room("4:30", { medal: true }), cam: ROOMCAM2, cast: [c(BOSS, seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat", hold: "book", look: 0.35 }]]))] });
// "and attending business meetings before sunrise."
add({ at: W(126), set: () => <Office dark />, cam: { p: [0.6, 4.6, 6.0], l: [0.4, 2.2, -3.0], p2: [0.5, 4.4, 5.2], fov: 52 },
  cast: [c(BOSS, seq([3.0, 0, -3.8], -0.6, [["Happy_Idle", 0, { face: "talk" }]])), c("Kaya", seq([-1.4, 0, -3.3], 0, [["Head_Nod_Yes", 0, { face: "smile" }]])),
    c("Elizabeth", seq([0.2, 0, -3.3], 0, [["Neutral_Idle", -10, { face: "flat" }]])), c("Ty", seq([-3.0, 0, -3.0], 0.4, [["Clapping", 0, { face: "smile" }]]))],
  ui: (s) => <TagAt s={s} at={s + 4} text="5:00 AM MEETING" /> });
// "Within five years of waking up early, he becomes a successful CEO."
add({ at: W(132), set: () => <Office ceo />, cam: { p: [0.6, 4.2, 6.6], l: [0, 2.2, -3.2], p2: [0.5, 4.0, 5.8], fov: 50 },
  cast: [c(BOSS, seq([0, 0, -4.0], 0, [["Neutral_Idle", 0, { face: "smile" }], ["Victory", W(139) - W(132), { face: "smile", once: true }]]))],
  ui: (s) => <TagAt s={s} at={s + 2} text="5 YEARS LATER" /> });
// "You, on the other hand, are still struggling to wake up."
add({ at: W(144), set: room("11:00", { day: true }), cam: ROOMCAM, aj: sleep(), ui: (s) => <TagAt s={s} at={s + 6} text="11:00 AM" bg="#e5484d" fg="#fff" /> });
// "One day, he offers you a job at his company."
add({ at: W(155), set: () => <><Compound table={false} gens={0} /><Jeep p={[6.5, 0, 3.5]} rot={-0.3} /></>, cam: COMPOUND_CAM,
  aj: seq([1.3, 0, -0.2], -Math.PI / 2, [["Neutral_Idle", 0, { face: "flat" }]]), cast: [c(BOSS, seq([-1.3, 0, -0.2], Math.PI / 2, [["Happy_Idle", 0, { face: "talk", hold: "case" }]]))] });
// "You accept immediately."
add({ at: W(165), set: () => <><Compound table={false} gens={0} /><Jeep p={[6.5, 0, 3.5]} rot={-0.3} /></>, cam: { p: [2.0, 4.2, 10], l: [0, 2.2, -0.4], p2: [1.8, 4.0, 9], fov: 50 },
  aj: seq([1.3, 0, -0.2], -Math.PI / 2 + 0.4, [["Cheering", 0, { face: "smile" }]]), cast: [c(BOSS, seq([-1.3, 0, -0.2], Math.PI / 2, [["Happy_Idle", 0, { face: "smile", hold: "case" }]]))] });
// "Now you have a reason to wake up early not to wank but to work."
add({ at: W(168), set: room("5:00", { day: true }), cam: ROOMCAM2, aj: seq(STAND, 0.6, [["Standing_Thumbs_Up", 0, { face: "smile", once: true, hold: "case" }], ["Happy_Idle", 30, { face: "smile", hold: "case" }]]),
  ui: (s) => <TagAt s={s} at={W(180)} text="TO WORK" /> });
// "Except your neighbour is still in charge of the alarm."
add({ at: W(183), set: (s) => <><NgRoom light="phone" outside="dark" fan medal /></>, cam: ROOMCAM2, cast: [c(BOSS, seq(STAND, 0.6, [["Happy_Idle", 0, { face: "smile", hold: "clock" }]]))],
  ui: (s) => <TagAt s={s} at={s + 6} text="ALARM: HIS ROOM" /> });
// "Every morning, he switches it off and goes to work without you."
add({ at: W(193), set: () => <><Compound table={false} gens={0} morning /><Jeep p={[6.5, 0, 3.5]} rot={-0.3} /></>, cam: COMPOUND_CAM,
  cast: [c(BOSS, walk([-1.5, 0, -4.5], [5.2, 0, 2.2], 54, { face: "smile", hold: "case" }, "Walking", "Waving"))] });
// "You get late warnings,"
const LATE = (s: number) => <Live s={s} r={(g) => <>{[0, 1, 2].map((i) => g >= s + 4 + i * 7 ? <div key={i} style={{ position: "absolute", left: 120 + i * 300, top: 300 + (i % 2) * 70, width: 260, background: "#fff", borderRadius: 16, padding: "14px 18px", fontFamily: FONT, boxShadow: "0 20px 40px rgba(0,0,0,0.35)", rotate: `${(i - 1) * 6}deg`, ...pop(g - s - 4 - i * 7, 0, 6) } as React.CSSProperties}>
  <div style={{ fontSize: 22, fontWeight: 900, color: "#e5484d" }}>LATE WARNING #{i + 1}</div><div style={{ fontSize: 18, color: "#333" }}>Arrived 11:0{i} AM</div></div> : null)}</>} />;
add({ at: W(205), set: () => <Office />, cam: OFFICE_CAM, aj: seq([-0.4, 0, -0.4], Math.PI * 0.85, [["Sad_Idle", 0, { face: "sad" }]]), cast: [c(BOSS, seq([1.8, 0, -1.2], -0.9, [["Happy_Idle", 0, { face: "talk" }]]))], ui: LATE });
// "salary deductions"
add({ at: W(209), set: () => <Office />, cam: OFFICE_CAM, aj: seq([-0.4, 0, -0.4], Math.PI * 0.85, [["Stunned", 0, { face: "shock" }]]), cast: [c(BOSS, seq([1.8, 0, -1.2], -0.9, [["Talking", 0, { face: "talk" }]]))],
  ui: (s) => <Live s={s} r={(g) => { const v = Math.round((250000 - 238000 * ramp(g, s + 4, s + 18)) / 500) * 500; return <div style={{ position: "absolute", right: 70, top: 280, background: "#fff", borderRadius: 18, padding: "14px 22px", fontFamily: FONT, boxShadow: "0 20px 40px rgba(0,0,0,0.35)", ...pop(g - s, 2, 7) }}>
    <div style={{ fontSize: 22, color: "#555" }}>SALARY</div><div style={{ fontSize: 44, fontWeight: 900, color: v < 100000 ? "#e5484d" : "#1c2230" }}>₦{v.toLocaleString("en-NG")}</div></div>; }} /> });
// "and eventually, you're fired,"
add({ at: W(211), set: () => <Office />, cam: OFFICE_CAM, aj: (g, s) => g - s < 8 ? seq([-0.4, 0, -0.4], Math.PI * 0.85, [["Sad_Idle", 0, { face: "sad" }]])(g, s) : walk([-0.4, 0, -0.4], [-6.5, 0, 3.0], 46, { face: "sad", hold: "box" }, "Carrying", "Sad_Idle")(g, s + 8),
  cast: [c(BOSS, seq([1.8, 0, -1.2], -0.9, [["Happy_Idle", 0, { face: "talk" }]]))], ui: (s) => <TagAt s={s} at={W(214)} text="FIRED" bg="#e5484d" fg="#fff" top={300} /> });
// "so you decide to buy a new alarm clock."
add({ at: W(215), set: () => <MarketStreet wares="none" />, cam: { p: [5.8, 4.2, 3.0], l: [0.6, 2.2, -3.2], p2: [5.2, 4.0, 2.6], fov: 50 },
  aj: seq([0.6, 0, -2.4], Math.PI, [["Neutral_Idle", 0, { face: "flat" }], ["Head_Nod_Yes", 14, { face: "smile", hold: "clock", once: true }]]), cast: [c("Kaya", seq([0.6, 0, -4.2], 0, [["Talking", 0, { face: "talk" }]]))] });
// "This time, you put it inside your own room."
add({ at: W(224), set: (s) => <Live s={s} r={(g) => <><NgRoom light="day" outside="day" fan />{g >= s + 16 && <AlarmClock p={CLOCK} time="5:00" rot={0.6} />}</>} />, cam: ROOMCAM2,
  aj: seq([0.4, 0, -3.3], Math.PI * 0.85, [["Putting_Down", 0, { face: "smile", once: true, hold: "clock" }], ["Standing_Thumbs_Up", 20, { face: "smile", once: true }]]) });
// "It rings at 5 AM."
add({ at: W(233), set: room("5:00", { ring: true }), cam: ROOMCAM, aj: sleep(), ui: (s) => <TagAt s={s} at={W(236)} text="5:00 AM" /> });
// "You open one eye."
add({ at: W(238), set: room("5:00", { ring: true }), cam: { p: [2.6, 3.8, 1.0], l: [-1.8, 1.4, -2.9], p2: [2.3, 3.6, 0.6], fov: 46 }, aj: sleep({ blinkOff: 0 }) });
// "Press snooze."
add({ at: W(242), set: room("5:00"), cam: ROOMCAM, aj: sleep(), ui: (s) => <TagAt s={s} at={s + 2} text="SNOOZE" /> });
// "and wake up three hours later,"
add({ at: W(244), set: room("8:00", { day: true }), cam: ROOMCAM, aj: (g, s) => g - s < 10 ? sleep()(g, s) : seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock", look: 0.3 }]])(g, s),
  ui: (s) => <TagAt s={s} at={W(247)} text="8:00 AM" bg="#e5484d" fg="#fff" /> });
// "just to see the news that your neighbour has just become the youngest CEO in Africa."
add({ at: W(250), set: (s) => <><NgRoom light="on" fan /><CeoTV s={s} p={[2.8, 2.6, 1.2]} rot={-2.24} k={1.1} /></>, cam: { p: [-4.0, 4.4, -0.6], l: [1.6, 2.0, 0.2], p2: [-3.5, 4.3, -0.4], fov: 54 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock" }]]) });
// "And you're still unemployed."
add({ at: W(266), set: room("12:00", { day: true }), cam: ROOMCAM2, aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "sad", look: 0.3 }]]), ui: (s) => <TagAt s={s} at={W(269)} text="UNEMPLOYED" bg="#e5484d" fg="#fff" /> });
// "You snooze, you lose." then a silent beat on his face, then black (no end card)
add({ at: W(270), set: room("12:00", { day: true }), cam: ROOMCAM, aj: sleep({ face: "sad" }), ui: (s) => <TagAt s={s} at={W(272)} text="YOU SNOOZE, YOU LOSE" /> });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : SZ_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 22: "", 23: "AM,", 65: "neighbour's", 89: "neighbour", 133: "five", 183: "Except", 185: "neighbour", 237: "AM.", 257: "neighbour", 272: "you" };
const KEY = /^(early|meat|alarm|clock|snooze|three|hours|problem|neighbour|wahala|sleep|earlier|exercising|reading|books|business|meetings|sunrise|ceo|job|company|immediately|wank|work|except|warnings|salary|deductions|fired|new|own|eye|news|youngest|africa|unemployed|lose)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w.replace(/^neighbor/i, "neighbour");
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover): roommate size, on screen from frame 0, about 1.5 s ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO STOP</div>
      <div style={{ fontSize: 72, color: YEL }}>SNOOZING</div>
      <div style={{ fontSize: 46 }}>YOUR ALARM</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const RING = "sz:102435_old_alarm_clock_ringing";
const SFX: Sfx[] = [
  [0, "sz:691898_snoring", 0.5, W(7)], ...[0, 1, 2, 3, 4, 5].map((i) => [W(7) + 2 + i * 7, "op:113152_hits_bathroomStomp1_wav", 0.4] as Sfx),
  [W(13) + 6, "sz:410359_Torch_Click_1", 0.6], [W(24), RING, 0.8, W(32) - W(24)], [W(32), "sz:410359_Torch_Click_1", 0.9], [W(33), "op:719773_Morning_rooster_crow", 0.4],
  [W(39), RING, 0.6, W(55) - W(39)], [W(55), "fs:384878_Right_Gravel_Footstep_4", 0.4], [W(67), RING, 0.5, W(86) - W(67)], [W(86), RING, 0.5, W(98) - W(88) + W(88) - W(86)],
  [W(98) + 36, "sz:410359_Torch_Click_1", 0.9], [W(112), "op:719773_Morning_rooster_crow", 0.4], [W(124), "sz:484940_Page_Turn_20", 0.7],
  [W(126), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.35, W(132) - W(126)], [W(139), "op:777709_Synced_applause_edited_1", 0.5, 30],
  [W(144), "sz:691898_snoring", 0.6, W(155) - W(144)], [W(165), "op:267246_BerlinGameScene_com_Crowd_Cheer_4", 0.4], [W(180), "op:351304_Cha_Ching_wav", 0.5],
  [W(193) + 40, "fs:784747_Car_Door_Open_Close", 0.6], ...[0, 1, 2].map((i) => [W(205) + 4 + i * 7, "op:648959_Heavy_Book", 0.5] as Sfx), [W(209) + 4, "op:878325_8_Bit_Error_Buzz", 0.5],
  [W(214), "bf:470710_traditional_stamp_wav", 0.9], [W(215), "bf:469704_Djemaa_el_Fna_in_Morocco", 0.4, W(224) - W(215)], [W(224) + 16, "op:584439_Bag_Drop_Hard_Surface_2", 0.4],
  [W(233), RING, 0.9, W(242) - W(233)], [W(242), "sz:410359_Torch_Click_1", 0.9], [W(244), "op:719773_Morning_rooster_crow", 0.4], [W(250), "fs:279004_Channel_Switch_wav", 0.6],
  [W(270) + 6, "op:825292_Fail_Jingle_Party_Horn", 0.6],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/snooze/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={SZ_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, SZ_FRAMES - 16, SZ_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const SnoozeShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < SZ_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [SZ_FRAMES - BLACK - 6, SZ_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const SnoozeSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const SnoozeVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const SnoozeMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const SZ_SHEET = SHOTS.length;
export const SnoozeSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
