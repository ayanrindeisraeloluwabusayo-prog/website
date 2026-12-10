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
    r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      for (const mt of ([] as THREE.Material[]).concat(m.material)) { const s = mt as THREE.MeshPhongMaterial;
        if (s.map) { s.map.colorSpace = THREE.SRGBColorSpace; s.map.anisotropy = 8; s.map.needsUpdate = true; }
        if (s.color) s.color.set("#ffffff"); if ("shininess" in s) { s.shininess = 12; s.specular?.set("#333333"); } s.needsUpdate = true;
        if (/Eyes|Brows|Mouth/.test(mt.name)) { s.alphaMap = null; s.transparent = true; s.alphaTest = 0.35; s.depthWrite = false; s.depthTest = true; s.polygonOffset = true; s.polygonOffsetFactor = -6; s.polygonOffsetUnits = -6; m.renderOrder = 10; s.needsUpdate = true; } } } });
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
const Cam: React.FC = () => { const f = useCurrentFrame(); const { camera } = useThree(); const close = f > 228; camera.position.set(close ? 0.2 : Math.sin(f / 80) * 1.2, close ? 3.35 : 3.0, close ? 3.0 : 9.5 - f * 0.01); camera.lookAt(0, close ? 3.15 : 1.8, -0.5); return null; };

export const AjTest: React.FC = () => {
  const [ok, setOk] = useState(!!aj);
  const [h] = useState(() => (aj ? null : delayRender("aj")));
  useEffect(() => { if (!ok) Promise.all([loadAj(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Cam /><Living />
      <directionalLight position={[2.5, 5, 6]} intensity={1.1} color="#ffe2c4" />
      <pointLight position={[-2.5, 4, 3]} intensity={6} distance={12} color="#9ff3ff" />
      <Person clips={[["Idle_Loop", 0], ["Idle_TalkingPhone_Loop", 50], ["Idle_No_Loop", 120], ["Dance_Loop", 170]]} pos={[0, 0, 0]} rot={0.15} />
    </ThreeCanvas>
    <div style={{ position: "absolute", top: 110, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "#fff" }}>AJ · FIXED: EYES, COLOUR, HEAD</div>
  </AbsoluteFill>;
};
