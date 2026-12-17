// YouTube channel banner (2560x1440). Everything important sits in the centre strip (1546x423) that phones show.
// Aj in the middle, things from the videos around him: the dying phone, a power bank, the generator, a fan, mosquitoes.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Aj, Act } from "./AjHost";
import { CamRig, useReady } from "./OnePercent";
import { PhoneMesh, PowerBank, Fan } from "./onePctSets";
import { Generator } from "./onePctSets2";
import { Mosquito } from "./mosqSets";

const C = [{ bg: "#ffd23f", glow: "#fff4c2" }, { bg: "#1e4fd8", glow: "#6f9bff" }, { bg: "#0d1426", glow: "#ff5a5a" }, { bg: "#008751", glow: "#7fe0a8" }];
const ACT: Act = { clip: "mx:Waving", t0: -18, pos: [0, 0.2, 0], rot: 0.1, face: "smile" };
export const AjBanner: React.FC = () => { const ok = useReady(); const f = useCurrentFrame(); if (!ok) return null; const c = C[Math.min(3, f)];
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 45% at 50% 50%, ${c.glow} 0%, ${c.bg} 100%)` }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 3px, transparent 3.5px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(ellipse 50% 40% at 50% 50%, black 30%, transparent 80%)" }} />
    <ThreeCanvas width={2560} height={1440} camera={{ fov: 25, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}>
      <CamRig c={{ p: [0, 3.42, 12], l: [0, 3.42, 0], fov: 25, hand: 0 }} s={0} e={1} />
      <hemisphereLight args={["#ffffff", "#8a7a6a", 1.4]} />
      <directionalLight position={[2.5, 4.5, 6]} intensity={2.0} />
      <directionalLight position={[-3, 4, -3]} intensity={2.0} color="#ffffff" />
      <Aj start={0} act={() => ({ ...ACT, t0: ACT.t0 - 0 })} />
      <PhoneMesh p={[-1.95, 3.45, 0.3]} r={[0.1, 0.4, 0.18]} k={1.35} pct={1} light={0} />
      <PowerBank p={[-1.2, 3.0, 0.6]} r={[0.2, 0.5, -0.25]} k={0.9} leds={1} />
      <group position={[-2.45, 2.55, -0.4]} scale={0.47}><Generator p={[0, 0, 0]} rot={0.6} on={false} /></group>
      <group position={[2.3, 2.15, -0.6]} scale={0.45}><Fan p={[0, 0, 0]} on rot={-0.5} /></group>
      {[[1.25, 3.85, 0.5, 1.8], [1.7, 3.5, 0.3, 2.6], [1.45, 3.15, 0.6, 0.9]].map(([x, y, z, r], i) => <Mosquito key={i} p={[x, y, z]} rot={r} k={0.9} f={i * 7 + 3} />)}
    </ThreeCanvas></AbsoluteFill>; };
// the same banner with the strip that phones show marked (for checking only)
export const AjBannerSafe: React.FC = () => <AbsoluteFill><AjBanner /><div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, border: "6px dashed #ff2d55" }} /></AbsoluteFill>;
