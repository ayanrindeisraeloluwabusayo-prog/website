// YouTube Short (1080x1920, 24 fps): "Why Do Plane Windows Have a Tiny Hole?", the owner's script word for word, in
// the funny myth-buster style: you on a plane spotting the hole, the call button you don't press, an exploded view of
// the three panes (pressure arrows, the breather hole, fog), the substitute on the bench, and a "Small problem:" twist.
// Aj is "you"; Kaya the suspicious passenger next to you; Ty the substitute.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { PW_WORDS } from "./pwWords";
import { YEL } from "./onePctSets";
import { WindowClose, Panes, PlaneOutside, CallPanel } from "./pwSets";
import { Plane, Court, SEAT_ROWS } from "./tcSets";
import { Shot, ShotView, useReady, seq, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = PW_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const FACE = 46, BLACK = 10;
export const PW_VOICE_END = WD[WD.length - 1].end + 2;
export const PW_FRAMES = PW_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const RED = "#e5484d";

// ---------------- people, places, cameras ----------------
const SEATMATE = "Kaya", SUB = "Ty";
const stand = (p: V3, rot: number, clip: string, o: Record<string, unknown> = {}, off = 0): ActFn => seq(p, rot, [[clip, off, { face: "flat", ...o }]]);

// ======================================================================================
// shots
// ======================================================================================
const AJ_SEAT: V3 = [SEAT_ROWS[1], 0.05, -1.9], MATE_SEAT: V3 = [SEAT_ROWS[1], 0.05, -0.55];
const CABIN = { p: [-4.6, 3.9, 0.8] as V3, l: [-0.4, 2.4, -1.3] as V3, p2: [-4.3, 3.8, 0.5] as V3, fov: 50 };
const AJCLOSE = { p: [-3.0, 3.4, -1.2] as V3, l: [-0.4, 2.8, -1.9] as V3, p2: [-2.8, 3.35, -1.3] as V3, fov: 40 };
const WIN = { p: [0, 0, 6.2] as V3, l: [0, 0, 0] as V3, p2: [0, -0.2, 5.0] as V3, fov: 44, hand: 0.01 };
const PANECAM = { p: [4.6, 1.6, 6.4] as V3, l: [0, -0.2, 0] as V3, p2: [4.2, 1.4, 5.8] as V3, fov: 46 };
const SKY = { p: [-6, 2.6, 18] as V3, l: [0, 1, 0] as V3, p2: [-4, 2.2, 15] as V3, fov: 46 };
const ajSit = (clip = "Sitting_Idle", o: Record<string, unknown> = {}): ActFn => stand(AJ_SEAT, -Math.PI / 2, clip, { face: "flat", ...o });
const mate = (clip = "Sitting_Idle"): CastM => c(SEATMATE, stand(MATE_SEAT, -Math.PI / 2, clip, {}, -12));
const PaneTag: React.FC<{ s: number; items: [number, string][] }> = ({ s, items }) => <>{items.map(([at, t], i) => <TagAt key={t} s={s} at={at} text={t} top={260 + i * 80} />)}</>;
// "Why do plane windows have a tiny hole?" (title = cover): the window, the hole circled
add({ at: 0, set: (s) => <WindowClose s={s} ring={0} />, cam: WIN });
// "You're on a plane, bored, staring out the window,"
add({ at: W(8), set: () => <Plane front={false} />, cam: CABIN, aj: ajSit("Sitting_Idle", { face: "flat" }), cast: [mate()], ui: (s) => <TagAt s={s} at={W(12)} text="BORED 😐" /> });
// "and you spot it: a tiny hole near the bottom."
add({ at: W(17), set: (s) => <WindowClose s={s} ring={W(22)} />, cam: WIN, ui: (s) => <TagAt s={s} at={W(23)} text="A HOLE?! 🕳️" /> });
// "Your heart drops."
add({ at: W(27), set: () => <Plane front={false} />, cam: AJCLOSE, aj: ajSit("Sitting_Idle", { face: "shock" }), ui: (s) => <TagAt s={s} at={W(28)} text="😱" /> });
// "You're thirty thousand feet in the air,"
add({ at: W(30), set: (s) => <PlaneOutside s={s} />, cam: SKY, ui: (s) => <TagAt s={s} at={W(31)} text="30,000 FT ✈️" /> });
// "and somebody forgot to finish the window."
add({ at: W(37), set: (s) => <WindowClose s={s} ring={W(37)} />, cam: { ...WIN, p: [0, -0.6, 4.2], l: [0, -0.8, 0], p2: [0, -0.8, 3.4] }, ui: (s) => <TagAt s={s} at={W(41)} text="UNFINISHED?! 🔧" bg={RED} fg="#fff" /> });
// "You think about pressing the call button."
add({ at: W(44), set: (s) => <CallPanel s={s} press={W(49)} pull={W(51)} />, cam: { p: [0.4, -0.6, 5.0], l: [0.6, 0.1, 0], fov: 46, hand: 0.01 }, ui: (s) => <TagAt s={s} at={W(48)} text="🔔 CALL FOR HELP?" /> });
// "No. Too embarrassing."
add({ at: W(51), set: () => <Plane front={false} />, cam: CABIN, aj: ajSit("Sitting_Disapproval", { face: "sad" }), cast: [mate()], ui: (s) => <TagAt s={s} at={W(52)} text="TOO EMBARRASSING 😳" /> });
// "Relax. It's supposed to be there."
add({ at: W(54), set: (s) => <WindowClose s={s} />, cam: WIN, ui: (s) => <TagAt s={s} at={W(56)} text="IT'S MEANT TO BE THERE ✅" /> });
// "A plane window isn't one window. It's made up of three panes."
add({ at: W(60), set: (s) => <Live s={s} r={(g) => <Panes s={s} spread={ramp(g, W(64), W(70))} />} />, cam: PANECAM, ui: (s) => <TagAt s={s} at={W(70)} text="3 PANES 🪟🪟🪟" /> });
// "The one you can touch is just an inner plastic cover that protects the actual window."
add({ at: W(72), set: (s) => <Panes s={s} hot="inner" />, cam: { p: [6.4, 1.2, 4.2], l: [0.6, -0.2, 0], p2: [6.0, 1.1, 3.8], fov: 44 }, ui: (s) => <PaneTag s={s} items={[[W(76), "1. INNER PLASTIC COVER 👆"]]} /> });
// "Behind it is the middle pane, and behind that is the outer pane, the real hero, holding back the sky."
add({ at: W(88), set: (s) => <Live s={s} r={(g) => <Panes s={s} hot={g < W(95) ? "middle" : "outer"} />} />, cam: PANECAM,
  ui: (s) => <PaneTag s={s} items={[[W(92), "2. MIDDLE PANE"], [W(99), "3. OUTER PANE 🦸"], [W(104), "HOLDING BACK THE SKY"]]} /> });
// "As the plane climbs, the air pressure inside the cabin becomes much higher than the air pressure outside."
add({ at: W(108), set: (s) => <Live s={s} r={(g) => <Panes s={s} arrows={ramp(g, W(113), W(120))} hot="outer" />} />, cam: PANECAM,
  ui: (s) => <PaneTag s={s} items={[[W(114), "CABIN: HIGH PRESSURE ⬆️"], [W(123), "OUTSIDE: LOW PRESSURE ⬇️"]]} /> });
// "That tiny hole, called a breather hole, helps equalise the pressure between the inner and middle panes, so most of the pressure difference is handled by the outer pane."
add({ at: W(126), set: (s) => <Live s={s} r={(g) => <Panes s={s} arrows={1} hot={g < W(150) ? "hole" : "outer"} leak={1} />} />, cam: { p: [3.0, -0.6, 4.6], l: [0, -0.9, 0], p2: [3.4, 0.4, 6.0], l2: [0, -0.2, 0], fov: 44 },
  ui: (s) => <PaneTag s={s} items={[[W(131), "BREATHER HOLE 🕳️"], [W(150), "OUTER PANE DOES THE WORK 💪"]]} /> });
// "The middle pane is there as an extra layer of protection,"
add({ at: W(155), set: (s) => <Panes s={s} hot="middle" />, cam: PANECAM, ui: (s) => <TagAt s={s} at={W(162)} text="BACKUP 🛡️" /> });
// "like a substitute waiting on the bench."
add({ at: W(166), set: () => <Court />, cam: { p: [6.6, 3.0, 7.6], l: [6.4, 1.6, 2.0], fov: 46 }, cast: [c(SUB, stand([6.4, -0.32, 2.0], 0, "Sitting_Idle", { face: "flat" }))], ui: (s) => <TagAt s={s} at={W(168)} text="SUB: MIDDLE PANE 🪟" /> });
// "The hole also helps prevent moisture from building up between the panes, which reduces fogging and condensation."
add({ at: W(173), set: (s) => <Live s={s} r={(g) => <Panes s={s} fog={1 - ramp(g, W(184), W(189))} leak={1} hot="hole" />} />, cam: PANECAM,
  ui: (s) => <PaneTag s={s} items={[[W(178), "💧 MOISTURE OUT"], [W(188), "NO FOG ✅"]]} /> });
// "So that tiny hole is basically doing two jobs"
add({ at: W(190), set: (s) => <PlaneOutside s={s} />, cam: SKY, ui: (s) => <PaneTag s={s} items={[[W(196), "JOB 1: PRESSURE ✅"], [W(198), "JOB 2: NO FOG ✅"]]} /> });
// "while you sit there enjoying six hours of clouds."
add({ at: W(199), set: () => <Plane front={false} />, cam: CABIN, aj: ajSit("Sitting_Laughing", { face: "smile" }), cast: [mate()], ui: (s) => <TagAt s={s} at={W(204)} text="6 HOURS OF CLOUDS ☁️" /> });
// "Small problem: now that you know it's there, you'll stare at it for the whole flight."
add({ at: W(208), set: () => <Plane front={false} />, cam: AJCLOSE, aj: ajSit("Sitting_Idle", { face: "flat", look: -0.1 }),
  ui: (s) => <Live s={s} r={(g) => <><TagAt s={s} at={s + 2} text="SMALL PROBLEM" bg={RED} fg="#fff" /><TagAt s={s} at={W(217)} text={g < W(220) ? "HOUR 1 👀" : "HOUR 5 👀"} top={340} /></>} /> });
// "And the person next to you will think you're planning something."
add({ at: W(224), set: () => <Plane front={false} />, cam: { p: [-3.9, 3.7, 0.5], l: [-0.4, 2.5, -1.3], p2: [-3.6, 3.6, 0.2], fov: 46 }, aj: ajSit("Sitting_Idle", { face: "flat" }), cast: [mate("Sitting_Talking")],
  ui: (s) => <TagAt s={s} at={W(231)} text="🤨 SUSPICIOUS" /> });
// silent stare (no end card)
add({ at: PW_VOICE_END - 2, set: (s) => <WindowClose s={s} ring={PW_VOICE_END} />, cam: { p: [0, -0.8, 2.6], l: [0, -1.0, 0], fov: 40, hand: 0.01 } });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : PW_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 12: "bored,", 20: "it:", 29: "drops.", 30: "You're", 31: "thirty", 32: "thousand", 49: "call", 51: "No.", 52: "Too", 54: "Relax.", 55: "It's", 134: "equalise", 190: "So", 209: "problem:", 223: "flight." , 224: "And" };
const KEY = /^(plane|window|tiny|hole|bored|heart|thirty|thousand|finish|call|embarrassing|relax|three|panes|inner|plastic|middle|outer|hero|sky|pressure|cabin|breather|equalise|protection|substitute|bench|moisture|fogging|condensation|two|jobs|clouds|small|problem|stare|planning)/i;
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
      <div style={{ fontSize: 46 }}>WHY DO PLANE WINDOWS</div>
      <div style={{ fontSize: 72, color: YEL }}>HAVE A TINY HOLE?</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2600; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const POP = "bs:744140_bubble_pop_2", STAMP = "bf:470710_traditional_stamp_wav", WHOOSH = "fs:802465_Stick_Whoosh_7_Soft_", DING = "fs:530480_Notification_Sound", TAP = "bf:378083_mechanical_key_soft_wav", HISS = "ys:455385_recharge_sound";
const CABIN_HUM = "bs:472657_Empty_Classroom";
export const PW_SFX: Sfx[] = [
  [0, CABIN_HUM, 0.35, PW_FRAMES], [W(12), POP, 0.5], [W(22), DING, 0.6], [W(28), WHOOSH, 0.6], [W(31), WHOOSH, 0.7], [W(41), STAMP, 0.6],
  [W(48), POP, 0.5], [W(49), TAP, 0.8], [W(51), TAP, 0.6], [W(52), POP, 0.5], [W(56), POP, 0.5], [W(64), WHOOSH, 0.6], [W(70), POP, 0.5],
  [W(76), POP, 0.5], [W(92), POP, 0.5], [W(99), POP, 0.5], [W(104), POP, 0.5], [W(114), POP, 0.5], [W(123), POP, 0.5], [W(131), HISS, 0.4], [W(150), POP, 0.5],
  [W(162), POP, 0.5], [W(168), POP, 0.5], [W(178), POP, 0.5], [W(188), POP, 0.5], [W(196), POP, 0.5], [W(198), POP, 0.5], [W(204), POP, 0.5],
  [W(208) + 2, STAMP, 0.5], [W(217), POP, 0.5], [W(220), POP, 0.5], [W(231), POP, 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && PW_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/planewindow/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={PW_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, PW_FRAMES - 16, PW_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const PlaneWindowShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < PW_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [PW_FRAMES - BLACK - 6, PW_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const PlaneWindowSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const PlaneWindowVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const PlaneWindowMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const PW_SHEET = SHOTS.length;
export const PlaneWindowSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
