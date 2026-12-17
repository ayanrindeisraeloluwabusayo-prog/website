// Sets for the owner's "How to Escape Your Neighbour's Generator Noise" Short.
import React from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { softTex } from "./caveSets";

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
