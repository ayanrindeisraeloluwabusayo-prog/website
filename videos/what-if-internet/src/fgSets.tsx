// Sets for the owner's "How to Stop the Family Group From Flooding Your Phone" Short: the sea with a wooden pier, a desert
// island with a palm tree, the WANTED poster (as a billboard too), and the splash when the phone hits the water.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";
import { Dome } from "./bfSets";

type V3 = [number, number, number];

/** the sea: a moving blue plane, sky, sun; pier = a wooden jetty from the shore at z>0 out to z<0; island = a sandy mound with a palm */
export const Sea: React.FC<{ s?: number; pier?: boolean; island?: boolean; children?: React.ReactNode }> = ({ s = 0, pier, island, children }) => { const f = useCurrentFrame() + s;
  const geo = useMemo(() => new THREE.PlaneGeometry(400, 400, 80, 80), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, 0.12 * Math.sin(x * 0.35 + f * 0.12) + 0.1 * Math.cos(y * 0.4 + f * 0.09)); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <group>
    <Dome top="#3f8fe0" hor="#d8eefc" /><fog attach="fog" args={["#d8eefc", 60, 260]} />
    <hemisphereLight args={["#ffffff", "#2a6a8a", 1.2]} />
    <directionalLight position={[-30, 30, 20]} intensity={2.6} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0005} />
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow><meshStandardMaterial color="#1f7fb8" roughness={0.25} metalness={0.2} /></mesh>
    <mesh position={[60, 22, -160]}><sphereGeometry args={[9, 24, 16]} /><meshBasicMaterial color="#fff3c4" /></mesh>
    {pier && <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 14]}><planeGeometry args={[80, 14]} /><meshStandardMaterial color="#e8d29a" roughness={1} /></mesh>
      <B p={[0, 0.3, 2]} s={[2.4, 0.2, 18]} c="#8a6038" rough={0.9} />
      {Array.from({ length: 6 }, (_, i) => [-1.1, 1.1].map((x) => <Cyl key={`${i}${x}`} p={[x, -0.4, -6 + i * 3.4]} r1={0.12} h={1.6} c="#5a3a22" />))}
    </group>}
    {island && <group>
      <mesh position={[0, -2.2, 0]} scale={[1, 0.32, 1]}><sphereGeometry args={[9, 32, 16]} /><meshStandardMaterial color="#efd9a0" roughness={1} /></mesh>
      <Palm p={[-2.4, 0.4, -1.4]} /><Palm p={[3.0, 0.2, -2.6]} k={0.8} />
      {[[-4, 0.2, 2], [4.4, 0.1, 1.4], [1, 0.4, -4]].map((p, i) => <mesh key={i} position={p as V3}><sphereGeometry args={[0.4, 8, 6]} /><meshStandardMaterial color="#8a8378" flatShading /></mesh>)}
    </group>}
    {children}
  </group>; };
export const Palm: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const f = useCurrentFrame();
  return <group position={p} scale={k}>
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.12 * i * i * 0.1, 0.5 + i * 0.8, 0]} rotation={[0, 0, -0.06 * i]}><cylinderGeometry args={[0.22 - i * 0.015, 0.25 - i * 0.015, 0.82, 8]} /><meshStandardMaterial color={i % 2 ? "#8a6038" : "#7a5230"} /></mesh>)}
    {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return <mesh key={"l" + i} position={[0.6 + Math.cos(a) * 1.2, 5.7 + 0.1 * Math.sin(f / 10 + i), Math.sin(a) * 1.2]} rotation={[Math.sin(a) * 0.5, -a, -0.5 - 0.06 * Math.sin(f / 12 + i)]} scale={[1.6, 0.08, 0.45]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#2f8a3a" /></mesh>; })}
    {[0, 1, 2].map((i) => <mesh key={"c" + i} position={[0.6 + (i - 1) * 0.25, 5.35, 0.2]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#5a3a22" /></mesh>)}
  </group>; };
/** the splash rings and drops when the phone hits the water */
export const Splash: React.FC<{ p: V3; at: number; s?: number }> = ({ p, at, s = 0 }) => { const t = (useCurrentFrame() + s - at) / 24; if (t < 0 || t > 1.4) return null;
  return <group position={p}>{[0, 1, 2].map((i) => { const r = 0.3 + (t * 2.4 - i * 0.3); return r > 0 ? <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[r, r + 0.12, 32]} /><meshBasicMaterial color="#ffffff" transparent opacity={Math.max(0, 0.8 - t * 0.6)} /></mesh> : null; })}
    {Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; const h = 2.0 * t - 3.2 * t * t; return h > -0.2 ? <mesh key={"d" + i} position={[Math.cos(a) * t * 0.9, Math.max(0, h * 1.6), Math.sin(a) * t * 0.9]}><sphereGeometry args={[0.07, 6, 4]} /><meshBasicMaterial color="#e8f6ff" /></mesh> : null; })}</group>; };
/** the WANTED poster as a canvas texture */
export const useWanted = () => useMemo(() => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 720; const x = cv.getContext("2d")!;
  x.fillStyle = "#f1e2bd"; x.fillRect(0, 0, 512, 720); x.strokeStyle = "#5a3a22"; x.lineWidth = 12; x.strokeRect(14, 14, 484, 692);
  x.fillStyle = "#3a2414"; x.font = "900 96px Georgia, serif"; x.textAlign = "center"; x.fillText("WANTED", 256, 120);
  // Aj: face, red cap, glasses
  x.fillStyle = "#c98c5a"; x.beginPath(); x.arc(256, 300, 110, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#d4202a"; x.beginPath(); x.arc(256, 265, 118, Math.PI, 0); x.fill(); x.fillRect(250, 255, 150, 26);
  x.strokeStyle = "#111"; x.lineWidth = 8; x.strokeRect(186, 300, 60, 40); x.strokeRect(266, 300, 60, 40); x.beginPath(); x.moveTo(246, 318); x.lineTo(266, 318); x.stroke();
  x.beginPath(); x.arc(256, 365, 26, 0.2, Math.PI - 0.2); x.stroke();
  x.fillStyle = "#3a2414"; x.font = "800 36px Georgia, serif"; x.fillText("FOR LEAVING", 256, 490); x.fillText("THE FAMILY GROUP", 256, 535);
  x.fillStyle = "#c8202a"; x.font = "900 34px Georgia, serif"; x.fillText("REWARD:", 256, 610); x.fillStyle = "#3a2414"; x.font = "700 28px Georgia, serif"; x.fillText("46 WEDDING PICTURES", 256, 650);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
export const WantedBoard: React.FC<{ p: V3; rot?: number; k?: number }> = ({ p, rot = 0, k = 1 }) => { const t = useWanted();
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    {[-2.0, 2.0].map((x) => <Cyl key={x} p={[x, 2.6, 0]} r1={0.16} h={5.2} c="#5a5f68" />)}
    <B p={[0, 7.4, -0.1]} s={[4.6, 6.2, 0.2]} c="#22252b" />
    <mesh position={[0, 7.4, 0.02]}><planeGeometry args={[4.2, 5.8]} /><meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.25} /></mesh></group>; };
