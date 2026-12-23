// YouTube Short (1080x1920, 24 fps): "How to Fix One Christmas Light That Won't Come On", the owner's script word for word.
// Owner's rules: wide shots, roommate-size title on screen from frame 0 for about 1.5 s (the cover), small captions and
// tags, no end card, Voice E at 1.32 then 1.1x; the President's last line in his own voice. Generic news (no real logos).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { XB_WORDS } from "./xbWords";
import { YEL } from "./onePctSets";
import { LondonFlat } from "./bfSets";
import { LitHouse, BigBulb, EarthView, StateHall, NewsScreen, LIGHT_MID } from "./xbSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = XB_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const XB_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 40, BLACK = 10;
export const XB_FRAMES = XB_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- people and places ----------------
const ELEC = "Ty", PRES = "The_Boss";
const AJ: V3 = [1.8, 0, 1.2];
const HOUSE = { p: [2.0, 4.4, 17] as V3, l: [0, 3.6, -2] as V3, p2: [1.8, 4.2, 15.6] as V3, fov: 50 };
const HOUSE_MID = { p: [1.4, 4.4, 12.5] as V3, l: [0, 3.4, -2.6] as V3, p2: [1.0, 4.3, 11.2] as V3, fov: 48 };
const face = (p: V3, to: V3) => Math.atan2(to[0] - p[0], to[2] - p[2]);
const lookUp = { look: -0.35 };
const BULB = (lit = false) => () => <BigBulb p={[0, 0, 0]} lit={lit} k={1.5} />;
const BULBCAM = { p: [0, 0.6, 9.5] as V3, l: [0, 0.2, 0] as V3, p2: [0, 0.6, 8.2] as V3, fov: 40, hand: 0.004 };
const CREW: [string, V3, string][] = [["Big_Vegas", [-3.0, 0, 2.0], "helmet"], ["Kaya", [-1.4, 0, 2.8], "helmet"], ["Elizabeth", [0.2, 0, 3.2], "helmet"]];
const ENGINEERS: [string, V3, string][] = [["Big_Vegas", [-4.0, 0, 3.4], "army"], ["Kaya", [-2.4, 0, 4.4], "ranger"], ["Elizabeth", [3.2, 0, 4.2], "army"], [PRES, [4.6, 0, 3.0], "ranger"]];

// ======================================================================================
// shots
// ======================================================================================
// "You just finish decorating your house. After three days of untangling your Christmas lights," (title on top = the cover)
add({ at: 0, set: (s) => <LitHouse on={0} s={s} />, cam: HOUSE, aj: seq(AJ, Math.PI * 0.8, [["Counting", 0, { face: "flat" }]]), ui: (s) => <TagAt s={s} at={W(7)} text="3 DAYS OF UNTANGLING" /> });
// "you decorate your entire house, connect everything,"
add({ at: W(14), set: (s) => <LitHouse on={0} s={s} />, cam: HOUSE, aj: walk([3.5, 0, 0.8], [-1.0, 0, -1.8], 40, { face: "flat" }, "Walking", "Lifting") });
// "and switch it on."
add({ at: W(22), set: (s) => <Live s={s} r={(g) => <LitHouse on={ramp(g, W(24), W(24) + 4)} s={s} />} />, cam: HOUSE, aj: seq(AJ, Math.PI, [["Neutral_Idle", 0, { face: "flat" }], ["Victory", W(24) - W(22), { face: "smile", once: true }]]) });
// "The lights are so bright they illuminate the whole neighbourhood."
add({ at: W(25), set: (s) => <LitHouse on={1} s={s} />, cam: { p: [-8, 6.5, 26], l: [-4, 3.2, -4], p2: [-7, 6.0, 23], fov: 52 },
  cast: [c("Kaya", seq([-12, 0, 4], 0.6, [["Surprised", 0, { face: "shock", once: true }]])), c("Elizabeth", seq([-9, 0, 5.5], 0.4, [["Looking_Around", 0, { face: "shock" }]]))] });
// "The display becomes so massive that it's visible from space."
add({ at: W(35), set: (s) => <EarthView s={s} />, cam: { p: [0, 1.5, 34], l: [0, 0.5, 0], p2: [0.8, 1.8, 26], fov: 40, hand: 0 }, ui: (s) => <TagAt s={s} at={W(42)} text="VISIBLE FROM SPACE" /> });
// "CNN picks it up."
add({ at: W(45), set: (s) => <LondonFlat s={s} phone={false}><NewsScreen s={s} head="BREAKING: HOUSE SEEN FROM SPACE" p={[1.8, 3.2, -4.8]} k={1.3} /></LondonFlat>, cam: { p: [3.0, 4.2, 6.8], l: [0.6, 2.6, -3.4], p2: [2.7, 4.1, 6.0], fov: 50 },
  aj: seq([-0.4, 0.95, -3.0], 0, [["Sitting_Idle", -30, { face: "shock", look: -0.1 }]]) });
// "The President shares it."
add({ at: W(49), set: () => <StateHall sign="OFFICE OF THE PRESIDENT" />, cam: { p: [2.6, 4.4, 9.0], l: [0, 2.4, -3.6], p2: [2.2, 4.2, 8.0], fov: 50 },
  cast: [c(PRES, seq([0, 0.4, -4.9], 0, [["Texting", 0, { face: "smile", hold: "phone" }]]))], ui: (s) => <TagAt s={s} at={s + 6} text="SHARED BY THE PRESIDENT" /> });
// "You're invited to switch on the national Christmas lights on live television."
add({ at: W(53), set: (s) => <Live s={s} r={(g) => <StateHall stage sign="NATIONAL CHRISTMAS LIGHTS" lever={ramp(g, W(63), W(64))} />} />, cam: { p: [1.4, 4.6, 11], l: [0.8, 2.4, -4.0], p2: [1.2, 4.4, 9.8], fov: 50 },
  aj: walk([-1.0, 0.4, -2.4], [2.6, 0.4, -3.6], 30, { face: "smile" }, "Walking", "Waving"), cast: [c(PRES, seq([-0.6, 0.4, -3.4], 0.6, [["Clapping", 0, { face: "smile" }]]))], ui: (s) => <TagAt s={s} at={W(63)} text="LIVE ON TV" bg="#e3262f" fg="#fff" /> });
// "Everything is perfect."
add({ at: W(65), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE, aj: seq(AJ, Math.PI, [["Happy_Idle", 0, { face: "smile" }]]) });
// "Except one bulb."
add({ at: W(68), set: BULB(false), cam: BULBCAM });
// "One tiny bulb in the middle refuses to come on."
add({ at: W(71), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE_MID, aj: seq([1.6, 0, 2.6], Math.PI * 0.9, [["Pointing", 0, { face: "flat", ...lookUp }]]),
  ui: (s) => <Live s={s} r={(g) => g < W(73) ? null : <div style={{ position: "absolute", left: 540 - 70, top: 820 - 70, width: 140, height: 140, borderRadius: 80, border: "8px solid #e5484d", ...pop(g - W(73), 0, 6) }} />} /> });
// "You try switching it off and on again."
add({ at: W(81), set: (s) => <Live s={s} r={(g) => { const t = g - W(84); const on = t < 0 ? 1 : t < 8 ? 0 : t < 14 ? 1 : t < 20 ? 0 : 1; return <LitHouse on={on} s={s} plug plugged={false} />; }} />, cam: HOUSE,
  aj: seq([-2.4, 0, 1.6], Math.PI * 0.8, [["Putting_Down", 0, { face: "flat" }]]) });
// "Nothing."
add({ at: W(89), set: BULB(false), cam: BULBCAM });
// "You replace the bulb."
add({ at: W(90), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE_MID, aj: seq([0.2, 0, -1.6], Math.PI, [["Lifting", 0, { face: "flat", once: true, ...lookUp }]]) });
// "Still nothing."
add({ at: W(94), set: BULB(false), cam: { ...BULBCAM, p: [0.8, 0.8, 8.4], p2: [0.6, 0.7, 7.4] } });
// "At this point, you call an electrician."
add({ at: W(96), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE, aj: seq(AJ, Math.PI * 0.6, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]) });
// "He arrives, examines the entire display, and tells you the problem is bigger than he expected."
add({ at: W(103), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE, aj: seq(AJ, Math.PI * 1.2, [["Neutral_Idle", 0, { face: "flat" }]]),
  cast: [c(ELEC, (g, s) => g - s < 26 ? walk([8, 0, 4], [0, 0, 1.6], 26, { hat: "helmet", face: "flat" })(g, s) : seq([0, 0, 1.6], Math.PI * 0.9, [["Looking_Around", 26, { hat: "helmet", face: "flat", ...lookUp }], ["Shaking_Head_No", W(110) - W(103), { hat: "helmet", face: "flat" }]])(g, s))],
  ui: (s) => <TagAt s={s} at={W(115)} text={"\"IT'S BIGGER THAN I THOUGHT\""} /> });
// "Three more electricians arrive just to come and check what's wrong with the one bulb that refuses to on."
add({ at: W(119), set: (s) => <LitHouse on={1} s={s} />, cam: HOUSE, aj: seq(AJ, Math.PI, [["Neutral_Idle", 0, { face: "flat" }]]),
  cast: [c(ELEC, seq([0, 0, 1.6], Math.PI, [["Thinking", 0, { hat: "helmet", face: "flat" }]])), ...CREW.map(([m, p, h], i) => c(m, (g, s) => g - s < 30 + i * 6 ? walk([-10 + i, 0, 6], p, 30 + i * 6, { hat: h as "helmet", face: "flat" })(g, s) : seq(p, Math.PI, [["Looking_Around", 30 + i * 6, { hat: h as "helmet", face: "flat", ...lookUp }]])(g, s)))],
  ui: (s) => <TagAt s={s} at={W(121)} text="+3 ELECTRICIANS" /> });
// "Then engineers from different countries flew, yet they don't know what is faulty in the bulb."
add({ at: W(138), set: (s) => <LitHouse on={1} s={s} />, cam: { p: [1.4, 5.0, 19], l: [0, 3.0, 0], p2: [1.2, 4.8, 17.4], fov: 52 }, aj: seq(AJ, Math.PI, [["Neutral_Idle", 0, { face: "flat" }]]),
  cast: [c(ELEC, seq([0, 0, 1.6], Math.PI, [["Shrugging", 0, { hat: "helmet", face: "flat" }]])), ...ENGINEERS.map(([m, p, h], i) => c(m, seq(p, face(p, LIGHT_MID), [[i % 2 ? "Thinking" : "Shrugging", -i * 9, { hat: h as "army", face: "flat", ...lookUp }]])))],
  ui: (s) => <TagAt s={s} at={W(142)} text="ENGINEERS FROM 12 COUNTRIES" /> });
// "Then a government committee is formed to investigate the missing light."
add({ at: W(154), set: () => <StateHall committee sign="COMMITTEE ON THE MISSING LIGHT" />, cam: { p: [1.0, 4.6, 10], l: [0, 2.2, -4.0], p2: [0.9, 4.4, 9], fov: 50 },
  cast: [c(PRES, seq([0, 0, -5.0], 0, [["Talking", 0, { face: "talk" }]])), c("Kaya", seq([-2.4, 0, -5.0], 0, [["Head_Nod_Yes", 0, { face: "flat" }]])), c("Elizabeth", seq([2.4, 0, -5.0], 0, [["Thinking", 0, { face: "flat" }]]))] });
// "NASA even sends a team to examine the display from space."
add({ at: W(165), set: (s) => <EarthView s={s} />, cam: { p: [10, 5, 28], l: [2, 1.5, 2], p2: [9, 4.6, 25], fov: 44, hand: 0 },
  cast: [c(ELEC, (g, s) => ({ ...seq([4.6, 3.2, 9.0], -2.4, [["Treading_Water", 0, { hat: "space", face: "flat" }]])(g, s), pos: [4.6, 3.2 + 0.2 * Math.sin((g - s) / 12), 9.0] as V3 }))],
  ui: (s) => <TagAt s={s} at={W(169)} text="SPACE TEAM" /> });
// "Meanwhile, the whole country is waiting for the final bulb to come on."
add({ at: W(176), set: (s) => <LitHouse on={1} s={s} />, cam: { p: [-1.0, 5.0, 20], l: [0, 3.0, 0], p2: [-0.8, 4.8, 18.4], fov: 52 },
  cast: [["Kaya", [-5, 0, 6]], ["Elizabeth", [-2.5, 0, 7]], ["Big_Vegas", [2.5, 0, 7.2]], [PRES, [5, 0, 6]], [ELEC, [0, 0, 6.4]]].map(([m, p], i) => c(m as string, seq(p as V3, Math.PI, [["Neutral_Idle", -i * 11, { face: "flat", ...lookUp }]]))),
  ui: (s) => <TagAt s={s} at={s + 4} text="THE WHOLE COUNTRY IS WAITING" /> });
// "After two weeks of investigation, they finally identify the problem."
add({ at: W(189), set: (s) => <LitHouse on={1} s={s} plug plugged={false} />, cam: HOUSE, aj: seq(AJ, Math.PI * 1.1, [["Neutral_Idle", 0, { face: "flat" }]]),
  cast: [c(ELEC, seq([-2.2, 0, 2.8], Math.PI * 0.85, [["Pointing", 0, { hat: "helmet", face: "shock", look: 0.3 }]])), ...CREW.map(([m, p, h]) => c(m, seq([p[0] - 0.6, 0, p[2] + 1.0], face(p, [-3, 0, 1.6]), [["Thinking", 0, { hat: h as "helmet", face: "flat" }]])))],
  ui: (s) => <TagAt s={s} at={s + 2} text="2 WEEKS LATER" /> });
// "The bulb isn't faulty."
add({ at: W(199), set: BULB(false), cam: BULBCAM, ui: (s) => <TagAt s={s} at={W(201)} text="NOT FAULTY" bg="#2fb37a" fg="#fff" /> });
// "It's not connected to the power supply."
add({ at: W(203), set: (s) => <LitHouse on={1} s={s} plug plugged={false} />, cam: { p: [-0.4, 3.0, 7.0], l: [-2.8, 0.8, 1.6], p2: [-0.6, 2.8, 6.2], fov: 46, hand: 0.004 },
  ui: (s) => <TagAt s={s} at={W(205)} text="NOT PLUGGED IN" bg="#e5484d" fg="#fff" /> });
// "You look at the electrician."  "He looks at you."
const PAIR = (who: "aj" | "elec") => ({ set: (s: number) => <LitHouse on={1} s={s} plug />, cam: { p: [6.5, 4.2, 11] as V3, l: [0.6, 2.2, 1.0] as V3, p2: [6.0, 4.1, 10.2] as V3, fov: 48 },
  aj: seq([1.6, 0, 1.4], -Math.PI / 2, [["Neutral_Idle", 0, { face: who === "aj" ? "flat" : "flat" }]]), cast: [c(ELEC, seq([-0.2, 0, 1.4], Math.PI / 2, [[who === "elec" ? "Shrugging" : "Neutral_Idle", 0, { hat: "helmet", face: who === "elec" ? "smile" : "flat", once: true }]]))] });
add({ at: W(210), ...PAIR("aj") });
add({ at: W(215), ...PAIR("elec") });
// "Then the President calls and said:"
add({ at: W(219), set: (s) => <LitHouse on={1} s={s} plug />, cam: HOUSE, aj: seq(AJ, Math.PI * 0.8, [["Talking_Phone_Pacing", 0, { face: "flat", phoneEar: true }]]), cast: [c(ELEC, seq([-0.2, 0, 1.4], 2.6, [["Neutral_Idle", 0, { hat: "helmet", face: "flat" }]]))],
  ui: (s) => <TagAt s={s} at={s + 2} text="📞 THE PRESIDENT" /> });
// "Merry Christmas, and happy New Year in advance." (the President, in his own voice)
add({ at: W(225), set: () => <StateHall sign="OFFICE OF THE PRESIDENT" />, cam: { p: [2.0, 4.2, 8.4], l: [0, 2.4, -3.6], p2: [1.7, 4.0, 7.4], fov: 50 },
  cast: [c(PRES, seq([0, 0.4, -4.9], 0, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]]))] });
// the silent stare (no end card)
add({ at: XB_VOICE_END, set: (s) => <LitHouse on={1} s={s} plug />, cam: { p: [4.0, 4.0, 10], l: [1.6, 2.4, 1.0], p2: [3.6, 3.9, 9], fov: 48, hand: 0.003 }, aj: seq(AJ, 0.4, [["Neutral_Idle", 0, { face: "flat", hold: "phone", blinkOff: 20 }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : XB_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 2: "finish", 34: "neighbourhood.", 224: "said:", 225: "\"Merry", 232: "advance.\"" };
const KEY = /^(christmas|lights|house|switch|bright|neighbourhood|space|cnn|president|live|television|perfect|except|bulb|middle|nothing|electrician|electricians|bigger|engineers|countries|faulty|government|committee|nasa|country|two|weeks|problem|connected|power|"merry|advance)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3 || i === 224) { o.push({ a, b: i }); a = i + 1; } }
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
      <div style={{ fontSize: 46 }}>HOW TO FIX ONE</div>
      <div style={{ fontSize: 72, color: YEL }}>CHRISTMAS LIGHT</div>
      <div style={{ fontSize: 46 }}>THAT WON'T COME ON</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SWITCH = "op:587032_Light_Switch", CRICKETS = "op:535761_Sketchy_Neighborhood_Night_Crickets_and_";
export const XB_SFX: Sfx[] = [
  [0, CRICKETS, 0.3, W(25)], [W(24), SWITCH, 0.9], [W(24) + 2, "op:446582_Light_turn_on", 0.6], [W(25), "op:867051_Medium_Crowd_Walla", 0.3, W(35) - W(25)],
  [W(35), "fs:714699_Enchanted_cave", 0.3, W(45) - W(35)], [W(45), "fs:279004_Channel_Switch_wav", 0.6], [W(49) + 6, "fs:530480_Notification_Sound", 0.6],
  [W(53), "op:777709_Synced_applause_edited_1", 0.35, W(65) - W(53)], [W(63), SWITCH, 0.8], [W(68), "op:400194_power_cut", 0.4],
  [W(84), SWITCH, 0.8], [W(84) + 8, SWITCH, 0.8], [W(84) + 14, SWITCH, 0.8], [W(84) + 20, SWITCH, 0.8], [W(92), "fs:743246_Move_Stone_Rune_4", 0.4],
  [W(96) + 4, "rm:245860_old_telephone_dialing_wav", 0.5], [W(103), "fs:571952_Footsteps_Gravel_Dirt_4", 0.5], [W(119), "fs:571952_Footsteps_Gravel_Dirt_4", 0.5],
  [W(138), "op:369482_Small_Aircraft_Katana_DV20_outside", 0.4, 50], [W(154), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.35, W(165) - W(154)],
  [W(165), "fs:714699_Enchanted_cave", 0.3, W(176) - W(165)], [W(176), "op:867051_Medium_Crowd_Walla", 0.3, W(189) - W(176)], [W(176), "fs:877805_Slow_Heartbeat_Deep_Steady_Pulse", 0.3, W(189) - W(176)],
  [W(203), "op:477621_Power_Cord_Plug_1_2", 0.6], [W(205), "fs:749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.6], [W(219), "op:384485_cell_phone_vibrate_wood_table_loopable_w", 0.5, W(225) - W(219)],
  [XB_VOICE_END + 6, "op:825292_Fail_Jingle_Party_Horn", 0.4],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && XB_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/bulb/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={XB_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, XB_FRAMES - 16, XB_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const BulbShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < XB_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [XB_FRAMES - BLACK - 6, XB_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const BulbSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const BulbVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const BulbMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const XB_SHEET = SHOTS.length;
export const BulbSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
