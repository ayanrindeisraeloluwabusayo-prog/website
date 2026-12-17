// YouTube Short (1080x1920, 24 fps): "How to Stop Mosquitoes at Night", the owner's own script (17 Dec 2026), word for word.
// Same look as the owner's approved 1% Short v2: wide shots, Aj head to toe, small captions, Voice E 1.1x, the owner's track.
// This file starts with the 15-second preview (up to "...a generator to power the fan.").
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { MQ_WORDS } from "./mosqWords";
import { NgRoom, MarketStreet, NightStreet, YEL, Fan } from "./onePctSets";
import { Generator } from "./onePctSets2";
import { Swarm, Mosquito, Breath, Wind, Notes, SoundRings, Mattress, SwarmCloud, NewsTV, Survivor } from "./mosqSets";
import { GovHall } from "./onePctSets";
import { Jeep } from "./onePctSets2";
import { Sign, B } from "./lawSets";
import { Shot, ShotView, useReady, seq, walk, StageBG, pop, ActFn, CastM, EndCard } from "./OnePercent";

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

// ===================== the rest of the owner's script =====================
const c = (m: string, act: ActFn): CastM => ({ m, act });
const lin = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const AJ_HOUSE_ROOF: V3 = [-7, 5.6, -11], THEIR_ROOF: V3 = [-1.5, 5.6, 13];
const street = (g: number, s: number, o: { gen?: boolean; fanA?: boolean; fanB?: boolean; lit?: number[] } = {}) => <>
  <NightStreet bank={false} litAt={(i) => ((o.lit ?? [6]).includes(i) ? 1 : 0)} />
  {o.gen !== false && <Generator p={GEN} rot={0.3} on s={s} />}
  {o.fanA && <group position={AJ_HOUSE_ROOF} scale={2.3}><Fan p={[0, 0, 0]} on rot={0} /></group>}
  {o.fanB && <group position={THEIR_ROOF} scale={3.0}><Fan p={[0, 0, 0]} on rot={Math.PI} /></group>}
  <pointLight position={[-4.0, 3.2, -3.6]} intensity={9} distance={10} color="#b8c8ff" /></>;
// "Unfortunately, the generator is so loud that your neighbours can't sleep."
add({ at: W(59), set: (s) => <Live s={s} r={(g) => <>{street(g, s)}<SoundRings p={GEN} s={s} /></>} />, cam: { p: [-1.6, 6.4, 2.6], l: [-6.0, 1.4, -6.0], p2: [-2.2, 6.0, 1.6], fov: 46 },
  aj: seq([-7.2, 0, -6.0], 0.6, [["Standing_Thumbs_Up", -30, { face: "smile" }]]) });
const NB2: [string, V3, number][] = [["Ty", [-9.8, 0, -3.4], 1.2], ["Kaya", [-4.2, 0, -3.4], -1.3], ["Elizabeth", [-9.0, 0, 3.0], 2.4], ["The_Boss", [-5.0, 0, 3.2], -2.5]];
add({ at: W(65), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { lit: [4, 5, 6, 7, 8] })}<SoundRings p={GEN} s={s} n={5} /></>} />, cam: { p: [-7.0, 5.6, 15], l: [-7.0, 2.4, -3.0], p2: [-7.0, 5.2, 13], fov: 46 },
  cast: NB2.map(([m, p, r], i) => c(m, seq(p, r, [[i % 2 ? "Shaking_Head_No" : "Looking_Around", -i * 9, { face: "flat" }]]))) });
// "They start bringing their mattresses into your room."
const MW: [string, V3, V3][] = [["Ty", [-11, 0, 3.0], [-8.2, 0, -1.2]], ["Kaya", [-2.6, 0, 3.2], [-5.6, 0, -1.0]], ["Elizabeth", [-9.6, 0, 6.6], [-7.4, 0, 1.4]], ["Big_Vegas", [-4.4, 0, 6.8], [-6.2, 0, 2.2]]];
add({ at: W(70), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { lit: [6] })}{MW.map(([, a, b], i) => { const p = lin(a, b, Math.min(1, (g - s) / 46)); const r = Math.atan2(b[0] - a[0], b[2] - a[2]);
    return <Mattress key={i} p={[p[0] + Math.sin(r) * 0.75, 1.55, p[2] + Math.cos(r) * 0.75]} rot={r} up c={["#e8e0f0", "#f0e0c8", "#d8ecf4", "#f4d8d8"][i]} />; })}</>} />,
  cam: { p: [-6.8, 4.8, -5.2], l: [-6.8, 1.8, 4], p2: [-6.8, 4.6, -4.6], fov: 58 },
  cast: MW.map(([m, a, b]) => c(m, walk(a, b, 46, { face: "flat" }, "Carrying", "Holding_Idle"))) });
// "Before you know it, forty people are sleeping in your room."
const SLEEPERS: [string, V3, number][] = [["Ty", [1.0, 0.15, -4.4], 0.5], ["Kaya", [3.0, 0.15, -4.4], 1.5], ["Elizabeth", [5.0, 0.15, -1.4], 0.5], ["Big_Vegas", [1.4, 0.15, -1.2], 1.5], ["The_Boss", [3.4, 0.15, 1.6], 0.5],
  ["Ty", [1.0, 0.15, 3.6], 1.5], ["Kaya", [-1.6, 1.2, -2.6], 1.5], ["Elizabeth", [-4.6, 0.15, 0.8], 0.5], ["Big_Vegas", [-4.8, 0.15, 3.6], 1.5], ["The_Boss", [5.4, 0.15, 3.8], 1.5]];
const Crowd = () => <>{SLEEPERS.map(([, p, r], i) => <Mattress key={i} p={[p[0], 0.14, p[2]]} rot={r + Math.PI / 2} c={["#e8e0f0", "#f0e0c8", "#d8ecf4", "#f4d8d8"][i % 4]} />)}</>;
const sleepers = () => SLEEPERS.map(([m, p, r], i) => c(m, seq([p[0], p[1] + 0.15, p[2]], r * Math.PI, [["Sleeping_Idle", -i * 13, { face: "flat" }]])));
add({ at: W(78), set: () => <><NgRoom light="on" fan /><Crowd /></>, cam: { p: [6.2, 6.0, 6.4], l: [0.2, 0.2, -1.4], p2: [5.8, 5.8, 5.8], fov: 62 },
  aj: seq([6.4, 0, 5.2], -2.4, [["Sad_Idle", 0, { face: "flat" }]]), cast: sleepers(), ui: () => <Tag text="40 PEOPLE" /> });
// "Now, instead of attracting a few mosquitoes, you're attracting the entire mosquito population of Lagos."
add({ at: W(89), set: () => <><NgRoom light="on" fan /><Crowd /><Swarm n={4} c={[2.0, 2.2, -1.5]} r={0.8} k={1.1} /></>, cam: { p: [4.8, 3.6, 3.4], l: [1.8, 1.6, -1.6], p2: [4.4, 3.4, 2.8], fov: 50 }, cast: sleepers().slice(0, 6) });
add({ at: W(96), set: (s) => <Live s={s} r={(g) => <>{street(g, s)}<SwarmCloud c={[-7, 14 - 6 * ramp(g, s, s + 50), -8]} r={9} s={s} /></>} />, cam: { p: [-7, 4.5, 19], l: [-7, 7.5, -8], p2: [-7, 4.2, 16], fov: 54 }, ui: () => <Tag text="ALL OF LAGOS" /> });
// "You decide the solution is a bigger fan."
add({ at: W(104), set: (s) => <Live s={s} r={(g) => street(g, s)} />, cam: { p: [-4.4, 3.4, 1.6], l: [-7.0, 2.6, -5.2], p2: [-4.8, 3.3, 0.8], fov: 46 },
  aj: seq([-7.2, 0, -5.6], 0.5, [["Thinking", 0, { face: "flat" }]]) });
// "You install a giant industrial fan on your roof."
add({ at: W(112), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true })}{g < s + 10 && <group position={[AJ_HOUSE_ROOF[0], AJ_HOUSE_ROOF[1] + (s + 10 - g) * 0.8, AJ_HOUSE_ROOF[2]]} />}</>} />,
  cam: { p: [-7, 5.5, 12], l: [-7, 6.5, -10], p2: [-7, 5.0, 9.5], fov: 50 }, aj: seq([-7.0, 0, -3.6], 0, [["Standing_Thumbs_Up", 0, { face: "smile" }]]) });
// "It blows so hard that mosquitoes are pushed into the next street."
add({ at: W(121), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true })}<Wind from={[-7, 8.4, -9.4]} dir={[0, -0.1, 1]} s={s} len={18} n={30} />
    <SwarmCloud c={[-6, 7, -6 + 16 * ramp(g, s, s + 40)]} r={6} s={s} /></>} />, cam: { p: [-4, 26, -26], l: [-4, 4, 3], p2: [-4, 24, -23], fov: 50 } });
// "Unfortunately, the next street isn't having it. They build an even bigger fan and blow them back."
add({ at: W(133), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true, lit: [6, 7] })}<SwarmCloud c={[-2, 4, 12]} r={5} s={s} /></>} />, cam: { p: [-1.5, 3.8, 1.5], l: [-1.5, 2.6, 9], p2: [-1.5, 3.7, 2.4], fov: 50 },
  cast: [c("The_Boss", seq([-2.6, 0, 7.6], Math.PI, [["Pointing", 0, { face: "flat" }]])), c("Ty", seq([-0.4, 0, 7.9], Math.PI - 0.3, [["Shaking_Head_No", -8, { face: "flat" }]]))] });
add({ at: W(140), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true, fanB: g > W(143), lit: [6, 7] })}{g > W(146) && <Wind from={[-1.5, 9.8, 11]} dir={[0, -0.1, -1]} s={s} len={20} n={30} />}
    <SwarmCloud c={[-4, 6.5, 10 - 16 * ramp(g, W(146), W(150))]} r={6} s={s} /></>} />, cam: { p: [-4, 26, -26], l: [-4, 4, 3], p2: [-4, 24, -23], fov: 50 } });
// "Within days, both streets are in a full-blown fan war."
add({ at: W(150), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true, fanB: true, lit: [6, 7] })}<Wind from={[-7, 8.4, -9.4]} dir={[0, -0.1, 1]} s={s} len={9} n={20} /><Wind from={[-1.5, 9.8, 11]} dir={[0, -0.1, -1]} s={s + 30} len={9} n={20} />
    <SwarmCloud c={[-4.5, 6.5, 1 + 6 * Math.sin((g - s) * 0.14)]} r={5.5} s={s} /></>} />, cam: { p: [-4, 26, -26], l: [-4, 4, 3], p2: [-4, 24, -23], fov: 50, hand: 0.03 }, ui: () => <Tag text="FAN WAR" /> });
// "Governors are holding emergency meetings."
const PANEL: CastM[] = [["Elizabeth", -2.6], ["The_Boss", 0], ["Big_Vegas", 2.6]].map(([m, x], i) => c(m as string, seq([x as number, 1.38, -4.6], 0, [["Sitting_Disapproval", -i * 13, { face: "flat" }]])));
const Hall: React.FC<{ title: string }> = ({ title }) => <><GovHall /><Sign p={[0, 10.6, -7.7]} w={13} h={1.4} text={title} bg="#c8352b" size={0.5} e={0.3} />
  <B p={[0, 1.15, -3.7]} s={[8.4, 1.5, 1.2]} c="#5a3a26" />{[-2.6, 0, 2.6].map((x) => <B key={x} p={[x, 1.45, -4.8]} s={[1.2, 0.12, 1.1]} c="#8a2a2a" />)}</>;
add({ at: W(161), set: () => <Hall title="EMERGENCY MEETING" />, cam: { p: [0, 4.6, 12], l: [0, 3.0, -3.5], p2: [0, 4.4, 10], fov: 50 }, cast: PANEL });
// "News stations are reporting mosquito movements."
add({ at: W(166), set: (s) => <NewsTV s={s} />, cam: { p: [0, -0.2, 17.5], l: [0, -0.2, 0], p2: [0, -0.2, 16], fov: 40, hand: 0.006 } });
// "The military is on standby."
add({ at: W(172), set: (s) => <Live s={s} r={(g) => <>{street(g, s, { fanA: true, fanB: true, lit: [6, 7] })}<group><Jeep p={[-12, 0, 0]} rot={Math.PI / 2} /></group></>} />, cam: { p: [-4, 3.4, 9.5], l: [-6.5, 2.3, 1.2], p2: [-4.4, 3.3, 8.6], fov: 48 },
  cast: [["Ty", -9.5], ["Big_Vegas", -8.0], ["The_Boss", -6.5], ["Kaya", -5.0]].map(([m, x], i) => c(m as string, seq([x as number, 0, 2.0], 0.15, [["Salute", -i * 4, { hat: "army", face: "flat", once: true }]]))), ui: () => <Tag text="ON STANDBY" /> });
// "Eventually, the President calls a peace meeting, and somehow, you're invited because the whole thing started in your bedroom."
add({ at: W(177), set: () => <Hall title="PEACE MEETING" />, cam: { p: [0, 3.8, 8.5], l: [0, 3.0, -3.5], p2: [0, 3.7, 7.2], fov: 46 }, cast: [c("The_Boss", seq([0, 0.4, -3.1], 0, [["Acknowledging", 0, { face: "talk" }]]))] });
add({ at: W(184), set: () => <Hall title="PEACE MEETING" />, cam: { p: [0, 5.0, 17], l: [0, 2.2, 0], p2: [0, 4.8, 15.5], fov: 50 },
  aj: walk([0, 0, 10], [0, 0, 1.8], 40, { face: "flat" }), cast: [c("The_Boss", seq([0, 0.4, -3.1], 0, [["Pointing", 0, { face: "flat" }]]))] });
add({ at: W(188), set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan={false} /><Swarm n={3} c={[HEAD[0] + 0.3, HEAD[1] + 0.3, HEAD[2] + 0.2]} r={0.4} s={s} /></>} />,
  cam: { p: [4.8, 4.6, 4.8], l: [-0.6, 1.8, -2.8], p2: [4.2, 4.4, 4.0], fov: 46 }, aj: sleep(), ui: () => <><AbsoluteFill style={{ background: "rgba(120,80,20,0.28)", mixBlendMode: "multiply" }} /><Tag text="WHERE IT STARTED" /></> });
// "You negotiate a ceasefire,"
add({ at: W(196), set: () => <Hall title="PEACE MEETING" />, cam: { p: [0, 3.5, 9.5], l: [0, 2.4, 1.6], p2: [0, 3.4, 8.4], fov: 46 },
  aj: seq([0, 0, 1.6], 0, [["Acknowledging", 0, { face: "talk" }]]),
  cast: [c("Big_Vegas", seq([-2.2, 0, 1.4], 1.2, [["Head_Nod_Yes", 0, { face: "flat" }]])), c("Ty", seq([2.2, 0, 1.4], -1.2, [["Head_Nod_Yes", -7, { face: "flat" }]]))], ui: () => <Tag text="CEASEFIRE ✓" /> });
// "and the United Nations awards you the Nobel Peace Prize."
add({ at: W(200), set: () => <Hall title="NOBEL PEACE PRIZE" />, cam: { p: [1.0, 3.3, 7.6], l: [0.6, 2.7, 0.2], p2: [0.95, 3.2, 6.4], l2: [0.7, 2.6, 0.2], fov: 44 }, flash: true,
  aj: seq([0.9, 0, 0.2], 0, [["Salute", 0, { medal: true, face: "flat", once: true }]]), cast: [c("The_Boss", seq([-1.6, 0, -0.6], 0.9, [["Clapping", 0, { face: "smile" }]])), c("Kaya", seq([3.2, 0, -0.2], -0.9, [["Clapping", -9, { face: "smile" }]]))] });
// "You return home, exhausted, switch on your little fan, and finally lie down."
add({ at: W(210), set: (s) => <Live s={s} r={(g) => street(g, s, { gen: false })} />, cam: { p: [-7, 4.0, 10], l: [-7, 2.2, -4], p2: [-7, 3.8, 8.5], fov: 46 },
  aj: walk([-7, 0, 3.0], [-7, 0, -6.4], 70, { medal: true, face: "flat" }, "Sad_Walk", "Neutral_Idle") });
add({ at: W(213), set: () => <><NgRoom light="phone" fan /><Wind from={FAN_HEAD} dir={[-1, -0.22, -0.12]} len={7.5} n={10} /></>, cam: { p: [4.8, 4.6, 4.8], l: [-0.6, 1.8, -2.8], p2: [4.3, 4.4, 4.0], fov: 46 }, aj: sleep({ medal: true }) });
// "Silence."  "Then you hear it."  "Bzzzz."
add({ at: W(222) - 4, set: () => <NgRoom light="phone" fan />, cam: { p: [4.2, 4.2, 3.8], l: [-1.0, 1.8, -3.2], p2: [3.6, 4.0, 3.0], fov: 44, hand: 0.004 }, aj: sleep({ medal: true }) });
add({ at: W(223), set: () => <NgRoom light="phone" fan />, cam: { p: [-5.4, 3.4, -0.6], l: [-1.9, 1.7, -3.9], p2: [-5.0, 3.3, -1.1], fov: 44, hand: 0.004 }, aj: (g, s) => sleep(g > W(226) + 4 ? { face: "shock", medal: true } : { medal: true })(g, s) });
const BZZ = W(226) + 14;
add({ at: BZZ, set: (s) => <Live s={s} r={(g) => <><NgRoom light="phone" fan /><Mosquito p={[-3.6 + 1.6 * ramp(g, s, s + 30), 2.2 + 0.1 * Math.sin(g * 0.6), -3.0 - 0.6 * ramp(g, s, s + 30)]} rot={1.6} f={g} k={1.3} /></>} />,
  cam: { p: [-5.2, 2.6, -1.4], l: [-2.4, 2.0, -3.8], fov: 40, hand: 0.004 }, aj: sleep({ face: "shock", medal: true }) });
// "One mosquito survived the entire war."
add({ at: W(227), set: (s) => <Live s={s} r={(g) => <><color attach="background" args={["#0d1426"]} /><ambientLight intensity={0.8} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <Survivor p={[0.06 * Math.sin(g * 0.37), -0.1 + 0.12 * Math.sin(g * 0.21), 0]} rot={0.9 + 0.2 * Math.sin(g * 0.17)} tilt={0.18 * Math.sin(g * 0.29)} f={g} k={4.5} /></>} />,
  cam: { p: [0, 0.2, 4.6], l: [0, 0, 0], p2: [0, 0.2, 3.8], fov: 34, hand: 0.004 }, ui: () => <><StageBG glow="#ff453a" /><Tag text="SURVIVOR" /></> });
// "And it's coming for you." — it turns and flies straight at us
add({ at: W(233), set: (s) => <Live s={s} r={(g) => <><color attach="background" args={["#0d1426"]} /><ambientLight intensity={0.8} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <Survivor p={[0, -0.1, -2 + 5.2 * ramp(g, s + 4, s + 34)]} rot={0} f={g} k={4.5} /></>} />, cam: { p: [0, 0.2, 4.6], l: [0, 0, 0], fov: 34, hand: 0.004 }, ui: () => <StageBG glow="#ff453a" /> });
// the silent face
add({ at: WD[WD.length - 1].end + 2, set: () => <NgRoom light="phone" fan />, cam: { p: [-5.6, 3.5, -0.4], l: [-1.9, 1.7, -3.9], p2: [-5.2, 3.4, -0.9], fov: 44, hand: 0.003 }, aj: sleep({ face: "shock", medal: true, blinkOff: 30 }) });
export const MQ_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 40, CARD = 40;
export const MQ_FRAMES = MQ_VOICE_END + FACE + CARD;
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : MQ_VOICE_END + FACE }));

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
const SFX_FULL: Sfx[] = [...SFX.map(([a, n, v, L]) => [a, n, v, L !== undefined && a + L >= MQ_TEST - 2 ? (n.includes("generator") ? W(78) - a : W(65) - a) : L] as Sfx),
  [W(59), "op:867051_Medium_Crowd_Walla", 0.0],
  [W(65), "op:867051_Medium_Crowd_Walla", 0.45, W(78) - W(65)],
  [W(78), "mq:819060_fan_on", 0.6, W(96) - W(78)], [W(78), "op:388784_FRIDGE_RUNNING_wav", 0.3, W(96) - W(78)],
  [W(89), "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.5, W(96) - W(89)],
  [W(96), "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 1.0, W(104) - W(96)], [W(96), "mq:662970_Mosquito_1_Edit_wav", 0.8, W(104) - W(96)],
  [W(104), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, W(161) - W(104)],
  [W(104), "op:678347_generator_02_seamless_", 0.4, W(161) - W(104)],
  [W(112), "op:338366_Deep_07_working_robotic_machine", 0.6, W(161) - W(112)],
  [W(121), "fs:742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.7], [W(121) + 4, "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.8, W(133) - W(121) - 4],
  [W(133), "op:867051_Medium_Crowd_Walla", 0.5, W(140) - W(133)],
  [W(146), "fs:742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.7], [W(146) + 4, "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.8, W(161) - W(146) - 4],
  [W(161), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.4, W(166) - W(161)],
  [W(166), "op:279004_Channel_Switch_wav".replace("op:", "fs:"), 0.5],
  [W(172), "fs:784747_Car_Door_Open_Close", 0.6], [W(172) + 8, "fs:359140_Low_Metal_Hit_2_wav", 0.5],
  [W(177), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.35, W(200) - W(177)],
  [W(188), "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.4, W(196) - W(188)],
  [W(200), "op:777709_Synced_applause_edited_1", 0.7, W(210) - W(200)], ...[4, 11, 15].map((k) => [W(200) + k, "op:337229_pentax_me_shutter_04_wav", 0.6] as Sfx),
  [W(210), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, W(213) - W(210)],
  [W(213), "op:718692_small_switch_flick", 0.7], [W(213) + 3, "mq:819060_fan_on", 0.5, W(222) - W(213)],
  [W(226) + 12, "mq:662970_Mosquito_1_Edit_wav", 1.4, W(227) - W(226) - 10],
  [W(227), "mq:675427_S25_02_Mosquito_buzzing_not_real_wav", 0.8, W(233) - W(227)],
  [W(233), "mq:662970_Mosquito_1_Edit_wav", 1.2, MQ_VOICE_END - W(233) + 4],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ len: number; sfxOnly?: boolean; voiceOnly?: boolean; full?: boolean }> = ({ len, sfxOnly, voiceOnly, full }) => <>
  {!voiceOnly && (full ? SFX_FULL : SFX).filter(([at, , v]) => at < len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, len - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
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

const BzzCap: React.FC = () => { const f = useCurrentFrame(); return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: YEL, WebkitTextStroke: "6px #111", paintOrder: "stroke fill", letterSpacing: 4, transform: `translateX(${3 * Math.sin(f * 2.3)}px)`, opacity: interpolate(f, [0, 3], [0, 1], clamp) } as React.CSSProperties}>BZZZZ.</div>; };
export const MosquitoShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(9) - 2 && f < MQ_VOICE_END + 6 && !(f >= W(226) + 10 && f < W(227) - 2) && <Captions />}
    <Sequence from={W(226) + 12} durationInFrames={W(227) - W(226) - 14} layout="none"><BzzCap /></Sequence>
    <Sequence from={0} durationInFrames={W(9)} layout="none"><Hook /></Sequence>
    <Sequence from={MQ_VOICE_END + FACE} layout="none"><EndCard big="BZZZZ." line="Sleep with one eye open." /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3], [0.7, 0], clamp), pointerEvents: "none" }} />
    <Sounds len={MQ_FRAMES} full /><Music len={Math.min(MQ_FRAMES, 1668)} />
  </AbsoluteFill>; };
export const MosquitoSfx: React.FC = () => <AbsoluteFill><Sounds len={MQ_FRAMES} full sfxOnly /></AbsoluteFill>;
export const MosquitoVoice: React.FC = () => <AbsoluteFill><Sounds len={MQ_FRAMES} full voiceOnly /></AbsoluteFill>;
export const MosquitoMusic: React.FC = () => <AbsoluteFill><Music len={Math.min(MQ_FRAMES, 1668)} /></AbsoluteFill>;
