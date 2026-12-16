// "What If You Met Yourself… Coming Backwards?" — moody stickman film (16:9, 24 fps). PREVIEW: the 7:42 cold open.
// Same engine and care as the cave / no-law films; the cast are stickmen (Aj's skeleton drawn as chalk lines),
// sets are dark and lit by one strong light, red = forward, blue = backward. No music (owner's rule): voice + scene sounds.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Aj, Stick, aj, loadAj, setAjFps } from "./AjHost";
import { Master, MAct, MasterLook, useMasterReady } from "./masterFigure";
import { BW } from "./backWords";
import { MoodyBedroom, BED_ROOM, Phone, Shards } from "./backSets";

setAjFps(24);
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (f: number, a: number, b: number) => ease(interpolate(f, [a, b], [0, 1], clamp));
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const FONT = "Poppins, sans-serif";
const YEL = "#ffcf4a";

// ---------------- timeline ----------------
const HOOK = 72, VO = HOOK, END = 84;
const W = BW.map(([w, a, e, p]) => ({ w, at: a + VO, end: e + VO, p }));
const P = (p: number, k = 0) => { const ws = W.filter((x) => x.p === p); return ws[Math.min(k, ws.length - 1)].at; };
const Wd = (p: number, word: string) => W.find((x) => x.p === p && x.w.toLowerCase().startsWith(word))!.at;
const LAST = W[W.length - 1].end;
export const BK_PREVIEW = LAST + 30 + END;

// ---------------- camera ----------------
type CamK = { p: V3; l: V3; p2?: V3; l2?: V3; fov?: number; hand?: number };
const CamRig: React.FC<{ c: CamK; s: number; e: number }> = ({ c, s, e }) => {
  const g = useCurrentFrame() + s; const { camera } = useThree(); const cam = camera as THREE.PerspectiveCamera;
  const t = ease(Math.min(1, Math.max(0, (g - s) / Math.max(1, e - s)))); const p = lerp3(c.p, c.p2 ?? c.p, t), l = lerp3(c.l, c.l2 ?? c.l, t);
  const h = c.hand ?? 0.012; const jx = h * Math.sin(g / 23) + h * 0.6 * Math.sin(g / 9.7), jy = h * 0.7 * Math.sin(g / 17 + 1);
  cam.position.set(p[0] + jx, p[1] + jy, p[2]); cam.lookAt(l[0] + jx * 0.5, l[1] + jy * 0.5, l[2]); if (cam.fov !== (c.fov ?? 30)) { cam.fov = c.fov ?? 30; cam.updateProjectionMatrix(); }
  return null;
};

// ---------------- shots ----------------
type ActFn = (g: number, s: number) => MAct;
type Shot = { at: number; set: (g: number) => React.ReactNode; cam: CamK; aj?: ActFn; look?: MasterLook; ui?: (s: number) => React.ReactNode };
const S: Shot[] = []; const add = (sh: Shot) => S.push(sh);
const AJ: MasterLook = { skin: "black", outfit: "pajamas" };
const PH = BED_ROOM.phone, KN = BED_ROOM.kneel;
const BED: V3 = [-4.4, 1.5, -0.9]; // asleep on his back on top of the covers, head on the pillow
const TABLE: V3 = [-1.12, 1.31, -3.92];
// the phone's day: face down + shattered until he kneels; healing under his fingers; the jump to the table
const healT = (g: number) => ramp(g, P(4) - 4, P(4, 10) + 6);
const jumpA = () => Wd(6, "jumps"), jumpB = () => Wd(6, "lands") + 8;
const phoneAt = (g: number): { p: V3; rot: V3; faceUp: boolean } => {
  if (g < P(3) + 10) return { p: [PH[0], 0.012, PH[2]], rot: [0, 0.6, 0], faceUp: false };
  if (g < jumpA()) return { p: [PH[0], 0.012, PH[2]], rot: [0, 0.6, 0], faceUp: true };
  const t = Math.min(1, (g - jumpA()) / (jumpB() - jumpA())); const e = ease(t);
  const pos = lerp3([PH[0], 0.012, PH[2]], TABLE, e); pos[1] += Math.sin(Math.PI * t) * 1.6 * (1 - 0.3 * t);
  return { p: pos, rot: [Math.sin(t * Math.PI) * 2.2, 0.6 + 1.4 * e, 0], faceUp: true };
};
const Room: React.FC<{ g: number }> = ({ g }) => { const ph = phoneAt(g);
  return <><MoodyBedroom />
    <Phone p={ph.p} rot={ph.rot} heal={healT(g)} glow={0.55 + 0.45 * healT(g)} faceUp={ph.faceUp} />
    <Shards p={[PH[0], 0, PH[2]]} t={g < P(4) - 4 ? 0 : healT(g)} /></>; };
const Live: React.FC<{ s: number; r: (g: number) => React.ReactNode }> = ({ s, r }) => <>{r(useCurrentFrame() + s)}</>;
const room = (s: number) => <Live s={s} r={(g) => <Room g={g} />} />;
const still = (pos: V3, rot: number, clip: string, o: Partial<MAct> = {}): ActFn => (g, s) => ({ clip, t0: s, pos, rot, face: "flat", ...o });
const ASLEEP = (): ActFn => still(BED, 0, "Idle_Loop", { lie: true, face: "sleep" });

// hook: the dark room, asleep, rain, the red clock, the phone glowing on the floor
add({ at: 0, set: room, cam: { p: [5.2, 4.6, 5.6], l: [-0.6, 1.2, -2.0], p2: [4.2, 4.0, 4.2], l2: [-0.4, 1.0, -2.0], fov: 36 },
  aj: ASLEEP() });
// "It's 7:42 on a Tuesday morning,": the clock
add({ at: P(0) - 2, set: room, cam: { p: [-1.25, 1.56, -3.42], l: [-1.6, 1.46, -4.35], p2: [-1.36, 1.52, -3.72], fov: 30, hand: 0.004 } });
// "and your phone is lying face down on your bedroom floor. Screen shattered.": floor level, glass everywhere
add({ at: P(1), set: room, cam: { p: [1.75, 0.38, 0.35], l: [0.9, 0.02, -0.6], p2: [1.5, 0.32, 0.05], fov: 30, hand: 0.004 },
  aj: ASLEEP() });
// "You don't remember dropping it.": he stands over it, scratching his head
add({ at: P(2), set: room, cam: { p: [4.4, 2.7, 3.8], l: [1.4, 2.3, -0.4], p2: [4.0, 2.65, 3.3], fov: 34 },
  aj: still([1.9, 0, 0.0], -2.2, "Idle_No_Loop", { face: "confused" }) });
// "You bend down to pick it up…": he kneels by it
add({ at: P(3), set: room, cam: { p: [-1.8, 2.5, 3.4], l: [1.3, 1.8, -0.4], p2: [-1.3, 2.3, 2.8], fov: 38 },
  aj: (g, s) => ({ clip: "Fixing_Kneeling", t0: s + 4, prev: { clip: "Idle_Loop", t0: s - 40, len: 20 }, pos: KN, rot: -2.2, face: "wonder", look: 0.3 }) });
// "and the cracks start closing. One by one. Under your fingers.": macro on the screen, glass flying home
add({ at: P(4) - 4, set: room, cam: { p: [0.5, 0.62, -0.95], l: [0.95, 0.0, -0.52], p2: [0.62, 0.46, -0.82], fov: 32, hand: 0.003 },
  aj: still(KN, -2.2, "Fixing_Kneeling", { look: 0.3, face: "wonder" }) });
// "Until the glass is perfect again.": his face, lit from below by the screen
add({ at: P(5), set: room, cam: { p: [-1.35, 1.45, -2.55], l: [1.35, 1.75, -0.45], p2: [-1.05, 1.5, -2.25], fov: 36, hand: 0.004 },
  aj: still(KN, -2.2, "Fixing_Kneeling", { t0: P(5) - 20, look: -0.75, face: "shock" }) });
// "Then the phone jumps out of your hand and lands, softly, on the edge of your table.": wide, the arc
add({ at: P(6), set: room, cam: { p: [4.0, 3.6, 4.2], l: [-0.4, 1.0, -2.0], p2: [3.3, 3.3, 3.4], fov: 40 },
  aj: (g, s) => g < jumpA() + 6 ? { clip: "Fixing_Kneeling", t0: s, pos: KN, rot: -2.2, face: "shock", look: 0.3 } : { clip: "Idle_Loop", t0: jumpA() + 6, prev: { clip: "Fixing_Kneeling", t0: s, len: 26 }, pos: KN, rot: -2.2 - 0.5 * ramp(g, jumpA() + 6, jumpA() + 30), face: "shock" } });
// "Exactly where you left it last night.": the phone on the table edge, beside the clock
add({ at: P(7), set: room, cam: { p: [-0.5, 1.62, -3.1], l: [-1.2, 1.36, -4.0], p2: [-0.62, 1.58, -3.3], fov: 30, hand: 0.004 } });
// "Here's the thing. Today, you're going to drop that phone.": over his shoulder, looking at it
add({ at: P(8), set: room, cam: { p: [3.0, 4.3, 1.6], l: [-1.1, 1.3, -3.9], p2: [2.5, 4.1, 1.0], fov: 34 },
  aj: still([0.7, 0, -1.1], -2.6, "Idle_Loop", { look: 0.15, face: "flat" }) });
// "You just watched it un-happen first.": push in on his face, the phone's blue light on him
add({ at: P(10), set: (st) => <>{room(st)}<pointLight position={[-0.3, 3.0, -2.0]} intensity={4} distance={3} decay={1.5} color="#6fb0ff" /></>, cam: { p: [-0.9, 2.95, -2.7], l: [0.7, 2.95, -1.1], p2: [-0.4, 2.95, -2.2], fov: 30, hand: 0.004 },
  aj: still([0.7, 0, -1.1], -2.6, "Idle_Loop", { look: 0.05, face: "wonder" }) });
const SHOTS = S.map((s, i) => ({ ...s, end: i + 1 < S.length ? S[i + 1].at : LAST + 30 }));

const ShotView: React.FC<{ s: Shot & { end: number } }> = ({ s }) => <AbsoluteFill style={{ background: "#000" }}>
  <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.02, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true}}>
    <CamRig c={s.cam} s={s.at} e={s.end} />
    {s.set(s.at)}
    {s.aj && <Master start={s.at} act={(g) => s.aj!(g, s.at)} look={s.look ?? AJ} />}
  </ThreeCanvas>
  {s.ui?.(s.at)}
</AbsoluteFill>;

// ---------------- overlays ----------------
const pop = (f: number, at: number) => { const k = ramp(f, at, at + 8); return { opacity: k, transform: `translateY(${(1 - k) * 20}px)` }; };
const Title: React.FC<{ out?: number }> = ({ out = 1 }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `radial-gradient(ellipse at center, rgba(0,0,0,0.35), rgba(0,0,0,0.75))`, opacity: out }}>
    <div style={{ textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 900, lineHeight: 1.0, letterSpacing: 2, textShadow: "0 10px 50px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 60, ...pop(f, 2), color: "#d9dde6" }}>WHAT IF YOU MET YOURSELF</div>
      <div style={{ fontSize: 132, marginTop: 10, ...pop(f, 10) }}><span style={{ color: "#ff5a4a" }}>COMING</span> <span style={{ color: "#5aa8ff" }}>BACKWARDS?</span></div></div></AbsoluteFill>; };
const KEY = /^(7:42|shattered\.|perfect|un-happen|drop|backwards|fingers\.)/i;
const PHR = (() => { const o: { a: number; b: number }[] = []; let a = 0; for (let i = 0; i < W.length; i++) { const brk = /[.,?!:"]$|\.\.\.$/.test(W[i].w) || i - a >= 5 || (i + 1 < W.length && W[i + 1].p !== W[i].p);
  if (brk) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC = () => { const f = useCurrentFrame();
  const k = PHR.findIndex((x, j) => f >= W[x.a].at - 2 && f < (PHR[j + 1] ? W[PHR[j + 1].a].at - 2 : W[x.b].end + 10)); if (k < 0) return null; const ph = PHR[k];
  return <div style={{ position: "absolute", left: 240, right: 240, bottom: 150, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#fff", WebkitTextStroke: "8px #0a0a0c", paintOrder: "stroke fill",
    transform: `scale(${interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.94, 1], clamp)})` } as React.CSSProperties}>
    {W.slice(ph.a, ph.b + 1).map((x, i) => <span key={i} style={{ color: KEY.test(x.w) ? YEL : "#fff", opacity: f >= x.at - 1 ? 1 : 0.45 }}>{x.w} </span>)}</div>; };
const Grade: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none" }}>
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
  <AbsoluteFill style={{ background: "rgba(40,70,140,0.06)", mixBlendMode: "screen" }} /></AbsoluteFill>;

// ---------------- sound: rain outside, the room, real effects (ducked under the voice); no music ----------------
const fs = (n: string) => staticFile(`sfx/fs/${n}.mp3`);
const SPEAK = (() => { const n = BK_PREVIEW + 10; const a = new Float32Array(n); W.forEach((w) => { for (let g = w.at - 3; g <= w.end + 3; g++) if (g >= 0 && g < n) a[g] = 1; });
  const o = new Float32Array(n); let v = 0; for (let g = 0; g < n; g++) { v = a[g] > v ? Math.min(1, v + 0.34) : v * 0.93; o[g] = v; } return o; })();
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
type Sfx = [number, string, number];
const SFX: () => Sfx[] = () => [
  [P(4) - 6, "848312_Glass_Smash_reversed", 0.55],
  [jumpA() - 2, "802465_Stick_Whoosh_7_Soft_", 0.45],
  [jumpB() - 10, "547554_Bo_Xuo_ng", 0.5],
  [P(10) + 10, "749465_Sound_Design_Elements_Impact_SFX_PS_001", 0.35],
];
const Sounds: React.FC = () => <>
  <Audio src={fs("671409_forest_heavy_rain_loop_wav")} loop volume={(x) => 0.16 * (0.5 + 0.5 * duck(x)) * interpolate(x, [0, 18, BK_PREVIEW - 40, BK_PREVIEW], [0, 1, 1, 0], clamp)} />
  {SFX().map(([at, n, v], i) => <Sequence key={i} from={Math.round(at)} layout="none"><Audio src={fs(n)} volume={(x) => 1.6 * v * duck(Math.round(at) + x)} /></Sequence>)}
  <Sequence from={VO} layout="none"><Audio src={staticFile("media/backwards/v00.mp3")} /></Sequence>
</>;

// ---------------- the film ----------------
let ready = false;
const useReady = () => {
  const [ok, setOk] = useState(ready); const [h] = useState(() => (ready ? null : delayRender("aj", { timeoutInMilliseconds: 240000 })));
  useEffect(() => { if (!ok) loadAj().then(() => { ready = !!aj; setOk(true); }); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
export const BackwardsPreview: React.FC = () => { const f = useCurrentFrame(); const ok = useMasterReady(); if (!ok) return null;
  const vis = SHOTS.filter((s) => f >= s.at - 1 && f < s.end + 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    {vis.map((s, i) => <Sequence key={`${s.at}-${i}`} from={s.at} durationInFrames={s.end - s.at} layout="none"><ShotView s={s} /></Sequence>)}
    <Grade />
    <Caption />
    <Sequence from={0} durationInFrames={HOOK} layout="none"><Title out={1 - ramp(f, HOOK - 12, HOOK)} /></Sequence>
    <Sequence from={LAST + 30} layout="none"><AbsoluteFill style={{ background: "#000" }} /><Title /></Sequence>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) + interpolate(f, [BK_PREVIEW - 10, BK_PREVIEW], [0, 1], clamp), pointerEvents: "none" }} />
    <Sounds />
  </AbsoluteFill>; };
export const BK_MIDS = SHOTS.map((s) => Math.round((s.at + s.end) / 2));

// ---------------- stickman design samples (4 frames, one per design) ----------------
const LOOKS: Stick[] = [{ fig: { style: "toon", skin: "black", outfit: "pajamas" } }, { fig: { style: "toon", skin: "white", outfit: "hoodie" } }, { fig: { style: "toon", skin: "black", outfit: "hoodie", top: "#b3201c" } }, { fig: { style: "toon", skin: "white", outfit: "tee" } }];
const LOOK_FACE = ["cool", "shock", "angry", "confused"] as const;
export const StickLooks: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null; const k = Math.min(3, Math.floor(f / 2)); const close = f % 2 === 1;
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.02, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={close ? { p: [0.6, 3.05, 2.6], l: [0.6, 3.0, 0.2], fov: 30, hand: 0 } : { p: [-0.9, 2.4, 5.0], l: [0.6, 1.85, 0.2], fov: 34, hand: 0 }} s={0} e={1} />
    <MoodyBedroom />
    <pointLight position={[-1.5, 3.4, 2.8]} intensity={5} distance={7} decay={1.5} color="#cfd8ff" />
    <Aj start={0} act={() => ({ clip: close ? "mx:Neutral_Idle" : "mx:Waving", t0: -30, pos: [0.6, 0, 0.2], rot: close ? 0 : -0.35, face: LOOK_FACE[k] })} stick={LOOKS[k]} />
  </ThreeCanvas>
  <div style={{ position: "absolute", top: 40, left: 50, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff" }}>{"ABCD"[k]}</div></AbsoluteFill>; };

// ---------------- the master-sheet check: turnaround + faces on a grey studio floor ----------------
const SHEET_FACES = ["cool", "smile", "angry", "shock", "sad", "confused", "sleep", "wonder"] as const;
export const ToonSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const view = f < 4; const rot = [0, -0.7, -Math.PI / 2, Math.PI][Math.min(3, f)]; const face = view ? "cool" : SHEET_FACES[Math.min(7, f - 4)];
  const look: Stick = { fig: { style: "toon", skin: f >= 12 ? "black" : "white", outfit: f >= 12 ? (["pajamas", "hoodie", "tee", "none"] as const)[(f - 12) % 4] : "none" } };
  return <AbsoluteFill style={{ background: "#6f7079" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.02, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={view || f >= 12 ? { p: [0, 2.0, 9.5], l: [0, 1.85, 0], fov: 30, hand: 0 } : { p: [0, 2.95, 2.5], l: [0, 2.9, 0], fov: 30, hand: 0 }} s={0} e={1} />
    <color attach="background" args={["#6f7079"]} />
    <hemisphereLight args={["#ffffff", "#5a5b63", 1.6]} />
    <directionalLight position={[3, 6, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} />
    <directionalLight position={[-4, 4, -5]} intensity={1.2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#74757e" roughness={0.9} /></mesh>
    <Aj start={0} act={() => ({ clip: "mx:Neutral_Idle", t0: -40, pos: [0, 0, 0], rot: view || f >= 12 ? rot * (f >= 12 ? 0 : 1) - (f >= 12 ? 0.35 : 0) : 0, face })} stick={look} />
  </ThreeCanvas>
  <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>{view ? ["Front", "3/4", "Side", "Back"][f] : f < 12 ? face : (["pajamas", "hoodie", "tee", "none"] as const)[(f - 12) % 4]}</div></AbsoluteFill>; };

// ---------------- the rigged master figure check: turnaround, faces, moves, pyjamas ----------------
const MS_FACES = ["cool", "smile", "angry", "shock", "sad", "confused", "sleep", "wonder"] as const;
const MS_MOVES: [string, number][] = [["Idle_Loop", 0.4], ["Fixing_Kneeling", 1.0], ["Idle_No_Loop", 0.8], ["Idle_FoldArms_Loop", 0.6], ["Idle_TalkingPhone_Loop", 0.8], ["LayToIdle", 0], ["Sitting_Idle_Loop", 0.5], ["Walk_Loop", 0.3], ["Interact", 0.5], ["Yes", 0.4]];
export const MasterSheet: React.FC = () => { const f = useCurrentFrame(); const ok = useMasterReady(); if (!ok) return null;
  // 0-3 turnaround (plain), 4-11 faces, 12-21 moves (pyjamas), 22-23 hands close-up
  const view = f < 4, faces = f >= 4 && f < 12, moves = f >= 12 && f < 22, hands = f >= 22;
  const mv = MS_MOVES[Math.min(MS_MOVES.length - 1, f - 12)] ?? MS_MOVES[0];
  const clip = moves ? mv[0] : hands ? (f === 22 ? "Idle_Loop" : "Interact") : f === 1 ? "BIND" : f === 3 ? "AIM" : "Idle_Loop";
  const t = moves ? mv[1] : hands ? 0.6 : 0;
  const rot = view ? [0, 0, -Math.PI / 2, 0][f] : moves ? -0.5 : hands ? -1.2 : 0;
  const face = faces ? MS_FACES[f - 4] : moves ? "talk" : "cool";
  const cam = faces ? { p: [0, 3.2, 2.6] as V3, l: [0, 3.15, 0] as V3, fov: 30, hand: 0 } : hands ? { p: [0.9, 1.6, 2.0] as V3, l: [0.3, 1.5, 0] as V3, fov: 30, hand: 0 } : { p: [0, 2.0, 10.5] as V3, l: [0, 1.85, 0] as V3, fov: 30, hand: 0 };
  return <AbsoluteFill style={{ background: "#6f7079" }}><ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.02, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <CamRig c={cam} s={0} e={1} />
    <color attach="background" args={["#6f7079"]} />
    <hemisphereLight args={["#ffffff", "#5a5b63", 1.6]} />
    <directionalLight position={[3, 6, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} />
    <directionalLight position={[-4, 4, -5]} intensity={1.2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#74757e" roughness={0.9} /></mesh>
    <Master key={moves || hands ? "pj" + (f % 2) : "plain"} start={0} act={() => ({ clip, t0: -t * 24, once: clip === "LayToIdle", pos: [0, 0, 0], rot, face })} look={moves || hands ? { skin: f % 2 ? "white" : "black", outfit: "pajamas" } : { skin: "black", outfit: "none" }} />
  </ThreeCanvas>
  <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>{view ? ["Front", "3/4", "Side", "Back"][f] : faces ? face : clip}</div></AbsoluteFill>; };
