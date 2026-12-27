// YouTube Short (1080x1920, 24 fps): "Here's Why Being the Youngest Sibling Is Actually an Advantage", the owner's script
// word for word, in the funny list style (six named items, each acted out, a "Small problem:" twist). Aj is the
// youngest; Kaya the oldest, Ty the middle child, Big_Vegas Dad, Elizabeth Mum, The_Boss the teacher. Owner's rules:
// wide shots, title on screen from frame 0 (the cover), small captions and tags, no end card, Voice E at 1.32 then 1.1x.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { YS_WORDS } from "./ysWords";
import { YEL, NgRoom } from "./onePctSets";
import { Confetti } from "./onePctSets2";
import { Classroom, SEAT, FACE_BOARD } from "./bsSets";
import { FamilyHome, Garden, WBoard, SOFA_X, SOFA_Z, DOOR_IN, DOOR_STEP, SANDPIT, GCHAIRS } from "./ysSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = YS_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const YS_VOICE_END = WD[WD.length - 1].end + 2;
export const YS_FRAMES = YS_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const OLDEST = "Kaya", MIDDLE = "Ty", DAD = "Big_Vegas", MUM = "Elizabeth", TEACHER = "The_Boss";
const sofa = (i: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}, rot = 0): ActFn => seq([SOFA_X[i], 0, SOFA_Z + 0.1], rot, [[clip, -i * 9, { face: "flat", ...o }]]);
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);
const home = (o: Partial<React.ComponentProps<typeof FamilyHome>> = {}) => (s: number) => <FamilyHome s={s} {...o} />;
const WIDE = { p: [1.5, 5.4, 8.5] as V3, l: [-1.0, 2.2, -4.5] as V3, p2: [1.2, 5.2, 7.7] as V3, fov: 58 };
const SOFACAM = { p: [-2.6, 4.0, 3.8] as V3, l: [-2.6, 2.0, -4.4] as V3, p2: [-2.6, 3.9, 3.2] as V3, fov: 58 };
const DOORCAM = { p: [-3.0, 5.0, 6.0] as V3, l: [2.4, 2.0, -5.0] as V3, p2: [-2.6, 4.8, 5.4] as V3, fov: 56 };
const BOARDCAM = { p: [-2.6, 3.95, 2.6] as V3, l: [-2.6, 3.95, -5.86] as V3, p2: [-2.6, 3.95, 1.9] as V3, fov: 50, hand: 0.01 };
const KITCHEN = { p: [1.0, 4.4, 6.4] as V3, l: [5.0, 2.0, 0.8] as V3, p2: [1.3, 4.2, 5.8] as V3, fov: 54 };
const GARDEN = { p: [0.6, 4.4, 7.6] as V3, l: [1.8, 1.2, -2.4] as V3, p2: [0.8, 4.2, 6.8] as V3, fov: 54 };
const item = (n: number, l2: string, l3: string) => (at: number) => add({ at, set: home({ board: { lines: [`#${n}`, l2, l3], at, per: 0.5 } as WBoard }), cam: BOARDCAM });
const DOOR_FACE = Math.PI; // walking in through the door toward the camera

// ======================================================================================
// shots
// ======================================================================================
// "Here's why being the youngest sibling is actually an advantage." (title = cover): Aj relaxing, the others doing chores
add({ at: 0, set: home({ mess: true }), cam: WIDE, aj: sofa(1, "Sitting_Laughing", { face: "smile", phone: 0.8 }),
  cast: [c(OLDEST, walk([2.6, 0, 0.2], [0.4, 0, -0.8], 60, { hold: "box" }, "Holding_Walk", "Holding_Idle")), c(MIDDLE, stand([5.6, 0, 2.6], -Math.PI / 2, "Putting_Down"))] });
// "First is the rule discount."
item(1, "THE RULE", "DISCOUNT")(W(10));
// "Your oldest sibling had to be home by eight."
add({ at: W(15), set: home({ night: true, clock: 7.98, door: 1 }), cam: DOORCAM, cast: [c(OLDEST, walk(DOOR_IN, DOOR_STEP, 22, { face: "shock" }, "Running", "Neutral_Idle")),
  c(DAD, stand([0.6, 0, -3.4], 1.83, "Pointing", { face: "angry" }))], ui: (s) => <TagAt s={s} at={W(21)} text="HOME BY 8:00 ⏰" /> });
// "Your parents fought that battle for years."
add({ at: W(24), set: home({ night: true, clock: 8.5 }), cam: WIDE, cast: [c(OLDEST, stand([-0.4, 0, -0.8], 2.0, "Shaking_Head_No")), c(DAD, stand([1.8, 0, -1.4], -1.6, "Pointing")), c(MUM, stand([0.8, 0, -2.8], -2.6, "Talking"))],
  ui: (s) => <Live s={s} r={(g) => <TagAt s={s} at={s + 2} text={g < W(27) ? "YEAR 1" : g < W(29) ? "YEAR 4" : "YEAR 9 😤"} />} /> });
// "By the time it's your turn, they're too tired."
add({ at: W(31), set: home({ night: true, clock: 10.5 }), cam: SOFACAM, cast: [c(DAD, sofa(0, "Sitting_Idle")), c(MUM, sofa(2, "Sitting_Idle"))], ui: (s) => <TagAt s={s} at={W(37)} text="TOO TIRED 😴" /> });
// "You walk in at eleven, and your dad just asks, "Did you eat?""
add({ at: W(40), set: home({ night: true, clock: 11.0, door: 1 }), cam: DOORCAM, aj: walk(DOOR_IN, [3.4, 0, -3.0], 34, { face: "smile" }, "Walking", "Neutral_Idle"),
  cast: [c(DAD, sofa(2, "Sitting_Talking", {}, 0.6)), c(MUM, sofa(0, "Sitting_Idle"))], ui: (s) => <><TagAt s={s} at={s + 2} text="11:00 PM 🌙" /><TagAt s={s} at={W(50)} text="DID YOU EAT? 🍲" top={340} /></> });
// "Next is the free test drive."
item(2, "THE FREE", "TEST DRIVE")(W(53));
// "Every mistake you could ever make, your siblings already made, live, in front of you."
add({ at: W(59), set: home(), cam: WIDE, aj: sofa(1, "Sitting_Laughing", { face: "smile", hold: "bowl" }),
  cast: [c(MUM, stand([1.4, 0, -1.4], -1.9, "Pointing", { face: "angry" })), c(OLDEST, stand([-0.6, 0, -0.4], 1.6, "Defeated", { once: true })), c(MIDDLE, stand([0.2, 0, 0.6], 2.4, "Shaking_Head_No"))],
  ui: (s) => <TagAt s={s} at={W(69)} text="LIVE SHOW 🍿" /> });
// "You watched what happened when they lied about homework."
add({ at: W(74), set: home(), cam: { p: [3.4, 4.6, 6.0], l: [-0.8, 2.0, -2.8], p2: [3.1, 4.4, 5.4], fov: 52 }, aj: sofa(1, "Sitting_Idle", { face: "smile", hold: "bowl" }),
  cast: [c(MIDDLE, stand([-1.0, 0, -1.8], 1.8, "Talking", { hold: "note" })), c(MUM, (g, s) => stand([0.8, 0, -2.2], -1.4, g < W(80) ? "Thinking" : "Pointing", { face: "angry" })(g, s))],
  ui: (s) => <TagAt s={s} at={W(80)} text="LIED ABOUT HOMEWORK ❌" bg={RED} fg="#fff" /> });
// "You took notes."
add({ at: W(83), set: home(), cam: SOFACAM, aj: sofa(1, "Sitting_Talking", { face: "flat", hold: "note", look: 0.35 }), ui: (s) => <TagAt s={s} at={s + 4} text="NOTE: DON'T GET CAUGHT 📝" /> });
// "Then there's the relaxed parenting."
item(3, "THE RELAXED", "PARENTING")(W(86));
// "By the time you arrived, they'd stopped buying the expensive baby stuff,"
add({ at: W(91), set: home({ pram: true, babyBox: [-0.8, 0, -0.6] }), cam: { p: [0.6, 4.4, 5.4], l: [0.4, 1.6, -1.6], p2: [0.5, 4.2, 4.8], fov: 54 },
  aj: stand([-0.8, 0, -0.6], 0.3, "Sitting_Idle", { face: "smile" }),
  ui: (s) => <><TagAt s={s} at={W(96)} text="BABY #1: FANCY PRAM 💎" /><TagAt s={s} at={W(100)} text="YOU: A BOX 📦" top={340} /></> });
// "but they'd also stopped worrying."
add({ at: W(103), set: home(), cam: SOFACAM, cast: [c(DAD, sofa(0, "Sitting_Laughing", { phone: 0.8 })), c(MUM, sofa(2, "Sitting_Idle", { phone: 0.8 }))], ui: (s) => <TagAt s={s} at={W(106)} text="NO STRESS 😎" /> });
// "You ate sand once,"
add({ at: W(108), set: () => <Garden />, cam: { p: [1.6, 3.4, 4.0], l: [0.2, 1.2, -1.6], p2: [1.4, 3.2, 3.4], fov: 50 }, aj: stand([SANDPIT[0], 0.2, SANDPIT[2]], 0.3, "Sitting_Idle", { face: "smile", hold: "bowl", look: 0.3 }),
  ui: (s) => <TagAt s={s} at={W(110)} text="SAND 😋" /> });
// "nobody even called the doctor."
add({ at: W(112), set: () => <Garden />, cam: GARDEN, aj: stand([SANDPIT[0], 0.2, SANDPIT[2]], 0.3, "Sitting_Laughing", { face: "smile", hold: "bowl" }),
  cast: [c(DAD, stand(GCHAIRS[0], -0.7, "Sitting_Idle", { phone: 0.8 })), c(MUM, stand(GCHAIRS[1], -0.9, "Sitting_Laughing", { phone: 0.8 }))], ui: (s) => <TagAt s={s} at={W(114)} text="DOCTOR? NAH 👍" /> });
// "There's also the reputation bonus."
item(4, "THE REPUTATION", "BONUS")(W(117));
// "You get their old teachers, who already expect the worst from your family."
add({ at: W(122), set: (s) => <Classroom s={s} board={{ lines: ["YOUR FAMILY", "=", "TROUBLE"], at: -999 }} />, cam: { p: [1.6, 4.6, 4.4], l: [-1.8, 2.2, -2.0], p2: [1.4, 4.4, 3.8], fov: 54 },
  aj: seq(SEAT(1, 0), FACE_BOARD, [["Sitting_Idle", 0, { face: "smile" }]]), cast: [c(TEACHER, stand([-1.0, 0, -3.4], -0.52, "Shaking_Head_No", { face: "angry" }))],
  ui: (s) => <TagAt s={s} at={W(129)} text="OH NO. ANOTHER ONE 😩" /> });
// "So the first time you hand in homework on time, they treat you like a genius."
add({ at: W(135), set: (s) => <Classroom s={s} board={{ sum: "GENIUS ⭐", sumAt: W(147) }}><Confetti s={s} at={W(147)} c={[1.8, 0, -3.2]} area={4} /></Classroom>, cam: { p: [-1.4, 4.4, 3.6], l: [2.2, 2.6, -3.8], p2: [-1.1, 4.2, 3.0], fov: 54 },
  aj: stand([3.0, 0, -2.6], -2.2, "Neutral_Idle", { face: "smile", hold: "note" }), cast: [c(TEACHER, (g, s) => stand([1.6, 0, -3.6], 0.9, g < W(145) ? "Surprised" : "Clapping", { once: g < W(145) })(g, s))],
  ui: (s) => <TagAt s={s} at={W(142)} text="ON TIME?! 😲" /> });
// "After that comes the baby pass."
item(5, "THE BABY", "PASS")(W(151));
// "You could be thirty years old with a beard,"
add({ at: W(157), set: home(), cam: { p: [-0.4, 4.0, 4.8], l: [-0.4, 2.2, -1.0], p2: [-0.4, 3.9, 4.2], fov: 52 }, aj: stand([0.2, 0, -1.0], 0.1, "Neutral_Idle", { face: "flat", hold: "case" }),
  ui: (s) => <TagAt s={s} at={W(160)} text="30 YEARS OLD 💼" /> });
// "and your mum still calls you "the baby.""
add({ at: W(166), set: home(), cam: { p: [-0.8, 3.8, 4.2], l: [-0.6, 2.2, -1.0], p2: [-0.7, 3.7, 3.6], fov: 50 }, aj: stand([0.2, 0, -1.0], -0.4, "Neutral_Idle", { face: "sad", hold: "case" }),
  cast: [c(MUM, stand([-1.4, 0, -1.2], 1.1, "Happy_Idle", { face: "smile" }))], ui: (s) => <TagAt s={s} at={W(171)} text="MY BABY! 👶💕" /> });
// "You break something,"
add({ at: W(174), set: home({ vaseFall: W(175) + 2 }), cam: { p: [-2.4, 3.8, 1.2], l: [0.6, 1.4, -4.4], fov: 52 }, aj: (g, s) => g - s < 18 ? walk([-1.8, 0, -3.4], [1.2, 0, -3.6], 18, { face: "smile" })(g, s) : stand([1.2, 0, -3.6], 2.6, "Surprised", { face: "shock", once: true }, 18)(g, s) });
// "and somehow somebody else gets in trouble for not watching you."
add({ at: W(177), set: home({ vaseFall: W(175) + 2 }), cam: WIDE, aj: stand([1.6, 0, -3.2], 0.2, "Happy_Idle", { face: "smile" }),
  cast: [c(MUM, stand([0.0, 0, -1.6], -1.4, "Pointing", { face: "angry" })), c(OLDEST, stand([-1.6, 0, -1.2], 1.4, "Shrugging", { once: true }))],
  ui: (s) => <TagAt s={s} at={W(183)} text="WHY WEREN'T YOU WATCHING HIM?!" bg={RED} fg="#fff" /> });
// "But the ultimate benefit is the chore escape."
item(6, "THE CHORE", "ESCAPE")(W(188));
// "Mum shouts for help."
add({ at: W(196), set: home({ mess: true }), cam: KITCHEN, cast: [c(MUM, stand([5.6, 0, 1.6], -Math.PI / 2, "Talking", { face: "talk" }))], ui: (s) => <TagAt s={s} at={W(197)} text="HELP ME! 📢" bg={RED} fg="#fff" /> });
// "Your siblings are older, stronger and closer."
add({ at: W(200), set: home({ mess: true }), cam: WIDE, aj: sofa(0, "Sitting_Idle", { face: "flat", phone: 0.6 }),
  cast: [c(OLDEST, walk([0.4, 0, -1.0], [4.4, 0, 1.4], 60)), c(MIDDLE, walk([-0.6, 0, 0.6], [4.6, 0, 3.0], 64)), c(MUM, stand([5.6, 0, 1.6], -Math.PI / 2, "Pointing"))],
  ui: (s) => <>{[[W(203), "OLDER", 260], [W(204), "STRONGER", 340], [W(206), "CLOSER", 420]].map(([at, t, top]) => <TagAt key={t as string} s={s} at={at as number} text={t as string} top={top as number} />)}</> });
// "You just stay very, very quiet."
add({ at: W(207), set: home({ mess: true }), cam: { p: [-0.6, 4.2, 7.4], l: [-3.6, 1.8, 0.8], p2: [-0.9, 4.0, 6.8], fov: 54 }, aj: walk([-1.0, 0, 0.6], [-5.4, 0, 2.6], 70, { face: "flat" }, "Sneak_Walk", "Neutral_Idle"),
  ui: (s) => <TagAt s={s} at={W(210)} text="🤫" /> });
// "If anyone finds you, you say you're doing homework."
add({ at: W(213), set: () => <NgRoom light="day" outside="day" />, cam: { p: [4.6, 4.0, 6.6], l: [-0.4, 2.2, -2.4], p2: [3.9, 3.8, 5.6], fov: 50 },
  aj: stand([-0.2, 0.95, -1.4], 0.9, "Sitting_Talking", { face: "talk", hold: "book" }), cast: [c(MUM, stand([2.2, 0, -2.2], -2.4, "Thinking"))], ui: (s) => <TagAt s={s} at={W(220)} text="HOMEWORK 📚" /> });
// "You're not."
add({ at: W(222), set: () => <NgRoom light="day" outside="day" />, cam: { p: [2.6, 3.4, 2.2], l: [-0.2, 2.2, -1.4], fov: 46 }, aj: stand([-0.2, 0.95, -1.4], 0.9, "Sitting_Laughing", { face: "smile", phone: 0.8, screen: "#7dff6a" }),
  ui: (s) => <TagAt s={s} at={s + 3} text="LEVEL 99 🎮" /> });
// "Small problem: one day, they all move out."
add({ at: W(224), set: home({ door: 1, boxes: true }), cam: DOORCAM, aj: stand([-1.6, 0, -0.2], 0.9, "Waving", { face: "smile" }),
  cast: [c(OLDEST, walk([3.0, 0, -2.4], DOOR_IN, 50, { hold: "box" }, "Holding_Walk", "Holding_Idle")), c(MIDDLE, (g, s) => g - s < 14 ? stand([2.2, 0, -1.4], DOOR_FACE, "Holding_Idle", { hold: "box" })(g, s) : walk([2.2, 0, -1.4], DOOR_IN, 54, { hold: "box" }, "Holding_Walk", "Holding_Idle")(g - 14, s))],
  ui: (s) => <><TagAt s={s} at={s + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(229)} text="BYE! 👋" top={340} /></> });
// "Suddenly, you're the oldest, the middle child and the youngest."
add({ at: W(232), set: home(), cam: { p: [0.4, 4.0, 5.6], l: [0.0, 2.0, -1.0], p2: [0.4, 3.9, 5.0], fov: 52 }, aj: stand([0.0, 0, -0.8], 0.0, "Surprised", { face: "shock", once: true }),
  ui: (s) => <>{[[W(235), "THE OLDEST", 260], [W(237), "THE MIDDLE CHILD", 340], [W(240), "THE YOUNGEST", 420]].map(([at, t, top]) => <TagAt key={t as string} s={s} at={at as number} text={t as string} top={top as number} />)}</> });
// "Every chore in the house has your name on it."
add({ at: W(242), set: home({ mess: true, board: { list: ["DISHES|YOU", "LAUNDRY|YOU", "BINS|YOU", "FLOORS|YOU", "WINDOWS|YOU"], listAt: W(244) } }), cam: { p: [-1.6, 4.2, 5.6], l: [-2.2, 3.0, -5.0], p2: [-1.8, 4.1, 4.9], fov: 54 },
  aj: stand([-0.4, 0, -0.6], 0.3, "Defeated", { face: "sad", once: true }) });
// "And when you complain, your mum says:"
add({ at: W(252), set: home({ mess: true }), cam: KITCHEN, aj: stand([3.2, 0, 1.2], 1.4, "Talking", { face: "talk" }), cast: [c(MUM, stand([5.6, 0, 1.8], -1.7, "Neutral_Idle"))] });
// Mum: "You're the only one left. Who do you want me to call?"
add({ at: W(259), set: home({ mess: true }), cam: { p: [2.8, 3.9, 5.4], l: [5.6, 2.6, 1.8], p2: [3.1, 3.8, 4.8], fov: 46 }, cast: [c(MUM, stand([5.6, 0, 1.8], -2.2, "Shrugging", { face: "talk", once: true }))] });
// silent stare (no end card)
add({ at: YS_VOICE_END - 2, set: home({ mess: true }), cam: { p: [1.4, 3.6, 3.8], l: [3.2, 2.7, 1.2], fov: 44 }, aj: stand([3.2, 0, 1.2], -0.4, "Neutral_Idle", { face: "sad" }) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : YS_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 44: "eleven,", 50: "\"Did", 52: "eat?\"", 97: "stopped", 160: "thirty", 168: "mum", 172: "\"the", 173: "baby.\"", 196: "Mum", 225: "problem:", 227: "day,", 257: "mum", 258: "says:", 259: "\"You're", 270: "call?\"" };
const KEY = /^(youngest|advantage|rule|discount|eight|tired|eleven|eat|free|test|drive|mistake|homework|notes|relaxed|parenting|expensive|baby|worrying|sand|doctor|reputation|bonus|teachers|worst|genius|pass|thirty|beard|trouble|chore|escape|help|quiet|small|problem|oldest|middle|name|left|call)/i;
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
      <div style={{ fontSize: 46 }}>HERE'S WHY BEING THE</div>
      <div style={{ fontSize: 72, color: YEL }}>YOUNGEST SIBLING</div>
      <div style={{ fontSize: 46 }}>IS ACTUALLY AN ADVANTAGE</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const MARKER = "bs:233049_Chalk_wav", DOOR = "bs:471923_66_PuertaAbri_ndose2_wav", POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", CRICKET = "ys:822935_cricket_chirping_slow_", GLASS = "ys:861043_Hard_Glass_Break_2", BIRDS = "fs:689573_Birds_in_the_forest_2_wav", CLASS = "bs:806511_School_Ambience_Kampot_Cambodia_May_10_2", LAUGH = "ys:365632_Boy_or_Young_Child_Laughing", CLAP = "op:777709_Synced_applause_edited_1";
const ITEMS = [10, 53, 86, 117, 151, 188];
export const YS_SFX: Sfx[] = [
  ...ITEMS.map((i) => [W(i) + 1, MARKER, 0.7] as Sfx),
  [W(15), DOOR, 0.7], [W(15), CRICKET, 0.35, W(53) - W(15)], [W(40), DOOR, 0.7], [W(50), POP, 0.5], [W(21), POP, 0.5], [W(37), POP, 0.5],
  [W(69), POP, 0.5], [W(80), STAMP, 0.6], [W(83) + 4, POP, 0.5], [W(96), POP, 0.5], [W(100), POP, 0.5],
  [W(108), BIRDS, 0.35, W(117) - W(108)], [W(108), LAUGH, 0.35], [W(114), POP, 0.5],
  [W(122), CLASS, 0.25, W(151) - W(122)], [W(129), POP, 0.5], [W(147), CLAP, 0.3, 30], [W(160), POP, 0.5], [W(171), POP, 0.5],
  [W(175) + 8, GLASS, 0.9], [W(183), STAMP, 0.6], [W(197), POP, 0.5], [W(203), POP, 0.5], [W(204), POP, 0.5], [W(206), POP, 0.5],
  [W(220), POP, 0.5], [W(222) + 3, POP, 0.5], [W(224), DOOR, 0.7], [W(229), POP, 0.5], [W(235), POP, 0.5], [W(237), POP, 0.5], [W(240), POP, 0.5],
  ...[0, 1, 2, 3, 4].map((i) => [W(244) + i * 5, MARKER, 0.5] as Sfx),
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && YS_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/youngest/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={YS_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, YS_FRAMES - 16, YS_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const YoungestShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < YS_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [YS_FRAMES - BLACK - 6, YS_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const YoungestSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const YoungestVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const YoungestMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const YS_SHEET = SHOTS.length;
export const YoungestSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
