// "What if you were trapped in a cave for 30 days?" - long-form YouTube video (16:9, 1920x1080, 24 fps, ~9 min).
// Aj (Mixamo) acts every paragraph with real Mixamo movements over Blender stills of each location (same cameras),
// section title cards, word captions, small info cards, real Freesound sounds ducked under the Fenrir narration.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadUAL } from "./ual";
import { Act, Aj, aj, loadAj, loadModel, setAjFps } from "./AjHost";
import { SECS } from "./cave30Words";
import { FONT } from "./cards";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
export const YEL = "#ffcf5a";

// ---------------- timeline ----------------
export const HOOK = 84;              // opening title (also the thumbnail frame)
export const CARD = 60;                     // section title card before the voice
export const TAIL = 16;                     // breath after each section
export const END = 150;              // end card
export const secStart: number[] = []; export const voiceAt: number[] = [];
/** silent pauses inserted into the narration (frames) before paragraph p of section i, so the action has room */
export const GAPS: Record<number, Record<number, number>> = { 1: { 0: 60, 1: 84 }, 5: { 5: 40 }, 10: { 6: 36 } };
const gapBefore = (i: number, p: number) => Object.entries(GAPS[i] ?? {}).reduce((a, [q, n]) => a + (Number(q) <= p ? n : 0), 0);
export const gapTotal = (i: number) => Object.values(GAPS[i] ?? {}).reduce((a, n) => a + n, 0);
{ let t = HOOK; SECS.forEach((s, i) => { secStart.push(t); const v = i === 0 ? t : t + CARD; voiceAt.push(v); t = v + s.dur + gapTotal(i) + TAIL; }); secStart.push(t); }
export const CAVE30_FRAMES = secStart[SECS.length] + END;
/** absolute frame of word k of paragraph p in section i */
export const WA = SECS.map((s, i) => s.words.map(([w, a, e, p]) => ({ w, at: a + voiceAt[i] + gapBefore(i, p), end: e + voiceAt[i] + gapBefore(i, p), p })));
/** the voice file of section i split at the pauses: [file start frame, file end frame, play at] */
export const VOICE_SEGS = SECS.map((s, i) => { const cuts = Object.keys(GAPS[i] ?? {}).map(Number).filter((p) => p > 0).sort((a, b) => a - b);
  const at = (p: number) => { const a = s.words.find((w) => w[3] === p)!; const b = [...s.words].reverse().find((w) => w[3] === p - 1)!; return Math.round((a[1] + b[2]) / 2); };
  const pts = [0, ...cuts.map(at), s.dur + 30]; const ps = [0, ...cuts];
  return pts.slice(0, -1).map((a, k) => [a, pts[k + 1], voiceAt[i] + a + gapBefore(i, ps[k])] as [number, number, number]); });
export const P = (i: number, p: number, k = 0) => { const ws = WA[i].filter((x) => x.p === p); return (ws[Math.min(k, ws.length - 1)] ?? ws[0]).at; };
export const CHAPTERS = SECS.map((s, i) => ({ t: i === 0 ? 0 : secStart[i], name: s.day ? `${s.day} - ${s.title[0]}${s.title.slice(1).toLowerCase()}` : s.title === "COLD OPEN" ? "Intro" : "What would you do?" }));

// ---------------- backgrounds (Blender stills, same cameras) ----------------
type Light = "day" | "cold" | "dark" | "sun" | "storm";
const BG: Record<string, { img?: string; p: V3; l: V3; light: Light }> = {
  chamber_wide: { img: "chamber_wide", p: [1.5, 3.0, 9.5], l: [0, 2.2, -3], light: "day" },
  chamber_close: { img: "chamber_close", p: [3.6, 2.8, 6.4], l: [0.3, 1.8, -1.0], light: "day" },
  chamber_up: { img: "chamber_up", p: [0.5, 1.6, 6], l: [1.6, 7.5, -3.5], light: "day" },
  night_wide: { img: "night_wide", p: [1.5, 3.0, 9.5], l: [0, 2.2, -3], light: "cold" },
  night_close: { img: "night_close", p: [3.6, 2.8, 6.4], l: [0.3, 1.8, -1.0], light: "cold" },
  night_wall: { img: "night_wall", p: [1.8, 2.4, 3.2], l: [5.2, 2.0, -4.4], light: "cold" },
  tunnel: { img: "tunnel", p: [0, 1.1, 6], l: [0, 0.7, -2], light: "cold" },
  stream_wide: { img: "stream_wide", p: [1.5, 3.4, 10], l: [-0.5, 2.2, -5], light: "cold" },
  stream_ledge: { img: "stream_ledge", p: [-1.5, 3.6, 4], l: [-6.5, 2.8, -9], light: "cold" },
  stream_up: { img: "stream_up", p: [1, 1.8, 6], l: [5, 8.5, -10], light: "cold" },
  outside_wide: { img: "outside_wide", p: [1, 3.6, 15], l: [-3, 2.2, -8], light: "sun" },
  outside_mouth: { img: "outside_mouth", p: [5, 2.6, -1], l: [1, 1.8, -11], light: "sun" },
  rain_wide: { img: "rain_wide", p: [1, 3.6, 15], l: [-3, 2.2, -8], light: "storm" },
  dark: { p: [1.2, 2.4, 6.5], l: [0.3, 1.2, -0.6], light: "dark" },
  dark_close: { p: [1.6, 2.1, 3.2], l: [0.4, 1.0, -0.6], light: "dark" },
};
const AJ: V3 = [0.6, 0, -0.6];           // Aj's spot in the chamber
const WALL: V3 = [3.75, 0, -3.3];         // in front of the tally wall
const ST: V3 = [0.4, 0, -1.6];            // by the stream
const LEDGE: V3 = [-6.3, 1.7, -8.1];      // sitting on the ledge
const SEAT_OUT: V3 = [2.2, 0.05, -9.2];   // sitting on the rock outside

// ---------------- shots ----------------
type Fx = { water?: [number, number]; bats?: boolean; torch?: "flicker" | "sos" | "on"; rescue?: boolean; sparks?: boolean; dust?: boolean; rain?: boolean; drip?: boolean; shake?: boolean; rescuer?: boolean; blink?: boolean; breeze?: boolean };
type Shot = { at: number; bg: string; act?: (g: number, s: number) => Act; fx?: Fx; z?: [number, number]; o?: string };
const mx = (clip: string, pos: V3, rot: number, o: Partial<Act> = {}) => (g: number, s: number): Act => ({ clip: "mx:" + clip, t0: s, pos, rot, face: "flat", ...o });
/** chain of movements inside one shot: [clip, start offset in frames, extra] */
const chain = (pos: V3, rot: number, steps: [string, number, Partial<Act>?][]) => (g: number, s: number): Act => {
  let k = 0; for (let i = 0; i < steps.length; i++) if (g >= s + steps[i][1]) k = i;
  const [c, off, o] = steps[k]; return { clip: "mx:" + c, t0: s + off, pos, rot, face: "flat", ...(o ?? {}) };
};
const walk = (a: V3, b: V3, dur: number, o: Partial<Act> = {}) => (g: number, s: number): Act => {
  const t = Math.min(1, (g - s) / dur); const pos: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rot = Math.atan2(b[0] - a[0], b[2] - a[2]);
  return t < 1 ? { clip: "mx:Walking", t0: s, pos, rot, face: "flat", ...o } : { clip: "mx:Neutral_Idle", t0: s + dur, pos: b, rot, face: "flat", ...o };
};
const crawl = (z0: number, z1: number, dur: number, stuck = false) => (g: number, s: number): Act => {
  const t = Math.min(1, (g - s) / dur); return { clip: "mx:Push_Up", t0: stuck ? s - Math.max(0, g - s) : s, pos: [0, 0, z0 + (z1 - z0) * t], rot: 0, face: stuck ? "shock" : "flat" };
};

const S: Shot[][] = [];
// 0 COLD OPEN
S[0] = [
  { at: P(0, 0), bg: "dark", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6, { blinkOff: 50 }), z: [1.12, 1.0], o: "50% 60%" },
  { at: P(0, 1), bg: "dark_close", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6), z: [1.0, 1.08] },
  { at: P(0, 2), bg: "dark_close", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6), z: [1.04, 1.14], o: "45% 70%" },
  { at: P(0, 3), bg: "dark", act: chain([0, 0, -0.6], 1.6, [["Sleeping_Idle", 0], ["Waking", 18, { face: "shock" }]]), fx: { rescue: true }, z: [1.0, 1.1] },
  { at: P(0, 5), bg: "dark_close", act: mx("Sad_Idle", [0, 0, -0.6], 1.6, { face: "sad" }), z: [1.08, 1.0] },
  { at: P(0, 6), bg: "night_wide", act: mx("Nervously_Look_Around", AJ, 0.3), z: [1.0, 1.1] },
];
// 1 DAY 1 - THE ROCKFALL
S[1] = [
  { at: secStart[1], bg: "outside_wide", act: walk([-5.2, 0, 1.0], [-0.6, 0, -10], 330), z: [1.0, 1.12], o: "45% 55%" },
  { at: P(1, 1), bg: "chamber_wide", act: chain(AJ, 0.3, [["Walking", 0], ["Stunned", 30, { face: "shock" }]]), fx: { shake: true }, z: [1.05, 1.0] },
  { at: P(1, 2), bg: "chamber_close", act: mx("Terrified", AJ, 0.3, { face: "shock" }), fx: { dust: true, shake: true }, z: [1.0, 1.06] },
  { at: P(1, 3), bg: "chamber_wide", act: (g, s) => ({ clip: "mx:Looking_Around", t0: s, pos: AJ, rot: 0.3 + 1.9 * ramp(g, s, s + 24), face: "shock" }), z: [1.0, 1.1], o: "65% 50%" },
  { at: P(1, 4), bg: "chamber_wide", act: mx("Texting", AJ, 0.3, { phoneHigh: 1 }), z: [1.0, 1.1], o: "45% 50%" },
  { at: P(1, 5), bg: "chamber_close", act: mx("Searching_Pockets", AJ, 0.3), z: [1.06, 1.0] },
  { at: P(1, 6), bg: "chamber_wide", act: mx("Thinking", AJ, 0.3), z: [1.0, 1.06], o: "35% 50%" },
  { at: P(1, 7), bg: "chamber_up", act: mx("Neutral_Idle", AJ, 0.3), z: [1.0, 1.1], o: "60% 30%" },
  { at: P(1, 8), bg: "chamber_wide", act: mx("Sad_Idle", AJ, 0.3), z: [1.1, 1.0], o: "35% 50%" },
  { at: P(1, 9), bg: "chamber_close", act: chain(AJ, 0.3, [["Stand_To_Sit", 0, { once: true }], ["Sitting_Idle", 60]]), z: [1.0, 1.06] },
  { at: P(1, 10), bg: "chamber_close", act: mx("Sitting_Idle", AJ, 0.3, { phone: 1, look: -0.28 }), z: [1.04, 1.12], o: "50% 45%" },
];
// 2 DAY 2 - THE SOUND OF WATER
S[2] = [
  { at: secStart[2], bg: "night_wide", act: chain(AJ, 0.3, [["Sleeping_Idle", 0], ["Waking", 60, { once: true }], ["Looking_Around", 150]]), z: [1.0, 1.08] },
  { at: P(2, 1), bg: "night_close", act: mx("Sad_Idle", AJ, 0.3), z: [1.06, 1.0] },
  { at: P(2, 2), bg: "night_close", act: mx("Sitting_Idle", AJ, 0.3), z: [1.0, 1.14], o: "45% 40%" },
  { at: P(2, 3), bg: "night_close", act: mx("Sitting_Idle", AJ, 0.3), fx: { drip: true }, z: [1.14, 1.2], o: "45% 40%" },
  { at: P(2, 5), bg: "night_wide", act: chain(AJ, 0.3, [["Sit_To_Stand", 0, { once: true }], ["Sneak_Walk", 40]]), fx: { drip: true }, z: [1.0, 1.06] },
  { at: P(2, 6), bg: "night_close", act: chain(AJ, -0.4, [["Putting_Down", 0, { once: true }], ["Drinking", 70]]), fx: { drip: true }, z: [1.06, 1.0] },
  { at: P(2, 7), bg: "night_wide", act: mx("Sitting_Idle", AJ, 0.3), fx: { drip: true }, z: [1.0, 1.05] },
  { at: P(2, 8), bg: "night_close", act: mx("Drinking", AJ, 0.3), z: [1.0, 1.06] },
  { at: P(2, 9), bg: "night_wide", act: mx("Sad_Idle", AJ, 0.3, { face: "sad" }), z: [1.0, 1.15], o: "48% 50%" },
];
// 3 DAY 3 - THE CLOCK BREAKS
S[3] = [
  { at: secStart[3], bg: "night_close", act: mx("Sad_Idle", AJ, 0.3, { face: "sad" }), z: [1.0, 1.06] },
  { at: P(3, 1), bg: "night_wide", act: chain(AJ, 0.3, [["Sleeping_Idle", 0], ["Waking", 50, { once: true }]]), z: [1.06, 1.0] },
  { at: P(3, 2), bg: "night_wide", act: mx("Thinking", AJ, 0.3), z: [1.0, 1.05], o: "30% 50%" },
  { at: P(3, 3), bg: "night_close", act: mx("Nervously_Look_Around", AJ, 0.3), z: [1.0, 1.06] },
  { at: P(3, 4), bg: "night_wall", act: mx("Writing", WALL, Math.PI / 2), z: [1.0, 1.08] },
  { at: P(3, 5), bg: "night_wall", act: mx("Writing", WALL, Math.PI / 2), z: [1.08, 1.18], o: "75% 45%" },
];
// 4 DAY 5 - THE LAST LIGHT
S[4] = [
  { at: secStart[4], bg: "night_wall", act: mx("Neutral_Idle", WALL, Math.PI / 2, { phoneHigh: 0 }), fx: { torch: "flicker" }, z: [1.0, 1.06] },
  { at: P(4, 1), bg: "dark", act: mx("Nervously_Look_Around", [0, 0, -0.6], 0.3), z: [1.0, 1.08] },
  { at: P(4, 2), bg: "dark", act: mx("Neutral_Idle", [0, 0, -0.6], 0.3), fx: { sparks: true }, z: [1.08, 1.0] },
  { at: P(4, 3), bg: "dark_close", act: mx("Neutral_Idle", [0, 0, -0.6], 0.3), fx: { sparks: true, blink: true }, z: [1.0, 1.06] },
  { at: P(4, 4), bg: "dark_close", act: mx("Stunned", [0, 0, -0.6], 0.3, { face: "shock" }), fx: { breeze: true }, z: [1.06, 1.12] },
  { at: P(4, 6), bg: "dark", act: (g, s) => ({ clip: "mx:Looking_Around", t0: s, pos: [0, 0, -0.6], rot: 0.3 + 2.6 * ramp(g, s, s + 30), face: "flat" }), fx: { breeze: true }, z: [1.0, 1.06] },
  { at: P(4, 8), bg: "dark", act: walk([0, 0, -0.6], [-2.5, 0, -6], 200, { clip: "mx:Sneak_Walk" } as Partial<Act>), fx: { breeze: true }, z: [1.0, 1.1] },
];
// 5 DAY 7 - THE SQUEEZE
S[5] = [
  { at: secStart[5], bg: "tunnel", act: crawl(-9, -5, 520), z: [1.0, 1.08] },
  { at: P(5, 2), bg: "tunnel", act: crawl(-5, -5, 1, true), z: [1.08, 1.2], o: "50% 70%" },
  { at: P(5, 3), bg: "tunnel", act: crawl(-5, -5, 1, true), z: [1.2, 1.24], o: "50% 70%" },
  { at: P(5, 4), bg: "tunnel", act: crawl(-5, -1.8, 300), z: [1.1, 1.0] },
  { at: P(5, 5), bg: "stream_wide", act: chain(ST, 0.2, [["Getting_Up", 0, { once: true }], ["Looking_Around", 110]]), z: [1.0, 1.06] },
  { at: P(5, 6), bg: "stream_wide", act: mx("Drinking", ST, -0.3), z: [1.06, 1.14], o: "45% 55%" },
  { at: P(5, 7), bg: "stream_wide", act: mx("Nervously_Look_Around", ST, 0.2), fx: { bats: true }, z: [1.0, 1.06] },
  { at: P(5, 9), bg: "stream_up", act: mx("Neutral_Idle", ST, 0.2), fx: { bats: true }, z: [1.0, 1.1], o: "60% 30%" },
];
// 6 DAY 10 - THE BODY
S[6] = [
  { at: secStart[6], bg: "stream_wide", act: mx("Sad_Idle", ST, 0.2, { face: "sad" }), z: [1.0, 1.1] },
  { at: P(6, 1), bg: "stream_wide", act: mx("Sad_Walk", ST, 0.6), z: [1.08, 1.0] },
  { at: P(6, 2), bg: "stream_wide", act: mx("Texting", ST, 0.2, { phone: 1 }), z: [1.0, 1.12], o: "45% 50%" },
  { at: P(6, 3), bg: "stream_wide", act: chain(ST, 0.2, [["Stand_To_Sit", 0, { once: true }], ["Sitting_Idle", 60, { face: "sad" }]]), z: [1.06, 1.0] },
  { at: P(6, 4), bg: "stream_wide", act: mx("Sitting_Idle", ST, 0.2, { face: "sad" }), z: [1.0, 1.15], o: "48% 55%" },
];
// 7 DAY 14 - THE FLOOD
S[7] = [
  { at: secStart[7], bg: "stream_wide", act: chain(ST, 0.2, [["Sleeping_Idle", 0], ["Waking", 40, { once: true, face: "shock" }], ["Terrified", 120, { face: "shock" }]]), fx: { water: [0.0, 0.25], shake: true }, z: [1.0, 1.05] },
  { at: P(7, 1), bg: "rain_wide", fx: { rain: true }, z: [1.0, 1.08] },
  { at: P(7, 2), bg: "stream_wide", act: mx("Nervously_Look_Around", ST, 0.2, { face: "shock" }), fx: { water: [0.25, 1.4] }, z: [1.0, 1.08] },
  { at: P(7, 3), bg: "stream_ledge", act: mx("Sitting_Idle", LEDGE, 0.5, { face: "shock" }), fx: { water: [1.4, 2.0] }, z: [1.0, 1.06] },
  { at: P(7, 4), bg: "stream_ledge", act: mx("Sitting_Idle", LEDGE, 0.5), fx: { water: [2.0, 2.3] }, z: [1.06, 1.14], o: "40% 45%" },
  { at: P(7, 5), bg: "stream_ledge", act: mx("Relieved_Sigh", LEDGE, 0.5), fx: { water: [2.3, 2.3] }, z: [1.0, 1.05] },
];
// 8 DAY 17 - THE VOICE
S[8] = [
  { at: secStart[8], bg: "stream_wide", act: mx("Sad_Idle", ST, 0.2), fx: { water: [0.6, 0.1] }, z: [1.0, 1.06] },
  { at: P(8, 1), bg: "stream_wide", act: (g, s) => ({ clip: "mx:Nervously_Look_Around", t0: s, pos: ST, rot: 0.2 - 1.2 * ramp(g, s, s + 20), face: "shock" }), z: [1.0, 1.1], o: "40% 50%" },
  { at: P(8, 2), bg: "stream_wide", act: mx("Sitting_Yell", ST, -0.9, { face: "shock" }), z: [1.1, 1.0] },
  { at: P(8, 3), bg: "stream_wide", act: mx("Defeated", ST, -0.9, { face: "sad", once: true }), z: [1.0, 1.04] },
  { at: P(8, 5), bg: "stream_wide", act: mx("Sitting_Idle", ST, 0.2), z: [1.0, 1.06] },
  { at: P(8, 6), bg: "stream_wide", act: chain(ST, 0.2, [["Sit_To_Stand", 0, { once: true }], ["Relieved_Sigh", 50]]), z: [1.06, 1.0] },
];
// 9 DAY 21 - THE PLAN
S[9] = [
  { at: secStart[9], bg: "night_wall", act: mx("Writing", WALL, Math.PI / 2), z: [1.0, 1.08], o: "70% 45%" },
  { at: P(9, 1), bg: "stream_wide", act: mx("Sad_Idle", ST, 0.2, { face: "sad" }), z: [1.0, 1.06] },
  { at: P(9, 2), bg: "stream_wide", act: mx("Thinking", ST, 0.2), fx: { bats: true }, z: [1.06, 1.0] },
  { at: P(9, 4), bg: "stream_wide", act: mx("Looking_Around", ST, 0.6), z: [1.0, 1.06] },
  { at: P(9, 4, 9), bg: "stream_up", act: mx("Neutral_Idle", ST, 0.2), z: [1.0, 1.18], o: "60% 28%" },
  { at: P(9, 6), bg: "stream_wide", act: mx("Defeated", ST, 0.6, { once: true }), z: [1.0, 1.05] },
  { at: P(9, 7), bg: "stream_wide", act: mx("Neutral_Idle", ST, 0.6, { phoneHigh: 1 }), fx: { torch: "sos" }, z: [1.0, 1.08] },
  { at: P(9, 8), bg: "stream_up", act: mx("Neutral_Idle", ST, 0.6, { phoneHigh: 1 }), fx: { torch: "sos" }, z: [1.0, 1.08], o: "60% 28%" },
  { at: P(9, 9), bg: "stream_wide", act: mx("Neutral_Idle", ST, 0.6, { phoneHigh: 1 }), fx: { torch: "sos" }, z: [1.08, 1.0] },
];
// 10 DAY 30 - THE LAST LINE
S[10] = [
  { at: secStart[10], bg: "night_wall", act: chain(WALL, Math.PI / 2, [["Writing", 0], ["Lying_Down", 120, { once: true }]]), z: [1.0, 1.06] },
  { at: P(10, 1), bg: "dark_close", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6, { face: "shock" }), z: [1.0, 1.08] },
  { at: P(10, 2), bg: "dark_close", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6), z: [1.08, 1.14] },
  { at: P(10, 3), bg: "dark", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6, { face: "shock" }), fx: { rescue: true }, z: [1.0, 1.08] },
  { at: P(10, 4), bg: "dark", act: mx("Sleeping_Idle", [0, 0, -0.6], 1.6), fx: { rescue: true, rescuer: true }, z: [1.08, 1.0] },
  { at: P(10, 5), bg: "outside_wide", z: [1.0, 1.1], o: "30% 70%" },
  { at: P(10, 5, 30), bg: "outside_wide", fx: { torch: "sos" }, z: [1.1, 1.3], o: "50% 50%" },
  { at: P(10, 6), bg: "outside_mouth", act: mx("Sitting_Idle", SEAT_OUT, -0.4, { face: "sad" }), fx: { rescuer: true }, z: [1.0, 1.06] },
  { at: P(10, 9), bg: "outside_mouth", act: chain(SEAT_OUT, -0.4, [["Sit_To_Stand", 0, { once: true, face: "shock" }], ["Stunned", 40, { face: "shock" }]]), fx: { rescuer: true }, z: [1.06, 1.18], o: "55% 45%" },
  { at: P(10, 11), bg: "outside_mouth", act: mx("Sad_Idle", [2.2, 0, -8.6], -0.4, { face: "sad" }), fx: { rescuer: true }, z: [1.0, 1.06] },
];
// 11 OUTRO
S[11] = [
  { at: secStart[11], bg: "outside_wide", act: mx("Thinking", [-1.2, 0, -6], 0.2), z: [1.0, 1.08], o: "40% 60%" },
  { at: P(11, 1), bg: "outside_wide", act: mx("Talking", [-1.2, 0, -6], 0.2), z: [1.08, 1.0] },
  { at: P(11, 2), bg: "outside_wide", act: mx("Happy_Idle", [-1.2, 0, -6], 0.2, { face: "smile" }), z: [1.0, 1.08] },
  { at: P(11, 3), bg: "outside_wide", act: mx("Waving", [-1.2, 0, -6], 0.2, { face: "smile" }), z: [1.08, 1.16], o: "40% 60%" },
];
const HOOK_SHOT: Shot = { at: 0, bg: "chamber_wide", act: mx("Sleeping_Idle", AJ, 0.4), z: [1.12, 1.04], o: "50% 70%" };
const SHOTS: (Shot & { end: number })[] = (() => {
  const all = [HOOK_SHOT, ...S.flat()]; return all.map((s, i) => ({ ...s, end: i + 1 < all.length ? all[i + 1].at : CAVE30_FRAMES }));
})();

// ---------------- 3D extras ----------------
const Cam: React.FC<{ p: V3; l: V3 }> = ({ p, l }) => { const { camera } = useThree(); camera.position.set(...p); camera.lookAt(...l); camera.updateProjectionMatrix(); return null; };
const Ledge: React.FC = () => <mesh position={[-6.4, 1.05, -8.3]} scale={[2.3, 1.6, 1.4]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#4a4640" roughness={0.95} flatShading /></mesh>;
const Lights: React.FC<{ kind: Light }> = ({ kind }) => {
  const sh = { castShadow: true, "shadow-mapSize": [2048, 2048], "shadow-bias": -0.0004 } as any;
  if (kind === "day") return <><hemisphereLight args={["#a8b8d8", "#3a2e26", 1.1]} />
    <spotLight position={[2.5, 9.5, -4.5]} angle={0.5} penumbra={0.6} intensity={140} distance={30} decay={1.6} color="#ffe9c8" {...sh} />
    <pointLight position={[-6, 3, 4]} intensity={8} distance={20} color="#8fb0ff" /><pointLight position={[0, 3, 7]} intensity={14} distance={16} color="#dfe6ff" /></>;
  if (kind === "cold") return <><hemisphereLight args={["#7d93d6", "#1a1c26", 0.8]} />
    <directionalLight position={[-6, 6, 8]} intensity={0.9} color="#a9bcff" {...sh} /><pointLight position={[2, 3, 6]} intensity={5} distance={14} color="#b8c6ff" /></>;
  if (kind === "dark") return <><ambientLight intensity={0.06} color="#6b7fd6" />
    <directionalLight position={[-1, 4, -6]} intensity={2.4} color="#5b7cff" /><directionalLight position={[3, 3, 6]} intensity={0.35} color="#8fa2ff" /></>;
  if (kind === "storm") return <hemisphereLight args={["#7f8a99", "#2c3324", 0.7]} />;
  return <><hemisphereLight args={["#d6e6ff", "#56703f", 1.15]} /><directionalLight position={[12, 20, 14]} intensity={2.4} color="#fff1dc" {...sh} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} /></>;
};
const Water: React.FC<{ h: [number, number]; s: number; e: number }> = ({ h, s, e }) => {
  const f = useCurrentFrame(); const y = h[0] + (h[1] - h[0]) * ramp(f, s, e);
  const fade = useMemo(() => { const d = new Uint8Array(64 * 4); for (let i = 0; i < 64; i++) { const v = Math.round(255 * Math.min(1, ((63 - i) / 63) / 0.45)); d.set([v, v, v, 255], i * 4); }
    const t = new THREE.DataTexture(d, 1, 64); t.needsUpdate = true; return t; }, []);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y + 0.02 * Math.sin(f / 6), -1]}><planeGeometry args={[60, 22]} />
    <meshStandardMaterial color="#2d6a80" transparent opacity={0.78} alphaMap={fade} depthWrite={false} roughness={0.15} metalness={0.3} /></mesh>;
};
const Bats: React.FC = () => { const f = useCurrentFrame();
  const bats = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ y: 6.5 + (i % 4) * 0.7, z: -9 + (i % 5) * 1.3, sp: 0.06 + (i % 3) * 0.02, ph: i * 37 })), []);
  return <>{bats.map((b, i) => { const x = ((f * b.sp * 10 + b.ph) % 40) - 20; const flap = Math.sin(f * 1.6 + i) * 0.9;
    return <group key={i} position={[x, b.y + Math.sin((f + b.ph) / 9) * 0.3, b.z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0, 0.25]} rotation={[flap, 0, 0]}><planeGeometry args={[0.18, 0.5]} /><meshBasicMaterial color="#0a0a0c" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, -0.25]} rotation={[-flap, 0, 0]}><planeGeometry args={[0.18, 0.5]} /><meshBasicMaterial color="#0a0a0c" side={THREE.DoubleSide} /></mesh>
      <mesh><sphereGeometry args={[0.1, 8, 8]} /><meshBasicMaterial color="#0a0a0c" /></mesh></group>; })}</>; };
const Drip: React.FC<{ s: number }> = ({ s }) => { const f = useCurrentFrame() - s; const t = (f % 36) / 36; const y = 7.2 - 7 * t * t;
  return <mesh position={[-0.9, Math.max(0.05, y), -1.2]}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color="#bfe6ff" emissive="#6fa8c8" emissiveIntensity={0.6} /></mesh>; };
// SOS pattern: 3 short, 3 long, 3 short (frames on)
const SOS = (() => { const o: boolean[] = []; const on = (n: number) => { for (let i = 0; i < n; i++) o.push(true); for (let i = 0; i < 6; i++) o.push(false); };
  [5, 5, 5].forEach(on); o.push(...Array(6).fill(false)); [16, 16, 16].forEach(on); o.push(...Array(6).fill(false)); [5, 5, 5].forEach(on); o.push(...Array(30).fill(false)); return o; })();
const torchOn = (kind: Fx["torch"], f: number) => kind === "on" ? 1 : kind === "sos" ? (SOS[f % SOS.length] ? 1 : 0)
  : f < 30 ? 1 : f < 70 ? (Math.sin(f * 2.3) > 0.2 || (f % 11) < 3 ? 0.6 : 0.1) : f < 80 ? 0.15 : 0;
const Torch: React.FC<{ kind: Fx["torch"]; s: number; at: V3; to: V3 }> = ({ kind, s, at, to }) => {
  const f = useCurrentFrame() - s; const k = torchOn(kind, f); const t = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...to); return o; }, [to[0], to[1], to[2]]);
  return <><primitive object={t} /><spotLight position={at} target={t} angle={0.35} penumbra={0.5} intensity={60 * k} distance={25} decay={1.2} color="#fff4d6" />
    <mesh position={at}><sphereGeometry args={[0.09, 10, 10]} /><meshBasicMaterial color={k > 0.3 ? "#fffbe8" : "#333"} /></mesh></>;
};

// ---------------- 2D overlays ----------------
export const Sparks: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ mixBlendMode: "screen" }}>{Array.from({ length: 40 }, (_, i) => { const ph = (f + i * 23) % 90; const a = Math.sin((ph / 90) * Math.PI) * 0.55;
    const x = (i * 137) % 1920, y = (i * 271) % 1080; const c = ["#7fa8ff", "#c79bff", "#7fffd4", "#ffd27f"][i % 4];
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 60 + (i % 5) * 30, height: 60 + (i % 5) * 30, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, transparent 65%)`, opacity: a, filter: "blur(6px)" }} />; })}</AbsoluteFill>; };
export const Dust: React.FC<{ s: number }> = ({ s }) => { const f = useCurrentFrame() - s;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 40%, rgba(196,170,130,0.85), rgba(120,98,70,0.55))", opacity: interpolate(f, [0, 6, 50, 110], [0, 0.9, 0.55, 0.15], clamp) }} />; };
export const Rain: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "rgba(20,28,40,0.35)" }}>{Array.from({ length: 140 }, (_, i) => { const x = (i * 97) % 1960; const y = ((i * 211 + f * 46) % 1200) - 120;
    return <div key={i} style={{ position: "absolute", left: x - y * 0.15, top: y, width: 2, height: 70, background: "rgba(200,215,235,0.45)", transform: "rotate(9deg)" }} />; })}
    <AbsoluteFill style={{ background: "#fff", opacity: (f % 150) > 60 && (f % 150) < 64 ? 0.5 : 0 }} /></AbsoluteFill>; };
export const Breeze: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill>{Array.from({ length: 30 }, (_, i) => { const x = ((i * 173 + f * (3 + (i % 3))) % 2100) - 100; const y = 300 + ((i * 89) % 600) + Math.sin((f + i * 10) / 14) * 30;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 2, background: "#c8d4ff", opacity: 0.35 }} />; })}</AbsoluteFill>; };
export const RescueLight: React.FC<{ s: number }> = ({ s }) => { const f = useCurrentFrame() - s;
  const k = interpolate(f, [0, 30], [0, 1], clamp) * (0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37));
  return <AbsoluteFill style={{ background: `radial-gradient(circle at ${55 + 3 * Math.sin(f / 7)}% ${52 + 2 * Math.cos(f / 5)}%, rgba(255,255,245,${0.75 * k}) 0%, rgba(255,250,230,${0.25 * k}) 18%, transparent 45%)`, mixBlendMode: "screen" }} />; };

// cards
export const glass: React.CSSProperties = { background: "rgba(10,14,22,0.72)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 22, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", backdropFilter: "blur(8px)", color: "#fff", fontFamily: FONT };
export const pop = (f: number, a: number) => { const k = ramp(f, a, a + 9); return { opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${0.96 + 0.04 * k})` }; };
export const Outro = (f: number, len: number) => interpolate(f, [len - 10, len], [1, 0], clamp);
type CardRow = [string, string?, string?];
export const InfoCard: React.FC<{ title: string; rows: CardRow[]; len: number; side?: "r" | "l"; step?: number }> = ({ title, rows, len, side = "r", step = 14 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 120, [side === "r" ? "right" : "left"]: 90, width: 560, padding: "30px 36px", ...glass, ...pop(f, 0), opacity: pop(f, 0).opacity * Outro(f, len) } as React.CSSProperties}>
    <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 5, color: YEL, marginBottom: 14 }}>{title}</div>
    {rows.map(([a, b, c], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0", borderTop: i ? "1px solid rgba(255,255,255,0.1)" : "none", ...pop(f, 8 + i * step) }}>
      <span style={{ fontSize: 34, fontWeight: 700 }}>{a}</span>{b && <span style={{ fontSize: 34, fontWeight: 800, color: c ?? "#fff" }}>{b}</span>}</div>)}
  </div>; };
export const FactCard: React.FC<{ place: string; year: string; lines: string[]; len: number }> = ({ place, year, lines, len }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 110, right: 90, width: 640, padding: "30px 38px", ...glass, borderLeft: `8px solid ${YEL}`, ...pop(f, 0), opacity: pop(f, 0).opacity * Outro(f, len) } as React.CSSProperties}>
    <div style={{ display: "inline-block", background: YEL, color: "#111", fontWeight: 800, fontSize: 22, letterSpacing: 4, padding: "6px 14px", borderRadius: 8 }}>TRUE STORY · {year}</div>
    <div style={{ fontSize: 48, fontWeight: 800, marginTop: 16, lineHeight: 1.1 }}>{place}</div>
    {lines.map((l, i) => <div key={i} style={{ fontSize: 31, fontWeight: 500, marginTop: 14, color: "#dfe6f2", display: "flex", gap: 14, ...pop(f, 14 + i * 16) }}><span style={{ color: YEL, fontWeight: 800 }}>—</span>{l}</div>)}
  </div>; };
export const Battery: React.FC<{ pct: number; note?: string; len: number; from?: number }> = ({ pct, note, len, from }) => {
  const f = useCurrentFrame(); const v = Math.round(interpolate(f, [6, 26], [from ?? pct, pct], clamp)); const c = v <= 15 ? "#ff5a52" : v <= 30 ? YEL : "#5ee08a";
  return <div style={{ position: "absolute", top: 120, right: 90, padding: "24px 32px", ...glass, display: "flex", alignItems: "center", gap: 26, ...pop(f, 0), opacity: pop(f, 0).opacity * Outro(f, len) } as React.CSSProperties}>
    <div style={{ width: 120, height: 56, border: "5px solid #fff", borderRadius: 12, position: "relative", padding: 5 }}>
      <div style={{ width: `${v}%`, height: "100%", background: c, borderRadius: 5 }} /><div style={{ position: "absolute", right: -14, top: 14, width: 8, height: 18, background: "#fff", borderRadius: 3 }} /></div>
    <div><div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1 }}>{v}%</div>{note && <div style={{ fontSize: 24, fontWeight: 600, color: "#aab4c8", letterSpacing: 3, marginTop: 6 }}>{note}</div>}</div></div>; };
export const Tally: React.FC<{ n: number; from?: number; len: number; mark?: number }> = ({ n, from = 0, len, mark }) => {
  const f = useCurrentFrame(); const shown = Math.round(interpolate(f, [4, 4 + Math.min(60, (n - from) * 4)], [from, n], clamp));
  return <div style={{ position: "absolute", left: 90, bottom: 210, padding: "22px 30px", ...glass, ...pop(f, 0), opacity: pop(f, 0).opacity * Outro(f, len) } as React.CSSProperties}>
    <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 5, color: YEL, marginBottom: 12 }}>LINES ON THE WALL</div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, maxWidth: 760, alignItems: "center" }}>
      {Array.from({ length: Math.ceil(n / 5) }, (_, g) => <div key={g} style={{ position: "relative", width: 70, height: 60 }}>
        {Array.from({ length: Math.min(5, n - g * 5) }, (_, k) => { const idx = g * 5 + k; if (idx >= shown) return null; const isX = k === 4;
          const col = mark !== undefined && idx >= mark ? "#ff6b5e" : "#e9e2d4";
          return <div key={k} style={{ position: "absolute", left: isX ? -4 : 6 + k * 14, top: isX ? 28 : 2, width: isX ? 74 : 5, height: isX ? 5 : 56, background: col, borderRadius: 3, transform: isX ? "rotate(-28deg)" : `rotate(${(k % 2 ? 3 : -2)}deg)` }} />; })}</div>)}
      <div style={{ fontSize: 46, fontWeight: 800, marginLeft: 8 }}>{shown}</div></div></div>; };
export const BigLine: React.FC<{ a: string; b?: string; len: number; color?: string; size?: number }> = ({ a, b, len, color = YEL, size = 120 }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.45 * ramp(f, 0, 8) * Outro(f, len)})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", ...pop(f, 0), opacity: Outro(f, len) * pop(f, 0).opacity }}>
      <div style={{ fontSize: size, fontWeight: 800, color, maxWidth: 1500, textShadow: "0 8px 40px rgba(0,0,0,0.7)", letterSpacing: 2 }}>{a}</div>
      {b && <div style={{ fontSize: 44, fontWeight: 600, marginTop: 6, ...pop(f, 12) }}>{b}</div>}</div></AbsoluteFill>; };
export const Count: React.FC<{ from: number; to: number; unit: string; len: number; at: number }> = ({ from, to, unit, len, at }) => { const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [at, at + 30], [from, to], clamp)); const hit = f > at + 30;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.55 * ramp(f, 0, 8) * Outro(f, len)})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, ...pop(f, 0), opacity: Outro(f, len) }}>
      <div style={{ fontSize: 210, fontWeight: 900, color: hit ? "#ff6b5e" : "#fff", lineHeight: 1, transform: `scale(${hit ? 1 + 0.08 * Math.max(0, 1 - (f - at - 30) / 8) : 1})` }}>{v}</div>
      <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 10, color: "#fff" }}>{unit}</div></div></AbsoluteFill>; };
export const Morse: React.FC<{ len: number }> = ({ len }) => { const f = useCurrentFrame(); const marks = ["•", "•", "•", "—", "—", "—", "•", "•", "•"];
  return <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: FONT, opacity: Outro(f, len) }}>
    <div style={{ display: "inline-flex", gap: 22, ...glass, padding: "18px 40px", alignItems: "center" }}>
      {marks.map((m, i) => <span key={i} style={{ fontSize: 70, fontWeight: 900, color: YEL, ...pop(f, 4 + i * 6), marginLeft: i % 3 === 0 && i ? 26 : 0 }}>{m}</span>)}
      <span style={{ fontSize: 50, fontWeight: 800, marginLeft: 30, ...pop(f, 64) }}>S O S</span></div></div>; };
export const Bubble: React.FC<{ text: string; len: number }> = ({ text, len }) => { const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 140, right: 110, width: 520, fontFamily: FONT, opacity: Outro(f, len) }}>
    <div style={{ background: "#2f7cf6", color: "#fff", fontSize: 34, fontWeight: 500, padding: "20px 28px", borderRadius: "28px 28px 6px 28px", ...pop(f, 0) }}>{text}</div>
    <div style={{ textAlign: "right", color: "#ff6b5e", fontSize: 26, fontWeight: 700, marginTop: 10, ...pop(f, 30) }}>⚠ Not delivered · No signal</div></div>; };

// section title card + day tag
export const TitleCard: React.FC<{ day: string; title: string; dim?: number }> = ({ day, title, dim = 0.65 }) => { const f = useCurrentFrame(); const k = ramp(f, 0, 10), out = 1 - ramp(f, CARD - 6, CARD + 8);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${dim * out})` }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", opacity: k * out, transform: `scale(${0.94 + 0.06 * k})` }}>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: 18, lineHeight: 1, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>{day}</div>
      <div style={{ margin: "18px auto", width: 300 * ramp(f, 4, 18), height: 5, background: YEL }} />
      <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: 12 }}>{title}</div></div></AbsoluteFill>; };
export const DayTag: React.FC<{ day: string }> = ({ day }) => { const f = useCurrentFrame(); const k = ramp(f, CARD - 4, CARD + 8);
  return <div style={{ position: "absolute", left: 60, top: 50, opacity: k, fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>
    {day}<span style={{ display: "block", width: 70, height: 3, background: YEL, marginTop: 6 }} /></div>; };
export const Hook: React.FC = () => { const f = useCurrentFrame(); const out = 1 - ramp(f, HOOK - 12, HOOK);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 70, background: `linear-gradient(180deg, rgba(0,0,0,0.7), rgba(0,0,0,0) 55%)`, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 900, lineHeight: 1.02, textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 78, letterSpacing: 4 }}>WHAT IF YOU WERE</div>
      <div style={{ fontSize: 112, letterSpacing: 2 }}>TRAPPED IN A CAVE</div>
      <div style={{ fontSize: 150, color: YEL, letterSpacing: 4 }}>FOR 30 DAYS?</div></div></AbsoluteFill>; };
export const EndCard: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at center, #10233a, #03060b)" }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff" }}>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 8, color: YEL, ...pop(f, 0) }}>NEXT</div>
      <div style={{ fontSize: 86, fontWeight: 900, lineHeight: 1.05, marginTop: 16, ...pop(f, 8) }}>WHAT IF YOU WERE STRANDED<br />IN THE MIDDLE OF THE OCEAN?</div>
      <div style={{ display: "inline-block", marginTop: 40, background: YEL, color: "#111", fontWeight: 800, fontSize: 34, padding: "16px 40px", borderRadius: 999, ...pop(f, 24) }}>SUBSCRIBE FOR PART 2</div></div></AbsoluteFill>; };

// captions: short phrases, key words yellow
const KEY = /^(darkness|voice|thirty|tons|rock|signal|forty-one|cold|water|drip|nobody|lines|dies|breeze|stuck|panic|bats|wings|ribs|muscle|roar|rising|ledge|mum|nothing|alive|daylight|S,|O,|S\.|six|weeks|forty-three|anyone)/i;
const PHR = WA.map((ws) => { const o: { a: number; b: number }[] = []; let a = 0; for (let i = 0; i < ws.length; i++) { const brk = /[.,?!:"]$/.test(ws[i].w) || i - a >= 5 || (i + 1 < ws.length && ws[i + 1].p !== ws[i].p);
  if (brk) { o.push({ a, b: i }); a = i + 1; } } return o; });
export const Caption: React.FC = () => { const f = useCurrentFrame();
  let sec = -1; for (let i = 0; i < WA.length; i++) if (f >= voiceAt[i] - 2 && f < voiceAt[i] + SECS[i].dur + gapTotal(i) + 6) sec = i; if (sec < 0) return null;
  const ws = WA[sec]; const ph = PHR[sec].find((x) => f >= ws[x.a].at - 2 && f < (PHR[sec][PHR[sec].indexOf(x) + 1] ? ws[PHR[sec][PHR[sec].indexOf(x) + 1].a].at - 2 : ws[x.b].end + 8)); if (!ph) return null;
  return <div style={{ position: "absolute", left: 220, right: 220, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill",
    transform: `scale(${interpolate(f, [ws[ph.a].at - 2, ws[ph.a].at + 3], [0.92, 1], clamp)})` } as React.CSSProperties}>
    {ws.slice(ph.a, ph.b + 1).map((x, i) => <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff", opacity: f >= x.at - 1 ? 1 : 0.5 }}>{x.w.replace(/^S,$/, "S").replace(/^O,$/, "O")} </span>)}</div>; };

// cards placed on the timeline: [section, paragraph, word, length frames, node]
export const CARDS: [number, number, number, number, React.ReactNode][] = [
  [0, 1, 0, 110, <Tally n={30} len={110} />],
  [1, 4, 6, 120, <Battery pct={41} note="NO SIGNAL" len={120} />],
  [1, 5, 4, 260, <InfoCard title="WHAT YOU HAVE" len={260} step={22} rows={[["Flashlight", "1"], ["Water", "½ bottle"], ["Granola bars", "2"], ["Hoodie", "1"], ["Phone", "41%", YEL]]} />],
  [1, 6, 6, 330, <InfoCard title="THE RULE OF THREES" len={330} step={40} rows={[["Air", "3 minutes"], ["Shelter (harsh cold)", "3 hours"], ["Water", "3 days"], ["Food", "3 weeks"]]} />],
  [1, 8, 3, 170, <InfoCard title="INSIDE A CAVE" side="r" len={170} rows={[["Temperature", "≈ yearly average"], ["Air", "damp + cool", "#8fc4ff"], ["Real danger", "the cold", "#ff8a7a"]]} />],
  [1, 10, 0, 90, <Battery pct={41} note="SWITCHED OFF" len={90} />],
  [2, 1, 0, 140, <InfoCard title="WATER LEFT" len={140} rows={[["Bottle", "almost empty", "#ff8a7a"], ["Serious in", "≈ 2 days", YEL]]} />],
  [2, 7, 0, 330, <FactCard place="Tham Luang cave, Thailand" year="2018" len={330} lines={["12 boys and their football coach, trapped by floodwater", "Found on day 10, on a ledge", "Survived by drinking water dripping from the rock"]} />],
  [3, 2, 0, 300, <FactCard place="Michel Siffre, France" year="1962" len={300} lines={["Lived alone in a cave for about two months", "No clock, no sunlight, on purpose", "When it ended, he thought he had nearly a month left"]} />],
  [3, 5, 0, 120, <Tally n={3} len={120} />],
  [4, 2, 8, 200, <InfoCard title="THE PRISONER'S CINEMA" len={200} rows={[["Lights, colours, sparks"], ["seen in total darkness"], ["by miners and prisoners"]]} />],
  [5, 3, 6, 250, <InfoCard title="WHY PANIC KILLS" len={250} step={30} rows={[["Panic", "→ breathe faster"], ["Bigger breaths", "→ bigger chest"], ["Bigger chest", "→ more stuck", "#ff8a7a"]]} />],
  [6, 1, 0, 260, <InfoCard title="WHAT YOUR BODY BURNS" len={260} step={40} rows={[["1. Stored sugar", "days 1-3"], ["2. Fat", "next", YEL], ["3. Muscle", "last", "#ff8a7a"]]} />],
  [6, 2, 6, 120, <Battery pct={23} from={41} note="ONE MINUTE ONLY" len={120} />],
  [6, 2, 18, 150, <Bubble text="Mum, Dad. I'm in the cave by the trail. I'm OK. Please come." len={150} />],
  [6, 3, 12, 120, <BigLine a="DAY 10" b="the day the Thai boys were found" len={120} />],
  [8, 5, 0, 340, <FactCard place="Copiapó mine, Chile" year="2010" len={340} lines={["33 miners trapped underground", "Day 17: a drill found them, and a note: all alive", "69 days underground. All 33 came out"]} />],
  [9, 0, 0, 110, <Tally n={21} from={3} len={110} />],
  [9, 7, 4, 90, <Battery pct={12} from={23} note="LAST CHARGE" len={90} />],
  [9, 8, 0, 170, <Morse len={170} />],
  [9, 9, 4, 80, <Battery pct={0} from={12} note="DEAD" len={80} />],
  [10, 0, 0, 130, <Tally n={30} from={21} len={130} />],
  [10, 5, 6, 420, <InfoCard title="HOW THEY FOUND YOU" len={420} step={50} rows={[["Your car", "parked for weeks"], ["A ranger", "reported it"], ["A hiker", "saw a blinking light", YEL]]} />],
  [10, 9, 0, 70, <BigLine a="SIX WEEKS?" len={70} color="#ff6b5e" />],
  [10, 10, 0, P(10, 11) - P(10, 10), <Count from={30} to={43} unit="DAYS" at={14} len={P(10, 11) - P(10, 10)} />],
  [10, 11, 2, 170, <Tally n={43} from={30} mark={30} len={170} />],
  [11, 1, 18, 230, <InfoCard title="THE CHEAPEST SURVIVAL TOOL" len={230} step={20} rows={[["Tell one person"], ["where you're going", "", YEL], ["and when you'll be back", "", YEL]]} />],
  [11, 2, 0, 140, <BigLine a="HOW MANY DAYS WOULD YOU LAST?" b="tell me in the comments" len={140} color="#fff" size={86} />],
];

// ---------------- sound ----------------
export const fs = (n: string) => staticFile(`sfx/fs/${n}.mp3`);
export type Sfx = [number, string, number, number?, boolean?];      // [absolute frame, file, volume, startFrom (s), loop]
export const SFX: Sfx[] = [
  [6, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.3],
  [P(0, 3, 6) - 4, "360702_Large_crowd_far_away_stereo_wav", 0.18, 2],
  [P(0, 6), "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.35],
  // day 1
  [secStart[1] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22],
  [secStart[1] + 30, "784747_Car_Door_Open_Close", 0.4], [secStart[1] + 70, "571952_Footsteps_Gravel_Dirt_4", 0.45], [secStart[1] + 280, "571952_Footsteps_Gravel_Dirt_4", 0.35],
  [P(1, 1, 3), "222521_Cracking_Earthquake_cracking_soil_cracki", 0.6], [P(1, 2, 0), "712918_building_collapse_demolition", 0.55], [P(1, 2, 4), "389303_rockfall2a_wav", 0.5],
  [P(1, 2, 14), "537150_Male_cough", 0.5], [P(1, 3, 2), "567249_Bricks_Stones_Rocks_Gravel_Falling", 0.25],
  [P(1, 4, 3), "405359_aekanmaz_unlock_wav", 0.5], [P(1, 4, 6), "530480_Notification_Sound", 0.4], [P(1, 5, 4), "536232_Zipper_Regular_Pull_Deep_01", 0.5],
  [P(1, 9, 2), "494789_Jacket_Cloth_Rustle_3", 0.5], [P(1, 10, 0), "410359_Torch_Click_1", 0.45],
  // day 2
  [secStart[2] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [P(2, 0, 0), "494789_Jacket_Cloth_Rustle_3", 0.4],
  [P(2, 3, 0), "663021_drops_in_a_cave_mp3", 0.9, 2], [P(2, 6, 0), "654242_Taking_a_drink_wav", 0.5, 0], [P(2, 8, 0), "654242_Taking_a_drink_wav", 0.45],
  // day 3
  [secStart[3] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [P(3, 0, 1), "851730_Hungry_Stomach", 0.6],
  [P(3, 4, 6), "743246_Move_Stone_Rune_4", 0.6], [P(3, 4, 12), "743246_Move_Stone_Rune_4", 0.6], [P(3, 5, 0), "743246_Move_Stone_Rune_4", 0.6],
  // day 5
  [secStart[4] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [secStart[4] + 12, "410359_Torch_Click_1", 0.6], [secStart[4] + 40, "881752_Power_Failure_Electrical_Buzz", 0.35],
  [P(4, 4, 0), "478804_ambience_2_wav", 0.5], [P(4, 5, 0), "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.3],
  // day 7
  [secStart[5] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [secStart[5] + 40, "660319_Crawling_inside_air_vent_wav", 0.35],
  [P(5, 2, 0), "844097_heavy_breathing_female", 0.25], [P(5, 4, 0), "660319_Crawling_inside_air_vent_wav", 0.3],
  [P(5, 6, 6), "654242_Taking_a_drink_wav", 0.5], [P(5, 7, 4), "445958_Cartoon_Bat_Mouse_Squeak", 0.35], [P(5, 7, 7), "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.3], [P(5, 8, 0), "445958_Cartoon_Bat_Mouse_Squeak", 0.3],
  // day 10
  [secStart[6] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [P(6, 1, 2), "851730_Hungry_Stomach", 0.5], [P(6, 2, 2), "405359_aekanmaz_unlock_wav", 0.5], [P(6, 2, 22), "530480_Notification_Sound", 0.4],
  // day 14
  [secStart[7] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [P(7, 1, 0), "671409_forest_heavy_rain_loop_wav", 0.6], [P(7, 2, 0), "468241_Thailand_Phangan_Jungle_Waterfall_2", 0.5],
  // day 17
  [secStart[8] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [P(8, 2, 6), "469307_Voice_Shout_07", 0.4],
  // day 21
  [secStart[9] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [secStart[9] + 20, "743246_Move_Stone_Rune_4", 0.5], [P(9, 4, 12), "445958_Cartoon_Bat_Mouse_Squeak", 0.3],
  [P(9, 7, 4), "405359_aekanmaz_unlock_wav", 0.5], [P(9, 7, 10), "410359_Torch_Click_1", 0.5], [P(9, 9, 8), "881752_Power_Failure_Electrical_Buzz", 0.3],
  // day 30
  [secStart[10] + 4, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.22], [secStart[10] + 20, "743246_Move_Stone_Rune_4", 0.5],
  [P(10, 1, 0), "360702_Large_crowd_far_away_stereo_wav", 0.2, 3], [P(10, 3, 0), "410359_Torch_Click_1", 0.6], [P(10, 3, 0), "877805_Slow_Heartbeat_Deep_Steady_Pulse", 0.4, 0, true],
  [P(10, 6, 0), "689573_Birds_in_the_forest_2_wav", 0.45], [P(10, 9, 0), "826215_ELECTRIC_LONG_BOOMY_PUNCH", 0.3], [P(10, 10, 4), "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.35],
  [secStart[11] + 4, "742833_Woosh_Metal_tea_strainer_4_slowed_down", 0.3],
  [secStart[12], "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.35],
];
// ambience beds: [from, to, file, volume, startFrom (s)]
export const BEDS: [number, number, string, number, number?][] = [
  [0, secStart[1], "714699_Enchanted_cave", 0.6, 2],
  [secStart[1], P(1, 1), "689573_Birds_in_the_forest_2_wav", 0.55],
  [P(1, 1), secStart[5], "714699_Enchanted_cave", 0.6, 4],
  [P(2, 3), P(2, 9), "663021_drops_in_a_cave_mp3", 0.3],
  [P(5, 5), secStart[10], "721616_Creek_Ambience", 0.45],
  [P(5, 5), secStart[10], "714699_Enchanted_cave", 0.4, 8],
  [secStart[10], P(10, 6), "714699_Enchanted_cave", 0.55, 14],
  [P(10, 6), secStart[12], "689573_Birds_in_the_forest_2_wav", 0.5, 10],
];
// voice ducking: effects and music dip while the narrator speaks
const SPEAKING = (() => { const n = CAVE30_FRAMES + 10; const a = new Float32Array(n); WA.flat().forEach((w) => { for (let g = w.at - 3; g <= w.end + 3; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.34) : v * 0.93; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAKING[Math.max(0, Math.min(SPEAKING.length - 1, g))] ?? 0);
const LEVEL = 1.8; // effects trim (measured: effects ~24 LU under the voice)
export const Sounds: React.FC<{ sfx?: Sfx[]; beds?: typeof BEDS }> = ({ sfx = SFX, beds = BEDS }) => <>
  {sfx.map(([at, n, v, st = 0, loop], i) => <Sequence key={`s${i}`} from={Math.max(0, Math.round(at))} durationInFrames={loop ? 160 : undefined} layout="none">
    <Audio src={fs(n)} startFrom={Math.round(st * 24)} loop={loop} volume={(x) => LEVEL * v * duck(Math.round(at) + x) * (loop ? interpolate(x, [0, 120, 160], [1, 1, 0], clamp) : 1)} /></Sequence>)}
  {beds.map(([a, b, n, v, st = 0], i) => <Sequence key={`b${i}`} from={Math.round(a)} durationInFrames={Math.max(1, Math.round(b - a))} layout="none">
    <Audio src={fs(n)} loop startFrom={Math.round(st * 24)} volume={(x) => LEVEL * 0.55 * v * duck(Math.round(a) + x) * interpolate(x, [0, 24, b - a - 24, b - a], [0, 1, 1, 0], clamp)} /></Sequence>)}
  {/* music bed: eerie loop for the cave, twinkling bed from the flood on; drops out under the twist */}
  <Sequence from={0} durationInFrames={secStart[7]} layout="none"><Audio src={staticFile("music/spooky.mp3")} loop endAt={55 * 24} volume={(x) => 0.2 * (0.45 + 0.55 * duck(x)) * interpolate(x, [0, 48, secStart[7] - 48, secStart[7]], [0, 1, 1, 0], clamp)} /></Sequence>
  <Sequence from={secStart[7]} durationInFrames={P(10, 9) - secStart[7]} layout="none"><Audio src={staticFile("music/twinkle.mp3")} loop endAt={58 * 24} volume={(x) => 0.18 * (0.45 + 0.55 * duck(secStart[7] + x)) * interpolate(x, [0, 48, P(10, 9) - secStart[7] - 12, P(10, 9) - secStart[7]], [0, 1, 1, 0], clamp)} /></Sequence>
  <Sequence from={P(10, 11)} layout="none"><Audio src={staticFile("music/twinkle.mp3")} startFrom={39 * 24} volume={(x) => 0.2 * (0.45 + 0.55 * duck(P(10, 11) + x)) * interpolate(x, [0, 36], [0, 1], clamp)} /></Sequence>
  {SECS.map((s, i) => VOICE_SEGS[i].map(([a, b, at], k) => <Sequence key={`v${i}-${k}`} from={at} durationInFrames={b - a} layout="none"><Audio src={staticFile(`media/cave30/v${String(i).padStart(2, "0")}.mp3`)} startFrom={a} endAt={b} /></Sequence>))}
</>;

// ---------------- the film ----------------
let rescuer: THREE.Group | null = null;
const useReady = () => {
  const [ok, setOk] = useState(!!aj && !!rescuer);
  const [h] = useState(() => (aj && rescuer ? null : delayRender("cast")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL(), loadModel("Big_Vegas").then((g) => { rescuer = g; })]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
const ShotView: React.FC<{ s: Shot & { end: number } }> = ({ s }) => {
  const f = useCurrentFrame() + s.at; const b = BG[s.bg]; const fx = s.fx ?? {};
  const z = s.z ?? [1, 1.06]; const sc = interpolate(f, [s.at, s.end], z, clamp);
  const sh = fx.shake ? Math.max(0, 1 - (f - s.at) / 50) * 9 : 0; const dx = sh * Math.sin(f * 2.1), dy = sh * Math.cos(f * 2.7);
  const ajPos = s.act ? s.act(f, s.at).pos : AJ;
  const resc: V3 = s.bg === "outside_mouth" ? [0.2, 0, -10.2] : [1.9, 0, -2.4];
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${sc})`, transformOrigin: s.o ?? "50% 50%" }}>
      {b.img && <Img src={staticFile(`bg/cave30/${b.img}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
      <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <Cam p={b.p} l={b.l} /><Lights kind={b.light} />
        {b.img && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -2]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial opacity={b.light === "sun" ? 0.35 : 0.45} /></mesh>}
        {s.bg === "stream_ledge" && <Ledge />}
        {fx.rescue && <spotLight position={[2.5, 5, 2.5]} angle={0.45} penumbra={0.6} intensity={45} distance={20} decay={1.2} color="#fffaf0" />}
        {fx.water && <Water h={fx.water} s={s.at} e={s.end} />}
        {fx.bats && <Bats />}
        {fx.drip && <Drip s={s.at} />}
        {fx.torch && s.bg !== "outside_wide" && <Torch kind={fx.torch} s={s.at} at={fx.torch === "flicker" ? [ajPos[0] + 0.4, 2.2, ajPos[2] + 0.4] : [ajPos[0] + 0.3, 4.1, ajPos[2] + 0.2]} to={fx.torch === "flicker" ? [5, 2, -4] : [6, 9, -10]} />}
        {s.act && !s.bg.endsWith("_up") && <Aj start={s.at} act={(g) => s.act!(g, s.at)} />}
        {fx.rescuer && rescuer && <Aj start={s.at} model={rescuer} act={(g) => ({ clip: s.bg === "outside_mouth" ? "mx:Talking" : "mx:Picking_Up", t0: s.at, pos: resc, rot: Math.atan2(ajPos[0] - resc[0], ajPos[2] - resc[2]), face: "flat" })} />}
      </ThreeCanvas>
      {fx.torch && s.bg === "outside_wide" && torchOn("sos", f - s.at) > 0 && <div style={{ position: "absolute", left: "48.6%", top: "40.5%", width: 26, height: 26, borderRadius: "50%", background: "#fffbe0", boxShadow: "0 0 30px 14px rgba(255,248,210,0.8)" }} />}
    </AbsoluteFill>
    {fx.sparks && <Sparks />}{fx.breeze && <Breeze />}{fx.rain && <Rain />}{fx.dust && <Dust s={s.at} />}{fx.rescue && <RescueLight s={s.at} />}
    {fx.blink && <AbsoluteFill style={{ background: "#000", opacity: ((f - s.at) % 60) < 14 ? 1 : 0 }} />}
  </AbsoluteFill>;
};
export const Cave30: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    {CARDS.map(([i, p, k, len, node], j) => { const a = P(i, p, k); return f >= a && f < a + len ? <Sequence key={`c${j}`} from={a} durationInFrames={len} layout="none">{node}</Sequence> : null; })}
    <Caption />
    {SECS.map((s, i) => i > 0 && i < 11 ? <Sequence key={`t${i}`} from={secStart[i]} durationInFrames={secStart[i + 1] - secStart[i]} layout="none"><TitleCard day={s.day} title={s.title} /><DayTag day={s.day} /></Sequence> : null)}
    <Sequence from={secStart[11]} durationInFrames={CARD + 8} layout="none"><TitleCard day="SO..." title="WHAT WOULD YOU DO?" /></Sequence>
    <Sequence from={0} durationInFrames={HOOK} layout="none"><Hook /></Sequence>
    <Sequence from={secStart[12]} layout="none"><EndCard /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 6, CAVE30_FRAMES - 14, CAVE30_FRAMES], [0.6, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <Sounds />
  </AbsoluteFill>; };
