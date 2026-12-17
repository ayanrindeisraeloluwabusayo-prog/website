// "How to stop your phone dying at 1%" v2: the owner's own script (17 Dec 2026). Wide shots (Aj head to toe, the place
// around him clearly visible), small captions, Voice E at 1.32. This file holds the 15-second look test first.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { OP2_WORDS } from "./onePctWords2";
import { NgRoom, MarketStreet, NightStreet, YEL } from "./onePctSets";
import { Generator, Confetti, PriceBoard, Compound, GEN_SPOTS, Jeep, PowerChart } from "./onePctSets2";
import { GovHall, NgMap } from "./onePctSets";
import { Sign, B } from "./lawSets";
import { PowerBank } from "./onePctSets";
import { Shot, ShotView, useReady, seq, walk, PhoneStage, StageBG, pop, ActFn, CastM, EndCard } from "./OnePercent";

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
  cast: [c("Ty", towards([-10.5, 0, 2.6], [-8.4, 0, -0.8], 44)), c("Kaya", towards([-3.0, 0, 2.8], [-5.2, 0, -0.6], 44)), c("Elizabeth", towards([-9.0, 0, 6.0], [-7.6, 0, 1.6], 44)), c("The_Boss", towards([-4.6, 0, 6.4], [-6.0, 0, 2.0], 40))] });

// ===== the rest of the owner's script =====
const Tag: React.FC<{ text: string }> = ({ text }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", ...pop(f, 2, 7) }}><span style={{ display: "inline-block", background: YEL, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "10px 30px", borderRadius: 14, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const QUEUE = (dx = 0): CastM[] => [["Ty", [-7.6, 0, 5.0]], ["Kaya", [-5.6, 0, 5.3]], ["Elizabeth", [-3.5, 0, 5.0]], ["The_Boss", [-6.4, 0, 6.9]], ["Big_Vegas", [-4.2, 0, 7.0]]].map(([m, p], i) => c(m as string, seq([(p as V3)[0] + dx, 0, (p as V3)[2]], Math.PI + (i % 2 ? 0.15 : -0.15), [["Neutral_Idle", -i * 11, { phone: 1, face: "flat" }]])));
const AJ_TABLE: V3 = [-5.4, 0, 2.15];
// "Within 24 hours, your compound becomes a charging station."
add({ at: W(49), set: () => <Compound gens={1} tableSign="CHARGING STATION" />, cam: { p: [-5.4, 8.0, 13.5], l: [-5.4, 1.4, 2.4], p2: [-5.2, 7.4, 12], fov: 46 },
  aj: seq(AJ_TABLE, 0, [["Neutral_Idle", 0, { face: "smile" }]]), cast: QUEUE(), ui: () => <Tag text="24 HOURS LATER" /> });
add({ at: W(52), set: () => <Compound gens={1} tableSign="CHARGING STATION" sign="AJ CHARGING POINT" />, cam: { p: [-2, 15, 21], l: [-4, 0.8, 1.5], p2: [-2, 13, 18.5], fov: 46 },
  aj: seq(AJ_TABLE, 0, [["Talking_Phone_Pacing", 0, { face: "talk" }]]), cast: QUEUE() });
// "Your house practically turns into a hotel, with people lodging just to charge their phones."
add({ at: W(58), set: () => <Compound gens={1} tableSign="CHARGING STATION" sign="AJ HOTEL & SUITES ★★★" />, cam: { p: [0, 8.5, 19], l: [0, 0.6, 0], p2: [0, 8.0, 17.5], l2: [0, 0.8, 0], fov: 46 },
  aj: seq([0, 0, 3.6], 0, [["Shrugging", 0, { face: "flat" }]]) });
const Mat: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => <B p={p} s={[1.4, 0.06, 3.6]} r={[0, r, 0]} c="#c94a3a" />;
add({ at: W(65), set: () => <><NgRoom light="on" /><Mat p={[2.2, 0.03, -1.8]} /><Mat p={[4.2, 0.03, -1.2]} r={0.2} /><Mat p={[1.8, 0.03, 1.6]} r={-0.15} />
    {[[2.4, 0.2, 0.0], [4.0, 0.2, 0.6], [2.0, 0.2, 3.4]].map((q, i) => <B key={i} p={q as V3} s={[0.2, 0.03, 0.4]} c="#9fd8ff" e={1} />)}</>,
  cam: { p: [7.0, 6.2, 8.0], l: [1.2, 0.8, -1.2], p2: [6.4, 5.8, 7.0], fov: 52 },
  aj: seq([6.0, 0, 2.6], -2.5, [["Sad_Idle", 0, { face: "flat" }]]),
  cast: [c("Ty", seq([2.2, 0.15, -1.8], Math.PI * 1.5, [["Sleeping_Idle", 0, { face: "flat" }]])), c("Kaya", seq([4.2, 0.15, -1.2], Math.PI * 0.5, [["Sleeping_Idle", -20, { face: "flat" }]])),
    c("Elizabeth", seq([1.8, 0.15, 1.6], Math.PI * 1.5, [["Sleeping_Idle", -40, { face: "flat" }]])), c("Big_Vegas", seq([-1.8, 1.2, -2.8], Math.PI * 1.5, [["Sleeping_Idle", -10, { face: "flat" }]]))] });
// "Before you know it, you're seeing gbola every morning."
add({ at: W(73), set: () => <Compound gens={1} morning tableSign="CHARGING STATION" />, cam: { p: [3.4, 3.4, 13.5], l: [0.6, 2.2, 0.6], p2: [3.0, 3.3, 12], fov: 46 },
  aj: seq([-1.4, 0, -4.4], 0.2, [["Neutral_Idle", 0, { face: "flat" }]]), cast: [c("Big_Vegas", seq([1.6, 0, 2.2], 0.25, [["Victory", 0, { towel: true, face: "smile" }]]))] });
add({ at: W(79), set: () => <Compound gens={1} morning tableSign="CHARGING STATION" />, cam: { p: [0.6, 3.2, 2.4], l: [-1.4, 2.6, -4.4], p2: [0.4, 3.15, 1.6], fov: 44 },
  aj: seq([-1.4, 0, -4.4], 0.2, [["Surprised", -4, { face: "shock", once: true }]]), cast: [c("Big_Vegas", seq([1.6, 0, 2.2], 0.25, [["Victory", -30, { towel: true, face: "smile" }]]))] });
// "You start charging 100 naira per phone."
add({ at: W(82), set: () => <Compound gens={1} tableSign="₦100 PER PHONE" />, cam: { p: [-5.4, 6.6, 11.5], l: [-5.4, 1.8, 2.4], p2: [-5.4, 6.2, 10.2], fov: 44 },
  aj: seq(AJ_TABLE, 0, [["Counting", 0, { hold: "cash", face: "smile" }]]), cast: QUEUE(2.6).map((k, i) => ({ ...k, act: (g: number, s: number) => ({ ...k.act(g, s), phone: 0, hold: i < 3 ? "cash" : undefined }) })), ui: () => <Tag text="₦100 / PHONE" /> });
// "Business is booming, so you buy another generator, then another."
add({ at: W(89), set: (s) => <><Compound gens={1} tableSign="₦100 PER PHONE" /><Confetti s={s} at={0} c={[-5.4, 0, 2.6]} area={2.6} h={6} n={70} cols={["#5fa86a", "#7cc488", "#4c8f58"]} size={3.5} /></>,
  cam: { p: [-3.0, 3.6, 8.6], l: [-5.4, 2.4, 1.8], p2: [-3.4, 3.5, 7.6], fov: 46 }, aj: seq(AJ_TABLE, 0.3, [["Victory", 0, { hold: "cash", face: "smile", once: true }]]) });
const drop = (g: number, at: number) => Math.max(0, 6 * (1 - Math.min(1, (g - at) / 5)));
add({ at: W(92), set: (s) => <Live s={s} r={(g) => <><Compound gens={1} tableSign="₦100 PER PHONE" s={s} />{g >= W(94) && <Generator p={[GEN_SPOTS[1][0], drop(g, W(94)), GEN_SPOTS[1][2]]} rot={0.35} on={g > W(94) + 5} s={s} />}
    {g >= W(98) && <Generator p={[GEN_SPOTS[2][0], drop(g, W(98)), GEN_SPOTS[2][2]]} rot={0.5} on={g > W(98) + 5} s={s} />}</>} />,
  cam: { p: [5.6, 3.6, 7.6], l: [6.2, 1.6, -3.0], p2: [5.4, 3.5, 6.8], fov: 50 }, aj: seq([3.4, 0, -0.8], 2.6, [["Standing_Thumbs_Up", 0, { face: "smile" }]]) });
// "Eventually, you have so many generators that your compound starts looking like an industrial estate."
add({ at: W(99), set: (s) => <Live s={s} r={(g) => <Compound gens={3 + Math.floor(Math.max(0, g - s - 4) * 1.3)} table={false} s={s} />} />, cam: { p: [0, 5, 15], l: [0, 1, -1], p2: [0, 13, 20], fov: 48 },
  aj: seq([0.2, 0, 5.4], 0, [["Looking_Around", 0, { face: "shock" }]]) });
add({ at: W(105), set: (s) => <Compound gens={60} table={false} estate sign="AJ INDUSTRIAL ESTATE" s={s} />, cam: { p: [13, 20, 30], l: [0, 0, -1], p2: [10, 24, 33], fov: 46, hand: 0.03 } });
// "The government sends someone to investigate, because they think you've discovered crude oil."
const ESTATE = (s: number) => <Compound gens={60} table={false} estate sign="AJ INDUSTRIAL ESTATE" s={s} />;
add({ at: W(114), set: (s) => <Live s={s} r={(g) => <>{ESTATE(s)}<Jeep p={[-22 + 18 * ease((g - s) / 22), 0, 12.4]} rot={Math.PI / 2} /></>} />, cam: { p: [9, 3.8, 22], l: [-3, 2.0, 11], p2: [8, 3.6, 20], fov: 46 },
  cast: [c("The_Boss", (g, s) => (g - s > 22 ? walk([-2.6, 0, 10.6], [-0.4, 0, 8.6], 20, { hold: "note", face: "flat" })(g, s + 22) : { clip: "mx:Neutral_Idle", t0: 0, pos: [-30, 0, 0], rot: 0 }))] });
add({ at: W(120), set: (s) => ESTATE(s), cam: { p: [0.6, 6.0, 5.6], l: [2.6, 1.0, -0.8], p2: [0.9, 5.6, 4.8], fov: 46 },
  cast: [c("The_Boss", seq([2.6, 0, -0.8], 2.0, [["Picking_Up", 0, { face: "shock", once: true }]]))], ui: () => <Tag text="CRUDE OIL?!" /> });
// "You explain that you're just trying to charge your phone. They don't believe you."
add({ at: W(127), set: (s) => ESTATE(s), cam: { p: [0.4, 3.4, 18.5], l: [0.4, 2.4, 10.2], p2: [0.4, 3.3, 17], fov: 44 },
  aj: seq([1.5, 0, 10.4], -1.45, [["Neutral_Idle", 0, { phoneHigh: 1, face: "talk", screen: "#e5484d" }]]), cast: [c("The_Boss", seq([-0.7, 0, 10.2], 1.5, [["Neutral_Idle", 0, { hold: "note", face: "flat" }]]))] });
add({ at: W(137), set: (s) => ESTATE(s), cam: { p: [-1.6, 3.3, 15.4], l: [-0.6, 2.6, 10.2], p2: [-1.4, 3.25, 14.6], fov: 44 },
  aj: seq([1.5, 0, 10.4], -1.45, [["Neutral_Idle", 0, { phoneHigh: 0.6, face: "flat", screen: "#e5484d" }]]), cast: [c("The_Boss", seq([-0.7, 0, 10.2], 1.5, [["Shaking_Head_No", 0, { hold: "note", face: "flat" }]]))] });
// "Three days later, you're invited to the Ministry of Power to explain how one man has managed to generate more electricity than an entire local government."
const PANEL: CastM[] = [["Elizabeth", -2.6], ["The_Boss", 0], ["Big_Vegas", 2.6]].map(([m, x], i) => c(m as string, seq([x as number, 1.38, -4.6], 0, [["Sitting_Disapproval", -i * 13, { face: "flat" }]])));
const Ministry: React.FC<{ chart?: number }> = ({ chart }) => <><GovHall /><Sign p={[0, 10.6, -7.7]} w={12} h={1.4} text="MINISTRY OF POWER" bg="#008751" size={0.55} e={0.3} />
  <B p={[0, 1.15, -3.7]} s={[8.4, 1.5, 1.2]} c="#5a3a26" />{[-2.6, 0, 2.6].map((x) => <B key={x} p={[x, 1.45, -4.8]} s={[1.2, 0.12, 1.1]} c="#8a2a2a" />)}
  {chart !== undefined && <group position={[6.6, 0.4, -6.4]} rotation={[0, -0.35, 0]}><PowerChart p={[0, 0, 0]} t={chart} /></group>}</>;
add({ at: W(141), set: () => <Ministry />, cam: { p: [0, 5.0, 19], l: [0, 3.6, -3], p2: [0, 4.6, 16], fov: 50 }, aj: walk([0, 0, 10], [0, 0, 3.2], 40), cast: PANEL, ui: () => <Tag text="3 DAYS LATER" /> });
add({ at: W(151), set: () => <Ministry />, cam: { p: [6.2, 4.4, 9.4], l: [0, 2.4, -2.2], p2: [5.4, 4.2, 8.2], fov: 50 }, aj: seq([0, 0, 3.2], Math.PI, [["Neutral_Idle", 0, { face: "flat" }]]), cast: PANEL });
add({ at: W(159), set: (s) => <Live s={s} r={(g) => <Ministry chart={ramp(g, s + 4, s + 30)} />} />, cam: { p: [2.6, 4.2, 6.0], l: [6.2, 3.0, -6.2], p2: [3.2, 4.0, 4.6], fov: 46 }, aj: seq([0, 0, 3.2], Math.PI - 0.6, [["Neutral_Idle", 0, { face: "flat" }]]), cast: PANEL });
// "They offer you a government contract. You accept."
add({ at: W(167), set: () => <Ministry />, cam: { p: [0.4, 3.4, 9.4], l: [0.3, 2.5, 1.2], p2: [0.4, 3.3, 8.2], fov: 44 },
  aj: seq([1.3, 0, 1.4], -1.4, [["Neutral_Idle", 0, { face: "flat" }]]), cast: [c("The_Boss", seq([-0.8, 0, 1.2], 1.5, [["Neutral_Idle", 0, { hold: "note", face: "smile" }]]))] });
add({ at: W(173), set: () => <Ministry />, cam: { p: [1.0, 3.3, 7.8], l: [1.2, 2.4, 1.4], p2: [1.0, 3.2, 6.8], fov: 44 },
  aj: seq([1.3, 0, 1.4], -0.3, [["Standing_Thumbs_Up", 0, { hold: "note", face: "smile", once: true }]]), ui: () => <Tag text="SIGNED ✓" /> });
// "Now you're supplying electricity to three states, but your phone is still at 1%."
add({ at: W(175), set: (s) => <Live s={s} r={(g) => <NgMap lit={0.13 * ramp(g, s + 6, s + 24)} plug={1} />} />, cam: { p: [-2, 70, 40], l: [-6, 0, 4], p2: [-4, 60, 34], fov: 40, hand: 0.03 }, ui: () => <Tag text="3 STATES" /> });
add({ at: W(182), set: (s) => ESTATE(s), cam: { p: [0.2, 3.6, 19], l: [0.2, 2.4, 10.4], p2: [0.2, 3.5, 17.4], fov: 46 },
  aj: seq([0.2, 0, 10.4], 0.1, [["Neutral_Idle", 0, { phone: 1, face: "flat", screen: "#e5484d" }]]) });
add({ at: W(186), set: (s) => <PhoneStage s={s} pct={() => 1} tilt={0.3} />, cam: { p: [0, 0, 6.2], l: [0, 0.3, 0], p2: [0, 0, 5.2], fov: 30, hand: 0.004 }, ui: () => <StageBG /> });
// "You finally decide to replace the battery."
add({ at: W(189), set: () => <><MarketStreet /><PriceBoard p={[8.8, 0, -4.0]} rot={0.5} /></>, cam: { p: [4.6, 3.8, 7.4], l: [7.6, 2.3, -2.6], p2: [5.0, 3.7, 6.2], fov: 46 },
  aj: walk([3.6, 0, 3.0], [7.0, 0, -1.6], 30, { hold: "cash", face: "smile" }, "Walking", "Neutral_Idle"), cast: [c("Big_Vegas", seq([9.6, 0, -2.4], -1.9, [["Head_Nod_Yes", 0, { face: "talk" }]]))] });
// "Unfortunately, your phone has been dead for so long that you've forgotten your password."
add({ at: W(196), set: () => <><MarketStreet /><PriceBoard p={[8.8, 0, -4.0]} rot={0.5} /></>, cam: { p: [5.0, 3.5, 5.0], l: [7.0, 2.6, -1.6], p2: [5.4, 3.4, 4.2], fov: 44 },
  aj: seq([7.0, 0, -1.6], -0.4, [["Neutral_Idle", 0, { phone: 1, face: "smile" }]]) });
add({ at: W(199), set: (s) => <PhoneStage s={s} mode="pass" pct={(g) => Math.floor(Math.max(0, g - s - 2) / 2.4)} tilt={-0.3} />, cam: { p: [0, 0, 6.2], l: [0, 0.3, 0], p2: [0, 0, 5.4], fov: 30, hand: 0.004 }, ui: () => <StageBG glow="#ff453a" /> });
add({ at: W(207), set: () => <><MarketStreet /><PriceBoard p={[8.8, 0, -4.0]} rot={0.5} /></>, cam: { p: [5.4, 3.3, 3.4], l: [7.0, 3.0, -1.6], p2: [5.7, 3.25, 2.6], fov: 40, hand: 0.004 },
  aj: seq([7.0, 0, -1.6], -0.35, [["Neutral_Idle", 0, { phone: 0.5, face: "flat", look: -0.35, screen: "#000000", blinkOff: 20 }]]) });

export const OP2_VOICE_END = WD[WD.length - 1].end + 2;
const FACE2 = 44, CARD2 = 40;
export const OP2_FRAMES = OP2_VOICE_END + FACE2 + CARD2;
export const OP2_CARD_AT = OP2_VOICE_END + FACE2;
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : OP2_VOICE_END + FACE2 }));

// ---------------- captions: small, 2-3 words, lower middle ----------------
const SHOW: Record<string, string> = { "nipah": "NEPA", "neighbors": "neighbours", "bala": "gbola", "100": "₦100", "naira": "" };
const KEY = /^(1%|congratulations|trust|issues|power|bank|battery|expensive|nipah|light|generator|neighbors|electricity|charging|hotel|bala|100|booming|another|industrial|estate|crude|oil|believe|ministry|local|contract|accept|three|states|password)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; const punct = /[.,:?!]$/.test(WD[i].w); if (punct || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, i) => { const raw = x.w.replace(/[.,:]$/, ""); const show = SHOW[raw.toLowerCase()] ?? raw;
      return show ? <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, W(6) - 8, W(6) - 2);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 44, ...pop(f, 0, 6) }}>HOW TO STOP YOUR PHONE</div>
      <div style={{ fontSize: 76, color: YEL, ...pop(f, 4, 6) }}>DYING AT 1%</div></div></AbsoluteFill>; };

// ---------------- sound (effects about 24 LU under the voice, ducked while he speaks) ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  [W(7) - 4, "op:881018_Low_Hum_UI_Click_11", 0.8],
  [W(7), "op:170583_Party_horn_wav", 1.0], [W(7) + 2, "op:706118_echopop_mp3", 0.6],
  ...[0, 1, 2, 3, 4, 5].map((i) => [W(11) + 2 + i * 4, "op:881010_Retro_UI_Click_42", 0.35] as Sfx),
  [W(13), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(27) - W(13)],
  
  [W(29), "op:400194_power_cut", 0.9],
  [W(27), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.4, W(49) - W(27)],
  [W(33), "op:222808_pull_start_idleup_wav", 0.9],
  [W(35) + 6, "op:678347_generator_02_seamless_", 0.7, W(65) - W(35) - 6],
  [W(37) + 2, "op:477621_Power_Cord_Plug_1_2", 0.8],
  [W(41) + 10, "op:867051_Medium_Crowd_Walla", 0.5, W(65) - W(41) - 10],
  [W(49), "op:777709_Synced_applause_edited_1", 0.0],
  [W(65), "op:388784_FRIDGE_RUNNING_wav", 0.3, W(73) - W(65)],
  [W(73), "op:719773_Morning_rooster_crow", 0.9],
  [W(73), "op:678347_generator_02_seamless_", 0.5, W(141) - W(73)],
  [W(79), "fs:434550_breath_taken_aback_flac", 0.9],
  [W(82), "op:867051_Medium_Crowd_Walla", 0.45, W(92) - W(82)],
  [W(84), "op:447464_collecting_coins_from_a_table", 0.6], [W(86), "op:351304_Cha_Ching_wav", 0.7],
  [W(89) + 2, "op:442876_CoinsFalling_wav", 0.6],
  [W(94), "op:584439_Bag_Drop_Hard_Surface_2", 1.0], [W(94) + 6, "op:222808_pull_start_idleup_wav", 0.6],
  [W(98), "op:584439_Bag_Drop_Hard_Surface_2", 1.0], [W(98) + 6, "op:222808_pull_start_idleup_wav", 0.6],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [W(99) + 6 + i * 3, "op:878247_UI_Hover_Glass_Ping", 0.3] as Sfx),
  [W(104), "op:338366_Deep_07_working_robotic_machine", 0.5, W(114) - W(104)],
  [W(114), "fs:176215_TRANSPORTATION_CAR_PASS_BY_01_wav", 0.7], [W(114) + 24, "fs:784747_Car_Door_Open_Close", 0.8],
  [W(120) + 4, "op:812685_Sound_Design_Elements_Whoosh_SFX_048", 0.5],
  [W(141), "op:675054_S11_22_Courtroom_pre_trial_murmuring_wav", 0.4, W(175) - W(141)],
  [W(141), "op:451731_City_Ambience_with_distant_church_bells", 0.0],
  [W(159) + 4, "op:812666_Sound_Design_Elements_Whoosh_SFX_031", 0.5], [W(159) + 28, "op:878247_UI_Hover_Glass_Ping", 0.6],
  [W(167) + 6, "op:751337_Signing_a_piece_of_paper", 0.6, 20], [W(173) + 3, "fs:359140_Low_Metal_Hit_2_wav", 0.7],
  [W(175) + 6, "op:453444_hum_electric_transformer_in_large_room1_", 0.6, W(182) - W(175) - 6],
  [W(186), "op:882930_Smoke_Detector_Low_Battery_Chirp", 0.7],
  [W(189), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(199) - W(189)],
  [W(191), "op:447452_Getting_my_coins_out_of_my_wallet", 0.6],
  ...Array.from({ length: 6 }, (_, i) => [W(199) + 3 + i * 2.4, "op:881010_Retro_UI_Click_42", 0.4] as Sfx),
  [W(199) + 19, "op:878325_8_Bit_Error_Buzz", 0.7],
  ...Array.from({ length: 6 }, (_, i) => [W(199) + 20 + i * 2.4, "op:881010_Retro_UI_Click_42", 0.4] as Sfx),
  [W(199) + 36, "op:411695_DenyMachine_wav", 0.7],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ len: number; sfxOnly?: boolean; voiceOnly?: boolean }> = ({ len, sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.filter(([at, , v]) => at < len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, len - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.25 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} durationInFrames={len - VO} layout="none"><Audio src={staticFile("media/onepercent/v2.mp3")} /></Sequence>}
</>;
/** the owner's "dun dun dun" track under the whole video: low, dips a further ~6 dB while he speaks, fades out for the silent face */
const MUSIC_GAIN = 0.075;
const Music: React.FC<{ len: number }> = ({ len }) => <Sequence from={0} durationInFrames={len} layout="none"><Audio src={staticFile("music/dundun.mp3")}
  volume={(x) => MUSIC_GAIN * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, OP2_VOICE_END - 4, OP2_VOICE_END + 10, OP2_FRAMES - 40, OP2_FRAMES - 30, OP2_FRAMES - 6, OP2_FRAMES], [0, 1, 1, 0.25, 0.25, 1, 1, 0], clamp)} /></Sequence>;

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

// ---------------- the full Short ----------------
export const OnePercent2: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(6) - 2 && f < OP2_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={W(6)} layout="none"><Hook /></Sequence>
    <Sequence from={OP2_VOICE_END + FACE2} layout="none"><EndCard line="Write down your password." /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3], [0.7, 0], clamp), pointerEvents: "none" }} />
    <Sounds len={OP2_FRAMES} /><Music len={OP2_FRAMES} />
  </AbsoluteFill>; };
export const OnePercent2FullSfx: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds len={OP2_FRAMES} sfxOnly /></AbsoluteFill>;
export const OnePercent2FullVoice: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds len={OP2_FRAMES} voiceOnly /></AbsoluteFill>;
export const OnePercent2Music: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Music len={OP2_FRAMES} /></AbsoluteFill>;
