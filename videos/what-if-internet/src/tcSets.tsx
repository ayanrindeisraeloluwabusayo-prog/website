// Sets for the owner's "Here's Why Being Tall Is Actually a Curse" Short: a small bedroom with a bed that is too short
// and a blanket that slides (shoulders or feet), an aeroplane cabin with a seat that reclines, and an outdoor basketball
// court with a hoop and a ball that flies along a given path. Same scale as the other sets (Aj is about 3.4 tall; in
// this film he is drawn 1.35 times bigger).
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";
import { Dome } from "./bfSets";

type V3 = [number, number, number];

/** bedroom: bed along x (head at -x). cover: 0 = blanket on the shoulders, 1 = blanket on the feet, 0.5 = middle */
export const BED_TOP = 1.05;
export const Bedroom: React.FC<{ cover?: number; night?: boolean }> = ({ cover = 0, night }) => <group>
  <color attach="background" args={[night ? "#070b18" : "#cfe8ff"]} />
  <hemisphereLight args={night ? ["#8f9fd8", "#2a2a3a", 0.9] : ["#fff6e6", "#6b4b33", 1.0]} />
  <pointLight position={[0, 6, 0]} intensity={night ? 8 : 14} distance={18} decay={1.2} color={night ? "#9fb4ff" : "#fff0d6"} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  <B p={[0, -0.05, 0]} s={[14, 0.1, 12]} c="#9c7a5e" /><B p={[0, 6.65, 0]} s={[14, 0.1, 12]} c="#f7f3ea" />
  <B p={[0, 3.3, -5]} s={[14, 6.6, 0.2]} c="#c9d8e8" /><B p={[-6.6, 3.3, 0]} s={[0.2, 6.6, 12]} c="#bccbdc" />
  <mesh position={[3.2, 3.8, -4.88]}><planeGeometry args={[2.2, 1.8]} /><meshBasicMaterial color={night ? "#0b1230" : "#bfe2ff"} /></mesh>
  {night && <mesh position={[3.6, 4.2, -4.86]}><circleGeometry args={[0.22, 14]} /><meshBasicMaterial color="#fff6d0" toneMapped={false} /></mesh>}
  <B p={[3.2, 3.8, -4.85]} s={[0.06, 1.8, 0.04]} c="#ffffff" />
  {/* the short bed: frame from x -3.6 to 0.4 */}
  <B p={[-1.6, 0.45, -1.6]} s={[4.0, 0.9, 2.4]} c="#6a4630" /><B p={[-1.6, 0.95, -1.6]} s={[3.9, 0.2, 2.3]} c="#f2efe8" />
  <B p={[-3.65, 1.4, -1.6]} s={[0.2, 2.8, 2.5]} c="#5a3a26" /><B p={[0.45, 0.8, -1.6]} s={[0.2, 1.6, 2.5]} c="#5a3a26" />
  <B p={[-3.1, 1.2, -1.6]} s={[0.8, 0.3, 1.4]} c="#ffffff" />
  {(() => { const x = -2.2 + 2.0 * Math.max(0, Math.min(1, cover)); return <B p={[x, 1.32, -1.6]} s={[2.0, 0.22, 2.5]} c="#3d6fb6" />; })()}
  <B p={[2.6, 0.6, -3.6]} s={[1.2, 1.2, 1.0]} c="#7a5434" /><Cyl p={[2.6, 1.5, -3.6]} r1={0.22} r2={0.3} h={0.6} c="#f2e6cf" e={night ? 0.5 : 0} />
  <B p={[-1.6, 0.02, 1.4]} s={[3.6, 0.03, 2.4]} c="#b5533c" cast={false} />
</group>;

/** aeroplane cabin seen from the side aisle: rows of seats facing -x; recline 0..1 tips the backrest of the seat in front */
export const SEAT_ROWS = [-3.2, -0.4, 2.4]; // x of each row (front of the plane is -x)
export const Plane: React.FC<{ recline?: number; front?: boolean }> = ({ recline = 0, front = true }) => <group>
  <color attach="background" args={["#d8e2ea"]} />
  <hemisphereLight args={["#ffffff", "#8a8f98", 1.1]} />
  <pointLight position={[0, 5.4, 0]} intensity={14} distance={16} decay={1.2} color="#fff6e8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  <B p={[0, -0.05, 0]} s={[14, 0.1, 6]} c="#4b5563" /><B p={[0, 0.0, 1.8]} s={[14, 0.02, 1.2]} c="#2f3a4e" cast={false} />
  <mesh position={[0, 3.2, -1.2]} rotation={[0, 0, 0]}><cylinderGeometry args={[4.2, 4.2, 14, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9]} /><meshStandardMaterial color="#eef1f4" side={THREE.DoubleSide} /></mesh>
  <B p={[0, 3.2, -2.9]} s={[14, 6.4, 0.1]} c="#eef1f4" />
  {[-3.6, -0.8, 2.0, 4.8].map((x) => <group key={x}><mesh position={[x, 3.4, -2.82]}><planeGeometry args={[0.7, 1.0]} /><meshBasicMaterial color="#9fd0ff" /></mesh><B p={[x, 3.4, -2.84]} s={[0.86, 1.16, 0.02]} c="#c9ced4" /></group>)}
  <B p={[0, 5.3, -1.6]} s={[14, 0.9, 1.6]} c="#f4f6f8" /><B p={[0, 4.86, -0.82]} s={[14, 0.04, 0.04]} c="#9aa3ad" />
  {SEAT_ROWS.map((x, i) => (!front && i === 0) ? null : <group key={x} position={[x, 0, -1.2]}>
    <B p={[0, 0.9, 0]} s={[1.3, 0.25, 2.6]} c="#1d3557" /><B p={[0, 0.45, 0]} s={[0.2, 0.9, 2.2]} c="#3a4252" />
    <group position={[0.62, 1.0, 0]} rotation={[0, 0, i === 0 ? -recline * 0.45 : 0]}><B p={[0.05, 1.2, 0]} s={[0.25, 2.4, 2.6]} c="#264a75" /><B p={[0.08, 2.3, 0]} s={[0.3, 0.6, 2.6]} c="#e8ecef" /></group>
    <B p={[0, 1.4, 1.35]} s={[1.3, 0.1, 0.2]} c="#3a4252" /></group>)}
</group>;

/** outdoor basketball court with a hoop at -z; children can include a ball */
export const HOOP: V3 = [0, 6.0, -6.4];
export const Court: React.FC<{ children?: React.ReactNode }> = ({ children }) => <group>
  <Dome top="#5aa0e6" hor="#d8ecff" />
  <hemisphereLight args={["#ffffff", "#6a6a60", 1.05]} />
  <directionalLight position={[10, 14, 8]} intensity={2.4} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.002} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#6fae4a" roughness={1} /></mesh>
  <B p={[0, 0.01, -1]} s={[16, 0.02, 16]} c="#3d6f8f" rough={0.8} cast={false} />
  <B p={[0, 0.025, -3.6]} s={[5.4, 0.01, 6.0]} c="#c8553d" cast={false} />
  {[[-8, -1, 0.06, 16], [8, -1, 0.06, 16]].map(([x, z, w, d], i) => <B key={i} p={[x, 0.03, z]} s={[w, 0.01, d]} c="#ffffff" cast={false} />)}
  <B p={[0, 0.03, -9]} s={[16, 0.01, 0.06]} c="#ffffff" cast={false} /><B p={[0, 0.03, 7]} s={[16, 0.01, 0.06]} c="#ffffff" cast={false} />
  <mesh position={[0, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.0, 2.08, 32, 1, 0, Math.PI]} /><meshBasicMaterial color="#ffffff" /></mesh>
  {/* hoop */}
  <Cyl p={[0, 3.4, -8.0]} r1={0.12} h={6.8} c="#4a4f57" />
  <B p={[0, 6.6, -7.3]} s={[0.12, 0.12, 1.4]} c="#4a4f57" />
  <B p={[0, 6.8, -6.9]} s={[2.4, 1.6, 0.08]} c="#f7f8f6" /><B p={[0, 6.45, -6.85]} s={[0.8, 0.6, 0.02]} c="#e2574c" />
  <mesh position={HOOP} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.04, 8, 24]} /><meshStandardMaterial color="#e2574c" /></mesh>
  {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <B key={i} p={[HOOP[0] + 0.4 * Math.cos(a), HOOP[1] - 0.35, HOOP[2] + 0.4 * Math.sin(a)]} s={[0.02, 0.7, 0.02]} c="#ffffff" />; })}
  {/* fence and trees */}
  {Array.from({ length: 17 }, (_, i) => <Cyl key={i} p={[-8 + i, 1.6, -10]} r1={0.04} h={3.2} c="#8a9099" />)}
  <B p={[0, 1.6, -10]} s={[16, 3.2, 0.02]} c="#b9c0c6" o={0.35} cast={false} />
  {[[-10, -13], [9, -12], [-12, 2], [12, 0]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 1.6, 0]} r1={0.3} h={3.2} c="#6a4630" />
    {[0, 1, 2].map((j) => <mesh key={j} position={[0.6 * Math.cos(j * 2), 3.8 + j * 0.5, 0.6 * Math.sin(j * 2)]}><sphereGeometry args={[1.5, 12, 10]} /><meshStandardMaterial color={["#3f8a4a", "#4f9a52", "#367a3e"][j]} roughness={0.9} /></mesh>)}</group>)}
  <B p={[6.4, 0.5, 2.0]} s={[3.0, 0.15, 0.8]} c="#a8724a" /><B p={[6.4, 0.25, 2.0]} s={[2.8, 0.5, 0.1]} c="#7a5434" />
  {children}
</group>;

export const Ball: React.FC<{ p: V3 | null }> = ({ p }) => p ? <group position={p}><mesh castShadow><sphereGeometry args={[0.32, 18, 14]} /><meshStandardMaterial color="#e8742a" roughness={0.6} /></mesh>
  <mesh rotation={[0, 0, 0.4]}><torusGeometry args={[0.322, 0.012, 6, 24]} /><meshStandardMaterial color="#222" /></mesh></group> : null;

/** a ball path: arc from a to b over len frames with peak height h, starting at frame at; after, falls/bounces to land */
export const arc = (g: number, at: number, len: number, a: V3, b: V3, h: number): V3 | null => {
  const t = (g - at) / len; if (t < 0) return null;
  if (t <= 1) return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  const u = (g - at - len) / 12; const y = Math.max(0.32, b[1] - 2 * u * b[1] + Math.abs(Math.sin(u * 5)) * 0.8 * Math.max(0, 1 - u));
  return [b[0] + 1.6 * Math.min(u, 2), u > 1 ? 0.32 + Math.abs(Math.sin(u * 6)) * 0.6 * Math.max(0, 2 - u) : y, b[2] + 2.4 * Math.min(u, 2)];
};
export const useF = (s: number) => useCurrentFrame() + s;
