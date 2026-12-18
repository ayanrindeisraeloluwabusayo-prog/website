// Sets for the owner's "How to Stop Your Roommate From Eating Your Food" Short: the moon, the lander, the jollof pack,
// and the family TV showing the landing live.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { NightSky } from "./lawSets";
import { softTex } from "./caveSets";

type V3 = [number, number, number];
/** grey dusty ground with craters, black sky, the Earth up high */
export const Moon: React.FC = () => {
  const craters = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ x: ((i * 7.31) % 1 - 0.5) * 80, z: -((i * 3.77) % 1) * 70 + 12, r: 0.6 + ((i * 1.93) % 1) * 2.6 })), []);
  return <group>
    <NightSky />
    <hemisphereLight args={["#cfd8ff", "#3a3a40", 0.6]} />
    <directionalLight position={[30, 22, 18]} intensity={3.4} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={120} shadow-bias={-0.0005} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#9a9a96" roughness={1} /></mesh>
    {craters.map((c, i) => <group key={i} position={[c.x, 0.01, c.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[c.r, 24]} /><meshStandardMaterial color="#7d7d7a" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[c.r, c.r * 1.18, 24]} /><meshStandardMaterial color="#b4b4b0" roughness={1} /></mesh></group>)}
    <group position={[-40, 46, -120]}><mesh><sphereGeometry args={[11, 32, 24]} /><meshStandardMaterial color="#2f6fd8" emissive="#1b3f8a" emissiveIntensity={0.6} roughness={0.6} /></mesh>
      {[[3, 4, 9], [-5, -2, 8.5], [1, -6, 8.6]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[3.4, 12, 10]} /><meshStandardMaterial color="#3f9a4a" emissive="#1d4a24" emissiveIntensity={0.5} /></mesh>)}</group>
  </group>; };
/** the spacecraft: gold body, white top, four legs; flame while descending */
export const Lander: React.FC<{ p: V3; flame?: number }> = ({ p, flame = 0 }) => { const f = useCurrentFrame();
  return <group position={p}>
    <B p={[0, 2.6, 0]} s={[3.2, 2.2, 3.2]} c="#d8a83a" metal={0.7} rough={0.3} />
    <B p={[0, 4.3, 0]} s={[2.4, 1.4, 2.4]} c="#eeeeea" /><mesh position={[0, 4.4, 1.21]}><circleGeometry args={[0.4, 20]} /><meshStandardMaterial color="#26303a" roughness={0.1} /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <group key={i}><B p={[a * 1.9, 1.0, b * 1.9]} s={[0.12, 2.4, 0.12]} r={[b * 0.35, 0, -a * 0.35]} c="#cfcfcf" /><Cyl p={[a * 2.3, 0.06, b * 2.3]} r1={0.4} h={0.12} c="#cfcfcf" /></group>)}
    <B p={[0, 1.3, 1.62]} s={[0.9, 0.08, 0.9]} c="#cfcfcf" />{[0, 1, 2].map((i) => <B key={i} p={[0, 0.25 + i * 0.35, 1.9]} s={[0.8, 0.06, 0.3]} c="#cfcfcf" />)}
    <Sign p={[0, 2.6, 1.62]} w={1.6} h={0.5} text="NIGERIA" bg="#008751" size={0.55} e={0.2} />
    {flame > 0 && <group><mesh position={[0, 0.9 - flame, 0]}><coneGeometry args={[0.7, 2.2 * flame, 12]} /><meshBasicMaterial color="#ffb020" transparent opacity={0.85} toneMapped={false} /></mesh>
      <sprite position={[0, 0.4, 0]} scale={[4 * flame * (0.9 + 0.1 * Math.sin(f)), 4 * flame, 1]}><spriteMaterial map={softTex()} color="#ff8a2a" transparent opacity={0.6} depthWrite={false} /></sprite>
      <pointLight position={[0, 0.5, 0]} intensity={60 * flame} distance={14} color="#ffae5a" /></group>}
  </group>; };
/** AJ's takeaway pack of jollof, name written on the lid in marker */
export const JollofPack: React.FC<{ p: V3; open?: number; rot?: number }> = ({ p, open = 0, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.7, 0.3, 0.52]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} roughness={0.1} /></mesh>
  <B p={[0, 0.13, 0]} s={[0.64, 0.22, 0.46]} c="#e2561c" rough={0.95} />
  <group position={[0, 0.32, -0.26]} rotation={[-2.0 * open, 0, 0]}><B p={[0, 0, 0.26]} s={[0.72, 0.04, 0.54]} c="#d02a2a" />
    <Sign p={[0, 0.025, 0.26]} w={0.5} h={0.22} text="AJ" bg="#f4efe2" fg="#111" size={0.8} r={[-Math.PI / 2, 0, 0]} e={0.1} /></group>
</group>;
/** the family TV with the landing live on Naija News 24 */
export const MoonTV: React.FC<{ s?: number; p: V3; rot?: number; k?: number }> = ({ s = 0, p, rot = 0, k = 1 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 640; cv.height = 360; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; x.fillStyle = "#05060a"; x.fillRect(0, 0, 640, 360); x.fillStyle = "#9a9a96"; x.fillRect(0, 230, 640, 130);
  x.fillStyle = "#2f6fd8"; x.beginPath(); x.arc(520, 70, 34, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#d8a83a"; x.fillRect(150, 150, 90, 70); x.fillStyle = "#eeeeea"; x.fillRect(165, 120, 60, 32);
  const ax = 300 + 2 * ((f - s) % 60); x.fillStyle = "#f2f2f0"; x.fillRect(ax, 170, 26, 60); x.beginPath(); x.arc(ax + 13, 160, 16, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#e3262f"; x.fillRect(16, 16, 110, 40); x.fillStyle = "#fff"; x.font = "800 28px Poppins, sans-serif"; x.fillText("LIVE", 36, 46);
  x.fillStyle = "#e3262f"; x.fillRect(0, 300, 640, 50); x.fillStyle = "#fff"; x.font = "800 24px Poppins, sans-serif"; x.fillText("NAIJA NEWS 24 · FIRST NIGERIAN ON THE MOON", 16, 333);
  tex.t.needsUpdate = true;
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    <B p={[0, 0, -0.06]} s={[3.4, 2.0, 0.12]} c="#111" /><mesh><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 1.5]} intensity={8} distance={7} color="#cfe0ff" /></group>; };
