// Profile picture options of Aj for the owner's TikTok / YouTube (square, face centred for the circle crop).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Aj, Act } from "./AjHost";
import { CamRig, useReady } from "./OnePercent";

type V3 = [number, number, number];
type Opt = { bg: string; glow: string; act: Act; cam: { p: V3; l: V3; fov: number }; key: string; rim: string };
const O: Opt[] = [
  { bg: "#ffd23f", glow: "#fff4c2", key: "#fff1dc", rim: "#ffffff", cam: { p: [0.9, 3.15, 5.0], l: [0, 3.0, 0], fov: 26 }, act: { clip: "mx:Happy_Idle", t0: -30, pos: [0, 0, 0], rot: 0.18, face: "smile" } },
  { bg: "#1e4fd8", glow: "#6f9bff", key: "#ffffff", rim: "#9fd8ff", cam: { p: [0.6, 2.95, 6.2], l: [0, 2.7, 0], fov: 26 }, act: { clip: "mx:Standing_Thumbs_Up", t0: -20, once: true, pos: [0, 0, 0], rot: 0.12, face: "smile" } },
  { bg: "#0d1426", glow: "#ff5a5a", key: "#dfe8ff", rim: "#ff6b6b", cam: { p: [0.7, 3.05, 5.2], l: [0, 2.88, 0], fov: 25 }, act: { clip: "mx:Neutral_Idle", t0: -20, pos: [0, 0, 0], rot: 0.15, face: "shock", phone: 1, look: -0.15, screen: "#e5484d" } },
  { bg: "#008751", glow: "#7fe0a8", key: "#fff6e6", rim: "#ffffff", cam: { p: [0.8, 3.05, 5.8], l: [0, 2.85, 0], fov: 26 }, act: { clip: "mx:Waving", t0: -18, pos: [0, 0, 0], rot: 0.15, face: "smile" } },
];
export const AjProfile: React.FC = () => { const ok = useReady(); const f = useCurrentFrame(); if (!ok) return null; const o = O[Math.min(3, f)];
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${o.glow} 0%, ${o.bg} 62%)` }}>
    <ThreeCanvas width={1080} height={1080} camera={{ fov: o.cam.fov, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}>
      <CamRig c={{ ...o.cam, hand: 0 }} s={0} e={1} />
      <hemisphereLight args={["#ffffff", "#8a7a6a", 1.3]} />
      <directionalLight position={[2.5, 4.5, 5]} intensity={2.0} color={o.key} />
      <directionalLight position={[-3, 4, -3]} intensity={2.2} color={o.rim} />
      <Aj start={0} act={() => ({ ...o.act, t0: o.act.t0 - f })} />
    </ThreeCanvas></AbsoluteFill>; };
