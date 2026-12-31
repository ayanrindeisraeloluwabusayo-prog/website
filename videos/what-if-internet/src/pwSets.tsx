// Sets for the owner's "Why Do Plane Windows Have a Tiny Hole?" Short: a close-up of a cabin window with the tiny
// hole near the bottom, an exploded view of the three panes (inner plastic cover, middle pane with the breather hole,
// thick outer pane) with pressure arrows and fog, the plane flying above the clouds, and a call-button panel.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";
import { Dome } from "./bfSets";

const oval = (w: number, h: number) => { const s = new THREE.Shape(); s.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false, 0); return s; };

const Clouds: React.FC<{ s: number; y?: number; speed?: number; n?: number; spread?: number }> = ({ s, y = -6, speed = 0.05, n = 60, spread = 60 }) => { const f = useCurrentFrame() + s;
  const cl = useMemo(() => Array.from({ length: n }, (_, i) => [((i * 37) % 100) / 100 * spread * 2 - spread, y - (i % 3) * 0.8, -((i * 53) % 100) / 100 * spread * 1.4 + 4, 2 + (i % 5) * 0.9] as [number, number, number, number]), [n, y, spread]);
  return <>{cl.map(([x, yy, z, r], i) => { const xx = ((x + f * speed * (8 + (i % 4))) % (spread * 2) + spread * 3) % (spread * 2) - spread;
    return <mesh key={i} position={[xx, yy, z]} scale={[1.7, 0.5, 1.2]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color="#fbf8f2" roughness={1} /></mesh>; })}</>; };

/** window close-up from inside the cabin: wall panel, oval frame, sky and clouds outside, the tiny hole near the bottom */
export const WindowClose: React.FC<{ s?: number; ring?: number; fog?: number }> = ({ s = 0, ring, fog = 0 }) => { const f = useCurrentFrame() + s;
  const frame = useMemo(() => { const sh = oval(2.6, 3.6); sh.holes.push(new THREE.Path().absellipse(0, 0, 0.95, 1.4, 0, Math.PI * 2, true, 0)); return new THREE.ShapeGeometry(sh, 48); }, []);
  const wall = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-6, -6); sh.lineTo(6, -6); sh.lineTo(6, 6); sh.lineTo(-6, 6); sh.lineTo(-6, -6); sh.holes.push(new THREE.Path().absellipse(0, 0, 1.3, 1.8, 0, Math.PI * 2, true, 0)); return new THREE.ShapeGeometry(sh, 48); }, []);
  const glass = useMemo(() => new THREE.ShapeGeometry(oval(1.9, 2.8), 48), []);
  const pulse = ring !== undefined && f >= ring ? 1 + 0.15 * Math.sin((f - ring) * 0.5) : 0;
  return <group>
    <Dome top="#3f86d8" hor="#cfe6ff" />
    <hemisphereLight args={["#ffffff", "#8090a0", 1.1]} /><directionalLight position={[-4, 6, 8]} intensity={1.6} color="#fff4e0" />
    <group position={[0, 0, -30]}><Clouds s={s} y={-8} speed={0.08} n={50} spread={40} /></group>
    <mesh geometry={wall} position={[0, 0, 0]}><meshStandardMaterial color="#e9ecef" roughness={0.6} /></mesh>
    <mesh geometry={frame} position={[0, 0, 0.02]}><meshStandardMaterial color="#d7dbe0" roughness={0.5} /></mesh>
    <mesh geometry={glass} position={[0, 0, -0.06]}><meshStandardMaterial color="#cfe6ff" transparent opacity={0.12 + 0.5 * fog} roughness={0.1} /></mesh>
    <mesh position={[0, -1.05, -0.12]}><circleGeometry args={[0.045, 16]} /><meshBasicMaterial color="#1a1d24" /></mesh>
    {pulse > 0 && <mesh position={[0, -1.05, 0.05]} scale={pulse}><ringGeometry args={[0.16, 0.2, 32]} /><meshBasicMaterial color="#e5484d" toneMapped={false} /></mesh>}
    <B p={[0, 1.55, 0.06]} s={[1.6, 0.08, 0.06]} c="#c9ced4" /><B p={[0, 1.95, 0.08]} s={[1.9, 0.5, 0.08]} c="#d7dbe0" />
  </group>; };

/** the three panes pulled apart (exploded view). spread 0..1 pulls them apart; arrows 0..1 shows pressure arrows; fog 0..1 mists the gap */
export const Panes: React.FC<{ s?: number; spread?: number; arrows?: number; fog?: number; hot?: "inner" | "middle" | "outer" | "hole" | null; leak?: number }> = ({ s = 0, spread = 1, arrows = 0, fog = 0, hot = null, leak = 0 }) => { const f = useCurrentFrame() + s;
  const g = useMemo(() => new THREE.ExtrudeGeometry(oval(2.0, 3.0), { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 40 }), []);
  const gThick = useMemo(() => new THREE.ExtrudeGeometry(oval(2.0, 3.0), { depth: 0.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 40 }), []);
  const d = 0.5 + 1.6 * Math.max(0, Math.min(1, spread));
  const glow = (k: string) => (hot === k ? 0.35 + 0.15 * Math.sin(f * 0.4) : 0);
  return <group>
    <color attach="background" args={["#101626"]} />
    <hemisphereLight args={["#cfe0ff", "#20283a", 1.2]} /><directionalLight position={[6, 8, 6]} intensity={2.0} /><pointLight position={[-4, 2, 4]} intensity={8} distance={14} color="#9fd0ff" />
    {/* inner plastic cover (cabin side, +x) */}
    <group position={[d, 0, 0]} rotation={[0, Math.PI / 2, 0]}><mesh geometry={g}><meshStandardMaterial color="#e8ecef" emissive="#ffd23f" emissiveIntensity={glow("inner")} transparent opacity={0.55} roughness={0.3} /></mesh></group>
    {/* middle pane with the breather hole near the bottom */}
    <group position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}><mesh geometry={g}><meshStandardMaterial color="#9fd0ff" emissive="#ffd23f" emissiveIntensity={glow("middle")} transparent opacity={0.45} roughness={0.05} /></mesh>
      <mesh position={[0, -1.1, 0.16]}><circleGeometry args={[0.07, 16]} /><meshBasicMaterial color="#0b0f1a" /></mesh>
      {hot === "hole" && <mesh position={[0, -1.1, 0.2]} scale={1 + 0.2 * Math.sin(f * 0.5)}><ringGeometry args={[0.16, 0.21, 32]} /><meshBasicMaterial color="#e5484d" toneMapped={false} /></mesh>}</group>
    {/* thick outer pane (sky side, -x) */}
    <group position={[-d, 0, 0]} rotation={[0, Math.PI / 2, 0]}><mesh geometry={gThick}><meshStandardMaterial color="#5aa0e6" emissive="#ffd23f" emissiveIntensity={glow("outer")} transparent opacity={0.6} roughness={0.05} metalness={0.1} /></mesh></group>
    {/* fog between the panes */}
    {fog > 0.01 && <mesh position={[-d / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.8, 2.8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6 * fog} depthWrite={false} /></mesh>}
    {/* pressure arrows from the cabin side pushing outward on the outer pane */}
    {arrows > 0.01 && [-0.9, 0, 0.9].map((y) => [-0.5, 0.5].map((z) => { const k = arrows; const x = -d + 0.6 + 0.12 * Math.sin(f * 0.3 + y * 2);
      return <group key={`${y}${z}`} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]} scale={k}><Cyl p={[0, -0.25, 0]} r1={0.04} h={0.5} c="#e5484d" e={0.4} /><mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.22, 10]} /><meshStandardMaterial color="#e5484d" emissive="#e5484d" emissiveIntensity={0.4} /></mesh></group>; }))}
    {/* air puffs leaking through the breather hole */}
    {leak > 0.01 && [0, 1, 2].map((i) => { const t = ((f * 0.04 + i / 3) % 1); return <mesh key={i} position={[0.4 - t * 1.6, -1.1, 0]} scale={0.6 + t}><sphereGeometry args={[0.08, 8, 6]} /><meshStandardMaterial color="#ffffff" transparent opacity={(1 - t) * leak} /></mesh>; })}
  </group>; };

/** the plane flying above the clouds (seen from outside) */
export const PlaneOutside: React.FC<{ s?: number }> = ({ s = 0 }) => { const f = useCurrentFrame() + s; const bob = 0.15 * Math.sin(f / 30);
  return <group>
    <Dome top="#2f6fc0" hor="#cfe6ff" /><fog attach="fog" args={["#dbe9f6", 60, 200]} />
    <hemisphereLight args={["#ffffff", "#9fb0c8", 1.2]} /><directionalLight position={[10, 14, 8]} intensity={2.4} color="#fff4e0" />
    <Clouds s={s} y={-7} speed={0.12} n={90} spread={70} />
    <group position={[0, 1 + bob, 0]} rotation={[0, 0.25, 0.03]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[1.1, 11, 8, 20]} /><meshStandardMaterial color="#f4f6f8" roughness={0.35} /></mesh>
      <mesh position={[6.6, 0.1, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[1.1, 1.8, 20]} /><meshStandardMaterial color="#f4f6f8" /></mesh>
      <B p={[0, -0.3, 0]} s={[2.6, 0.18, 16]} c="#dfe4ea" r={[0, 0, 0]} />
      <B p={[-5.6, 1.6, 0]} s={[1.6, 2.6, 0.18]} r={[0, 0, 0.35]} c="#1d4f91" /><B p={[-5.8, 0.4, 0]} s={[1.2, 0.14, 4.6]} c="#dfe4ea" />
      {[-3.4, 3.4].map((z) => <Cyl key={z} p={[0.6, -0.9, z]} r1={0.45} h={1.6} c="#9aa3ad" rot={[0, 0, Math.PI / 2]} />)}
      <B p={[0, 0.0, 1.1]} s={[10, 0.25, 0.02]} c="#1d4f91" cast={false} />
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-4.2 + i * 0.65, 0.35, 1.08]}><circleGeometry args={[0.13, 12]} /><meshBasicMaterial color="#2a3550" /></mesh>)}
      <mesh position={[5.6, 0.45, 0.9]} rotation={[0, 0.6, 0]}><planeGeometry args={[0.9, 0.4]} /><meshBasicMaterial color="#1a2238" /></mesh>
    </group>
  </group>; };

/** a close-up of the overhead panel with the call button */
export const CallPanel: React.FC<{ s?: number; press?: number; pull?: number }> = ({ s = 0, press, pull }) => { const f = useCurrentFrame() + s; const lit = press !== undefined && f >= press && (pull === undefined || f < pull);
  return <group>
    <color attach="background" args={["#d8e2ea"]} />
    <hemisphereLight args={["#ffffff", "#8a8f98", 1.2]} /><pointLight position={[0, -2, 4]} intensity={8} distance={10} />
    <B p={[0, 0, -0.1]} s={[6, 3, 0.2]} c="#eef1f4" />
    {[-1.4, 0].map((x, i) => <group key={x} position={[x, 0.2, 0]}><Cyl p={[0, 0, 0]} r1={0.3} h={0.12} c="#c9ced4" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, 0.08]} r1={0.12} h={0.06} c="#2a2a2e" rot={[Math.PI / 2, 0, 0]} />
      {i === 1 && <mesh position={[0, -0.5, 0.05]}><planeGeometry args={[0.3, 0.18]} /><meshBasicMaterial color="#555" /></mesh>}</group>)}
    <group position={[1.4, 0.2, 0]}><Cyl p={[0, 0, 0]} r1={0.34} h={0.12} c="#c9ced4" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, 0.09]} r1={0.22} h={0.08} c={lit ? "#ffb02e" : "#e8e8e8"} e={lit ? 1.2 : 0} rot={[Math.PI / 2, 0, 0]} />
      <mesh position={[0, 0, 0.14]}><circleGeometry args={[0.12, 16]} /><meshBasicMaterial color={lit ? "#fff3c0" : "#9aa3ad"} toneMapped={!lit} /></mesh></group>
    <B p={[0, -1.0, 0.02]} s={[4.6, 0.04, 0.02]} c="#c9ced4" />
  </group>; };
