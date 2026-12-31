// YouTube Short (1080x1920, 24 fps): "Why Do Onions Make You Cry?", the owner's script word for word, in the funny
// myth-buster style: Aj crying over one onion, a grumpy cartoon onion that fights back, a microscope view of the
// cells (two angry chemicals behind a wall, the knife, the gas), the tips (fridge, sharp knife, fan), gum and bread,
// and a "Small problem:" twist (the onion hand). Big_Vegas is the grown man; Ty and Kaya try gum and bread.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { OC_WORDS } from "./ocWords";
import { YEL } from "./onePctSets";
import { Kitchen, Cells, OnionGuy, Gas, Tears, COOK } from "./ocSets";
import { B } from "./lawSets";
import { Shot, ShotView, useReady, seq, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = OC_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const OC_VOICE_END = WD[WD.length - 1].end + 2;
export const OC_FRAMES = OC_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const MAN = "Big_Vegas", GUM = "Ty", BREAD = "Kaya";
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);

// ======================================================================================
// shots
// ======================================================================================
const KIT = { p: [1.0, 4.2, 6.6] as V3, l: [0.0, 2.3, -2.0] as V3, p2: [0.9, 4.1, 5.8] as V3, fov: 52 };
const BOARDC = { p: [0.9, 3.3, 0.9] as V3, l: [0.2, 1.95, -1.5] as V3, p2: [0.8, 3.1, 0.5] as V3, fov: 42 };
const FACEC = { p: [1.3, 3.7, 0.6] as V3, l: [0.2, 2.7, -2.8] as V3, p2: [1.2, 3.6, 0.2] as V3, fov: 48 };
const GUYC = { p: [0, 0.3, 6.4] as V3, l: [0, 0, 0] as V3, p2: [0, 0.2, 5.4] as V3, fov: 44, hand: 0.01 };
const CELLC = { p: [0, 0, 9.5] as V3, l: [0, 0, 0] as V3, p2: [0, 0, 7.5] as V3, fov: 50, hand: 0.01 };
const HEAD: V3 = [COOK[0], 3.0, COOK[2] + 0.15];
const cook = (clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => stand(COOK, 0, clip, { face: "flat", ...o }, off);
const kit = (o: Partial<React.ComponentProps<typeof Kitchen>> = {}, extra?: (s: number) => React.ReactNode) => (s: number) => <Kitchen s={s} {...o}>{extra?.(s)}</Kitchen>;
// "Why do onions make you cry?" (title = cover): Aj crying over one onion
add({ at: 0, set: kit({ onion: "half" }, (s) => <><Tears s={s} head={HEAD} /><Gas s={s} /></>), cam: { p: [0.8, 3.9, 3.4], l: [0.2, 2.5, -2.4], p2: [0.7, 3.8, 3.0], fov: 52 }, aj: cook("Crying", { face: "sad" }) });
// "You're cooking. Everything is going great."
add({ at: W(6), set: kit({ onion: "whole" }), cam: KIT, aj: cook("Happy_Idle", { face: "smile" }), ui: (s) => <TagAt s={s} at={W(10)} text="👨‍🍳 GOING GREAT" /> });
// "Then you cut one onion,"
add({ at: W(12), set: kit({ onion: "half", chop: W(14) }), cam: BOARDC, ui: (s) => <TagAt s={s} at={W(15)} text="🔪 ONE ONION" /> });
// "and suddenly you're crying like it's the end of a sad movie."
add({ at: W(17), set: kit({ onion: "half" }, (s) => <><Tears s={s} head={HEAD} at={W(20)} /><Gas s={s} /></>), cam: FACEC, aj: (g, s) => cook(g < W(20) ? "Neutral_Idle" : "Crying", { face: g < W(20) ? "flat" : "sad" })(g, s),
  ui: (s) => <TagAt s={s} at={W(24)} text="😭 SAD MOVIE ENDING" /> });
// "That onion is not innocent. It's fighting back."
add({ at: W(29), set: (s) => <OnionGuy s={s} />, cam: GUYC, ui: (s) => <><TagAt s={s} at={W(32)} text="NOT INNOCENT 😠" /><TagAt s={s} at={W(35)} text="FIGHTING BACK 🥊" top={340} /></> });
// "An onion is full of tiny cells, and inside them, certain chemicals are kept apart, like two angry neighbours separated by a wall."
add({ at: W(37), set: (s) => <Cells s={s} />, cam: CELLC, ui: (s) => <><TagAt s={s} at={W(42)} text="🔬 ONION CELLS" /><TagAt s={s} at={W(54)} text="😠 | WALL | 😠" top={340} /></> });
// "The moment your knife slices through, that wall breaks. The chemicals mix and produce a gas."
add({ at: W(60), set: (s) => <Cells s={s} slice={W(63)} mix={W(70)} gas={W(74)} />, cam: { p: [0, 0.4, 6.4], l: [0, 0.4, 0], p2: [0, 1.2, 7.4], fov: 50, hand: 0.01 },
  ui: (s) => <><TagAt s={s} at={W(67)} text="💥 WALL BREAKS" /><TagAt s={s} at={W(74)} text="☁️ GAS!" top={340} bg={RED} fg="#fff" /></> });
// "That gas travels straight towards your eyes."
add({ at: W(76), set: kit({ onion: "half" }, (s) => <Gas s={s} />), cam: { p: [2.4, 3.6, 2.4], l: [0.2, 2.6, -2.2], p2: [2.2, 3.5, 2.0], fov: 46 }, aj: cook("Neutral_Idle", { face: "flat" }), ui: (s) => <TagAt s={s} at={W(80)} text="☁️ ➡️ 👀" /> });
// "Your eyes detect the irritation and activate your tear glands to wash it away."
add({ at: W(83), set: kit({ onion: "half" }, (s) => <><Gas s={s} amt={0.6} /><Tears s={s} head={HEAD} at={W(91)} /></>), cam: FACEC, aj: (g, s) => cook(g < W(89) ? "Neutral_Idle" : "Crying", { face: g < W(87) ? "flat" : g < W(89) ? "shock" : "sad" })(g, s),
  ui: (s) => <><TagAt s={s} at={W(87)} text="⚠️ IRRITATION DETECTED" /><TagAt s={s} at={W(91)} text="TEAR GLANDS: ON 💦" top={340} /></> });
// "That's why one tiny onion can make a grown man cry harder than a breakup."
add({ at: W(97), set: kit({ onion: "half" }, (s) => <Tears s={s} head={[COOK[0], 3.45, COOK[2] + 0.2]} at={W(105)} />), cam: KIT, cast: [c(MAN, (g, s) => stand(COOK, 0, g < W(105) ? "Neutral_Idle" : "Crying")(g, s))],
  ui: (s) => <><TagAt s={s} at={W(100)} text="1 TINY ONION 🧅" /><TagAt s={s} at={W(109)} text="💔 WORSE THAN A BREAKUP" top={340} bg={RED} fg="#fff" /></> });
// "So every time you chop an onion, it's basically pepper-spraying you on its way out."
add({ at: W(112), set: (s) => <OnionGuy s={s} spray={W(119)} />, cam: { p: [1.2, 0.4, 6.0], l: [0.4, 0, 0], fov: 46, hand: 0.01 }, ui: (s) => <TagAt s={s} at={W(121)} text="🌶️ PEPPER SPRAY!" bg={RED} fg="#fff" /> });
// "Want to win?"
add({ at: W(128), set: kit({ onion: "whole" }), cam: KIT, aj: cook("Standing_Thumbs_Up", { face: "smile", once: true }), ui: (s) => <TagAt s={s} at={W(129)} text="HOW TO WIN 🏆" /> });
// "Put the onion in the fridge first. Cold temperatures slow the reaction down."
add({ at: W(131), set: (s) => <Live s={s} r={(g) => <Kitchen s={s} onion="none" fridge={ramp(g, W(132), W(132) + 10)} />} />, cam: { p: [-1.6, 4.0, 3.6], l: [-5.2, 2.6, -3.6], p2: [-1.8, 3.9, 3.0], fov: 50 },
  aj: stand([-4.0, 0, -2.0], -2.0, "Picking_Up", { face: "smile", once: true }), ui: (s) => <><TagAt s={s} at={W(136)} text="❄️ FRIDGE FIRST" /><TagAt s={s} at={W(140)} text="🐢 SLOWER REACTION" top={340} /></> });
// "Use a sharp knife to crush fewer cells."
add({ at: W(144), set: kit({ onion: "half", chop: W(146), cold: true }), cam: BOARDC, ui: (s) => <TagAt s={s} at={W(146)} text="🔪✨ SHARP = FEWER CELLS CRUSHED" /> });
// "Or cut it near a fan so the gas moves away from your face."
add({ at: W(152), set: kit({ onion: "half", fan: true }, (s) => <Gas s={s} drift={1} />), cam: KIT, aj: cook("Happy_Idle", { face: "smile" }), ui: (s) => <TagAt s={s} at={W(157)} text="🌀 FAN: GAS GOES AWAY" /> });
// "Some people even chew gum or hold bread in their mouths."
const GUM_P: V3 = [-1.7, 0, -2.9], BREAD_P: V3 = [2.1, 0, -2.9];
const strange = (cry: boolean) => kit({ onion: "half" }, (s) => <Live s={s} r={(g) => <>
  <mesh position={[GUM_P[0], 2.75, GUM_P[2] + 0.45]} scale={0.6 + 0.4 * Math.abs(Math.sin(g * 0.08))}><sphereGeometry args={[0.18, 14, 10]} /><meshStandardMaterial color="#ff8fc8" roughness={0.3} /></mesh>
  <B p={[BREAD_P[0], 2.7, BREAD_P[2] + 0.45]} s={[0.5, 0.45, 0.08]} c="#e8c38a" />
  {cry && <><Tears s={s} head={[GUM_P[0], 3.0, GUM_P[2] + 0.2]} /><Tears s={s} head={[BREAD_P[0], 3.0, BREAD_P[2] + 0.2]} /></>}</>} />);
add({ at: W(166), set: strange(false), cam: KIT, cast: [c(GUM, stand(GUM_P, 0.2, "Neutral_Idle")), c(BREAD, stand(BREAD_P, -0.2, "Neutral_Idle"))],
  ui: (s) => <><TagAt s={s} at={W(170)} text="🍬 GUM" /><TagAt s={s} at={W(173)} text="🍞 BREAD" top={340} /></> });
// "Mostly, they just look strange while trying not to cry."
add({ at: W(177), set: strange(true), cam: { p: [0.2, 4.2, 5.4], l: [0.2, 2.6, -2.9], fov: 64 }, cast: [c(GUM, stand(GUM_P, 0.2, "Crying")), c(BREAD, stand(BREAD_P, -0.2, "Crying"))], ui: (s) => <TagAt s={s} at={W(181)} text="🤨 LOOKING STRANGE" /> });
// "Small problem: you do all three perfectly. Not one tear."
add({ at: W(187), set: kit({ onion: "chopped", fan: true, cold: true }, (s) => <Gas s={s} drift={1} amt={0.5} />), cam: KIT, aj: cook("Happy_Idle", { face: "smile" }),
  ui: (s) => <><TagAt s={s} at={W(187) + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(192)} text="❄️ ✅  🔪 ✅  🌀 ✅" top={340} /><TagAt s={s} at={W(195)} text="0 TEARS 😎" top={420} /></> });
// "You finally defeat the onion."
add({ at: W(197), set: kit({ onion: "chopped", fan: true }), cam: { p: [0.6, 3.8, 4.4], l: [0.2, 2.6, -2.6], fov: 48 }, aj: cook("Victory", { face: "smile", once: true }), ui: (s) => <TagAt s={s} at={W(199)} text="🏆 ONION DEFEATED" /> });
// "Then you rub your eye with your onion hand."
add({ at: W(202), set: kit({ onion: "chopped", fan: true }, (s) => <Tears s={s} head={HEAD} at={W(207)} />), cam: FACEC, aj: (g, s) => cook(g < W(204) ? "Happy_Idle" : "Crying", { face: g < W(206) ? "smile" : "shock" })(g, s),
  ui: (s) => <TagAt s={s} at={W(208)} text="🤦 THE ONION HAND" bg={RED} fg="#fff" /> });
// "The onion wins."
add({ at: W(211), set: (s) => <OnionGuy s={s} mood="smug" />, cam: GUYC, ui: (s) => <TagAt s={s} at={W(212)} text="🧅 1 – 0 YOU" /> });
// silent stare (no end card)
add({ at: OC_VOICE_END - 2, set: kit({ onion: "chopped" }, (s) => <Tears s={s} head={HEAD} />), cam: { p: [0.35, 3.1, 0.2], l: [0.2, 2.95, -2.8], fov: 38 }, aj: cook("Crying", { face: "sad" }) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : OC_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 7: "cooking.", 8: "Everything", 11: "great.", 12: "Then", 33: "innocent.", 34: "It's", 55: "neighbours", 121: "pepper-spraying", 122: "", 151: "cells.", 152: "Or", 188: "problem:", 196: "tear.", 197: "You" };
const KEY = /^(onions?|cry|crying|sad|movie|innocent|fighting|cells|chemicals|angry|wall|knife|breaks|gas|eyes|irritation|tear|grown|breakup|pepper|win|fridge|cold|sharp|fan|gum|bread|strange|small|problem|perfectly|defeat|rub|hand|wins)/i;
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
      <div style={{ fontSize: 46 }}>WHY DO</div>
      <div style={{ fontSize: 72, color: YEL }}>ONIONS</div>
      <div style={{ fontSize: 46 }}>MAKE YOU CRY?</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", CHOP = "mp:565633_Celery_9_wav", HISS = "ys:455385_recharge_sound", CLAP = "op:777709_Synced_applause_edited_1", BIRDS = "fs:817016_Morning_Birds_from_Balcony";
export const OC_SFX: Sfx[] = [
  [0, BIRDS, 0.25, W(29)], [W(10), POP, 0.5], [W(14), CHOP, 0.8], [W(15), POP, 0.5], [W(24), POP, 0.5], [W(32), POP, 0.5], [W(35), STAMP, 0.6],
  [W(42), POP, 0.5], [W(54), POP, 0.5], [W(63), WHOOSH, 0.7], [W(67), STAMP, 0.7], [W(74), HISS, 0.5], [W(80), POP, 0.5], [W(87), POP, 0.5], [W(91), POP, 0.5],
  [W(97), BIRDS, 0.25, W(112) - W(97)], [W(100), POP, 0.5], [W(109), STAMP, 0.6], [W(119), HISS, 0.6], [W(121), POP, 0.5], [W(129), POP, 0.5],
  [W(131), BIRDS, 0.25, W(166) - W(131)], [W(136), POP, 0.5], [W(140), POP, 0.5], [W(146), CHOP, 0.8], [W(157), WHOOSH, 0.5], [W(170), POP, 0.5], [W(173), POP, 0.5], [W(181), POP, 0.5],
  [W(187), BIRDS, 0.25, OC_FRAMES - W(187)], [W(187) + 2, STAMP, 0.5], [W(192), POP, 0.5], [W(195), POP, 0.5], [W(199), CLAP, 0.25, 26], [W(208), STAMP, 0.7], [W(212), POP, 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && OC_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/onioncry/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={OC_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, OC_FRAMES - 16, OC_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const OnionShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < OC_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [OC_FRAMES - BLACK - 6, OC_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const OnionSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const OnionVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const OnionMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const OC_SHEET = SHOTS.length;
export const OnionSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
