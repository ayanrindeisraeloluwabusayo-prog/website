// "What if you were trapped in a cave for 30 days?" version 2: the owner asked for Aj to ACT every line
// (bring out the water bottle, open the bag and lay out what he has, walk, fall, push, shiver...) in real
// 3D sets the camera moves through, with many locations instead of one background.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, continueRender, delayRender, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Act, Aj, aj, loadAj, loadModel, setAjFps, Prop } from "./AjHost";
import { SECS } from "./cave30Words";
import { FONT } from "./cards";
import { Entrance, Breath, Chamber, CH, DustCloud, GroundItem, LightBeam, OUT, Outside, RedCar, Rockfall, TallyMarks, Tunnel } from "./caveSets";
import { voiceAt, CARD, Caption, DayTag, EndCard, Hook, InfoCard, P, Sfx, Sounds, TitleCard, YEL, glass, pop, Outro, secStart, BEDS, BigLine } from "./Cave30";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const V2_END = secStart[2]; // the sample: cold open + day 1

// ---------------- acting helpers ----------------
type ActFn = (g: number, s: number) => Act;
type Step = [string, number, Partial<Act>?];  // [Mixamo clip, start offset (frames, from shot start or absolute if > 1000), extra]
/** a chain of movements in one place. Offsets are frames after the shot start. */
const seq = (pos: V3, rot: number, steps: Step[], all: Partial<Act> = {}): ActFn => (g, s) => {
  let k = 0; for (let i = 0; i < steps.length; i++) if (g >= s + steps[i][1]) k = i;
  const [c, off, o] = steps[k]; return { clip: "mx:" + c, t0: s + off, pos, rot, face: "flat", ...all, ...(o ?? {}) };
};
/** walk along points over dur frames, then hold `end` clip */
const path = (pts: V3[], dur: number, o: Partial<Act> = {}, clip = "Walking", end = "Neutral_Idle", eo: Partial<Act> = {}): ActFn => (g, s) => {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const t = Math.min(1, Math.max(0, (g - s) / dur)) * L[L.length - 1]; let i = 1; while (i < pts.length - 1 && L[i] < t) i++;
  const u = (t - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); const pos = lerp3(pts[i - 1], pts[i], Math.min(1, u));
  const rot = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]);
  return g - s < dur ? { clip: "mx:" + clip, t0: s, pos, rot, face: "flat", ...o } : { clip: "mx:" + end, t0: s + dur, pos: pts[pts.length - 1], rot, face: "flat", ...o, ...eo };
};
const with_ = (fn: ActFn, extra: (g: number, s: number) => Partial<Act>): ActFn => (g, s) => ({ ...fn(g, s), ...extra(g, s) });

// ---------------- camera ----------------
type CamK = { p?: V3; l?: V3; p2?: V3; l2?: V3; fov?: number; hand?: number; shake?: number; follow?: (g: number) => { p: V3; l: V3 } };
const CamRig: React.FC<{ c: CamK; s: number; e: number }> = ({ c, s, e }) => {
  const g = useCurrentFrame() + s; const { camera } = useThree(); const cam = camera as THREE.PerspectiveCamera;
  let p: V3, l: V3; if (c.follow) ({ p, l } = c.follow(g)); else { const t = ease(Math.min(1, Math.max(0, (g - s) / Math.max(1, e - s)))); p = lerp3(c.p!, c.p2 ?? c.p!, t); l = lerp3(c.l!, c.l2 ?? c.l!, t); }
  const h = c.hand ?? 0.03; const sk = (c.shake ?? 0) * Math.max(0, 1 - (g - s) / 70);
  const jx = h * Math.sin(g / 23) + h * 0.6 * Math.sin(g / 9.7) + sk * Math.sin(g * 2.3), jy = h * 0.7 * Math.sin(g / 17 + 1) + sk * Math.cos(g * 2.9);
  cam.position.set(p[0] + jx, p[1] + jy, p[2]); cam.lookAt(l[0] + jx * 0.5, l[1] + jy * 0.5, l[2]); if (cam.fov !== (c.fov ?? 30)) { cam.fov = c.fov ?? 30; cam.updateProjectionMatrix(); }
  return null;
};

// ---------------- lighting presets ----------------
type Look = "cave" | "dark" | "tunnel" | "none" | "cold";
const Lights: React.FC<{ look: Look }> = ({ look }) => {
  if (look === "cave") return <><color attach="background" args={["#07080a"]} /><hemisphereLight args={["#a9bbe0", "#4a3e33", 1.6]} />
    <pointLight position={[3, 5, 7]} intensity={40} distance={20} decay={1.2} color="#d6e0ff" /><pointLight position={[-4, 3, 3]} intensity={18} distance={14} decay={1.2} color="#ffc98f" /></>;
  if (look === "cold") return <><color attach="background" args={["#050608"]} /><hemisphereLight args={["#7f96d8", "#20242e", 1.1]} />
    <pointLight position={[3, 5, 7]} intensity={30} distance={20} decay={1.2} color="#a9bcff" /></>;
  if (look === "dark") return <><color attach="background" args={["#020204"]} /><ambientLight intensity={0.35} color="#6b7fd6" />
    <directionalLight position={[-2, 5, -6]} intensity={3} color="#6b8cff" /><pointLight position={[4, 3, 5]} intensity={14} distance={12} decay={1.2} color="#8fa2ff" /></>;
  if (look === "tunnel") return <><color attach="background" args={["#030303"]} /><hemisphereLight args={["#6b7896", "#1a1612", 2.2]} /></>;
  return null;
};

// ---------------- shots ----------------
type Shot = { at: number; set: (s: number, e: number) => React.ReactNode; look?: Look; cam: CamK; aj?: ActFn; ajGhost?: boolean; ui?: (s: number, e: number) => React.ReactNode; fx?: (s: number, e: number) => React.ReactNode; tint?: string };
const S: Shot[] = [];
const add = (sh: Shot) => S.push(sh);

// positions
const AJ: V3 = [0.6, 0, 0.4];                 // his spot in the chamber
const TALLY_AT: V3 = [5.6, 0, -1.4];            // in front of the scratch wall
const LIE: V3 = [4.2, 0.05, 0.4]; const LIE_ROT = 1.9;               // lying near the wall
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const CAR_ROT = 1.89; const CS = 1.45; const carW = (v: V3): V3 => { const r = rotY([v[0] * CS, v[1], v[2] * CS], CAR_ROT); return [OUT.car[0] + r[0], r[1], OUT.car[2] + r[2]]; };
const ROAD0: V3 = [-40, 0, 14];
const DOOR_OUT = carW([2.4, 0, 0.2]);           // where he stands after getting out
const MOUTH: V3 = [0, 0, -14.6];

// ===== COLD OPEN =====
const s0 = (p: number, k = 0) => P(0, p, k);
const chamberDark = (marks = 30) => () => <Chamber beam={0} marks={marks} />;
// hook (title over it): crane down over him lying by his thirty scratches
add({ at: 0, set: chamberDark(), look: "dark", cam: { p: [6, 7.5, 9], l: [4, 1.0, -0.5], p2: [5.4, 4.6, 7.4], l2: [4.4, 1.2, -0.6] }, aj: seq(LIE, LIE_ROT, [["Sleeping_Idle", 0]]) });
add({ at: s0(0), set: chamberDark(), look: "dark", cam: { p: [1.2, 0.6, 2.6], l: [4.2, 0.4, 0.3], p2: [2.2, 0.55, 1.6], l2: [4.4, 0.5, 0.3] }, aj: seq(LIE, LIE_ROT, [["Sleeping_Idle", 0]]) });
// thirty sleeps: pan along the scratches
add({ at: s0(1), set: chamberDark(), look: "dark", cam: { p: [3.6, 2.4, 0.6], l: [6.1, 2.4, -0.4], p2: [3.4, 2.1, -1.8], l2: [6.1, 1.9, -2.6], hand: 0.015 },
  fx: () => <pointLight position={[4.4, 2.6, -1.2]} intensity={3} distance={4} color="#9fb4ff" /> });
// lips cracked, body eating itself: close on his face, breath in the cold
add({ at: s0(2), set: chamberDark(), look: "dark", cam: { p: [6.2, 4.4, 4.2], l: [4.0, 0.4, 0.3], p2: [5.7, 3.8, 3.5], l2: [4.0, 0.4, 0.3] }, aj: seq(LIE, LIE_ROT, [["Sleeping_Idle", 0, { face: "sad" }]]),
  fx: () => <Breath at={[3.6, 0.65, 0.9]} every={60} /> });
// a sound above: tilt up to the crack, dust trickling
add({ at: s0(3), set: chamberDark(), look: "dark", cam: { p: [4.0, 1.4, 4.4], l: [4.2, 0.6, 0.4], p2: [3.4, 2.0, 3.6], l2: [2.4, 7.4, -3.0] },
  fx: (s) => <><pointLight position={CH.crack} intensity={2} distance={6} color="#fff0d0" /><Rockfall s={0 + 20} c={[2.2, 0, -2.8]} spread={1.2} n={8} h={7} /></> });
// A voice: his eyes snap open
add({ at: s0(4), set: chamberDark(), look: "dark", cam: { p: [5.2, 3.0, 2.6], l: [4.0, 0.4, 0.3], p2: [5.0, 2.8, 2.3] }, aj: seq(LIE, LIE_ROT, [["Sleeping_Idle", 0, { face: "shock" }]]) });
// voices before... the ghost of his mum in the dark tunnel, calling. Then she is gone.
add({ at: s0(5), set: () => <Tunnel blocked={-30} />, look: "dark", cam: { p: [0.4, 2.2, 6], l: [0, 2.0, -6], p2: [0.2, 2.1, 3.5] },
  fx: (s) => <><pointLight position={[0, 3, -5]} intensity={6 * (1 - ramp(useCurrentFrame() + s, s0(5, 9), s0(5, 13)))} distance={8} color="#8fb3ff" /></>, ajGhost: true,
  aj: seq([0, 0, -6], 0, [["Waving", 0, { face: "smile" }]]) });
add({ at: s0(5, 9), set: chamberDark(), look: "dark", cam: { p: [5.6, 1.9, 4.2], l: [4.2, 1.1, 0.3], p2: [5.2, 1.8, 3.4] }, aj: seq([4.0, 0, 0.6], 0.42, [["Sitting_Disbelief", 0, { face: "sad" }]]) });
// how did you get here? rewind: fly up out through the crack...
add({ at: s0(6), set: chamberDark(), look: "dark", tint: "rewind", cam: { p: [3.6, 1.6, 2.6], l: [4.0, 0.6, 0.4], p2: [2.3, 7.2, -3.0], l2: [2.2, 12, -3.4], fov: 40 }, aj: seq([4.0, 0, 0.6], -2.4, [["Sitting_Disbelief", 0, { face: "sad" }]]) });
// ...into the sky over the hill
add({ at: s0(6, 6), set: () => <Outside />, look: "none", tint: "rewind", cam: { p: [6, 40, -10], l: [0, 0, -16], p2: [16, 18, 14], l2: [-2, 2, -10], fov: 38 } });
add({ at: s0(7), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} /></>, look: "none", tint: "rewind", cam: { p: [16, 12, 20], l: [-4, 2, -6], p2: [10, 7, 16], l2: [-5, 2, -4] } });

// ===== DAY 1 - THE ROCKFALL =====
const s1 = (p: number, k = 0) => P(1, p, k);
const outside = (car: (g: number) => { p: V3; door?: number; lights?: boolean }) => (s: number) => { const C = () => { const g = useCurrentFrame() + s; const c = car(g); return <RedCar p={c.p} rot={CAR_ROT} door={c.door} lights={c.lights} scale={CS} />; }; return <><Outside /><C /></>; };
const PARK = s1(0, 11);
const carAt = (g: number): V3 => { const t = ease(Math.min(1, Math.max(0, (g - secStart[1]) / (PARK - secStart[1])))); return lerp3(ROAD0, OUT.car, 1 - Math.pow(1 - t, 1.6)); };
// Saturday morning: the red car drives in on the road towards the hill, sun low (under the title card)
const V1 = voiceAt[1];
add({ at: secStart[1], set: outside((g) => ({ p: carAt(g) })), look: "none", cam: { follow: (g) => { const c = carAt(g); return { p: [c[0] + 3, 3.4, c[2] + 13], l: [c[0] - 4, 4.6, c[2] - 6] }; } } });
// the cave on the hill: drone over the trees to the dark mouth (pause in the voice, then "It's Saturday morning")
add({ at: V1 + 22, set: outside((g) => ({ p: carAt(g) })), look: "none", cam: { p: [10, 14, 26], l: [0, 2, -14], p2: [3, 5.5, 2], l2: [0, 2.2, -15], fov: 34 },
  ui: () => <Pill text="SATURDAY · 9:12 AM" /> });
// you've wanted to explore this cave for months: him at the wheel, his saved cave on the phone
add({ at: s1(0, 3), set: outside((g) => ({ p: carAt(g) })), look: "none",
  cam: { follow: (g) => { const c = carAt(g); const f = rotY([3.4, 3.7, 8.4], CAR_ROT), l = rotY([0.7, 2.9, -0.4], CAR_ROT); return { p: [c[0] + f[0], f[1], c[2] + f[2]], l: [c[0] + l[0], l[1], c[2] + l[2]] }; } },
  aj: (g) => { const c = carAt(g); const sp = rotY([0.72, 0.12, -0.5], CAR_ROT); return { clip: "mx:Driving", t0: s1(0, 3), pos: [c[0] + sp[0], sp[1], c[2] + sp[2]], rot: CAR_ROT, face: "smile" }; },
  ui: () => <SavedCave /> });
// you park near the trail: door opens, he gets out
add({ at: s1(0, 11), set: outside((g) => ({ p: OUT.car, door: ramp(g, s1(0, 11), s1(0, 11) + 14) * (1 - ramp(g, s1(0, 17), s1(0, 17) + 8)) })), look: "none",
  cam: { p: carW([7, 2.6, 4]), l: carW([0.5, 1.5, 0]), p2: carW([6.4, 2.5, 2.6]) }, aj: path([carW([1.3, 0, 0.3]), DOOR_OUT], 30, { face: "smile" }, "Walking", "Neutral_Idle") });
// grab a small bag (from the back seat) and swing it on
add({ at: s1(0, 18), set: outside(() => ({ p: OUT.car })), look: "none", cam: { p: carW([5.6, 2.4, -1.4]), l: carW([2.3, 1.6, 0.2]), p2: carW([5.0, 2.3, -0.6]) },
  aj: seq(DOOR_OUT, CAR_ROT - Math.PI / 2, [["Picking_Up_Object", 0, { hold: "bag" }], ["Holding_Idle", 28, { hold: "bag" }], ["Neutral_Idle", 46, { pack: true, face: "smile" }]]) });
// don't tell anyone: Mum texts, he reads it and pockets the phone
add({ at: s1(0, 22), set: outside(() => ({ p: OUT.car })), look: "none", cam: { p: carW([6.4, 3.3, 2.8]), l: carW([2.4, 2.2, 0.2]), p2: carW([5.8, 3.2, 2.2]) },
  aj: seq(DOOR_OUT, CAR_ROT - 2.2, [["Texting", 0, { pack: true, phone: 1, look: -0.2 }], ["Searching_Pockets", 70, { pack: true }]]),
  ui: (s) => <Notify s={s} from="Mum" text="Where are you off to today? x" seen={s + 34} /> });
// quick trip, right? thumbs up by the trail sign
add({ at: s1(0, 30), set: outside(() => ({ p: OUT.car })), look: "none", cam: { p: [-1.2, 2.9, 6.4], l: [-3.6, 2.1, -0.6], p2: [-1.6, 2.9, 5.4] },
  aj: seq([-4.2, 0, 0.6], 0.5, [["Standing_Thumbs_Up", 0, { face: "smile", pack: true }]]) });
// you'll be back before lunch: up the trail to the cave, camera following
const TRAIL: V3[] = [[-4.2, 0, 0.6], [-2.6, 0, -4], [-0.8, 0, -8], [0, 0, -12.4]];
const trailAt = (g: number) => path(TRAIL, 170, { pack: true, face: "smile" })(g, s1(0, 36));
add({ at: s1(0, 36), set: outside(() => ({ p: OUT.car })), look: "none", cam: { follow: (g) => { const q = trailAt(g).pos; return { p: [q[0] + 2.2, 3.4, q[2] + 7.5], l: [q[0] * 0.5, 2.2, q[2] - 6] }; } },
  aj: (g) => trailAt(g) });
// at the mouth: he stops, looks into the dark, clicks the torch on and steps in
const MOUTH_AT: V3 = [0, 0, -12.4];
add({ at: s1(0, 40) + 18, set: outside(() => ({ p: OUT.car })), look: "none", cam: { p: [2.2, 2.4, -6.4], l: [0, 2.0, -16], p2: [1.4, 2.3, -8.0] },
  aj: (g, s) => g < s + 34 ? { clip: "mx:Looking_Around", t0: s, pos: MOUTH_AT, rot: Math.PI, face: "flat", pack: true, hold: "torch", torch: ramp(g, s + 22, s + 26) }
    : { clip: "mx:Walking", t0: s + 34, pos: [0, 0, -12.4 - (g - s - 34) * 0.045], rot: Math.PI, face: "flat", pack: true, hold: "torch", torch: 1 },
  fx: () => <pointLight position={[0, 3, -10]} intensity={8} distance={8} color="#ffe2b8" /> });
// from inside: his shape against the morning light, walking into the dark
add({ at: s1(1) - 40, set: () => <Entrance />, look: "tunnel", cam: { p: [0.9, 2.3, -10], l: [0, 2.0, 2], p2: [0.7, 2.2, -11] },
  aj: (g, s) => ({ clip: "mx:Walking", t0: s, pos: [0, 0, 2.6 - (g - s) * 0.07], rot: Math.PI, face: "flat", pack: true, hold: "torch", torch: 1 }) });
// 200 metres in: torch on, walking deeper
const TW = (g: number) => -2 - (g - s1(1)) * 0.03;
add({ at: s1(1), set: () => <Tunnel />, look: "tunnel", cam: { follow: (g) => ({ p: [1.5, 3.0, TW(g) + 5.5], l: [0, 1.4, TW(g) - 6] }) },
  aj: (g, s) => ({ clip: "mx:Walking", t0: s, pos: [0, 0, TW(g)], rot: Math.PI, face: "flat", pack: true, hold: "torch", torch: 1 }), ui: () => <Pill text="200 METRES IN" /> });
// the ground shakes
add({ at: s1(1, 4), set: (s) => <><Tunnel /><Rockfall s={0 + 4} c={[0, 0, -14]} spread={4} n={10} h={4.5} /></>, look: "tunnel", cam: { p: [1.8, 3.0, -8.6], l: [0, 1.5, -19], shake: 0.12 },
  aj: seq([0, 0, -14.2], Math.PI, [["Stunned", 0, { face: "shock", pack: true, hold: "torch", torch: 1 }], ["Nervously_Look_Around", 22, { face: "shock", pack: true, hold: "torch", torch: 1 }]]) });
// crack like thunder: the roof comes down behind him
add({ at: s1(2), set: (s) => <><Tunnel /><Rockfall s={0} c={[0, 0, -9]} spread={4.5} n={34} h={5} /></>, look: "tunnel", cam: { p: [2.2, 1.4, -21], l: [0, 2.0, -11], shake: 0.25 },
  aj: seq([0, 0, -14.2], 0, [["Ducking", 0, { face: "shock", pack: true, hold: "torch", torch: 1 }]]) });
// a wave of dust knocks him down, he can't breathe
add({ at: s1(2, 5), set: (s) => <><Tunnel blocked={-8.5} /><DustCloud s={0} c={[0, 1, -11.6]} dir={[0, 0, -0.6]} /></>, look: "tunnel", cam: { p: [1.4, 2.6, -20.5], l: [0, 1.0, -13.5], shake: 0.2 },
  aj: seq([0, 0, -14.2], Math.PI, [["Falling_Down", 0, { face: "shock", pack: true, hold: "torch", torch: 1, once: true }]]),
  fx: (s) => <DustCloud s={0 + 10} c={[0, 1, -12]} dir={[0, 0, -0.4]} n={60} /> });
// when it settles, you turn around
add({ at: s1(2, 17), set: (s) => <><Tunnel blocked={-8.5} /><DustCloud s={0 - 80} c={[0, 1, -12.5]} n={50} /></>, look: "tunnel", cam: { p: [2.8, 3.4, -20.8], l: [0, 0.9, -13.6], p2: [2.6, 3.2, -20.2], l2: [0, 1.8, -13] },
  aj: (g, s) => g < s + 52 ? { clip: "mx:Standing_Up", t0: s, pos: [0, 0, -14.2], rot: Math.PI, face: "shock", pack: true, hold: "torch", torch: 1, once: true }
    : { clip: "mx:Look_Over_Shoulder", t0: s + 52, pos: [0, 0, -14.2], rot: Math.PI - Math.PI * ramp(g, s + 52, s + 70), face: "shock", pack: true, hold: "torch", torch: 1 } });
// the tunnel behind you is gone. Buried under tons of rock. He pushes; nothing moves.
add({ at: s1(3), set: () => <Tunnel blocked={-8.5} />, look: "tunnel", cam: { p: [-1.6, 3.0, -20.5], l: [0, 2.0, -10], p2: [-1.0, 2.8, -18.8], l2: [0, 2.4, -9.5] },
  aj: (g, s) => g < s1(3, 6) ? { clip: "mx:Walking", t0: s, pos: [0, 0, -15.5 + 2.6 * ramp(g, s, s1(3, 6))], rot: 0, face: "shock", pack: true, hold: "torch", torch: 1 }
    : { clip: "mx:Push", t0: s1(3, 6), pos: [0, 0, -12.9], rot: 0, face: "shock", pack: true, holdL: "torch", torch: 1 } });
// phone out. No signal.
add({ at: s1(4), set: () => <Chamber rubble beam={0.6} />, look: "cave", cam: { p: [3.6, 3.1, 4.6], l: [0.4, 2.4, 0.2], p2: [3.0, 3.0, 3.6] },
  aj: seq(AJ, -0.6, [["Searching_Pockets", 0, { pack: true }], ["Texting", 30, { pack: true, phone: 1, look: -0.15 }]]) });
add({ at: s1(4, 11), set: () => <Chamber rubble beam={0.6} />, look: "cave", cam: { p: [-1.5, 2.2, 6.5], l: [0.6, 3.0, -0.5], p2: [-0.8, 2.0, 5.5] },
  aj: path([AJ, [1.6, 0, -1.2], [-0.6, 0, -2.2], [-1.4, 0, -0.4]], 120, { pack: true, phoneHigh: 1, face: "shock" }, "Walking", "Neutral_Idle", { phoneHigh: 1 }),
  ui: (s) => <PhoneUI s={s} pct={41} mode="nosignal" /> });
// take stock: kneel, open the bag, lay everything out on the rock
const KN: V3 = [0.4, 0, 0.6]; const KN_ROT = 0.35;
const ITEM_AT: [Prop | "phone", V3, number, number][] = [ // kind, floor spot, rot, word index when it comes out
  ["torch", [-0.9, 0.02, 2.1], 0.3, 4], ["bottle", [-0.2, 0.02, 2.35], 0, 6], ["bar", [0.45, 0.02, 2.45], 0.6, 11], ["bar", [0.75, 0.02, 2.3], 0.9, 11], ["hoodie", [1.4, 0.02, 2.15], 0.2, 14], ["phone", [2.05, 0.02, 1.95], 0.4, 17]];
const BAG_AT: V3 = [0.6, 0, 1.6];
const Items: React.FC<{ upTo: (g: number) => number; s: number; gone?: string[]; water?: number }> = ({ upTo, s, gone = [], water = 0.5 }) => { const g = useCurrentFrame() + s;
  return <>{ITEM_AT.map(([k, p, r, w], i) => { const a = s1(5, w); const t = (g - a) / 10; if (g < a || gone.includes(`${k}${i}`)) return null; const u = Math.min(1, t);
    const pos: V3 = [BAG_AT[0] + (p[0] - BAG_AT[0]) * u, p[1] + Math.sin(Math.PI * u) * 0.9, BAG_AT[2] + (p[2] - BAG_AT[2]) * u]; void upTo;
    return <GroundItem key={i} kind={k as any} p={pos} rot={r} pop={0.6 + 0.4 * u} water={water} />; })}</>; };
add({ at: s1(5), set: () => <Chamber rubble beam={0.6} />, look: "cave", cam: { p: [2.6, 3.0, 5.8], l: [0.5, 1.2, 1.2], p2: [2.2, 2.6, 5.0] },
  aj: seq(KN, KN_ROT, [["Kneeling_Down", 0, { once: true, pack: true }], ["Kneeling", 36, { pack: true }]]) });
add({ at: s1(5, 4), set: (s) => <><Chamber rubble beam={0.6} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /><Items upTo={() => 6} s={s} /></>, look: "cave",
  cam: { p: [0.8, 6.2, 6.6], l: [0.6, 0.2, 1.6], p2: [0.7, 5.2, 5.6], l2: [0.6, 0.2, 1.8] }, aj: seq(KN, KN_ROT, [["Rummaging", 0]]),
  ui: (s) => <TakeStock s={s} /> });
add({ at: s1(5, 16), set: (s) => <><Chamber rubble beam={0.6} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /><Items upTo={() => 6} s={s} gone={["phone5"]} /></>, look: "cave",
  cam: { p: [3.2, 2.4, 6.4], l: [0.5, 1.7, 0.9], p2: [2.8, 2.3, 5.8] }, aj: seq(KN, KN_ROT, [["Kneeling", 0, { phone: 1, look: -0.2, face: "sad" }]]),
  ui: (s) => <TakeStock s={s - (s1(5, 16) - s1(5, 4))} /> });
// the rule of threes: he counts it off, and each one shows
const SIT: V3 = [-0.6, 0.62, -0.6];
add({ at: s1(6), set: (s) => <><Chamber rubble beam={0.6} /><Items upTo={() => 6} s={s} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cave", cam: { p: [4.4, 2.8, 6.6], l: [0.2, 1.8, 0.2], p2: [3.8, 2.7, 5.8] },
  aj: seq(KN, KN_ROT, [["Kneeling", 0, { face: "flat" }]]), ui: (s, e) => <Threes s={s} lit={-1} len={e - s} /> });
add({ at: s1(6, 15), set: (s) => <><Chamber rubble beam={0.6} /><DustCloud s={0 - 120} c={[-6, 1.5, -1.5]} n={50} /></>, look: "cave", cam: { p: [3.4, 2.6, 5.6], l: [0.4, 2.0, 0.6], p2: [3.0, 2.6, 5.0] },
  aj: seq(KN, KN_ROT, [["Kneeling", 0, { face: "shock" }]]), ui: () => <Threes s={s1(6)} lit={0} len={9999} /> });
add({ at: s1(6, 19), set: () => <Chamber rubble beam={0.3} />, look: "cold", cam: { p: [2.8, 2.0, 3.4], l: [-0.6, 1.6, -0.6], p2: [2.2, 2.0, 2.8] }, aj: seq(SIT, 0.6, [["Sitting_Rubbing_Arm", 0, { face: "sad" }]]),
  fx: () => <Breath at={[-0.45, 2.8, -0.15]} every={48} />, ui: () => <><Frost k={0.5} /><Threes s={s1(6)} lit={1} len={9999} /></> });
add({ at: s1(6, 26), set: (s) => <><Chamber rubble beam={0.6} /><Items upTo={() => 6} s={s} gone={["bottle1"]} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cave", cam: { p: [2.6, 2.2, 5.6], l: [0.3, 1.6, 0.9], p2: [2.3, 2.1, 5.0] },
  aj: seq(KN, KN_ROT, [["Kneeling", 0, { hold: "bottle", phone: 0.85, bottle: 0.5, look: -0.1 }]]), ui: () => <Threes s={s1(6)} lit={2} len={9999} /> });
add({ at: s1(6, 30), set: (s) => <><Chamber rubble beam={0.6} /><Items upTo={() => 6} s={s} gone={["bar2"]} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cave", cam: { p: [2.4, 2.3, 5.4], l: [0.3, 1.6, 0.9], p2: [2.1, 2.2, 4.9] },
  aj: seq(KN, KN_ROT, [["Kneeling", 0, { hold: "bar", phone: 0.85, look: -0.1, face: "sad" }]]), ui: (s, e) => <Threes s={s1(6)} lit={3} len={e - s1(6)} /> });
// air, you have: tilt up the beam of daylight to the crack
add({ at: s1(7), set: () => <Chamber rubble beam={1} />, look: "cave", cam: { p: [4.0, 1.4, 5.0], l: [1.0, 2.2, -0.6], p2: [3.6, 1.2, 4.2], l2: [2.1, 7.2, -3.0] },
  aj: path([KN, [1.0, 0, -0.6]], 40, { pack: false }, "Walking", "Looking_Around", { face: "smile" }) });
add({ at: s1(7, 16), set: () => <Chamber rubble beam={1} />, look: "cave", cam: { p: [3.0, 2.8, 4.4], l: [1.0, 2.6, -0.6], p2: [2.7, 2.7, 3.8] }, aj: seq([1.0, 0, -0.6], 0.1, [["Breathing_Idle", 0, { face: "smile" }]]) });
// shelter is the surprise: the cave stays cool and damp all year
add({ at: s1(8), set: (s) => <><Chamber rubble beam={0.8} /><Drip s={0} at={CH.drip} /></>, look: "cave", cam: { p: [-0.4, 1.0, -1.2], l: [-2.6, 0.4, -4.3], p2: [-0.9, 0.9, -1.8] },
  ui: (s, e) => <InfoCardAt s={s} len={e - s}><InfoCard title="INSIDE A CAVE" side="r" len={e - s} rows={[["Temperature", "≈ yearly average"], ["Air", "damp + cool", "#8fc4ff"]]} /></InfoCardAt> });
add({ at: s1(8, 18), set: () => <Chamber rubble beam={0.7} />, look: "cave", cam: { p: [3.0, 2.8, 3.6], l: [0.9, 2.6, -0.4], p2: [2.5, 2.8, 3.0] },
  aj: seq([1.0, 0, -0.6], 0.5, [["Breathing_Idle", 0, { face: "flat" }]]), fx: () => <Breath at={[1.15, 3.1, -0.25]} every={50} /> });
add({ at: s1(8, 26), set: () => <Chamber rubble beam={0.4} />, look: "cold", cam: { p: [2.6, 2.0, 3.0], l: [-0.6, 1.6, -0.6], p2: [2.0, 1.9, 2.4] },
  aj: (g, s) => ({ clip: "mx:Sitting_Rubbing_Arm", t0: s, pos: SIT, rot: 0.6, face: "sad", ...(g > s1(8, 35) && g < s1(8, 38) ? { hold: "bar" as Prop, phone: 0.7 } : {}) }),
  fx: () => <Breath at={[-0.45, 2.8, -0.15]} every={44} />, ui: (s) => <><Frost k={0.35 + 0.5 * ramp(useCurrentFrame() + s, s1(8, 38), s1(8, 39) + 10)} />
    <Sequence from={s1(8, 38) - s} layout="none"><BigLine a="IT'S COLD" len={60} color="#9fd2ff" size={110} /></Sequence></> });
// the smartest thing you'll do all week
add({ at: s1(9), set: (s) => <><Chamber rubble beam={0.3} /><Items upTo={() => 6} s={s} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cold", cam: { p: [3.4, 2.6, 5.2], l: [0.6, 2.0, 0.4], p2: [3.0, 2.6, 4.6] },
  aj: seq([0.8, 0, 0.9], 0.2, [["Thinking", 0], ["Head_Nod_Yes", 36, { face: "smile" }]]) });
// hoodie on
add({ at: s1(9, 10), set: (s) => <><Chamber rubble beam={0.3} /><Items upTo={() => 6} s={s} gone={["hoodie4"]} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cold",
  cam: { p: [2.6, 2.7, 4.4], l: [0.8, 2.4, 0.9], p2: [2.3, 2.7, 3.9] }, aj: seq([0.8, 0, 0.9], 0.2, [["Lifting", 0, { hold: "hoodie" }], ["Breathing_Idle", 40, { drape: true, face: "smile" }]]) });
// sit on the bag, off the wet rock
const ON_BAG: V3 = [0.6, 0.55, 1.45];
add({ at: s1(9, 15), set: (s) => <><Chamber rubble beam={0.25} /><Items upTo={() => 6} s={s} gone={["hoodie4", "phone5"]} /><GroundItem kind="bag" p={BAG_AT} rot={0.3} /></>, look: "cold",
  cam: { p: [3.8, 1.6, 5.6], l: [0.6, 1.4, 1.2], p2: [3.3, 1.6, 4.9] },
  aj: (g, s) => g < s + 40 ? { clip: "mx:Stand_To_Sit", t0: s, pos: [0.6, 0.55 * ramp(g, s + 14, s + 34), 1.45], rot: 0.5, face: "flat", drape: true, once: true }
    : { clip: "mx:Sitting_Idle", t0: s + 40, pos: ON_BAG, rot: 0.5, face: "smile", drape: true } });
// phone off, completely
add({ at: s1(9, 25), set: (s) => <><Chamber rubble beam={0.2} /><Items upTo={() => 6} s={s} gone={["hoodie4", "phone5"]} /></>, look: "cold", cam: { p: [2.4, 2.4, 4.0], l: [0.7, 2.0, 1.4], p2: [2.0, 2.3, 3.5] },
  aj: seq(ON_BAG, 0.5, [["Sitting_Idle", 0, { drape: true, phone: 1, look: -0.25 }]]), ui: (s) => <PhoneUI s={s} pct={41} mode="off" /> });
// that battery is the only clock you have
add({ at: s1(10), set: (s) => <><Chamber rubble beam={0} /><Items upTo={() => 6} s={s} gone={["hoodie4", "phone5"]} /></>, look: "dark", cam: { p: [2.6, 2.6, 5.0], l: [0.7, 1.8, 1.4], p2: [1.8, 2.2, 3.6] },
  aj: seq(ON_BAG, 0.5, [["Sitting_Idle", 0, { drape: true, phone: 0.9, look: -0.25, face: "sad" }]]),
  ui: (s, e) => <Sequence from={10} layout="none"><Batt pct={41} note="SWITCHED OFF" len={e - s - 10} /></Sequence> });

// ---------------- 2D pieces ----------------
const SavedCave: React.FC = () => { const f = useCurrentFrame(); const k = ramp(f, 6, 16);
  return <div style={{ position: "absolute", top: 110, right: 100, width: 420, opacity: k * (1 - ramp(f, 150, 162)), transform: `translateY(${(1 - k) * 30}px) rotate(-2deg)`, fontFamily: FONT, background: "#fff", borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.45)" }}>
    <div style={{ height: 190, background: "radial-gradient(ellipse at 50% 70%, #0b0b0b 0 22%, #6d6457 23% 34%, #5d7d42 35% 100%)", position: "relative" }}>
      <div style={{ position: "absolute", left: 16, top: 14, background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 20, fontWeight: 700, padding: "6px 12px", borderRadius: 10 }}>📍 Saved</div></div>
    <div style={{ padding: "18px 24px 22px", color: "#111" }}><div style={{ fontSize: 34, fontWeight: 800 }}>The cave on the hill</div>
      <div style={{ fontSize: 22, color: "#666", marginTop: 4 }}>Saved 4 months ago · "one day..."</div>
      <div style={{ display: "inline-block", marginTop: 12, background: "#ffcf5a", fontWeight: 800, fontSize: 22, padding: "6px 14px", borderRadius: 999, opacity: ramp(f, 40, 50) }}>TODAY ✓</div></div></div>; };
const Pill: React.FC<{ text: string }> = ({ text }) => { const f = useCurrentFrame(); const k = ramp(f, 4, 14);
  return <div style={{ position: "absolute", top: 54, right: 70, opacity: k, transform: `translateY(${(1 - k) * -14}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#fff", ...glass, padding: "14px 26px", borderRadius: 14 }}>{text}</div>; };
const Notify: React.FC<{ s: number; from: string; text: string; seen: number }> = ({ s, from, text, seen }) => { const f = useCurrentFrame(); const k = ramp(f, 6, 16); const g = f + s; const out = 1 - ramp(g, seen + 50, seen + 62);
  return <div style={{ position: "absolute", top: 70, left: "50%", width: 760, marginLeft: -380, opacity: k * out, transform: `translateY(${(1 - k) * -60}px)`, fontFamily: FONT, color: "#111", background: "rgba(245,245,247,0.95)", borderRadius: 30, padding: "22px 30px", boxShadow: "0 20px 60px rgba(0,0,0,0.4)", display: "flex", gap: 22, alignItems: "center" }}>
    <div style={{ width: 70, height: 70, borderRadius: 16, background: "#34c759", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, color: "#fff", fontWeight: 900 }}>✉</div>
    <div style={{ flex: 1 }}><div style={{ fontSize: 28, fontWeight: 800, display: "flex", justifyContent: "space-between" }}>{from}<span style={{ fontWeight: 500, color: "#777", fontSize: 24 }}>now</span></div>
      <div style={{ fontSize: 30, fontWeight: 500, marginTop: 4 }}>{text}</div>
      <div style={{ fontSize: 22, color: "#999", marginTop: 6, opacity: g > seen ? 1 : 0 }}>Read · no reply</div></div></div>; };
const PhoneUI: React.FC<{ s: number; pct: number; mode: "nosignal" | "off" }> = ({ pct, mode }) => { const f = useCurrentFrame(); const k = ramp(f, 4, 14);
  const off = mode === "off" ? ramp(f, 40, 60) : 0; const slide = mode === "off" ? ramp(f, 16, 38) : 0;
  return <div style={{ position: "absolute", right: 120, top: 120, width: 330, height: 660, borderRadius: 50, background: "#0b0b0e", padding: 14, boxShadow: "0 40px 90px rgba(0,0,0,0.6)", opacity: k * (1 - ramp(f, 120, 132)), transform: `translateY(${(1 - k) * 40}px) rotate(3deg)`, fontFamily: FONT }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 38, overflow: "hidden", background: "linear-gradient(180deg,#1e3354,#0e1626)", color: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 24px", fontSize: 20, fontWeight: 700 }}><span>No Service</span><span style={{ color: pct < 20 ? "#ff5a52" : "#fff" }}>{pct}% ▮</span></div>
      {mode === "nosignal" && <div style={{ textAlign: "center", marginTop: 150 }}><div style={{ fontSize: 80 }}>📵</div><div style={{ fontSize: 34, fontWeight: 800, marginTop: 14 }}>No signal</div>
        <div style={{ fontSize: 22, color: "#ff8a80", marginTop: 12, opacity: ramp(f, 30, 40) }}>Call failed</div></div>}
      {mode === "off" && <div style={{ position: "absolute", left: 22, right: 22, top: 120, height: 74, borderRadius: 40, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ position: "absolute", top: 7, left: 7 + slide * 200, width: 60, height: 60, borderRadius: 30, background: "#fff", color: "#e5484d", fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>⏻</div>
        <div style={{ position: "absolute", left: 80, top: 22, fontSize: 22, opacity: 1 - slide }}>slide to power off</div></div>}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: off }} /></div></div>; };
const TakeStock: React.FC<{ s: number }> = ({ s }) => { const f = useCurrentFrame(); const g = f + s;
  const rows: [string, string, number][] = [["Flashlight", "1", 4], ["Water", "½ bottle", 6], ["Granola bars", "2", 11], ["Hoodie", "1", 14], ["Phone", "41%", 17]];
  return <div style={{ position: "absolute", top: 110, right: 80, width: 470, padding: "26px 32px", ...glass, opacity: ramp(f, 0, 8) } as React.CSSProperties}>
    <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 5, color: YEL, marginBottom: 10 }}>WHAT'S IN THE BAG</div>
    {rows.map(([a, b, w], i) => { const k = ramp(g, s1(5, w), s1(5, w) + 8); return <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 32, fontWeight: 700, opacity: k, transform: `translateX(${(1 - k) * 30}px)`, borderTop: i ? "1px solid rgba(255,255,255,0.1)" : "none" }}>
      <span>{a}</span><span style={{ color: i === 4 ? YEL : "#fff" }}>{b}</span></div>; })}</div>; };
const Threes: React.FC<{ s: number; lit: number; len: number }> = ({ s, lit, len }) => { const f = useCurrentFrame(); const g = f; void s;
  const rows: [string, string][] = [["Air", "3 minutes"], ["Shelter (harsh cold)", "3 hours"], ["Water", "3 days"], ["Food", "3 weeks"]];
  return <div style={{ position: "absolute", top: 110, left: 80, width: 560, padding: "28px 34px", ...glass, opacity: (lit < 0 ? ramp(g, 0, 8) : 1) * Outro(f, len) } as React.CSSProperties}>
    <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 5, color: YEL, marginBottom: 12 }}>THE RULE OF THREES</div>
    {rows.map(([a, b], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", fontSize: 33, fontWeight: 700, borderTop: i ? "1px solid rgba(255,255,255,0.1)" : "none",
      opacity: lit < 0 ? 0.45 : i === lit ? 1 : i < lit ? 0.6 : 0.3, color: i === lit ? YEL : "#fff", transform: `scale(${i === lit ? 1.04 : 1})`, transformOrigin: "left center" }}><span>{a}</span><span>{b}</span></div>)}</div>; };
const InfoCardAt: React.FC<{ s: number; len: number; children: React.ReactNode }> = ({ children }) => <>{children}</>;
const Batt: React.FC<{ pct: number; note: string; len: number }> = ({ pct, note, len }) => { const f = useCurrentFrame(); const c = "#ffcf5a";
  return <div style={{ position: "absolute", top: 120, right: 90, padding: "24px 32px", ...glass, display: "flex", alignItems: "center", gap: 26, ...pop(f, 0), opacity: pop(f, 0).opacity * Outro(f, len) } as React.CSSProperties}>
    <div style={{ width: 120, height: 56, border: "5px solid #fff", borderRadius: 12, position: "relative", padding: 5 }}><div style={{ width: `${pct}%`, height: "100%", background: c, borderRadius: 5 }} /></div>
    <div><div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1, color: "#fff" }}>{pct}%</div><div style={{ fontSize: 24, fontWeight: 600, color: "#aab4c8", letterSpacing: 3, marginTop: 6 }}>{note}</div></div></div>; };
const Frost: React.FC<{ k: number }> = ({ k }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(170,205,255,${0.35 * k}) 85%, rgba(220,240,255,${0.55 * k}) 100%)`, mixBlendMode: "screen", pointerEvents: "none" }} />;
const Drip: React.FC<{ s: number; at: V3 }> = ({ s, at }) => { const f = useCurrentFrame() - s; const t = (f % 30) / 30; const y = 7 - 7 * t * t;
  return <><mesh position={[at[0], Math.max(0.05, y), at[2]]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#cfeaff" emissive="#6fa8c8" emissiveIntensity={0.8} /></mesh>
    {t > 0.9 && <mesh position={[at[0], 0.06, at[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.1 + (t - 0.9) * 4, 0.14 + (t - 0.9) * 4, 20]} /><meshBasicMaterial color="#cfeaff" transparent opacity={0.7} /></mesh>}</>; };
const Rewind: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i * 197 + f * 31) % 1100) - 20, height: 6 + (i % 3) * 5, background: "rgba(255,255,255,0.12)" }} />)}
    <div style={{ position: "absolute", left: 70, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", opacity: f % 16 < 10 ? 0.9 : 0.3 }}>◀◀ REWIND</div>
    <AbsoluteFill style={{ background: "rgba(40,60,120,0.12)" }} /></AbsoluteFill>; };

// ---------------- sounds for the sample ----------------
const SFX2: Sfx[] = [
  [6, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.3],
  [s0(3, 6) - 4, "360702_Large_crowd_far_away_stereo_wav", 0.18, 2], [s0(5, 0), "469307_Voice_Shout_07", 0.12],
  [s0(6) - 2, "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.45], [s0(6, 6), "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.35],
  [secStart[1] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [secStart[1] + 2, "176215_TRANSPORTATION_CAR_PASS_BY_01_wav", 0.35, 1.5],
  [s1(0, 3), "369054_car_idle_ext_loop_wav", 0.22], [s1(0, 40) + 18 + 24, "410359_Torch_Click_1", 0.5],
  [s1(1) - 40, "422856_Footsteps_Cave_01_wav", 0.45], [s1(1) - 8, "422856_Footsteps_Cave_01_wav", 0.4], [s1(1) + 30, "422856_Footsteps_Cave_01_wav", 0.35],
  [s1(0, 12), "784747_Car_Door_Open_Close", 0.45], [s1(0, 18) + 6, "536232_Zipper_Regular_Pull_Deep_01", 0.35], [s1(0, 22) + 6, "530480_Notification_Sound", 0.4],
  [s1(0, 36), "571952_Footsteps_Gravel_Dirt_4", 0.45], [s1(1), "571952_Footsteps_Gravel_Dirt_4", 0.3], [s1(1) + 6, "410359_Torch_Click_1", 0.4],
  [s1(1, 4), "222521_Cracking_Earthquake_cracking_soil_cracki", 0.6], [s1(2, 0), "712918_building_collapse_demolition", 0.55], [s1(2, 4), "389303_rockfall2a_wav", 0.55],
  [s1(2, 10), "537150_Male_cough", 0.5], [s1(2, 20), "567249_Bricks_Stones_Rocks_Gravel_Falling", 0.25], [s1(3, 6), "743246_Move_Stone_Rune_4", 0.5],
  [s1(4, 6), "405359_aekanmaz_unlock_wav", 0.5], [s1(4, 11), "881752_Power_Failure_Electrical_Buzz", 0.15],
  [s1(5, 2), "536232_Zipper_Regular_Pull_Deep_01", 0.5], [s1(5, 5), "494789_Jacket_Cloth_Rustle_3", 0.3], [s1(5, 12), "494789_Jacket_Cloth_Rustle_3", 0.3],
  [s1(6, 15), "537150_Male_cough", 0.3], [s1(6, 26), "654242_Taking_a_drink_wav", 0.35],
  [s1(8), "663021_drops_in_a_cave_mp3", 0.6, 2], [s1(9, 10), "494789_Jacket_Cloth_Rustle_3", 0.5], [s1(9, 25) + 30, "410359_Torch_Click_1", 0.45],
];
const BEDS2: typeof BEDS = [
  [0, secStart[1], "714699_Enchanted_cave", 0.6, 2], [secStart[1], s1(1) - 30, "689573_Birds_in_the_forest_2_wav", 0.55],
  [s1(1) - 40, V2_END, "714699_Enchanted_cave", 0.6, 4], [s1(8), V2_END, "663021_drops_in_a_cave_mp3", 0.25],
];

// ---------------- render ----------------
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : V2_END }));
let mum: THREE.Group | null = null;
const useReady = () => {
  const [ok, setOk] = useState(!!aj && !!mum); const [h] = useState(() => (aj && mum ? null : delayRender("cast")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadModel("Elizabeth").then((g) => { mum = g; })]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
const ShotView: React.FC<{ s: Shot & { end: number } }> = ({ s }) => {
  const f = useCurrentFrame() + s.at;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 400 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <CamRig c={s.cam} s={s.at} e={s.end} /><Lights look={s.look ?? "cave"} />
      {s.set(s.at, s.end)}
      {s.fx?.(s.at, s.end)}
      {s.look === "tunnel" && s.aj && (() => { const q = s.aj!(f, s.at).pos; return <pointLight position={[q[0] + 1.2, 3.2, q[2] + 2]} intensity={10} distance={9} decay={1.3} color="#ffd9a8" />; })()}
      {s.aj && <Aj start={s.at} act={(g) => s.aj!(g, s.at)} model={s.ajGhost ? mum! : undefined} ghost={s.ajGhost ? 0.45 * (1 - ramp(f, s.at + 60, s.end)) : undefined} />}
    </ThreeCanvas>
    {s.tint === "rewind" && <Rewind />}
    {s.ui?.(s.at, s.end)}
  </AbsoluteFill>;
};
export const Cave30v2: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    <Caption />
    <Sequence from={secStart[1]} durationInFrames={secStart[2] - secStart[1]} layout="none"><TitleCard day={SECS[1].day} title={SECS[1].title} dim={0.28} /><DayTag day={SECS[1].day} /></Sequence>
    <Sequence from={0} durationInFrames={84} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 6, V2_END - 20, V2_END], [0.6, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds sfx={SFX2} beds={BEDS2} />
  </AbsoluteFill>; };
void CARD; void EndCard; void LightBeam; void TallyMarks; void TALLY_AT; void MOUTH; void with_;
export const TorchTest: React.FC = () => { const ok = useReady(); if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 400 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={{ p: [9, 4, 6], l: [0, 1.5, -2], hand: 0 }} s={0} e={10} /><Lights look="tunnel" /><Tunnel />
    <Aj start={0} act={() => ({ clip: "mx:Walking", t0: 0, pos: [0, 0, -2], rot: Math.PI, face: "flat", hold: "torch", torch: 1 })} />
    <mesh position={[0, 1, -6]}><boxGeometry args={[1, 2, 1]} /><meshStandardMaterial color="#fff" /></mesh>
  </ThreeCanvas></AbsoluteFill>; };
