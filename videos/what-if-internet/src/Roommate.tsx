// YouTube Short (1080x1920, 24 fps): "How to Stop Your Roommate From Eating Your Food", the owner's script word for word.
// Same look as the approved Shorts. Built ending-first: the owner tests his own punchline sound on two lines.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { RM_WORDS } from "./rmWords";
import { NgRoom, YEL } from "./onePctSets";
import { Moon, Lander, JollofPack, MoonTV } from "./rmSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM, EndCard } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = RM_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
// line 9 "to eat": the transcription puts "to" too early; it sits just before "eat"
const L9 = 251; WD[L9].at = WD[L9 + 1].at - 7; WD[L9].end = WD[L9 + 1].at - 1;
const W = (i: number) => WD[i].at;
export const RM_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 44, CARD = 40;
export const RM_FRAMES = RM_VOICE_END + FACE + CARD;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number }> = ({ s, at, text, top = 260 }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: YEL, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "10px 30px", borderRadius: 14, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// ===================== the ending: the moon =====================
const LANDER: V3 = [0, 0, -6], PACK: V3 = [3.1, 0, 2.4], STAND: V3 = [2.5, 0, 1.3];
const ASTRO = (o: Record<string, unknown> = {}) => ({ hat: "space" as const, face: "flat" as const, ...o });
const moon = (g: number, s: number, o: { land?: number; open?: number; pack?: boolean } = {}) => <><Moon /><Lander p={[LANDER[0], 14 * (1 - (o.land ?? 1)), LANDER[2]]} flame={o.land !== undefined && o.land < 1 ? 1 : 0} />
  {o.pack !== false && <JollofPack p={PACK} open={o.open ?? 0} rot={-0.4} />}</>;
// "Twenty years later, the first Nigerian astronaut lands on the moon."
add({ at: W(196), set: (s) => <Live s={s} r={(g) => moon(g, s, { land: ramp(g, s, W(206)) })} />, cam: { p: [10, 6, 18], l: [0, 4, -6], p2: [9, 5.4, 16], fov: 48 }, ui: (s) => <TagAt s={s} at={s + 2} text="20 YEARS LATER" /> });
// "The whole country is watching on live."
const SIT: V3 = [-0.2, 0.95, -1.4];
const living = (s: number) => <><NgRoom light="on" fan /><MoonTV s={s} p={[2.8, 2.6, 1.2]} rot={-2.24} k={1.1} /></>;
const FAMILY = (clip: string): CastM[] => [c("Kaya", seq([-3.6, 0, 1.2], 2.3, [[clip, 0, { face: "smile" }]])), c("Elizabeth", seq([-2.0, 0, 2.8], 2.5, [[clip, -9, { face: "smile" }]]))];
add({ at: W(207), set: (s) => living(s), cam: { p: [-3.4, 4.2, -3.9], l: [2.6, 2.4, 1.1], p2: [-3.0, 4.1, -3.4], fov: 52 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat" }]]), cast: FAMILY("Cheering") });
// "He steps out of the spacecraft, walks a few metres,"
add({ at: W(214), set: (s) => <Live s={s} r={(g) => moon(g, s)} />, cam: { p: [9, 3.8, 9], l: [1, 2, -2], p2: [8.2, 3.6, 8], fov: 48 },
  cast: [c("Ty", walk([0, 0, -3.4], STAND, 48, ASTRO(), "Walking", "Neutral_Idle"))] });
// "and finds your container of jollof."
add({ at: W(225), set: (s) => <Live s={s} r={(g) => moon(g, s)} />, cam: { p: [7.6, 3.6, 7.6], l: [2.9, 1.4, 1.9], p2: [7.0, 3.4, 7.0], fov: 46 },
  cast: [c("Ty", seq(STAND, 0.55, [["Picking_Up", 0, ASTRO({ once: true })]]))] });
// "He opens it,"
add({ at: W(230), set: (s) => <Live s={s} r={(g) => moon(g, s, { open: ramp(g, s + 3, s + 10) })} />, cam: { p: [4.1, 1.5, 3.9], l: [3.1, 0.25, 2.4], p2: [3.9, 1.35, 3.6], fov: 40, hand: 0.004 } });
// "takes one bite,"
add({ at: W(233), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.4, 3.1, 6.0], l: [2.5, 2.6, 1.3], p2: [4.1, 3.05, 5.4], fov: 42 },
  cast: [c("Ty", seq(STAND, 0.5, [["Drinking", -6, ASTRO({ hold: "jollof" })]]))] });
// "then looks directly into the camera."  "AJ, I don chop am."  "na me nau,"
const TOWARD = 0.42;
add({ at: W(236), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.6, 3.2, 7.0], l: [2.5, 2.8, 1.3], p2: [4.1, 3.15, 5.6], fov: 36, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Neutral_Idle", 0, ASTRO({ holdL: "jollof" })]]))] });
add({ at: W(242), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [4.0, 3.15, 5.0], l: [2.5, 2.85, 1.3], p2: [3.8, 3.12, 4.5], fov: 34, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Neutral_Idle", 0, ASTRO({ holdL: "jollof", face: "talk" })]]))] });
add({ at: W(L9), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [3.6, 3.1, 4.2], l: [2.5, 2.8, 1.3], fov: 34, hand: 0.004 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Happy_Idle", 0, ASTRO({ holdL: "jollof", face: "smile" })]]))] });
// "guess who it is" — back home, AJ's face drops
add({ at: W(253), set: (s) => living(s), cam: { p: [2.4, 3.4, 2.2], l: [-0.1, 3.0, -1.3], p2: [2.0, 3.35, 1.6], fov: 42 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock" }]]), cast: FAMILY("Surprised") });
// "your roommate." — he waves from the moon with the pack
add({ at: W(257), set: (s) => <Live s={s} r={(g) => moon(g, s, { pack: false })} />, cam: { p: [7.5, 4.2, 10], l: [1.6, 2.4, -1], p2: [7.0, 4.0, 9], fov: 48 },
  cast: [c("Ty", seq(STAND, TOWARD, [["Waving", 0, ASTRO({ holdL: "jollof", face: "smile" })]]))] });
// the silent face
add({ at: RM_VOICE_END, set: (s) => living(s), cam: { p: [2.2, 3.3, 1.8], l: [-0.1, 3.05, -1.3], p2: [1.8, 3.25, 1.2], fov: 40, hand: 0.003 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "flat", blinkOff: 20 }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : RM_VOICE_END + FACE }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<string, string> = { "a": "", "don't": "don", "him": "am", "nah": "na", "now": "nau", "meters": "metres" };
const QUOTE = new Set([242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252]);
const showWord = (i: number, raw: string) => { if (i === 242) return "\"AJ,"; if (i === 243) return ""; if (i === 245) return "jollof"; if (i === 250) return "mine\"."; return raw.toLowerCase(); };
const KEY = /^(mine|eat|jollof|roommate|name|wahala|thank|padlock|fridge|safe|combination|security|bank|switzerland|job|earth|nasa|moon|twenty|nigerian|astronaut|live|spacecraft|container|bite|camera|"aj|chop|am|na|nau|guess)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3 || i === 250) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const raw = x.w.replace(/[.,:]$/, ""); const show = QUOTE.has(i) ? showWord(i, raw) : (SHOW[raw.toLowerCase()] !== undefined && i > 240 ? SHOW[raw.toLowerCase()] : raw);
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX_END: Sfx[] = [
  [W(196), "rm:609328_Engine_Power_Up_1_wav", 0.9], [W(196) + 4, "op:338366_Deep_07_working_robotic_machine", 0.6, W(207) - W(196) - 4],
  [W(207), "op:777709_Synced_applause_edited_1", 0.6, W(214) - W(207)], [W(207), "op:867051_Medium_Crowd_Walla", 0.4, W(214) - W(207)],
  [W(214), "rm:701327_Walkie_Talkie_power_on", 0.7],
  [W(230) + 4, "rm:697091_hollow_plastic_box_dropped_2_", 0.6],
  [W(233) + 6, "rm:718593_Crispy_bite", 1.0],
  [W(253), "rm:585861_Est_tica_Televisor_T_V_Satatic_", 0.0],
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
export const RM_END_FROM = W(196) - 4;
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
