// Test: Blender-rendered living room as the background, the Mixamo character Aj (real Mixamo movements) drawn on top
// with the same camera, and his shadows caught on the floor and the sofa so he sits in the room.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadUAL } from "./ual";
import { Aj, aj, loadAj } from "./AjHost";

export const COUCH_FRAMES = 300;
const CAM = { p: [0.8, 3.6, 11.0] as [number, number, number], l: [0, 2.0, -2.2] as [number, number, number] };
const Cam: React.FC = () => { const { camera } = useThree(); camera.position.set(...CAM.p); camera.lookAt(...CAM.l); camera.updateProjectionMatrix(); return null; };
/** invisible surfaces that only show shadows (floor, sofa seat and back), matching the Blender room */
const Catchers: React.FC = () => {
  const m = <shadowMaterial opacity={0.38} />;
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1]} receiveShadow><planeGeometry args={[30, 30]} />{m}</mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.9, -2.85]} receiveShadow><planeGeometry args={[4.6, 1.7]} />{m}</mesh>
    <mesh position={[0, 1.6, -3.34]} receiveShadow><planeGeometry args={[4.4, 1.4]} />{m}</mesh>
  </>;
};
const P: [number, number, number] = [0, 0.03, -1.75];
export const BlenderCouch: React.FC = () => {
  const f = useCurrentFrame();
  const [ok, setOk] = useState(!!aj);
  const [h] = useState(() => (aj ? null : delayRender("aj")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  const push = interpolate(f, [0, COUCH_FRAMES], [1, 1.12]);
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
      <Img src={staticFile("bg/living_room.png")} style={{ width: "100%", height: "100%" }} />
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <Cam /><Catchers />
        <hemisphereLight args={["#fff4e6", "#8a6a50", 1.1]} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} color="#fff1e0" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={8} shadow-bias={-0.0004}
          shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-2} />
        <pointLight position={[-4.2, 3.4, -3.2]} intensity={5} distance={12} color="#cfe6ff" />
        <pointLight position={[3.5, 2.4, -3.0]} intensity={3} distance={6} color="#ffb070" />
        <Aj start={0} act={(g) => {
          if (g < 40) return { clip: "mx:Happy_Idle", t0: 0, pos: P, rot: 0, face: "smile" };
          if (g < 100) return { clip: "mx:Stand_To_Sit", t0: 40, once: true, pos: P, rot: 0, face: "smile" };
          if (g < 200) return { clip: "mx:Sitting_Talking", t0: 100, pos: P, rot: 0, face: "talk" };
          return { clip: "mx:Sitting_Idle", t0: 200, pos: P, rot: 0, phone: Math.min(1, (g - 200) / 10), look: -0.28, face: g > 255 ? "shock" : "flat" };
        }} />
      </ThreeCanvas>
    </AbsoluteFill>
    <Audio src={staticFile("music_ponpon.wav")} volume={0.25} />
  </AbsoluteFill>;
};
