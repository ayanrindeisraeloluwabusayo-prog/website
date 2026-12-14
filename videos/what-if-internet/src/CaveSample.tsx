import { VOICE_ENV_CAVE } from "./voiceEnvCave";
// Two 10 s long-form samples (16:9 YouTube): "What if you were trapped in a cave" - DAY 1.
// A = video: Aj moving with real Mixamo movements over the Blender cave. B = moving pictures: the same cave with Aj
// frozen in key poses, slow zooms and cuts. Same voice line, section card, captions and sound in both.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadUAL } from "./ual";
import { Act, Aj, aj, loadAj } from "./AjHost";
import { WORDS_CAVE } from "./speechCave";
import { FONT } from "./cards";

export const CAVE_FRAMES = 300;
const VO = 14; // the voice starts a moment after the section card appears
const W = WORDS_CAVE.map((w) => ({ ...w, at: w.at + VO, end: w.end + VO }));
const F = (i: number) => W[i].at;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CAM = { p: [1.5, 3.0, 9.5] as [number, number, number], l: [0, 2.2, -3] as [number, number, number] };
const P: [number, number, number] = [0.6, 0, -0.6];

const useReady = () => {
  const [ok, setOk] = useState(!!aj);
  const [h] = useState(() => (aj ? null : delayRender("aj")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  return ok;
};
const Cam: React.FC = () => { const { camera } = useThree(); camera.position.set(...CAM.p); camera.lookAt(...CAM.l); camera.updateProjectionMatrix(); return null; };
/** the cave picture + Aj drawn with the same camera, his shadow caught on the cave floor */
const Shot: React.FC<{ act: (g: number) => Act; start?: number }> = ({ act, start = 0 }) => (
  <>
    <Img src={staticFile("bg/cave.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
      <Cam />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial opacity={0.45} /></mesh>
      <hemisphereLight args={["#a8b8d8", "#3a2e26", 1.1]} />
      <spotLight position={[2.5, 9.5, -4.5]} angle={0.5} penumbra={0.6} intensity={140} distance={30} decay={1.6} color="#ffe9c8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[-6, 3, 4]} intensity={8} distance={20} color="#8fb0ff" />
      <pointLight position={[0, 3, 7]} intensity={14} distance={16} color="#dfe6ff" />
      <Aj start={start} act={act} />
    </ThreeCanvas>
  </>
);

// ---------- shared overlays ----------
const DayCard: React.FC = () => { const f = useCurrentFrame();
  const big = 1 - interpolate(f, [34, 46], [0, 1], clamp); const k = interpolate(f, [0, 10], [0, 1], clamp);
  return <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,0,0,0.7) 100%)", opacity: 0.4 + 0.6 * big * k }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: "38%", textAlign: "center", opacity: big * k, transform: `scale(${0.9 + 0.1 * k})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, letterSpacing: 18, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>DAY 1</div>
      <div style={{ margin: "10px auto 0", width: 260 * k, height: 4, background: "#ffcf5a" }} />
    </div>
    <div style={{ position: "absolute", left: 60, top: 50, opacity: 1 - big, fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>
      DAY 1<span style={{ display: "block", width: 70, height: 3, background: "#ffcf5a", marginTop: 6 }} /></div>
  </>; };
const PHR = (() => { const o: { a: number; b: number }[] = []; let a = 2; for (let i = 2; i < W.length; i++) { if (/[.,?!]$/.test(W[i].w) || i - a >= 5) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC = () => { const f = useCurrentFrame();
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph || f < F(2) - 2 || f > W[W.length - 1].end + 20) return null;
  return <div style={{ position: "absolute", left: 200, right: 200, bottom: 90, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill",
    transform: `scale(${interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.92, 1], clamp)})` } as React.CSSProperties}>
    {W.slice(ph.a, ph.b + 1).map((x, i) => <span key={i} style={{ color: /rock|darkness|nobody/.test(x.w) ? "#ffcf5a" : "#fff" }}>{x.w} </span>)}</div>; };
const Sound: React.FC = () => <>
  <Audio src={staticFile("media/voiceCave.mp3")} volume={1} startFrom={0} />
  <Audio src={staticFile("sfx/cave_amb.wav")} volume={0.55} />
  <Sequence from={0} layout="none"><Audio src={staticFile("sfx/boom.wav")} volume={0.35} /></Sequence>
</>;
const Voice: React.FC = () => <Sequence from={VO} layout="none"><Audio src={staticFile("media/voiceCave.mp3")} /></Sequence>;
const Fade: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 10, CAVE_FRAMES - 12, CAVE_FRAMES], [1, 0, 0, 1], clamp) }} />; };

// ---------- A: video ----------
const actA = (g: number): Act => {
  if (g < F(3) + 4) return { clip: "mx:Sleeping_Idle", t0: 0, pos: P, rot: 0.3, face: "flat", blinkOff: 50 };
  if (g < F(8)) return { clip: "mx:Getting_Up", t0: F(3) + 4, once: true, pos: P, rot: 0.3, face: "flat" };
  if (g < F(19)) { const k = interpolate(g, [F(8), F(8) + 30], [0, 1], clamp); return { clip: "mx:Looking_Around", t0: F(8), pos: P, rot: 0.3 + 1.9 * k * k * (3 - 2 * k), face: g > F(13) ? "shock" : "flat" }; }
  if (g < F(29)) { const k = interpolate(g, [F(19), F(19) + 24], [0, 1], clamp); return { clip: "mx:Neutral_Idle", t0: F(19), pos: P, rot: 2.2 - 1.9 * k * k * (3 - 2 * k), face: "flat" }; }
  return { clip: "mx:Terrified", t0: F(29), pos: P, rot: 0.3, face: "shock" };
};
export const CaveVideo: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const push = interpolate(f, [0, CAVE_FRAMES], [1.0, 1.14]); const panX = interpolate(f, [0, CAVE_FRAMES], [0, -30]);
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `translateX(${panX}px) scale(${push})`, transformOrigin: "52% 55%" }}><Shot act={actA} /></AbsoluteFill>
    <DayCard /><Caption /><Fade />
    <Audio src={staticFile("sfx/cave_amb.wav")} volume={0.55} /><Voice />
    <Sequence from={F(14)} layout="none"><Audio src={staticFile("sfx/boom.wav")} volume={0.4} /></Sequence>
  </AbsoluteFill>; };

// ---------- B: moving pictures (frozen poses, slow zooms, cuts) ----------
const freeze = (clip: string, t: number, rot: number, face: Act["face"]) => (g: number): Act => ({ clip, t0: g - Math.round(t * 30), pos: P, rot, face, blinkOff: 50 });
const PICS: { a: number; b: number; act: (g: number) => Act; z: [number, number]; o: string }[] = [
  { a: 0, b: F(8), act: freeze("mx:Sleeping_Idle", 0.5, 0.3, "flat"), z: [1.18, 1.08], o: "45% 75%" },
  { a: F(8), b: F(19), act: freeze("mx:Looking_Around", 1.2, 2.2, "shock"), z: [1.0, 1.1], o: "70% 45%" },
  { a: F(19), b: F(29), act: freeze("mx:Neutral_Idle", 0.5, 0.3, "flat"), z: [1.05, 1.15], o: "50% 40%" },
  { a: F(29), b: CAVE_FRAMES, act: freeze("mx:Terrified", 0.9, 0.3, "shock"), z: [1.1, 1.25], o: "50% 35%" },
];
export const CavePictures: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    {PICS.map((p, i) => <Sequence key={i} from={p.a} durationInFrames={p.b - p.a} layout="none">
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [p.a, p.b], p.z)})`, transformOrigin: p.o }}><Shot act={p.act} start={p.a} /></AbsoluteFill></Sequence>)}
    <DayCard /><Caption /><Fade />
    <Audio src={staticFile("sfx/cave_amb.wav")} volume={0.55} /><Voice />
    {PICS.slice(1).map((p, i) => <Sequence key={`w${i}`} from={p.a - 15} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} /></Sequence>)}
    <Sequence from={F(14)} layout="none"><Audio src={staticFile("sfx/boom.wav")} volume={0.4} /></Sequence>
  </AbsoluteFill>; };
export const _unused = { Sound };

// ---------- C: A with real Freesound sounds (CC0), ducked under the voice ----------
const fs = (n: string) => staticFile(`sfx/fs/${n}.mp3`);
// how much the voice is speaking at an absolute frame (fast attack, slow release), 0..1
const SPEAK = (() => { const n = CAVE_FRAMES + 60; const raw = Array.from({ length: n }, (_, g) => { let m = 0; for (let k = -4; k <= 4; k++) m = Math.max(m, VOICE_ENV_CAVE[g - VO + k] ?? 0); return Math.min(1, m * 1.6); });
  const out: number[] = []; let v = 0; for (let g = 0; g < n; g++) { v = raw[g] > v ? raw[g] : v * 0.9 + raw[g] * 0.1; out.push(v); } return out; })();
// sound effects sit about 20 dB under the voice while he talks, and come up a little in the gaps
const duck = (g: number) => 1 - 0.8 * (SPEAK[Math.max(0, Math.min(SPEAK.length - 1, g))] ?? 0);
const At: React.FC<{ at: number; src: string; v: number | ((f: number) => number); start?: number; loop?: boolean }> = ({ at, src, v, start = 0, loop }) => { const a = Math.max(0, Math.round(at));
  return <Sequence from={a} layout="none"><Audio src={src} startFrom={start} loop={loop} volume={(x) => 1.8 * (typeof v === "number" ? v : v(x)) * duck(a + x)} /></Sequence>; };
const CaveSfx: React.FC = () => { const up = F(3) + 4; return <>
    <At at={0} src={fs("714699_Enchanted_cave")} v={(x) => interpolate(x, [0, 20, 280, 300], [0, 0.55, 0.55, 0], clamp)} start={60} />
    <At at={0} src={fs("663021_drops_in_a_cave_mp3")} v={(x) => interpolate(x, [0, 20, 280, 300], [0, 0.22, 0.22, 0], clamp)} />
    <At at={0} src={fs("749465_Sound_Design_Elements_Impact_SFX_PS_001")} v={0.12} />
    <At at={up} src={fs("494789_Jacket_Cloth_Rustle_3")} v={0.3} />
    <At at={up + 22} src={fs("494789_Jacket_Cloth_Rustle_3")} v={0.2} />
    <At at={F(8) - 10} src={fs("584323_Abrupt_stopping_on_gravel_road_2_wav")} v={0.22} />
    <At at={F(8) + 18} src={fs("384878_Right_Gravel_Footstep_4")} v={0.22} />
    <At at={F(14) - 6} src={fs("389303_rockfall2a_wav")} v={(x) => interpolate(x, [0, 90, 130], [0.2, 0.2, 0], clamp)} />
    <At at={F(14) + 2} src={fs("567249_Bricks_Stones_Rocks_Gravel_Falling")} v={0.06} />
    <At at={F(29) - 9} src={fs("434550_breath_taken_aback_flac")} v={0.35} />
    <At at={F(29) - 4} src={fs("877805_Slow_Heartbeat_Deep_Steady_Pulse")} v={(x) => interpolate(x, [0, 10, 50, 62], [0.3, 0.4, 0.4, 0], clamp)} loop />
  </>; };
export const CaveSound: React.FC = () => { const f = useCurrentFrame(); const ok = useReady(); if (!ok) return null;
  const push = interpolate(f, [0, CAVE_FRAMES], [1.0, 1.14]); const panX = interpolate(f, [0, CAVE_FRAMES], [0, -30]);
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `translateX(${panX}px) scale(${push})`, transformOrigin: "52% 55%" }}><Shot act={actA} /></AbsoluteFill>
    <DayCard /><Caption /><Fade />
    <Voice /><CaveSfx />
  </AbsoluteFill>; };
// sound effects alone, only for checking the mix
export const CaveSfxOnly: React.FC = () => { const ok = useReady(); if (!ok) return null; return <AbsoluteFill style={{ background: "#000" }}><CaveSfx /></AbsoluteFill>; };
