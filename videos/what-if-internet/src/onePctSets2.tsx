// Extra props for the owner's v2 script of the 1% Short: generator, confetti, price board.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { softTex, MorningSky } from "./caveSets";
import { NgHouse, HC } from "./onePctSets";

type V3 = [number, number, number];

/** "I better pass my neighbour" style petrol generator: frame, yellow tank, engine, exhaust. on: shakes and smokes */
export const Generator: React.FC<{ p: V3; rot?: number; on?: boolean; k?: number; s?: number }> = ({ p, rot = 0, on, k = 1, s = 0 }) => {
  const f = useCurrentFrame() + s; const j = on ? 0.012 * Math.sin(f * 3.1) : 0;
  return <group position={[p[0] + j, p[1] + Math.abs(j), p[2]]} rotation={[0, rot, 0]} scale={k}>
    {[[-0.75, -0.5], [0.75, -0.5], [-0.75, 0.5], [0.75, 0.5]].map(([x, z], i) => <Cyl key={i} p={[x, 0.75, z]} r1={0.05} h={1.5} c="#1b1c20" />)}
    {[0.05, 1.5].map((y) => [-0.5, 0.5].map((z) => <B key={`${y}${z}`} p={[0, y, z]} s={[1.6, 0.08, 0.08]} c="#1b1c20" />))}
    <B p={[0, 1.25, 0]} s={[1.2, 0.45, 0.8]} c="#e8c020" rough={0.4} />
    <Cyl p={[0.35, 1.52, 0]} r1={0.12} h={0.1} c="#222" />
    <B p={[-0.2, 0.6, 0]} s={[0.9, 0.7, 0.7]} c="#c8352b" rough={0.5} />
    <B p={[0.55, 0.55, 0.0]} s={[0.35, 0.4, 0.5]} c="#3a3e46" metal={0.5} />
    <Cyl p={[-0.75, 0.6, 0.2]} r1={0.12} h={0.35} c="#8a8f96" rot={[0, 0, Math.PI / 2]} />
    <Sign p={[-0.2, 0.62, 0.36]} w={0.85} h={0.2} text="I PASS MY NEIGHBOUR" bg="#c8352b" size={0.42} e={0.1} />
    {on && Array.from({ length: 5 }, (_, i) => { const t = ((f * 0.04 + i / 5) % 1); return <sprite key={i} position={[-0.95 - t * 0.8, 0.7 + t * 1.6, 0.2]} scale={[0.4 + t, 0.4 + t, 1]}>
      <spriteMaterial map={softTex()} color="#8a8a90" transparent opacity={0.45 * (1 - t)} depthWrite={false} /></sprite>; })}
  </group>; };

/** confetti falling from the ceiling (starts at frame `at`, local to the shot) */
export const Confetti: React.FC<{ s: number; at: number; c: V3; area?: number; h?: number; n?: number; cols?: string[]; size?: number }> = ({ s, at, c, area = 5, h = 6.2, n = 160, cols, size = 1 }) => {
  const f = useCurrentFrame() + s - at; const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: ((i * 7.31) % 1 - 0.5) * area * 2, z: ((i * 3.77) % 1 - 0.5) * area * 1.4, v: 0.06 + ((i * 1.93) % 1) * 0.05, d: (i * 11) % 9,
    col: (cols ?? ["#ffd23f", "#ff4d6d", "#3ddc84", "#4dabff", "#ffffff", "#b06bff"])[i % (cols?.length ?? 6)] })), [n, area, cols]);
  if (f < 0) return null;
  return <group position={c}>{bits.map((b, i) => { const t = Math.max(0, f - b.d); const y = h - Math.min(h - 0.03, t * t * 0.0015 + t * b.v * 0.6);
    return <mesh key={i} position={[b.x + 0.15 * Math.sin(t * 0.2 + i), y, b.z]} rotation={[t * 0.3 + i, t * 0.2, i]}><planeGeometry args={[0.09 * size, 0.05 * size]} /><meshBasicMaterial color={b.col} side={2} /></mesh>; })}</group>; };

/** price board on a repair stall */
export const PriceBoard: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#5a4030" />
  <Sign p={[0, 2.6, 0.05]} w={2.4} h={0.6} text="PHONE REPAIRS" bg="#1e6bb8" size={0.5} />
  <Sign p={[0, 1.95, 0.05]} w={2.4} h={0.6} text="SCREEN  ₦₦" bg="#f4efe2" fg="#1b1b1b" size={0.45} e={0.05} />
  <Sign p={[0, 1.3, 0.05]} w={2.4} h={0.6} text="BATTERY  ₦₦₦₦₦₦" bg="#f4efe2" fg="#c8352b" size={0.45} e={0.05} />
</group>;

// ---------------- Aj's compound (day): house, fence and gate, charging table, generators ----------------
/** generator spots, in the order they arrive (the first ones line up by the house, then they fill the whole yard) */
export const GEN_SPOTS: V3[] = (() => { const a: V3[] = [[4.2, 0, -3.2], [6.4, 0, -3.2], [8.6, 0, -3.2]];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) { const p: V3 = [-9 + k * 2.25, 0, -1.2 + r * 1.9]; if (!a.some((q) => Math.abs(q[0] - p[0]) < 1 && Math.abs(q[2] - p[2]) < 1)) a.push(p); }
  a.push([-8.6, 0, -3.2], [-6.4, 0, -3.2]); return a; })();
const Phonelet: React.FC<{ p: V3; on: number; i: number }> = ({ p, on, i }) => <group position={p} rotation={[-Math.PI / 2, 0, (i % 3 - 1) * 0.2]}>
  <mesh castShadow><boxGeometry args={[0.2, 0.42, 0.03]} /><meshStandardMaterial color="#111318" roughness={0.3} /></mesh>
  <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.18, 0.38]} /><meshBasicMaterial color={on ? ["#9fd8ff", "#c9ffd8", "#fff1b0"][i % 3] : "#14161c"} toneMapped={false} /></mesh></group>;
export const ChargeTable: React.FC<{ p: V3; n?: number; sign?: string }> = ({ p, n = 24, sign = "CHARGING STATION" }) => <group position={p}>
  <B p={[0, 1.3, 0]} s={[6, 0.12, 1.6]} c="#8a6a4a" />{[[-2.8, -0.7], [2.8, -0.7], [-2.8, 0.7], [2.8, 0.7]].map(([a, b], i) => <B key={i} p={[a, 0.65, b]} s={[0.1, 1.3, 0.1]} c="#5a4030" />)}
  {[-1.8, 0, 1.8].map((x) => <B key={x} p={[x, 1.42, -0.5]} s={[1.2, 0.1, 0.25]} c="#f2f2ec" />)}
  {Array.from({ length: n }, (_, i) => <Phonelet key={i} i={i} p={[-2.6 + (i % 12) * 0.47, 1.39, 0.05 + Math.floor(i / 12) * 0.55]} on={1} />)}
  <Sign p={[0, 2.6, -2.0]} w={4.4} h={0.8} text={sign} bg="#1f8a4a" fg="#ffffff" size={0.5} />
  <B p={[-2.2, 1.3, -2.0]} s={[0.08, 2.6, 0.08]} c="#5a4030" /><B p={[2.2, 1.3, -2.0]} s={[0.08, 2.6, 0.08]} c="#5a4030" />
</group>;
export const Compound: React.FC<{ gens?: number; table?: boolean; sign?: string; tableSign?: string; morning?: boolean; s?: number; estate?: boolean }> = ({ gens = 1, table = true, sign, tableSign, morning, s = 0, estate }) => <group>
  <MorningSky />
  <fog attach="fog" args={[morning ? "#f6d9b0" : "#f2dcb5", 40, 150]} />
  <hemisphereLight args={morning ? ["#ffe6c8", "#6b4b33", 1.1] : ["#fff1dc", "#7a5a3a", 1.25]} />
  <directionalLight position={morning ? [-40, 14, 20] : [-24, 34, 22]} intensity={morning ? 2.6 : 3.0} color={morning ? "#ffc890" : "#ffe0ad"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-far={120} shadow-bias={-0.0005} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#b0784a" roughness={1} /></mesh>
  <B p={[0, 0.01, 1.2]} s={[22, 0.03, 12.5]} c="#9a9a92" rough={0.95} cast={false} />
  <B p={[0, 0, 12]} s={[200, 0.04, 7]} c="#55575c" rough={0.9} cast={false} />
  <NgHouse x={0} z={-8.5} lit={0} c="#e6d3b3" />
  {[-15, 15].map((x, i) => <NgHouse key={x} x={x} z={-8.5} lit={0} c={HC[i + 2]} />)}
  {/* fence with an open gate */}
  {[-1, 1].map((k) => <B key={k} p={[k * 6.75, 1.0, 7.4]} s={[8.5, 2.0, 0.25]} c="#d9d2c4" />)}
  {[-1, 1].map((k) => <B key={"s" + k} p={[k * 11, 1.0, 0]} s={[0.25, 2.0, 15]} c="#d9d2c4" />)}
  {[-1, 1].map((k) => <B key={"g" + k} p={[k * 2.6, 1.2, 7.4]} s={[0.4, 2.4, 0.4]} c="#7a8088" />)}
  {sign && <Sign p={[0, 3.2, 7.4]} w={7.5} h={1.0} text={sign} bg="#111318" fg="#ffd23f" size={0.5} e={0.3} />}
  {table && <ChargeTable p={[-5.4, 0, 3.2]} sign={tableSign} />}
  {Array.from({ length: Math.min(gens, GEN_SPOTS.length) }, (_, i) => <Generator key={i} p={GEN_SPOTS[i]} rot={0.2 + (i % 3) * 0.15} on s={s + i * 7} />)}
  {estate && <>{[-9.6, 9.6].map((x) => <group key={x}><Cyl p={[x, 4, -5.2]} r1={0.5} h={8} c="#8a8f96" /><Cyl p={[x, 8.2, -5.2]} r1={0.6} h={0.4} c="#c8352b" /></group>)}
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-8 + i * 3.2, 2.3, -0.2 + (i % 2) * 2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 3.2, 6]} /><meshStandardMaterial color="#111" /></mesh>)}</>}
</group>;
/** the official's black car */
export const Jeep: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.3, 0]} s={[2.6, 1.6, 5.2]} c="#111318" rough={0.25} metal={0.4} /><B p={[0, 2.5, -0.3]} s={[2.4, 1.0, 3.4]} c="#111318" rough={0.25} metal={0.4} />
  <B p={[0, 2.5, 1.42]} s={[2.2, 0.8, 0.04]} c="#26303a" rough={0.1} />{[-1, 1].map((k) => <B key={k} p={[k * 1.21, 2.5, -0.3]} s={[0.02, 0.7, 3.0]} c="#26303a" rough={0.1} />)}
  {[[-1.2, 1.7], [1.2, 1.7], [-1.2, -1.7], [1.2, -1.7]].map(([x, z], i) => <Cyl key={i} p={[x, 0.55, z]} r1={0.55} h={0.4} c="#15161a" rot={[0, 0, Math.PI / 2]} />)}
  {[-0.8, 0.8].map((x) => <B key={x} p={[x, 1.4, 2.61]} s={[0.5, 0.2, 0.04]} c="#fff6dc" e={0.4} />)}
  <B p={[0, 0.9, 2.62]} s={[1.0, 0.3, 0.03]} c="#008751" /></group>;
/** "ELECTRICITY GENERATED" bar chart on the Ministry's screen */
export const PowerChart: React.FC<{ p: V3; t: number }> = ({ p, t }) => <group position={p}>
  <B p={[0, 2.6, 0]} s={[7.2, 4.6, 0.12]} c="#0d1426" />
  <Sign p={[0, 4.5, 0.07]} w={6.4} h={0.55} text="ELECTRICITY GENERATED" bg="#0d1426" fg="#ffffff" size={0.55} e={0.4} />
  <B p={[-1.5, 0.8 + 1.65 * t, 0.12]} s={[1.6, Math.max(0.02, 3.3 * t), 0.1]} c="#ffd23f" e={0.5} />
  <B p={[1.5, 0.8 + 0.05 * t, 0.12]} s={[1.6, Math.max(0.02, 0.1 * t), 0.1]} c="#7fb3a6" e={0.3} />
  <Sign p={[-1.5, 0.55, 0.08]} w={2.2} h={0.4} text="ONE MAN (AJ)" bg="#0d1426" fg="#ffd23f" size={0.5} e={0.4} />
  <Sign p={[1.5, 0.55, 0.08]} w={2.4} h={0.4} text="LOCAL GOVERNMENT" bg="#0d1426" fg="#cfe0d8" size={0.42} e={0.4} />
</group>;
