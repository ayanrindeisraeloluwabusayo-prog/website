// YouTube Short (1080x1920, 24 fps): "How to Escape Your Neighbour's Generator Noise", the owner's own script word for word.
// Same look as the approved Shorts: wide shots, small captions, Voice E 1.1x, the owner's dun-dun track. Preview first.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./cards";
import { NB_WORDS } from "./nbWords";
import { NgRoom, NightStreet, YEL } from "./onePctSets";
import { Generator } from "./onePctSets2";
import { SoundRings } from "./mosqSets";
import { Mansion, Sweat, Heat, Toilet, Village, Suya, Farm, Lighthouse } from "./nbSets";
import { Mattress } from "./mosqSets";
import { Sea, Island, Ship } from "./lawSets2";
import { Shot, ShotView, useReady, seq, walk, pop, ActFn, CastM, EndCard } from "./OnePercent";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1e-6, b - a));
const lin = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const VO = 4;
const WD = NB_WORDS.map(([w, s, e]) => ({ w, at: Math.round(s) + VO, end: Math.round(e) + VO }));
const W = (i: number) => WD[i].at;
export const NB_TEST = WD[55].end + 16;

const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const TagAt: React.FC<{ s: number; at: number; text: string; top?: number }> = ({ s, at, text, top = 260 }) => { const f = useCurrentFrame() + s - at; if (f < 0) return null;
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", ...pop(f, 0, 7) }}><span style={{ display: "inline-block", background: YEL, color: "#111", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "10px 30px", borderRadius: 14, transform: "rotate(-3deg)" }}>{text}</span></div>; };

// Aj's small house is the one at x -7 (lit index 6); the rich neighbour's mansion stands at x 4.5
const GEN_A: V3 = [-1.9, 0, -6.6];   // between the houses, by Aj's wall
const GEN_B: V3 = [-4.4, 0, -7.0];   // right under Aj's front window
const RICH = (g: number, s: number, gen: V3 = GEN_A, rings = true) => <>
  <NightStreet bank={false} litAt={() => 0} />
  <Mansion x={4.5} z={-11.2} />
  <Generator p={gen} rot={0.2} on s={s} />{rings && <SoundRings p={gen} s={s} n={5} />}
  <pointLight position={[-6, 4, -3]} intensity={6} distance={12} color="#b8c8ff" /></>;
const SIT: V3 = [-0.2, 0.95, -1.4];
const AJ_HEAD: V3 = [0.05, 3.35, -1.25];

// "No light for seven days," — the whole street dark; only the mansion glows
add({ at: 0, set: (s) => <Live s={s} r={(g) => RICH(g, s)} />, cam: { p: [-1.5, 5.2, 8.5], l: [-1.0, 4.2, -11], p2: [-1.4, 5.0, 7.0], fov: 56 }, ui: (s) => <TagAt s={s} at={W(3)} text="DAY 7. NO LIGHT." top={560} /> });
// "your rich neighbor has been oning generator every day,"
add({ at: W(5), set: (s) => <Live s={s} r={(g) => RICH(g, s)} />, cam: { p: [3.0, 6.6, 4.0], l: [0.0, 1.6, -6.4], p2: [2.6, 6.3, 3.2], fov: 48 },
  cast: [c("The_Boss", seq([0.9, 0, -5.4], -0.9, [["Happy_Idle", 0, { face: "smile" }]]))] });
// "while you are melting at room temperature,"
add({ at: W(14), set: (s) => <><NgRoom light="phone" fan={false} /><Sweat p={AJ_HEAD} s={s} /><Heat c={[0, 0.5, -1.5]} s={s} /></>, cam: { p: [4.8, 4.4, 5.4], l: [-0.4, 2.2, -1.6], p2: [4.2, 4.2, 4.6], fov: 46 },
  aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "sad" }]]) });
// "but the noise of the generator is making you wet, because is close to your room."
add({ at: W(21), set: (s) => <Live s={s} r={(g) => RICH(g, s)} />, cam: { p: [0.2, 5.2, 3.4], l: [-3.0, 2.2, -8.0], p2: [-0.2, 5.0, 2.6], fov: 48 } });
add({ at: W(28), set: (s) => <><NgRoom light="phone" fan={false} /><Sweat p={AJ_HEAD} s={s} n={12} /><Heat c={[0, 0.5, -1.5]} s={s} /><SoundRings p={[3.4, 1.2, -7.4]} s={s} n={5} /></>,
  cam: { p: [2.8, 3.6, 2.6], l: [-0.1, 2.7, -1.4], p2: [2.4, 3.5, 2.0], fov: 44 }, aj: seq(SIT, 0.9, [["Sitting_Idle", -30, { face: "shock" }]]) });
// "So you ask your neighbour to move his generator back."
add({ at: W(37), set: (s) => <Live s={s} r={(g) => RICH(g, s)} />, cam: { p: [0.4, 3.4, 5.6], l: [0.2, 2.4, -3.6], p2: [0.4, 3.3, 4.6], fov: 46 },
  aj: seq([-1.3, 0, -3.4], 1.45, [["Pointing", 0, { face: "talk" }]]), cast: [c("The_Boss", seq([1.3, 0, -3.6], -1.5, [["Acknowledging", 0, { face: "smile" }]]))] });
// "Small wahala:" — he smiles and nods... a bit too happily
add({ at: W(47), set: (s) => <Live s={s} r={(g) => RICH(g, s)} />, cam: { p: [-0.6, 3.2, -0.6], l: [1.3, 2.8, -3.6], fov: 40, hand: 0.006 },
  cast: [c("The_Boss", seq([1.3, 0, -3.6], -1.5, [["Head_Nod_Yes", 0, { face: "smile" }]]))] });
// "he moves it right under your window."
add({ at: W(49), set: (s) => <Live s={s} r={(g) => RICH(g, s, lin(GEN_A, GEN_B, ramp(g, s + 2, W(53))))} />, cam: { p: [-0.6, 6.8, 1.8], l: [-3.2, 1.2, -6.8], p2: [-1.0, 6.5, 1.2], fov: 48 },
  cast: [c("The_Boss", (g, s) => { const p = lin(GEN_A, GEN_B, ramp(g, s + 2, W(53))); return { ...seq([p[0] + 1.3, 0, p[2] + 0.3], -1.75, [["Push", 0, { face: "smile" }]])(g, s) }; })] });
add({ at: W(53), set: (s) => <Live s={s} r={(g) => <>{RICH(g, s, GEN_B)}<SoundRings p={[GEN_B[0], 0.4, GEN_B[2]]} s={s + 15} n={6} /></>} />, cam: { p: [-4.4, 2.6, -2.0], l: [-4.4, 2.4, -8.0], p2: [-4.4, 2.6, -2.8], fov: 46 } });

// ===================== the rest of the owner's script =====================
const MAT_A: V3 = [2.2, 0.14, 1.0], MAT_B: V3 = [-4.6, 0.14, 1.6];
const roomRings = (s: number) => <SoundRings p={[3.4, 1.0, -5.6]} s={s} n={6} />;
// "So you move your bed to the other side of the room,"
add({ at: W(56), set: (s) => <Live s={s} r={(g) => { const p = lin(MAT_A, MAT_B, ramp(g, s + 4, W(68) - 4)); return <><NgRoom light="phone" fan={false} /><Mattress p={p} rot={0} />{roomRings(s)}</>; }} />,
  cam: { p: [5.6, 5.0, 7.4], l: [-0.8, 0.9, 0.4], p2: [5.0, 4.8, 6.6], fov: 52 },
  aj: (g, s) => { const p = lin(MAT_A, MAT_B, ramp(g, s + 4, W(68) - 4)); return seq([p[0] + 1.45, 0, p[2]], -Math.PI / 2, [["Push", 0, { face: "flat" }]])(g, s); } });
// "the noise is still getting to you."
add({ at: W(68), set: (s) => <><NgRoom light="phone" fan={false} /><Mattress p={MAT_B} rot={0} />{roomRings(s)}<Sweat p={[-4.6, 1.2, 0.2]} s={s} /></>,
  cam: { p: [-1.0, 4.0, 5.4], l: [-4.4, 0.8, 1.0], p2: [-1.4, 3.8, 4.6], fov: 48 }, aj: seq([-4.6, 0.35, 1.8], Math.PI, [["Sleeping_Idle", -20, { face: "shock" }]]) });
// "Then to the toilet you still can't get rid of the noise."
const TOILET_SIT: V3 = [0, 0.82, -1.45];
add({ at: W(75), set: (s) => <><Toilet /><SoundRings p={[1.2, 3.4, -3.2]} s={s} n={5} /></>, cam: { p: [1.6, 3.4, 4.2], l: [0, 1.9, -1.4], p2: [1.4, 3.3, 3.4], fov: 52 },
  aj: seq(TOILET_SIT, 0, [["Sitting_Idle", -20, { face: "flat" }]]) });
add({ at: W(81), set: (s) => <><Toilet /><SoundRings p={[1.2, 3.4, -3.2]} s={s} n={6} /><Sweat p={[0.1, 3.05, -1.3]} s={s} /></>, cam: { p: [1.0, 2.9, 2.0], l: [0, 2.6, -1.4], p2: [0.8, 2.85, 1.5], fov: 46 },
  aj: seq(TOILET_SIT, 0, [["Sitting_Idle", -20, { face: "shock" }]]) });
// "Then you move out completely, to a quiet village so you can beat your meat in peace."
add({ at: W(87), set: (s) => <Live s={s} r={(g) => RICH(g, s, GEN_B)} />, cam: { p: [-7, 3.6, 9.5], l: [-7, 2.3, -2], p2: [-7, 3.5, 8.6], fov: 48 },
  aj: walk([-7, 0, -4.6], [-7, 0, 4.0], 60, { pack: true, face: "flat" }, "Walking", "Neutral_Idle") });
add({ at: W(92), set: () => <Village />, cam: { p: [5, 4.2, 20], l: [-1, 2.2, 2], p2: [4, 4.0, 17], fov: 50 },
  aj: walk([8, 0, 10], [0, 0, 4], 70, { pack: true, face: "smile" }, "Walking", "Happy_Idle") });
add({ at: W(96), set: () => <Village><Suya p={[1.6, 0, 3.4]} /></Village>, cam: { p: [-0.6, 3.4, 10.8], l: [0.6, 2.0, 3.2], p2: [-0.4, 3.3, 9.8], fov: 46 },
  aj: seq([0, 0, 3.6], 1.2, [["Happy_Idle", 0, { face: "smile" }]]) });
// "The village is so peaceful that everyone wants to live there."
const ARRIVE: [string, V3, V3][] = [["Ty", [9, 0, 4], [3, 0, 4.5]], ["Kaya", [11, 0, 1], [5, 0, 1.6]], ["Elizabeth", [12, 0, 6.5], [6.5, 0, 6.4]], ["Big_Vegas", [14, 0, 2.5], [8, 0, 3]], ["The_Boss", [15, 0, 5], [9, 0, 5]]];
add({ at: W(104), set: () => <Village />, cam: { p: [-2, 5, 19], l: [4, 2.2, 3], p2: [-1.4, 4.6, 17], fov: 52 },
  aj: seq([-1.0, 0, 3.6], 1.3, [["Neutral_Idle", 0, { face: "flat" }]]), cast: ARRIVE.map(([m, a, b]) => c(m, walk(a, b, 60, { pack: true, face: "smile" }, "Walking", "Neutral_Idle"))) });
// "So the city builds roads, shops and a big estate."
add({ at: W(115), set: (s) => <Live s={s} r={(g) => <Village grow={ramp(g, s + 2, W(125) - 2)} />} />, cam: { p: [0, 20, 42], l: [0, 3, -6], p2: [0, 24, 46], fov: 50, hand: 0.03 } });
// "now every new house in that village own a generator."
add({ at: W(125), set: (s) => <Village grow={1} gens s={s} />, cam: { p: [-2, 4.4, 13], l: [-10, 2.4, -5], p2: [-2.4, 4.2, 11.4], fov: 50 },
  aj: seq([-6, 0, 2.6], -0.4, [["Surprised", -2, { face: "shock", once: true, pack: true }]]) });
// "So you move to a farm the noise is still getting to you,"
add({ at: W(135), set: (s) => <Farm s={s} />, cam: { p: [6, 3.8, 10], l: [0, 2.0, -2], p2: [5, 3.6, 8.6], fov: 50 }, aj: walk([4, 0, 4], [0, 0, -1], 40, { pack: true, face: "smile" }, "Walking", "Neutral_Idle") });
add({ at: W(141), set: (s) => <Farm s={s} />, cam: { p: [1.8, 3.2, 3.6], l: [-8, 2.2, -20], p2: [1.4, 3.1, 2.8], fov: 48 }, aj: seq([0, 0, -1], -2.7, [["Shaking_Head_No", 0, { face: "flat", pack: true }]]) });
// "then an island,"
add({ at: W(148), set: (s) => <><Sea /><Island /><SoundRings p={[60, -1, -40]} s={s} n={4} /></>, cam: { p: [18, 9, 34], l: [1, 3, 4], p2: [16, 8.4, 31], fov: 46 },
  aj: seq([1, 2.2, 6.6], 0.7, [["Neutral_Idle", 0, { face: "flat", pack: true }]]) });
// "then a lighthouse in the middle of the sea."
const LH: V3 = [0, 0, 0];
add({ at: W(151), set: () => <><Sea dusk /><Lighthouse p={LH} /></>, cam: { p: [26, 9, 40], l: [0, 7, 0], p2: [23, 9, 36], fov: 46 } });
// "Finally. Silence."
const BAL: V3 = [0, 13.45, 1.6];
add({ at: W(160), set: () => <><Sea dusk /><Lighthouse p={LH} /></>, cam: { p: [3.2, 15.2, 10.5], l: [0, 15.0, 1.4], p2: [2.9, 15.1, 9.4], fov: 46 }, aj: seq(BAL, 0.2, [["Relieved_Sigh", 0, { face: "smile" }]]) });
add({ at: W(161), set: () => <><Sea dusk /><Lighthouse p={LH} beam /></>, cam: { p: [32, 8, 44], l: [0, 9, 0], p2: [29, 8, 40], fov: 46, hand: 0.004 } });
// "then a ship drops anchor next to you."
const SHIP_AT: V3 = [13, 0, 2];
add({ at: W(162), set: (s) => <Live s={s} r={(g) => { const t = ramp(g, s, s + 26); return <><Sea dusk /><Lighthouse p={LH} beam /><Ship p={[SHIP_AT[0] + 50 * (1 - t), 0, SHIP_AT[2]]} rot={Math.PI / 2} />
    {g > s + 28 && <mesh position={[SHIP_AT[0] - 3.4, 0.3 + 2.5 * Math.max(0, 1 - (g - s - 28) / 10), SHIP_AT[2]]}><torusGeometry args={[0.6, 0.15, 6, 12, Math.PI]} /><meshStandardMaterial color="#3a3e46" metalness={0.6} /></mesh>}</>; }} />,
  cam: { p: [-8, 12, 30], l: [12, 4, 2], p2: [-6, 11, 27], fov: 48 } });
// "It's your neighbour. He bought a boat. With a generator."
const DECK = (x: number, z: number): V3 => [SHIP_AT[0] + x, 2.6, SHIP_AT[2] + z];
const BOAT = (s: number, genOn: boolean) => <><Sea dusk /><Lighthouse p={LH} beam /><Ship p={SHIP_AT} rot={Math.PI / 2} /><Generator p={DECK(5, -1)} rot={-1.2} on={genOn} s={s} />{genOn && <SoundRings p={DECK(5, -1)} s={s} n={6} />}
  <pointLight position={[SHIP_AT[0] - 2, 7, SHIP_AT[2] + 5]} intensity={30} distance={18} color="#ffd8a0" /></>;
add({ at: W(170), set: (s) => BOAT(s, false), cam: { p: [14, 5.4, 13], l: [15, 4.0, 3.6], p2: [14.2, 5.2, 12], fov: 46 },
  cast: [c("The_Boss", seq(DECK(2, 1.8), 0.2, [["Waving", 0, { face: "smile" }]]))] });
add({ at: W(173), set: (s) => BOAT(s, false), cam: { p: [6, 9, 26], l: [SHIP_AT[0], 3, SHIP_AT[2]], p2: [7, 8.4, 23], fov: 46 },
  cast: [c("The_Boss", seq(DECK(2, 1.8), 0.2, [["Victory", 0, { face: "smile", once: true }]]))], ui: (s) => <TagAt s={s} at={s + 6} text="HIS NEW BOAT" /> });
add({ at: W(177), set: (s) => <Live s={s} r={(g) => BOAT(s, g >= W(178))} />, cam: { p: [SHIP_AT[0] + 3, 5.8, SHIP_AT[2] + 9.5], l: DECK(4, 0), p2: [SHIP_AT[0] + 3.2, 5.6, SHIP_AT[2] + 8.6], fov: 46 },
  cast: [c("The_Boss", seq(DECK(3, 1.6), 0.4, [["Standing_Thumbs_Up", 0, { face: "smile" }]]))] });
// the silent face: Aj on the balcony
export const NB_VOICE_END = WD[WD.length - 1].end + 2;
add({ at: NB_VOICE_END, set: (s) => <>{BOAT(s, true)}</>, cam: { p: [2.6, 15.1, 7.6], l: [0, 14.95, 1.4], p2: [2.3, 15.05, 6.8], fov: 42, hand: 0.003 }, aj: seq(BAL, 0.35, [["Neutral_Idle", 0, { face: "flat", blinkOff: 25 }]]) });
const FACE = 44, CARD = 40;
export const NB_FRAMES = NB_VOICE_END + FACE + CARD;
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : NB_VOICE_END + FACE }));

// ---------------- captions: the owner's spellings ----------------
const SHOW: Record<string, string> = { "owning": "oning", "neighbor": "neighbour", "neighbor,": "neighbour", "silencer": "Silence", "it's": "is" };
const KEY = /^(light|seven|rich|generator|melting|wet|noise|move|window|wahala|bed|toilet|village|meat|peace|estate|farm|island|lighthouse|sea|silence|ship|anchor|boat)/i;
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
export const HOOK_END = W(3) + 48;
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK_END - 6, HOOK_END);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 270, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, lineHeight: 1.05, WebkitTextStroke: "5px #111", paintOrder: "stroke fill" } as React.CSSProperties}>
      <div style={{ fontSize: 46, ...pop(f, 0, 6) }}>HOW TO ESCAPE YOUR</div>
      <div style={{ fontSize: 64, color: YEL, ...pop(f, 3, 6) }}>NEIGHBOUR'S GENERATOR</div>
      <div style={{ fontSize: 46, ...pop(f, 6, 6) }}>NOISE</div></div></AbsoluteFill>; };

// ---------------- sound ----------------
const SPEAK = (() => { const n = 2400; const a = new Float32Array(n); WD.forEach((w) => { for (let g = w.at - 2; g <= w.end + 2; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.4) : v * 0.9; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number, number?];
const SFX: Sfx[] = [
  [0, "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.35, NB_TEST],
  [0, "op:678347_generator_02_seamless_", 0.8, W(14)],
  [W(14), "op:678347_generator_02_seamless_", 0.35, W(21) - W(14)],
  [W(21), "op:678347_generator_02_seamless_", 1.0, W(28) - W(21)],
  [W(28), "op:678347_generator_02_seamless_", 0.55, W(37) - W(28)],
  [W(37), "op:678347_generator_02_seamless_", 0.7, NB_TEST - W(37)],
  [W(49) + 2, "op:615309_Bulldozer_Shaking_Rocks_wav".replace("op:", "fs:"), 0.5, W(53) - W(49)],
  [W(53), "op:678347_generator_02_seamless_", 1.2, NB_TEST - W(53)],
];
const SFX_FULL: Sfx[] = [
  ...SFX.map(([a, n, v, L]) => [a, n, v, L !== undefined && a + L >= NB_TEST - 2 ? W(87) - a : L] as Sfx),
  [W(56) + 4, "fs:615309_Bulldozer_Shaking_Rocks_wav", 0.35, W(68) - W(56) - 8],
  [W(75), "op:678347_generator_02_seamless_", 0.6, W(87) - W(75)],
  [W(87), "op:535761_Sketchy_Neighborhood_Night_Crickets_and_", 0.3, W(92) - W(87)], [W(87), "op:678347_generator_02_seamless_", 0.6, W(92) - W(87)],
  [W(92), "op:689573_Birds_in_the_forest_2_wav".replace("op:", "fs:"), 0.5, W(115) - W(92)],
  [W(96), "op:319803_Zippo_Lighter_2_Opening".replace("op:", "fs:"), 0.0],
  [W(104), "op:867051_Medium_Crowd_Walla", 0.4, W(115) - W(104)],
  [W(115), "fs:615309_Bulldozer_Shaking_Rocks_wav", 0.5, W(125) - W(115)], [W(115), "op:338366_Deep_07_working_robotic_machine", 0.4, W(125) - W(115)],
  [W(125), "op:678347_generator_02_seamless_", 1.1, W(135) - W(125)], [W(125) + 2, "op:222808_pull_start_idleup_wav", 0.7],
  [W(135), "fs:689573_Birds_in_the_forest_2_wav", 0.5, W(148) - W(135)], [W(141), "op:678347_generator_02_seamless_", 0.5, W(148) - W(141)],
  [W(148), "fs:468241_Thailand_Phangan_Jungle_Waterfall_2", 0.0],
  [W(148), "op:678347_generator_02_seamless_", 0.3, W(151) - W(148)],
  [W(151), "fs:721616_Creek_Ambience", 0.0],
  [W(162), "fs:369054_car_idle_ext_loop_wav", 0.5, W(170) - W(162)], [W(162) + 40, "fs:476318_Quarry_Tunnel_Ambience_1_Large_Splash", 0.0],
  [W(178), "op:222808_pull_start_idleup_wav", 1.0], [W(178) + 8, "op:678347_generator_02_seamless_", 1.3, NB_VOICE_END + FACE - W(178) - 8],
];
const src = (n: string) => staticFile(`sfx/${n.slice(0, 2)}/${n.slice(3)}.mp3`);
const Sounds: React.FC<{ len: number; sfxOnly?: boolean; voiceOnly?: boolean; list?: Sfx[] }> = ({ len, sfxOnly, voiceOnly, list = SFX }) => <>
  {!voiceOnly && list.filter(([at, , v]) => at < len && v > 0).map(([at, n, v, L0], i) => { const a = Math.round(at); const L = L0 ? Math.round(Math.min(L0, len - a)) : undefined;
    return <Sequence key={i} from={a} durationInFrames={L} layout="none"><Audio src={src(n)} loop={!!L} volume={(x) => 0.26 * v * duck(a + x) * (L ? interpolate(x, [0, 5, L - 6, L], [0, 1, 1, 0], clamp) : 1)} /></Sequence>; })}
  {!sfxOnly && <Sequence from={VO} durationInFrames={len - VO} layout="none"><Audio src={staticFile("media/neighbour/v.mp3")} /></Sequence>}
</>;
const Music: React.FC<{ len: number }> = ({ len }) => <Sequence from={0} durationInFrames={len} layout="none"><Audio src={staticFile("music/dundun.mp3")}
  volume={(x) => 0.075 * (1 - 0.5 * (SPEAK[Math.min(SPEAK.length - 1, x)] ?? 0)) * interpolate(x, [0, 6, len - 10, len], [0, 1, 1, 0], clamp)} /></Sequence>;

export const NeighbourTest: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(3) - 2 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3, NB_TEST - 8, NB_TEST], [0.7, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds len={NB_TEST} /><Music len={NB_TEST} />
  </AbsoluteFill>; };
export const NeighbourTestSfx: React.FC = () => <AbsoluteFill><Sounds len={NB_TEST} sfxOnly /></AbsoluteFill>;
export const NeighbourTestVoice: React.FC = () => <AbsoluteFill><Sounds len={NB_TEST} voiceOnly /></AbsoluteFill>;
export const NeighbourTestMusic: React.FC = () => <AbsoluteFill><Music len={NB_TEST} /></AbsoluteFill>;
export const NB_SHEET = SHOTS.length;
export const NeighbourSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const s = SHOTS[Math.min(SHOTS.length - 1, f)];
  return <Sequence key={f} from={f - Math.round((s.at + s.end) / 2)} layout="none"><AbsoluteFill><Sequence from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence><Captions /></AbsoluteFill></Sequence>; };
export { walk };

// ---------------- the full Short ----------------
export const NeighbourShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {f >= W(3) - 2 && f < NB_VOICE_END + 6 && <Captions />}
    <Sequence from={0} durationInFrames={HOOK_END} layout="none"><Hook /></Sequence>
    <Sequence from={NB_VOICE_END + FACE} layout="none"><EndCard big="VRRRM." line="Some neighbours never leave." /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 3], [0.7, 0], clamp), pointerEvents: "none" }} />
    <Sounds len={NB_FRAMES} list={SFX_FULL} /><Music len={NB_FRAMES} />
  </AbsoluteFill>; };
export const NeighbourSfx: React.FC = () => <AbsoluteFill><Sounds len={NB_FRAMES} list={SFX_FULL} sfxOnly /></AbsoluteFill>;
export const NeighbourVoice: React.FC = () => <AbsoluteFill><Sounds len={NB_FRAMES} voiceOnly /></AbsoluteFill>;
export const NeighbourMusic: React.FC = () => <AbsoluteFill><Music len={NB_FRAMES} /></AbsoluteFill>;
