// YouTube Short (1080x1920, 24 fps): "How to stop your phone dying at 1%". Escalation spiral (one real fact, then every fix
// causes a bigger problem: home → market → shops → factory → street → city → country → back home), deadpan Voice E,
// a new shot every few words, Aj in his one outfit, 2-3-word captions in the centre, a silent face at the end.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Act, Aj, aj, loadAj, loadModel, setAjFps } from "./AjHost";
import { FONT } from "./cards";
import { OP_WORDS, OP_VOICE_LEN } from "./onePctWords";
import { NgRoom, PhoneMesh, PowerBank, MarketStreet, Wheelbarrow, ShopRow, Factory, GiantBank, NightStreet, City, GovHall, HALL, NgMap, Calendar, Banknote, YEL } from "./onePctSets";
import { B } from "./lawSets";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------------- timeline ----------------
const VO = 6; // narration starts here
const WD = OP_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
const VOICE_END = VO + OP_VOICE_LEN;
const FACE_LEN = 46, CARD_LEN = 40;
export const OP_FRAMES = VOICE_END + FACE_LEN + CARD_LEN;

// ---------------- camera ----------------
type CamK = { p: V3; l: V3; p2?: V3; l2?: V3; fov?: number; hand?: number };
export const CamRig: React.FC<{ c: CamK; s: number; e: number }> = ({ c, s, e }) => {
  const g = useCurrentFrame() + s; const { camera } = useThree(); const cam = camera as THREE.PerspectiveCamera;
  const t = ease((g - s) / Math.max(1, e - s)); const p = lerp3(c.p, c.p2 ?? c.p, t), l = lerp3(c.l, c.l2 ?? c.l, t);
  const h = c.hand ?? 0.02; const jx = h * Math.sin(g / 23) + h * 0.6 * Math.sin(g / 9.7), jy = h * 0.7 * Math.sin(g / 17 + 1);
  cam.position.set(p[0] + jx, p[1] + jy, p[2]); cam.lookAt(l[0] + jx * 0.5, l[1] + jy * 0.5, l[2]);
  if (cam.fov !== (c.fov ?? 40)) { cam.fov = c.fov ?? 40; cam.updateProjectionMatrix(); }
  return null;
};

// ---------------- acting helpers ----------------
export type ActFn = (g: number, s: number) => Act;
type Step = [string, number, Partial<Act>?];
export const seq = (pos: V3, rot: number, steps: Step[], all: Partial<Act> = {}): ActFn => (g, s) => {
  let k = 0; for (let i = 0; i < steps.length; i++) if (g >= s + steps[i][1]) k = i;
  const [c, off, o] = steps[k]; return { clip: "mx:" + c, t0: s + off, pos, rot, face: "flat", ...all, ...(o ?? {}) };
};
export const walk = (a: V3, b: V3, dur: number, o: Partial<Act> = {}, clip = "Walking", end = "Neutral_Idle"): ActFn => (g, s) => {
  const t = Math.min(1, Math.max(0, (g - s) / dur)); const rot = Math.atan2(b[0] - a[0], b[2] - a[2]);
  return g - s < dur ? { clip: "mx:" + clip, t0: s, pos: lerp3(a, b, t), rot, face: "flat", ...o } : { clip: "mx:" + end, t0: s + dur, pos: b, rot, face: "flat", ...o };
};

// ---------------- shots ----------------
export type CastM = { m: string; act: ActFn };
export type Shot = { at: number; set: (s: number, e: number) => React.ReactNode; cam: CamK; aj?: ActFn; cast?: CastM[]; ui?: (s: number, e: number) => React.ReactNode; flash?: boolean };
const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;

// the floating phone stage (the "product" on a layered stage: glow, dot grid, soft shadow, a tilt that settles)
export const PhoneStage: React.FC<{ s: number; pct: (g: number) => number; dead?: (g: number) => number; mode?: "lock" | "guess" | "charge" | "pass"; tilt?: number; back?: string; y?: number }> = ({ s, pct, dead, mode = "lock", tilt = 0.5, back = "#0d1426", y = 0.42 }) => {
  const g = useCurrentFrame() + s; const k = ease((g - s) / 18);
  return <group>
    <color attach="background" args={[back]} />
    <ambientLight intensity={0.6} /><directionalLight position={[2, 3, 4]} intensity={1.4} />
    <group rotation={[0.18 * (1 - k) - 0.06, tilt * (1 - k) + 0.12 * Math.sin(g / 40), -0.08 * (1 - k)]} position={[0, 0.05 * Math.sin(g / 30), 0]}>
      <PhoneMesh p={[0, y, 0]} pct={pct(g)} dead={dead ? dead(g) : 0} mode={mode} k={1.9} light={0} />
    </group>
  </group>; };
export const StageBG: React.FC<{ glow?: string }> = ({ glow = "#3b6cff" }) => <AbsoluteFill style={{ pointerEvents: "none" }}>
  <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.13) 2px, transparent 2.5px)", backgroundSize: "44px 44px", maskImage: "radial-gradient(circle at 50% 45%, black 20%, transparent 70%)" }} />
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${glow}55 0%, transparent 45%)` }} /></AbsoluteFill>;

// HOOK + "If your phone always dies at 1%"
add({ at: 0, set: (s) => <PhoneStage s={s} pct={() => 1} y={-0.45} />, cam: { p: [0, 0, 6.4], l: [0, -0.1, 0], p2: [0, 0, 5.2], fov: 30, hand: 0.004 }, ui: () => <StageBG /> });
add({ at: W(4) - 2, set: () => <NgRoom light="phone" />, cam: { p: [2.0, 2.9, 1.1], l: [-0.2, 2.95, -1.4], p2: [1.6, 2.9, 0.6], fov: 40, hand: 0.01 },
  aj: (g, s) => seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -30, { phone: 1, look: 0.05, screen: g >= W(6) + 3 ? "#000000" : "#9fd8ff" }]])(g, s) });
// "it isn't lying."
add({ at: W(7), set: () => <NgRoom light="phone" />, cam: { p: [1.3, 3.15, 0.1], l: [-0.2, 3.3, -1.4], p2: [1.1, 3.17, -0.15], fov: 32, hand: 0.006 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -30, { phone: 0.5, look: -0.45, screen: "#000000" }]]) });
// "Old batteries get weaker," (the cell inside shrinks)
const Cell: React.FC<{ s: number }> = ({ s }) => { const g = useCurrentFrame() + s; const lv = 1 - 0.45 * ramp(g, s + 6, s + 26);
  return <group rotation={[0.1, -0.35 + 0.1 * Math.sin(g / 30), 0]}>
    <color attach="background" args={["#0d1426"]} /><ambientLight intensity={0.6} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <B p={[0, 0, 0]} s={[1.6, 2.6, 0.5]} c="#3a3e46" rough={0.3} metal={0.4} o={0.35} />
    <B p={[0, -1.25 + 1.2 * lv, 0]} s={[1.4, 2.4 * lv, 0.4]} c={lv > 0.7 ? "#3ddc84" : "#ffb020"} rough={0.4} e={0.4} />
    <B p={[0, 1.42, 0]} s={[0.6, 0.24, 0.3]} c="#9aa0a8" metal={0.6} />
  </group>; };
add({ at: W(10), set: (s) => <Cell s={s} />, cam: { p: [0, 0.1, 7.2], l: [0, -0.1, 0], p2: [0, 0.1, 6.2], fov: 32, hand: 0.004 }, ui: () => <StageBG glow="#ffb020" /> });
// "so the percentage starts guessing."
const GUESS = [47, 12, 63, 3, 88, 31, 9, 54, 1];
add({ at: W(14), set: (s) => <PhoneStage s={s} mode="guess" tilt={-0.5} pct={(g) => GUESS[Math.min(GUESS.length - 1, Math.floor(Math.max(0, g - s - 4) / 5))]} />, cam: { p: [0, 0, 5.6], l: [0, -0.1, 0], p2: [0, 0, 4.6], fov: 30, hand: 0.006 }, ui: () => <StageBG /> });

// "So you buy a power bank."
const SELLER = c("Big_Vegas", seq([0.6, 0, -6.7], 0, [["Head_Nod_Yes", 0, { face: "talk" }]]));
add({ at: W(19), set: () => <MarketStreet />, cam: { p: [5.0, 3.6, 6.0], l: [1.2, 2.2, -3.0], p2: [4.2, 3.4, 4.8], fov: 42 },
  aj: walk([3.6, 0, 1.0], [1.0, 0, -2.4], 24), cast: [SELLER] });
add({ at: W(23), set: () => <MarketStreet />, cam: { p: [2.2, 3.0, 1.6], l: [1.0, 2.35, -2.4], p2: [1.9, 2.95, 0.9], fov: 38, hand: 0.01 },
  aj: seq([1.0, 0, -2.4], 0.3, [["Neutral_Idle", 0, { hold: "bank", look: 0.2, face: "smile" }]]), cast: [SELLER] });
// "Small wahala:"
add({ at: W(25), set: () => <MarketStreet />, cam: { p: [-0.4, 3.1, 1.4], l: [0.9, 2.75, -2.2], fov: 28, hand: 0.006 },
  aj: seq([1.0, 0, -2.4], 0.1, [["Thinking", 0, { hold: "bank" }]]) });
// "you forget to charge the power bank."
const StoolBank: React.FC<{ s: number; leds?: number; two?: boolean; charge?: boolean }> = ({ s, leds = 0, two, charge }) => { const g = useCurrentFrame() + s;
  const l2 = charge ? Math.floor(((g - s) / 6) % 5) : leds;
  return <group>
    <NgRoom light="phone" />
    <PowerBank p={[two ? 0.25 : 0.45, 1.2, -4.35]} r={[-Math.PI / 2, 0, 0.3]} k={0.75} leds={two ? l2 : leds} />
    <PhoneMesh p={[two ? 1.05 : 0.95, 1.13, -4.1]} r={[-Math.PI / 2, 0, -0.2]} k={0.75} pct={two ? 0 : 1} dead={two ? 1 : 0} light={0.4} />
    <pointLight position={[0.6, 2.6, -3.6]} intensity={4} distance={5} color="#cfe0ff" />
    {two && <PowerBank p={[0.95, 1.21, -4.55]} r={[-Math.PI / 2, 0, -0.25]} k={0.75} leds={4} col="#d9dde4" />}
    <mesh position={[0.65, 1.13, -4.25]} rotation={[0, 0.4, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
  </group>; };
add({ at: W(27), set: () => <NgRoom light="phone" />, cam: { p: [2.0, 2.9, 1.0], l: [-0.2, 2.9, -1.4], p2: [1.6, 2.9, 0.5], fov: 40 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -30, { hold: "bank", phone: 0.6, look: 0.35, screen: "#000000" }]]) });
add({ at: W(31), set: (s) => <StoolBank s={s} />, cam: { p: [0.75, 2.5, -3.2], l: [0.6, 1.15, -4.35], p2: [0.7, 2.1, -3.55], fov: 34, hand: 0.004 } });
// "So you buy a second power bank"
add({ at: W(34), set: () => <MarketStreet />, cam: { p: [1.6, 3.0, 1.8], l: [0.9, 2.55, -2.4], p2: [1.4, 3.0, 1.0], fov: 34 },
  aj: seq([1.0, 0, -2.4], 0.15, [["Neutral_Idle", 0, { hold: "bank", holdL: "bank", face: "flat" }]]), cast: [SELLER], ui: (s) => <Num s={s} text="×2" /> });
// "to charge the first one."
add({ at: W(40), set: (s) => <StoolBank s={s} two charge />, cam: { p: [0.62, 3.6, -4.2], l: [0.62, 1.15, -4.36], p2: [0.62, 3.0, -4.25], fov: 34, hand: 0.004 } });
// "Now you're carrying two bricks,"
add({ at: W(46), set: () => <MarketStreet />, cam: { p: [-3, 3.0, 8], l: [-3, 2.4, 1.6], p2: [-1, 3.0, 8], l2: [-1.2, 2.4, 1.6], fov: 40 },
  aj: walk([-5, 0, 1.6], [-0.5, 0, 1.6], 40, { hold: "bank", holdL: "bank", face: "sad" }, "Sad_Walk") });
// "so you get a bag."
add({ at: W(51), set: () => <MarketStreet />, cam: { p: [-5.5, 3.6, 3.8], l: [-0.6, 2.4, 1.6], p2: [-4.5, 3.6, 3.4], l2: [0.4, 2.3, 1.6], fov: 40 },
  aj: walk([-2, 0, 1.6], [1.5, 0, 1.6], 40, { pack: true }) });
// "The bag's too heavy,"
add({ at: W(56), set: () => <MarketStreet />, cam: { p: [1.5, 1.6, 6.2], l: [-1.6, 2.3, 1.6], p2: [1.0, 1.6, 5.6], fov: 42 },
  aj: walk([-4.5, 0, 1.6], [-0.5, 0, 1.6], 40, { pack: true, face: "sad" }, "Sad_Walk") });
// "so you get a wheelbarrow."
add({ at: W(60), set: (s) => <Live s={s} r={(g) => { const t = Math.min(1, (g - s) / 40); const x = -4 + 5 * t; return <><MarketStreet /><Wheelbarrow p={[x, 0, 1.6]} rot={Math.PI / 2} /></>; }} />,
  cam: { p: [-2.0, 3.2, 10], l: [-2.0, 2.0, 1.6], p2: [0.5, 3.2, 9.6], l2: [0.5, 2.0, 1.6], fov: 42 },
  aj: walk([-4, 0, 1.6], [1, 0, 1.6], 40, { face: "flat" }, "Holding_Walk", "Holding_Idle") });
// "People think you sell chargers,"
const BUYERS: [string, V3, number][] = [["Ty", [6.6, 0, 3.0], -1.9], ["Kaya", [5.6, 0, -0.6], -1.2], ["Elizabeth", [7.2, 0, 1.0], -1.6]];
add({ at: W(65), set: () => <><MarketStreet /><Wheelbarrow p={[3, 0, 1.6]} rot={Math.PI / 2} /></>, cam: { p: [1.2, 3.4, 8.6], l: [4.6, 2.4, 1.2], p2: [1.8, 3.3, 7.4], fov: 40 },
  aj: seq([3, 0, 1.6], Math.PI / 2, [["Holding_Idle", 0]]), cast: BUYERS.map(([m, p, r], i) => c(m, seq(p, r, [["Pointing", -i * 7, { face: "talk" }]]))) });
// "so they start buying from you."
add({ at: W(70), set: () => <><MarketStreet /><Wheelbarrow p={[3, 0, 1.6]} rot={Math.PI / 2} /></>, cam: { p: [6.4, 3.2, 6.6], l: [5.0, 2.6, 1.6], p2: [6.0, 3.1, 5.8], fov: 38 },
  aj: seq([4.4, 0, 1.4], Math.PI / 2 + 0.3, [["Neutral_Idle", 0, { hold: "bank", face: "smile" }]]),
  cast: [c("Ty", seq([6.4, 0, 2.2], -1.9, [["Neutral_Idle", 0, { hold: "cash" }]])), c("Kaya", seq([6.0, 0, 0.2], -1.1, [["Neutral_Idle", 0, { hold: "cash" }]]))] });
add({ at: W(73), set: () => <MarketStreet />, cam: { p: [1.3, 3.4, 5.2], l: [3.0, 2.75, 1.4], p2: [1.6, 3.35, 4.6], fov: 36, hand: 0.008 },
  aj: seq([3.2, 0, 1.4], -0.6, [["Counting", 0, { hold: "cash", face: "smile" }]]) });
// "Business is so good"
add({ at: W(76), set: () => <MarketStreet />, cam: { p: [1.4, 3.0, 8.0], l: [1.6, 2.4, 1.4], p2: [1.5, 2.9, 7.0], fov: 42 },
  aj: seq([1.6, 0, 1.4], -0.2, [["Victory", 0, { hold: "cash", face: "smile", once: true }]]) });
// "you open a shop,"
add({ at: W(80), set: () => <ShopRow n={1} />, cam: { p: [1.2, 3.4, 9.0], l: [0, 4.0, -6], p2: [0.6, 3.4, 7.4], fov: 46 },
  aj: seq([0.6, 0, -2.4], 0.15, [["Standing_Thumbs_Up", 0, { face: "smile" }]]) });
// "then ten shops,"
add({ at: W(84), set: (s) => <Live s={s} r={(g) => <ShopRow n={1 + Math.min(9, Math.floor(Math.max(0, g - s - 2) / 2.2))} />} />, cam: { p: [-6, 6, 10], l: [8, 4, -8], p2: [-14, 10, 16], l2: [30, 4, -8], fov: 46 },
  ui: (s) => <Counter s={s} to={10} len={22} label="SHOPS" /> });
// "then a factory that makes the biggest power bank in Africa."
add({ at: W(87), set: () => <Factory />, cam: { p: [0, 9, 12], l: [0, 4, -20], p2: [0, 8, 8], fov: 48 } });
add({ at: W(90), set: () => <Factory />, cam: { p: [10.5, 4.2, -6], l: [7, 2.2, -14], p2: [10, 4.0, -9], l2: [7, 2.2, -18], fov: 40 } });
add({ at: W(93), set: () => <Factory giant={1} />, cam: { p: [2.2, 2.4, 8], l: [0, 4, -24], p2: [2.6, 3.2, 10], l2: [0, 18, -30], fov: 52 },
  aj: seq([0.5, 0, -4], Math.PI - 0.1, [["Looking_Around", 0, { face: "shock" }]]) });
// "It's so big it lights your whole street."
const litStreet = (s: number, step: number) => (g: number) => (i: number) => (g - s > 2 + i * step ? 1 : 0);
add({ at: W(98), set: (s) => <Live s={s} r={(g) => <NightStreet litAt={(i) => (i < 0 ? 1 : 0) * g} />} />, cam: { p: [-6, 4.5, 3], l: [30, 7, 0], p2: [-2, 4.5, 2.5], fov: 44 } });
add({ at: W(102), set: (s) => <Live s={s} r={(g) => <NightStreet litAt={litStreet(s, 0.8)(g)} />} />, cam: { p: [-30, 14, 22], l: [0, 2, -4], p2: [-26, 12, 18], fov: 50 } });
// "Then your whole city."
add({ at: W(106), set: (s) => <Live s={s} r={(g) => <City wave={6 + (g - s) * 2.2} />} />, cam: { p: [12, 40, 70], l: [12, 0, -10], p2: [12, 62, 96], fov: 50, hand: 0.03 } });
// "Then the government asks you"
add({ at: W(110), set: () => <GovHall />, cam: { p: [-4.2, 3.4, 4.8], l: [1.0, 2.6, -1.4], p2: [-3.6, 3.3, 3.9], fov: 44 },
  aj: seq(HALL.aj, -2.6, [["Neutral_Idle", 0, { face: "flat" }]]), cast: [c("The_Boss", seq([-0.4, 0.4, -3.1], 0.5, [["Acknowledging", 0, { face: "talk" }]]))] });
// "to plug in the country."
add({ at: W(115), set: (s) => <Live s={s} r={(g) => <NgMap lit={ramp(g, W(117) + 2, W(120))} plug={ramp(g, s + 2, s + 12)} />} />, cam: { p: [0, 80, 34], l: [0, 0, 0], p2: [0, 96, 30], fov: 40, hand: 0.03 } });
// "You get a medal,"
add({ at: W(120), set: () => <GovHall />, cam: { p: [1.0, 3.3, 5.4], l: [0.6, 2.7, 0.2], p2: [0.95, 3.2, 4.4], l2: [0.7, 2.6, 0.2], fov: 40 }, flash: true,
  aj: seq([0.9, 0, 0.2], 0.0, [["Salute", 0, { medal: true, face: "flat", once: true }]]), cast: [c("The_Boss", seq([-1.6, 0, -0.6], 0.9, [["Clapping", 0, { face: "smile" }]]))] });
// "a public holiday,"
add({ at: W(124), set: (s) => <Live s={s} r={(g) => <Calendar flip={ramp(g, s + 3, s + 12)} />} />, cam: { p: [0, -0.2, 7.2], l: [0, 0, 0], p2: [0, -0.1, 6.0], fov: 40, hand: 0.004 } });
// "and your face on the money."
let PORTRAIT: THREE.Texture | null = null;
add({ at: W(127), set: (s) => <Live s={s} r={(g) => <><color attach="background" args={["#0f2a1c"]} /><ambientLight intensity={0.8} /><directionalLight position={[2, 3, 5]} intensity={1.6} />
  <group rotation={[0.15 - 0.15 * ramp(g, s, s + 16), -0.9 * (1 - ramp(g, s, s + 18)), 0.05]}><Banknote portrait={PORTRAIT} /></group></>} />,
  cam: { p: [0, 0, 11], l: [0, 0, 0], p2: [1.4, 0, 6.0], l2: [1.6, 0, 0], fov: 36, hand: 0.004 }, ui: () => <StageBG glow="#3ddc84" /> });
// "And that night, in the only house in Nigeria with constant light..."
const onlyAj = () => (i: number) => (i === 6 ? 1 : 0);
add({ at: W(133), set: () => <NightStreet litAt={onlyAj()} bank={false} />, cam: { p: [-20, 30, 40], l: [-6, 0, -8], p2: [-16, 24, 32], fov: 44, hand: 0.02 } });
add({ at: W(138), set: () => <NightStreet litAt={onlyAj()} bank={false} />, cam: { p: [-6, 3.2, 12], l: [-7, 3.2, -11], p2: [-6.4, 3.4, 6], fov: 42, hand: 0.01 } });
add({ at: W(141) + 2, set: () => <NgRoom light="on" medal note outside="dark" />, cam: { p: [2.4, 3.3, 2.2], l: [-0.4, 2.5, -1.8], p2: [1.8, 3.2, 1.2], fov: 42 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -40, { phone: 1, look: 0.05, face: "smile", medal: true }]]) });
// "Your phone says 1% ... and dies."
add({ at: W(145), set: () => <NgRoom light="on" medal note />, cam: { p: [2.0, 2.9, 1.1], l: [-0.2, 2.95, -1.4], p2: [1.5, 2.9, 0.5], fov: 40, hand: 0.006 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -40, { phone: 1, look: 0.05, face: "flat", medal: true, screen: "#e5484d" }]]) });
add({ at: W(148) - 3, set: (s) => <PhoneStage s={s} pct={() => 1} dead={(g) => ramp(g, W(150) + 2, W(150) + 6)} tilt={0.3} back="#000000" />, cam: { p: [0, 0, 5.0], l: [0, -0.05, 0], p2: [0, 0, 3.9], fov: 30, hand: 0.004 } });
// the silent face (room still lit, he just stares)
add({ at: VOICE_END + 2, set: () => <NgRoom light="on" medal note />, cam: { p: [1.3, 3.15, 0.1], l: [-0.2, 3.3, -1.4], p2: [1.05, 3.17, -0.2], fov: 32, hand: 0.003 },
  aj: seq([-0.2, 0.95, -1.4], 0.9, [["Sitting_Idle", -40, { phone: 0.5, look: -0.45, face: "flat", medal: true, screen: "#000000", blinkOff: 30 }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : VOICE_END + FACE_LEN }));
export const OP_MIDS = SHOTS.map((s) => Math.round((s.at + s.end) / 2));

// ---------------- 2D motion graphics ----------------
export const pop = (f: number, at: number, len = 7) => { const t = Math.max(0, Math.min(1, (f - at) / len)); const s = t < 1 ? 0.6 + 0.55 * Math.sin(t * Math.PI * 0.75) : 1; return { opacity: Math.min(1, t * 2.5), transform: `scale(${s})` }; };
const Num: React.FC<{ s: number; text: string }> = ({ text }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 300, right: 90, fontFamily: FONT, fontWeight: 900, fontSize: 170, color: YEL, WebkitTextStroke: "10px #111", paintOrder: "stroke fill", ...pop(f, 4) } as React.CSSProperties}>{text}</div>; };
const BigNum: React.FC<{ s: number; text: string; at: number; big?: boolean; top?: number }> = ({ text, at, big, top }) => { const f = useCurrentFrame(); const sh = big ? 6 * Math.sin(f * 2.1) * Math.max(0, 1 - (f - at) / 14) : 0;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: top ?? (big ? 330 : 300) }}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: big ? 300 : 210, color: YEL, WebkitTextStroke: "12px #111", paintOrder: "stroke fill", textShadow: "0 20px 60px rgba(0,0,0,0.6)", marginLeft: sh, ...pop(f, at, 8) } as React.CSSProperties}>{text}</div></AbsoluteFill>; };
const Counter: React.FC<{ s: number; to: number; len: number; label: string }> = ({ to, len, label }) => { const f = useCurrentFrame(); const n = Math.max(1, Math.min(to, 1 + Math.floor((f - 2) / (len / (to - 1)))));
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 290 }}><div style={{ fontFamily: FONT, fontWeight: 900, color: YEL, fontSize: 220, lineHeight: 1, WebkitTextStroke: "12px #111", paintOrder: "stroke fill", transform: `scale(${1 + 0.08 * Math.max(0, 1 - ((f - 2) % (len / (to - 1))) / 3)})` } as React.CSSProperties}>{n}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: 70, WebkitTextStroke: "8px #111", paintOrder: "stroke fill", letterSpacing: 4 } as React.CSSProperties}>{label}</div></AbsoluteFill>; };
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, W(4) - 8, W(4) - 2);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 260, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 900, lineHeight: 1.0, padding: "0 60px" }}>
      <div style={{ fontSize: 66, letterSpacing: 2, ...pop(f, 0, 6) }}>HOW TO STOP YOUR</div>
      <div style={{ fontSize: 100, letterSpacing: 2, ...pop(f, 3, 6) }}>PHONE DYING</div>
      <div style={{ fontSize: 150, color: YEL, ...pop(f, 6, 6) }}>AT 1%</div></div></AbsoluteFill>; };
export const Flash: React.FC<{ s: number; e: number }> = ({ s, e }) => { const f = useCurrentFrame(); const pts = [4, 11, 15].map((k) => Math.max(0, 1 - Math.abs(f - k) / 2.2)); const a = Math.max(...pts);
  return f < e - s ? <AbsoluteFill style={{ background: "#fff", opacity: 0.85 * a, pointerEvents: "none" }} /> : null; };

// ---------------- captions: 2-3 words in the centre, key words in yellow ----------------
const KEY = /^(1%|lying|weaker|guessing|power|bank|wahala|charge|second|bricks|bag|heavy|wheelbarrow|chargers|buying|good|shop|10|shops|factory|biggest|africa|street|city|government|plug|country|medal|holiday|face|money|night|only|nigeria|constant|light|dies)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; const punct = /[.,:?!…]$/.test(WD[i].w); const nextBig = i + 1 < WD.length && WD[i + 1].at - WD[i].end > 8;
    if (punct || n >= 3 || nextBig || (n === 2 && i + 1 < WD.length && /[.,:]$/.test(WD[i + 1].w) && false)) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const NO_CAP = new Set([6, 148]); // the giant 1% carries this word
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const ws = WD.slice(g.a, g.b + 1).map((x, i) => ({ ...x, i: g.a + i })).filter((x) => !NO_CAP.has(x.i)); if (!ws.length) return null;
  const st = WD[g.a].at - 2; const sc = interpolate(f, [st, st + 3, st + 6], [0.7, 1.08, 1], clamp);
  return <div style={{ position: "absolute", left: 50, right: 50, top: 1060, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "#fff", WebkitTextStroke: "11px #111", paintOrder: "stroke fill", textTransform: "uppercase", transform: `scale(${sc})`, textShadow: "0 10px 30px rgba(0,0,0,0.5)" } as React.CSSProperties}>
    {ws.map((x, i) => <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff", opacity: f >= x.at - 1 ? 1 : 0.35 }}>{x.w.replace(/[.,:]$/, "").replace(/^10$/, "TEN")} </span>)}</div>; };

// ---------------- end card (performed: name lands, cursor clicks follow) ----------------
export const EndCard: React.FC<{ line?: string; big?: string }> = ({ line = "it always comes back.", big = "1%" }) => { const f = useCurrentFrame(); const cx = interpolate(f, [12, 24], [880, 560], clamp), cy = interpolate(f, [12, 24], [1500, 1170], clamp); const press = f >= 25 && f < 29;
  return <AbsoluteFill style={{ background: `rgba(6,8,14,${Math.min(0.94, f / 6)})`, alignItems: "center", justifyContent: "center" }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff" }}>
      <div style={{ fontSize: 150, fontWeight: 900, color: YEL, lineHeight: 1, ...pop(f, 1, 7) }}>{big}</div>
      <div style={{ fontSize: 56, fontWeight: 800, marginTop: 20, clipPath: `inset(0 ${100 - 100 * ramp(f, 5, 14)}% 0 0)` }}>{line}</div>
      <div style={{ marginTop: 70, ...pop(f, 9, 6) }}><div style={{ display: "inline-block", background: press || f >= 29 ? YEL : "#fff", color: "#111", fontWeight: 900, fontSize: 52, padding: "24px 60px", borderRadius: 999, transform: `scale(${press ? 0.93 : 1})` }}>{f >= 29 ? "FOLLOWED ✓" : "FOLLOW FOR MORE"}</div></div></div>
    <svg width="64" height="64" viewBox="0 0 24 24" style={{ position: "absolute", left: cx, top: cy, opacity: ramp(f, 10, 13), filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#fff" stroke="#111" strokeWidth="1.4" /></svg>
  </AbsoluteFill>; };

// ---------------- sound ----------------
const fs = (n: string) => staticFile(`sfx/op/${n}.mp3`);
const fo = (n: string) => staticFile(`sfx/fs/${n}.mp3`);
const SPEAK = (() => { const n = OP_FRAMES + 10; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
/** about 14 dB down while the voice speaks */
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?]; // at, file, volume, length (frames)
const SFX: Sfx[] = [
  [0, "op:812666_Sound_Design_Elements_Whoosh_SFX_031", 0.5],
  [W(6) + 3, "op:881018_Low_Hum_UI_Click_11", 0.9],
  [W(10), "op:878247_UI_Hover_Glass_Ping", 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W(14) + 4 + i * 5, "op:881010_Retro_UI_Click_42", 0.35] as Sfx),
  [W(19), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(27) - W(19)],
  [W(23) + 4, "op:878619_Purchase_Ka_Ching", 0.7],
  [W(31), "op:72561_PagerBeeps_wav", 0.25, 30],
  [W(34), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(40) - W(34)],
  [W(40) + 2, "op:477621_Power_Cord_Plug_1_2", 0.9],
  [W(46), "op:451731_City_Ambience_with_distant_church_bells", 0.35, W(76) - W(46)],
  [W(51) + 4, "fs:536232_Zipper_Regular_Pull_Deep_01", 0.8],
  [W(56) + 2, "op:584439_Bag_Drop_Hard_Surface_2", 0.6],
  [W(60), "op:419607_10_Wheelbarrow_wav", 0.8, W(65) - W(60)],
  [W(70) + 6, "op:447464_collecting_coins_from_a_table", 0.6],
  [W(73) + 2, "op:351304_Cha_Ching_wav", 0.7],
  [W(80) + 2, "op:192761_Ryuuzan_shop_door_bell00_wav", 0.8],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [W(84) + 2 + i * 2.2, "op:878247_UI_Hover_Glass_Ping", 0.22] as Sfx),
  [W(87), "op:338366_Deep_07_working_robotic_machine", 0.5, W(98) - W(87)],
  [W(87), "op:464475_Gantry_Table", 0.5],
  [W(93) + 8, "fs:755054_Sound_Design_Elements_Impact_SFX_PS_017", 0.5],
  [W(98), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.4, W(106) - W(98)],
  [W(102) + 4, "op:453444_hum_electric_transformer_in_large_room1_", 0.6, W(106) - W(102)],
  ...[0, 1, 2, 3, 4, 5].map((i) => [W(102) + 8 + i * 3, "op:718692_small_switch_flick", 0.35] as Sfx),
  [W(106), "op:473693_City_Ambience_At_Night_1_wav", 0.45, W(110) - W(106)],
  [W(106), "op:395223_substation1_wav", 0.5, W(110) - W(106)],
  [W(110), "fs:360702_Large_crowd_far_away_stereo_wav", 0.3, W(115) - W(110)],
  [W(115) + 10, "op:477628_Power_Cord_Plug_1_1", 1.0],
  [W(117) + 2, "op:453444_hum_electric_transformer_in_large_room1_", 0.6, W(120) - W(117)],
  [W(120), "op:777709_Synced_applause_edited_1", 0.6, W(124) - W(120) + 6],
  ...[4, 11, 15].map((k) => [W(120) + k, "op:337229_pentax_me_shutter_04_wav", 0.6] as Sfx),
  [W(124), "op:267246_BerlinGameScene_com_Crowd_Cheer_4", 0.5, W(127) - W(124) + 8],
  [W(124) + 3, "op:751337_Signing_a_piece_of_paper", 0.4, 14],
  [W(127), "op:812685_Sound_Design_Elements_Whoosh_SFX_048", 0.5],
  [W(127) + 18, "op:878619_Purchase_Ka_Ching", 0.6],
  [W(133), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.45, W(141) - W(133)],
  [W(141), "op:388784_FRIDGE_RUNNING_wav", 0.35, VOICE_END + FACE_LEN - W(141)],
  [W(148) - 2, "op:882930_Smoke_Detector_Low_Battery_Chirp", 0.6],
  [W(150) + 2, "op:881018_Low_Hum_UI_Click_11", 1.0],
  [VOICE_END + FACE_LEN, "op:812666_Sound_Design_Elements_Whoosh_SFX_031", 0.4],
  [VOICE_END + FACE_LEN + 25, "op:881010_Retro_UI_Click_42", 0.7],
];
const src = (n: string) => (n.startsWith("op:") ? fs(n.slice(3)) : fo(n.slice(3)));
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && SFX.map(([at, n, v, len], i) => { const a = Math.round(at); const L = len ? Math.round(len) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.25 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/onepercent/v.mp3")} /></Sequence>}
</>;

// ---------------- the film ----------------
const CAST_NAMES = ["Ty", "Kaya", "Elizabeth", "The_Boss", "Big_Vegas"];
const MODELS: Record<string, THREE.Group> = {}; let castOk = false;
export const useReady = () => {
  const [ok, setOk] = useState(!!aj && castOk); const [h] = useState(() => (aj && castOk ? null : delayRender("cast", { timeoutInMilliseconds: 240000 })));
  useEffect(() => { if (!ok) Promise.all([loadAj(), ...CAST_NAMES.map((n) => loadModel(n).then((g) => { MODELS[n] = g; })),
    new THREE.TextureLoader().loadAsync(staticFile("media/onepercent/portrait.png")).then((t) => { t.colorSpace = THREE.SRGBColorSpace; PORTRAIT = t; }).catch(() => undefined)]).then(() => {
    const hh = (g: THREE.Object3D) => { const b = new THREE.Box3().setFromObject(g); return b.max.y - b.min.y; }; const ha = hh(aj!);
    const want: Record<string, number> = { Ty: 0.95, Kaya: 0.97, Elizabeth: 1.0, The_Boss: 1.06, Big_Vegas: 1.08 };
    CAST_NAMES.forEach((n) => { MODELS[n].userData.fit = (ha / Math.max(1e-6, hh(MODELS[n]))) * (want[n] ?? 1); }); castOk = true; setOk(true); }); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
export const ShotView: React.FC<{ s: Shot & { end: number } }> = ({ s }) => <AbsoluteFill style={{ background: "#000" }}>
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 600 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={s.cam} s={s.at} e={s.end} />
    {s.set(s.at, s.end)}
    {s.cast?.map((k, i) => <Aj key={"c" + i} start={s.at} act={(g) => k.act(g, s.at)} model={MODELS[k.m]} />)}
    {s.aj && <Aj start={s.at} act={(g) => s.aj!(g, s.at)} />}
  </ThreeCanvas>
  {s.ui?.(s.at, s.end)}
  {s.flash && <Flash s={s.at} e={s.end} />}
</AbsoluteFill>;
export const OnePercent: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(4) - 2 && f < VOICE_END + 4 && <Captions />}
    <Sequence from={0} durationInFrames={W(4)} layout="none"><Hook /></Sequence>
    <Sequence from={W(6)} durationInFrames={W(7) - W(6) + 4} layout="none"><BigNum s={0} text="1%" at={0} big top={1300} /></Sequence>
    <Sequence from={VOICE_END + FACE_LEN} layout="none"><EndCard /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3], [0.7, 0], clamp), pointerEvents: "none" }} />
    <Sounds />
  </AbsoluteFill>; };
export const OnePercentSfx: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds sfxOnly /></AbsoluteFill>;
export const OnePercentVoice: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds voiceOnly /></AbsoluteFill>;

// ---------------- contact sheet: one frame from every shot ----------------
export const OP_SHEET = OP_MIDS.length;
export const OnePercentSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={-Math.round((s.at + s.end) / 2) + f} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence></AbsoluteFill></Sequence>; };

// ---------------- portrait for the banknote (render once to public/media/onepercent/portrait.png) ----------------
export const OnePercentPortrait: React.FC = () => { const ok = useReady(); if (!ok) return null;
  return <AbsoluteFill style={{ background: "#e8e4d4" }}><ThreeCanvas width={512} height={512} camera={{ fov: 22, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={{ p: [0, 3.0, 4.6], l: [0, 2.98, 0], fov: 22, hand: 0 }} s={0} e={1} />
    <color attach="background" args={["#efe9d4"]} /><hemisphereLight args={["#ffffff", "#8a7a6a", 1.6]} /><directionalLight position={[1, 3, 4]} intensity={1.6} />
    <Aj start={0} act={() => ({ clip: "mx:Neutral_Idle", t0: -20, pos: [0, 0, 0], rot: 0, face: "smile" })} />
  </ThreeCanvas></AbsoluteFill>; };
export { GiantBank };
