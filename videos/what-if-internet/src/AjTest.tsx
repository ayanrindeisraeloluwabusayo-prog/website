// Test: the Mixamo character "Aj" (owner's download) moving with the free animation library.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { loadUAL, Retarget, MIXAMO_MAP } from "./ual";
import { Living } from "./sets";
import { FONT } from "./cards";

let aj: THREE.Group | null = null; let ajP: Promise<void> | null = null;
const loadAj = () => (ajP ??= new FBXLoader().loadAsync(staticFile("models/Aj.fbx")).then((g) => { aj = g; }));

const Person: React.FC<{ clips: [string, number][]; pos: [number, number, number]; rot: number }> = ({ clips, pos, rot }) => {
  const f = useCurrentFrame();
  const o = useMemo(() => {
    const r = skClone(aj!) as THREE.Object3D;
    r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    r.scale.setScalar(0.02); r.updateMatrixWorld(true);
    const g = new THREE.Group(); g.add(r);
    const rt = new Retarget(r, undefined, { map: MIXAMO_MAP, srcRef: "A_TPose", hips: "mixamorigHips" });
    return { g, r, rt };
  }, []);
  let ci = 0; for (let i = 0; i < clips.length; i++) if (f >= clips[i][1]) ci = i;
  const [nm, st] = clips[ci]; const prev = ci > 0 ? clips[ci - 1] : null; const w = prev ? Math.max(0, 1 - (f - st) / 10) : 0;
  o.rt.apply(nm, Math.max(0, f - st) / 30, true, prev && w > 0 ? { name: prev[0], t: (f - prev[1]) / 30, loop: true, w } : undefined);
  return <primitive object={o.g} position={pos} rotation={[0, rot, 0]} />;
};
const Cam: React.FC = () => { const f = useCurrentFrame(); const { camera } = useThree(); camera.position.set(Math.sin(f / 80) * 1.2, 3.0, 9.5 - f * 0.01); camera.lookAt(0, 1.8, -0.5); return null; };

export const AjTest: React.FC = () => {
  const [ok, setOk] = useState(!!aj);
  const [h] = useState(() => (aj ? null : delayRender("aj")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Cam /><Living />
      <Person clips={[["Idle_Loop", 0], ["Idle_TalkingPhone_Loop", 50], ["Idle_No_Loop", 120], ["Dance_Loop", 170]]} pos={[0, 0, 0]} rot={0.15} />
    </ThreeCanvas>
    <div style={{ position: "absolute", top: 110, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "#fff" }}>AJ · FIRST TEST</div>
  </AbsoluteFill>;
};
