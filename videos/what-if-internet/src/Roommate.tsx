// YouTube Short (1080x1920, 24 fps): "How to Stop Your Roommate From Eating Your Food", the owner's script word for word.
// Same look as the approved Shorts. Built ending-first: the owner tests his own punchline sound on two lines.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { RM_WORDS } from "./rmWords";
import { NgRoom, YEL } from "./onePctSets";
import { Moon, Lander, JollofPack, MoonTV, Kitchen, Fridge, MiniSafe, Plate, Mallet, BankHall, Swiss, Rocket } from "./rmSets";
import { NightStreet } from "./onePctSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM, EndCard } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = RM_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
// line 9 "to eat": the transcription puts "to" too early; it sits just before "eat"
const L9 = 249; WD[L9].at = WD[L9 + 1].at - 7; WD[L9].end = WD[L9 + 1].at - 1;
const W = (i: number) => WD[i].at;
export const RM_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 44, CARD = 40;
export const RM_FRAMES = RM_VOICE_END + FACE + CARD;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number }> = ({ s, at, text, top = 260 }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: YEL, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "10px 30px", borderRadius: 14, transform: "rotate(-3deg)" }}>{text}</span></div>; };


// ===================== the first part: the flat =====================
const AT_COOKER: V3 = [-3.4, 0, -2.9], AT_CUP: V3 = [-1.2, 0, -3.6], AT_TABLE: V3 = [1.4, 0, 1.9], TABLE_TOP: V3 = [1.4, 1.37, 0.6];
// "You just finish cooking a hot spicy jollof,"
add({ at: 0, set: (s) => <Kitchen s={s} />, cam: { p: [3.4, 4.6, 8.2], l: [-2.0, 2.4, -3.2], p2: [2.8, 4.4, 7.2], fov: 50 }, aj: seq(AT_COOKER, Math.PI, [["Counting", 0, { face: "smile" }], ["Head_Nod_Yes", 30, { face: "smile", once: true }]]) });
// "so you keep it in your, in an hidden spot"
add({ at: W(8), set: (s) => <Live s={s} r={(g) => <Kitchen s={s} cup={1 - ramp(g, W(15) + 6, W(17) + 6)}>{g >= s + 30 && <JollofPack p={[-1.2, 4.05, -5.25]} />}</Kitchen>} />, cam: { p: [2.4, 4.2, 4.0], l: [-1.2, 3.6, -4.6], p2: [2.0, 4.1, 3.4], fov: 46 },
  aj: (g, s) => g - s < 18 ? walk([0.6, 0, -1.4], AT_CUP, 18, { hold: "jollof", face: "flat" }, "Holding_Walk", "Lifting")(g, s)
    : seq(AT_CUP, Math.PI, [["Lifting", 18, { hold: "jollof", face: "flat", once: true }], ["Lifting", 30, { face: "flat", once: true }], ["Nervously_Look_Around", 46, { face: "flat" }]])(g, s) });
// "but your roommate always find it"
add({ at: W(18), set: (s) => <Live s={s} r={(g) => <Kitchen s={s} cup={ramp(g, s + 16, s + 22)} />} />, cam: { p: [1.8, 3.8, 3.6], l: [-1.2, 3.2, -4.0], p2: [1.5, 3.7, 3.0], fov: 46 },
  cast: [c("Ty", (g, s) => g - s < 16 ? walk([1.4, 0, -1.0], AT_CUP, 16, { face: "smile" }, "Sneak_Walk")(g, s) : seq(AT_CUP, Math.PI * 0.85, [["Lifting", 16, { face: "smile", once: true }], ["Happy_Idle", 34, { hold: "jollof", face: "smile" }]])(g, s))] });
// "so decided to write your name on your jollof rice."
add({ at: W(24), set: (s) => <Live s={s} r={(g) => <Kitchen s={s} pot={false}><group scale={[1, 1, 1]}><JollofPack p={TABLE_TOP} rot={0.2} /></group>{g < W(27) + 4 && <mesh position={[TABLE_TOP[0], TABLE_TOP[1] + 0.36, TABLE_TOP[2]]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.52, 0.24]} /><meshBasicMaterial color="#d02a2a" /></mesh>}</Kitchen>} />,
  cam: { p: [3.8, 3.7, 3.6], l: [1.3, 1.9, -0.1], p2: [3.5, 3.6, 3.2], fov: 46 }, aj: seq([1.4, 0, -0.9], 0, [["Counting", 0, { look: 0.5, face: "flat" }], ["Standing_Thumbs_Up", 40, { face: "smile", once: true }]]) });
// "People are far less likely to take something with a name on it."
add({ at: W(34), set: (s) => <Live s={s} r={(g) => <><color attach="background" args={["#0d1426"]} /><ambientLight intensity={0.9} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <group rotation={[0.5, -0.5 + 0.15 * Math.sin(g / 30), 0]} scale={3.2}><JollofPack p={[0, -0.15, 0]} /></group></>} />, cam: { p: [0, 2.0, 5.6], l: [0, 0, 0], p2: [0, 1.8, 4.8], fov: 34, hand: 0.004 }, ui: (s) => <TagAt s={s} at={s + 4} text="NAME ON IT = SAFE" /> });
// "Small wahala: your roommate found it again and eats everything and writes "Thank you, AJ" on the plate."
add({ at: W(47), set: () => <Kitchen night><JollofPack p={TABLE_TOP} rot={0.2} /></Kitchen>, cam: { p: [0.6, 3.6, 4.2], l: [4.6, 2.3, 1.6], p2: [0.9, 3.5, 3.6], fov: 48 },
  cast: [c("Ty", walk([7.0, 0, 2.6], [3.4, 0, 1.4], 30, { face: "smile" }, "Sneak_Walk", "Neutral_Idle"))] });
add({ at: W(49), set: () => <Kitchen night />, cam: { p: [4.8, 3.5, 5.6], l: [2.6, 2.5, 1.9], p2: [4.4, 3.4, 5.0], fov: 46 },
  cast: [c("Ty", seq([2.6, 0, 1.9], 0.6, [["Drinking", 0, { hold: "jollof", face: "smile" }]]))] });
add({ at: W(57), set: () => <Kitchen night><Plate p={[TABLE_TOP[0], TABLE_TOP[1] + 0.03, TABLE_TOP[2]]} /></Kitchen>, cam: { p: [1.5, 3.2, 1.45], l: [1.4, 1.38, 0.6], p2: [1.46, 2.75, 1.05], fov: 40, hand: 0.004 } });
// "So you put a padlock on the fridge."
add({ at: W(65), set: () => <Kitchen fridge="lock" />, cam: { p: [1.8, 4.0, 4.0], l: [4.4, 2.6, -4.4], p2: [2.2, 3.8, 3.2], fov: 46 }, aj: seq([2.8, 0, -3.0], 0.9, [["Standing_Thumbs_Up", 0, { face: "smile", once: true }]]) });
// "He carries the entire fridge to his room."
add({ at: W(73), set: (s) => <Live s={s} r={(g) => { const t = Math.min(1, (g - s) / 44); const x = 3.6 + 4.4 * t; return <Kitchen fridge="none" s={s}><group position={[x + 0.7, 1.0, 0.8]} rotation={[0, 0, -Math.PI / 2]}><Fridge p={[0, 0, 0]} lock /></group></Kitchen>; }} />,
  cam: { p: [2.0, 4.8, 9.4], l: [6.0, 2.2, 0.4], p2: [2.6, 4.6, 8.6], fov: 52 }, cast: [c("Ty", walk([3.6, 0, 0.8], [8.0, 0, 0.8], 44, { face: "smile" }, "Carrying", "Holding_Idle"))] });
// "You decide to get serious."
add({ at: W(81), set: () => <Kitchen fridge="none" />, cam: { p: [2.0, 3.5, 4.2], l: [0.6, 2.8, -0.4], p2: [1.7, 3.4, 3.6], fov: 44 }, aj: seq([0.6, 0, -0.4], 0.5, [["Thinking", 0, { face: "flat" }]]) });
// "You buy a mini safe and start depositing your food inside it."
add({ at: W(86), set: (s) => <Live s={s} r={(g) => <Kitchen fridge="none"><MiniSafe p={[TABLE_TOP[0], TABLE_TOP[1], TABLE_TOP[2] - 0.2]} open={1 - ramp(g, W(96), W(97) + 4)} />{g < W(95) && <JollofPack p={[TABLE_TOP[0] + 0.9, TABLE_TOP[1], TABLE_TOP[2] + 0.2]} />}</Kitchen>} />,
  cam: { p: [2.6, 3.4, 4.8], l: [1.4, 2.0, 0.6], p2: [2.3, 3.2, 4.0], fov: 44 }, aj: seq(AT_TABLE, Math.PI, [["Putting_Down", 0, { face: "smile", once: true }]]) });
// "But somehow, after beating his meat he figures out the combination."
add({ at: W(98), set: (s) => <Kitchen fridge="none" pot={false}><Mallet p={[-2.8, 2.08, -4.9]} s={s} /></Kitchen>, cam: { p: [1.0, 3.7, -0.6], l: [-2.8, 2.2, -4.4], p2: [0.7, 3.6, -1.0], fov: 50 },
  cast: [c("Ty", seq([-2.8, 0, -3.4], Math.PI, [["Counting", 0, { face: "smile" }]]))] });
add({ at: W(104), set: (s) => <Live s={s} r={(g) => <Kitchen fridge="none"><MiniSafe p={[TABLE_TOP[0], TABLE_TOP[1], TABLE_TOP[2] - 0.2]} spin={(g - s) * 0.5 * (1 - ramp(g, s + 14, s + 18))} open={ramp(g, s + 18, s + 26)} /></Kitchen>} />,
  cam: { p: [3.0, 3.3, 3.6], l: [1.4, 1.9, -0.3], p2: [2.7, 3.2, 3.1], fov: 46, hand: 0.004 }, cast: [c("Ty", seq([1.4, 0, -1.2], 0, [["Counting", 0, { face: "flat" }], ["Victory", 18, { face: "smile", once: true }]]))], ui: (s) => <TagAt s={s} at={s + 18} text="1 - 2 - 3 - 4" /> });
// "At this point, you realise this is no longer a food problem. It's a security problem."
add({ at: W(109), set: () => <Kitchen fridge="none" />, cam: { p: [2.6, 3.4, 4.6], l: [1.0, 2.7, 0.2], p2: [2.2, 3.35, 3.8], fov: 44 }, aj: seq([1.0, 0, 0.2], 0.6, [["Thinking", 0, { face: "flat" }]]) });
add({ at: W(121), set: () => <Kitchen fridge="none" />, cam: { p: [2.6, 3.4, 3.8], l: [1.0, 2.7, 0.2], p2: [2.3, 3.35, 3.2], fov: 42 }, aj: seq([1.0, 0, 0.2], 0.6, [["Surprised", -4, { face: "shock", once: true }]]), ui: (s) => <TagAt s={s} at={s + 4} text="SECURITY PROBLEM" /> });
// "So you rent a safety deposit box at a bank."
add({ at: W(125), set: () => <BankHall />, cam: { p: [0, 4.2, 13], l: [-1, 3, -5], p2: [0, 4.0, 11], fov: 50 }, aj: walk([0, 0, 8], [-4.4, 0, -5.4], 60, { hold: "jollof", face: "flat" }, "Walking", "Neutral_Idle") });
// "You put your food inside and move it to Switzerland, where nobody knows you."
add({ at: W(135), set: () => <BankHall />, cam: { p: [-1.6, 3.6, -1.6], l: [-4.8, 2.4, -7.0], p2: [-1.9, 3.5, -2.2], fov: 46 }, aj: seq([-4.6, 0, -6.0], Math.PI - 0.5, [["Putting_Down", 0, { face: "flat", once: true }]]) });
add({ at: W(140), set: () => <Swiss />, cam: { p: [3, 4, 16], l: [0, 4, -6], p2: [2.6, 3.8, 14], fov: 50 }, aj: walk([-3.2, 0, 3.4], [1.2, 0, 2.6], 44, { hold: "jollof", face: "smile" }, "Holding_Walk", "Happy_Idle"), ui: (s) => <TagAt s={s} at={s + 4} text="SWITZERLAND" /> });
// "Unfortunately, your roommate gets a job at the same bank. He's now responsible for protecting your food."
add({ at: W(149), set: () => <BankHall snow />, cam: { p: [-1.8, 3.8, 4.2], l: [-5.2, 2.4, -5.2], p2: [-2.0, 3.7, 3.4], fov: 48 }, cast: [c("Ty", seq([-5.4, 0, -5.0], 0.35, [["Salute", 0, { hat: "police", face: "smile", once: true }]]))] });
add({ at: W(159), set: () => <BankHall snow />, cam: { p: [-3.8, 3.3, -1.4], l: [-5.4, 2.6, -5.0], p2: [-4.0, 3.2, -2.0], fov: 44 }, cast: [c("Ty", seq([-5.4, 0, -5.0], 0.35, [["Nervously_Look_Around", 0, { hat: "police", hold: "jollof", face: "smile" }]]))] });
// "So you resign yourself to the fact that Earth is no longer safe for your food."
add({ at: W(166), set: () => <><NightStreet bank={false} litAt={(i) => (i === 6 ? 1 : 0)} /><mesh position={[-7, 22, -60]}><sphereGeometry args={[5, 24, 16]} /><meshBasicMaterial color="#f4f1e0" /></mesh></>, cam: { p: [-7, 2.2, 8], l: [-7, 6.0, -6], p2: [-7, 2.1, 6.8], fov: 54 }, aj: seq([-7, 0, -1.6], Math.PI, [["Defeated", 0, { face: "sad", once: true }], ["Sad_Idle", 70, { face: "sad" }]]) });
// "You contact NASA and pay them to send your food to the moon."
add({ at: W(182), set: () => <Kitchen fridge="none" />, cam: { p: [3.4, 3.8, 6.4], l: [1.0, 2.4, 0.2], p2: [3.0, 3.7, 5.6], fov: 46 }, aj: seq([1.0, 0, 0.2], 0.6, [["Talking_Phone_Pacing", 0, { phoneEar: true, face: "talk" }]]) });
add({ at: W(188), set: (s) => <Live s={s} r={(g) => <><Swiss /><Rocket p={[0, 0, 4]} lift={ramp(g, s + 4, W(195) + 4)} /></>} />, cam: { p: [9, 5, 30], l: [0, 9, 4], p2: [8.4, 5.6, 28], l2: [0, 20, 4], fov: 52 },
  aj: seq([5.5, 0, 19], 2.9, [["Waving", 0, { face: "smile" }]]) });

// ===================== the ending: the moon =====================
const LANDER: V3 = [0, 0, -6], PACK: V3 = [3.1, 0, 2.4], STAND: V3 = [2.5, 0, 1.3];
const ASTRO = (o: Record<string, unknown> = {}) => ({ hat: "space" as const, face: "flat" as const, ...o });
const moon = (g: number, s: number, o: { land?: number; open?: number; pack?: boolean } = {}) => <><Moon /><Lander p={[LANDER[0], 14 * (1 - (o.land ?? 1)), LANDER[2]]} flame={o.land !== undefined && o.land < 1 ? 1 : 0} />
  {o.pack !== false && <JollofPack p={PACK} open={o.open ?? 0} rot={-0.4} />}</>;
// "Twenty years later, the first Nigerian astronaut lands on the moon."
add({ at: W(195), set: (s) => <Live s={s} r={(g) => moon(g, s, { land: ramp(g, s, W(205)) })} />, cam: { p: [10, 6, 18], l: [0, 4, -6], p2: [9, 5.4, 16], fov: 48 }, ui: (s) => <TagAt s={s} at={s + 2} text="20 YEARS LATER" /> });
// "The whole country is watching on live."
const SIT: V3 = [-0.2, 0.95, -1.4];
const living = (s: number) => <><NgRoom light="on" fan /><MoonTV s={s} p={[2.8, 2.6, 1.2]} rot={-2.24} k={1.1} /></>;
const FAMILY = (clip: string): CastM[] => [c("Kaya", seq([-3.6, 0, 1.2], 2.3, [[clip, 0, { face: "smile" }]])), c("Elizabeth", seq([-2.0, 0, 2.8], 2.5, [[clip, -9, { face: "smile" }]]))];
add({ at: W(206), set: (s) => living(s), cam: { p: [-3.4, 4.2, -3.9], l: [2.6, 2.4, 1.1], p2: [-3.0, 4.1, -3.4], fov: 52 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat" }]]), cast: FAMILY("Cheering") });
// "He steps out of the spacecraft, walks a few metres,"
add({ at: W(213), set: (s) => <Live s={s} r={(g) => moon(g, s)} />, cam: { p: [9, 3.8, 9], l: [1, 2, -2], p2: [8.2, 3.6, 8], fov: 48 },
  cast: [c("Ty", walk([0, 0, -3.4], STAND, 48, ASTRO(), "Walking", "Neutral_Idle"))] });
// "and finds your container of jollof."
add({ at: W(224), set: (s) => <Live s={s} r={(g) => moon(g, s)} />, cam: { p: [7.6, 3.6, 7.6], l: [2.9, 1.4, 1.9], p2: [7.0, 3.4, 7.0], fov: 46 },
  cast: [c("Ty", seq(STAND, 0.55, [["Picking_Up", 0, ASTRO({ once: true })]]))] });
// "He opens it,"
add({ at: W(229), set: (s) => <Live s={s} r={(g) => moon(g, s, { open: ramp(g, s + 3, s + 10) })} />, cam: { p: [4.1, 1.5, 3.9], l: [3.1, 0.25, 2.4], p2: [3.9, 1.35, 3.6], fov: 40, hand: 0.004 } });
// "takes one bite,"
add({ at: W(232), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.4, 3.1, 6.0], l: [2.5, 2.6, 1.3], p2: [4.1, 3.05, 5.4], fov: 42 },
  cast: [c("Ty", seq(STAND, 0.5, [["Drinking", -6, ASTRO({ hold: "jollof" })]]))] });
// "then looks directly into the camera."  "AJ, I don chop am."  "na me nau,"
const TOWARD = 0.42;
add({ at: W(235), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.6, 3.2, 7.0], l: [2.5, 2.8, 1.3], p2: [4.1, 3.15, 5.6], fov: 36, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Acknowledging", 0, ASTRO({ holdL: "jollof", once: true })]]))] });
add({ at: W(241), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.0, 3.15, 5.0], l: [2.5, 2.85, 1.3], p2: [3.8, 3.12, 4.5], fov: 34, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Talking", 0, ASTRO({ holdL: "jollof", face: "talk" })]]))] });
add({ at: W(L9), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [3.6, 3.1, 4.2], l: [2.5, 2.8, 1.3], fov: 34, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Happy_Idle", 0, ASTRO({ holdL: "jollof", face: "smile" })]]))] });
// "guess who it is" — back home, AJ's face drops
add({ at: W(251), set: (s) => living(s), cam: { p: [1.5, 3.35, 0.0], l: [-0.1, 3.0, -1.3], p2: [1.25, 3.32, -0.35], fov: 44 },
  aj: seq(SIT, 0.9, [["Sitting_Disapproval", 0, { face: "shock" }]]), cast: FAMILY("Surprised") });
// "your roommate." — he waves from the moon with the pack
add({ at: W(255), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [7.5, 4.2, 10], l: [1.6, 2.4, -1], p2: [7.0, 4.0, 9], fov: 48 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Waving", 0, ASTRO({ holdL: "jollof", face: "smile" })]]))] });
// the silent face
add({ at: RM_VOICE_END, set: (s) => living(s), cam: { p: [1.45, 3.3, -0.05], l: [-0.1, 3.05, -1.3], p2: [1.2, 3.27, -0.4], fov: 42, hand: 0.003 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat", blinkOff: 20 }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : RM_VOICE_END + FACE }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<string, string> = { "a": "", "don't": "don", "him": "am", "nah": "na", "now": "nau", "meters": "metres" };
const FIX: Record<number, string> = { 0: "You", 2: "finish", 15: "an", 59: "\"Thank", 61: "AJ\"", 113: "realise", 195: "Twenty" };
const QUOTE = new Set([241, 242, 243, 244, 245, 246, 247, 248, 249, 250]);
const showWord = (i: number, raw: string) => { if (i === 241) return "\"AJ,"; if (i === 243) return "jollof"; if (i === 248) return "mine\"."; return raw.toLowerCase(); };
const KEY = /^(mine|eat|jollof|jalaf|hidden|spot|"thank|aj"|roommate|name|wahala|thank|padlock|fridge|safe|combination|security|bank|switzerland|job|earth|nasa|moon|twenty|nigerian|astronaut|live|spacecraft|container|bite|camera|"aj|chop|am|na|nau|guess)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3 || i === 248) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const raw = x.w.replace(/[.,:]$/, ""); const show = FIX[i] !== undefined ? FIX[i] : QUOTE.has(i) ? showWord(i, raw) : (SHOW[raw.toLowerCase()] !== undefined && i > 240 ? SHOW[raw.toLowerCase()] : raw);
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX_END: Sfx[] = [
  [W(195), "rm:609328_Engine_Power_Up_1_wav", 0.45], [W(195) + 4, "op:338366_Deep_07_working_robotic_machine", 0.6, W(206) - W(195) - 4],
  [W(206), "op:777709_Synced_applause_edited_1", 0.6, W(213) - W(206)], [W(206), "op:867051_Medium_Crowd_Walla", 0.4, W(213) - W(206)],
  [W(213), "rm:701327_Walkie_Talkie_power_on", 0.7],
  [W(229) + 4, "rm:697091_hollow_plastic_box_dropped_2_", 0.6],
  [W(232) + 6, "rm:718593_Crispy_bite", 1.0],
  [W(251), "rm:585861_Est_tica_Televisor_T_V_Satatic_", 0.0],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
/** the owner's punchline sound: "A" lands on "AJ, I don chop am", "B" lands on "guess who it is" */
/** the owner chose: the sound lands on "to eat" */
const HIT = (_v: "A" | "B") => W(L9) - 3;
const Sounds: React.FC<{ from: number; len: number; list: Sfx[]; hit?: "A" | "B"; sfxOnly?: boolean; voiceOnly?: boolean }> = ({ from, len, list, hit, sfxOnly, voiceOnly }) => <>
  {!voiceOnly && list.filter(([at, , v]) => at >= from - 200 && at < from + len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!voiceOnly && hit && <Sequence from={HIT(hit)} layout="none"><Audio src={staticFile("sfx/rm/owner_hit.mp3")} volume={0.16} /></Sequence>}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/roommate/v.mp3")} /></Sequence>}
</>;
const Music: React.FC<{ len: number; quietFrom?: number }> = ({ len, quietFrom }) => <Sequence from={0} durationInFrames={len} layout="none"><Audio src={staticFile("music/dundun.mp3")}
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * (quietFrom !== undefined && x >= quietFrom ? 0.3 : 1) * interpolate(x, [0, 6, len - 10, len], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- the ending preview (two versions of the owner's sound) ----------------
export const RM_END_FROM = W(195) - 4;
export const RM_END_LEN = RM_FRAMES - RM_END_FROM;
const EndingPreview: React.FC<{ hit: "A" | "B" }> = ({ hit }) => { const f = useCurrentFrame() + RM_END_FROM; const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={-RM_END_FROM} layout="none">
      {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
      {f < RM_VOICE_END + 6 && <Captions />}
      <Sequence from={RM_VOICE_END + FACE} layout="none"><EndCard big="THANK YOU, AJ." line="Write your name. It won't help." /></Sequence>
      <Sounds from={RM_END_FROM} len={RM_END_LEN} list={SFX_END} hit={hit} /><Music len={RM_FRAMES} />
    </Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [RM_END_FROM, RM_END_FROM + 4], [0.8, 0], clamp), pointerEvents: "none" }} />
  </AbsoluteFill>; };
export const RoommateEndA: React.FC = () => <EndingPreview hit="A" />;
export const RoommateEndB: React.FC = () => <EndingPreview hit="B" />;
export const RM_END_SHEET = SHOTS.length;
export const RoommateSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
export { Music };

// ---------------- the title (held ~2.5 s, as the owner asked) and the full Short ----------------
const HOOK_END = W(8) + 30;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46, ...pop(f, 0, 6) }}>HOW TO STOP YOUR</div>
      <div style={{ fontSize: 72, color: YEL, ...pop(f, 3, 6) }}>ROOMMATE</div>
      <div style={{ fontSize: 46, ...pop(f, 6, 6) }}>FROM EATING YOUR FOOD</div></div></AbsoluteFill>; };
const SFX_FIRST: Sfx[] = [
  [0, "rm:364904_Stove", 0.7, W(8)], [W(8), "rm:564034_Front_Door_wav", 0.0], [W(15), "fs:405359_aekanmaz_unlock_wav", 0.4],
  [W(18), "fs:405359_aekanmaz_unlock_wav", 0.5], [W(24) + 4, "rm:761658_Pencil_Scribble_20_", 0.7, 20],
  [W(47), "fs:384878_Right_Gravel_Footstep_4", 0.0], [W(49) + 6, "rm:718593_Crispy_bite", 0.9], [W(52), "rm:718593_Crispy_bite", 0.7], [W(57) + 2, "rm:761658_Pencil_Scribble_20_", 0.5, 18],
  [W(65) + 2, "rm:683954_Metallic_Gate_Sounds", 0.6], [W(73), "fs:615309_Bulldozer_Shaking_Rocks_wav", 0.4, W(81) - W(73)],
  [W(86) + 4, "fs:405359_aekanmaz_unlock_wav", 0.5], [W(96), "fs:359140_Low_Metal_Hit_2_wav", 0.6],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W(98) + 2 + i * 7, "op:113152_hits_bathroomStomp1_wav", 0.4] as Sfx),
  [W(104), "rm:678252_Bank_Vault_Combination_Lock_Sound_V4", 0.8], [W(121) + 4, "fs:359140_Low_Metal_Hit_2_wav", 0.7],
  [W(125), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.35, W(140) - W(125)], [W(135) + 6, "fs:359140_Low_Metal_Hit_2_wav", 0.5],
  [W(140), "fs:689573_Birds_in_the_forest_2_wav", 0.4, W(149) - W(140)],
  [W(149), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.35, W(166) - W(149)],
  [W(166), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, W(182) - W(166)],
  [W(182), "rm:245860_old_telephone_dialing_wav", 0.6],
  [W(188) + 4, "rm:536334_Rocket_Landing", 0.7, W(195) - W(188) - 2], [W(188) + 4, "op:338366_Deep_07_working_robotic_machine", 0.6, W(195) - W(188)],
];
export const RoommateShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < RM_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <Sequence from={RM_VOICE_END + FACE} layout="none"><EndCard big="THANK YOU, AJ." line="Write your name. It won't help." /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3], [0.7, 0], clamp), pointerEvents: "none" }} />
    <Sounds from={0} len={RM_FRAMES} list={[...SFX_FIRST, ...SFX_END]} /><Music len={RM_FRAMES} />
  </AbsoluteFill>; };
export const RoommateSfx: React.FC = () => <AbsoluteFill><Sounds from={0} len={RM_FRAMES} list={[...SFX_FIRST, ...SFX_END]} sfxOnly /></AbsoluteFill>;
export const RoommateVoice: React.FC = () => <AbsoluteFill><Sounds from={0} len={RM_FRAMES} list={[]} voiceOnly /></AbsoluteFill>;
export const RoommateMusic: React.FC = () => <AbsoluteFill><Music len={RM_FRAMES} /></AbsoluteFill>;
export const RM_SHEET = SHOTS.length;
