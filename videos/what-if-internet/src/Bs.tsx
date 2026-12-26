// YouTube Short (1080x1920, 24 fps): "How to Sit Next to Your Best Friend in Class". Our own take on a viral school
// "how to" format (hook, numbered tricks on a chalkboard, each acted out), with Aj in the 3D classroom. Two cuts from one
// voice: the full minute (six tricks) and a 30 s cut (the first three). Owner's rules: wide shots, roommate-size title on
// screen from frame 0 for about 1.5 s (the cover), small captions and tags, no end card, Voice E at 1.32 then 1.1x.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { BS_WORDS } from "./bsWords";
import { YEL } from "./onePctSets";
import { Classroom, Board, SEAT, FACE_BOARD, TEACH_DESK } from "./bsSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = BS_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 44, BLACK = 10;
export const BS_VOICE_END = WD[WD.length - 1].end + 2;
export const BS_FRAMES = BS_VOICE_END + FACE + BLACK;
const CUT30_WORD = 102; // "...nobody checks the seating chart."
export const BS30_VOICE_END = WD[CUT30_WORD].end + 2;
export const BS30_FRAMES = BS30_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ---------------- the seating chart (small panel, top right) ----------------
type Chart = Record<string, string>; // "col,row" -> name
const Seating: React.FC<{ s: number; a: Chart; b?: Chart; swap?: number; mark?: string[]; stamp?: number }> = ({ s, a, b, swap, mark = [], stamp }) => {
  const g = useCurrentFrame() + s; const k = ease((g - s) / 10); const cur = b && swap !== undefined && g >= swap ? b : a; const fresh = b && swap !== undefined && g >= swap && g < swap + 8;
  return <div style={{ position: "absolute", right: 40, top: 210, width: 380, borderRadius: 18, background: "#fbfaf4", padding: "16px 16px 20px", boxShadow: "0 30px 70px rgba(0,0,0,0.45)", fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(2deg)` }}>
    <div style={{ fontSize: 22, fontWeight: 900, color: "#1c2230", textAlign: "center", letterSpacing: 2 }}>SEATING CHART</div>
    <div style={{ margin: "6px auto 10px", width: 160, height: 18, borderRadius: 4, background: "#2f4a3a", color: "#fff", fontSize: 12, fontWeight: 800, textAlign: "center", lineHeight: "18px" }}>BOARD</div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 18px 1fr 1fr", gap: 6 }}>
      {[0, 1, 2].map((r) => [0, 1, -1, 2, 3].map((col) => { if (col < 0) return <div key={`${r}x`} />; const n = cur[`${col},${r}`] ?? ""; const hot = mark.includes(n);
        return <div key={`${r}-${col}`} style={{ height: 46, borderRadius: 8, background: hot ? YEL : n ? "#e3ecf7" : "#eeeae0", border: hot ? "3px solid #111" : "2px solid #c9c2b0", fontSize: 17, fontWeight: 900, color: "#1c2230", textAlign: "center", lineHeight: "42px", transform: fresh && n ? `scale(${1 + 0.2 * (1 - (g - swap!) / 8)})` : undefined }}>{n}</div>; }))}</div>
    {stamp !== undefined && g >= stamp && <div style={{ position: "absolute", left: 70, top: 110, border: "6px solid #2fb37a", color: "#2fb37a", fontWeight: 900, fontSize: 40, padding: "2px 14px", borderRadius: 10, background: "rgba(251,250,244,0.9)", transform: `rotate(-12deg) scale(${1 + 0.5 * Math.max(0, 1 - (g - stamp) / 5)})` }}>NOT CHECKED</div>}
  </div>; };

// ---------------- people and places ----------------
const FRIEND = "Ty", TEACHER = "The_Boss", NEWT = "Elizabeth", KID1 = "Kaya", KID2 = "Big_Vegas";
const BACK = { p: [4.2, 5.7, 9.1] as V3, l: [-0.8, 1.6, -3.5] as V3, p2: [3.9, 5.5, 8.4] as V3, fov: 60 };
const BOARD = { p: [0, 3.75, 0.4] as V3, l: [0, 3.75, -6.85] as V3, p2: [0, 3.75, -0.4] as V3, fov: 50, hand: 0.01 };
const PAIR = { p: [3.8, 3.9, -6.6] as V3, l: [3.8, 2.4, -0.6] as V3, p2: [3.8, 3.8, -6.2] as V3, fov: 66 };
const DOORCAM = { p: [-3.5, 5.4, 6.5] as V3, l: [4.0, 1.8, -3.5] as V3, p2: [-3.1, 5.2, 5.8] as V3, fov: 56 };
const TDESK = { p: [0.0, 5.0, 4.4] as V3, l: [3.6, 2.2, -3.6] as V3, p2: [0.3, 4.8, 3.8] as V3, fov: 56 };
const sit = (col: number, r: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}): ActFn => seq(SEAT(col, r), FACE_BOARD, [[clip, -((col * 7 + r * 11) % 30), { face: "flat", ...o }]]);
const kids = (skip: string[] = []): CastM[] => [[KID1, 1, 0], [KID2, 0, 1]].filter(([m]) => !skip.includes(m as string)).map(([m, col, r]) => c(m as string, sit(col as number, r as number)));
const room = (b?: Board, extra: Partial<React.ComponentProps<typeof Classroom>> = {}) => (s: number) => <Classroom s={s} board={b} {...extra} />;
const TEACH_STAND: V3 = [1.4, 0, -4.4];
const teacher = (clip = "Talking", o: Record<string, unknown> = {}, p: V3 = TEACH_STAND, rot = 0): CastM => c(TEACHER, seq(p, rot, [[clip, 0, { face: "talk", ...o }]]));
const trick = (n: number, l2: string, l3: string, doodle: Board["doodle"]) => (at: number) => add({ at, set: room({ lines: [`TRICK ${n}`, l2, l3], at, per: 0.5, doodle }), cam: BOARD });
const FAR: Chart = { "0,2": "YOU", "3,0": "BFF", "1,0": "KAYA", "0,1": "VEGAS" };
const NEAR: Chart = { "2,0": "YOU", "3,0": "BFF", "1,0": "KAYA", "0,1": "VEGAS" };

// ======================================================================================
// shots
// ======================================================================================
// "How to trick your teacher into letting you sit next to your best friend." (title = cover)
add({ at: 0, set: room(), cam: { p: [-1.0, 4.4, 2.2], l: [-5.0, 1.8, 5.8], p2: [-1.3, 4.2, 2.6], fov: 50 }, aj: sit(0, 2, "Sitting_Idle", { face: "sad", look: -0.1 }), cast: [...kids(), teacher("Talking", { hold: "book" })] });
add({ at: W(8), set: room(), cam: { p: [4.2, 5.7, 9.1], l: [2.0, 1.6, -3.5], p2: [3.9, 5.5, 8.4], fov: 60 }, aj: sit(0, 2, "Sitting_Idle", { face: "sad" }), cast: [c(FRIEND, sit(3, 0, "Sitting_Idle")), ...kids(), teacher("Talking", { hold: "book" })],
  ui: (s) => <Seating s={s} a={FAR} mark={["YOU", "BFF"]} /> });
// "Trick one: the fake fight."
trick(1, "THE FAKE", "FIGHT", "fight")(W(14));
// "Walk into class arguing like you can't stand each other."
const IN_A: V3 = [7.4, 0, -5.4], IN_B: V3 = [7.4, 0, -4.4], STOP_A: V3 = [2.2, 0, -3.0], STOP_B: V3 = [3.6, 0, -2.9];
const argue = (from: V3, to: V3, rot: number, clips: string[], face: string): ActFn => (g, s) => g - s < 34 ? walk(from, to, 34, { face: face as "angry" })(g, s)
  : seq(to, rot, clips.map((k, i) => [k, 34 + i * 26, { face: face as "angry" }] as [string, number, Record<string, unknown>]))(g, s);
add({ at: W(19), set: room(undefined, { door: 1 }), cam: DOORCAM, aj: argue(IN_A, STOP_A, Math.PI / 2, ["Pointing", "Shaking_Head_No", "Pointing"], "angry"),
  cast: [c(FRIEND, argue(IN_B, STOP_B, -Math.PI / 2, ["Shaking_Head_No", "Pointing", "Shaking_Head_No"], "angry")), ...kids(), teacher("Thinking", { face: "flat" }, [-1.0, 0, -4.6], 0.6)],
  ui: (s) => <><TagAt s={s} at={W(24)} text="WE CAN'T STAND EACH OTHER 😤" /></> });
// "Teachers split up best friends,"
add({ at: W(29), set: room(), cam: TDESK, cast: [c(TEACHER, seq([TEACH_DESK[0], 0, TEACH_DESK[2] + 1.6], 0.2, [["Pointing", 0, { face: "talk" }]])), ...kids()],
  ui: (s) => <Seating s={s} a={{ "0,0": "BFF", "3,1": "BFF", "1,0": "KAYA", "0,1": "VEGAS" }} b={{ "0,2": "BFF", "3,0": "BFF", "1,0": "KAYA", "0,1": "VEGAS" }} swap={W(31)} /> });
// "but they always seat enemies together, so they learn to get along."
add({ at: W(34), set: room(), cam: TDESK, cast: [c(TEACHER, seq([TEACH_DESK[0], 0, TEACH_DESK[2] + 1.6], 0.2, [["Head_Nod_Yes", 0, { face: "smile" }]])), ...kids()],
  ui: (s) => <Seating s={s} a={FAR} b={NEAR} swap={W(37) + 2} mark={["YOU", "BFF"]} /> });
add({ at: W(40), set: room(), cam: PAIR, aj: (g, s) => sit(2, 0, g - s < 20 ? "Sitting_Disapproval" : "Sitting_Laughing", { face: g - s < 20 ? "angry" : "smile" })(g, s),
  cast: [c(FRIEND, (g, s) => sit(3, 0, g - s < 20 ? "Sitting_Disapproval" : "Sitting_Laughing")(g, s)), ...kids()], ui: (s) => <TagAt s={s} at={s + 20} text="IT WORKED 😏" /> });
// "Trick two: the bad eyes."
trick(2, "THE BAD", "EYES", "eyes")(W(46));
// "Squint at the board and say you can only see it from one desk."
add({ at: W(51), set: room(undefined, { eye: true }), cam: { p: [-3.6, 4.0, 0.4], l: [-5.0, 2.0, 6.0], p2: [-3.8, 3.9, 1.0], fov: 50 }, aj: sit(0, 2, "Sitting_Talking", { face: "confused" }), cast: [c(KID1, sit(1, 0))],
  ui: (s) => <TagAt s={s} at={W(55)} text="I CAN'T SEE THE BOARD 😣" /> });
add({ at: W(58), set: room(undefined, { eye: true }), cam: BACK, aj: (g, s) => g < W(62) ? sit(0, 2, "Sitting_Talking", { face: "talk" })(g, s) : seq(SEAT(0, 2), FACE_BOARD, [["Pointing", 0, { face: "talk" }]])(g, s),
  cast: [c(FRIEND, sit(3, 0)), c(KID1, sit(1, 0)), teacher("Thinking", { face: "flat" }, [-1.6, 0, -4.2], 0.4)] });
// "The desk right next to your best friend."
add({ at: W(65), set: room(), cam: { p: [-1.5, 4.6, 6.0], l: [3.6, 1.8, -1.5], p2: [-1.2, 4.4, 5.4], fov: 52 }, aj: (g, s) => g - s < 26 ? walk([0.2, 0, -3.0], [2.6, 0, -2.9], 26, { face: "smile" })(g, s) : seq(SEAT(2, 0), FACE_BOARD, [["Stand_To_Sit", 26, { face: "smile", once: true }], ["Sitting_Idle", 56, { face: "smile" }]])(g, s), cast: [c(FRIEND, sit(3, 0, "Sitting_Idle", { face: "smile" })), ...kids()],
  ui: (s) => <TagAt s={s} at={W(70)} text="PERFECT VIEW 👀" /> });
// "Trick three: the early bird."
trick(3, "THE EARLY", "BIRD", "clock")(W(73));
// "Get to class before everyone else, sit next to your friend, and start writing straight away."
add({ at: W(78), set: room({}, { door: 1, clock: 7.0 }), cam: DOORCAM, aj: walk(IN_A, [2.6, 0, -2.9], 40, { face: "smile", pack: true }), cast: [c(FRIEND, sit(3, 0, "Sitting_Idle", { face: "smile" }))], ui: (s) => <TagAt s={s} at={s + 4} text="7:00 AM" /> });
add({ at: W(84), set: room({}, { clock: 7.0 }), cam: PAIR, aj: (g, s) => g < W(89) ? sit(2, 0, "Sitting_Idle", { face: "smile" })(g, s) : sit(2, 0, "Sitting_Talking", { face: "flat", hold: "note", look: 0.35 })(g, s),
  cast: [c(FRIEND, (g, s) => g < W(89) ? sit(3, 0, "Sitting_Idle", { face: "smile" })(g, s) : sit(3, 0, "Sitting_Talking", { look: 0.35, hold: "book" })(g, s))] });
// "Look busy enough, and nobody checks the seating chart."
add({ at: W(94), set: room({ lesson: true }, { door: 1 }), cam: TDESK, aj: sit(2, 0, "Sitting_Talking", { face: "flat", hold: "note", look: 0.35 }),
  cast: [c(FRIEND, sit(3, 0, "Sitting_Talking", { look: 0.35, hold: "book" })), ...kids(), c(TEACHER, (g, s) => g - s < 22 ? walk([7.2, 0, -5.2], [4.4, 0, -3.2], 22, { face: "flat" })(g, s) : seq([4.4, 0, -3.2], 2.6, [["Shrugging", 22, { face: "flat", once: true }], ["Neutral_Idle", 60]])(g, s))],
  ui: (s) => <Seating s={s} a={NEAR} mark={["YOU", "BFF"]} stamp={W(99)} /> });
// ---------------- (the 30 s cut ends here) ----------------
// "Trick four: the study buddy."
trick(4, "THE STUDY", "BUDDY", "math")(W(103));
// "Tell your teacher your friend is helping you with maths."
add({ at: W(108), set: room(), cam: { p: [-1.6, 4.8, 1.2], l: [3.8, 1.9, -3.8], p2: [-1.2, 4.6, 0.7], fov: 52 }, aj: seq([3.0, 0, -2.6], 2.6, [["Talking", 0, { face: "talk" }]]), cast: [c(FRIEND, seq([4.6, 0, -2.4], 3.4, [["Happy_Idle", 0, { hold: "book" }]])), c(TEACHER, seq([TEACH_DESK[0], 0, TEACH_DESK[2] - 1.3], 0, [["Sitting_Idle", -10]])), ...kids()],
  ui: (s) => <TagAt s={s} at={W(114)} text="MATHS HELP 📚" /> });
// "Teachers love that."
add({ at: W(118), set: room(), cam: { p: [-1.2, 4.6, 0.7], l: [3.8, 1.9, -3.8], fov: 52 }, aj: seq([3.0, 0, -2.6], 2.6, [["Happy_Idle", 0, { face: "smile" }]]), cast: [c(FRIEND, seq([4.6, 0, -2.4], 3.4, [["Happy_Idle", 0, { hold: "book" }]])), c(TEACHER, seq([TEACH_DESK[0], 0, TEACH_DESK[2] - 1.3], 0, [["Sitting_Laughing", 0]])), ...kids()],
  ui: (s) => <TagAt s={s} at={s + 4} text="❤️" /> });
// "Small problem: your friend is worse at maths than you."
add({ at: W(121), set: room({ sum: "2 + 2 = 22", sumAt: W(125) }), cam: { p: [2.6, 4.4, 1.0], l: [0.2, 3.0, -6.85], p2: [2.4, 4.3, 0.2], fov: 52 },
  aj: seq([2.6, 0, -4.4], -0.5, [["Neutral_Idle", 0, { face: "flat" }], ["Defeated", W(127) - W(121), { face: "sad", once: true }]]), cast: [c(FRIEND, seq([0.4, 0, -5.9], Math.PI, [["Writing", 0]]))],
  ui: (s) => <TagAt s={s} at={W(121) + 2} text="SMALL PROBLEM" bg="#e5484d" fg="#fff" /> });
// "Trick five: the new teacher."
trick(5, "THE NEW", "TEACHER", "new")(W(131));
// "When a new teacher comes in, tell them you two always sit together."
add({ at: W(136), set: room(undefined, { door: 1 }), cam: TDESK, cast: [c(NEWT, walk([7.4, 0, -5.4], [4.2, 0, -3.4], 30, { face: "smile" }, "Walking", "Waving")), ...kids()], ui: (s) => <TagAt s={s} at={s + 6} text="NEW TEACHER" /> });
add({ at: W(142), set: room(), cam: { p: [0.6, 4.8, 4.2], l: [3.0, 2.0, -3.2], p2: [0.9, 4.6, 3.6], fov: 54 }, aj: seq([2.4, 0, -3.0], 1.79, [["Talking", 0, { face: "talk" }]]), cast: [c(FRIEND, seq([1.2, 0, -2.8], 1.7, [["Head_Nod_Yes", 0]])), c(NEWT, seq([4.6, 0, -3.2], -1.6, [["Neutral_Idle", 0]]))],
  ui: (s) => <TagAt s={s} at={W(146)} text="WE ALWAYS SIT TOGETHER 😇" /> });
// "They have no idea, so they just say yes."
add({ at: W(149), set: room(), cam: TDESK, cast: [c(NEWT, seq([4.2, 0, -3.4], 0.4, [["Shrugging", 0, { once: true }], ["Head_Nod_Yes", W(155) - W(149)]])), ...kids()], ui: (s) => <TagAt s={s} at={W(156)} text="SURE! 👍" /> });
// "Trick six: the good student."
trick(6, "THE GOOD", "STUDENT", "halo")(W(158));
// "Be so quiet all term that your teacher lets you pick your own seat."
add({ at: W(163), set: room({ lesson: true }), cam: { p: [-1.6, 4.2, 3.4], l: [-5.0, 1.8, 6.0], p2: [-1.9, 4.0, 3.8], fov: 52 }, aj: sit(0, 2, "Sitting_Idle", { face: "flat" }),
  cast: [c(KID2, sit(0, 1, "Sitting_Yell")), c(KID1, sit(1, 1, "Sitting_Laughing"))],
  ui: (s) => <Live s={s} r={(g) => <TagAt s={s} at={s + 2} text={g < W(166) ? "WEEK 1 🤫" : g < W(168) ? "WEEK 6 🤫" : "WEEK 12 🤫"} />} /> });
add({ at: W(169), set: room(), cam: BACK, aj: sit(0, 2, "Sitting_Idle", { face: "smile" }), cast: [teacher("Pointing", { face: "talk" }, [-1.2, 0, 1.6], -0.71), ...kids()], ui: (s) => <TagAt s={s} at={W(173)} text="PICK ANY SEAT" /> });
// "It works. You finally sit next to your best friend."
add({ at: W(177), set: room(), cam: PAIR, aj: sit(2, 0, "Sitting_Laughing", { face: "smile" }), cast: [c(FRIEND, sit(3, 0, "Sitting_Laughing")), ...kids()], ui: (s) => <TagAt s={s} at={s + 4} text="FINALLY 🎉" /> });
// "Small problem: you talk so much on the first day, your teacher moves you."
add({ at: W(187), set: room({ lesson: true }), cam: PAIR, aj: sit(2, 0, "Sitting_Talking", { face: "talk" }), cast: [c(FRIEND, sit(3, 0, "Sitting_Talking")), ...kids()],
  ui: (s) => <><TagAt s={s} at={W(187) + 2} text="SMALL PROBLEM" bg="#e5484d" fg="#fff" /><TagAt s={s} at={W(190)} text="BLAH BLAH BLAH 💬" top={340} /></> });
add({ at: W(197), set: room(), cam: { p: [-3.0, 4.8, 3.4], l: [2.6, 1.8, -1.6], p2: [-2.6, 4.6, 2.9], fov: 56 }, aj: sit(2, 0, "Sitting_Idle", { face: "shock" }), cast: [teacher("Pointing", { face: "angry" }, [1.0, 0, -2.6], 0.9), c(FRIEND, sit(3, 0)), ...kids()], ui: (s) => <TagAt s={s} at={s + 6} text="MOVE. NOW." bg="#e5484d" fg="#fff" /> });
// "Now you sit next to your teacher." then a silent beat (no end card)
add({ at: W(201), set: room(undefined, { extraDesk: true }), cam: { p: [-4.4, 4.0, -4.6], l: [3.0, 1.7, -4.6], p2: [-3.9, 3.9, -4.6], fov: 56 },
  aj: seq([1.6, 0, -3.4 + 0.0], FACE_BOARD, [["Sitting_Idle", 0, { face: "sad" }]]), cast: [c(TEACHER, seq([TEACH_DESK[0], 0, TEACH_DESK[2] - 1.3], 0, [["Sitting_Disapproval", 0]]))] });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : BS_FRAMES }));

// ---------------- captions ----------------
const SHOW: Record<number, string> = { 15: "one:", 47: "two:", 74: "three:", 104: "four:", 132: "five:", 159: "six:", 122: "problem:", 188: "problem:", 96: "enough," };
const KEY = /^(trick|teacher|best|friend|fake|fight|arguing|enemies|together|bad|eyes|squint|board|desk|early|bird|writing|busy|seating|chart|study|buddy|maths|love|worse|new|yes|good|student|quiet|seat|works|finally|talk|moves|small|problem)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(SHOW[i] ?? WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w;
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover) ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO SIT NEXT TO YOUR</div>
      <div style={{ fontSize: 72, color: YEL }}>BEST FRIEND</div>
      <div style={{ fontSize: 46 }}>IN CLASS</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const CHALK = "bs:233049_Chalk_wav", BELL = "bs:439444__2_wav", ROOM = "bs:806511_School_Ambience_Kampot_Cambodia_May_10_2", PENCIL = "bs:335509_writing_long_sketch_01", DOOR = "bs:471923_66_PuertaAbri_ndose2_wav", POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav";
const TRICKS = [14, 46, 73, 103, 131, 158];
const SCENES: [number, number][] = [[0, 14], [19, 46], [51, 73], [94, 103], [108, 131], [136, 158], [163, 208]];
export const BS_SFX: Sfx[] = [
  [0, BELL, 0.55],
  ...SCENES.map(([a, b]) => [W(a), ROOM, 0.3, (b < WD.length ? W(b) : BS_FRAMES) - W(a)] as Sfx),
  ...TRICKS.map((i) => [W(i) + 2, CHALK, 0.8] as Sfx),
  [W(19), DOOR, 0.7], [W(31), POP, 0.6], [W(37) + 2, POP, 0.6], [W(40) + 20, POP, 0.5], [W(55), POP, 0.5], [W(78), DOOR, 0.7], [W(89), PENCIL, 0.6, W(103) - W(89)], [W(99), STAMP, 0.8],
  [W(114), POP, 0.5], [W(118) + 4, "op:777709_Synced_applause_edited_1", 0.25, 26], [W(125), CHALK, 0.8], [W(136), DOOR, 0.7], [W(146), POP, 0.5], [W(156), POP, 0.5],
  [W(173), POP, 0.5], [W(177), "op:777709_Synced_applause_edited_1", 0.25, 30], [W(190), POP, 0.5], [W(197) + 6, STAMP, 0.6], [W(201), BELL, 0.35],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean; total: number }> = ({ sfxOnly, voiceOnly, total }) => <>
  {!voiceOnly && BS_SFX.filter(([at, , v]) => v > 0 && at < total).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, total - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} durationInFrames={total - VO} layout="none"><Audio src={staticFile("media/bffseat/v.mp3")} volume={(x) => interpolate(x + VO, [total - BLACK - FACE, total - BLACK - FACE + 4], [1, 0], clamp)} /></Sequence>}
</>;
const Music: React.FC<{ total: number }> = ({ total }) => <Sequence from={0} durationInFrames={total} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, total - 16, total], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
const Film: React.FC<{ total: number; voiceEnd: number }> = ({ total, voiceEnd }) => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  // in the 30 s cut, the last shot before the cut holds on through the silent beat
  const shots = SHOTS.filter((s) => s.at < voiceEnd).map((s, i, a) => i === a.length - 1 ? { ...s, end: total } : s);
  const vis = shots.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < voiceEnd + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [total - BLACK - 6, total - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds total={total} /><Music total={total} />
  </AbsoluteFill>; };
export const BffSeat: React.FC = () => <Film total={BS_FRAMES} voiceEnd={BS_VOICE_END} />;
export const BffSeat30: React.FC = () => <Film total={BS30_FRAMES} voiceEnd={BS30_VOICE_END} />;
export const BffSeatSfx: React.FC<{ total?: number }> = ({ total = BS_FRAMES }) => <AbsoluteFill><Sounds sfxOnly total={total} /></AbsoluteFill>;
export const BffSeatVoice: React.FC<{ total?: number }> = ({ total = BS_FRAMES }) => <AbsoluteFill><Sounds voiceOnly total={total} /></AbsoluteFill>;
export const BffSeatMusic: React.FC<{ total?: number }> = ({ total = BS_FRAMES }) => <AbsoluteFill><Music total={total} /></AbsoluteFill>;
export const BS_SHEET = SHOTS.length;
export const BffSeatSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
