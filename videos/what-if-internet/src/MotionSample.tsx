// Sample for the owner: smooth library animations on a normal-proportion body (the library's test dummy).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { Living } from "./sets";
import { FONT } from "./cards";

const libs: Record<string, GLTF> = {};
let loadP: Promise<void> | null = null;
const loadLibs = () => (loadP ??= Promise.all(["ual1", "ual2"].map((n) => new GLTFLoader().loadAsync(staticFile(`models/${n}.glb`)).then((g) => { libs[n] = g; }))).then(() => undefined));
const clipOf = (name: string) => libs.ual1?.animations.find((a) => a.name === name) ?? libs.ual2?.animations.find((a) => a.name === name)!;

const Dummy: React.FC<{ clips: [string, number][]; pos: [number, number, number]; rot: number; tint: string; phone?: boolean }> = ({ clips, pos, rot, tint, phone }) => {
  const f = useCurrentFrame();
  const o = useMemo(() => {
    const r = skClone(libs.ual1.scene) as THREE.Object3D;
    r.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.material = (m.material as THREE.MeshStandardMaterial).clone(); (m.material as THREE.MeshStandardMaterial).color.set(tint); } });
    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: "#111" }));
    let hand: THREE.Object3D | undefined; r.traverse((x) => { if (x.name === "hand_r") hand = x; });
    if (phone && hand) { hand.add(ph); ph.position.set(0.0, 0.08, 0.03); }
    return { r, m: new THREE.AnimationMixer(r) };
  }, [tint, phone]);
  let cur = clips[0]; for (const c of clips) if (f >= c[1]) cur = c;
  const prev = clips[clips.indexOf(cur) - 1];
  o.m.stopAllAction();
  const ca = o.m.clipAction(clipOf(cur[0])); ca.reset(); ca.play();
  const w = prev ? Math.min(1, (f - cur[1]) / 10) : 1; ca.setEffectiveWeight(w);
  if (prev && w < 1) { const pa = o.m.clipAction(clipOf(prev[0])); pa.reset(); pa.play(); pa.setEffectiveWeight(1 - w); pa.time = ((f - prev[1]) / 30) % clipOf(prev[0]).duration; }
  ca.time = Math.max(0, (f - cur[1]) / 30) % clipOf(cur[0]).duration; o.m.update(0);
  return <primitive object={o.r} position={pos} rotation={[0, rot, 0]} scale={1.7} />;
};
const Cam: React.FC = () => { const f = useCurrentFrame(); const { camera } = useThree(); camera.position.set(Math.sin(f / 90) * 1.0, 3.2, 17.5 - f * 0.012); camera.lookAt(0, 1.7, -1.0); return null; };

export const MotionSample: React.FC = () => {
  const [ok, setOk] = useState(!!libs.ual1);
  const [h] = useState(() => (libs.ual1 ? null : delayRender("libs")));
  useEffect(() => { if (!ok) loadLibs().then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Cam /><Living />
      <mesh position={[0, 0.45, -3.4]} castShadow receiveShadow><boxGeometry args={[2.0, 0.9, 1.0]} /><meshStandardMaterial color="#e8902b" /></mesh>
      <Dummy clips={[["Idle_TalkingPhone_Loop", 0]]} pos={[-1.8, 0, 0.4]} rot={0.5} tint="#3a86ff" phone />
      <Dummy clips={[["Sitting_Idle_Loop", 0], ["Sitting_Talking_Loop", 75]]} pos={[0, 0, -3.1]} rot={0} tint="#ff8a1f" />
      <Dummy clips={[["Idle_Talking_Loop", 0], ["Idle_No_Loop", 90]]} pos={[1.8, 0, 0.4]} rot={-0.5} tint="#22c55e" />
      <Dummy clips={[["Idle_Loop", 0], ["Dance_Loop", 60]]} pos={[0, 0, 1.6]} rot={0} tint="#e05a9a" />
    </ThreeCanvas>
    <div style={{ position: "absolute", top: 110, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, color: "#fff" }}>MOTION SAMPLE</div>
    <div style={{ position: "absolute", top: 175, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 30, color: "#FFE23B" }}>smooth captured animation on normal-proportion bodies</div>
  </AbsoluteFill>;
};
