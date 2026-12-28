// Sets for the owner's "Here's How Your Body Is Secretly Trolling You" Short: a dark staircase in the house at night,
// and a small shop aisle with a ceiling speaker. Same scale as the other sets (Aj is about 3.4 tall).
import React from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";

type V3 = [number, number, number];
/** staircase going up toward -z: step i top at y = (i + 1) * RISE, front edge at z = -i * RUN */
export const RISE = 0.38, RUN = 0.62, STEPS = 9;
export const stepPos = (i: number, x = 0): V3 => [x, (i + 1) * RISE, -i * RUN - RUN / 2];
export const Stairs: React.FC<{ moon?: boolean }> = ({ moon = true }) => <group>
  <color attach="background" args={["#05070f"]} />
  <hemisphereLight args={["#8f9fd8", "#2a2a3a", 1.15]} />
  <pointLight position={[0.6, 6.2, -6.0]} intensity={14} distance={14} color="#b8c6ff" />
  <directionalLight position={[6, 9, 4]} intensity={0.9} color="#8fa6ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.002} />
  <pointLight position={[0, 2.2, 3]} intensity={10} distance={12} color="#ffcf8a" />
  <B p={[0, -0.05, 2]} s={[8, 0.1, 10]} c="#5a4232" />
  <B p={[0, (STEPS + 1) * RISE - 0.05, -STEPS * RUN - 3]} s={[8, 0.1, 6]} c="#5a4232" />
  {Array.from({ length: STEPS }, (_, i) => <group key={i}><B p={[0, (i + 1) * RISE / 2, -i * RUN - RUN / 2]} s={[3.2, (i + 1) * RISE, RUN]} c={i % 2 ? "#6e4f38" : "#755540"} />
    <B p={[0, (i + 1) * RISE + 0.02, -i * RUN - RUN / 2 + 0.05]} s={[2.4, 0.03, RUN - 0.1]} c="#7a2f2f" cast={false} /></group>)}
  <B p={[-1.75, 3.6, -2.5]} s={[0.3, 7.2, 16]} c="#3b4258" /><B p={[3.0, 3.6, -2.5]} s={[0.3, 7.2, 16]} c="#343a50" />
  {Array.from({ length: STEPS }, (_, i) => <Cyl key={i} p={[1.5, (i + 1) * RISE + 0.9, -i * RUN - RUN / 2]} r1={0.04} h={1.8} c="#4a2c18" />)}
  <mesh position={[1.5, 2.6, -2.5]} rotation={[Math.atan(RISE / RUN), 0, 0]}><boxGeometry args={[0.12, 0.12, STEPS * Math.hypot(RISE, RUN) + 0.6]} /><meshStandardMaterial color="#4a2c18" /></mesh>
  {moon && <><B p={[2.84, 4.6, -4.2]} s={[0.05, 1.6, 1.2]} c="#0d1430" /><mesh position={[2.8, 4.8, -4.0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.2, 14]} /><meshBasicMaterial color="#f4efd6" toneMapped={false} /></mesh></>}
  <B p={[-1.6, 2.6, 1.6]} s={[0.06, 0.9, 1.2]} c="#2a2a2e" />
</group>;

/** shop aisle: shelves of colourful boxes both sides, tiled floor, a ceiling speaker that pulses with music */
export const ShopAisle: React.FC<{ s?: number; music?: boolean }> = ({ s = 0, music = true }) => { const f = useCurrentFrame() + s; const k = music ? 1 + 0.06 * Math.max(0, Math.sin(f * 1.3)) : 1;
  const cols = ["#e2574c", "#3d6fb6", "#ffd23f", "#3f9a5a", "#ff7ae0", "#f08c2e", "#7a5af0"];
  return <group>
    <color attach="background" args={["#e8eef2"]} />
    <hemisphereLight args={["#ffffff", "#9aa0a8", 1.2]} />
    <pointLight position={[0, 6, 0]} intensity={20} distance={24} decay={1.2} color="#ffffff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    {Array.from({ length: 10 }, (_, i) => Array.from({ length: 16 }, (_, j) => <B key={`${i}-${j}`} p={[-4.5 + i, -0.05, -10 + j * 1.25]} s={[0.98, 0.1, 1.23]} c={(i + j) % 2 ? "#e9e7e1" : "#d8d4cc"} cast={false} />))}
    <B p={[0, 6.6, -1]} s={[12, 0.1, 22]} c="#f4f4f4" />
    {[-2.2, 2.2].map((z) => <B key={z} p={[0, 6.5, z]} s={[0.4, 0.06, 3.0]} c="#ffffff" e={0.9} cast={false} />)}
    {[-3.4, 3.4].map((x, side) => <group key={x} position={[x, 0, -1]}>
      <B p={[0, 2.4, 0]} s={[1.2, 4.8, 18]} c="#c9ced4" />
      {[0.6, 1.7, 2.8, 3.9].map((y, r) => <group key={r}><B p={[side ? -0.65 : 0.65, y, 0]} s={[0.12, 0.06, 18]} c="#9aa3ad" />
        {Array.from({ length: 22 }, (_, i) => <B key={i} p={[side ? -0.5 : 0.5, y + 0.38, -8.6 + i * 0.8]} s={[0.36, 0.68, 0.6]} c={cols[(i * 3 + r * 2 + side) % 7]} />)}</group>)}</group>)}
    <B p={[0, 3.3, -10.6]} s={[12, 6.6, 0.2]} c="#dfe6ea" />
    <Sign p={[0, 5.6, -9.0]} w={3.2} h={0.7} text="AISLE 4: SNACKS" bg="#1d4f91" e={0.3} />
    <group position={[0, 6.3, 0.5]} scale={[k, k, k]}><Cyl p={[0, 0, 0]} r1={0.45} h={0.25} c="#2a2a2e" /><Cyl p={[0, -0.14, 0]} r1={0.36} h={0.04} c="#555" /></group>
  </group>; };
