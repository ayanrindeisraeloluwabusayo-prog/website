// YouTube Short (1080x1920, 24 fps): "Why Does Ice Cream Give You Brain Freeze?", the owner's script word for word,
// in the onion formula: Aj's happy bite turns into an "icicle to the forehead", a grumpy cartoon ice cream fights
// back, a side-view head diagram explains it (cold roof of the mouth, blood vessels, the nerve, the brain's alarm,
// the tongue trick), the tips, dramatic people at a picnic table, and a "Small problem:" twist (the melted shirt).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { BZ_WORDS } from "./bzWords";
import { YEL } from "./onePctSets";
import { Park, ConeGuy, Stain, TABLE } from "./bzSets";
import { BrainFreezeMG, MGStage } from "./bzMG";
import { Kitchen, COOK } from "./ocSets";
import { FamilyHome, SOFA_X, SOFA_Z } from "./ysSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = BZ_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const BZ_VOICE_END = WD[WD.length - 1].end + 2;
export const BZ_FRAMES = BZ_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const home = (o: Partial<React.ComponentProps<typeof FamilyHome>> = {}) => (s: number) => <FamilyHome s={s} {...o} />;
const sofa = (i: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}, rot = 0): ActFn => seq([SOFA_X[i], 0, SOFA_Z + 0.1], rot, [[clip, -i * 9, { face: "flat", ...o }]]);
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const MAN = "Big_Vegas", SCREAM = "Ty", SLAP = "Kaya", SHUT = "Elizabeth";
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);

const Flash: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; const a = Math.max(0, 1 - Math.abs(g - at) / 3); return a > 0 ? <AbsoluteFill style={{ background: "#e8f6ff", opacity: a * 0.8 }} /> : null; };
// ======================================================================================
// shots
// ======================================================================================
const P: V3 = [0.6, 0, 0.6], PR = 0.15;                 // Aj's spot on the path, facing the camera
const chest = (p: V3, r: number): V3 => [p[0] + Math.sin(r) * 0.36, 2.05, p[2] + Math.cos(r) * 0.36];
// framing matches the onion video: characters head to toe with the setting around them
const WIDE = { p: [1.4, 4.6, 11.0] as V3, l: [0.6, 2.2, -1.6] as V3, p2: [1.3, 4.5, 10.2] as V3, fov: 52 };
const MED = { p: [1.1, 4.0, 7.6] as V3, l: [0.6, 2.2, -0.2] as V3, p2: [1.05, 3.95, 7.0] as V3, fov: 50 };
const LICK = { p: [0.9, 3.5, 4.6] as V3, l: [0.6, 2.75, 0.5] as V3, p2: [0.88, 3.48, 4.2] as V3, fov: 48 };
const GUYC = { p: [0, 0.3, 7.0] as V3, l: [0, 0.1, 0] as V3, p2: [0, 0.2, 6.2] as V3, fov: 44, hand: 0.01 };
const aj = (clip: string, o: Record<string, unknown> = {}, off = 0, p: V3 = P, r = PR): ActFn => stand(p, r, clip, { face: "flat", ...o }, off);
const lick = (o: Record<string, unknown> = {}, p: V3 = P, r = PR): ActFn => stand(p, r, "Drinking", { face: "smile", holdL: "cone", ...o }, -60);
const park = (extra?: (s: number) => React.ReactNode) => (s: number) => <Park s={s}>{extra?.(s)}</Park>;
const FRIEND_A = "Ty", FRIEND_B = "Kaya", SELLER = "Elizabeth";
const friends = (clipA = "Happy_Idle", clipB = "Happy_Idle"): CastM[] => [c(FRIEND_A, stand([-1.3, 0, 0.0], 0.5, clipA, { hold: "coneUp" }, -8)), c(FRIEND_B, stand([2.4, 0, -0.2], -0.5, clipB, { hold: "coneUp" }, -16))];
const SEAT_Z = TABLE[2] - 1.2;
const sitAt = (x: number, clip: string, o: Record<string, unknown> = {}): ActFn => stand([TABLE[0] + x, 0.05, SEAT_Z], 0, clip, o, -Math.round(Math.abs(x) * 9));
const TABLEC = { p: [-2.0, 4.2, 6.6] as V3, l: [-2.4, 2.0, -1.8] as V3, p2: [-2.0, 4.1, 6.0] as V3, fov: 54 };
const KIOSKC = { p: [5.8, 4.4, 4.8] as V3, l: [1.4, 2.2, -2.0] as V3, p2: [5.5, 4.3, 4.3] as V3, fov: 54 };
const AJ_K: V3 = [1.0, 0, -1.4];
const SOFAC = { p: [-2.6, 4.0, 4.0] as V3, l: [-2.6, 2.0, -4.2] as V3, p2: [-2.6, 3.9, 3.4] as V3, fov: 58 };
const KITC = { p: [1.0, 4.2, 6.6] as V3, l: [0.0, 2.3, -2.0] as V3, p2: [0.9, 4.1, 5.8] as V3, fov: 52 };
// "Why does ice cream give you brain freeze?" (title = cover): Aj clutching his head with his ice cream, friends laughing
add({ at: 0, set: park(), cam: MED, aj: (g, s) => aj(g < W(8) - 10 ? "Surprised" : "Crying", { face: "shock", hold: "coneUp", once: g < W(8) - 10 }, g < W(8) - 10 ? -14 : 0)(g, s), cast: friends("Pointing", "Happy_Idle") });
// "It's a hot day."
add({ at: W(8), set: park(), cam: WIDE, aj: walk([3.2, 0, -5.0], P, W(12) - W(8), { face: "smile" }, "Walking", "Happy_Idle"),
  cast: [c(FRIEND_A, walk([1.6, 0, -6.0], [-1.3, 0, 0.0], W(12) - W(8), {}, "Walking", "Happy_Idle")), c(FRIEND_B, walk([4.6, 0, -4.4], [2.4, 0, -0.2], W(12) - W(8), {}, "Walking", "Happy_Idle"))], ui: (s) => <TagAt s={s} at={W(10)} text="☀️ HOT DAY" /> });
// "You've got a giant ice cream. Life is perfect."
add({ at: W(12), set: park(), cam: KIOSKC, aj: (g, s) => stand(AJ_K, 2.5, g < W(15) ? "Neutral_Idle" : "Happy_Idle", { face: "smile", hold: g < W(15) ? undefined : "coneUp" })(g, s),
  cast: [c(SELLER, (g, s) => stand([2.3, 0, -3.1], -0.6, "Happy_Idle", { hold: g < W(15) ? "coneUp" : undefined })(g, s)), c(FRIEND_A, stand([-0.4, 0, -0.6], 1.6, "Clapping", {}, -6))],
  ui: (s) => <><TagAt s={s} at={W(15)} text="🍦 GIANT ICE CREAM" /><TagAt s={s} at={W(19)} text="LIFE IS PERFECT ✨" top={340} /></> });
// "You take one big, happy bite,"
add({ at: W(21), set: park(), cam: LICK, aj: lick(), ui: (s) => <TagAt s={s} at={W(25)} text="CHOMP! 😋" /> });
// "and suddenly it feels like someone stabbed you in the forehead with an icicle."
add({ at: W(27), set: park(), cam: MED, aj: (g, s) => aj(g < W(29) ? "Surprised" : "Crying", { face: "shock", hold: "coneUp", once: g < W(29) })(g, s), cast: friends("Surprised", "Surprised"),
  ui: (s) => <><Flash s={s} at={W(33)} /><TagAt s={s} at={W(33)} text="🧊💥 ICICLE TO THE FOREHEAD" bg={RED} fg="#fff" /></> });
// "That ice cream is not your friend. It's attacking you."
add({ at: W(41), set: (s) => <ConeGuy s={s} />, cam: GUYC, ui: (s) => <><TagAt s={s} at={W(45)} text="NOT YOUR FRIEND 😠" /><TagAt s={s} at={W(49)} text="ATTACKING 🥊" top={340} /></> });
// the science, as one animated medical diagram (W51 -> W123)
add({ at: W(51), set: () => null, cam: GUYC, ui: (s) => <BrainFreezeMG s={s} stage={(g) => ({
  cold: ramp(g, W(54), W(56)), vessels: ramp(g, W(61), W(70)), nerve: ramp(g, W(75), W(79)) + ramp(g, W(84), W(93)) * 0,
  alarm: ramp(g, W(95), W(99)) * (1 - ramp(g, W(112), W(114))), referred: ramp(g, W(118), W(121)) })} /> });
// "That's why one spoonful of ice cream can make a grown man hold his head like he just heard terrible news."
add({ at: W(123), set: (s) => <Kitchen s={s} onion="none" />, cam: KITC, cast: [c(MAN, (g, s) => stand(COOK, 0, g < W(135) ? "Happy_Idle" : "Crying", { hold: g < W(135) ? "bowl" : undefined })(g, s))],
  ui: (s) => <><TagAt s={s} at={W(126)} text="1 SPOONFUL 🥄" /><TagAt s={s} at={W(141)} text="😱 TERRIBLE NEWS" top={340} bg={RED} fg="#fff" /></> });
// "So every time you rush a cold treat, it's basically punching you from the inside."
add({ at: W(144), set: (s) => <ConeGuy s={s} punch={W(152)} />, cam: { p: [1.4, 0.4, 7.0], l: [0.4, 0.1, 0], fov: 46, hand: 0.01 }, ui: (s) => <TagAt s={s} at={W(154)} text="👊 FROM THE INSIDE" bg={RED} fg="#fff" /> });
// "Want to win?"
add({ at: W(159), set: home(), cam: SOFAC, aj: sofa(1, "Sitting_Idle", { face: "smile", hold: "bowl" }), ui: (s) => <TagAt s={s} at={W(160)} text="HOW TO WIN 🏆" /> });
// "Eat slower, so the roof of your mouth doesn't get such a sudden temperature shock."
add({ at: W(162), set: home(), cam: { p: [-1.2, 3.6, 2.6], l: [-2.6, 2.0, -4.0], p2: [-1.3, 3.5, 2.2], fov: 50 }, aj: sofa(1, "Sitting_Talking", { face: "smile", hold: "bowl", look: 0.3 }),
  ui: (s) => <><TagAt s={s} at={W(163)} text="🐢 SLOW BITES" /><TagAt s={s} at={W(173)} text="NO SHOCK ✅" top={340} /></> });
// "Keep the cold stuff towards the front of your mouth." + "And if it hits, press your tongue ... to warm it back up."
add({ at: W(177), set: () => null, cam: GUYC, ui: (s) => <BrainFreezeMG s={s} stage={(g) => ({ front: ramp(g, W(179), W(183)) * (1 - ramp(g, W(186), W(188))),
  cold: g < W(187) ? 0 : 1 - ramp(g, W(199), W(204)), tongue: ramp(g, W(191), W(195)) })} /> });
// "A sip of warm water can help too."
add({ at: W(205), set: home(), cam: SOFAC, aj: sofa(1, "Sitting_Idle", { face: "smile", hold: "mug" }), ui: (s) => <TagAt s={s} at={W(207)} text="☕ WARM WATER" /> });
// "Some people scream, slap the table, or squeeze their eyes shut."
const PEOPLE = (scream: string, slap: string, shut: string): CastM[] => [c(SCREAM, sitAt(-1.2, scream)), c(SLAP, sitAt(0, slap)), c(SHUT, sitAt(1.2, shut))];
add({ at: W(213), set: park(), cam: TABLEC, cast: PEOPLE("Sitting_Yell", "Sitting_Disapproval", "Sitting_Idle"),
  ui: (s) => <>{[[W(215), "😱 SCREAM", 260], [W(216), "✋ SLAP THE TABLE", 340], [W(220), "😖 EYES SHUT", 420]].map(([at, t, top]) => <TagAt key={t as string} s={s} at={at as number} text={t as string} top={top as number} />)}</> });
// "Mostly, they just look dramatic while waiting for it to pass."
add({ at: W(224), set: park(), cam: { p: [-2.4, 4.6, 8.4], l: [-2.6, 2.0, -1.8], p2: [-2.4, 4.5, 7.6], fov: 56 }, cast: PEOPLE("Sitting_Yell", "Sitting_Yell", "Sitting_Disapproval"),
  ui: (s) => <><TagAt s={s} at={W(228)} text="🎭 SO DRAMATIC" /><TagAt s={s} at={W(231)} text="⏱️ 20 SECONDS LATER…" top={340} /></> });
// "Small problem: you do everything perfectly. Slow bites. Front of the mouth. Not one brain freeze."
add({ at: W(235), set: park(), cam: MED, aj: lick(), cast: friends("Happy_Idle", "Happy_Idle"),
  ui: (s) => <><TagAt s={s} at={W(235) + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(242)} text="🐢 ✅  👄 ✅" top={340} /><TagAt s={s} at={W(248)} text="0 BRAIN FREEZE 😎" top={420} /></> });
// "You finally defeat the ice cream."
add({ at: W(251), set: park(), cam: MED, aj: aj("Victory", { face: "smile", once: true }), cast: friends("Clapping", "Clapping"), ui: (s) => <TagAt s={s} at={W(253)} text="🏆 ICE CREAM DEFEATED" /> });
// "Then you look down."
add({ at: W(257), set: park(), cam: LICK, aj: aj("Neutral_Idle", { face: "flat", hold: "coneUp", look: 0.45 }) });
// "It melted all over your shirt."
add({ at: W(261), set: park((s) => <Stain s={s} p={chest(P, PR)} rot={PR} at={W(261) - 4} />), cam: { p: [0.9, 3.2, 4.4], l: [0.6, 2.3, 0.6], fov: 46 }, aj: aj("Neutral_Idle", { face: "shock", hold: "coneUp", look: 0.45 }),
  ui: (s) => <TagAt s={s} at={W(263)} text="🍦💧 SHIRT RUINED" bg={RED} fg="#fff" /> });
// "The ice cream wins."
add({ at: W(267), set: (s) => <ConeGuy s={s} mood="smug" />, cam: GUYC, ui: (s) => <TagAt s={s} at={W(268)} text="🍦 1 – 0 YOU" /> });
// silent stare (no end card)
add({ at: BZ_VOICE_END - 2, set: park((s) => <Stain s={s} p={chest(P, PR)} rot={PR} />), cam: MED, aj: aj("Neutral_Idle", { face: "sad", hold: "coneUp" }), cast: friends("Pointing", "Happy_Idle") });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : BZ_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 25: "happy", 26: "bite,", 77: "pain-sensitive", 78: "", 163: "slower,", 236: "problem:", 242: "bites.", 246: "mouth.", 247: "Not" };
const KEY = /^(ice|cream|brain|freeze|hot|giant|perfect|bite|stabbed|forehead|icicle|friend|attacking|freezing|roof|mouth|blood|vessels|cold|temperature|nerves?|face|alarm|head|eyes|grown|terrible|punching|win|slower|front|tongue|warm|water|scream|slap|shut|dramatic|small|problem|perfectly|defeat|melted|shirt|wins)/i;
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
      <div style={{ fontSize: 46 }}>WHY DOES ICE CREAM</div>
      <div style={{ fontSize: 72, color: YEL }}>GIVE YOU</div>
      <div style={{ fontSize: 72, color: YEL }}>BRAIN FREEZE?</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", HIT = "mp:770176__Kamen_Rider_style_smack_punch_impact", HISS = "ys:455385_recharge_sound", CLAP = "op:777709_Synced_applause_edited_1", BIRDS = "fs:689573_Birds_in_the_forest_2_wav", GLASS = "ys:861043_Hard_Glass_Break_2", DING = "fs:530480_Notification_Sound", KIDS = "ys:365632_Boy_or_Young_Child_Laughing";
export const BZ_SFX: Sfx[] = [
  [0, BIRDS, 0.3, W(41)], [W(10), POP, 0.5], [W(12), KIDS, 0.25], [W(15), POP, 0.5], [W(19), DING, 0.5], [W(33), GLASS, 0.7], [W(33), HIT, 0.5],
  [W(45), POP, 0.5], [W(49), STAMP, 0.6], [W(56), HISS, 0.4], [W(62), POP, 0.5], [W(76), WHOOSH, 0.6], [W(86), POP, 0.5], [W(98), STAMP, 0.6], [W(114), POP, 0.5], [W(120), POP, 0.5],
  [W(123), BIRDS, 0.3, W(144) - W(123)], [W(126), POP, 0.5], [W(141), STAMP, 0.6], [W(152), HIT, 0.8], [W(154), POP, 0.5],
  [W(159), BIRDS, 0.3, W(177) - W(159)], [W(160), POP, 0.5], [W(163), POP, 0.5], [W(173), POP, 0.5], [W(183), POP, 0.5], [W(193), POP, 0.5], [W(201), HISS, 0.4],
  [W(205), BIRDS, 0.3, BZ_FRAMES - W(205)], [W(207), POP, 0.5], [W(215), POP, 0.5], [W(216), STAMP, 0.8], [W(220), POP, 0.5], [W(228), POP, 0.5], [W(231), POP, 0.5],
  [W(235) + 2, STAMP, 0.5], [W(242), POP, 0.5], [W(248), POP, 0.5], [W(253), CLAP, 0.25, 26], [W(263), STAMP, 0.7], [W(268), POP, 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && BZ_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/brainfreeze/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={BZ_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, BZ_FRAMES - 16, BZ_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const BrainFreezeShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < BZ_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [BZ_FRAMES - BLACK - 6, BZ_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const BrainFreezeSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const BrainFreezeVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const BrainFreezeMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const BZ_SHEET = SHOTS.length;
export const BrainFreezeSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
