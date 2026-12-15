// "What if all laws disappeared tomorrow?" long-form (16:9, 24 fps). Same method as the cave film v2:
// Aj acts every line in real 3D sets, section title cards, word captions, Fenrir narration, quiet music, a few real sounds.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Act, Aj, aj, loadAj, loadModel, setAjFps } from "./AjHost";
import { NL_SECS } from "./noLawWords";
import { FONT } from "./cards";
import { TitleCard, DayTag, YEL, InfoCard, FactCard, BigLine, Count, Rain, glass } from "./Cave30";
import { ShopInside, Downtown, Market, WaterPump, Pot, FloodWater, BookTable, Sea, Island, ISLAND, Boat, Ship, Stele, Meeting, MEET } from "./lawSets2";
import { BED, Bedroom2, Lounge, LOUNGE, Street, PoliceStation, Courthouse, Prison, TrafficLight, Hallway, Car } from "./lawSets";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------------- timeline ----------------
const HOOK = 84, CARD = 60, TAIL = 16, END = 150;
export const nlStart: number[] = []; export const nlVoice: number[] = [];
{ let t = HOOK; NL_SECS.forEach((s, i) => { nlStart.push(t); const v = i === 0 ? t : t + CARD; nlVoice.push(v); t = v + s.dur + TAIL; }); nlStart.push(t); }
export const NL_FRAMES = nlStart[NL_SECS.length] + END;
export const NL_PREVIEW = nlStart[1] + CARD + 24;
const WA = NL_SECS.map((s, i) => s.words.map(([w, a, e, p]) => ({ w, at: a + nlVoice[i], end: e + nlVoice[i], p })));
/** absolute frame of word k of paragraph p in section i */
const P = (i: number, p: number, k = 0) => { const ws = WA[i].filter((x) => x.p === p); return (ws[Math.min(k, ws.length - 1)] ?? ws[0]).at; };

// ---------------- acting helpers ----------------
type ActFn = (g: number, s: number) => Act;
type Step = [string, number, Partial<Act>?];
const seq = (pos: V3, rot: number, steps: Step[], all: Partial<Act> = {}): ActFn => (g, s) => {
  let k = 0; for (let i = 0; i < steps.length; i++) if (g >= s + steps[i][1]) k = i;
  const [c, off, o] = steps[k]; return { clip: "mx:" + c, t0: s + off, pos, rot, face: "flat", ...all, ...(o ?? {}) };
};
const path = (pts: V3[], dur: number, o: Partial<Act> = {}, clip = "Walking", end = "Neutral_Idle", eo: Partial<Act> = {}): ActFn => (g, s) => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const t = Math.min(1, Math.max(0, (g - s) / dur)) * L[L.length - 1]; let i = 1; while (i < pts.length - 1 && L[i] < t) i++;
  const u = (t - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); const pos = lerp3(pts[i - 1], pts[i], Math.min(1, u));
  const rot = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]);
  return g - s < dur ? { clip: "mx:" + clip, t0: s, pos, rot, face: "flat", ...o } : { clip: "mx:" + end, t0: s + dur, pos: pts[pts.length - 1], rot, face: "flat", ...o, ...eo };
};

// ---------------- camera ----------------
type CamK = { p: V3; l: V3; p2?: V3; l2?: V3; fov?: number; hand?: number };
const CamRig: React.FC<{ c: CamK; s: number; e: number }> = ({ c, s, e }) => {
  const g = useCurrentFrame() + s; const { camera } = useThree(); const cam = camera as THREE.PerspectiveCamera;
  const t = ease(Math.min(1, Math.max(0, (g - s) / Math.max(1, e - s)))); const p = lerp3(c.p, c.p2 ?? c.p, t), l = lerp3(c.l, c.l2 ?? c.l, t);
  const h = c.hand ?? 0.03; const jx = h * Math.sin(g / 23) + h * 0.6 * Math.sin(g / 9.7), jy = h * 0.7 * Math.sin(g / 17 + 1);
  cam.position.set(p[0] + jx, p[1] + jy, p[2]); cam.lookAt(l[0] + jx * 0.5, l[1] + jy * 0.5, l[2]); if (cam.fov !== (c.fov ?? 30)) { cam.fov = c.fov ?? 30; cam.updateProjectionMatrix(); }
  return null;
};

// ---------------- shots ----------------
type CastM = { m: string; act: ActFn };
type Shot = { at: number; set: (s: number, e: number) => React.ReactNode; cam: CamK; aj?: ActFn; cast?: CastM[]; ui?: (s: number, e: number) => React.ReactNode; tint?: "old" };
const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const c = (m: string, act: ActFn): CastM => ({ m, act });
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;

// ===== COLD OPEN =====
const s0 = (p: number, k = 0) => P(0, p, k);
// under the title: morning, the bedroom, he is asleep, the phone starts buzzing on the table
add({ at: 0, set: (s) => <Live s={s} r={(g) => <Bedroom2 phoneBuzz={g > 40} s={s} />} />, cam: { p: [5.8, 4.4, 4.6], l: [-1.6, 1.6, -3.2], p2: [3.2, 3.4, 1.6], l2: [-1.4, 1.4, -3.4] },
  aj: seq(BED.lie, Math.PI * 1.5, [["Sleeping_Idle", 0]]) });
// "You wake up, and your phone is going crazy": close on the buzzing phone, his hand... then he sits up with it
add({ at: s0(0) - 6, set: (s) => <Bedroom2 phoneBuzz s={s} />, cam: { p: [2.6, 3.0, -2.2], l: [0.4, 1.8, -5.0], p2: [2.2, 2.8, -2.8], fov: 32, hand: 0.01 }, aj: seq(BED.lie, Math.PI * 1.5, [["Sleeping_Idle", 0]]) });
add({ at: s0(0, 5), set: (s) => <Bedroom2 s={s} />, cam: { p: [1.6, 3.0, 2.6], l: [-0.9, 2.6, -1.4], p2: [1.0, 2.9, 1.4], fov: 30 },
  aj: seq(BED.sit, 0.5, [["Sitting_Idle", 0, { phone: 1, look: -0.25, face: "shock" }]]), ui: (s) => <Notifs s={s} /> });
// "Every news channel is showing the same words": the living room TV, channels flicking, all the same headline
add({ at: s0(1), set: (s) => <Live s={s} r={(g) => <Lounge ch={Math.floor(Math.max(0, g - s - 8) / 11)} />} />, cam: { p: [2.6, 3.6, 3.4], l: [0, 3.3, -5.8], p2: [1.6, 3.5, 1.6], fov: 34 },
  aj: seq(LOUNGE.stand, Math.PI + 0.2, [["Neutral_Idle", 0, { phone: 0.6 }]]) });
// "As of midnight, there are no more laws": the screen turns to the clock
add({ at: s0(2), set: () => <Lounge mode="clock" />, cam: { p: [0, 3.4, 1.0], l: [0, 3.4, -5.8], p2: [0, 3.4, -1.2], fov: 32, hand: 0.008 } });
// "None.": his face
add({ at: s0(2, 8), set: () => <Lounge mode="clock" ch={0} />, cam: { p: [0.6, 3.15, -3.4], l: [0.3, 3.0, -0.6], fov: 30, hand: 0.01 }, aj: seq(LOUNGE.stand, Math.PI + 0.2, [["Surprised", -10, { face: "shock", once: true }]]) });
// "No police.": officers leave their cars at the station, lights still flashing
add({ at: s0(3), set: (s) => <Live s={s} r={(g) => <PoliceStation lights={1 - ramp(g, s + 18, s + 20)} />} />, cam: { p: [6, 3.2, 8], l: [0, 2.4, -8], p2: [5, 3.0, 6.4], fov: 36 },
  cast: [c("Big_Vegas", path([[-2, 0, -4.4], [4, 0, -2.4], [10, 0, 0.4]], 90, { hat: "police" }))] });
// "No courts.": the court doors swing shut, CLOSED
add({ at: s0(3, 2), set: (s) => <Live s={s} r={(g) => <Courthouse closed={ramp(g, s + 2, s + 14)} />} />, cam: { p: [0, 2.0, 4], l: [0, 6.5, -18], p2: [0, 2.2, 1], fov: 42 } });
// "No prisons.": the gate swings open on an empty yard
add({ at: s0(3, 4), set: (s) => <Live s={s} r={(g) => <Prison gate={ramp(g, s + 2, s + 22)} />} />, cam: { p: [0, 3.0, 8], l: [0, 3.0, -10], p2: [0, 3.0, 4], fov: 40 } });
// "No rules about anything.": the traffic light on the street goes dark
add({ at: s0(3, 6), set: (s) => <Live s={s} r={(g) => <Street extra={<TrafficLight p={[3, 0, -4.6]} state={g < s + 16 ? "red" : "off"} />} />} />, cam: { p: [6.4, 4.8, 2.8], l: [3, 5.6, -4.6], p2: [5.6, 5.2, 1.4], fov: 30 } });
// "You look out of your window": seen from outside, Aj comes to the bedroom window
add({ at: s0(4), set: (s) => <Bedroom2 s={s} />, cam: { p: [3.6, 3.9, -12], l: [3, 3.3, -5], p2: [3.3, 3.9, -10], fov: 30 },
  aj: path([[0.6, 0, -2.4], BED.stand], 34, {}, "Walking", "Neutral_Idle", { face: "flat" }) });
// "The street looks exactly the same as yesterday": his view, high over the quiet morning street
add({ at: s0(4, 6), set: () => <Street />, cam: { p: [0, 7.4, -9.6], l: [-6, 1.2, 6], p2: [2, 7.4, -9.6], l2: [4, 1.2, 6], fov: 40, hand: 0.01 } });
// "But everybody out there just read the same message": neighbours on the pavement, all on their phones, then look up
const NB: [string, V3, number][] = [["Ty", [-7, 0, -6.4], 0.3], ["Kaya", [-3.4, 0, -6.0], -0.2], ["Elizabeth", [4.2, 0, 6.2], Math.PI + 0.2], ["The_Boss", [8.6, 0, -6.2], -0.5]];
const neighbours = (lookAt: number) => NB.map(([m, p, r], i) => c(m, seq(p, r, [["Texting", -i * 9, { phone: 1, look: -0.2 }], ["Looking_Around", lookAt + i * 4]])));
add({ at: s0(5), set: () => <Street />, cam: { p: [-2.0, 3.4, 3.0], l: [-5.4, 2.6, -6.2], p2: [-0.6, 3.4, 3.2], l2: [-3.0, 2.6, -6.2], fov: 34 }, cast: neighbours(32) });
// "So what happens next? Who do you trust?": back at the window, Aj looks down at them
add({ at: s0(6), set: (s) => <Bedroom2 s={s} curtains={1} />, cam: { p: [4.1, 3.9, -10.4], l: [3.75, 3.45, -5], p2: [3.95, 3.85, -9.2], fov: 26 },
  aj: seq(BED.stand, Math.PI, [["Looking_Around", 0, { face: "flat", look: 0.2 }]]) });
// "...how long before somebody knocks on your door?": the front door, a shadow behind the glass, a knock
add({ at: s0(6, 9), set: (s) => <Live s={s} r={(g) => <Hallway shadow={ramp(g, s + 4, s + 26)} knock={g > s + 34 && g < s + 52 ? 1 : 0} />} />, cam: { p: [0.4, 2.6, 5.4], l: [0, 2.8, -4.9], p2: [0.2, 2.7, 2.0], fov: 34, hand: 0.01 } });
// "Let's find out, hour by hour.": pull up and away over the street
add({ at: s0(7), set: () => <Street />, cam: { p: [0, 6, 14], l: [0, 2, -10], p2: [-8, 30, 34], l2: [0, 0, -8], fov: 40 } });
add({ at: nlStart[1], set: () => <Street />, cam: { p: [-8, 30, 34], l: [0, 0, -8], p2: [-10, 28, 30], fov: 40 } });
// ---------------- helpers for the rest of the film ----------------
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
/** absolute frame of the n-th word in section i that starts with `w` */
const Wd = (i: number, w: string, n = 0) => { const m = WA[i].filter((x) => norm(x.w).startsWith(norm(w))); return (m[Math.min(n, m.length - 1)] ?? WA[i][0]).at; };
const old = (sh: Shot): Shot => ({ ...sh, tint: "old" });
const Bike: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0.08]}>
  {[-1.05, 1.05].map((z) => <mesh key={z} position={[0, 0.95, z]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.9, 0.07, 8, 24]} /><meshStandardMaterial color="#1b1d22" /></mesh>)}
  <mesh position={[0, 1.5, 0]} rotation={[0.9, 0, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 1.9, 8]} /><meshStandardMaterial color="#d0202a" metalness={0.4} roughness={0.4} /></mesh>
  <mesh position={[0, 1.6, -0.1]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.06, 0.06, 0.1, 8]} /><meshStandardMaterial color="#d0202a" /></mesh>
  <mesh position={[0, 1.55, 0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 1.7, 8]} /><meshStandardMaterial color="#d0202a" metalness={0.4} roughness={0.4} /></mesh>
  <mesh position={[0, 2.3, 0.9]} castShadow><boxGeometry args={[1.0, 0.07, 0.07]} /><meshStandardMaterial color="#222" /></mesh>
  <mesh position={[0, 2.25, -0.6]} castShadow><boxGeometry args={[0.3, 0.08, 0.6]} /><meshStandardMaterial color="#222" /></mesh></group>;

// ===== 1. HOUR 1 - THE ANNOUNCEMENT =====
const s1 = (p: number, k = 0) => P(1, p, k);
const NBR: V3 = [12, 0, -7.0]; const DOOR2: V3 = [12, 0, -8.2];
add({ at: s1(0) - 10, set: () => <Street />, cam: { p: [-16, 2.0, 2.4], l: [6, 2.4, -6], p2: [-11, 2.0, 2.2], fov: 34 } });
add({ at: s1(1), set: () => <Street />, cam: { p: [-2.0, 3.0, 3.4], l: [-9, 1.4, -3], p2: [-3.0, 2.8, 2.8], fov: 34 } });
add({ at: Wd(1, "most"), set: () => <Street />, cam: { p: [-2.0, 3.4, 3.0], l: [-5.4, 2.6, -6.2], p2: [-0.6, 3.4, 3.2], l2: [-3.0, 2.6, -6.2], fov: 34 }, cast: neighbours(2000) });
add({ at: Wd(1, "standing"), set: (s) => <Bedroom2 s={s} />, cam: { p: [4.1, 3.9, -10.4], l: [3.75, 3.45, -5], p2: [3.95, 3.85, -9.2], fov: 26 }, aj: seq(BED.stand, Math.PI, [["Texting", 0, { phone: 1, look: -0.1 }]]) });
add({ at: s1(2), set: (s) => <Bedroom2 s={s} />, cam: { p: [2.6, 3.7, -9.8], l: [3.75, 3.4, -5], p2: [2.9, 3.7, -9.0], fov: 28 }, aj: seq(BED.stand, Math.PI, [["Thinking", 0, { face: "flat" }]]) });
add({ at: Wd(1, "everybody", 1), set: () => <Street />, cam: { p: [-2.0, 3.4, 3.0], l: [-5.4, 2.6, -6.2], p2: [-0.6, 3.4, 3.2], l2: [-3.0, 2.6, -6.2], fov: 34 }, cast: neighbours(-200) });
// normal morning: walk, red light, queue, bread, the bike
const WALK: V3[] = [[-14, 0, -6.2], [-2, 0, -6.2]];
add({ at: s1(3), set: () => <Street />, cam: { p: [-6, 4.6, 1.0], l: [-10, 2.4, -6.2], p2: [-3, 4.6, 1.0], l2: [-4, 2.4, -6.2], fov: 32 }, aj: path(WALK, 110, { face: "smile" }) });
add({ at: Wd(1, "red", 0), set: () => <Street extra={<TrafficLight p={[3, 0, -4.6]} state="red" />} />, cam: { p: [5.6, 3.4, 0.4], l: [2.0, 3.6, -5.0], fov: 34 }, aj: seq([1.2, 0, -5.4], 0.2, [["Neutral_Idle", 0]]) });
add({ at: Wd(1, "queue"), set: () => <ShopInside />, cam: { p: [6.0, 3.6, 6.0], l: [0, 2.4, -1.6], fov: 34 }, aj: seq([0.8, 0, 4.6], Math.PI, [["Neutral_Idle", 0]]),
  cast: [c("The_Boss", seq([0, 0, -3.2], 0, [["Talking", 0]])), c("Kaya", seq([0.6, 0, 0.2], Math.PI, [["Neutral_Idle", 0]])), c("Ty", seq([0.7, 0, 2.4], Math.PI, [["Texting", 0, { phone: 1 }]]))] });
add({ at: Wd(1, "pay"), set: () => <ShopInside />, cam: { p: [-3.2, 3.6, 2.6], l: [0.6, 2.8, -1.6], fov: 32 }, aj: seq([0.6, 0, 0.0], Math.PI, [["Picking_Up_Object", 0, { hold: "note" }]]),
  cast: [c("The_Boss", seq([0, 0, -3.2], 0, [["Head_Nod_Yes", 0]]))] });
add({ at: Wd(1, "don't"), set: () => <Street extra={<Bike p={[-2, 0, -7.2]} rot={Math.PI / 2} />} />, cam: { p: [2.4, 2.6, -1.4], l: [-2, 1.6, -7], fov: 34 }, aj: path([[-8, 0, -5.6], [4, 0, -5.6]], 120, { face: "flat" }) });
add({ at: s1(4), set: () => <Street />, cam: { p: [0.4, 3.2, -1.6], l: [0, 3.0, -6.2], p2: [0.3, 3.1, -3.0], fov: 30 }, aj: seq([0, 0, -6.2], 0, [["Thinking", 0]]) });
// 3 a.m., empty road, red light
const NIGHT_LIGHT = (st: "red" | "green") => <TrafficLight p={[3, 0, -4.6]} state={st} />;
add({ at: s1(5), set: (s) => <Live s={s} r={(g) => <Street mode="night" extra={NIGHT_LIGHT(g < Wd(1, "still") ? "red" : "green")} />} />, cam: { p: [9, 4.4, 6], l: [1.0, 2.4, -5.4], p2: [7, 4.0, 4.4], fov: 34 },
  aj: (g, s) => g < Wd(1, "still") + 10 ? seq([1.0, 0, -5.4], 0.0, [["Neutral_Idle", 0]])(g, s) : path([[1.0, 0, -5.4], [1.0, 0, 5.4]], 60)(g, Wd(1, "still") + 10), ui: () => <ClockPill text="3:04 AM" /> });
add({ at: Wd(1, "most", 1), set: () => <Street mode="night" extra={NIGHT_LIGHT("red")} />, cam: { p: [1.6, 3.2, -1.6], l: [1.8, 3.0, -5.2], fov: 28 }, aj: seq([1.0, 0, -5.4], 0.0, [["Neutral_Idle", 0, { look: -0.15 }]]), ui: () => <ClockPill text="3:04 AM" /> });
add({ at: Wd(1, "nobody", 2), set: (s) => <Live s={s} r={(g) => <Street mode="night" extra={NIGHT_LIGHT(g < Wd(1, "still") ? "red" : "green")} />} />, cam: { p: [9, 4.4, 6], l: [1.0, 2.4, -5.4], fov: 34 },
  aj: (g, s) => g < Wd(1, "still") + 10 ? seq([1.0, 0, -5.4], 0.0, [["Neutral_Idle", 0]])(g, s) : path([[1.0, 0, -5.4], [1.0, 0, 5.4]], 60)(g, Wd(1, "still") + 10) });
add({ at: s1(6), set: () => <Street mode="night" />, cam: { p: [1.8, 3.1, 2.4], l: [1.8, 3.0, 5.4], fov: 30 }, aj: seq([1.0, 0, 5.4], Math.PI, [["Head_Nod_Yes", 0]]) });

// ===== 2. HOUR 6 - THE TEST =====
const s2 = (p: number, k = 0) => P(2, p, k);
add({ at: nlStart[2], set: () => <Downtown />, cam: { p: [-6, 12, 22], l: [0, 3, -10], p2: [-2, 9, 16], fov: 40 } });
add({ at: s2(0), set: (s) => <Live s={s} r={(g) => <Lounge ch={Math.floor((g - s) / 40)} />} />, cam: { p: [2.6, 3.6, 3.4], l: [0, 3.3, -5.8], fov: 34 }, aj: seq(LOUNGE.stand, Math.PI + 0.2, [["Neutral_Idle", 0]]) });
add({ at: Wd(2, "shops"), set: () => <Downtown />, cam: { p: [-18, 4.4, 7], l: [-8, 3.4, -9], p2: [-12, 4.4, 7], l2: [-2, 3.4, -9], fov: 36 }, cast: [c("The_Boss", path([[-16, 0, -7], [-6, 0, -7]], 100))] });
add({ at: Wd(2, "somebody"), set: () => <Downtown smashed={[3]} />, cam: { p: [10, 3.0, 4], l: [5, 2.6, -8.4], fov: 34 }, cast: [c("Big_Vegas", path([[6, 0, -6.4], [14, 0, -2], [22, 0, 2]], 70, {}, "Running"))] });
add(old({ at: s2(1), set: () => <Downtown old />, cam: { p: [0, 4, 12], l: [0, 4, -10], p2: [0, 3.6, 8], fov: 38 } }));
const OFFICERS: [string, V3][] = [["Big_Vegas", [-3, 0, -6.4]], ["The_Boss", [-1, 0, -6.8]], ["Big_Vegas", [1.4, 0, -6.4]], ["The_Boss", [3.2, 0, -6.9]]];
add(old({ at: s2(2), set: () => <PoliceStation />, cam: { p: [7, 3.4, 9], l: [0, 2.6, -6], p2: [5, 3.2, 7], fov: 38 },
  cast: OFFICERS.map(([m, q], i) => c(m, path([q, [q[0] + 10, 0, q[2] + 9]], 150 + i * 10, { hat: "police" }))), ui: () => <FactCard place="MONTREAL, CANADA" year="1969" len={340} lines={["7 October 1969", "About 3,800 police officers walk off the job", "About 16 hours with almost no police"]} /> }));
add(old({ at: Wd(2, "sixteen"), set: () => <Downtown old />, cam: { p: [-10, 14, 20], l: [0, 2, -8], p2: [-4, 11, 16], fov: 40 }, ui: () => <Count from={0} to={16} unit="HOURS · ALMOST NO POLICE" len={s2(3) - Wd(2, "sixteen")} at={4} /> }));
add(old({ at: s2(3), set: () => <Downtown old smashed={[1]} />, cam: { p: [-12, 3.2, 3], l: [-16.4, 3.0, -8.4], fov: 34 }, cast: [c("Ty", path([[-16.4, 0, -7.4], [-8, 0, -3], [0, 0, 1]], 80, { hold: "bag" }, "Running"))] }));
add(old({ at: Wd(2, "afternoon"), set: () => <Downtown old smashed={[0, 2, 3]} boxes />, cam: { p: [12, 4.4, 8], l: [-4, 2.4, -8], p2: [8, 4.0, 6], fov: 38 },
  cast: [c("Ty", path([[-6, 0, -7.0], [6, 0, -2]], 70, { hold: "bag" }, "Running")), c("Kaya", path([[4, 0, -7.4], [12, 0, -1]], 90, {}, "Carrying"))] }));
add(old({ at: Wd(2, "police", 2), set: (s) => <Live s={s} r={() => <PoliceStation lights={1} />} />, cam: { p: [-4, 1.2, 2], l: [-4, 1.4, -6.5], p2: [-4, 1.4, 0.6], fov: 34 } }));
add(old({ at: Wd(2, "millions"), set: () => <Downtown old smashed={[0, 2, 3, 5]} fire={4} boxes />, cam: { p: [-20, 16, 22], l: [0, 2, -10], p2: [-14, 13, 18], fov: 40 },
  ui: () => <InfoCard title="MONTREAL · 16 HOURS" len={Wd(2, "fifty") - Wd(2, "millions")} step={16} rows={[["Banks", "robbed"], ["Shops", "looted"], ["Police officer", "killed"], ["Damage", "millions of $", YEL]]} /> }));
add(old({ at: Wd(2, "went"), set: () => <PoliceStation lights={1} />, cam: { p: [7, 3.4, 9], l: [0, 2.6, -6], fov: 38 }, cast: OFFICERS.map(([m, q], i) => c(m, path([[q[0] + 8, 0, q[2] + 7], q], 120 + i * 8, { hat: "police" }))) }));
// Boston 1919
add(old({ at: s2(4), set: () => <Downtown old mode="night" smashed={[2, 4]} />, cam: { p: [0, 5, 14], l: [0, 3, -10], p2: [0, 4.4, 10], fov: 38 },
  ui: () => <FactCard place="BOSTON, USA" year="1919" len={Wd(2, "governor") - s2(4)} lines={["September 1919", "1,100+ of about 1,500 officers go on strike", "Two nights of looting"]} /> }));
const SOLDIERS: V3[] = [[-14, 0, -1.2], [-14, 0, 1.2], [-17, 0, -1.2], [-17, 0, 1.2], [-20, 0, -1.2], [-20, 0, 1.2]];
add(old({ at: Wd(2, "governor"), set: () => <Downtown old smashed={[2, 4]} />, cam: { p: [6, 2.6, 6], l: [-10, 2.6, 0], fov: 36 },
  cast: SOLDIERS.map((q, i) => c(i % 2 ? "The_Boss" : "Big_Vegas", path([q, [q[0] + 18, 0, q[2]]], 200, { hat: "helmet" }))) }));
add(old({ at: Wd(2, "famous") + 8, set: () => <Downtown old />, cam: { p: [0, 4, 12], l: [0, 4, -10], fov: 38 }, ui: () => <Quote len={s2(5) - Wd(2, "famous") - 8} text="There is no right to strike against the public safety by anybody, anywhere, any time." who="Calvin Coolidge, Governor of Massachusetts, 1919" /> }));
add({ at: s2(5), set: () => <Downtown smashed={[3]} />, cam: { p: [3.4, 3.2, -1.6], l: [5.0, 2.8, -8.4], p2: [3.0, 3.1, -2.4], fov: 32 }, aj: seq([4.2, 0, -5.4], Math.PI, [["Sad_Idle", 0]]) });
add({ at: s2(6), set: () => <Downtown />, cam: { p: [2, 3.2, 3], l: [4.2, 3.0, -5.4], fov: 30 }, aj: seq([4.2, 0, -5.4], 0.3, [["Thinking", 0]]) });
add({ at: Wd(2, "million", 2), set: () => <Street mode="dusk" />, cam: { p: [-30, 22, 30], l: [0, 2, -10], p2: [-24, 18, 26], fov: 42 }, ui: () => <Dots len={Wd(2, "most", 0) - Wd(2, "million", 2) + 30} /> });
add({ at: Wd(2, "most", 0), set: () => <Street mode="dusk" />, cam: { p: [-6, 5, 2], l: [0, 4, -12], p2: [4, 5, 2], l2: [10, 4, -12], fov: 36 } });

// ===== 3. NIGHT 1 - THE DARK =====
const s3 = (p: number, k = 0) => P(3, p, k);
add({ at: nlStart[3], set: () => <Street mode="night" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], p2: [-18, 11, 14], fov: 40 } });
add({ at: s3(0), set: () => <Street mode="dusk" />, cam: { p: [-12, 3.0, 4], l: [4, 4, -10], p2: [-6, 3.0, 4], fov: 36 } });
add({ at: s3(1), set: () => <Hallway />, cam: { p: [2.6, 3.0, 0.4], l: [0.2, 2.6, -4.6], fov: 34 }, aj: seq([0.3, 0, -3.5], Math.PI, [["Picking_Up_Object", -8], ["Look_Over_Shoulder", 40]]) });
add({ at: s3(2), set: () => <Street mode="night" />, cam: { p: [0, 7.4, -9.6], l: [-6, 1.2, 6], p2: [2, 7.4, -9.6], l2: [4, 1.2, 6], fov: 40, hand: 0.01 } });
add(old({ at: s3(3), set: () => <Street mode="blackout" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], p2: [-18, 11, 14], fov: 40 },
  ui: () => <FactCard place="NEW YORK CITY" year="1977" len={Wd(3, "more") - s3(3) + 40} lines={["13 July 1977: the lights go out", "A hot night, hard times", "Fires, looting, thousands of arrests"]} /> }));
add(old({ at: Wd(3, "more"), set: () => <Downtown mode="blackout" smashed={[1, 3]} fire={2} />, cam: { p: [10, 4, 8], l: [-2, 3, -8], p2: [6, 3.6, 6], fov: 38 } }));
add(old({ at: Wd(3, "looted"), set: () => <Downtown mode="blackout" smashed={[0, 1, 3, 4]} fire={2} boxes />, cam: { p: [-10, 3, 5], l: [0, 2.4, -7], fov: 36 },
  cast: [c("Ty", path([[-2, 0, -7], [6, 0, 2]], 60, { hold: "bag" }, "Running")), c("Big_Vegas", path([[8, 0, -7], [16, 0, 1]], 70, {}, "Carrying"))] }));
add({ at: s3(4), set: () => <Street mode="blackout" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], fov: 40 },
  ui: () => <FactCard place="NEW YORK CITY" year="2003" len={Wd(3, "people") - s3(4) + 20} lines={["14 August 2003: an even bigger blackout", "A calm night", "No rise in crime reported"]} /> });
add({ at: Wd(3, "people"), set: () => <Street mode="blackout" />, cam: { p: [8, 3.4, 7], l: [0, 2.4, 0], fov: 36 },
  cast: [c("Big_Vegas", seq([0, 0, 0], 0.6, [["Pointing", 0, { holdL: "torch", torch: 1 }]]))], aj: undefined });
add({ at: Wd(3, "shared"), set: () => <Street mode="blackout" />, cam: { p: [4, 3.0, -1], l: [0, 2.2, -6.4], fov: 34 },
  cast: [c("Elizabeth", seq([-0.8, 0, -6.8], 0.9, [["Talking", 0, { hold: "bottle" }]])), c("Ty", seq([1.0, 0, -6.4], -1.2, [["Sitting_Idle", 0]])), c("Kaya", seq([-2.4, 0, -6.0], 1.4, [["Drinking", 0, { hold: "bottle" }]]))] });
add({ at: Wd(3, "walked"), set: () => <Street mode="blackout" />, cam: { p: [-4, 3.2, 3], l: [-10, 2.4, -6], p2: [2, 3.2, 3], l2: [-2, 2.4, -6], fov: 34 },
  cast: [c("Kaya", path([[-16, 0, -6.0], [0, 0, -6.0]], 150, { holdL: "torch", torch: 1 })), c("Elizabeth", path([[-17, 0, -7.0], [-1, 0, -7.0]], 150))] });
add({ at: s3(5), set: () => <Street mode="blackout" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], fov: 40 }, ui: () => <Vs len={s3(6) - s3(5)} /> });
add({ at: s3(6), set: () => <Street mode="night" />, cam: { p: [1.6, 3.2, -1.6], l: [0, 3.0, -6.2], p2: [1.2, 3.1, -2.6], fov: 30 }, aj: seq([0, 0, -6.2], 0.2, [["Thinking", 0]]) });
add({ at: Wd(3, "trusted"), set: () => <Street mode="night" />, cam: { p: [-1.0, 3.2, 3.0], l: [-5.0, 2.6, -6.2], fov: 34 },
  cast: [c("Ty", seq([-7, 0, -6.4], 1.2, [["Talking", 0]])), c("Kaya", seq([-4.6, 0, -6.2], -1.4, [["Head_Nod_Yes", 0]])), c("The_Boss", seq([-2.2, 0, -6.6], -1.8, [["Clapping", 0]]))] });
add({ at: s3(7), set: () => <Street mode="night" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], fov: 40 }, ui: () => <BigLine a="TRUST" len={NL_SECS[3].dur + nlVoice[3] - s3(7) + 20} size={190} /> });

// ===== 4. DAY 3 - THE MONEY =====
const s4 = (p: number, k = 0) => P(4, p, k);
add({ at: nlStart[4], set: () => <Street />, cam: { p: [-16, 3.0, 3], l: [4, 3, -6], fov: 36 } });
add({ at: s4(0), set: () => <Street />, cam: { p: [-6, 4.6, 1.0], l: [-10, 2.4, -6.2], p2: [-3, 4.6, 1.0], l2: [-4, 2.4, -6.2], fov: 32 }, aj: path(WALK, 110, { hold: "note" }) });
add({ at: s4(1), set: () => <ShopInside />, cam: { p: [-3.2, 3.6, 2.6], l: [0.6, 2.8, -1.6], fov: 32 }, aj: seq([0.6, 0, 0.0], Math.PI, [["Holding_Idle", 0, { hold: "note" }]]),
  cast: [c("The_Boss", seq([0, 0, -3.2], 0, [["Thinking", 0]]))] });
add({ at: Wd(4, "money"), set: () => <ShopInside />, cam: { p: [0.3, 3.6, -0.6], l: [0.2, 3.3, -3.2], fov: 30 }, cast: [c("The_Boss", seq([0, 0, -3.2], 0, [["Thinking", 0, { face: "flat" }]]))] });
add({ at: s4(2), set: () => <ShopInside />, cam: { p: [5, 3.8, 4], l: [0.2, 2.8, -1.6], fov: 34 }, aj: seq([0.6, 0, 0.0], Math.PI, [["Holding_Idle", 0, { hold: "note" }]]),
  cast: [c("The_Boss", seq([0, 0, -3.2], 0, [["Shaking_Head_No", 0]]))],
  ui: () => <InfoCard title="HELD UP BY LAWS" side="l" len={s4(3) - s4(2)} step={Math.round((Wd(4, "tomorrow") - Wd(4, "bank")) / 3)} rows={[["Your bank account"], ["Your job contract"], ["Your house deed"], ["The shop, tomorrow"]]} /> });
add({ at: s4(3), set: () => <ShopInside />, cam: { p: [-2.6, 3.4, 1.4], l: [0.6, 3.0, -0.6], fov: 30 }, aj: seq([0.6, 0, 0.0], Math.PI - 0.6, [["Shrugging", 0, { hold: "note" }]]), ui: () => <BigLine a="JUST PAPER" len={s4(4) - s4(3)} /> });
add({ at: s4(4), set: () => <Downtown />, cam: { p: [-18, 4.4, 7], l: [-8, 3.4, -9], p2: [-12, 4.4, 7], fov: 36 } });
add({ at: Wd(4, "swaps"), set: () => <Market />, cam: { p: [-8, 4, 6], l: [-3, 2.4, -6.6], p2: [-4, 4, 6], l2: [3, 2.4, -6.6], fov: 36 },
  cast: [c("Kaya", seq([-9, 0, -4.6], Math.PI, [["Talking", 0]])), c("Ty", seq([-3, 0, -4.6], Math.PI, [["Holding_Idle", 0, { hold: "bag" }]])), c("Elizabeth", seq([3, 0, -4.6], Math.PI, [["Talking", 0]])), c("The_Boss", seq([9, 0, -4.4], Math.PI, [["Shrugging", 0]]))] });
add({ at: Wd(4, "person", 1), set: () => <Market />, cam: { p: [-4.4, 3.8, 1.8], l: [-8, 2.6, -5.0], fov: 34 },
  cast: [c("Big_Vegas", seq([-9, 0, -4.0], 0.2, [["Standing_Thumbs_Up", 0, { hold: "bag" }]]))], aj: seq([-6.6, 0, -3.6], -1.4, [["Sad_Idle", 0, { hold: "note" }]]) });
add({ at: s4(5), set: () => <Market mode="dusk" />, cam: { p: [10, 5, 8], l: [-2, 2, -5], p2: [6, 4.4, 6], fov: 38 }, aj: path([[-10, 0, -3.4], [8, 0, -3.4]], 180, { hold: "note" }),
  cast: [c("Kaya", seq([-9, 0, -4.6], Math.PI, [["Talking", 0]])), c("Elizabeth", seq([3, 0, -4.6], Math.PI, [["Talking", 0]])), c("The_Boss", seq([9, 0, -4.4], Math.PI, [["Head_Nod_Yes", 0]]))] });

// ===== 5. DAY 7 - THE NEIGHBOURS =====
const s5 = (p: number, k = 0) => P(5, p, k);
add({ at: nlStart[5], set: () => <Street />, cam: { p: [20, 10, 14], l: [10, 2, -8], fov: 40 } });
add({ at: s5(0), set: () => <Street />, cam: { p: [16, 3.2, -1], l: [12, 2.6, -8.2], fov: 32 }, aj: path([[6, 0, -5.6], NBR], 50, {}, "Walking", "Push", { rot: Math.PI }) });
add({ at: s5(1), set: () => <Street />, cam: { p: [8.6, 3.6, -2.0], l: [12, 2.6, -8.0], fov: 32 }, aj: seq(NBR, Math.PI, [["Neutral_Idle", 0]]),
  cast: [c("Elizabeth", seq(DOOR2, 0, [["Talking", 0, { holdL: "note" }]]))] });
add({ at: s5(2), set: () => <Street />, cam: { p: [9.6, 3.4, -4.0], l: [12, 3.0, -8.2], fov: 30 }, cast: [c("Elizabeth", seq(DOOR2, 0, [["Talking", 0, { holdL: "note" }]]))],
  ui: () => <List len={s5(3) - s5(2) + 10} at={[Wd(5, "who's") - s5(2), Wd(5, "medicine") - s5(2), Wd(5, "generator") - s5(2), Wd(5, "cook") - s5(2)]} /> });
add({ at: s5(3), set: () => <Street />, cam: { p: [8.0, 3.4, -6.2], l: [12, 3.0, -7.2], fov: 30 }, aj: seq(NBR, -1.4, [["Thinking", 0]]) });
add({ at: s5(4), set: () => <Street extra={<FloodWater h={0.7} />} />, cam: { p: [-8, 4, 6], l: [0, 2, -6], p2: [-4, 3.6, 5], fov: 38 },
  cast: [c("Big_Vegas", path([[-6, 0.6, -6], [4, 0.6, -3]], 200, { hold: "bag" }, "Carrying")), c("Ty", seq([0, 0.6, -6.8], 0.4, [["Lifting", 0]])), c("Kaya", seq([2, 0.6, -6.4], -0.6, [["Waving", 0]]))],
  ui: () => <FactCard place="UNIVERSITY OF DELAWARE" year="DISASTER RESEARCH" len={Wd(5, "panic") - s5(4)} lines={["Decades of studies after real disasters", "Earthquakes, floods, storms", "What do people actually do?"]} /> });
add({ at: Wd(5, "panic"), set: () => <Street extra={<FloodWater h={0.7} />} />, cam: { p: [6, 3.4, 4], l: [0, 2.4, -6], fov: 36 },
  cast: [c("Elizabeth", seq([-1, 0.6, -6.4], 0.8, [["Talking", 0, { hold: "bottle" }]])), c("The_Boss", seq([1, 0.6, -6.0], -1.0, [["Head_Nod_Yes", 0]]))],
  ui: () => <InfoCard title="WHAT THEY FOUND" len={s5(5) - Wd(5, "panic")} step={Math.round((Wd(5, "organise") - Wd(5, "panic")) / 2)} rows={[["Mass panic", "rare"], ["Waiting to be saved", "rare"], ["Helping each other", "common", YEL]]} /> });
add({ at: s5(5), set: () => <Downtown smashed={[3]} />, cam: { p: [10, 3.0, 4], l: [5, 2.6, -8.4], fov: 34 }, cast: [c("Ty", path([[4, 0, -6.4], [12, 0, -2]], 80, { hold: "bag" }, "Sneak_Walk"))] });
add({ at: Wd(5, "exception"), set: () => <Downtown smashed={[3]} />, cam: { p: [-20, 16, 22], l: [0, 2, -10], p2: [-26, 20, 28], fov: 42 } });
add({ at: s5(6), set: () => <Street />, cam: { p: [-24, 12, 16], l: [0, 2, -6], p2: [-16, 9, 12], fov: 40 }, cast: neighbours(-200) });
add({ at: Wd(5, "watch"), set: () => <Street mode="night" />, cam: { p: [6, 3.0, 2], l: [0, 2.6, -6], fov: 34 }, cast: [c("Big_Vegas", path([[-8, 0, -6.2], [8, 0, -6.2]], 150, { holdL: "torch", torch: 1 }))] });
add({ at: Wd(5, "fixes"), set: (s) => <Live s={s} r={(g) => <Street extra={<WaterPump p={[-8, 0, -6.6]} pump={(Math.sin((g - s) / 6) + 1) / 2} />} />} />, cam: { p: [-4.2, 3.2, -1.4], l: [-8, 2.4, -6.6], fov: 32 },
  cast: [c("Ty", seq([-9.6, 0, -6.4], 1.57, [["Push", 0]]))] });
add({ at: Wd(5, "settles"), set: () => <Street />, cam: { p: [-1.0, 3.2, 3.0], l: [-4.6, 2.6, -6.2], fov: 34 },
  cast: [c("Kaya", seq([-7, 0, -6.4], 1.2, [["Shaking_Head_No", 0]])), c("Elizabeth", seq([-2.4, 0, -6.4], -1.2, [["Talking", 0]])), c("The_Boss", seq([-4.6, 0, -5.4], Math.PI, [["Talking", 0]]))] });
add({ at: s5(8), set: () => <Street extra={<Pot p={[-2, 0, -6.4]} />} />, cam: { p: [-8, 4.4, 4], l: [-2, 2, -6.4], p2: [-4, 4.0, 3], fov: 36 },
  cast: [c("Kaya", seq([-4.4, 0, -6.0], 1.4, [["Clapping", 0]])), c("Elizabeth", seq([0.4, 0, -6.4], -1.4, [["Head_Nod_Yes", 0]])), c("The_Boss", seq([-2.2, 0, -8.4], 0, [["Talking", 0]])), c("Ty", seq([-2.0, 0, -4.2], Math.PI, [["Happy_Idle", 0]]))] });

// ===== 6. DAY 30 - THE ISLAND =====
const s6 = (p: number, k = 0) => P(6, p, k);
const BOYS6: V3[] = [[-1.6, 2.2, 4.4], [3.4, 2.2, 4.6], [-2.0, 2.2, 7.6], [3.8, 2.2, 7.8], [0.4, 2.2, 9.0], [1.4, 2.2, 3.4]];
const boys = (clip: string, o: Partial<Act> = {}) => BOYS6.map((q, i) => c("Ty", seq(q, Math.atan2(ISLAND.fire[0] - q[0], ISLAND.fire[2] - q[2]), [[clip, -i * 9, o]])));
add({ at: nlStart[6], set: () => <Street mode="dusk" extra={<Pot p={[-2, 0, -6.4]} />} />, cam: { p: [-8, 4.4, 4], l: [-2, 2, -6.4], fov: 36 } });
add({ at: s6(0), set: () => <Street mode="dusk" extra={<Pot p={[-2, 0, -6.4]} />} />, cam: { p: [-6, 3.6, 1], l: [-2, 2.6, -6.4], fov: 34 },
  cast: [c("Kaya", seq([-4.4, 0, -6.0], 1.4, [["Talking", 0]])), c("Elizabeth", seq([0.4, 0, -6.4], -1.4, [["Head_Nod_Yes", 0]])), c("The_Boss", seq([-2.2, 0, -8.4], 0, [["Thinking", 0]]))] });
add({ at: s6(1), set: () => <BookTable />, cam: { p: [0.6, 4.4, 3.4], l: [0, 1.1, 0.2], p2: [0.2, 3.4, 2.0], fov: 32 } });
add({ at: Wd(6, "group"), set: () => <><Sea dusk /><Island /></>, cam: { p: [10, 6, 22], l: [1, 3, 6], p2: [7, 5, 17], fov: 36 }, cast: BOYS6.slice(0, 4).map((q, i) => c("Ty", seq(q, i * 1.4, [["Looking_Around", -i * 9]]))) });
add({ at: Wd(6, "turn"), set: () => <><Sea dusk /><Island /></>, cam: { p: [6, 4.6, 14], l: [1, 3.4, 6], fov: 34 }, cast: BOYS6.slice(0, 4).map((q, i) => c("Ty", seq(q, i % 2 ? -1.2 : 1.9, [[i % 2 ? "Shaking_Head_No" : "Pointing", -i * 5]]))) });
add({ at: Wd(6, "decades"), set: () => <BookTable />, cam: { p: [-1.2, 3.0, 2.6], l: [0, 1.1, 0.2], fov: 32 } });
add({ at: s6(2), set: () => <BookTable />, cam: { p: [0.2, 3.4, 2.0], l: [0, 1.1, 0.2], fov: 30 }, ui: () => <BigLine a="MADE UP" len={s6(3) - s6(2)} /> });
add({ at: s6(3), set: () => <Sea />, cam: { p: [0, 6, 30], l: [0, 3, -20], p2: [0, 8, 20], fov: 40 } });
add({ at: s6(4), set: () => <><Sea /><Boat p={[0, 0, 0]} rock={0.3} /></>, cam: { p: [9, 5, 12], l: [0, 1.6, 0], p2: [7, 4.6, 9], fov: 36 },
  cast: [[-0.6, 0.9, -1.2], [0.6, 0.9, -1.2], [-0.6, 0.9, 1.0], [0.6, 0.9, 1.0], [0, 0.9, 2.6], [0, 0.9, -2.8]].map((q, i) => c("Ty", seq(q as V3, i < 4 ? (i % 2 ? -1.57 : 1.57) : 0, [["Sitting_Idle", -i * 9]]))),
  ui: () => <FactCard place="TONGA, PACIFIC OCEAN" year="1965" len={Wd(6, "storm") - s6(4)} lines={["Six teenage boys take a boat out", "A storm wrecks it", "They reach the empty island of 'Ata"]} /> });
add({ at: Wd(6, "storm"), set: () => <><Sea storm /><Boat p={[0, 0, 0]} rock={1.4} /></>, cam: { p: [10, 5, 12], l: [0, 1.6, 0], fov: 38 }, ui: () => <Rain /> });
add({ at: Wd(6, "drifted"), set: () => <><Sea /><Boat p={[0, 0, 0]} rock={0.4} wreck /></>, cam: { p: [-14, 10, 18], l: [0, 1, 0], p2: [-10, 8, 14], fov: 40 } });
add({ at: Wd(6, "'ata"), set: () => <><Sea /><Island /></>, cam: { p: [40, 26, 60], l: [0, 6, -6], p2: [30, 20, 46], fov: 40 } });
add({ at: Wd(6, "no", 3), set: () => <><Sea /><Island /></>, cam: { p: [4, 4.6, 16], l: [1, 3.6, 6], fov: 36 }, cast: BOYS6.map((q, i) => c("Ty", seq(q, i * 1.1, [["Looking_Around", -i * 7]]))) });
add({ at: Wd(6, "rock"), set: () => <><Sea /><Island /></>, cam: { p: [0, 90, 80], l: [0, 0, -4], p2: [0, 110, 100], fov: 40 } });
add({ at: s6(5), set: () => <><Sea /><Island /></>, cam: { p: [40, 26, 60], l: [0, 6, -6], fov: 40 }, ui: () => <Count from={0} to={15} unit="MONTHS ON THE ISLAND" len={s6(6) - s6(5)} at={4} /> });
add({ at: s6(6), set: () => <><Sea /><Island fire /></>, cam: { p: [4, 4.6, 16], l: [1, 3.6, 6], fov: 36 }, cast: boys("Neutral_Idle"),
  ui: () => <FactCard place="'ATA ISLAND" year="1965-66" len={Wd(6, "pairs") - s6(6) + 20} lines={["Historian Rutger Bregman", "tracked down the survivors", "and wrote down how they lived"]} /> });
add({ at: Wd(6, "pairs"), set: () => <><Sea /><Island garden /></>, cam: { p: [8, 4.4, 13], l: [4.6, 2.8, 8.8], fov: 32 }, cast: [c("Ty", seq([4.2, 2.2, 9.6], Math.PI, [["Plant_A_Plant", 0]])), c("Ty", seq([5.6, 2.2, 9.8], Math.PI, [["Plant_A_Plant", -20]]))] });
add({ at: Wd(6, "kept"), set: () => <><Sea night /><Island fire /></>, cam: { p: [6, 4.2, 13], l: [1, 2.8, 6], fov: 34 }, cast: boys("Sitting_Idle") });
add({ at: Wd(6, "grew"), set: () => <><Sea /><Island garden fire /></>, cam: { p: [8, 4.4, 13], l: [4.6, 2.8, 8.8], fov: 32 }, cast: [c("Ty", seq([4.2, 2.2, 9.6], Math.PI, [["Picking_Up_Object", 0, { hold: "bar" }]]))] });
add({ at: Wd(6, "argued"), set: () => <><Sea /><Island /></>, cam: { p: [-4, 5, 13], l: [1, 3, 6], fov: 34 },
  cast: [c("Ty", (g, s) => g < Wd(6, "opposite") ? seq([0, 2.2, 6], 1.57, [["Shaking_Head_No", 0]])(g, s) : path([[0, 2.2, 6], [-6, 2.2, 5]], 60)(g, Wd(6, "opposite"))),
    c("Ty", (g, s) => g < Wd(6, "opposite") ? seq([1.8, 2.2, 6], -1.57, [["Pointing", 0]])(g, s) : path([[1.8, 2.2, 6], [7.5, 2.2, 6.4]], 60)(g, Wd(6, "opposite")))] });
add({ at: Wd(6, "came"), set: () => <><Sea /><Island /></>, cam: { p: [1, 4.2, 14], l: [1, 3.2, 6], fov: 34 }, cast: [c("Ty", seq([0.2, 2.2, 6], 1.57, [["Head_Nod_Yes", 0]])), c("Ty", seq([1.6, 2.2, 6], -1.57, [["Clapping", 0]]))] });
add({ at: s6(7), set: () => <><Sea dusk /><Island fire /><Ship p={[30, 0, 40]} rot={-0.9} /></>, cam: { p: [44, 6, 56], l: [30, 5, 40], p2: [42, 6, 52], fov: 34 },
  cast: [c("The_Boss", seq([30, 2.6, 36], -2.6, [["Pointing_Forward", 0, { hat: "ranger" }]]))] });
add({ at: Wd(6, "spotted"), set: () => <><Sea dusk /><Island fire /></>, cam: { p: [26, 6, 40], l: [1, 3, 6], fov: 30 } });
add({ at: Wd(6, "all"), set: () => <><Sea dusk /><Island fire /><Ship p={[12, 0, 22]} rot={-0.6} /></>, cam: { p: [6, 4.6, 16], l: [1, 3.4, 6], fov: 36 }, cast: BOYS6.map((q, i) => c("Ty", seq(q, 0.6, [[i % 2 ? "Waving" : "Cheering", -i * 6]]))) });
add({ at: s6(8), set: () => <><Sea night /><Island fire /></>, cam: { p: [7, 5, 15], l: [1, 2.8, 6], p2: [5, 4.4, 12], fov: 36 }, cast: boys("Sitting_Laughing") });

// ===== 7. DAY 100 - THE NEW RULES =====
const s7 = (p: number, k = 0) => P(7, p, k);
const seated = (clip = "Sitting_Talking") => MEET.seats.map((q, i) => c(["Ty", "Kaya", "Elizabeth", "The_Boss", "Big_Vegas"][i], seq([q[0], 0.55, q[2]], Math.atan2(MEET.speaker[0] - q[0], MEET.speaker[2] - q[2]), [[clip, -i * 11]])));
add({ at: nlStart[7], set: () => <Meeting />, cam: { p: [-20, 12, 16], l: [0, 2, -4], fov: 40 } });
add({ at: s7(0), set: () => <Meeting />, cam: { p: [-14, 6, 10], l: [0, 2, -4], p2: [-10, 5, 8], fov: 38 }, cast: seated(), aj: seq(MEET.speaker, Math.PI, [["Talking", 0]]) });
add({ at: s7(1), set: () => <Meeting />, cam: { p: [0.4, 3.4, 4.6], l: [0.2, 2.6, -3], fov: 36 }, cast: seated(), aj: seq(MEET.speaker, Math.PI, [["Talking", 0]]) });
add({ at: Wd(7, "rota"), set: () => <Meeting />, cam: { p: [3.6, 3.6, -2.2], l: [6.4, 3.6, -6.2], fov: 32 }, ui: () => <Rota len={Wd(7, "if") - Wd(7, "rota")} /> });
add({ at: Wd(7, "if"), set: () => <Meeting />, cam: { p: [-6, 3.4, 3], l: [0, 2.4, -4], fov: 36 }, cast: [c("Ty", seq([-6, 0, -1], 0.8, [["Sad_Idle", 0]])), ...seated("Sitting_Disapproval")] });
add({ at: s7(2), set: () => <Meeting />, cam: { p: [0.3, 3.3, -3.6], l: [0.2, 3.1, -0.2], fov: 30 }, aj: seq(MEET.speaker, Math.PI, [["Surprised", -6, { face: "shock", once: true }]]) });
add({ at: s7(3), set: () => <Meeting />, cam: { p: [-14, 6, 10], l: [0, 2, -4], fov: 38 }, cast: seated("Sitting_Idle"), ui: () => <Stack len={s7(4) - s7(3)} at={[Wd(7, "meetings") - s7(3), Wd(7, "rotas") - s7(3), Wd(7, "rules", 0) - s7(3), Wd(7, "punishments") - s7(3)]} words={["MEETINGS", "ROTAS", "RULES", "PUNISHMENTS"]} /> });
add({ at: s7(4), set: () => <Meeting />, cam: { p: [-20, 12, 16], l: [0, 2, -4], fov: 40 }, cast: seated("Sitting_Idle"), ui: () => <BigLine a="YOU'VE BUILT LAWS AGAIN" len={s7(5) - s7(4)} size={100} /> });
add({ at: s7(5), set: () => <Meeting />, cam: { p: [0.4, 3.4, 4.6], l: [0.2, 2.6, -3], fov: 36 }, cast: seated("Head_Nod_Yes"), aj: seq(MEET.speaker, Math.PI, [["Shrugging", 0]]) });
add({ at: Wd(7, "nearly"), set: () => <Stele />, cam: { p: [7, 3.6, 8], l: [0, 4.4, 0], p2: [5, 3.8, 6], fov: 36 },
  ui: () => <FactCard place="BABYLON" year="c. 1754 BC" len={Wd(7, "every", 1) - Wd(7, "nearly")} lines={["King Hammurabi", "282 laws carved into a stone pillar", "so everyone could see them"]} /> });
add({ at: Wd(7, "every", 1), set: () => <Meeting />, cam: { p: [-14, 6, 10], l: [0, 2, -4], fov: 38 }, cast: seated() });
add({ at: s7(6), set: () => <Street mode="night" />, cam: { p: [1.6, 3.2, -1.6], l: [0, 3.0, -6.2], fov: 30 }, aj: seq([0, 0, -6.2], 0.2, [["Thinking", 0]]), ui: () => <BigLine a="IT WAS NEVER THE LAWS" len={s7(7) - s7(6)} size={100} /> });
add({ at: s7(7), set: () => <Street />, cam: { p: [-1.0, 3.2, 3.0], l: [-4.0, 2.6, -6.2], fov: 32 },
  cast: [c("The_Boss", seq([-5.4, 0, -6.2], 1.4, [["Writing", 0, { holdL: "note" }]])), c("Kaya", seq([-2.8, 0, -6.2], -1.4, [["Talking", 0]]))], ui: () => <ClockPill text="CHICAGO · TOM TYLER'S STUDY" /> });
add({ at: Wd(7, "surprised"), set: () => <Street />, cam: { p: [-9, 4, 3], l: [-4, 2.6, -6.2], fov: 36 },
  cast: [c("The_Boss", seq([-5.4, 0, -6.2], 1.4, [["Writing", 0, { holdL: "note" }]])), c("Kaya", seq([-2.8, 0, -6.2], -1.4, [["Head_Nod_Yes", 0]]))],
  ui: () => <InfoCard title="WHY PEOPLE OBEY THE LAW" len={s7(8) - Wd(7, "surprised")} step={Math.round((Wd(7, "fairly") - Wd(7, "most")) / 3)} rows={[["Fear of punishment", "not the main reason"], ["Rules feel fair", "main reason", YEL], ["Being treated fairly", "main reason", YEL]]} /> });
add({ at: s7(8), set: () => <Street mode="night" extra={NIGHT_LIGHT("red")} />, cam: { p: [9, 4.4, 6], l: [1.0, 2.4, -5.4], fov: 34 }, aj: seq([1.0, 0, -5.4], 0.0, [["Neutral_Idle", 0]]), ui: () => <ClockPill text="3:04 AM" /> });
add({ at: s7(9), set: () => <Meeting />, cam: { p: [-14, 6, 10], l: [0, 2, -4], p2: [-20, 10, 15], fov: 38 }, cast: seated("Clapping"), aj: seq(MEET.speaker, Math.PI, [["Happy_Idle", 0]]) });

// ===== 8. SO... WHAT WOULD YOU DO? =====
const s8 = (p: number, k = 0) => P(8, p, k);
add({ at: nlStart[8], set: () => <Street mode="blackout" />, cam: { p: [-24, 14, 18], l: [0, 2, -8], fov: 40 } });
add({ at: s8(0), set: () => <Street mode="blackout" />, cam: { p: [-10, 3.2, 4], l: [4, 3, -8], p2: [-4, 3.2, 4], fov: 36 } });
add({ at: s8(1), set: () => <Street mode="night" />, cam: { p: [-2.0, 3.4, 3.0], l: [-5.4, 2.6, -6.2], fov: 34 }, cast: NB.map(([m, p, r], i) => c(m, seq(p, r, [["Looking_Around", -i * 9]]))) });
add({ at: s8(2), set: (s) => <Bedroom2 s={s} />, cam: { p: [4.1, 3.9, -10.4], l: [3.75, 3.45, -5], p2: [3.95, 3.85, -8.6], fov: 26 }, aj: seq(BED.stand, Math.PI, [["Thinking", 0]]) });
add(old({ at: s8(3), set: () => <Downtown old />, cam: { p: [-10, 14, 20], l: [0, 2, -8], fov: 40 } }));
add({ at: Wd(8, "new"), set: () => <Street mode="blackout" />, cam: { p: [-4, 3.2, 3], l: [-10, 2.4, -6], p2: [2, 3.2, 3], l2: [-2, 2.4, -6], fov: 34 },
  cast: [c("Kaya", path([[-16, 0, -6.0], [0, 0, -6.0]], 150, { holdL: "torch", torch: 1 })), c("Elizabeth", path([[-17, 0, -7.0], [-1, 0, -7.0]], 150))] });
add({ at: Wd(8, "on"), set: () => <><Sea night /><Island fire /></>, cam: { p: [7, 5, 15], l: [1, 2.8, 6], fov: 36 }, cast: boys("Sitting_Idle") });
add({ at: s8(4), set: () => <Street mode="dusk" />, cam: { p: [0.5, 3.3, -2.2], l: [0.2, 3.0, -6.2], fov: 30 }, aj: seq([0, 0, -6.2], 0, [["Neutral_Idle", 0]]) });
add({ at: Wd(8, "smashes"), set: () => <Downtown smashed={[3]} />, cam: { p: [7.2, 3.0, -3.0], l: [4.4, 2.8, -6.4], fov: 32 }, aj: seq([4.2, 0, -5.6], 0.86, [["Holding_Idle", 0, { hold: "rock" }]]) });
add({ at: Wd(8, "person", 1), set: () => <Street />, cam: { p: [14.4, 3.2, -4.4], l: [12, 3.0, -8.2], fov: 30 }, aj: seq(NBR, Math.PI, [["Holding_Idle", 0, { hold: "note" }]]), cast: [c("Elizabeth", seq(DOOR2, 0, [["Head_Nod_Yes", 0]]))] });
add({ at: s8(6), set: () => <Street mode="dusk" />, cam: { p: [0.6, 3.4, -1.0], l: [0.2, 3.0, -6.2], fov: 30 }, aj: seq([0, 0, -6.2], 0, [["Waving", 0]]), ui: () => <Comment len={s8(7) - s8(6)} /> });
add({ at: s8(7), set: () => <Street mode="dusk" />, cam: { p: [16, 3.2, -1], l: [12, 2.6, -8.2], p2: [20, 6, 4], fov: 32 }, aj: path([[6, 0, -5.6], NBR], 50, {}, "Walking", "Waving", { rot: Math.PI }),
  cast: [c("Elizabeth", seq(DOOR2, 0, [["Neutral_Idle", 0], ["Waving", 60]]))] });
add({ at: nlStart[9], set: () => <Street mode="dusk" />, cam: { p: [20, 6, 4], l: [12, 2.6, -8.2], p2: [26, 14, 14], fov: 34 } });

S.sort((a, b) => a.at - b.at);
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : NL_FRAMES }));

// ---------------- overlays ----------------
const OldFilm: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}><AbsoluteFill style={{ background: "rgba(150,110,60,0.38)", mixBlendMode: "color" }} />
    <AbsoluteFill style={{ background: `rgba(255,240,200,${0.04 + 0.04 * Math.sin(f * 1.7)})` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(30,20,10,0.55) 100%)" }} />
    {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ position: "absolute", left: `${(i * 37 + f * 13) % 100}%`, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.16)" }} />)}</AbsoluteFill>; };
const ClockPill: React.FC<{ text: string }> = ({ text }) => { const f = useCurrentFrame(); const k = ramp(f, 4, 14);
  return <div style={{ position: "absolute", top: 54, right: 70, opacity: k, transform: `translateY(${(1 - k) * -14}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#fff", ...glass, padding: "14px 26px", borderRadius: 14 }}>{text}</div>; };
const fade = (f: number, len: number) => ramp(f, 0, 8) * (1 - ramp(f, len - 10, len));
const Quote: React.FC<{ len: number; text: string; who: string }> = ({ len, text, who }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.55 * fade(f, len)})` }}>
    <div style={{ maxWidth: 1300, textAlign: "center", fontFamily: FONT, color: "#fff", opacity: fade(f, len) }}>
      <div style={{ fontSize: 140, color: YEL, lineHeight: 0.6, fontWeight: 900 }}>"</div>
      <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.25, ...pop(f, 4) }}>{text}</div>
      <div style={{ fontSize: 30, fontWeight: 600, marginTop: 30, color: "#d8dce6", letterSpacing: 2, ...pop(f, 16) }}>— {who}</div></div></AbsoluteFill>; };
const Dots: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame(); const red = ramp(f, 40, 60);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.6 * fade(f, len)})` }}>
    <div style={{ opacity: fade(f, len), textAlign: "center", fontFamily: FONT }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(40, 22px)", gap: 6 }}>
        {Array.from({ length: 400 }, (_, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: [37, 141, 262, 318].includes(i) ? `rgb(${200 + 55 * red},${200 - 160 * red},${200 - 160 * red})` : "#d8dce6", opacity: ramp(f, i * 0.05, i * 0.05 + 6) }} />)}</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26, fontSize: 38, fontWeight: 800 }}><span style={{ color: "#fff" }}>A MILLION+ PEOPLE</span><span style={{ color: "#ff5a4a", opacity: red }}>A SMALL GROUP</span></div></div></AbsoluteFill>; };
const Vs: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame();
  const box = (y: string, a: string, b: string, col: string, at: number) => <div style={{ width: 600, padding: "34px 40px", ...glass, borderTop: `8px solid ${col}`, ...pop(f, at) }}>
    <div style={{ fontSize: 96, fontWeight: 900, color: col }}>{y}</div><div style={{ fontSize: 36, fontWeight: 700, marginTop: 8 }}>{a}</div><div style={{ fontSize: 36, fontWeight: 700, color: "#cfd5e0" }}>{b}</div></div>;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 60, flexDirection: "row", background: `rgba(0,0,0,${0.5 * fade(f, len)})`, opacity: fade(f, len) }}>
    {box("1977", "Same city. Same darkness.", "Fires and looting", "#ff5a4a", 0)}{box("2003", "Same city. Same darkness.", "A calm night", "#5ad18a", 12)}</AbsoluteFill>; };
const List: React.FC<{ len: number; at: number[] }> = ({ len, at }) => { const f = useCurrentFrame(); const rows = ["Who's old", "Who needs medicine", "Who has a generator", "Who can cook for 20"];
  return <div style={{ position: "absolute", top: 110, right: 90, width: 560, padding: "30px 36px", background: "#f6f0e2", color: "#1b1b1b", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", transform: `rotate(-2deg)`, opacity: fade(f, len), fontFamily: FONT }}>
    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: "#c0392b" }}>OUR STREET</div>
    {rows.map((r, i) => <div key={i} style={{ fontSize: 36, fontWeight: 700, marginTop: 14, ...pop(f, at[i]) }}>☐ {r}</div>)}</div>; };
const Rota: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame(); const rows = [["MON", "Ty"], ["TUE", "Kaya"], ["WED", "Mrs E."], ["THU", "You"], ["FRI", "Big V."]];
  return <div style={{ position: "absolute", top: 110, left: 90, width: 520, padding: "30px 36px", background: "#f6f0e2", color: "#1b1b1b", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", transform: "rotate(1.5deg)", opacity: fade(f, len), fontFamily: FONT }}>
    <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 4, color: "#2f6fa8" }}>WATER PUMP ROTA</div>
    {rows.map(([d, n], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 700, marginTop: 10, ...pop(f, 6 + i * 5) }}><span>{d}</span><span style={{ color: n === "You" ? "#c0392b" : "#1b1b1b" }}>{n}</span></div>)}</div>; };
const Stack: React.FC<{ len: number; at: number[]; words: string[] }> = ({ len, at, words }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.5 * fade(f, len)})`, opacity: fade(f, len) }}>
    {words.map((w, i) => <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, lineHeight: 1.05, color: i === words.length - 1 ? YEL : "#fff", ...pop(f, at[i]) }}>{w}</div>)}</AbsoluteFill>; };
const Comment: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", bottom: 180, right: 90, width: 640, padding: "26px 32px", background: "rgba(245,247,252,0.95)", borderRadius: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.4)", fontFamily: FONT, ...pop(f, 4), opacity: fade(f, len) }}>
    <div style={{ fontSize: 24, fontWeight: 800, color: "#5a6270" }}>COMMENTS</div>
    <div style={{ fontSize: 34, fontWeight: 700, color: "#151820", marginTop: 8 }}>I'd be the one with the list…</div></div>; };
const EndCard2: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(3,6,11,${0.75 * ramp(f, 0, 12)})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff" }}>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 8, color: YEL, ...pop(f, 0) }}>WHAT IF…?</div>
      <div style={{ fontSize: 86, fontWeight: 900, lineHeight: 1.05, marginTop: 16, ...pop(f, 8) }}>WHICH WORLD SHOULD<br />WE DROP YOU IN NEXT?</div>
      <div style={{ display: "inline-block", marginTop: 40, background: YEL, color: "#111", fontWeight: 800, fontSize: 34, padding: "16px 40px", borderRadius: 999, ...pop(f, 24) }}>SUBSCRIBE · TELL ME IN THE COMMENTS</div></div></AbsoluteFill>; };
const pop = (f: number, at: number) => { const k = ramp(f, at, at + 8); return { opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${0.94 + 0.06 * k})` }; };
const Notifs: React.FC<{ s: number }> = () => { const f = useCurrentFrame();
  const items = [["NEWS", "BREAKING: All laws end at midnight"], ["Mum", "Have you seen the news??"], ["NEWS", "Police told to stand down"], ["Tolu", "is this real 😳"], ["NEWS", "LIVE: What happens now?"]];
  return <div style={{ position: "absolute", right: 70, top: 90, width: 560, display: "flex", flexDirection: "column", gap: 14 }}>
    {items.map(([a, b], i) => <div key={i} style={{ ...pop(f, i * 7), background: "rgba(245,247,252,0.94)", borderRadius: 26, padding: "18px 24px", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", fontFamily: FONT }}>
      <div style={{ fontSize: 22, fontWeight: 800, color: a === "NEWS" ? "#d0202a" : "#5a6270", letterSpacing: 1 }}>{a}</div>
      <div style={{ fontSize: 30, fontWeight: 700, color: "#151820", marginTop: 4 }}>{b}</div></div>)}</div>; };
const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK - 12, HOOK);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 70, background: "linear-gradient(180deg, rgba(0,0,0,0.72), rgba(0,0,0,0) 60%)", opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 900, lineHeight: 1.02, textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 78, letterSpacing: 4, ...pop(f, 0) }}>WHAT IF ALL LAWS</div>
      <div style={{ fontSize: 150, color: YEL, letterSpacing: 4, ...pop(f, 8) }}>DISAPPEARED</div>
      <div style={{ fontSize: 96, letterSpacing: 4, ...pop(f, 16) }}>TOMORROW?</div></div></AbsoluteFill>; };
const KEY = /^(laws|laws\.|none\.|police\.|courts\.|prisons\.|anything\.|trust\?|door\?|midnight,|crazy\.|same)/i;
const PHR = WA.map((ws) => { const o: { a: number; b: number }[] = []; let a = 0; for (let i = 0; i < ws.length; i++) { const brk = /[.,?!:"]$/.test(ws[i].w) || i - a >= 5 || (i + 1 < ws.length && ws[i + 1].p !== ws[i].p);
  if (brk) { o.push({ a, b: i }); a = i + 1; } } return o; });
const Caption: React.FC<{ v?: boolean }> = ({ v }) => { const f = useCurrentFrame();
  let sec = -1; for (let i = 0; i < WA.length; i++) if (f >= nlVoice[i] - 2 && f < nlVoice[i] + NL_SECS[i].dur + 6) sec = i; if (sec < 0) return null;
  const ws = WA[sec]; const L = PHR[sec]; const k = L.findIndex((x, j) => f >= ws[x.a].at - 2 && f < (L[j + 1] ? ws[L[j + 1].a].at - 2 : ws[x.b].end + 8)); if (k < 0) return null; const ph = L[k];
  return <div style={{ position: "absolute", left: v ? 70 : 220, right: v ? 70 : 220, bottom: v ? 560 : 70, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: v ? 76 : 54, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill",
    transform: `scale(${interpolate(f, [ws[ph.a].at - 2, ws[ph.a].at + 3], [0.92, 1], clamp)})` } as React.CSSProperties}>
    {ws.slice(ph.a, ph.b + 1).map((x, i) => <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff", opacity: f >= x.at - 1 ? 1 : 0.5 }}>{x.w} </span>)}</div>; };

// ---------------- sound ----------------
const fs = (n: string) => staticFile(`sfx/fs/${n}.mp3`);
const SPEAK = (() => { const n = NL_FRAMES + 10; const a = new Float32Array(n); WA.flat().forEach((w) => { for (let g = w.at - 3; g <= w.end + 3; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.34) : v * 0.93; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number];
const SFX: Sfx[] = [
  [40, "384485_cell_phone_vibrate_wood_table_loopable_w", 0.5], [s0(0) - 6, "384485_cell_phone_vibrate_wood_table_loopable_w", 0.6],
  ...[0, 1, 2, 3].map((i) => [s0(1) + 8 + i * 11, "279004_Channel_Switch_wav", 0.35] as Sfx),
  [s0(6, 9) + 34, "553297_Knock_on_Door_Wood_Knocking_3_Times_on_W", 0.9],
];
const Sounds: React.FC = () => <>
  {SFX.map(([at, n, v], i) => <Sequence key={i} from={Math.round(at)} layout="none"><Audio src={fs(n)} volume={(x) => 1.8 * v * duck(Math.round(at) + x)} /></Sequence>)}
  <Sequence from={s0(4)} durationInFrames={s0(6) - s0(4)} layout="none"><Audio src={fs("817016_Morning_Birds_from_Balcony")} volume={(x) => 0.5 * duck(s0(4) + x) * interpolate(x, [0, 24, s0(6) - s0(4) - 24, s0(6) - s0(4)], [0, 1, 1, 0], clamp)} /></Sequence>
  <Sequence from={0} layout="none"><Audio src={staticFile("music/slowspooky.mp3")} loop volume={(x) => 0.22 * (0.45 + 0.55 * duck(x)) * interpolate(x, [0, 24], [0, 1], clamp)} /></Sequence>
  {NL_SECS.map((s, i) => <Sequence key={`v${i}`} from={nlVoice[i]} durationInFrames={s.dur + 12} layout="none"><Audio src={staticFile(`media/nolaw/v${String(i).padStart(2, "0")}.mp3`)} /></Sequence>)}
</>;

// ---------------- the film ----------------
const CAST_NAMES = ["Ty", "Kaya", "Elizabeth", "The_Boss", "Big_Vegas"];
const MODELS: Record<string, THREE.Group> = {}; let castOk = false;
const useReady = () => {
  const [ok, setOk] = useState(!!aj && castOk); const [h] = useState(() => (aj && castOk ? null : delayRender("cast", { timeoutInMilliseconds: 240000 })));
  useEffect(() => { if (!ok) Promise.all([loadAj(), ...CAST_NAMES.map((n) => loadModel(n).then((g) => { MODELS[n] = g; }))]).then(() => {
    const hh = (g: THREE.Object3D) => { const b = new THREE.Box3().setFromObject(g); return b.max.y - b.min.y; }; const ha = hh(aj!);
    const want: Record<string, number> = { Ty: 0.95, Kaya: 1.0, Elizabeth: 1.02, The_Boss: 1.08, Big_Vegas: 1.1 };
    CAST_NAMES.forEach((n) => { MODELS[n].userData.fit = (ha / Math.max(1e-6, hh(MODELS[n]))) * (want[n] ?? 1); }); castOk = true; setOk(true); }); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
const ShotView: React.FC<{ s: Shot & { end: number } }> = ({ s }) => <AbsoluteFill style={{ background: "#000" }}>
  <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 500 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={s.cam} s={s.at} e={s.end} />
    {s.set(s.at, s.end)}
    {s.cast?.map((k, i) => <Aj key={"c" + i} start={s.at} act={(g) => k.act(g, s.at)} model={MODELS[k.m]} />)}
    {s.aj && <Aj start={s.at} act={(g) => s.aj!(g, s.at)} />}
  </ThreeCanvas>
  {s.tint === "old" && <OldFilm />}
  {s.ui?.(s.at, s.end)}
</AbsoluteFill>;
export const NoLaw: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    <Caption />
    {NL_SECS.map((sc, i) => i > 0 && i < NL_SECS.length && f >= nlStart[i] && f < nlStart[i + 1] ? <Sequence key={`t${i}`} from={nlStart[i]} durationInFrames={nlStart[i + 1] - nlStart[i]} layout="none"><TitleCard day={sc.day} title={sc.title} dim={0.35} />{sc.day !== "SO..." && <DayTag day={sc.day} />}</Sequence> : null)}
    <Sequence from={0} durationInFrames={HOOK} layout="none"><Hook /></Sequence>
    <Sequence from={nlStart[9]} layout="none"><EndCard2 /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [NL_FRAMES - 16, NL_FRAMES], [0, 1], clamp), pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 6], [0.6, 0], clamp), pointerEvents: "none" }} />
    <Sounds />
  </AbsoluteFill>; };
export const NL_MIDS = SHOTS.map((s) => [Math.round((s.at + s.end) / 2), s.end - s.at]);
export const NoLawSound: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Sounds /></AbsoluteFill>;

// ---------------- thumbnail plates (4 frames, one per option) ----------------
type TPk = { set: React.ReactNode; cam: CamK; aj: Act; key: V3; keyCol: string; keyI?: number; cast?: CastM[] };
const NT: TPk[] = [
  { set: <Downtown mode="blackout" smashed={[0, 1, 3, 4]} fire={2} boxes />, cam: { p: [-2.80, 3.1, 5.40], l: [-3.35, 3.0, 1.20], fov: 34, hand: 0 },
    aj: { clip: "mx:Surprised", t0: -21, once: true, pos: [-2.2, 0, 1.2], rot: -0.12, face: "shock" }, key: [-1.50, 3.3, 2.70], keyCol: "#ffb27a", keyI: 22 },
  { set: <Street mode="night" extra={<Car p={[-4, 0, -6.5]} rot={Math.PI / 2} police lights={1} />} />, cam: { p: [-0.20, 3.1, 5.40], l: [-0.75, 3.0, 1.20], fov: 34, hand: 0 },
    aj: { clip: "mx:Surprised", t0: -20, once: true, pos: [0.4, 0, 1.2], rot: -0.12, face: "shock" }, key: [1.10, 3.3, 2.70], keyCol: "#cfe0ff", keyI: 22 },
  { set: <Downtown mode="blackout" smashed={[1, 3]} fire={2} />, cam: { p: [-2.80, 3.1, 5.40], l: [-3.35, 3.0, 1.20], fov: 34, hand: 0 },
    aj: { clip: "mx:Neutral_Idle", t0: 0, pos: [-2.2, 0, 1.2], rot: -0.12, face: "shock", phoneHigh: 1 }, key: [-1.50, 3.3, 2.70], keyCol: "#e6eeff", keyI: 22 },
  { set: <Downtown smashed={[0, 2, 3, 5]} boxes />, cam: { p: [-1.00, 3.1, 5.40], l: [-1.55, 3.0, 1.20], fov: 34, hand: 0 },
    aj: { clip: "mx:Surprised", t0: -18, once: true, pos: [-0.4, 0, 1.2], rot: -0.12, face: "shock" }, key: [0.30, 3.3, 2.70], keyCol: "#fff1dc", keyI: 10,
    cast: [c("Ty", () => ({ clip: "mx:Running", t0: 0, pos: [-6, 0, -5.4], rot: -Math.PI / 2, face: "flat", hold: "bag" }))] },
];
export const NoLawThumb: React.FC = () => { const ok = useReady(); const f = useCurrentFrame(); if (!ok) return null; const t = NT[Math.min(3, f)];
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 500 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={t.cam} s={0} e={1} />{t.set}
    <pointLight position={t.key} intensity={t.keyI ?? 22} distance={6} decay={1.6} color={t.keyCol} />
    {t.cast?.map((k, i) => <Aj key={"c" + i} start={0} act={(g) => k.act(g + 10, 0)} model={MODELS[k.m]} />)}
    <Aj start={0} act={() => ({ ...t.aj, t0: t.aj.t0 - f })} />
  </ThreeCanvas></AbsoluteFill>; };

// ---------------- vertical Short: the cold open, ends on the knock ----------------
const SH_IN = 40; // start where the phone begins to buzz
const SH_CUT = s0(7) - 4; // just before "Let's find out"
const SH_END = 96;
export const NLS_FRAMES = SH_CUT - SH_IN + SH_END;
const vfov = (x = 30) => 2 * Math.atan(Math.tan((x * Math.PI) / 360) * 1.75) * 180 / Math.PI;
const SH_CAM: Record<number, Partial<CamK>> = { 2: { l: [-0.9, 2.75, -1.4] } };
const SShot: React.FC<{ s: Shot & { end: number }; i: number }> = ({ s, i }) => <AbsoluteFill style={{ background: "#000" }}>
  <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.05, far: 500 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={{ ...s.cam, fov: vfov(s.cam.fov), ...(SH_CAM[i] ?? {}) }} s={s.at} e={s.end} />
    {s.set(s.at, s.end)}
    {s.cast?.map((k, j) => <Aj key={"c" + j} start={s.at} act={(g) => k.act(g, s.at)} model={MODELS[k.m]} />)}
    {s.aj && <Aj start={s.at} act={(g) => s.aj!(g, s.at)} />}
  </ThreeCanvas>
  {s.ui && <AbsoluteFill style={{ transform: "translate(-20px, 650px) scale(0.68)", transformOrigin: "100% 0" }}>{s.ui(s.at, s.end)}</AbsoluteFill>}
</AbsoluteFill>;
const ShortHead: React.FC = () => { const f = useCurrentFrame(); const big = 1 - ramp(f, SH_IN + 70, SH_IN + 82);
  return <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 1.0, textShadow: "0 8px 40px rgba(0,0,0,0.9)", transform: `scale(${0.62 + 0.38 * big})`, transformOrigin: "50% 0" }}>
    <div style={{ fontSize: 74, ...pop(f, SH_IN) }}>WHAT IF ALL LAWS</div>
    <div style={{ fontSize: 124, color: YEL, ...pop(f, SH_IN + 4) }}>DISAPPEARED</div>
    <div style={{ fontSize: 92, ...pop(f, SH_IN + 8) }}>TOMORROW?</div></div>; };
const ShortEnd: React.FC = () => { const f = useCurrentFrame(); const click = ramp(f, 52, 56) * (1 - ramp(f, 58, 64));
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(3,6,11,${0.82 * ramp(f, 0, 10)})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", padding: "0 70px" }}>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.1, ...pop(f, 2) }}>WHO'S AT<br />THE DOOR?</div>
      <div style={{ fontSize: 40, fontWeight: 700, color: "#cfd5e0", marginTop: 30, lineHeight: 1.3, ...pop(f, 14) }}>Real history has the answer.<br />It's not what you think.</div>
      <div style={{ marginTop: 60, ...pop(f, 28) }}><div style={{ display: "inline-block", background: YEL, color: "#111", fontWeight: 900, fontSize: 46, padding: "26px 54px", borderRadius: 999, transform: `scale(${1 - 0.06 * click})` }}>▶ FULL VIDEO ON MY CHANNEL</div></div></div></AbsoluteFill>; };
const ShortSounds: React.FC = () => <>
  {SFX.map(([at, n, v], i) => <Sequence key={i} from={Math.round(at)} layout="none"><Audio src={fs(n)} volume={(x) => 1.8 * v * duck(Math.round(at) + x)} /></Sequence>)}
  <Sequence from={s0(4)} durationInFrames={s0(6) - s0(4)} layout="none"><Audio src={fs("817016_Morning_Birds_from_Balcony")} volume={(x) => 0.5 * duck(s0(4) + x) * interpolate(x, [0, 24, s0(6) - s0(4) - 24, s0(6) - s0(4)], [0, 1, 1, 0], clamp)} /></Sequence>
  <Sequence from={SH_IN} layout="none"><Audio src={staticFile("music/slowspooky.mp3")} volume={(x) => 0.22 * (0.45 + 0.55 * duck(x + SH_IN)) * interpolate(x, [0, 12, NLS_FRAMES - 30, NLS_FRAMES], [0, 1, 1.6, 0], clamp)} /></Sequence>
  <Sequence from={nlVoice[0]} durationInFrames={SH_CUT - nlVoice[0]} layout="none"><Audio src={staticFile("media/nolaw/v00.mp3")} /></Sequence>
</>;
const SH_SHOTS = SHOTS.map((s, i) => ({ s, i })).filter(({ s }) => s.at < SH_CUT && s.end > SH_IN);
export const NoLawShort: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const g = f + SH_IN;
  return <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={-SH_IN} layout="none">
      {SH_SHOTS.filter(({ s }) => g >= s.at - 1 && g < Math.min(s.end, SH_CUT + SH_END) + 1).map(({ s, i }) => <Sequence key={i} from={s.at} durationInFrames={(i === SH_SHOTS[SH_SHOTS.length - 1].i ? SH_CUT + SH_END : s.end) - s.at} layout="none"><SShot s={s} i={i} /></Sequence>)}
      {g < SH_CUT && <Caption v />}
      <ShortHead />
      <ShortSounds />
    </Sequence>
    <Sequence from={SH_CUT - SH_IN} layout="none"><ShortEnd /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [NLS_FRAMES - 8, NLS_FRAMES], [0, 1], clamp), pointerEvents: "none" }} />
  </AbsoluteFill>; };
export const NLS_MIDS = SH_SHOTS.map(({ s, i }) => [i, Math.round((Math.max(s.at, SH_IN) + Math.min(s.end, SH_CUT)) / 2) - SH_IN]);
