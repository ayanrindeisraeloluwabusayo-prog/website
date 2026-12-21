// YouTube Short (1080x1920, 24 fps): "How to Get Rid of the Rat in Your House", the owner's script word for word.
// Owner's rules: wide shots, roommate-size title on screen from frame 0 for about 1.5 s (the cover), small captions and
// tags, no end card, Voice E at 1.32 then 1.1x. The animals are code-built (rtSets.tsx).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { RT_WORDS } from "./rtWords";
import { NgRoom, YEL } from "./onePctSets";
import { Compound } from "./onePctSets2";
import { SoundRings } from "./mosqSets";
import { Critter, Kind, Pose, Table, Hole, Patches, Curtains, TVSet, Cage, ZooTruck, Zoo } from "./rtSets";
import { B } from "./lawSets";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const VO = 4;
const WD = RT_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const RT_VOICE_END = WD[WD.length - 1].end + 2;
const FACE = 40, BLACK = 10;
export const RT_FRAMES = RT_VOICE_END + FACE + BLACK;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number; bg?: string; fg?: string }> = ({ s, at, text, top = 260, bg = YEL, fg = "#111" }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: bg, color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 12, transform: "rotate(-3deg)" }}>{text}</span></div>; };
const Hearts: React.FC<{ s: number; at: number; x?: number; y?: number }> = ({ s, at, x = 540, y = 760 }) => <Live s={s} r={(g) => g < at ? null : <>{[0, 1, 2, 3].map((i) => { const t = ((g - at) / 30 + i * 0.25) % 1;
  return <div key={i} style={{ position: "absolute", left: x - 30 + 60 * Math.sin(i * 2.1 + t * 3), top: y - t * 220, fontSize: 64, color: "#e5484d", opacity: 1 - t, fontFamily: FONT }}>♥</div>; })}</>} />;

// a moving animal: from a to b over dur frames starting at t0, then a resting pose
const pet = (kind: Kind, a: V3, b: V3, t0: number, dur: number, rest: Pose = "stand", o: { hat?: boolean; glasses?: boolean; tie?: boolean; k?: number } = {}) => (g: number) => {
  const t = Math.min(1, Math.max(0, (g - t0) / Math.max(1, dur))); const moving = g >= t0 && g < t0 + dur && (a[0] !== b[0] || a[2] !== b[2]);
  const rot = Math.atan2(b[0] - a[0], b[2] - a[2]); return <Critter kind={kind} p={lerp3(a, b, t)} rot={a[0] === b[0] && a[2] === b[2] ? 0 : rot} pose={moving ? "walk" : rest} {...o} />; };
const still = (kind: Kind, p: V3, rot: number, pose: Pose, o: { hat?: boolean; glasses?: boolean; tie?: boolean; k?: number } = {}) => <Critter kind={kind} p={p} rot={rot} pose={pose} {...o} />;

// ---------------- Aj's room ----------------
const TABLE: V3 = [2.2, 0, -3.0], HOLE: V3 = [3.0, 0, -5.86], TV: V3 = [4.4, 0, -4.4], STAND: V3 = [0.6, 0, -1.6], WINDOW: V3 = [3.4, 3.4, -5.84];
const BED = { cat: [-2.2, 1.15, -3.4] as V3, rat: [-1.5, 1.15, -2.6] as V3, dog: [-1.9, 1.15, -1.6] as V3 };
const FLOOR_LIE: V3 = [1.4, 0.15, -1.0];
const ROOM = { p: [3.0, 4.4, 7.0] as V3, l: [0.2, 1.8, -2.6] as V3, p2: [2.7, 4.2, 6.2] as V3, fov: 52 };
const ROOM_T = { p: [5.4, 3.8, 3.6] as V3, l: [1.6, 1.5, -3.0] as V3, p2: [4.8, 3.7, 3.0] as V3, fov: 48 };
const ROOM_BED = { p: [3.8, 4.4, 3.6] as V3, l: [-1.2, 1.4, -2.6] as V3, p2: [3.3, 4.2, 3.0] as V3, fov: 50 };
type RoomO = { food?: number; holeBoard?: number; patches?: number; curtains?: number; tvBroken?: boolean; night?: boolean; table?: boolean; beans?: boolean };
const Room: React.FC<{ o?: RoomO; s?: number; children?: React.ReactNode }> = ({ o = {}, s = 0, children }) => <group>
  <NgRoom light={o.night ? "phone" : "on"} outside={o.night ? "dark" : "day"} fan />
  {o.table !== false && <Table p={TABLE} food={o.food ?? 1} beans={o.beans !== false} />}
  <Hole p={HOLE} board={o.holeBoard ?? 0} /><Patches n={o.patches ?? 0} /><Curtains p={WINDOW} left={o.curtains ?? 1} /><TVSet p={TV} rot={-0.7} broken={o.tvBroken} s={s} />
  {children}</group>;

// ======================================================================================
// shots
// ======================================================================================
// "You keep your food on the table to eat it later," (title on top = the cover)
add({ at: 0, set: () => <Room />, cam: { p: [4.2, 4.4, 5.4], l: [1.2, 1.8, -2.8], p2: [3.8, 4.2, 4.8], fov: 52 }, aj: seq([0.6, 0, -2.2], 1.6, [["Neutral_Idle", 0, { face: "smile" }]]) });
// "but the rat won't let it be."
add({ at: W(11), set: (s) => <Live s={s} r={(g) => <Room o={{ food: 1 - 0.4 * ramp(g, s, s + 40) }}>{still("rat", [TABLE[0] - 0.35, 1.04, TABLE[2] + 0.35], Math.PI, "eat")}</Room>} />, cam: ROOM_T,
  aj: seq([0.6, 0, -3.8], 1.2, [["Surprised", 0, { face: "shock", once: true }]]) });
// "You find the hole where the rat passed through into your room and block it."
add({ at: W(18), set: (s) => <Live s={s} r={(g) => <Room o={{ food: 0.6, holeBoard: ramp(g, W(31), W(31) + 6) }}>{g < W(24) + 20 && pet("rat", [1.8, 0, -3.2], [HOLE[0], 0, HOLE[2] + 0.1], W(22), 20)(g)}</Room>} />,
  cam: { p: [4.4, 3.2, -0.6], l: [2.4, 0.9, -5.2], p2: [4.1, 3.1, -1.1], fov: 50 }, aj: seq([1.4, 0, -4.7], 2.3, [["Neutral_Idle", 0, { face: "flat" }], ["Putting_Down", W(30) - W(18), { face: "flat", once: true }]]) });
// "Still, they find their way in."
add({ at: W(33), set: (s) => <Live s={s} r={(g) => <Room o={{ food: 0.6, holeBoard: 1 }}>{pet("rat", [3.4, 2.4, -5.7], [2.0, 1.04, -3.1], s + 2, 30, "eat")(g)}</Room>} />, cam: ROOM,
  aj: seq(STAND, 2.6, [["Shaking_Head_No", 0, { face: "flat" }]]) });
// "Rats can squeeze through a hole the size of your thumb,"
add({ at: W(39), set: (s) => <Live s={s} r={(g) => { const t = ramp(g, s + 6, s + 30); return <Room o={{ holeBoard: 1 }}><group position={[2.2, 0, -5.8]}><mesh position={[0, 0.06, 0.02]}><circleGeometry args={[0.06, 16]} /><meshBasicMaterial color="#111" /></mesh></group>
    <group position={[2.2, 0, -5.4 - 0.35 * t]} scale={[1 - 0.55 * t, 1 - 0.4 * t, 1 + 0.4 * t]}>{still("rat", [0, 0, 0], Math.PI, "walk")}</group></Room>; }} />,
  cam: { p: [1.4, 1.2, -3.2], l: [2.2, 0.3, -5.6], p2: [1.6, 1.0, -3.8], fov: 44 }, ui: (s) => <TagAt s={s} at={W(46)} text="THUMB-SIZE HOLE" /> });
// "so you decide to block every small gap in your house."
add({ at: W(50), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: Math.floor(8 * ramp(g, s + 4, W(60) + 4)) }} />} />, cam: { p: [3.2, 4.0, 4.4], l: [0.4, 2.4, -4.6], p2: [2.8, 3.9, 3.8], fov: 52 },
  aj: walk([-2.8, 0, -4.4], [3.6, 0, -4.4], 50, { face: "flat", hold: "bar" }, "Walking", "Standing_Thumbs_Up") });
// "Small wahala: the rat is already inside."
add({ at: W(61), set: () => <Room o={{ holeBoard: 1, patches: 8 }}>{still("rat", [-1.0, 1.15, -1.8], 0.8, "up")}</Room>, cam: ROOM_BED, aj: seq([1.6, 0, -2.6], -1.0, [["Stunned", 0, { face: "shock" }]]) });
// "So you buy a cat."
add({ at: W(68), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8 }}>{pet("cat", [5.4, 0, 0.6], [2.4, 0, -1.2], s, 34, "sit")(g)}</Room>} />, cam: ROOM,
  aj: walk([5.0, 0, 1.4], [1.4, 0, -1.6], 34, { face: "smile" }, "Walking", "Standing_Thumbs_Up") });
// "Unfortunately, the cat and the rat become best friends."
add({ at: W(73), set: () => <Room o={{ holeBoard: 1, patches: 8 }}>{still("cat", [1.6, 0, -2.2], -0.6, "sit")}{still("rat", [0.9, 0, -2.0], 0.9, "sit")}</Room>, cam: ROOM_T,
  aj: seq([0.0, 0, -3.6], 1.4, [["Surprised", 0, { face: "shock", once: true }]]), ui: (s) => <Hearts s={s} at={W(79)} x={430} y={900} /> });
// "They start eating together,"
add({ at: W(82), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0.5 }}>{still("cat", [TABLE[0] + 0.45, 1.04, TABLE[2] + 0.35], Math.PI, "eat")}{still("rat", [TABLE[0] - 0.35, 1.04, TABLE[2] + 0.35], Math.PI, "eat")}</Room>, cam: ROOM_T });
// "sleeping together,"
add({ at: W(86), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0.3, night: true }}>{still("cat", BED.cat, 1.2, "sleep")}{still("rat", [BED.cat[0] + 0.35, 1.15, BED.cat[2] + 0.4], 1.6, "sleep")}</Room>, cam: ROOM_BED });
// "and sharing your food."
add({ at: W(88), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 0.3 - 0.25 * ramp(g, s, s + 30) }}>{still("cat", [TABLE[0] + 0.45, 1.04, TABLE[2] + 0.35], Math.PI, "eat")}{still("rat", [TABLE[0] - 0.35, 1.04, TABLE[2] + 0.35], Math.PI, "eat")}</Room>} />, cam: ROOM,
  aj: seq(STAND, 2.4, [["Sad_Idle", 0, { face: "sad" }]]) });
// "So you buy a dog to deal with the cat and rat."
add({ at: W(92), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 0.05 }}>{pet("dog", [5.4, 0, 0.8], [2.6, 0, -0.8], s, 30, "stand")(g)}{still("cat", [1.2, 0, -3.0], 0.4, "sit")}{still("rat", [0.6, 0, -2.8], 0.6, "sit")}</Room>} />, cam: ROOM,
  aj: seq([0.0, 0, -0.6], 2.9, [["Neutral_Idle", 0, { face: "smile" }], ["Pointing", 24, { face: "talk" }]]) });
// "But the dog joins them."
add({ at: W(104), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0.05 }}>{still("dog", [1.9, 0, -2.4], -0.8, "sit")}{still("cat", [1.2, 0, -3.0], 0.4, "sit")}{still("rat", [0.6, 0, -2.8], 0.6, "sit")}</Room>, cam: ROOM_T,
  ui: (s) => <Hearts s={s} at={s + 6} x={520} y={950} /> });
// "Now all three of them are sharing your bed."
add({ at: W(109), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0, night: true }}>{still("cat", BED.cat, 1.2, "sleep")}{still("rat", BED.rat, 1.6, "sleep")}{still("dog", BED.dog, 1.4, "sleep")}</Room>, cam: ROOM_BED });
// "They own your room while they left you sleeping on the floor."
add({ at: W(118), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0, night: true }}>{still("cat", BED.cat, 1.2, "sleep")}{still("rat", BED.rat, 1.6, "sleep")}{still("dog", BED.dog, 1.4, "sleep")}</Room>, cam: ROOM,
  aj: seq(FLOOR_LIE, Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "sad" }]]) });
// "At this point, you decide you need something bigger."
add({ at: W(130), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 1 }}>{still("cat", [1.2, 0, -3.0], 0.4, "sit")}{still("rat", [0.6, 0, -2.8], 0.6, "sit")}{still("dog", [1.9, 0, -2.4], -0.8, "sit")}</Room>, cam: ROOM,
  aj: seq([0.0, 0, -0.8], 2.6, [["Thinking", 0, { face: "flat" }]]) });
// "So you buy a lion."
add({ at: W(139), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 1 }}>{pet("lion", [5.6, 0, 1.6], [2.4, 0, -2.4], s, 36, "stand")(g)}</Room>} />, cam: ROOM,
  aj: seq([0.4, 0, -1.4], 1.2, [["Victory", 0, { face: "smile", once: true }]]) });
// "The lion eats your rice, your beans, your curtains"
add({ at: W(144), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 1 - ramp(g, W(146), W(151)), curtains: 1 - ramp(g, W(151), W(153) + 6) }}>
    {g < W(151) ? still("lion", [TABLE[0], 0, TABLE[2] + 1.5], Math.PI, "eat") : still("lion", [WINDOW[0], 0, -4.0], Math.PI, "eat")}</Room>} />, cam: ROOM });
// "and somehow destroys your television,"
add({ at: W(153), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 0, curtains: 0, tvBroken: g >= W(156) }}>{still("lion", [TV[0] - 1.9, 0, TV[2] + 0.8], -2.4 + 0.3 * Math.sin(g / 4), g >= W(156) ? "sit" : "stand")}</Room>} />,
  cam: { p: [1.0, 5.2, 2.6], l: [3.8, 1.2, -4.2], p2: [1.3, 5.0, 2.1], fov: 50 } });
// "but refuses to touch the rat, cat, and the dog."
add({ at: W(158), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 0, curtains: 0, tvBroken: true }}>{still("lion", [2.8, 0, -2.4], -2.6, "sit")}
    {still("rat", [1.0, 0, -1.2], 2.4, "sit")}{still("cat", [0.6, 0, -1.8], 2.0, "sit")}{still("dog", [1.4, 0, -0.6], 2.6, "sit")}</Room>, cam: ROOM });
// "Instead, the lion starts following the rat around like a bodyguard."
add({ at: W(168), set: (s) => <Live s={s} r={(g) => <><Compound table={false} gens={0} />{pet("rat", [-6, 0, 1.5], [5, 0, 1.5], s, 70, "stand", { glasses: true })(g)}{pet("lion", [-8.6, 0, 1.5], [2.4, 0, 1.5], s, 70, "stand", { glasses: true })(g)}</>} />,
  cam: { p: [0.5, 4.2, 13], l: [0, 1.8, 0], p2: [0.4, 4.0, 12], fov: 50 }, ui: (s) => <TagAt s={s} at={W(178)} text="BODYGUARD" /> });
// "Your neighbours finally get tired of the noise and call the zoo."
add({ at: W(179), set: (s) => <><Compound table={false} gens={0} /><SoundRings p={[0, 3, -8]} s={s} /></>, cam: { p: [0.5, 4.4, 14], l: [0, 2.4, -2], p2: [0.4, 4.2, 13], fov: 50 },
  cast: [c("Kaya", seq([-1.6, 0, 3.0], Math.PI, [["Talking_Phone_Pacing", 0, { face: "talk", phoneEar: true }]])), c("Elizabeth", seq([1.4, 0, 3.4], Math.PI, [["Pointing", 0, { face: "talk" }]])),
    c("Ty", seq([3.4, 0, 2.6], Math.PI * 0.9, [["Shaking_Head_No", 0, { face: "flat" }]]))] });
// "The zoo sends a truck and takes everything: the cat, the dog, the lion, and of course, the rat."
const INTO: [Kind, number][] = [["cat", 200], ["dog", 202], ["lion", 204], ["rat", 209]];
add({ at: W(191), set: (s) => <Live s={s} r={(g) => { const drive = ramp(g, W(209) + 14, W(210) + 6); return <><Compound table={false} gens={0} />
    <group position={[14 * drive, 0, 0]}><ZooTruck p={[3.6, 0, 1.0]} rot={Math.PI / 2} /><Cage p={[1.0, 0.9, 1.0]} w={2.4} d={2.0} h={1.8} />
      {INTO.map(([k, wi], i) => g >= W(wi) ? still(k, [0.2 + i * 0.5, 1.06, 1.0], Math.PI / 2, "sit", { k: k === "lion" ? 0.55 : 1 }) : null)}</group>
    {INTO.map(([k, wi], i) => g < W(wi) ? still(k, [-3.6 + i * 0.9, 0, 2.6], Math.PI / 2, "sit", { k: k === "lion" ? 0.8 : 1 }) : null)}</>; }} />,
  cam: { p: [0.4, 4.4, 12], l: [0, 1.6, 1.0], p2: [0.3, 4.2, 11], fov: 50 }, cast: [c("The_Boss", seq([-1.2, 0, 3.4], Math.PI * 0.6, [["Pointing", 0, { face: "talk", hat: "police" }]]))] });
// "Peace at last."
add({ at: W(210), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 1, curtains: 1 }} />, cam: ROOM, aj: seq(STAND, 0.9, [["Relieved_Sigh", 0, { face: "smile", once: true }]]) });
// "You clean your house, replace your furniture,"
add({ at: W(213), set: (s) => <Live s={s} r={(g) => <Room o={{ holeBoard: 1, patches: 8, food: 1, curtains: 1, table: g >= W(219) }} />} />, cam: ROOM,
  aj: seq([2.4, 0, -1.4], Math.PI * 0.8, [["Picking_Up", 0, { face: "flat", once: true }], ["Putting_Down", W(217) - W(213), { face: "smile", once: true }]]), ui: (s) => <TagAt s={s} at={W(219)} text="NEW FURNITURE" /> });
// "and finally enjoy a quiet night."
add({ at: W(220), set: () => <Room o={{ holeBoard: 1, patches: 8, food: 1, night: true }} />, cam: ROOM_BED, aj: seq([-1.8, 1.2, -2.9], Math.PI * 1.5, [["Sleeping_Idle", -20, { face: "smile" }]]) });
// "On Sunday, you decide to visit the zoo to see how your former roommates are doing."
add({ at: W(226), set: () => <Zoo />, cam: { p: [2.6, 4.2, 16], l: [0, 3.0, -2], p2: [2.2, 4.0, 14], fov: 50 }, aj: walk([0.4, 0, 12], [0.4, 0, 4], 70, { face: "smile" }, "Walking", "Neutral_Idle"),
  ui: (s) => <TagAt s={s} at={W(227)} text="SUNDAY" /> });
// "There's a brand-new sign at the entrance."
add({ at: W(242), set: () => <Zoo />, cam: { p: [1.4, 3.4, 9], l: [0, 4.6, -4], p2: [1.2, 3.6, 7.6], fov: 48 }, aj: seq([0.4, 0, 3.4], Math.PI, [["Neutral_Idle", 0, { face: "flat" }]]) });
// "Zoo manager: Mr. Rat."
add({ at: W(250), set: () => <Zoo />, cam: { p: [0, 5.0, 4.6], l: [0, 5.3, -4], p2: [0, 5.1, 3.4], fov: 46 } });
// "Before you can process what you're seeing, the rat spots you, points at you, and starts squeaking."
const PODIUM: V3 = [1.6, 0, -2.6];
const ratBoss = (pose: Pose) => <><B p={[PODIUM[0], 0.4, PODIUM[2]]} s={[0.9, 0.8, 0.9]} c="#2f7a3a" />{still("rat", [PODIUM[0], 0.8, PODIUM[2]], -0.4, pose, { hat: true, tie: true, k: 1.4 })}{still("lion", [3.4, 0, -3.0], -0.6, "sit", { glasses: true })}</>;
add({ at: W(254), set: (s) => <Live s={s} r={(g) => <Zoo>{ratBoss(g >= W(265) ? "point" : "up")}{g >= W(269) && <SoundRings p={[PODIUM[0], 0, PODIUM[2]]} s={s} n={3} />}</Zoo>} />,
  cam: { p: [3.0, 4.0, 8.4], l: [0.4, 1.4, -0.8], p2: [2.8, 3.9, 7.6], fov: 50 }, aj: seq([-1.0, 0, 0.6], 2.6, [["Neutral_Idle", 0, { face: "flat" }], ["Surprised", W(263) - W(254), { face: "shock", once: true }]]) });
// "The guards immediately surround you."
add({ at: W(271), set: () => <Zoo>{ratBoss("point")}</Zoo>, cam: { p: [-1.0, 4.4, 9.0], l: [0, 1.8, 0.6], p2: [-0.8, 4.2, 8.0], fov: 50 },
  aj: seq([-1.0, 0, 0.6], 2.6, [["Terrified", 0, { face: "shock" }]]),
  cast: [c("Ty", walk([-5, 0, 3], [-1.8, 0, 1.8], 24, { face: "flat", hat: "police" }, "Running", "Neutral_Idle")), c("The_Boss", walk([4, 0, 4], [0.6, 0, 2.6], 24, { face: "flat", hat: "police" }, "Running", "Neutral_Idle")),
    c("Big_Vegas", walk([-4, 0, -1], [-1.6, 0, 0.2], 24, { face: "flat", hat: "police" }, "Running", "Neutral_Idle"))] });
// "Apparently, the rat has reported you for animal cruelty."
add({ at: W(276), set: () => <Zoo>{ratBoss("up")}</Zoo>, cam: { p: [3.0, 4.0, 8.4], l: [0.4, 1.4, -0.8], p2: [2.8, 3.9, 7.6], fov: 50 },
  aj: seq([-1.0, 0, 0.6], 2.6, [["Shaking_Head_No", 0, { face: "shock" }]]),
  ui: (s) => <Live s={s} r={(g) => g < W(280) ? null : <div style={{ position: "absolute", right: 70, top: 260, width: 360, background: "#fff", borderRadius: 16, padding: "16px 20px", fontFamily: FONT, boxShadow: "0 20px 40px rgba(0,0,0,0.35)", ...pop(g - W(280), 0, 7) }}>
    <div style={{ fontSize: 20, color: "#777" }}>OFFICIAL REPORT</div><div style={{ fontSize: 34, fontWeight: 900, color: "#c8202a", lineHeight: 1.1 }}>ANIMAL CRUELTY</div><div style={{ fontSize: 20, color: "#333", marginTop: 6 }}>Signed: Mr Rat, Zoo Manager</div></div>} /> });
// "And just like that, you're the newest attraction at the zoo."
const visitors: CastM[] = [c("Kaya", seq([-2.8, 0, 4.6], Math.PI, [["Pointing", 0, { face: "smile" }]])), c("Elizabeth", seq([2.8, 0, 4.8], Math.PI, [["Clapping", 0, { face: "smile" }]]))];
add({ at: W(285), set: () => <Zoo><Cage p={[0, 0, 1.2]} sign="HUMAN (LAGOS)" /></Zoo>, cam: { p: [2.6, 4.6, 11], l: [0, 2.0, 1.2], p2: [2.2, 4.4, 10], fov: 50 },
  aj: seq([0, 0.16, 1.0], 0, [["Sad_Idle", 0, { face: "sad" }]]), cast: visitors, ui: (s) => <TagAt s={s} at={W(291)} text="NEWEST ATTRACTION" /> });
// "The rat lock you up." then a silent beat, then black (no end card)
add({ at: W(296), set: (s) => <Live s={s} r={(g) => <Zoo><Cage p={[0, 0, 1.2]} sign="HUMAN (LAGOS)" door={g >= W(298) ? 1 : 0} />
    {pet("rat", [1.4, 0, 3.2], [3.6, 0, 6.5], W(299) + 6, 40, "stand", { hat: true, tie: true, k: 1.4 })(g)}{pet("lion", [2.8, 0, 3.6], [5.0, 0, 7.0], W(299) + 6, 40, "stand", { glasses: true })(g)}</Zoo>} />,
  cam: { p: [1.4, 3.6, 8.6], l: [0.4, 2.0, 1.4], p2: [1.2, 3.5, 7.6], fov: 50 }, aj: seq([0, 0.16, 1.0], 0, [["Defeated", 0, { face: "sad", once: true }]]) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : RT_FRAMES }));

// ---------------- captions (the owner's spellings) ----------------
const SHOW: Record<number, string> = { 22: "were", 179: "Your", 180: "neighbours", 210: "Peace,", 250: "ZOO", 251: "MANAGER:", 252: "MR", 253: "RAT." };
const KEY = /^(food|table|rat|rats|hole|block|thumb|gap|wahala|inside|cat|friends|eating|sleeping|food|dog|bed|floor|bigger|lion|rice|beans|curtains|television|bodyguard|neighbours|noise|zoo|truck|peace|quiet|sunday|sign|manager|squeaking|guards|cruelty|attraction|lock)/i;
const GROUPS = (() => { const o: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < WD.length; i++) { const n = i - a + 1; if (/[.,:?!]$/.test(WD[i].w) || n >= 3) { o.push({ a, b: i }); a = i + 1; } }
  if (a < WD.length) o.push({ a, b: WD.length - 1 }); return o; })();
const Captions: React.FC = () => { const f = useCurrentFrame();
  const k = GROUPS.findIndex((x, j) => f >= WD[x.a].at - 2 && f < (GROUPS[j + 1] ? WD[GROUPS[j + 1].a].at - 2 : WD[x.b].end + 10)); if (k < 0) return null;
  const g = GROUPS[k]; if (f > WD[g.b].end + 14) return null; const st = WD[g.a].at - 2;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textTransform: "uppercase", letterSpacing: 1,
    transform: `translateY(${interpolate(f, [st, st + 4], [10, 0], clamp)}px)`, opacity: interpolate(f, [st, st + 3], [0, 1], clamp) } as React.CSSProperties}>
    {WD.slice(g.a, g.b + 1).map((x, j) => { const i = g.a + j; const show = SHOW[i] !== undefined ? SHOW[i] : x.w.replace(/^neighbor/i, "neighbour");
      return show ? <span key={j} style={{ color: KEY.test(show) ? YEL : "#fff" }}>{show} </span> : null; })}</div>; };

// ---------------- the title (the cover): roommate size, on screen from frame 0, about 1.5 s ----------------
const HOOK_END = 40;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,22,0.6) 0%, rgba(8,12,22,0.45) 22%, rgba(8,12,22,0) 34%)" }} />
    <div style={{ position: "relative", textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46 }}>HOW TO GET RID OF</div>
      <div style={{ fontSize: 72, color: YEL }}>THE RAT</div>
      <div style={{ fontSize: 46 }}>IN YOUR HOUSE</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
export const RT_SFX: Sfx[] = [
  [W(11), "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.7], [W(11) + 10, "rm:718593_Crispy_bite", 0.6], [W(31), "op:113152_hits_bathroomStomp1_wav", 0.6], [W(33) + 8, "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.6], [W(39) + 10, "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [W(50) + 6 + i * 5, "op:113152_hits_bathroomStomp1_wav", 0.35] as Sfx), [W(61), "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.7],
  [W(68) + 4, "rt:262306_Cat_Twit1_wav", 0.7], [W(79), "op:879797_Shine_Chime", 0.5], [W(82), "rm:718593_Crispy_bite", 0.6], [W(86), "sz:691898_snoring", 0.4, W(88) - W(86)], [W(88) + 4, "rm:718593_Crispy_bite", 0.6],
  [W(92) + 4, "rt:396307_Dog_play_WAV", 0.7], [W(104) + 6, "op:879797_Shine_Chime", 0.5], [W(109), "sz:691898_snoring", 0.5, W(130) - W(109)],
  [W(139) + 6, "rt:675443_S01_09_Short_lion_roars_wav", 0.8], [W(146), "rm:718593_Crispy_bite", 0.6], [W(149), "rm:718593_Crispy_bite", 0.6], [W(151), "fs:494789_Jacket_Cloth_Rustle_3", 0.6],
  [W(156), "fs:848312_Glass_Smash", 0.6], [W(156) + 2, "op:881277_Short_Circuit", 0.6], [W(168), "fs:384878_Right_Gravel_Footstep_4", 0.3], [W(179), "op:867051_Medium_Crowd_Walla", 0.4, W(191) - W(179)],
  [W(191), "fs:176215_TRANSPORTATION_CAR_PASS_BY_01_wav", 0.5], ...INTO.map(([, wi]) => [W(wi), "op:584439_Bag_Drop_Hard_Surface_2", 0.4] as Sfx), [W(209) + 14, "op:222804_engine_idle_wav", 0.4, 30],
  [W(210), "fs:817016_Morning_Birds_from_Balcony", 0.4, W(220) - W(210)], [W(220), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.3, W(226) - W(220)],
  [W(226), "fs:689573_Birds_in_the_forest_2_wav", 0.35, W(254) - W(226)], [W(250), "op:879797_Shine_Chime", 0.4], [W(265), "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.8], [W(269), "rt:800274_Mouse_Rodent_Squeak_Whistle", 0.8],
  [W(271), "fs:571952_Footsteps_Gravel_Dirt_4", 0.5], [W(280), "bf:470710_traditional_stamp_wav", 0.7], [W(285), "op:777709_Synced_applause_edited_1", 0.35, 40],
  [W(298), "rm:683954_Metallic_Gate_Sounds", 0.7], [W(299) + 10, "op:825292_Fail_Jingle_Party_Horn", 0.5],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ sfxOnly?: boolean; voiceOnly?: boolean }> = ({ sfxOnly, voiceOnly }) => <>
  {!voiceOnly && RT_SFX.filter(([, , v]) => v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(L0) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} layout="none"><Audio src={staticFile("media/rat/v.mp3")} /></Sequence>}
</>;
const Music: React.FC = () => <Sequence from={0} durationInFrames={RT_FRAMES} layout="none"><Audio src={staticFile("music/dundun.mp3")} loop
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, RT_FRAMES - 16, RT_FRAMES], [0, 1, 1, 0], clamp)} /></Sequence>;

// ---------------- compositions ----------------
export const RatShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f < RT_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [RT_FRAMES - BLACK - 6, RT_FRAMES - BLACK], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds /><Music />
  </AbsoluteFill>; };
export const RatSfx: React.FC = () => <AbsoluteFill><Sounds sfxOnly /></AbsoluteFill>;
export const RatVoice: React.FC = () => <AbsoluteFill><Sounds voiceOnly /></AbsoluteFill>;
export const RatMusic: React.FC = () => <AbsoluteFill><Music /></AbsoluteFill>;
export const RT_SHEET = SHOTS.length;
export const RatSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
