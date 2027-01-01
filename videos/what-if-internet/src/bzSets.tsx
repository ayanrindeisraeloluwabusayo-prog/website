// Sets for the owner's "Why Does Ice Cream Give You Brain Freeze?" Short: a sunny park (ice cream kiosk, bench, picnic
// table, trees), a side-view "inside your head" diagram (roof of the mouth, blood vessels, the pain nerve lighting up to
// the forehead, the brain's alarm, the tongue-up trick), a grumpy cartoon ice cream villain, and a melted stain.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { Dome } from "./bfSets";

type V3 = [number, number, number];
export const TABLE: V3 = [-2.6, 0, -1.2];   // picnic table centre (long side along x)
export const KIOSK: V3 = [3.4, 0, -4.6];

const Tree: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => <group position={p} scale={k}><Cyl p={[0, 1.6, 0]} r1={0.3} h={3.2} c="#6a4630" />
  {[0, 1, 2].map((j) => <mesh key={j} position={[0.6 * Math.cos(j * 2), 3.8 + j * 0.5, 0.6 * Math.sin(j * 2)]}><sphereGeometry args={[1.5, 12, 10]} /><meshStandardMaterial color={["#3f8a4a", "#4f9a52", "#367a3e"][j]} roughness={0.9} /></mesh>)}</group>;

/** sunny park: lawn, path, trees, ice cream kiosk with a big cone sign, a bench, a picnic table with benches */
export const Park: React.FC<{ s?: number; children?: React.ReactNode }> = ({ s = 0, children }) => { const f = useCurrentFrame() + s;
  return <group>
    <Dome top="#4a9ae6" hor="#dff0ff" />
    <hemisphereLight args={["#ffffff", "#6a8a40", 1.1]} />
    <directionalLight position={[8, 14, 10]} intensity={2.8} color="#fff0d0" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.002} />
    <mesh position={[-14, 26, -60]}><sphereGeometry args={[3.2, 20, 16]} /><meshBasicMaterial color="#fff3b0" toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#7cbf52" roughness={1} /></mesh>
    <B p={[1.0, 0.01, 0]} s={[2.4, 0.02, 60]} c="#d9c8a0" cast={false} />
    {[[-8, -9], [8, -10], [-11, 1], [11, -2], [-5, -14], [5, -15]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} k={1 + (i % 3) * 0.15} />)}
    {/* ice cream kiosk */}
    <group position={KIOSK} rotation={[0, -0.35, 0]}>
      <B p={[0, 1.4, 0]} s={[3.6, 2.8, 2.2]} c="#f4f1ea" /><B p={[0, 1.2, 1.12]} s={[3.2, 0.1, 0.3]} c="#e2574c" />
      <mesh position={[0, 2.1, 1.12]}><planeGeometry args={[2.6, 0.9]} /><meshBasicMaterial color="#2a2f3a" /></mesh>
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[-1.575 + i * 0.45, 3.05, 1.4]} s={[0.45, 0.1, 0.9]} r={[0.35, 0, 0]} c={i % 2 ? "#ffffff" : "#ff7aa8"} />)}
      <B p={[0, 3.35, 0]} s={[3.8, 0.2, 2.4]} c="#ff7aa8" />
      <Sign p={[0, 3.9, 0.2]} w={2.6} h={0.6} text="ICE CREAM" bg="#ffd23f" fg="#c8202a" />
      <group position={[1.9, 4.5, 0.3]}><mesh rotation={[Math.PI, 0, 0]} position={[0, -0.5, 0]}><coneGeometry args={[0.38, 1.2, 14]} /><meshStandardMaterial color="#d9a35a" /></mesh>
        <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.45, 16, 12]} /><meshStandardMaterial color="#ffb6d0" /></mesh></group>
    </group>
    {/* bench */}
    <group position={[4.6, 0, 0.6]} rotation={[0, -Math.PI / 2, 0]}><B p={[0, 0.85, 0]} s={[2.6, 0.12, 0.8]} c="#a8724a" /><B p={[0, 1.45, -0.38]} s={[2.6, 0.7, 0.1]} c="#a8724a" />
      {[-1.1, 1.1].map((x) => <B key={x} p={[x, 0.42, 0]} s={[0.12, 0.84, 0.7]} c="#4a4f57" />)}</group>
    {/* picnic table */}
    <group position={TABLE}><B p={[0, 1.5, 0]} s={[3.6, 0.12, 1.4]} c="#b98a5e" />
      {[-1.3, 1.3].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.14, 1.5, 1.2]} c="#8b5a32" />)}
      {[-1, 1].map((zs) => <B key={zs} p={[0, 0.88, zs * 1.2]} s={[3.6, 0.1, 0.45]} c="#b98a5e" />)}
      <Cyl p={[0.9, 1.62, 0.1]} r1={0.22} r2={0.16} h={0.18} c="#ff7aa8" /><Cyl p={[-0.8, 1.62, -0.2]} r1={0.22} r2={0.16} h={0.18} c="#9fd0ff" /></group>
    {/* heat shimmer sparkles */}
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-6 + i * 1.3, 0.6 + ((f * 0.02 + i * 0.37) % 1) * 2.4, 2 - (i % 3)]}><sphereGeometry args={[0.03, 6, 5]} /><meshBasicMaterial color="#fffbe0" transparent opacity={0.5} /></mesh>)}
    {children}
  </group>; };

/** melted ice cream on the shirt: pink blob that spreads (at = start frame); p = chest position */
export const Stain: React.FC<{ s: number; p: V3; at?: number; rot?: number }> = ({ s, p, at = -999, rot = 0 }) => { const f = useCurrentFrame() + s; const k = Math.max(0, Math.min(1, (f - at) / 16)); if (k <= 0) return null;
  return <group position={p} rotation={[0, rot, 0]} scale={(0.3 + 0.7 * k) * 0.55}>
    {[[0, 0, 0.28], [0.18, -0.12, 0.2], [-0.16, -0.08, 0.2], [0.05, -0.3, 0.16], [-0.08, 0.14, 0.17], [0.12, -0.48, 0.09]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]} scale={[1, 1, 0.25]}><sphereGeometry args={[r, 14, 10]} /><meshStandardMaterial color="#ffb6d0" roughness={0.3} /></mesh>)}
  </group>; };

/** side view of a head: face on the right (+x). cold 0..1 frosts the roof of the mouth; vessels 0..1 pulses them;
 *  nerve 0..1 lights the nerve from the roof of the mouth up to the forehead; alarm 0..1 flashes the brain; target 0..1
 *  rings the spot behind the eyes; tongue 0..1 raises the tongue to the roof; front 0..1 places a scoop behind the teeth */
export const HeadDiagram: React.FC<{ s: number; cold?: number; vessels?: number; nerve?: number; alarm?: number; target?: number; tongue?: number; front?: number }> = ({ s, cold = 0, vessels = 0, nerve = 0, alarm = 0, target = 0, tongue = 0, front = 0 }) => {
  const f = useCurrentFrame() + s;
  const nerveCurve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(0.9, -0.55, 0.3), new THREE.Vector3(0.6, -0.1, 0.3), new THREE.Vector3(0.8, 0.5, 0.3), new THREE.Vector3(1.35, 1.0, 0.3)]), []);
  const nerveGeo = useMemo(() => new THREE.TubeGeometry(nerveCurve, 40, 0.05, 8, false), [nerveCurve]);
  const pts = useMemo(() => nerveCurve.getPoints(40), [nerveCurve]);
  const pulse = 1 + 0.35 * vessels * Math.abs(Math.sin(f * 0.35));
  const lit = Math.min(1, nerve); const spark = pts[Math.min(40, Math.floor(((f * 0.9) % 30) / 30 * 40))];
  return <group>
    <color attach="background" args={["#1a2a44"]} />
    <mesh position={[0, 0, -2]}><planeGeometry args={[40, 40]} /><meshBasicMaterial color="#1a2a44" /></mesh>
    <hemisphereLight args={["#ffffff", "#8899aa", 1.6]} /><directionalLight position={[2, 4, 8]} intensity={1.6} />
    {/* head silhouette */}
    <mesh position={[0, 0.5, -0.2]} scale={[1.5, 1.7, 0.2]}><sphereGeometry args={[1, 36, 24]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>
    <mesh position={[1.45, 0.1, -0.15]} scale={[0.25, 0.3, 0.2]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#f7caa4" roughness={0.7} /></mesh>
    <mesh position={[0.9, -1.05, -0.2]} scale={[0.75, 0.55, 0.2]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#ffd9b8" roughness={0.7} /></mesh>
    <mesh position={[-0.4, -1.5, -0.25]} scale={[0.55, 0.7, 0.2]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#f7caa4" roughness={0.7} /></mesh>
    {/* eye */}
    <mesh position={[1.05, 0.55, 0.05]} scale={[0.2, 0.14, 0.05]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[1.16, 0.55, 0.09]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#1a1a1a" /></mesh>
    {/* brain */}
    <mesh position={[-0.25, 1.15, 0.0]} scale={[1.0, 0.75, 0.1]}><sphereGeometry args={[1, 28, 18]} /><meshStandardMaterial color={alarm > 0.01 && Math.sin(f * 0.9) > 0 ? "#ff5a5a" : "#f4a6b8"} emissive="#ff3030" emissiveIntensity={alarm * (0.5 + 0.5 * Math.sin(f * 0.9))} /></mesh>
    {/* mouth cavity, palate (roof), tongue, teeth */}
    <mesh position={[0.8, -0.75, -0.05]} scale={[0.62, 0.26, 0.05]}><sphereGeometry args={[1, 24, 14]} /><meshStandardMaterial color="#5a1a24" /></mesh>
    <mesh position={[0.78, -0.55, 0.02]} rotation={[0, 0, 0.05]} scale={[0.62, 0.07, 0.05]}><sphereGeometry args={[1, 20, 10]} /><meshStandardMaterial color={new THREE.Color("#e98a9a").lerp(new THREE.Color("#bfe6ff"), cold)} emissive="#9fd8ff" emissiveIntensity={cold * 0.6} /></mesh>
    {cold > 0.05 && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0.35 + i * 0.16, -0.5 + 0.03 * Math.sin(i * 2 + f * 0.1), 0.08]} scale={cold}><octahedronGeometry args={[0.05, 0]} /><meshBasicMaterial color="#e8f8ff" /></mesh>)}
    <mesh position={[0.75, -0.86 + 0.24 * tongue, 0.06]} scale={[0.5, 0.11, 0.05]}><sphereGeometry args={[1, 20, 10]} /><meshStandardMaterial color="#e06a80" /></mesh>
    {[0, 1, 2].map((i) => <B key={i} p={[1.3 - i * 0.02, -0.62, 0.1]} s={[0.09, 0.11, 0.02]} c="#ffffff" cast={false} />)}
    {front > 0.01 && <mesh position={[1.18, -0.75, 0.12]} scale={front}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#ffb6d0" /></mesh>}
    {/* blood vessels along the roof of the mouth */}
    {[0, 1].map((r) => <mesh key={r} position={[0.75, -0.47 + r * 0.06, 0.1]} scale={[1, pulse, 1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 1.0, 8]} /><meshStandardMaterial color="#d4202a" emissive="#ff3030" emissiveIntensity={0.3 * vessels} /></mesh>)}
    {/* the nerve up to the forehead */}
    <mesh geometry={nerveGeo}><meshStandardMaterial color={lit > 0.01 ? "#ffd23f" : "#d9c27a"} emissive="#ffd23f" emissiveIntensity={lit * 1.2} /></mesh>
    {lit > 0.01 && <mesh position={spark}><sphereGeometry args={[0.1, 10, 8]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>}
    {target > 0.01 && <mesh position={[1.25, 0.8, 0.3]} scale={target * (1 + 0.12 * Math.sin(f * 0.5))}><ringGeometry args={[0.2, 0.27, 32]} /><meshBasicMaterial color="#e5484d" toneMapped={false} /></mesh>}
  </group>; };

/** a grumpy cartoon ice cream (the villain). punch = frame a boxing glove jabs toward the camera; mood angry | smug */
export const ConeGuy: React.FC<{ s: number; punch?: number; mood?: "angry" | "smug" }> = ({ s, punch, mood = "angry" }) => { const f = useCurrentFrame() + s; const bob = 0.06 * Math.sin(f * 0.2);
  const jab = punch !== undefined && f >= punch ? Math.abs(Math.sin((f - punch) * 0.35)) : 0;
  return <group>
    <color attach="background" args={["#bfe6ff"]} /><mesh position={[0, 0, -4]}><planeGeometry args={[40, 40]} /><meshBasicMaterial color="#bfe6ff" /></mesh>
    <hemisphereLight args={["#ffffff", "#8090a0", 1.2]} /><pointLight position={[2, 3, 6]} intensity={18} distance={16} />
    <group position={[0, -0.2 + bob, 0]}>
      <mesh position={[0, -1.3, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.9, 2.6, 24]} /><meshStandardMaterial color="#d9a35a" roughness={0.8} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, -0.5 - i * 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.82 - i * 0.15, 0.025, 6, 24]} /><meshStandardMaterial color="#b9843a" /></mesh>)}
      <mesh position={[0, 0.35, 0]}><sphereGeometry args={[1.05, 28, 22]} /><meshStandardMaterial color="#ffb6d0" roughness={0.45} /></mesh>
      <mesh position={[0, 1.2, 0]}><sphereGeometry args={[0.8, 24, 18]} /><meshStandardMaterial color="#fff4e6" roughness={0.45} /></mesh>
      <mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.22, 14, 10]} /><meshStandardMaterial color="#d4202a" roughness={0.3} /></mesh>
      {[-0.35, 0.35].map((x) => <group key={x} position={[x, 0.55, 0.95]}><mesh><sphereGeometry args={[0.18, 14, 10]} /><meshStandardMaterial color="#ffffff" /></mesh><mesh position={[0, -0.02, 0.14]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#111" /></mesh>
        <B p={[0, 0.27, 0.05]} s={[0.36, 0.07, 0.06]} r={[0, 0, mood === "angry" ? (x < 0 ? -0.5 : 0.5) : (x < 0 ? 0.25 : -0.25)]} c="#5a2a3a" cast={false} /></group>)}
      <mesh position={[0, 0.05, 1.0]} rotation={[0, 0, mood === "smug" ? Math.PI : 0]}><torusGeometry args={[0.22, 0.04, 6, 16, Math.PI]} /><meshBasicMaterial color="#5a2a3a" /></mesh>
      {/* drips */}
      {[-0.7, 0.2, 0.8].map((x, i) => <mesh key={i} position={[x, -0.55 - 0.08 * Math.abs(Math.sin(f * 0.1 + i)), 0.55]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#ffb6d0" /></mesh>)}
      {punch !== undefined && <group position={[1.1, 0.2, 0.3 + jab * 2.2]}><mesh><sphereGeometry args={[0.38, 16, 12]} /><meshStandardMaterial color="#e5484d" roughness={0.3} /></mesh><Cyl p={[0, 0, -0.45]} r1={0.2} h={0.4} c="#f4f1ea" rot={[Math.PI / 2, 0, 0]} /></group>}
    </group>
  </group>; };

/** big close-up of the ice cream for the bite: at = frame the top scoop loses a chunk */
export const BiteCone: React.FC<{ s: number; at: number }> = ({ s, at }) => { const f = useCurrentFrame() + s; const b = Math.max(0, Math.min(1, (f - at) / 4)); const t = (f - at) / 14;
  return <group>
    <Dome top="#4a9ae6" hor="#dff0ff" /><hemisphereLight args={["#ffffff", "#6a8a40", 1.2]} /><directionalLight position={[4, 6, 8]} intensity={2.2} />
    <mesh position={[0, -2, -6]}><planeGeometry args={[40, 8]} /><meshStandardMaterial color="#7cbf52" /></mesh>
    <group position={[0, -0.4, 0]} rotation={[0, 0, -0.08]}>
      <mesh position={[0, -1.1, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.55, 1.9, 24]} /><meshStandardMaterial color="#d9a35a" roughness={0.8} /></mesh>
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0, -0.45 - i * 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5 - i * 0.11, 0.018, 6, 24]} /><meshStandardMaterial color="#b9843a" /></mesh>)}
      <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.66, 28, 20]} /><meshStandardMaterial color="#ffb6d0" roughness={0.45} /></mesh>
      <mesh position={[0, 0.85, 0]} scale={[1, 1 - 0.35 * b, 1]}><sphereGeometry args={[0.55, 28, 20]} /><meshStandardMaterial color="#fff4e6" roughness={0.45} /></mesh>
      {b > 0 && [[-0.18, 1.08], [0.1, 1.12], [0.32, 1.0]].map(([x, y], i) => <mesh key={i} position={[x, y - 0.1 * b, 0.45]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#4a9ae6" transparent opacity={0} /></mesh>)}
      {b <= 0 && <mesh position={[0, 1.45, 0]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#d4202a" roughness={0.3} /></mesh>}
      {t > 0 && t < 1.5 && Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.8) * t * 0.9, 1.1 + t * 0.6 - t * t * 0.9, Math.sin(i * 0.8) * 0.4 + 0.5]}><sphereGeometry args={[0.05, 6, 5]} /><meshStandardMaterial color={i % 2 ? "#fff4e6" : "#ffb6d0"} /></mesh>)}
    </group></group>; };
