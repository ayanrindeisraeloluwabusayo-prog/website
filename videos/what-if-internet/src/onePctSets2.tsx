// Extra props for the owner's v2 script of the 1% Short: generator, confetti, price board.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { softTex } from "./caveSets";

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
export const Confetti: React.FC<{ s: number; at: number; c: V3; area?: number; h?: number; n?: number }> = ({ s, at, c, area = 5, h = 6.2, n = 160 }) => {
  const f = useCurrentFrame() + s - at; const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: ((i * 7.31) % 1 - 0.5) * area * 2, z: ((i * 3.77) % 1 - 0.5) * area * 1.4, v: 0.06 + ((i * 1.93) % 1) * 0.05, d: (i * 11) % 9,
    col: ["#ffd23f", "#ff4d6d", "#3ddc84", "#4dabff", "#ffffff", "#b06bff"][i % 6] })), [n, area]);
  if (f < 0) return null;
  return <group position={c}>{bits.map((b, i) => { const t = Math.max(0, f - b.d); const y = h - Math.min(h - 0.03, t * t * 0.0015 + t * b.v * 0.6);
    return <mesh key={i} position={[b.x + 0.15 * Math.sin(t * 0.2 + i), y, b.z]} rotation={[t * 0.3 + i, t * 0.2, i]}><planeGeometry args={[0.09, 0.05]} /><meshBasicMaterial color={b.col} side={2} /></mesh>; })}</group>; };

/** price board on a repair stall */
export const PriceBoard: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#5a4030" />
  <Sign p={[0, 2.6, 0.05]} w={2.4} h={0.6} text="PHONE REPAIRS" bg="#1e6bb8" size={0.5} />
  <Sign p={[0, 1.95, 0.05]} w={2.4} h={0.6} text="SCREEN  ₦₦" bg="#f4efe2" fg="#1b1b1b" size={0.45} e={0.05} />
  <Sign p={[0, 1.3, 0.05]} w={2.4} h={0.6} text="BATTERY  ₦₦₦₦₦₦" bg="#f4efe2" fg="#c8352b" size={0.45} e={0.05} />
</group>;
