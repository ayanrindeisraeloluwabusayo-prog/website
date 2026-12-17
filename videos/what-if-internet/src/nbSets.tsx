// Sets for the owner's "How to Escape Your Neighbour's Generator Noise" Short.
import React from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { softTex, MorningSky, Boulder } from "./caveSets";
import { NgHouse, HC } from "./onePctSets";
import { Generator } from "./onePctSets2";

type V3 = [number, number, number];
/** the rich neighbour's two-storey house: lit windows, balcony, gold gate, big car */
export const Mansion: React.FC<{ x: number; z: number }> = ({ x, z }) => <group position={[x, 0, z]}>
  <B p={[0, 4.4, 0]} s={[10.4, 8.8, 7.4]} c="#f2ead8" />
  <B p={[0, 8.95, 0]} s={[11, 0.3, 8]} c="#8a5a3a" />
  <B p={[0, 4.5, 3.9]} s={[10.6, 0.25, 1.4]} c="#d9cfbd" />{Array.from({ length: 9 }, (_, i) => <B key={i} p={[-4.8 + i * 1.2, 5.2, 4.55]} s={[0.08, 1.2, 0.08]} c="#c9a24a" />)}
  <B p={[0, 5.8, 4.55]} s={[10.6, 0.1, 0.1]} c="#c9a24a" />
  {[-3.2, 0, 3.2].map((wx) => [2.2, 6.6].map((wy) => <mesh key={`${wx}${wy}`} position={[wx, wy, 3.72]}><planeGeometry args={[2, 1.8]} /><meshStandardMaterial color="#ffe3a0" emissive="#ffc060" emissiveIntensity={1.6} toneMapped={false} /></mesh>))}
  <pointLight position={[0, 4, 7]} intensity={45} distance={22} decay={1.4} color="#ffc878" />
  {[-1, 1].map((k) => <B key={k} p={[k * 2.6, 1.3, 6.3]} s={[0.5, 2.6, 0.5]} c="#c9a24a" metal={0.6} />)}
  {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[-2.0 + i * 0.5, 1.1, 6.3]} r1={0.04} h={2.2} c="#d8b45a" />)}
  {[-1, 1].map((k) => <B key={"f" + k} p={[k * 4.4, 0.9, 6.3]} s={[3.2, 1.8, 0.25]} c="#e9e2d2" />)}
  <group position={[3.2, 0, 4.9]} rotation={[0, Math.PI / 2, 0]}>
    <B p={[0, 0.8, 0]} s={[2.0, 0.9, 4.4]} c="#111318" metal={0.5} rough={0.25} /><B p={[0, 1.5, -0.2]} s={[1.8, 0.6, 2.4]} c="#26303a" rough={0.1} />
    {[[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]].map(([a, b], i) => <Cyl key={i} p={[a, 0.4, b]} r1={0.4} h={0.3} c="#15161a" rot={[0, 0, Math.PI / 2]} />)}</group>
</group>;
/** sweat drops falling from a head */
export const Sweat: React.FC<{ p: V3; s?: number; n?: number }> = ({ p, s = 0, n = 7 }) => { const f = useCurrentFrame() + s;
  return <group position={p}>{Array.from({ length: n }, (_, i) => { const t = ((f * 0.05 + i / n) % 1); const a = i * 2.3;
    return <mesh key={i} position={[Math.cos(a) * 0.32, 0.1 - t * 1.1, Math.sin(a) * 0.32]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color="#8fd0ff" roughness={0.05} transparent opacity={0.85 * (1 - t * 0.6)} /></mesh>; })}</group>; };
/** heat haze: faint warm blobs drifting up (melting at room temperature) */
export const Heat: React.FC<{ c: V3; s?: number }> = ({ c, s = 0 }) => { const f = useCurrentFrame() + s;
  return <group position={c}>{Array.from({ length: 8 }, (_, i) => { const t = ((f * 0.012 + i / 8) % 1);
    return <sprite key={i} position={[Math.sin(i * 2.1) * 2, t * 4, Math.cos(i * 1.3) * 1.5]} scale={[1.4, 1.4, 1]}><spriteMaterial map={softTex()} color="#ff8a3a" transparent opacity={0.16 * Math.sin(t * Math.PI)} depthWrite={false} /></sprite>; })}</group>; };
export { Sign };

// ---------------- the rest of the escape ----------------
/** a tiny tiled toilet with a small high window */
export const Toilet: React.FC = () => <group>
  <color attach="background" args={["#05070c"]} />
  <hemisphereLight args={["#8a9cd8", "#222638", 1.4]} /><pointLight position={[0, 3.6, 1.6]} intensity={6} distance={8} color="#9fb8ff" />
  <B p={[0, -0.05, 0]} s={[6, 0.1, 6]} c="#cfd8e0" />
  {Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => <B key={`${i}${j}`} p={[-2.5 + i, 0.003, -2.5 + j]} s={[0.96, 0.005, 0.96]} c={(i + j) % 2 ? "#b8c6d2" : "#dbe4ec"} cast={false} />))}
  <B p={[0, 2.6, -2.5]} s={[6, 5.2, 0.2]} c="#9fc0d6" /><B p={[-2.5, 2.6, 0]} s={[0.2, 5.2, 6]} c="#a9c8dc" /><B p={[2.5, 2.6, 0]} s={[0.2, 5.2, 6]} c="#a9c8dc" />
  <mesh position={[1.2, 4.2, -2.38]}><planeGeometry args={[0.9, 0.5]} /><meshBasicMaterial color="#0a0e18" /></mesh>
  {/* toilet */}
  <B p={[0, 0.45, -1.6]} s={[0.7, 0.9, 0.8]} c="#f4f4f2" /><B p={[0, 1.2, -2.25]} s={[0.9, 0.9, 0.3]} c="#f4f4f2" />
  <mesh position={[0, 0.93, -1.45]}><cylinderGeometry args={[0.45, 0.42, 0.08, 20]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
  <Cyl p={[-1.6, 1.4, -2.3]} r1={0.25} h={0.3} c="#f4f4f2" rot={[Math.PI / 2, 0, 0]} />
  <B p={[2.0, 0.4, -1.8]} s={[0.6, 0.8, 0.6]} c="#2f6fa8" />
</group>;
/** a round mud hut with a thatched roof */
const Hut: React.FC<{ p: V3; k?: number; gen?: boolean; s?: number }> = ({ p, k = 1 }) => <group position={p} scale={k}>
  <Cyl p={[0, 1.4, 0]} r1={2.2} h={2.8} c="#b07a4a" seg={16} />
  <mesh position={[0, 3.6, 0]} castShadow><coneGeometry args={[2.9, 2.2, 16]} /><meshStandardMaterial color="#c9a15a" roughness={1} flatShading /></mesh>
  <B p={[0, 1.0, 2.15]} s={[0.9, 2.0, 0.1]} c="#5a3a22" /></group>;
const Palm: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const f = useCurrentFrame();
  return <group position={p} scale={k}><Cyl p={[0, 2.5, 0]} r1={0.16} r2={0.24} h={5} c="#8a6a44" />
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 5.0, 0]} rotation={[0.9 + 0.05 * Math.sin(f * 0.05 + i), i * 0.9, 0]}><boxGeometry args={[0.5, 0.05, 2.6]} /><meshStandardMaterial color="#3f8a3a" /></mesh>)}</group>; };
/** the quiet village (day). grow 0..1 turns it into roads, shops and a big estate; gens: generators by the new houses */
export const Village: React.FC<{ grow?: number; gens?: boolean; s?: number; children?: React.ReactNode }> = ({ grow = 0, gens, s = 0, children }) => <group>
  <MorningSky /><fog attach="fog" args={["#f2e2c0", 50, 200]} />
  <hemisphereLight args={["#fff1dc", "#6b5a3a", 1.3]} />
  <directionalLight position={[-30, 30, 25]} intensity={3.0} color="#ffe0ad" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={150} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#9a8a4a" roughness={1} /></mesh>
  {grow < 0.3 && [[-8, -8], [7, -10], [-14, 2], [13, 0], [0, -16], [-4, 8], [9, 10]].map(([x, z], i) => <Hut key={i} p={[x, 0, z]} k={0.9 + (i % 3) * 0.12} />)}
  {[[-11, -3], [4, -4], [16, -12], [-18, -14], [2, 6], [-9, 12], [17, 8]].map(([x, z], i) => <Palm key={i} p={[x, 0, z]} k={1 + (i % 2) * 0.3} />)}
  {grow > 0 && <>
    <B p={[0, 0.02, 2]} s={[200 * Math.min(1, grow * 3), 0.04, 6]} c="#4a4d53" cast={false} />
    {Array.from({ length: 8 }, (_, i) => { const t = Math.min(1, Math.max(0, grow * 8 - i * 0.6)); const x = -28 + i * 8;
      return <group key={i} position={[x, 0, -8]} scale={[1, Math.max(0.001, t), 1]}><NgHouse x={0} z={0} lit={0} c={HC[i % 7]} /></group>; })}
    {Array.from({ length: 4 }, (_, i) => { const t = Math.min(1, Math.max(0, grow * 6 - 2 - i * 0.5)); return <group key={"t" + i} position={[-15 + i * 10, 0, -26]} scale={[1, Math.max(0.001, t), 1]}>
      <B p={[0, 7, 0]} s={[7, 14, 7]} c="#d2d8e6" />{Array.from({ length: 5 }, (_, r) => <B key={r} p={[0, 2 + r * 2.6, 3.52]} s={[5.6, 1.2, 0.05]} c="#8fb8d8" />)}</group>; })}
    {Array.from({ length: 5 }, (_, i) => { const t = Math.min(1, Math.max(0, grow * 7 - 3 - i * 0.4)); return <group key={"s" + i} position={[-16 + i * 8, 0, 11]} rotation={[0, Math.PI, 0]} scale={[1, Math.max(0.001, t), 1]}>
      <B p={[0, 2.2, 0]} s={[6.4, 4.4, 4]} c={["#c8352b", "#1e6bb8", "#1f8a4a", "#e0a020", "#8e44ad"][i]} /><B p={[0, 1.6, 2.02]} s={[4.6, 2.6, 0.05]} c="#ffe7a8" /></group>; })}
  </>}
  {gens && Array.from({ length: 8 }, (_, i) => <group key={"g" + i}><Generator p={[-28 + i * 8 + 2.6, 0, -4.4]} rot={0.3} on s={s + i * 5} /><SoundRingsLite p={[-28 + i * 8 + 2.6, 0, -4.4]} s={s + i * 9} /></group>)}
  {children}
</group>;
const SoundRingsLite: React.FC<{ p: V3; s?: number }> = ({ p, s = 0 }) => { const f = useCurrentFrame() + s;
  return <group position={p}>{[0, 1, 2].map((i) => { const t = ((f * 0.03 + i / 3) % 1); return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.4, 0]}><ringGeometry args={[0.6 + t * 6, 0.72 + t * 6, 36]} /><meshBasicMaterial color="#ffe08a" transparent opacity={0.5 * (1 - t)} depthWrite={false} side={2} toneMapped={false} /></mesh>; })}</group>; };
/** suya grill with meat on sticks, smoking */
export const Suya: React.FC<{ p: V3 }> = ({ p }) => { const f = useCurrentFrame();
  return <group position={p}><B p={[0, 1.0, 0]} s={[1.8, 0.12, 0.8]} c="#2a2a2e" metal={0.5} />{[[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]].map(([a, b], i) => <B key={i} p={[a, 0.5, b]} s={[0.06, 1.0, 0.06]} c="#2a2a2e" />)}
    <B p={[0, 1.08, 0]} s={[1.6, 0.04, 0.6]} c="#ff5a1f" e={1.2} />
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-0.6 + i * 0.24, 1.2, 0]}><Cyl p={[0, 0, 0]} r1={0.012} h={0.9} c="#d8c090" rot={[Math.PI / 2, 0, 0]} />{[-0.2, 0, 0.2].map((z) => <B key={z} p={[0, 0, z]} s={[0.1, 0.08, 0.14]} c="#7a3a1a" />)}</group>)}
    {Array.from({ length: 4 }, (_, i) => { const t = ((f * 0.03 + i / 4) % 1); return <sprite key={i} position={[0, 1.4 + t * 2, 0]} scale={[0.6 + t, 0.6 + t, 1]}><spriteMaterial map={softTex()} color="#d8d8d8" transparent opacity={0.35 * (1 - t)} depthWrite={false} /></sprite>; })}</group>; };
/** a farm: crop rows, a barn, and far away a neighbour's farmhouse with its own generator */
export const Farm: React.FC<{ s?: number }> = ({ s = 0 }) => <group>
  <MorningSky /><fog attach="fog" args={["#f2e2c0", 60, 220]} />
  <hemisphereLight args={["#fff1dc", "#6b5a3a", 1.3]} />
  <directionalLight position={[-30, 30, 25]} intensity={3.0} color="#ffe0ad" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={150} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#8a6a3a" roughness={1} /></mesh>
  {Array.from({ length: 12 }, (_, r) => Array.from({ length: 14 }, (_, k) => <mesh key={`${r}${k}`} position={[-13 + k * 2, 0.45, -4 - r * 1.6]} castShadow><coneGeometry args={[0.35, 0.9, 5]} /><meshStandardMaterial color={r % 3 ? "#4f9a46" : "#6aae4a"} flatShading /></mesh>))}
  <group position={[14, 0, -12]}><B p={[0, 2.6, 0]} s={[7, 5.2, 6]} c="#a8342a" /><mesh position={[0, 6.2, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[5.4, 2.4, 4]} /><meshStandardMaterial color="#5a2a22" /></mesh><B p={[0, 1.6, 3.02]} s={[2.4, 3.2, 0.05]} c="#f2ead8" /></group>
  <NgHouse x={-22} z={-30} lit={0} c="#e6d3b3" /><Generator p={[-17, 0, -26]} rot={0.4} on s={s} /><SoundRingsLite p={[-17, 0, -26]} s={s} />
</group>;
/** a lighthouse on a rock in the sea */
export const Lighthouse: React.FC<{ p: V3; beam?: boolean }> = ({ p, beam }) => { const f = useCurrentFrame();
  return <group position={p}>
    <Boulder p={[0, -1.5, 0]} s={[7, 4, 6]} seed={41} cols={["#4f4a40", "#6b6455"]} />
    {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[0, 1.2 + i * 2, 0]} r1={1.9 - i * 0.12} r2={2.0 - i * 0.12} h={2} c={i % 2 ? "#c8352b" : "#f4f0e6"} seg={20} />)}
    <Cyl p={[0, 13.3, 0]} r1={1.9} h={0.3} c="#2a2a2e" seg={20} />
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[Math.cos(i * 0.5236) * 1.8, 13.9, Math.sin(i * 0.5236) * 1.8]} s={[0.06, 0.9, 0.06]} c="#2a2a2e" />)}
    <Cyl p={[0, 14.3, 0]} r1={1.0} h={1.6} c="#fff4c0" seg={16} e={beam ? 1.5 : 0.2} />
    <mesh position={[0, 15.6, 0]}><coneGeometry args={[1.3, 1.2, 16]} /><meshStandardMaterial color="#c8352b" /></mesh>
    {beam && <group position={[0, 14.3, 0]} rotation={[0, f * 0.05, 0]}><mesh position={[10, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[2.2, 20, 16, 1, true]} /><meshBasicMaterial color="#fff6c8" transparent opacity={0.12} depthWrite={false} side={2} /></mesh></group>}
  </group>; };
