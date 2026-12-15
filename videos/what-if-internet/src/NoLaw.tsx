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
import { TitleCard, DayTag, YEL } from "./Cave30";
import { BED, Bedroom2, Lounge, LOUNGE, Street, PoliceStation, Courthouse, Prison, TrafficLight, Hallway } from "./lawSets";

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
type Shot = { at: number; set: (s: number, e: number) => React.ReactNode; cam: CamK; aj?: ActFn; cast?: CastM[]; ui?: (s: number, e: number) => React.ReactNode };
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
// Section 1 placeholder (preview end): the street under the title card
add({ at: nlStart[1], set: () => <Street />, cam: { p: [-8, 30, 34], l: [0, 0, -8], p2: [-10, 28, 30], fov: 40 } });

S.sort((a, b) => a.at - b.at);
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : NL_FRAMES }));

// ---------------- overlays ----------------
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
const Caption: React.FC = () => { const f = useCurrentFrame();
  let sec = -1; for (let i = 0; i < WA.length; i++) if (f >= nlVoice[i] - 2 && f < nlVoice[i] + NL_SECS[i].dur + 6) sec = i; if (sec < 0) return null;
  const ws = WA[sec]; const L = PHR[sec]; const k = L.findIndex((x, j) => f >= ws[x.a].at - 2 && f < (L[j + 1] ? ws[L[j + 1].a].at - 2 : ws[x.b].end + 8)); if (k < 0) return null; const ph = L[k];
  return <div style={{ position: "absolute", left: 220, right: 220, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill",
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
  {s.ui?.(s.at, s.end)}
</AbsoluteFill>;
export const NoLaw: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    <Caption />
    {NL_SECS.map((sc, i) => i > 0 && i < NL_SECS.length && f >= nlStart[i] && f < nlStart[i + 1] ? <Sequence key={`t${i}`} from={nlStart[i]} durationInFrames={nlStart[i + 1] - nlStart[i]} layout="none"><TitleCard day={sc.day} title={sc.title} dim={0.35} />{sc.day !== "SO..." && <DayTag day={sc.day} />}</Sequence> : null)}
    <Sequence from={0} durationInFrames={HOOK} layout="none"><Hook /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 6], [0.6, 0], clamp), pointerEvents: "none" }} />
    <Sounds />
  </AbsoluteFill>; };
