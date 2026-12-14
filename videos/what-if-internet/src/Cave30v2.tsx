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
import { Boulder, StreamCave, SC, Bats, Squeeze, ThaiCave, SiffreCamp, Mine, Stretcher, Spot, softTex, Entrance, Breath, Chamber, CH, DustCloud, GroundItem, LightBeam, OUT, Outside, RedCar, Rockfall, TallyMarks, Tunnel } from "./caveSets";
import { SFX, CAVE30_FRAMES, Sparks, Breeze, Rain, RescueLight, Battery, Tally, Count, Morse, Bubble, voiceAt, CARD, Caption, DayTag, EndCard, Hook, InfoCard, P, Sfx, Sounds, TitleCard, YEL, glass, pop, Outro, secStart, BEDS, BigLine } from "./Cave30";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const V2_END = CAVE30_FRAMES; // the whole film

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
type CastM = { m: string; act: ActFn; ghost?: number };
type Shot = { cast?: CastM[]; at: number; set: (s: number, e: number) => React.ReactNode; look?: Look; cam: CamK; aj?: ActFn; ajGhost?: boolean; ui?: (s: number, e: number) => React.ReactNode; fx?: (s: number, e: number) => React.ReactNode; tint?: string };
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

// ======================================================================
// DAYS 2 - 30 and the outro (same style: he acts every line, props, many places)
// ======================================================================
const rand = (i: number) => { const x = Math.sin(i * 127.1 + i * 0.37 * 311.7 + i * 1.91 * 74.7) * 43758.5453; return x - Math.floor(x); };
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const c = (m: string, act: ActFn, ghost?: number): CastM => ({ m, act, ghost });
const THIN = 0.84;
const DRIP_BOT: V3 = [CH.drip[0] + 0.15, 0.02, CH.drip[2] + 0.1];
const BigStal: React.FC = () => <mesh position={[CH.drip[0], 6.6, CH.drip[2]]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.35, 2.2, 7]} /><meshStandardMaterial color="#a0968a" roughness={0.7} flatShading /></mesh>;
const nightCh = (marks = 0, extra?: (s: number) => React.ReactNode) => (s: number) => <><Chamber beam={0} marks={marks} /><BigStal />{extra?.(s)}</>;
const WALL_AT: V3 = [5.0, 0, -1.4];
// ===== DAY 2 =====
const s2 = (p: number, k = 0) => P(2, p, k);
add({ at: secStart[2], set: nightCh(), look: "cold", cam: { p: [4.4, 3.2, 6.4], l: [0.8, 1.9, 0.8], p2: [3.8, 3.1, 5.6] },
  aj: seq([0.8, 0, 0.9], 0.4, [["Sleeping_Idle", 0, { drape: true }], ["Waking", 70, { drape: true, once: true }], ["Looking_Around", 150, { drape: true }]]) });
add({ at: s2(0, 10), set: nightCh(), look: "cold", cam: { p: [1.6, 1.8, 3.4], l: [1.0, 2.2, 0.2], p2: [1.4, 1.4, 2.8], l2: [2.2, 7.4, -3.1] }, aj: seq([1.0, 0, 0.6], 0.2, [["Looking_Around", 0, { drape: true }]]) });
add({ at: s2(0, 22), set: nightCh(), look: "cold", cam: { p: [3.6, 3.2, 5.4], l: [1.0, 2.6, 0.6] }, aj: seq([1.0, 0, 0.6], 0.4, [["Shrugging", 0, { drape: true, face: "sad" }]]) });
add({ at: s2(1), set: nightCh(), look: "cold", cam: { p: [2.6, 2.2, 4.6], l: [0.6, 1.6, 0.9], p2: [2.2, 2.1, 4.0] }, aj: seq([0.6, 0, 0.9], 0.3, [["Kneeling", 0, { drape: true, hold: "bottle", bottle: 0.07, phone: 0.85, look: -0.15, face: "sad" }]]) });
add({ at: s2(2), set: nightCh(), look: "dark", cam: { p: [2.2, 2.6, 3.0], l: [-0.6, 2.2, -0.6], p2: [1.6, 2.5, 2.2] }, aj: seq(SIT, 0.6, [["Sitting_Idle", 0, { drape: true }]]), ui: () => <Vignette k={0.7} /> });
add({ at: s2(3), set: nightCh(0, (s) => <Drip s={0} at={CH.drip} />), look: "cold", cam: { p: [-1.8, 0.5, -2.6], l: [-2.6, 0.2, -4.4], hand: 0.01 } });
add({ at: s2(4), set: nightCh(0, () => <Drip s={0} at={CH.drip} />), look: "cold", cam: { p: [1.8, 2.8, 2.8], l: [-0.6, 2.4, -0.6] }, aj: seq(SIT, 0.6, [["Look_Over_Shoulder", 0, { drape: true, face: "shock" }]]) });
add({ at: s2(5), set: nightCh(0, () => <Drip s={0} at={CH.drip} />), look: "cold", cam: { p: [0.6, 1.0, 0.6], l: [-2.6, 0.4, -4.4], p2: [0.2, 1.6, 0.0], l2: [-2.6, 6.2, -4.4] },
  aj: path([[-0.6, 0, -0.4], [-1.9, 0, -3.2]], 70, { drape: true }, "Sneak_Walk", "Neutral_Idle") });
add({ at: s2(6), set: nightCh(0, (s) => <><Drip s={0} at={CH.drip} /><Live s={s} r={(g) => g > s2(6) + 40 ? <GroundItem kind="bottle" p={DRIP_BOT} water={0.06} /> : null} /></>), look: "cold",
  cam: { p: [-0.4, 1.4, -1.6], l: [-2.4, 0.6, -4.2], p2: [-0.8, 1.2, -2.2] }, aj: seq([-1.8, 0, -3.3], -2.6, [["Kneeling_Down", 0, { drape: true, once: true, hold: "bottle", bottle: 0.06 }], ["Putting_Down", 30, { drape: true, once: true }], ["Kneeling", 70, { drape: true }]]) });
add({ at: s2(6, 6), set: nightCh(0, (s) => <><Drip s={0} at={CH.drip} /><Live s={s} r={(g) => <GroundItem kind="bottle" p={DRIP_BOT} water={0.06 + 0.3 * ramp(g, s2(6, 6), s2(6, 14))} />} /></>), look: "cold",
  cam: { p: [-1.0, 1.1, -2.2], l: [-2.6, 0.4, -4.3] }, aj: seq([-1.2, 0, -2.2], -2.3, [["Sleeping_Idle", 0, { drape: true }]]), ui: (s, e) => <TimeLapse len={e - s} hours={7} /> });
add({ at: s2(6, 14), set: nightCh(0, () => <Drip s={0} at={CH.drip} />), look: "cold", cam: { p: [0.8, 2.2, 0.6], l: [-1.6, 1.8, -2.6] },
  aj: seq([-1.4, 0, -2.4], -2.4, [["Drinking", 0, { drape: true, hold: "bottle", bottle: 0.3, face: "smile" }]]) });
// Thailand 2018
const BOYS: [V3, number, string][] = [[-3.4, 1.15, -4.4], [-2.2, 1.15, -4.6], [-1.0, 1.15, -4.3], [0.4, 1.15, -4.5], [1.6, 1.15, -4.3], [2.8, 1.15, -4.6], [3.9, 1.15, -4.4]].map((p, i) => [p as V3, 0.1 * (i % 3) - 0.1, i === 3 ? "The_Boss" : "Ty"]);
const boys = (clip = "Sitting_Idle", o: Partial<Act> = {}) => BOYS.map(([p, r, m], i) => c(m, seq(p, r, [[clip, -i * 7, { face: "sad", ...o }]])));
const DIVER = (from: V3, to: V3, s: number): CastM => c("Big_Vegas", (g) => { const t = ramp(g, s, s + 70); return { clip: t < 1 ? "mx:Walking" : "mx:Waving", t0: s, pos: lerp3(from, to, t), rot: Math.PI, face: "smile", hat: "lamp" }; });
add({ at: s2(7), set: () => <ThaiCave />, look: "cave", tint: "memory", cam: { p: [0, 4.2, 10], l: [0, 1.4, -4], p2: [0.5, 3.4, 7.5] }, cast: boys(), ui: () => <Label top="TRUE STORY" text="THAM LUANG CAVE, THAILAND · 2018" /> });
add({ at: s2(7, 9), set: () => <ThaiCave />, look: "cave", tint: "memory", cam: { p: [-4.5, 2.8, 0.5], l: [-1.5, 1.9, -4.4], p2: [3.5, 2.8, 0.5], l2: [2.5, 1.9, -4.4] }, cast: boys(), ui: () => <Label top="TRUE STORY" text="12 BOYS + THEIR COACH" /> });
add({ at: s2(7, 25), set: () => <ThaiCave />, look: "cave", tint: "memory", cam: { p: [1.8, 3.0, 6.5], l: [0, 1.8, -3.8] },
  cast: [...boys("Waving", { face: "smile" }), DIVER([0.6, 0, 4], [0.4, 0, -1.6], s2(7, 25))], ui: () => <Label top="DAY 10" text="FOUND BY TWO DIVERS, ON A LEDGE" /> });
add({ at: s2(7, 35), set: (s) => <><ThaiCave /><Drip s={0} at={[2.6, 0, -6.2]} /></>, look: "cave", tint: "memory", cam: { p: [4.4, 2.6, -1.4], l: [2.4, 1.6, -5.6] },
  cast: [c("Ty", seq([2.2, 1.15, -4.6], 3.0, [["Drinking", 0]]))] });
add({ at: s2(8), set: nightCh(0, () => <GroundItem kind="bottle" p={[0.2, 0, 1.4]} water={0.3} />), look: "cold", cam: { p: [3.4, 2.4, 5.2], l: [0, 1.6, 0.4], p2: [2.8, 2.3, 4.4] },
  aj: seq(SIT, 0.2, [["Sitting_Idle", 0, { drape: true }]]) });
add({ at: s2(9), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: carW([6, 3, 6]), l: carW([0, 1.4, 0]), p2: carW([4.6, 2.6, 4.6]) },
  ui: () => <Label top="MEANWHILE" text="THE CAR, ALONE AT THE TRAIL" /> });
// ===== DAY 3 =====
const s3 = (p: number, k = 0) => P(3, p, k);
add({ at: secStart[3], set: nightCh(0), look: "cold", cam: { p: [2.2, 2.7, 3.2], l: [-0.6, 2.1, -0.6], p2: [1.8, 2.6, 2.6] }, aj: seq(SIT, 0.5, [["Sitting_Disbelief", 0, { drape: true, face: "sad", thin: 0.96 }]]) });
add({ at: s3(0, 7), set: nightCh(0), look: "cold", cam: { p: [1.4, 2.0, 2.6], l: [0.0, 1.6, 0.2] }, aj: seq([0.2, 0, 0.6], 0.6, [["Kneeling", 0, { drape: true, hold: "bar", phone: 0.85, look: -0.1, face: "sad", thin: 0.96 }]]),
  ui: () => <Label top="FOOD LEFT" text="TWO EMPTY WRAPPERS" /> });
add({ at: s3(1), set: nightCh(0), look: "dark", cam: { p: [3.0, 1.8, 3.6], l: [0.8, 0.6, 0.8], p2: [2.6, 1.6, 3.0] }, aj: seq([0.8, 0, 0.9], 0.4, [["Sleeping_Idle", 0, { drape: true }], ["Waking", 40, { drape: true, once: true, face: "shock" }]]),
  ui: (s, e) => <SpinClock len={e - s} text={["2 HOURS?", "10?"]} /> });
// Siffre 1962
const SIF = "The_Boss";
add({ at: s3(2), set: () => <SiffreCamp />, look: "dark", tint: "old", cam: { p: [5.5, 3.2, 6], l: [0, 1.4, -2], p2: [4.2, 2.8, 4.6] }, cast: [c(SIF, seq([1.6, 0, -0.5], Math.PI, [["Writing", 0]]))],
  ui: () => <Label top="TRUE STORY · 1962" text="MICHEL SIFFRE, FRENCH SCIENTIST" /> });
add({ at: s3(2, 19), set: () => <SiffreCamp />, look: "dark", tint: "old", cam: { p: [-1.0, 1.6, 1.8], l: [-2.6, 0.6, -2.2] }, cast: [c(SIF, seq([-2.2, 0.05, -1.4], 1.9, [["Sleeping_Idle", 0]]))],
  ui: () => <Label top="FOR 2 MONTHS" text="NO CLOCK · NO SUNLIGHT · ON PURPOSE" /> });
add({ at: s3(2, 27), set: () => <SiffreCamp />, look: "dark", tint: "old", cam: { p: [4.2, 2.6, 2.8], l: [2.0, 2.2, -1.2] },
  cast: [c(SIF, seq([2.4, 0, -0.6], -2.6, [["Talking_Phone_Pacing", 0, { phoneEar: true }], ["Surprised", 50, { once: true, face: "shock" }]]))] });
add({ at: s3(2, 40), set: () => <SiffreCamp />, look: "dark", tint: "old", cam: { p: [3.8, 2.4, 2.4], l: [2.0, 2.2, -1.0] }, cast: [c(SIF, seq([2.4, 0, -0.6], -2.6, [["Sitting_Disbelief", -1, { face: "shock" }], ["Shaking_Head_No", 0, { face: "shock" }]]))],
  ui: (s, e) => <DateCard len={e - s} /> });
add({ at: s3(3), set: nightCh(0), look: "dark", cam: { p: [2.6, 3.2, 3.4], l: [0.8, 0.6, 0.6], p2: [2.2, 2.8, 3.0] },
  aj: (g, s) => { const k = Math.floor((g - s) / 50) % 2; return { clip: k ? "mx:Waking" : "mx:Sleeping_Idle", t0: s + Math.floor((g - s) / 50) * 50, pos: [0.8, 0, 0.9], rot: 0.4, face: "flat", drape: true, once: !!k }; },
  ui: (s, e) => <SpinClock len={e - s} text={["DAY?", "NIGHT?"]} broken /> });
add({ at: s3(4), set: nightCh(0), look: "cold", cam: { p: [1.4, 3.2, 3.8], l: [3.4, 2.4, -0.6] },
  aj: (g, s) => g < s + 40 ? { clip: "mx:Picking_Up_Object", t0: s, pos: [2.4, 0, 0.2], rot: 1.2, face: "flat", drape: true, hold: "rock", once: true }
    : path([[2.4, 0, 0.2], WALL_AT], 50, { drape: true, hold: "rock" }, "Walking", "Writing", { rot: Math.PI / 2 })(g, s + 40) });
add({ at: s3(4, 12), set: (s) => <><Chamber beam={0} /><Live s={s} r={(g) => <TallyMarks n={Math.min(3, 1 + Math.floor((g - s3(4, 12)) / 30))} at={[6.15, 2.4, -1.8]} rotY={-Math.PI / 2 + 0.15} />} /></>, look: "cold",
  cam: { p: [3.2, 2.6, 0.6], l: [6.1, 2.2, -1.8], p2: [3.6, 2.5, 0.2] }, aj: seq(WALL_AT, Math.PI / 2, [["Writing", 0, { drape: true, hold: "rock" }]]) });
add({ at: s3(5), set: () => <><Chamber beam={0} marks={3} /></>, look: "cold", cam: { p: [4.4, 2.5, -0.6], l: [6.1, 2.3, -1.8], p2: [4.9, 2.4, -1.0], hand: 0.01 } });
add({ at: s3(6), set: () => <><Chamber beam={0} marks={3} /></>, look: "dark", cam: { p: [3.0, 2.4, 1.0], l: [6.1, 2.3, -1.8], p2: [4.6, 2.4, -0.8] }, aj: seq([3.6, 0, 0.4], 2.2, [["Sad_Idle", 0, { drape: true }]]), ui: () => <Vignette k={0.8} /> });
// ===== DAY 5 =====
const s4 = (p: number, k = 0) => P(4, p, k);
const flick = (g: number, s: number) => { const f = g - s; return f < 24 ? 1 : f < 70 ? (Math.sin(f * 2.3) > 0.1 || f % 11 < 3 ? 0.55 : 0.08) : f < 84 ? 0.12 : 0; };
add({ at: secStart[4], set: () => <Chamber beam={0} marks={5} />, look: "dark", cam: { p: [2.6, 2.6, 2.2], l: [5.6, 2.0, -1.4], p2: [3.0, 2.4, 1.6] },
  aj: (g, s) => ({ clip: "mx:Neutral_Idle", t0: s, pos: WALL_AT, rot: 1.75, face: "flat", drape: true, hold: "torch", torch: g < s4(0, 9) ? 1 : flick(g, s4(0, 9)) }) });
add({ at: s4(0, 12), set: () => <Chamber beam={0} marks={5} />, look: "dark", cam: { p: [6.4, 2.6, 2.6], l: [5.0, 2.4, -1.2] },
  aj: (g, s) => ({ clip: "mx:Lifting", t0: s, pos: WALL_AT, rot: 1.75, face: "shock", drape: true, hold: "torch", torch: flick(g, s4(0, 12) - 30) }) });
add({ at: s4(1), set: () => <Chamber beam={0} marks={0} />, look: "none", cam: { p: [2.0, 2.6, 2.2], l: [0.8, 2.6, 0.2] }, aj: seq([0.8, 0, 0.3], 0.4, [["Neutral_Idle", 0, { drape: true, phone: 0.0 }]]),
  fx: () => <><ambientLight intensity={0.02} /><pointLight position={[1.4, 3, 2]} intensity={0.8} distance={4} color="#5b6fb0" /></>, ui: () => <BlackOut k={0.55} /> });
add({ at: s4(2), set: () => <Chamber beam={0} marks={0} />, look: "none", cam: { p: [2.4, 2.4, 3.4], l: [0.8, 2.2, 0.2], p2: [2.0, 2.4, 2.6] }, aj: seq([0.8, 0, 0.3], 0.4, [["Looking_Around", 0, { drape: true, face: "shock" }]]),
  fx: () => <Live s={0} r={(f) => <>{[0, 1, 2].map((k) => <pointLight key={k} position={[0.8 + 2 * Math.sin(f / 30 + k * 2), 2.6 + Math.cos(f / 23 + k), 1.4]} intensity={3} distance={6} color={["#7fa8ff", "#c79bff", "#7fffd4"][k]} />)}</>} />,
  ui: () => <><BlackOut k={0.4} /><Sparks /></> });
add({ at: s4(3), set: () => <Chamber beam={0} />, look: "dark", cam: { p: [1.6, 2.9, 1.4], l: [0.8, 2.9, 0.2] }, aj: seq([0.8, 0, 0.3], 0.4, [["Neutral_Idle", 0, { drape: true, face: "flat" }]]), ui: (s) => <Blinks s={s} /> });
add({ at: s4(4), set: () => <Chamber beam={0} />, look: "dark", cam: { p: [1.5, 3.0, 1.3], l: [0.8, 2.9, 0.2], p2: [1.3, 3.0, 1.0] }, aj: seq([0.8, 0, 0.3], 0.4, [["Stunned", 0, { drape: true, face: "shock" }]]) });
add({ at: s4(5), set: () => <Chamber beam={0} />, look: "dark", cam: { p: [3.0, 3.2, 3.4], l: [0.8, 2.8, 0.2] }, aj: seq([0.8, 0, 0.3], 0.4, [["Neutral_Idle", 0, { drape: true, face: "smile" }]]), ui: () => <Breeze /> });
add({ at: s4(6), set: () => <Chamber beam={0} />, look: "dark", cam: { p: [4.2, 3.4, 4.6], l: [-0.6, 2.4, -2.0], p2: [3.6, 3.3, 3.8] },
  aj: (g, s) => ({ clip: "mx:Neutral_Idle", t0: s, pos: [0.8, 0, 0.3], rot: 0.4 + (Math.PI + 0.3) * ramp(g, s, s + 40), face: "flat", drape: true }), ui: () => <Breeze /> });
add({ at: s4(7), set: () => <Chamber beam={0} />, look: "dark", cam: { follow: (g) => { const q = path([[0.8, 0, 0.3], [-2.4, 0, -3.4], [-4.0, 0, -5.4]], 140)(g, s4(7)).pos; return { p: [q[0] + 2.4, 2.6, q[2] + 4.4], l: [q[0] - 1.6, 1.6, q[2] - 3] }; } },
  aj: path([[0.8, 0, 0.3], [-2.4, 0, -3.4], [-4.0, 0, -5.4]], 140, { drape: true }, "Sneak_Walk", "Neutral_Idle"), ui: () => <Breeze /> });
add({ at: s4(8), set: () => <><Chamber beam={0} /><mesh position={[-5.6, 0.7, -6.6]} rotation={[0, 0.7, 0]}><circleGeometry args={[0.9, 16]} /><meshBasicMaterial color="#000" /></mesh></>, look: "dark",
  cam: { p: [-1.6, 2.8, -1.8], l: [-5.0, 1.4, -6.2] }, aj: seq([-4.4, 0, -5.4], -2.4, [["Kneeling_Down", 0, { drape: true, once: true }], ["Kneeling", 36, { drape: true }]]), ui: () => <Breeze /> });
// ===== DAY 7 =====
const s5 = (p: number, k = 0) => P(5, p, k);
const CR = (z0: number, z1: number, dur: number, clip = "Crawling", o: Partial<Act> = {}): ActFn => (g, s) => ({ clip: "mx:" + clip, t0: s, pos: [0, 0, z0 + (z1 - z0) * Math.min(1, (g - s) / dur)], rot: Math.PI, face: "flat", drape: true, ...o });
add({ at: secStart[5], set: () => <Tunnel />, look: "dark", cam: { follow: (g) => { const z = -2 - (g - secStart[5]) * 0.018; return { p: [1.2, 2.0, z + 4.4], l: [0, 0.6, z - 4] }; } }, aj: CR(-2, -2 - 0.018 * 700, 700), ui: () => <Breeze /> });
add({ at: s5(1), set: () => <Squeeze />, look: "dark", cam: { follow: (g) => { const z = -4 - (g - s5(1)) * 0.012; return { p: [0.6, 1.25, z + 4.6], l: [0, 0.4, z - 3] }; } },
  aj: CR(-4, -4 - 0.012 * 400, 400, "Low_Crawl"), fx: (s) => <Live s={s} r={(g) => <GroundItem kind="bag" p={[0, 0, -5.4 - (g - s5(1)) * 0.012]} rot={0.2} />} /> });
const STUCK_Z = -9.0;
add({ at: s5(2), set: () => <><Squeeze /><GroundItem kind="bag" p={[0, 0, STUCK_Z - 1.4]} /></>, look: "dark", cam: { p: [0.9, 1.5, STUCK_Z - 5.2], l: [0, 0.5, STUCK_Z - 0.8], shake: 0.03 }, aj: (g, s) => ({ clip: "mx:Low_Crawl", t0: s - 6 - ((g - s) % 4 < 2 ? 0 : 1), pos: [0, 0, STUCK_Z], rot: Math.PI, face: "shock", drape: true }) });
add({ at: s5(3), set: () => <><Squeeze /><GroundItem kind="bag" p={[0, 0, STUCK_Z - 1.4]} /></>, look: "dark", cam: { p: [1.0, 1.5, STUCK_Z - 5.4], l: [0, 0.5, STUCK_Z - 0.8], p2: [0.8, 1.4, STUCK_Z - 4.6], hand: 0.05 },
  aj: (g, s) => ({ clip: "mx:Low_Crawl", t0: s - ((g - s) % 10 < 5 ? (g - s) % 10 : 10 - (g - s) % 10), pos: [0, 0, STUCK_Z], rot: Math.PI, face: "shock", drape: true }), ui: () => <Vignette k={0.6} /> });
add({ at: s5(4), set: () => <><Squeeze /><GroundItem kind="bag" p={[0, 0, STUCK_Z - 1.4]} /></>, look: "dark", cam: { p: [0.9, 1.5, STUCK_Z - 5.2], l: [0, 0.5, STUCK_Z - 0.8], p2: [0.8, 1.5, STUCK_Z - 6.6], l2: [0, 0.5, STUCK_Z - 2.4] },
  aj: (g, s) => g < s5(4, 12) ? { clip: "mx:Low_Crawl", t0: s, pos: [0, 0, STUCK_Z], rot: Math.PI, face: "flat", drape: true } : CR(STUCK_Z, STUCK_Z - 2.4, 160, "Low_Crawl")(g, s5(4, 12)),
  fx: () => <Breath at={[0.2, 0.55, STUCK_Z - 0.9]} every={60} /> });
// out into the stream cavern (the voice pauses for the reveal)
add({ at: s5(5) - 40, set: () => <StreamCave />, look: "cold", cam: { p: [-6.5, 1.6, 5.0], l: [-9.6, 0.8, 0.4], p2: [-4.0, 4.2, 8.5], l2: [-2, 2.4, -3] },
  aj: (g, s) => g < s + 40 ? { clip: "mx:Low_Crawl", t0: s, pos: [-10 + (g - s) * 0.03, 0, 0.5], rot: Math.PI / 2, face: "flat", drape: true } : { clip: "mx:Standing_Up", t0: s + 40, pos: [-8.8, 0, 0.5], rot: 1.2, face: "shock", drape: true, once: true } });
add({ at: s5(5, 7), set: () => <StreamCave />, look: "cold", cam: { p: [-4.8, 2.9, 4.2], l: [-8.4, 2.4, 0.2] }, aj: seq([-8.6, 0, 0.6], 1.3, [["Looking_Around", 0, { drape: true, face: "smile" }]]) });
add({ at: s5(6), set: () => <StreamCave />, look: "cold", cam: { p: [2.6, 3.6, 4.6], l: [-1, 0.4, -3], p2: [1.4, 2.6, 2.4] }, aj: path([[-8.6, 0, 0.6], [-3, 0, -1.4], [-1.2, 0, -1.7]], 90, { drape: true }, "Walking", "Kneel", { rot: Math.PI, face: "smile" }) });
add({ at: s5(6, 10), set: () => <StreamCave />, look: "cold", cam: { p: [0.4, 1.3, 0.8], l: [-1.2, 1.0, -2.2] }, aj: seq([-1.2, 0, -1.7], Math.PI, [["Drinking", 0, { drape: true, face: "smile" }]]) });
add({ at: s5(7), set: () => <StreamCave />, look: "cold", cam: { p: [0.8, 2.0, 2.0], l: [-1.2, 2.4, -1.6], p2: [0.4, 1.6, 1.4], l2: [-1, 8, -4] }, aj: seq([-1.2, 0, -1.7], 0.2, [["Look_Over_Shoulder", 0, { drape: true, face: "shock" }]]) });
add({ at: s5(8), set: () => <><StreamCave /><Bats n={22} /></>, look: "cold", cam: { p: [0, 1.2, 4], l: [0, 8.5, -6], fov: 38 } });
add({ at: s5(9), set: () => <><StreamCave /><Bats n={18} /></>, look: "cold", cam: { p: [3.0, 2.6, 4.6], l: [-0.8, 3.4, -2.6] }, aj: seq([-1.2, 0, -1.4], 0.3, [["Pointing_Forward", 0, { drape: true, face: "smile" }]]) });
add({ at: s5(10), set: () => <><StreamCave /><Bats n={10} y={9} /></>, look: "cold", cam: { p: [1, 2, 4], l: [4, 9, -8], p2: [2.2, 4, 0], l2: [5, 10, -9.4] } });
// ===== DAY 10 =====
const s6 = (p: number, k = 0) => P(6, p, k);
add({ at: secStart[6], set: () => <StreamCave />, look: "cold", cam: { p: [3.4, 3.2, 5.6], l: [0.8, 2.6, 1.2], p2: [2.8, 3.1, 4.8] }, aj: seq(SC.bank, 0.3, [["Sad_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
add({ at: s6(1), set: () => <StreamCave />, look: "cold", cam: { p: [5.0, 2.6, 4.4], l: [0.6, 1.6, 0.4] }, aj: seq([0.6, 0, 0.6], 1.0, [["Old_Man_Walk", 0, { drape: true, thin: THIN }]]) });
add({ at: s6(1, 26), set: () => <><StreamCave /><Boulder seed={777} p={[2.2, 0.4, 1.8]} s={[1.0, 0.8, 0.9]} /></>, look: "cold", cam: { p: [5.6, 3.2, 6.4], l: [1.8, 2.4, 1.4] },
  aj: seq([1.2, 0, 1.6], 1.4, [["Climbing_Up_Wall", 0, { drape: true, thin: THIN, once: true }], ["Dizzy_Idle", 40, { drape: true, thin: THIN, face: "sad" }]]) });
add({ at: s6(2), set: () => <StreamCave />, look: "cold", cam: { p: [2.4, 2.2, 4.0], l: [0.4, 1.8, 0.6], p2: [2.0, 2.1, 3.3] }, aj: seq([0.4, 0.62, 0.6], 0.4, [["Sitting_Idle", 0, { drape: true, thin: THIN, phone: 1, look: -0.25 }]]), ui: (s) => <PhoneUI s={s} pct={23} mode="nosignal" /> });
add({ at: s6(3), set: () => <ThaiCave />, look: "cave", tint: "memory", cam: { p: [1.2, 3, 6], l: [0, 1.8, -3.6] }, cast: [...boys("Waving", { face: "smile" }), DIVER([0.6, 0, 4], [0.4, 0, -1.6], s6(3) - 30)] });
add({ at: s6(4), set: () => <StreamCave />, look: "cold", cam: { p: [2.2, 2.4, 3.2], l: [0.4, 1.8, 0.6], p2: [6, 11, 12], l2: [0, 0.6, -1] }, aj: seq([0.4, 0.62, 0.6], 0.4, [["Sitting_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
// ===== DAY 14 =====
const s7 = (p: number, k = 0) => P(7, p, k);
add({ at: secStart[7], set: () => <StreamCave water={0.15} />, look: "cold", cam: { p: [3.0, 2.0, 4.4], l: [0.6, 0.8, 0.8], shake: 0.05 }, aj: seq(SC.bank, 0.3, [["Sleeping_Idle", 0, { drape: true, thin: THIN }], ["Waking", 50, { drape: true, thin: THIN, once: true, face: "shock" }]]) });
add({ at: s7(1), set: () => <><Outside storm /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: [6, 3.2, 2], l: [0, 2.4, -15], p2: [3, 2.8, -4] }, ui: () => <Rain /> });
add({ at: s7(2), set: (s) => <Live s={s} r={(g) => <StreamCave water={0.2 + 1.6 * ramp(g, s7(2), s7(3))} />} />, look: "cold", cam: { p: [3.4, 2.6, 5.6], l: [0.8, 2.0, 0.8], hand: 0.04 },
  aj: seq(SC.bank, 0.3, [["Terrified", 0, { drape: true, thin: THIN, face: "shock" }]]) });
const LEDGE_SIT: V3 = [-5.6, 3.25, -6.1];
add({ at: s7(3), set: () => <StreamCave water={1.8} />, look: "cold", cam: { p: [-2.2, 3.0, 0.4], l: [-5.6, 2.2, -6.6] },
  aj: (g, s) => ({ clip: "mx:Climbing_Up_Wall", t0: s, pos: [-5.6, 0.2 + 3.0 * ramp(g, s, s + 110), -5.0 - 1.0 * ramp(g, s, s + 110)], rot: Math.PI, face: "shock", drape: true, thin: THIN }) });
add({ at: s7(3, 22), set: () => <ThaiCave />, look: "cave", tint: "memory", cam: { p: [-2, 2.6, 3], l: [0, 1.6, -4.4], p2: [2, 2.6, 3] }, cast: boys() });
add({ at: s7(3, 32), set: () => <StreamCave water={2.0} />, look: "cold", cam: { p: [-3.0, 3.8, -1.0], l: [-5.6, 3.6, -6.2] }, aj: seq(LEDGE_SIT, 0.2, [["Sitting_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
add({ at: s7(4), set: (s) => <Live s={s} r={(g) => <StreamCave water={2.0 + 0.4 * ramp(g, s7(4), s7(5))} />} />, look: "dark", cam: { p: [0, 4.6, 3], l: [-5.6, 3.2, -6.2], p2: [-2.4, 4.0, 2.0] },
  aj: seq(LEDGE_SIT, 0.2, [["Sitting_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
add({ at: s7(5), set: () => <StreamCave water={2.4} />, look: "cold", cam: { p: [-3.4, 3.9, -2.0], l: [-5.6, 3.8, -6.2] }, aj: seq(LEDGE_SIT, 0.2, [["Sitting_Idle", 0, { drape: true, thin: THIN, face: "flat" }]]) });
// ===== DAY 17 =====
const s8 = (p: number, k = 0) => P(8, p, k);
add({ at: secStart[8], set: (s) => <Live s={s} r={(g) => <StreamCave water={Math.max(0.06, 1.2 - 1.2 * ramp(g, secStart[8], s8(1)))} />} />, look: "cold", cam: { p: [3.0, 2.0, 4.4], l: [0.6, 0.6, 0.8] },
  aj: seq([0.8, 0.05, 1.4], 1.9, [["Sleeping_Idle", 0, { drape: true, thin: THIN }]]) });
add({ at: s8(1), set: () => <StreamCave />, look: "cold", cam: { p: [-5.0, 2.2, 3.8], l: [-9.6, 1.6, 0.4] }, cast: [c("Elizabeth", seq([-9.4, 0, 0.6], 1.6, [["Waving", 0, { face: "smile" }]]), 0.45)] });
add({ at: s8(2), set: () => <StreamCave />, look: "cold", cam: { p: [-2.4, 2.4, 2.8], l: [0.4, 1.4, 0.8] }, aj: seq([0.4, 0.05, 0.9], -1.4, [["Sitting_Yell", 0, { drape: true, thin: THIN, face: "shock" }]]) });
add({ at: s8(3), set: () => <StreamCave />, look: "dark", cam: { p: [-5.0, 2.2, 3.8], l: [-9.6, 1.6, 0.4], p2: [-6.0, 2.0, 2.8] } });
add({ at: s8(4), set: () => <StreamCave />, look: "cold", cam: { p: [2.6, 2.6, 4.2], l: [0.4, 1.4, 0.6] }, aj: seq([0.4, 0.05, 0.9], -1.4, [["Defeated", 0, { drape: true, thin: THIN, face: "sad", once: true }]]) });
// Chile 2010
const MINERS = (clip: string, o: Partial<Act> = {}): CastM[] => [c("Big_Vegas", seq([-1.2, 0, -4.2], 0.3, [[clip, 0, { hat: "helmet", ...o }]])), c("Ty", seq([0.4, 0, -3.4], -0.2, [[clip, -9, { hat: "helmet", ...o }]])), c("The_Boss", seq([1.6, 0, -4.6], -0.5, [[clip, -17, { hat: "helmet", ...o }]]))];
add({ at: s8(5), set: () => <Mine />, look: "tunnel", tint: "memory", cam: { p: [1.3, 2.8, 1.6], l: [0, 2.0, -4], p2: [1.1, 2.7, 1.0], fov: 56 }, cast: MINERS("Sad_Idle", { face: "sad" }), ui: () => <Label top="TRUE STORY · 2010" text="SAN JOSÉ MINE, CHILE · 33 MINERS" /> });
add({ at: s8(5, 13), set: (s) => <Live s={s} r={(g) => <Mine drill={ramp(g, s8(5, 13), s8(5, 20))} />} />, look: "tunnel", tint: "memory", cam: { p: [1.6, 2.4, 1.4], l: [0.4, 3.2, -5.2], shake: 0.06, fov: 56 },
  cast: MINERS("Surprised", { face: "shock", once: true }), ui: () => <Label top="DAY 17" text="A DRILL BREAKS THROUGH" /> });
add({ at: s8(5, 20), set: () => <Mine drill={1} />, look: "tunnel", tint: "memory", cam: { p: [1.8, 2.8, 1.4], l: [0.6, 2.4, -4.4], fov: 50 },
  cast: [...MINERS("Cheering", { face: "smile" }).slice(0, 2), c("The_Boss", seq([0.9, 0, -4.4], 0.4, [["Lifting", 0, { hat: "helmet", hold: "note", face: "smile" }]]))], ui: (s, e) => <NoteCard len={e - s} /> });
add({ at: s8(5, 30), set: () => <><Outside /></>, look: "none", tint: "memory", cam: { p: [6, 3, 10], l: [0, 3, -8] }, ui: (s, e) => <StatCard len={e - s} big="69" small="DAYS UNDERGROUND · ALL 33 MADE IT" /> });
add({ at: s8(6), set: () => <StreamCave />, look: "cold", cam: { p: [2.8, 2.6, 4.6], l: [0.4, 2.2, 0.6], p2: [1.8, 2.6, 3.0] }, aj: seq([0.4, 0, 0.9], 0.4, [["Sit_To_Stand", 0, { drape: true, thin: THIN, once: true }], ["Head_Nod_Yes", 50, { drape: true, thin: THIN, face: "smile" }]]) });
// ===== DAY 21 =====
const s9 = (p: number, k = 0) => P(9, p, k);
const SWALL: V3 = [7.4, 0, 0.6];
const scMarks = (n: number) => <TallyMarks n={n} at={[8.6, 2.6, 0.2]} rotY={-Math.PI / 2 + 0.25} />;
add({ at: secStart[9], set: () => <><StreamCave />{scMarks(21)}</>, look: "cold", cam: { p: [4.8, 2.8, 3.4], l: [8.4, 2.4, 0.2], p2: [5.4, 2.7, 2.6] }, aj: seq(SWALL, 1.4, [["Writing", 0, { drape: true, thin: THIN, hold: "rock" }]]) });
add({ at: s9(1), set: () => <StreamCave />, look: "cold", cam: { p: [3.2, 3.2, 5.0], l: [0.4, 2.7, 0.6] }, aj: seq([0.4, 0, 0.9], 0.4, [["Sad_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
add({ at: s9(2), set: () => <><StreamCave /><Bats n={14} /></>, look: "cold", cam: { p: [3.0, 2.6, 4.6], l: [0.4, 3.0, -1.0] }, aj: seq([0.4, 0, 0.9], 0.4, [["Thinking", 0, { drape: true, thin: THIN }]]) });
add({ at: s9(3), set: () => <><StreamCave /><Bats n={14} y={9} /></>, look: "cold", cam: { p: [0, 2, 4], l: [2, 6, -6], p2: [1, 3, 1], l2: [5, 10, -9.4] } });
add({ at: s9(4), set: (s) => <Live s={s} r={(g) => <StreamCave patch={ramp(g, s9(4, 12), s9(4, 20))} />} />, look: "dark", cam: { p: [-1.6, 2.4, 5.4], l: [2.4, 6.4, -6], p2: [-1.2, 2.2, 4.6], l2: [5.4, 10.2, -9.4] }, aj: seq([0.4, 0, 0.9], -0.3, [["Neutral_Idle", 0, { drape: true, thin: THIN }]]) });
add({ at: s9(5), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [1.6, 5.4, -0.6], l: [4.5, 9.0, -8.2], p2: [2.2, 6.0, -2.0] } });
add({ at: s9(6), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [2.6, 2.4, 4.4], l: [2.0, 3.0, -2.0] },
  aj: seq([2.4, 0, -1.6], 0.2, [["Climbing_Up_Wall", 0, { drape: true, thin: THIN, once: true }], ["Falling_Down", 30, { drape: true, thin: THIN, once: true, face: "sad" }]]) });
const SOSL: React.FC<{ s: number }> = ({ s }) => <Live s={0} r={(f) => { const on = SOSon(f + 0); return on ? <><Spot from={[0.7, 3.6, 0.6]} to={SC.patch} angle={0.08} intensity={300} distance={20} color="#ffffff" shadow={false} /><LightBeam from={[0.7, 3.6, 0.6]} to={SC.patch} r={0.7} k={0.9} color="#fffbe6" /></> : null; }} />;
add({ at: s9(7), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [2.4, 2.4, 3.4], l: [0.6, 2.8, 0.6] }, aj: seq([0.6, 0, 0.8], -0.4, [["Neutral_Idle", 0, { drape: true, thin: THIN, phone: 1, look: -0.2 }]]), ui: (s) => <PhoneUI s={s} pct={12} mode="nosignal" /> });
add({ at: s9(7, 11), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [-1.4, 2.0, 4.4], l: [2.4, 5.2, -4] }, aj: seq([0.6, 0, 0.8], 0.4, [["Neutral_Idle", 0, { drape: true, thin: THIN, phoneHigh: 1 }]]), fx: (s) => <SOSL s={s} /> });
add({ at: s9(8), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [5.0, 9.8, -8.6], l: [0.6, 1.6, 0.8] }, aj: seq([0.6, 0, 0.8], 0.4, [["Neutral_Idle", 0, { drape: true, thin: THIN, phoneHigh: 1 }]]), fx: (s) => <SOSL s={s} /> });
add({ at: s9(9), set: () => <StreamCave patch={1} />, look: "dark", cam: { p: [3.2, 2.8, 4.6], l: [0.6, 2.0, 0.8] }, aj: seq([0.6, 0.62, 0.8], 0.4, [["Sitting_Idle", 0, { drape: true, thin: THIN, phone: 0.8, look: -0.25, face: "sad" }]]), ui: (s, e) => <TimeLapse len={e - s} hours={9} /> });
// ===== DAY 30 =====
const s10 = (p: number, k = 0) => P(10, p, k);

add({ at: secStart[10], set: (s) => <><StreamCave /><Live s={s} r={(g) => scMarks(g < s10(0, 4) ? 29 : 30)} /></>, look: "dark", cam: { p: [4.8, 2.6, 3.4], l: [8.4, 2.4, 0.2], p2: [4.2, 2.4, 4.2], l2: [6.8, 0.8, 1.4] },
  aj: seq(SWALL, 1.4, [["Writing", 0, { drape: true, thin: THIN, hold: "rock" }], ["Lying_Down", 120, { drape: true, thin: THIN, once: true }]]) });
add({ at: s10(1), set: () => <><StreamCave />{scMarks(30)}</>, look: "dark", cam: { p: [5.4, 2.4, 4.0], l: [7.2, 0.6, 1.2] }, aj: seq([7.4, 0.05, 0.9], 2.6, [["Sleeping_Idle", 0, { drape: true, thin: THIN, face: "shock" }]]),
  fx: () => <Live s={0} r={(f) => <pointLight position={[2 + Math.sin(f / 9) * 2, 8, -6]} intensity={4 + 3 * Math.sin(f / 4)} distance={14} color="#fff6e0" />} /> });
add({ at: s10(2), set: () => <><StreamCave />{scMarks(30)}</>, look: "dark", cam: { p: [6.2, 1.6, 3.2], l: [7.4, 0.5, 1.0] }, aj: seq([7.4, 0.05, 0.9], 2.6, [["Sleeping_Idle", 0, { drape: true, thin: THIN, face: "sad" }]]) });
const RESC: V3 = [5.6, 0, 2.6];
add({ at: s10(3), set: () => <><StreamCave />{scMarks(30)}</>, look: "dark", cam: { p: [7.8, 1.4, 3.2], l: [6.8, 0.8, 1.2], hand: 0.06 }, aj: seq([7.4, 0.05, 0.9], 2.6, [["Sleeping_Idle", 0, { drape: true, thin: THIN, face: "shock" }]]),
  cast: [c("Big_Vegas", seq(RESC, 0.9, [["Kneeling", 0, { hat: "lamp" }]]))], ui: (s) => <RescueLight s={0} /> });
add({ at: s10(4), set: () => <><StreamCave />{scMarks(30)}</>, look: "dark", cam: { p: [4.0, 2.2, 5.6], l: [6.4, 1.0, 1.6] }, aj: seq([7.4, 0.05, 0.9], 2.6, [["Sleeping_Idle", 0, { drape: true, thin: THIN, face: "smile" }]]),
  cast: [c("Big_Vegas", seq(RESC, 0.9, [["Kneeling", 0, { hat: "lamp", face: "talk" }]])), c("Ty", path([[-2, 0, 3], [4.4, 0, 3.4]], 80, { hat: "lamp" }, "Walking", "Neutral_Idle"))] });
// how they found you
const DAYS = [3, 9, 16, 24, 33, 40];
add({ at: s10(5), set: (s) => <Live s={s} r={(g) => { const k = Math.floor((g - s10(5)) / 14); return <><Outside night={k % 2 === 1} /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} />
  {Array.from({ length: Math.min(30, k * 3) }, (_, i) => <mesh key={i} position={carW([(rand(i) - 0.5) * 2, 2.48, (rand(i + 5) - 0.5) * 3])} rotation={[-Math.PI / 2, 0, rand(i) * 6]}><circleGeometry args={[0.12, 5]} /><meshStandardMaterial color={["#c0702a", "#d9a23a", "#8a4f1f"][i % 3]} /></mesh>)}</>; }} />, look: "none",
  cam: { p: carW([7, 3.4, 5]), l: carW([0, 1.2, 0]), p2: carW([6, 3.0, 4]) }, ui: (s, e) => <DayCounter s={s} len={e - s} days={DAYS} /> });
add({ at: s10(5, 23), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: carW([6.6, 3.2, -2.6]), l: carW([2.6, 2.0, 0]) },
  cast: [c("The_Boss", seq(carW([3.4, 0, -0.6]), CAR_ROT - 2.0, [["Writing", 0, { hat: "ranger" }]]))], ui: () => <Label top="DAY 26" text="A PARK RANGER REPORTS THE CAR" /> });
add({ at: s10(5, 27), set: () => <Tunnel />, look: "tunnel", cam: { p: [1.2, 2.6, 4], l: [0, 1.8, -10] },
  cast: [c("Big_Vegas", path([[-0.6, 0, -1], [-0.6, 0, -14]], 260, { hat: "lamp" })), c("Ty", path([[0.8, 0, 0.4], [0.8, 0, -13]], 260, { hat: "lamp" }))], ui: () => <Label top="SEARCHERS" text="THE WRONG PART OF THE CAVE ✕" color="#ff6b5e" /> });
const HOLE: V3 = [9.5, 6.9, -23.4];
add({ at: s10(5, 40), set: () => <><Outside night /><Live s={0} r={(f) => SOSon(f) ? <><mesh position={HOLE}><sphereGeometry args={[0.14, 10, 8]} /><meshBasicMaterial color="#fffbe0" /></mesh>
    <sprite position={HOLE} scale={[2.4, 2.4, 2.4]}><spriteMaterial map={softTex()} color="#fff6c8" transparent opacity={0.85} depthWrite={false} /></sprite></> : null} /></>, look: "none",
  fx: () => <pointLight position={[4.0, 4.0, 0.0]} intensity={26} distance={10} decay={1.3} color="#9fb6ff" />, cam: { p: [0.6, 2.4, 7.2], l: [6, 4.4, -18], p2: [1.4, 2.8, 4.0], l2: [9, 6.4, -23], fov: 42 }, cast: [c("Kaya", seq([4.4, 0, -4], 0.4, [["Walk_To_Stop", 0, { once: true }], ["Pointing", 40, { face: "shock" }]]))],
  ui: () => <Label top="A HIKER, AT NIGHT" text="• • •  — — —  • • •" /> });
// carried out into the light (voice pauses)
const carry = (g: number, s: number) => -11 + (g - s) * 0.045;
add({ at: s10(6) - 36, set: () => <><Outside /></>, look: "none", cam: { p: [5, 2.4, -3], l: [0, 1.6, -14] },
  cast: [c("Big_Vegas", (g, s) => ({ clip: "mx:Holding_Walk", t0: s, pos: [0, 0, carry(g, s) - 2.1 - 1.2], rot: 0, face: "flat", hat: "lamp" })), c("Ty", (g, s) => ({ clip: "mx:Holding_Walk", t0: s, pos: [0, 0, carry(g, s) + 2.1 - 1.2], rot: 0, face: "flat", hat: "lamp" }))],
  aj: (g, s) => ({ clip: "mx:Sleeping_Idle", t0: s, pos: [0, 2.0, carry(g, s) - 1.2], rot: 0, face: "flat", thin: THIN, blanket: true }),
  fx: (s) => <Live s={s} r={(g) => <Stretcher p={[0, 1.95, carry(g, s) - 1.2]} rot={0} />} />, ui: (s) => <WhiteBloom s={s} /> });
const SEAT_O: V3 = [2.2, 0.62, -8.6]; const SeatRock = () => <Boulder seed={901} p={[2.2, 0.25, -8.75]} s={[0.8, 0.45, 0.7]} />;
add({ at: s10(7), set: () => <><Outside /><SeatRock /></>, look: "none", cam: { p: [-1.6, 3.0, -3.8], l: [2.8, 2.2, -8.0], fov: 36 }, aj: seq(SEAT_O, -0.6, [["Sitting_Idle", 0, { blanket: true, thin: THIN }]]),
  cast: [c("Big_Vegas", seq([3.6, 0, -7.2], -2.2, [["Talking", 0, { hat: "lamp" }]]))] });
add({ at: s10(8), set: () => <Outside />, look: "none", cam: { p: [0.6, 3.0, -5.6], l: [3.4, 2.8, -7.4] }, cast: [c("Big_Vegas", seq([3.6, 0, -7.2], -2.2, [["Talking", 0, { hat: "lamp", face: "smile" }]]))] });
add({ at: s10(9), set: () => <><Outside /><SeatRock /></>, look: "none", cam: { p: [4.2, 2.6, -5.8], l: [2.2, 2.2, -8.6] }, aj: seq(SEAT_O, -0.6, [["Sitting_Disbelief", 0, { blanket: true, thin: THIN, face: "shock" }]]) });
add({ at: s10(10), set: () => <><Outside /><SeatRock /></>, look: "none", cam: { p: [5.4, 2.8, -4.6], l: [2.2, 2.0, -8.6] }, aj: seq(SEAT_O, -0.6, [["Sitting_Disbelief", 0, { blanket: true, thin: THIN, face: "shock" }]]) });
add({ at: s10(11), set: () => <><Outside /><SeatRock /></>, look: "none", cam: { p: [6.4, 3.0, -2.6], l: [1.0, 2.4, -12], p2: [4.6, 2.8, -4.4] }, aj: seq(SEAT_O, -0.2, [["Sitting_Idle", 0, { blanket: true, thin: THIN, face: "sad" }]]) });
// ===== OUTRO: replay the morning, and this time he tells someone =====
const s11 = (p: number, k = 0) => P(11, p, k);
add({ at: secStart[11], set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", tint: "rewind", cam: { p: [16, 12, 20], l: [-4, 2, -6], p2: [10, 7, 16], l2: [-5, 2, -4] } });
add({ at: s11(1), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: carW([6.4, 3.3, 2.8]), l: carW([2.4, 2.2, 0.2]), p2: carW([5.8, 3.2, 2.2]) },
  aj: seq(DOOR_OUT, CAR_ROT - 2.2, [["Texting", 0, { pack: true, phone: 1, look: -0.2 }]]), ui: (s) => <Notify s={s} from="Mum" text="Where are you off to today? x" seen={s + 999} /> });
add({ at: s11(1, 21), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: carW([5.0, 3.1, 1.4]), l: carW([2.4, 2.4, 0.2]) },
  aj: seq(DOOR_OUT, CAR_ROT - 2.2, [["Texting", 0, { pack: true, phone: 1, look: -0.2, face: "smile" }]]), ui: (s) => <Reply s={s} /> });
add({ at: s11(2), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: [-1.2, 2.9, 6.4], l: [-3.6, 2.1, -0.6] }, aj: seq([-4.2, 0, 0.6], 0.5, [["Pointing", 0, { pack: true, face: "smile" }]]) });
add({ at: s11(3), set: () => <><Outside /><RedCar p={OUT.car} rot={CAR_ROT} scale={CS} /></>, look: "none", cam: { p: [-1.2, 2.9, 6.4], l: [-3.6, 2.1, -0.6], p2: [-1.8, 3.2, 8.4] }, aj: seq([-4.2, 0, 0.6], 0.5, [["Waving", 0, { pack: true, face: "smile" }]]) });

// ---------------- cards for days 2-30 ----------------
const CARDS2: [number, number, number, number, React.ReactNode][] = [
  [2, 1, 0, 140, <InfoCard title="WATER LEFT" len={140} rows={[["Bottle", "almost empty", "#ff8a7a"], ["Serious in", "≈ 2 days", YEL]]} />],
  [3, 5, 0, 110, <Tally n={3} len={110} />],
  [4, 2, 8, 200, <InfoCard title="THE PRISONER'S CINEMA" len={200} rows={[["Lights, colours, sparks"], ["seen in total darkness"], ["by miners and prisoners"]]} />],
  [5, 3, 6, 250, <InfoCard title="WHY PANIC KILLS" len={250} step={30} rows={[["Panic", "→ breathe faster"], ["Bigger breaths", "→ bigger chest"], ["Bigger chest", "→ more stuck", "#ff8a7a"]]} />],
  [6, 1, 0, 240, <InfoCard title="WHAT YOUR BODY BURNS" len={240} step={40} rows={[["1. Stored sugar", "days 1-3"], ["2. Fat", "next", YEL], ["3. Muscle", "last", "#ff8a7a"]]} />],
  [6, 2, 18, 150, <Bubble text="Mum, Dad. I'm in the cave by the trail. I'm OK. Please come." len={150} />],
  [6, 3, 12, 100, <BigLine a="DAY 10" b="the day the Thai boys were found" len={100} />],
  [9, 0, 0, 110, <Tally n={21} from={3} len={110} />],
  [9, 8, 0, 120, <Morse len={120} />],
  [9, 9, 4, 80, <Battery pct={0} from={12} note="DEAD" len={80} />],
  [10, 0, 0, 120, <Tally n={30} from={21} len={120} />],
  [10, 9, 0, 60, <BigLine a="SIX WEEKS?" len={60} color="#ff6b5e" />],
  [10, 10, 0, P(10, 11) - P(10, 10), <Count from={30} to={43} unit="DAYS" at={14} len={P(10, 11) - P(10, 10)} />],
  [10, 11, 2, 170, <Tally n={43} from={30} mark={30} len={170} />],
  [11, 1, 30, 200, <InfoCard title="THE CHEAPEST SURVIVAL TOOL" side="l" len={200} step={20} rows={[["Tell one person"], ["where you're going", "", YEL], ["and when you'll be back", "", YEL]]} />],
  [11, 2, 0, 140, <BigLine a="HOW MANY DAYS WOULD YOU LAST?" b="tell me in the comments" len={140} color="#fff" size={86} />],
];
const SFX3: Sfx[] = [
  [P(2, 6, 0) + 50, "654242_Taking_a_drink_wav", 0.25], [P(8, 5, 13), "222521_Cracking_Earthquake_cracking_soil_cracki", 0.35],
  [P(5, 5) - 40, "660319_Crawling_inside_air_vent_wav", 0.3], [P(10, 3, 0), "422856_Footsteps_Cave_01_wav", 0.4], [P(10, 6) - 30, "571952_Footsteps_Gravel_Dirt_4", 0.4],
];
const Memory: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, rgba(255,214,150,0.10) 40%, rgba(40,25,10,0.55) 100%)", mixBlendMode: "multiply" }} />;
const OldFilm: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}><AbsoluteFill style={{ background: "rgba(150,110,60,0.35)", mixBlendMode: "color" }} />
    <AbsoluteFill style={{ background: `rgba(255,240,200,${0.04 + 0.04 * Math.sin(f * 1.7)})` }} />
    {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ position: "absolute", left: `${(i * 37 + f * 13) % 100}%`, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.18)" }} />)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(20,10,0,0.6) 100%)" }} /></AbsoluteFill>; };
// ---------------- extra 2D pieces for days 2-30 ----------------
const SOS_PAT = (() => { const o: boolean[] = []; const on = (n: number) => { for (let i = 0; i < n; i++) o.push(true); for (let i = 0; i < 6; i++) o.push(false); };
  [5, 5, 5].forEach(on); o.push(...Array(6).fill(false)); [16, 16, 16].forEach(on); o.push(...Array(6).fill(false)); [5, 5, 5].forEach(on); o.push(...Array(30).fill(false)); return o; })();
const SOSon = (f: number) => SOS_PAT[((f % SOS_PAT.length) + SOS_PAT.length) % SOS_PAT.length];
const Label: React.FC<{ top: string; text: string; color?: string }> = ({ top, text, color = YEL }) => { const f = useCurrentFrame(); const k = ramp(f, 4, 14);
  return <div style={{ position: "absolute", left: 60, top: 120, opacity: k, transform: `translateX(${(1 - k) * -30}px)`, fontFamily: FONT, ...glass, padding: "16px 26px", borderLeft: `6px solid ${color}` } as React.CSSProperties}>
    <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 5, color }}>{top}</div><div style={{ fontSize: 34, fontWeight: 800, color: "#fff", marginTop: 4 }}>{text}</div></div>; };
const Vignette: React.FC<{ k: number }> = ({ k }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,${k}) 100%)`, pointerEvents: "none" }} />;
const BlackOut: React.FC<{ k: number }> = ({ k }) => <AbsoluteFill style={{ background: `rgba(0,0,0,${k})` }} />;
const Blinks: React.FC<{ s: number }> = () => { const f = useCurrentFrame(); const c = f % 40; const lid = c < 10 ? Math.sin((c / 10) * Math.PI) : 0;
  return <AbsoluteFill><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${50 * lid}%`, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${50 * lid}%`, background: "#000" }} /><BlackOut k={0.55} /></AbsoluteFill>; };
const TimeLapse: React.FC<{ len: number; hours: number }> = ({ len, hours }) => { const f = useCurrentFrame(); const h = Math.floor(hours * Math.min(1, f / Math.max(1, len - 10)));
  return <div style={{ position: "absolute", top: 110, right: 90, ...glass, padding: "18px 28px", fontFamily: FONT, display: "flex", alignItems: "center", gap: 18, opacity: ramp(f, 0, 8) * Outro(f, len) } as React.CSSProperties}>
    <div style={{ width: 70, height: 70, borderRadius: 35, border: "4px solid #fff", position: "relative" }}><div style={{ position: "absolute", left: 33, top: 8, width: 4, height: 28, background: YEL, transformOrigin: "2px 27px", transform: `rotate(${f * 24}deg)` }} /></div>
    <div><div style={{ fontSize: 22, letterSpacing: 4, color: YEL, fontWeight: 800 }}>TIME PASSING</div><div style={{ fontSize: 46, fontWeight: 900, color: "#fff" }}>+{h} HOURS</div></div></div>; };
const SpinClock: React.FC<{ len: number; text: string[]; broken?: boolean }> = ({ len, text, broken }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: ramp(f, 0, 8) * Outro(f, len) }}>
    <div style={{ width: 260, height: 260, borderRadius: 130, border: "8px solid rgba(255,255,255,0.85)", position: "relative", background: "rgba(0,0,0,0.35)", transform: broken ? `rotate(${Math.sin(f / 5) * 6}deg)` : undefined }}>
      {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: 126, top: k ? 40 : 70, width: 8, height: k ? 90 : 60, background: k ? YEL : "#fff", transformOrigin: `4px ${k ? 90 : 60}px`, transform: `rotate(${f * (k ? 30 : 5) * (broken ? -1.3 : 1)}deg)` }} />)}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", marginTop: 26, textShadow: "0 6px 30px #000" }}>{text[Math.min(text.length - 1, Math.floor(f / 40))]}</div></AbsoluteFill>; };
const DateCard: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 120, right: 90, width: 600, ...glass, padding: "26px 32px", fontFamily: FONT, opacity: ramp(f, 0, 8) * Outro(f, len) } as React.CSSProperties}>
    <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 5, color: YEL }}>WHAT DAY WAS IT?</div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 36, fontWeight: 700, color: "#fff", ...pop(f, 8) }}><span>He thought</span><span>20 August</span></div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 36, fontWeight: 800, color: "#ff8a7a", ...pop(f, 30) }}><span>It really was</span><span>17 September</span></div></div>; };
const NoteCard: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 110, right: 90, width: 560, padding: "28px 34px", background: "#f6f0e2", color: "#1b1b1b", borderRadius: 8, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", transform: `rotate(2deg) ${pop(f, 0).transform}`, opacity: pop(f, 0).opacity * Outro(f, len), fontFamily: "'Comic Sans MS', 'Bradley Hand', cursive" }}>
    <div style={{ fontSize: 40, fontWeight: 700, color: "#c0392b" }}>Estamos bien en el refugio los 33</div>
    <div style={{ fontFamily: FONT, fontSize: 24, color: "#555", marginTop: 14, ...pop(f, 24) }}>"We are fine in the shelter, the 33."</div></div>; };
const StatCard: React.FC<{ len: number; big: string; small: string }> = ({ len, big, small }) => { const f = useCurrentFrame(); const v = Math.round(interpolate(f, [4, 30], [0, Number(big)], clamp));
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.5 * ramp(f, 0, 8) * Outro(f, len)})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, opacity: Outro(f, len) }}><div style={{ fontSize: 200, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{v}</div>
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 6, color: YEL }}>{small}</div></div></AbsoluteFill>; };
const DayCounter: React.FC<{ s: number; len: number; days: number[] }> = ({ len, days }) => { const f = useCurrentFrame(); const k = Math.min(days.length - 1, Math.floor(f / 14));
  return <div style={{ position: "absolute", top: 120, right: 90, ...glass, padding: "18px 30px", fontFamily: FONT, opacity: Outro(f, len) } as React.CSSProperties}>
    <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 5, color: YEL }}>CAR PARKED AT THE TRAIL</div><div style={{ fontSize: 64, fontWeight: 900, color: "#fff" }}>DAY {days[k]}</div></div>; };
const Reply: React.FC<{ s: number }> = () => { const f = useCurrentFrame(); const k = ramp(f, 10, 20);
  return <div style={{ position: "absolute", top: 80, right: 120, width: 600, fontFamily: FONT, opacity: k }}>
    <div style={{ background: "rgba(245,245,247,0.95)", color: "#111", borderRadius: 26, padding: "16px 24px", fontSize: 28, width: 420 }}>Where are you off to today? x</div>
    <div style={{ marginLeft: 120, marginTop: 14, background: "#2f7cf6", color: "#fff", borderRadius: 26, padding: "16px 24px", fontSize: 30, fontWeight: 600, ...pop(f, 26) }}>The cave on the hill trail. Back by 1pm. If I'm not, call someone 👍</div>
    <div style={{ textAlign: "right", color: "#7fe0a0", fontSize: 24, fontWeight: 700, marginTop: 8, ...pop(f, 50) }}>Delivered ✓</div></div>; };
const WhiteBloom: React.FC<{ s: number }> = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [20, 40, 90], [0, 0.85, 0.15], clamp), pointerEvents: "none" }} />; };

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
S.sort((a, b) => a.at - b.at);
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : V2_END }));
let mum: THREE.Group | null = null; const MODELS: Record<string, THREE.Group> = {};
const CAST_NAMES = ["Elizabeth", "Ty", "The_Boss", "Kaya", "Big_Vegas"];
const useReady = () => {
  const [ok, setOk] = useState(!!aj && !!mum); const [h] = useState(() => (aj && mum ? null : delayRender("cast", { timeoutInMilliseconds: 240000 })));
  useEffect(() => { if (!ok) Promise.all([loadAj(), ...CAST_NAMES.map((n) => loadModel(n).then((g) => { MODELS[n] = g; }))]).then(() => {
    const h = (g: THREE.Object3D) => { const b = new THREE.Box3().setFromObject(g); return b.max.y - b.min.y; }; const ha = h(aj!);
    const want: Record<string, number> = { Ty: 0.86, Kaya: 1.0, Elizabeth: 1.02, The_Boss: 1.08, Big_Vegas: 1.08 };
    CAST_NAMES.forEach((n) => { MODELS[n].userData.fit = (ha / Math.max(1e-6, h(MODELS[n]))) * (want[n] ?? 1); });
    mum = MODELS.Elizabeth; setOk(true); }); }, [ok]);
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
      {s.cast?.map((k, i) => <Aj key={"c" + i} start={s.at} act={(g) => k.act(g, s.at)} model={MODELS[k.m]} ghost={k.ghost !== undefined ? k.ghost * (1 - ramp(f, s.end - 20, s.end)) : undefined} />)}
      {s.aj && <Aj start={s.at} act={(g) => s.aj!(g, s.at)} model={s.ajGhost ? mum! : undefined} ghost={s.ajGhost ? 0.45 * (1 - ramp(f, s.at + 60, s.end)) : undefined} />}
    </ThreeCanvas>
    {s.tint === "rewind" && <Rewind />}
    {s.tint === "memory" && <Memory />}{s.tint === "old" && <OldFilm />}
    {s.ui?.(s.at, s.end)}
  </AbsoluteFill>;
};
export const Cave30v2: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    <Caption />
    {CARDS2.map(([i, p, k, len, node], j) => { const a = P(i, p, k); return f >= a && f < a + len ? <Sequence key={`c${j}`} from={a} durationInFrames={len} layout="none">{node}</Sequence> : null; })}
    {SECS.map((sc, i) => i > 0 && i < 11 && f >= secStart[i] && f < secStart[i + 1] ? <Sequence key={`t${i}`} from={secStart[i]} durationInFrames={secStart[i + 1] - secStart[i]} layout="none"><TitleCard day={sc.day} title={sc.title} dim={0.35} /><DayTag day={sc.day} /></Sequence> : null)}
    <Sequence from={secStart[11]} durationInFrames={CARD + 8} layout="none"><TitleCard day="SO..." title="WHAT WOULD YOU DO?" dim={0.35} /></Sequence>
    <Sequence from={secStart[12]} layout="none"><EndCard /></Sequence>
    <Sequence from={0} durationInFrames={84} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 6, V2_END - 20, V2_END], [0.6, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds sfx={[...SFX2, ...SFX.filter((x) => x[0] >= secStart[2]), ...SFX3]} beds={[...BEDS2, ...BEDS.filter((x) => x[0] >= secStart[2])]} />
  </AbsoluteFill>; };
void CARD; void LightBeam; void TallyMarks; void TALLY_AT; void MOUTH; void with_;
export const TorchTest: React.FC = () => { const ok = useReady(); if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 400 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={{ p: [9, 4, 6], l: [0, 1.5, -2], hand: 0 }} s={0} e={10} /><Lights look="tunnel" /><Tunnel />
    <Aj start={0} act={() => ({ clip: "mx:Walking", t0: 0, pos: [0, 0, -2], rot: Math.PI, face: "flat", hold: "torch", torch: 1 })} />
    <mesh position={[0, 1, -6]}><boxGeometry args={[1, 2, 1]} /><meshStandardMaterial color="#fff" /></mesh>
  </ThreeCanvas></AbsoluteFill>; };

// ---- thumbnail poses (one still per frame: 0..3) ----
const TP: { cam: CamK; act: Act; key: V3; keyCol: string }[] = [
  { cam: { p: [0.35, 3.05, 3.0], l: [0.05, 2.95, 0], fov: 32, hand: 0 }, act: { clip: "mx:Surprised", t0: -18, once: true, pos: [0, 0, 0], rot: 0, face: "shock", pack: true }, key: [0.5, 2.3, 1.1], keyCol: "#cfe6ff" },
  { cam: { p: [0.3, 7.0, 1.9], l: [0, 2.7, 0], fov: 30, hand: 0 }, act: { clip: "mx:Neutral_Idle", t0: 0, pos: [0, 0, 0], rot: 0, face: "shock", phoneHigh: 1, look: -0.55, pack: true }, key: [0.6, 4.6, 0.8], keyCol: "#e8f2ff" },
  { cam: { p: [0.15, 2.9, 4.6], l: [0.15, 3.2, 0], fov: 34, hand: 0 }, act: { clip: "mx:Neutral_Idle", t0: 0, pos: [0, 0, 0], rot: 0, face: "shock", phoneHigh: 1, pack: true, drape: true, thin: 0.9 }, key: [0.5, 4.3, 0.7], keyCol: "#eef4ff" },
  { cam: { p: [-1.1, 2.75, 2.3], l: [0.15, 3.05, 0], fov: 30, hand: 0 }, act: { clip: "mx:Surprised", t0: -18, once: true, pos: [0, 0, 0], rot: -0.25, face: "shock", pack: true }, key: [-0.4, 2.2, 1.0], keyCol: "#ff7a4a" },
];
export const ThumbPose: React.FC = () => { const ok = useReady(); const f = useCurrentFrame(); if (!ok) return null; const t = TP[Math.min(3, f)];
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.05, far: 400 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={t.cam} s={0} e={1} /><color attach="background" args={["#020204"]} />
    <ambientLight intensity={0.06} color="#5b6fd0" />
    <pointLight position={t.key} intensity={30} distance={6} decay={1.6} color={t.keyCol} />{f === 2 && <pointLight position={[0.3, 3.3, 2.2]} intensity={9} distance={5} decay={1.5} color="#e6eeff" />}
    <pointLight position={[-2.5, 4.5, -2.5]} intensity={5} distance={9} decay={1.4} color="#ff5a3c" />
    <pointLight position={[2.8, 4, -2]} intensity={4} distance={9} decay={1.4} color="#4f7bff" />
    <group position={[-0.6, 0, -0.4]}><Chamber beam={0} marks={21} /></group>
    <Aj start={0} act={() => ({ ...t.act, t0: t.act.t0 - f })} />
  </ThreeCanvas></AbsoluteFill>; };
