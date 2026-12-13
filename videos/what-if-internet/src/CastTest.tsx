// Line-up of the Mixamo cast downloaded so far, all doing the same free idle movement, to check they load and move.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { loadUAL, Retarget, MIXAMO_MAP } from "./ual";
import { Living } from "./sets";
import { FONT } from "./cards";

export const CAST = ["Abe", "Sporty_Granny", "The_Boss", "Elizabeth", "Joe", "Chad", "Pete", "Big_Vegas", "Aj", "Michelle", "Ty", "Jackie", "Claire", "Kaya", "Timmy", "Amy", "Lewis", "Megan", "David"];
const models = new Map<string, THREE.Group>(); let p: Promise<void> | null = null;
const loadAll = () => (p ??= Promise.all(CAST.map((n) => new FBXLoader().loadAsync(staticFile(`models/${n}.fbx`)).then((g) => { models.set(n, g); }))).then(() => undefined));

const One: React.FC<{ name: string; x: number }> = ({ name, x }) => {
  const f = useCurrentFrame();
  const o = useMemo(() => {
    const r = models.get(name)!; r.animations = [];
    r.traverse((b) => { b.name = b.name.replace(/^mixamorig\d+:?/, "mixamorig"); });
    r.traverse((m) => { const mm = m as THREE.Mesh; if (!mm.isMesh) return; mm.castShadow = true; mm.frustumCulled = false;
      for (const mt of ([] as THREE.Material[]).concat(mm.material)) { const s = mt as THREE.MeshPhongMaterial; if (s.map) { s.map.colorSpace = THREE.SRGBColorSpace; s.map.needsUpdate = true; } if (s.color) s.color.set("#ffffff"); if (!/Eyes|Brows|Mouth|Hair|Lash/i.test(mt.name)) { s.transparent = false; s.opacity = 1; s.depthWrite = true; }
        if (/Eyes|Brows|Mouth/.test(mt.name)) { s.alphaMap = null; s.transparent = true; s.alphaTest = 0.35; s.depthWrite = false; s.polygonOffset = true; s.polygonOffsetFactor = -6; s.polygonOffsetUnits = -6; mm.renderOrder = 10; } s.needsUpdate = true; } });
    r.scale.setScalar(1); r.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(r); const h = box.max.y - box.min.y; r.scale.setScalar(0.02 * (h > 40 ? 1 : 100)); r.updateMatrixWorld(true);
    const g = new THREE.Group(); g.add(r);
    const rt = new Retarget(r, undefined, { map: MIXAMO_MAP, srcRef: "A_TPose", hips: "mixamorigHips" });
    return { g, rt, h };
  }, [name]);
  o.g.position.set(x, 0, 0); o.g.updateMatrixWorld(true);
  o.rt.apply("Idle_Loop", f / 30 + x, true);
  return <primitive object={o.g} />;
};
const Cam: React.FC = () => { const { camera } = useThree(); camera.position.set(0, 3.0, 31); camera.lookAt(0, 1.9, 0); return null; };
export const CastTest: React.FC = () => {
  const [ok, setOk] = useState(models.size === CAST.length);
  const [h] = useState(() => (ok ? null : delayRender("cast")));
  useEffect(() => { if (!ok) Promise.all([loadAll(), loadUAL()]).then(() => setOk(true)); }, [ok]);
  useEffect(() => { if (ok && h !== null) { const id = requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); return () => cancelAnimationFrame(id); } }, [ok, h]);
  if (!ok) return null;
  return <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Cam /><Living /><directionalLight position={[2.5, 5, 6]} intensity={1.1} color="#ffe2c4" />
      {CAST.map((n, i) => <One key={n} name={n} x={(i - (CAST.length - 1) / 2) * 1.6} />)}
    </ThreeCanvas>
    <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "space-around", padding: "0 40px", fontFamily: FONT, fontWeight: 800, fontSize: 17, color: "#fff" }}>{CAST.map((n) => <span key={n}>{n}</span>)}</div>
  </AbsoluteFill>;
};
