// YouTube Short (1080x1920, 24 fps): "Do Movie Punches Actually Hit?", the owner's script word for word, in the funny
// myth-buster style: you on the sofa watching a fight, then behind the scenes on a film set (camera angle, the sell,
// rehearsal, foley, stunt double, breakaway bottle), with a clapperboard for each part and a "Small problem:" twist.
// Ty is the hero, The_Boss the bad guy, Elizabeth the director, Kaya the sound artist, Big_Vegas the stunt double.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { MP_WORDS } from "./mpWords";
import { YEL } from "./onePctSets";
import { FilmSet, FoleyRoom, Clapper, Shards, Sandwich, FilmCamera } from "./mpSets";
import { FamilyHome, SOFA_X, SOFA_Z } from "./ysSets";
import { Shot, ShotView, useReady, seq, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = MP_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const MP_VOICE_END = WD[WD.length - 1].end + 2;
export const MP_FRAMES = MP_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const HERO = "Ty", BAD = "The_Boss", DIRECTOR = "Elizabeth", FOLEY = "Kaya", STUNT = "Big_Vegas";
const sofa = (i: number, clip = "Sitting_Idle", o: Record<string, unknown> = {}, rot = 0): ActFn => seq([SOFA_X[i], 0, SOFA_Z + 0.1], rot, [[clip, -i * 9, { face: "flat", ...o }]]);
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);
const home = (o: Partial<React.ComponentProps<typeof FamilyHome>> = {}) => (s: number) => <FamilyHome s={s} {...o} />;
const SOFACAM = { p: [-2.6, 4.0, 3.8] as V3, l: [-2.6, 2.0, -4.4] as V3, p2: [-2.6, 3.9, 3.2] as V3, fov: 58 };

// ---------------- overlays ----------------
const Letterbox: React.FC = () => <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 170, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "#000" }} />
  <div style={{ position: "absolute", left: 40, bottom: 190, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#fff", opacity: 0.75, letterSpacing: 3 }}>● NOW SHOWING</div></>;
const BTS: React.FC = () => <div style={{ position: "absolute", left: 40, top: 200, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff", background: RED, borderRadius: 10, padding: "6px 14px" }}>🎬 BEHIND THE SCENES</div>;
const Flash: React.FC<{ s: number; at: number }> = ({ s, at }) => { const g = useCurrentFrame() + s; const a = Math.max(0, 1 - Math.abs(g - at) / 3); return a > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: a * 0.7 }} /> : null; };

// ======================================================================================
// shots
// ======================================================================================
const HP: V3 = [-2.7, 0, -0.5], BP: V3 = [0.9, 0, -1.5];
const FIGHT_FILM = { p: [-0.2, 3.6, 9.4] as V3, l: [-0.3, 2.6, -1.0] as V3, p2: [-0.2, 3.5, 8.6] as V3, fov: 58 };
const FIGHT_WIDE = { p: [4.4, 5.2, 11.0] as V3, l: [0.0, 2.4, -1.0] as V3, p2: [4.0, 5.0, 10.2] as V3, fov: 54 };
const TVCAM = { p: [3.6, 4.0, 2.6] as V3, l: [-4.2, 2.4, -2.4] as V3, p2: [3.3, 3.9, 2.1] as V3, fov: 54 };
const hero = (clip: string, off = 0, o: Record<string, unknown> = {}): CastM => c(HERO, stand(HP, Math.PI / 2, clip, { once: clip === "Push", ...o }, off));
const bad = (clip: string, off = 0, o: Record<string, unknown> = {}): CastM => c(BAD, stand(BP, -Math.PI / 2, clip, { once: clip !== "Neutral_Idle" && clip !== "Happy_Idle" && clip !== "Hip_Hop_Dancing_Female", ...o }, off));
const clap = (scene: string, title: string) => (a: number) => add({ at: a, set: (s) => <Clapper s={s} scene={scene} title={title} at={a + 1} clap={a + 22} />, cam: { p: [0, 0.5, 8.2], l: [0, 0.5, 0], fov: 50, hand: 0.01 } });
const watch = (o: Record<string, unknown> = {}, clip = "Sitting_Idle"): ActFn => sofa(1, clip, { face: "flat", hold: "bowl", ...o }, -0.5);
// "Do movie punches actually hit?" (title = cover): the punch, on screen
add({ at: 0, set: () => <FilmSet inFilm />, cam: FIGHT_FILM, cast: [hero("Push", -14), bad("Stunned", -8)], ui: () => <Letterbox /> });
// "You're watching an action film."
add({ at: W(5), set: home({ night: true, clock: 9.5 }), cam: TVCAM, aj: watch({ face: "smile" }), ui: (s) => <TagAt s={s} at={W(8)} text="🍿 ACTION FILM" /> });
// "The hero throws a punch, the bad guy's head snaps back,"
add({ at: W(10), set: () => <FilmSet inFilm />, cam: FIGHT_FILM, cast: [hero("Push", W(13) - W(10) - 8), bad("Stunned", W(18) - W(10) - 4)], ui: () => <Letterbox /> });
// "and you hear a crunch so loud you feel it in your own teeth."
add({ at: W(21), set: home({ night: true, clock: 9.6 }), cam: SOFACAM, aj: (g, s) => watch({ face: g < W(25) ? "flat" : "shock" }, g < W(25) ? "Sitting_Idle" : "Sitting_Disapproval")(g, s), ui: (s) => <TagAt s={s} at={W(25)} text="CRUNCH! 😬" bg={RED} fg="#fff" /> });
// "That actor definitely needs a dentist."
add({ at: W(35), set: () => <FilmSet inFilm />, cam: { p: [2.6, 3.0, 4.6], l: [1.2, 1.0, -1.6], fov: 48 }, cast: [bad("Knocked_Unconscious", -40)], ui: (s) => <><Letterbox /><TagAt s={s} at={W(38)} text="🦷 DENTIST?!" /></> });
// "But most of the time, nobody gets touched."
add({ at: W(41), set: () => <FilmSet />, cam: FIGHT_WIDE, cast: [hero("Happy_Idle"), bad("Happy_Idle"), c(DIRECTOR, stand([3.6, 0, 6.0], Math.PI - 0.3, "Clapping"))], ui: (s) => <><BTS /><TagAt s={s} at={W(46)} text="0 TOUCHES ✅" /></> });
// "The trick is the camera."
clap("1", "THE CAMERA")(W(49));
// "The fist flies right past the face, with a gap you could fit a sandwich in."
add({ at: W(54), set: (s) => <FilmSet><Live s={s} r={(g) => g >= W(68) ? <Sandwich p={[0.5, 3.4, -1.0]} k={1 + 0.3 * Math.max(0, 1 - (g - W(68)) / 6)} /> : null} /></FilmSet>, cam: { p: [-0.8, 8.6, 4.6], l: [-0.6, 2.4, -1.0], p2: [-0.8, 8.4, 4.0], fov: 50 },
  cast: [hero("Push", W(55) - W(54)), bad("Neutral_Idle")], ui: (s) => <><BTS /><TagAt s={s} at={W(63)} text="GAP 👉 👈" /><TagAt s={s} at={W(68)} text="🥪 SANDWICH-SIZED" top={340} /></> });
// "But the camera hides behind the hero's shoulder, so from your sofa, the fist and the face look like they meet."
add({ at: W(70), set: () => <FilmSet><FilmCamera p={[-4.6, 0, -0.3]} rot={Math.PI / 2} /></FilmSet>, cam: { p: [-6.4, 3.8, 1.8], l: [0.2, 2.6, -1.0], p2: [-6.1, 3.7, 1.4], fov: 50 }, cast: [hero("Neutral_Idle"), bad("Neutral_Idle")],
  ui: (s) => <><BTS /><TagAt s={s} at={W(73)} text="📷 BEHIND THE SHOULDER" /></> });
add({ at: W(78), set: () => <FilmSet inFilm />, cam: { p: [-5.8, 4.7, 0.6], l: [1.0, 3.0, -1.5], fov: 44 }, cast: [hero("Push", W(84) - W(78) - 6), bad("Stunned", W(86) - W(78))],
  ui: (s) => <><Letterbox /><TagAt s={s} at={W(87)} text="LOOKS LIKE A HIT ✅" /></> });
// "Then the bad guy sells it."
clap("2", "THE SELL")(W(91));
// "He throws his own head back at exactly the right moment, like he's just been hit by a bus."
add({ at: W(97), set: () => <FilmSet mats />, cam: FIGHT_WIDE, cast: [hero("Push", W(101) - W(97) - 6), bad("Knocked_Unconscious", W(103) - W(97))],
  ui: (s) => <><BTS /><TagAt s={s} at={W(104)} text="⏱️ PERFECT TIMING" /><TagAt s={s} at={W(113)} text="🚌 HIT BY A BUS?!" top={340} bg={RED} fg="#fff" /></> });
// "Honestly, the guy getting punched is doing half the acting."
add({ at: W(116), set: () => <FilmSet mats />, cam: { p: [2.8, 4.2, 5.0], l: [0.6, 2.2, -1.2], fov: 50 }, cast: [bad("Standing_Thumbs_Up", 0), c(DIRECTOR, stand([3.0, 0, 1.6], -2.6, "Clapping"))],
  ui: (s) => <><BTS /><TagAt s={s} at={W(123)} text="🏆 BEST ACTOR" /></> });
// "And every move is planned like a dance,"
clap("3", "THE DANCE")(W(126));
// "...counted out step by step, sometimes rehearsed for weeks."
add({ at: W(130), set: () => <FilmSet />, cam: FIGHT_WIDE, cast: [hero("Hip_Hop_Dancing_Female"), bad("Hip_Hop_Dancing_Female", 6), c(DIRECTOR, stand([3.2, 0, 2.4], -2.4, "Counting"))],
  ui: (s) => <Live s={s} r={(g) => <><BTS /><TagAt s={s} at={W(134)} text="5, 6, 7, 8 💃" /><TagAt s={s} at={W(139)} text={g < W(141) ? "WEEK 1" : "WEEK 4"} top={340} /></>} /> });
// "And that crunch?"
clap("4", "THE CRUNCH")(W(143));
// "Added later in a studio. Sound artists use all sorts of everyday objects to create convincing impact sounds."
add({ at: W(146), set: (s) => <FoleyRoom s={s} smash={W(160)} />, cam: { p: [2.4, 4.0, 5.6], l: [0.0, 2.2, -1.2], p2: [2.1, 3.9, 5.0], fov: 50 }, cast: [c(FOLEY, stand([-0.6, 0, 0.4], Math.PI, "Push", { once: true }, W(160) - W(146) - 6))],
  ui: (s) => <><TagAt s={s} at={W(151)} text="🎙️ SOUND STUDIO" /><TagAt s={s} at={W(157)} text="🥬 CELERY  🧥 JACKET  🥦 CABBAGE" top={340} /></> });
// "For the really big hits,"
clap("5", "THE STUNT DOUBLE")(W(164));
// "a stunt double takes over: someone whose whole job is making dangerous-looking scenes appear believable while following carefully planned safety procedures."
add({ at: W(169), set: () => <FilmSet mats />, cam: FIGHT_WIDE, cast: [c(STUNT, stand(BP, -Math.PI / 2, "Knocked_Unconscious", { once: true }, W(178) - W(169))), hero("Push", W(176) - W(169) - 6), c(DIRECTOR, stand([3.2, 0, 2.4], -2.4, "Neutral_Idle"))],
  ui: (s) => <><BTS /><TagAt s={s} at={W(171)} text="🦺 STUNT DOUBLE" /><TagAt s={s} at={W(188)} text="SAFETY FIRST ✅" top={340} /></> });
// "And that bottle smashed over someone's head?"
clap("6", "THE BOTTLE")(W(191));
// "Often made from breakaway materials designed to shatter safely."
add({ at: W(194), set: (s) => <FilmSet inFilm><Shards s={s} at={W(195)} c={[0.9, 4.2, -1.5]} /></FilmSet>, cam: FIGHT_FILM,
  cast: [c(HERO, (g, s) => stand(HP, Math.PI / 2, "Push", { once: true, hold: g < W(195) ? "bottle" : undefined }, W(195) - W(194) - 6)(g, s)), bad("Stunned", W(195) - W(194))],
  ui: (s) => <><Letterbox /><Flash s={s} at={W(195)} /><TagAt s={s} at={W(201)} text="💥 BREAKAWAY GLASS" /><TagAt s={s} at={W(205)} text="SAFE ✅" top={340} /></> });
// "So next time you watch an action film, remember,"
add({ at: W(207), set: home({ night: true, clock: 10.2 }), cam: TVCAM, aj: watch({ face: "smile" }) });
// "that brutal-looking fight might actually be two actors performing a carefully choreographed dance."
add({ at: W(216), set: () => <FilmSet />, cam: FIGHT_WIDE, cast: [hero("Hip_Hop_Dancing_Female"), bad("Hip_Hop_Dancing_Female", 6), c(DIRECTOR, stand([3.2, 0, 2.4], -2.4, "Clapping"))],
  ui: (s) => <><BTS /><TagAt s={s} at={W(228)} text="💃 CHOREOGRAPHED 🕺" /></> });
// "Small problem: the audience believes the punch so much that they start feeling pain on behalf of the actor."
add({ at: W(230), set: home({ night: true, clock: 10.4 }), cam: SOFACAM, aj: (g, s) => watch({ face: g < W(236) ? "flat" : "shock" }, g < W(236) ? "Sitting_Idle" : "Sitting_Disapproval")(g, s),
  cast: [c(DIRECTOR, (g, s) => sofa(2, g < W(237) ? "Sitting_Idle" : "Sitting_Disapproval", {}, -0.5)(g, s))],
  ui: (s) => <><TagAt s={s} at={W(230) + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(242)} text="OUCH! 😖" top={340} /></> });
// silent stare (no end card)
add({ at: MP_VOICE_END - 2, set: home({ night: true, clock: 10.5 }), cam: { p: [-2.6, 3.2, 0.4], l: [-2.6, 2.5, -4.2], fov: 44 }, aj: watch({ face: "sad" }) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : MP_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 145: "crunch?", 173: "over:", 180: "dangerous-looking", 181: "", 197: "head?", 215: "remember:", 217: "brutal-looking", 218: "", 231: "problem:" };
const KEY = /^(movie|punch|hit|action|film|hero|crunch|teeth|dentist|nobody|touched|trick|camera|fist|gap|sandwich|shoulder|meet|sells|bus|acting|dance|weeks|studio|sound|objects|stunt|double|dangerous|safety|bottle|breakaway|shatter|brutal|choreographed|small|problem|pain)/i;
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
      <div style={{ fontSize: 46 }}>DO MOVIE</div>
      <div style={{ fontSize: 72, color: YEL }}>PUNCHES</div>
      <div style={{ fontSize: 46 }}>ACTUALLY HIT?</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", CLAP = "op:777709_Synced_applause_edited_1", SLATE = "mp:194719_Film_Slate_Clap_FX", HIT = "mp:770176__Kamen_Rider_style_smack_punch_impact", HIT2 = "mp:676465_Hit_5", BOTTLE = "mp:184461_Bottle_smash_6_MP3", FALL = "mp:735421_BF_slide_the_wall", CELERY = "mp:565633_Celery_9_wav", CRICKET = "ys:822935_cricket_chirping_slow_";
const CLAPS = [49, 91, 126, 143, 164, 191];
export const MP_SFX: Sfx[] = [
  [0, HIT, 0.7],
  ...CLAPS.map((i) => [W(i) + 22, SLATE, 0.9] as Sfx),
  [W(5), CRICKET, 0.2, W(10) - W(5)], [W(8), POP, 0.5], [W(13), WHOOSH, 0.6], [W(18) - 2, HIT, 0.9], [W(25), HIT2, 0.8], [W(25) + 3, POP, 0.4], [W(38), POP, 0.5], [W(46), POP, 0.5],
  [W(55), WHOOSH, 0.7], [W(63), POP, 0.5], [W(68), POP, 0.6], [W(73), POP, 0.5], [W(84), WHOOSH, 0.6], [W(86) - 1, HIT, 0.8], [W(87), POP, 0.5],
  [W(101), WHOOSH, 0.6], [W(103) + 10, FALL, 0.7], [W(104), POP, 0.5], [W(113), STAMP, 0.6], [W(123), CLAP, 0.25, 26], [W(134), POP, 0.5], [W(139), POP, 0.5],
  [W(151), POP, 0.5], [W(155), CELERY, 0.8], [W(160), HIT, 0.8], [W(171), POP, 0.5], [W(178) + 10, FALL, 0.7], [W(188), POP, 0.5],
  [W(195), BOTTLE, 0.9], [W(201), POP, 0.5], [W(205), POP, 0.5], [W(207), CRICKET, 0.2, W(216) - W(207)], [W(228), CLAP, 0.25, 24],
  [W(230), CRICKET, 0.2, MP_FRAMES - W(230)], [W(236), HIT, 0.6], [W(242), POP, 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && MP_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/moviepunch/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={MP_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, MP_FRAMES - 16, MP_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const MoviePunchShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < MP_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [MP_FRAMES - BLACK - 6, MP_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const MoviePunchSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const MoviePunchVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const MoviePunchMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const MP_SHEET = SHOTS.length;
export const MoviePunchSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
