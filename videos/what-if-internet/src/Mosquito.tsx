// YouTube Short (1080x1920, 24 fps): "How to Stop Mosquitoes at Night", the owner's own script (17 Dec 2026), word for word.
// Same look as the owner's approved 1% Short v2: wide shots, Aj head to toe, small captions, Voice E 1.1x, the owner's track.
// This file starts with the 15-second preview (up to "...a generator to power the fan.").
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { MQ_WORDS } from "./mosqWords";
import { NgRoom, MarketStreet, NightStreet, YEL, Fan } from "./onePctSets";
import { Generator } from "./onePctSets2";
import { Swarm, Mosquito, Breath, Wind, Notes } from "./mosqSets";
import { Shot, ShotView, useReady, seq, walk, StageBG, pop, ActFn } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));

const VO = 4;
const WD = MQ_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const MQ_TEST = WD[58].end + 14;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const LIE: V3 = [-1.8, 1.2, -2.9];
const HEAD: V3 = [-1.9, 1.75, -4.3];
const sleep = (o: Record<string, unknown> = {}): ActFn => seq(LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "flat", ...o }]]);
const Tag: React.FC<{ text: string }> = ({ text }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", ...pop(f, 2, 7) }}><span style={{ display: "inline-block", background: YEL, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "10px 30px", borderRadius: 14, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// "Mosquitoes find you through the air you breathe out," — night, he sleeps; his breath drifts up and a swarm follows it in from the window
add({ at: 0, set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan={false} /><Breath p={HEAD} s={s} dir={[0.9, 0.5, 0.4]} />
    <Swarm n={6} c={[3.2 - 4.4 * ramp(g, s, s + 46), 3.4 - 1.0 * ramp(g, s, s + 46), -5.2 + 0.6 * ramp(g, s, s + 46)]} r={0.7} s={s} k={1.1} /></>} />,
  cam: { p: [4.8, 4.6, 4.8], l: [-0.6, 1.8, -2.8], p2: [4.2, 4.4, 4.0], fov: 46 }, aj: sleep() });
// "and they form a band" — a row of mosquitoes by his pillow, music notes
add({ at: W(9), set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan={false} />{[0, 1, 2, 3].map((i) => <Mosquito key={i} p={[-1.2 + i * 0.32, 2.3 + 0.06 * Math.sin(g * 0.5 + i), -4.0]} rot={Math.PI * 0.5} f={g + i * 4} k={1.2} />)}
    <Notes c={[-0.7, 2.6, -4.0]} s={s} /></>} />,
  cam: { p: [2.8, 3.8, 0.8], l: [-1.2, 1.9, -3.6], p2: [2.4, 3.7, 0.3], fov: 44 }, aj: sleep() });
// "and wank to your ear at night under the blanket." — they circle his ear; his eyes snap open
add({ at: W(15), set: () => <><NgRoom light="phone" fan={false} /><Swarm n={5} c={[HEAD[0] + 0.3, HEAD[1] + 0.25, HEAD[2] + 0.2]} r={0.45} speed={2.4} k={1} /></>,
  cam: { p: [-5.4, 3.4, -0.6], l: [-1.9, 1.7, -3.9], p2: [-5.0, 3.3, -1.1], fov: 44 }, aj: (g, s) => sleep(g > s + 12 ? { face: "shock" } : {})(g, s) });
// "And since they're weak fliers," — one mosquito alone on the stage, wobbling, can barely stay up
add({ at: W(24), set: (s) => <Live s={s} r={(g) => <><color attach="background" args={["#0d1426"]} /><ambientLight intensity={0.8} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <Mosquito p={[0.08 * Math.sin(g * 0.37), -0.15 + 0.18 * Math.sin(g * 0.21) - 0.1 * Math.abs(Math.sin(g * 0.13)), 0]} rot={0.9 + 0.25 * Math.sin(g * 0.17)} tilt={0.25 * Math.sin(g * 0.29)} f={g} k={4.5} /></>} />,
  cam: { p: [0, 0.2, 4.6], l: [0, 0, 0], p2: [0, 0.2, 3.9], fov: 34, hand: 0.004 }, ui: () => <><StageBG glow="#6fd3ff" /><Tag text="WEAK FLIERS" /></> });
// "a fan blowing directly at you can keep them away." — the fan comes on, wind streaks, the swarm tumbles away
const FAN_HEAD: V3 = [5.3, 3.3, -3.4];
add({ at: W(29), set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan /><Wind from={FAN_HEAD} dir={[-1, -0.22, -0.12]} s={s} len={7.5} />
    <Swarm n={6} c={[HEAD[0] + 0.6, HEAD[1] + 0.4, HEAD[2] + 0.3]} r={0.5} s={s} blow={ramp(g, s + 8, s + 30)} dir={[-0.15, 0.25, 0.9]} k={1} /></>} />,
  cam: { p: [4.6, 4.4, 4.6], l: [-0.4, 1.8, -2.8], p2: [4.0, 4.2, 3.8], fov: 46 }, aj: sleep({ face: "smile" }) });
// "So you buy a fan." — the market, he walks off with a brand-new fan
const FWALK = (g: number, s: number) => { const t = Math.min(1, Math.max(0, (g - s) / 40)); return [-1.5 + 6 * t, 0, 1.4] as V3; };
add({ at: W(39), set: (s) => <Live s={s} r={(g) => { const p = FWALK(g, s); return <><MarketStreet />{[-2.0, -0.6, 0.8, 2.2].map((x) => <Fan key={x} p={[x, 1.38, -5.3]} on rot={0.1} />)}
    <group position={[p[0] + 0.8, 0.55, p[2]]} scale={0.6}><Fan p={[0, 0, 0]} on={false} rot={Math.PI / 2} /></group></>; }} />,
  cam: { p: [1.6, 3.6, 10.5], l: [1.2, 2.2, -1.0], p2: [2.6, 3.5, 9.6], fov: 46 },
  aj: (g, s) => ({ ...walk([-1.5, 0, 1.4], [4.5, 0, 1.4], 40, { face: "smile" }, "Carrying", "Holding_Idle")(g, s) }) });
// "Small problem: NEPA takes the light." — fan on, bulb on... then everything dies; they're back
add({ at: W(44), set: () => <><NgRoom light="on" fan /><Wind from={FAN_HEAD} dir={[-1, -0.22, -0.12]} len={7.5} /></>, cam: { p: [4.8, 4.6, 4.8], l: [-0.6, 1.8, -2.8], p2: [4.4, 4.5, 4.2], fov: 46 }, aj: sleep({ face: "smile" }) });
add({ at: W(47) + 2, set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan={false} /><Swarm n={7} c={[HEAD[0] + 0.4 + 3 * (1 - ramp(g, s + 4, s + 26)), HEAD[1] + 0.4, HEAD[2] + 0.3]} r={0.55} s={s} speed={1.6} /></>} />,
  cam: { p: [-5.6, 3.6, -0.4], l: [-1.9, 1.8, -3.8], p2: [-5.2, 3.5, -0.9], fov: 44 }, aj: (g, s) => sleep(g > s + 14 ? { face: "shock" } : {})(g, s) });
// "So you buy a generator to power the fan." — outside in the dark, he yanks the starter; his window lights up
const GEN: V3 = [-5.4, 0, -6.2];
add({ at: W(50), set: (s) => <Live s={s} r={(g) => <><NightStreet bank={false} litAt={(i) => (i === 6 && g >= W(56) ? 1 : 0)} /><Generator p={GEN} rot={0.3} on={g >= W(56)} s={s} />
    <pointLight position={[-4.0, 3.2, -3.6]} intensity={9} distance={10} color="#b8c8ff" /></>} />,
  cam: { p: [-2.8, 5.4, 0.4], l: [-6.2, 1.5, -6.2], p2: [-3.2, 5.1, -0.4], fov: 46 },
  aj: seq([-7.2, 0, -6.0], 1.4, [["Lifting", 0, { face: "flat", once: true }], ["Standing_Thumbs_Up", W(56) - W(50) + 2, { face: "smile", once: true }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : MQ_TEST }));

// ---------------- captions (same as the approved 1% Short) ----------------
const SHOW: Record<string, string> = { "nipah": "NEPA", "neighbors": "neighbours", "flyers": "fliers", "silencer": "Silence", "return": "You return", "40": "forty" };
const KEY = /^(mosquito|breathe|band|wank|ear|blanket|weak|flyers|fan|nipah|light|generator|neighbors|mattress|forty|40|lagos|bigger|giant|roof|war|governors|military|president|ceasefire|nobel|silence|bzz|one|coming)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, i) => { const raw = x.w.replace(/[.,:]$/, ""); const show = SHOW[raw.toLowerCase()] ?? raw;
      return <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff" }}>{show} </span>; })}</div>; };
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, W(9) - 8, W(9) - 2);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 50, ...pop(f, 0, 6) }}>HOW TO STOP</div>
      <div style={{ fontSize: 76, color: YEL, ...pop(f, 4, 6) }}>MOSQUITOES</div>
      <div style={{ fontSize: 50, ...pop(f, 8, 6) }}>AT NIGHT</div></div></AbsoluteFill>; };

// ---------------- sound: voice, real effects (about 24 LU under), the owner's track under everything ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  [0, "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, W(29)],
  [6, "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.5, W(24) - 6],
  [W(24), "mq:662970_Mosquito_1_Edit_wav", 0.6, W(29) - W(24)],
  [W(29), "mq:819060_fan_on", 0.8, W(39) - W(29)],
  [W(39), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(44) - W(39)],
  [W(44), "mq:819060_fan_on", 0.8, W(47) + 2 - W(44)],
  [W(47) + 2, "op:400194_power_cut", 0.9],
  [W(47) + 8, "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.6, W(50) - W(47) - 8],
  [W(50), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, MQ_TEST - W(50)],
  [W(53), "op:222808_pull_start_idleup_wav", 0.9],
  [W(56) + 2, "op:678347_generator_02_seamless_", 0.7, MQ_TEST - W(56) - 2],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ len: number; sfxOnly?: boolean; voiceOnly?: boolean }> = ({ len, sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.filter(([at, , v]) => at < len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, len - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.7 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} durationInFrames={len - VO} layout="none"><Audio src={staticFile("media/mosquito/v.mp3")} /></Sequence>}
</>;
const MUSIC_GAIN = 0.075;
const Music: React.FC<{ len: number }> = ({ len }) => <Sequence from={0} durationInFrames={len} layout="none"><Audio src={staticFile("music/dundun.mp3")}
  volume={(x) => MUSIC_GAIN * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, len - 10, len], [0, 1, 1, 0], clamp)} /></Sequence>;

export const MosquitoTest: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(9) - 2 && <Captions />}
    <Sequence from={0} durationInFrames={W(9)} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3, MQ_TEST - 8, MQ_TEST], [0.7, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds len={MQ_TEST} /><Music len={MQ_TEST} />
  </AbsoluteFill>; };
export const MosquitoTestSfx: React.FC = () => <AbsoluteFill><Sounds len={MQ_TEST} sfxOnly /></AbsoluteFill>;
export const MosquitoTestVoice: React.FC = () => <AbsoluteFill><Sounds len={MQ_TEST} voiceOnly /></AbsoluteFill>;
export const MosquitoTestMusic: React.FC = () => <AbsoluteFill><Music len={MQ_TEST} /></AbsoluteFill>;
export const MQ_SHEET = SHOTS.length;
export const MosquitoSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
