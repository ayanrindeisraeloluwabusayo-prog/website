// "How to stop your phone dying at 1%" v2: the owner's own script (17 Dec 2026). Wide shots (Aj head to toe, the place
// around him clearly visible), small captions, Voice E at 1.32. This file holds the 15-second look test first.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { OP2_WORDS } from "./onePctWords2";
import { NgRoom, MarketStreet, NightStreet, YEL } from "./onePctSets";
import { Generator, Confetti, PriceBoard } from "./onePctSets2";
import { PowerBank } from "./onePctSets";
import { Shot, ShotView, useReady, seq, walk, PhoneStage, StageBG, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = OP2_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const OP2_TEST = W(49) + 2; // the look test ends after "...that you have electricity."

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const SIT: V3 = [-0.2, 0.95, -1.4];

// "If your phone always dies at 1%," — the whole bedroom at night, Aj on the bed with his phone
add({ at: 0, set: () => <NgRoom light="phone" />, cam: { p: [5.2, 4.0, 6.4], l: [-0.6, 2.2, -2.0], p2: [4.4, 3.8, 5.2], fov: 46 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { phone: 1, look: 0.05 }]]) });
add({ at: W(6) - 2, set: (s) => <PhoneStage s={s} pct={() => 1} dead={(g) => ramp(g, W(7) - 8, W(7) - 4)} tilt={0.3} />, cam: { p: [0, 0, 6.2], l: [0, 0.3, 0], p2: [0, 0, 5.4], fov: 30, hand: 0.004 }, ui: () => <StageBG /> });
// "congratulations." — confetti falls on him in the dark room
add({ at: W(7) - 2, set: (s) => <><NgRoom light="phone" /><Confetti s={s} at={2} c={[-0.4, 0, -1.6]} area={3.2} /></>, cam: { p: [4.6, 3.8, 5.6], l: [-0.4, 2.3, -1.6], p2: [4.0, 3.7, 4.8], fov: 46 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { phone: 1, look: -0.2, screen: "#000000" }]]) });
// "Your phone has trust issues." — he looks at it sideways; then the screen can't decide
add({ at: W(8) - 2, set: (s) => <><NgRoom light="phone" /><Confetti s={s} at={-40} c={[-0.4, 0, -1.6]} area={3.2} /></>, cam: { p: [3.0, 3.3, 3.6], l: [-0.3, 2.6, -1.5], p2: [2.6, 3.25, 3.0], fov: 44 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { phone: 1, look: -0.3, face: "flat", screen: "#9fd8ff" }]]) });
const TRUST = [1, 64, 1, 23, 1, 99, 1];
add({ at: W(11), set: (s) => <PhoneStage s={s} mode="guess" tilt={-0.4} pct={(g) => TRUST[Math.min(TRUST.length - 1, Math.floor(Math.max(0, g - s - 2) / 4))]} />, cam: { p: [0, 0, 6.0], l: [0, 0.3, 0], p2: [0, 0, 5.2], fov: 30, hand: 0.006 }, ui: () => <StageBG /> });
// "You decide to buy a power bank," — the market, he walks up to the power bank stall
const SELLER = c("Big_Vegas", seq([0.6, 0, -6.7], 0, [["Head_Nod_Yes", 0, { face: "talk" }]]));
add({ at: W(13), set: () => <MarketStreet />, cam: { p: [7.5, 4.6, 10.5], l: [1.2, 2.2, -3.0], p2: [6.4, 4.4, 9.0], fov: 46 },
  aj: walk([4.6, 0, 2.2], [1.0, 0, -2.3], 26, {}, "Walking", "Neutral_Idle"), cast: [SELLER] });
// "because replacing the battery is too expensive." — the repair stall's price board, he jumps back
add({ at: W(20), set: () => <><MarketStreet /><PriceBoard p={[8.8, 0, -4.0]} rot={0.5} /></>, cam: { p: [4.6, 3.8, 6.8], l: [7.9, 2.3, -2.6], p2: [5.0, 3.7, 5.8], fov: 46 },
  aj: seq([7.0, 0, -1.6], 2.55, [["Neutral_Idle", 0, { face: "flat" }], ["Surprised", W(23) - W(20) - 6, { face: "shock", once: true, rot: -0.3 }]]) });
// "But NEPA takes light," — the whole street goes dark at once
add({ at: W(27), set: (s) => <Live s={s} r={(g) => <NightStreet bank={false} litAt={() => (g < W(29) + 2 ? 1 : 0)} />} />, cam: { p: [-24, 9, 20], l: [-4, 2.5, -6], p2: [-21, 8.4, 17], fov: 46 } });
// "so you buy a generator to charge the power bank." — in his compound, he pulls the starter, it roars, the power bank fills up
const GEN: V3 = [-5.4, 0, -6.2];
const darkStreet = (lit: (g: number) => number) => (s: number) => <Live s={s} r={(g) => <NightStreet bank={false} litAt={(i) => (i === 6 ? lit(g) : 0)} />} />;
add({ at: W(31), set: (s) => <><Live s={s} r={(g) => <><NightStreet bank={false} litAt={() => 0} /><Generator p={GEN} rot={0.3} on={g >= W(35)} s={s} /><pointLight position={[-4.0, 3.2, -3.6]} intensity={9} distance={10} color="#b8c8ff" />{g >= W(35) && <pointLight position={[-6.5, 3.0, -7.6]} intensity={22} distance={10} color="#ffc070" />}
    <PowerBank p={[GEN[0] + 0.1, 1.62, GEN[2]]} r={[-Math.PI / 2, 0, 0.3]} k={0.9} leds={g >= W(37) ? Math.min(4, 1 + Math.floor((g - W(37)) / 5)) : 0} /></>} /></>,
  cam: { p: [-2.8, 5.4, 0.4], l: [-6.2, 1.5, -6.2], p2: [-3.2, 5.1, -0.4], fov: 46 },
  aj: seq([-7.2, 0, -6.0], 1.4, [["Lifting", 0, { face: "flat", once: true }], ["Standing_Thumbs_Up", W(35) - W(31) + 4, { face: "smile", once: true }]]) });
// "Unfortunately, your neighbours discover that you have electricity." — his house is the only one lit; heads turn, they come
const NB: [string, V3, number][] = [["Ty", [-11.5, 0, -3.4], 1.2], ["Kaya", [-2.5, 0, -3.4], -1.3], ["Elizabeth", [-10.2, 0, 3.2], 2.4], ["The_Boss", [-3.8, 0, 3.4], -2.5]];
add({ at: W(41), set: (s) => <>{darkStreet(() => 1)(s)}<Generator p={GEN} rot={0.3} on s={s} /></>, cam: { p: [-7.0, 5.6, 15], l: [-7.0, 2.4, -3.0], p2: [-7.0, 5.2, 13], fov: 46 },
  aj: seq([-7.2, 0, -6.0], 0.6, [["Happy_Idle", 0, { phone: 1, face: "smile" }]]),
  cast: NB.map(([m, p, r], i) => c(m, seq(p, r, [["Neutral_Idle", -i * 9, { phone: 1 }], ["Looking_Around", 12 + i * 3]]))) });
const towards = (from: V3, to: V3, dur: number): ActFn => walk(from, to, dur, { phone: 1, face: "flat" }, "Walking", "Neutral_Idle");
add({ at: W(45), set: (s) => <>{darkStreet(() => 1)(s)}<Generator p={GEN} rot={0.3} on s={s} /></>, cam: { p: [-6.8, 3.0, -4.0], l: [-6.8, 2.0, 4], p2: [-6.8, 2.9, -3.4], fov: 54 },
  cast: [c("Ty", towards([-10.5, 0, 2.6], [-8.4, 0, -0.8], 44)), c("Kaya", towards([-3.0, 0, 2.8], [-5.2, 0, -0.6], 44)), c("Elizabeth", towards([-9.0, 0, 6.0], [-7.6, 0, 1.6], 44)), c("The_Boss", towards([-4.6, 0, 6.4], [-6.0, 0, 2.0], 36))] });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : OP2_TEST }));

// ---------------- captions: small, 2-3 words, lower middle ----------------
const SHOW: Record<string, string> = { "nipah": "NEPA", "neighbors": "neighbours", "bala": "gbola", "naira": "naira" };
const KEY = /^(1%|congratulations|trust|issues|power|bank|battery|expensive|nipah|light|generator|neighbors|electricity)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; const punct = /[.,:?!]$/.test(WD[i].w); if (punct || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, i) => { const raw = x.w.replace(/[.,:]$/, ""); const show = SHOW[raw.toLowerCase()] ?? raw;
      return <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff" }}>{show} </span>; })}</div>; };
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, W(6) - 8, W(6) - 2);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 44, ...pop(f, 0, 6) }}>HOW TO STOP YOUR PHONE</div>
      <div style={{ fontSize: 76, color: YEL, ...pop(f, 4, 6) }}>DYING AT 1%</div></div></AbsoluteFill>; };

// ---------------- sound (effects about 24 LU under the voice, ducked while he speaks) ----------------
const SPEAK = (() => { const n = OP2_TEST + 400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  [W(7) - 4, "op:881018_Low_Hum_UI_Click_11", 0.8],
  [W(7), "op:170583_Party_horn_wav", 1.0], [W(7) + 2, "op:706118_echopop_mp3", 0.6],
  ...[0, 1, 2, 3, 4, 5].map((i) => [W(11) + 2 + i * 4, "op:881010_Retro_UI_Click_42", 0.35] as Sfx),
  [W(13), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(27) - W(13)],
  [W(23) - 4, "op:434550_breath_taken_aback_flac", 0.0],
  [W(29), "op:400194_power_cut", 0.9],
  [W(27), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.4, OP2_TEST - W(27)],
  [W(33), "op:222808_pull_start_idleup_wav", 0.9],
  [W(35) + 6, "op:678347_generator_02_seamless_", 0.7, OP2_TEST - W(35) - 6],
  [W(37) + 2, "op:477621_Power_Cord_Plug_1_2", 0.8],
  [W(41) + 10, "op:867051_Medium_Crowd_Walla", 0.5, OP2_TEST - W(41) - 10],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ len: number; sfxOnly?: boolean; voiceOnly?: boolean }> = ({ len, sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.filter(([at, , v]) => at < len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, len - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.25 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} durationInFrames={len - VO} layout="none"><Audio src={staticFile("media/onepercent/v2.mp3")} /></Sequence>}
</>;

export const OnePercent2Test: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(6) - 2 && <Captions />}
    <Sequence from={0} durationInFrames={W(6)} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3, OP2_TEST - 8, OP2_TEST], [0.7, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds len={OP2_TEST} />
  </AbsoluteFill>; };
export const OnePercent2Sfx: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds len={OP2_TEST} sfxOnly /></AbsoluteFill>;
export const OnePercent2Voice: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds len={OP2_TEST} voiceOnly /></AbsoluteFill>;
export const OP2_SHEET = SHOTS.length;
export const OnePercent2Sheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
