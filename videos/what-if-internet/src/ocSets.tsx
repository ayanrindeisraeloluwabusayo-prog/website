// Sets for the owner's "Why Do Onions Make You Cry?" Short: a bright kitchen (counter facing the camera with a
// chopping board, onion and knife, a fridge whose door opens, a standing fan, the onion gas drifting up), a microscope
// view of onion cells (two angry chemicals kept apart by a wall, the knife slices, they mix into gas), and a grumpy
// cartoon onion that fights back with pepper spray. Same scale as the other sets (Aj is about 3.4 tall).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";

type V3 = [number, number, number];
export const BOARD: V3 = [0.2, 1.86, -1.5]; // top of the chopping board
export const COOK: V3 = [0.2, 0, -2.9];      // where the cook stands behind the counter (faces +z)

/** an onion on the board: whole, halved or chopped; knife chops when chop is a frame */
const OnionOnBoard: React.FC<{ s: number; state?: "whole" | "half" | "chopped"; chop?: number; cold?: boolean }> = ({ s, state = "whole", chop, cold }) => { const f = useCurrentFrame() + s;
  const k = chop !== undefined && f >= chop ? Math.abs(Math.sin((f - chop) * 0.7)) : 0;
  return <group position={BOARD}>
    {state === "whole" && <mesh position={[0, 0.3, 0]} scale={[1, 0.95, 1]}><sphereGeometry args={[0.32, 18, 14]} /><meshStandardMaterial color={cold ? "#d9c7e8" : "#b98bb5"} roughness={0.5} /></mesh>}
    {state === "whole" && <mesh position={[0, 0.66, 0]}><coneGeometry args={[0.06, 0.22, 8]} /><meshStandardMaterial color="#8a6a3a" /></mesh>}
    {state === "half" && [-0.16, 0.16].map((x, i) => <mesh key={i} position={[x, 0.02, 0]} rotation={[0, 0, i ? -Math.PI / 2 : Math.PI / 2]} scale={0.6}><sphereGeometry args={[0.3, 16, 12, 0, Math.PI]} /><meshStandardMaterial color="#e9dcef" side={THREE.DoubleSide} /></mesh>)}
    {state === "chopped" && Array.from({ length: 14 }, (_, i) => <B key={i} p={[-0.4 + (i % 5) * 0.2, 0.06, -0.15 + Math.floor(i / 5) * 0.16]} s={[0.12, 0.06, 0.1]} r={[0, i, 0]} c="#efe3f2" />)}
    {/* knife */}
    <group position={[0.55, 0.12 + 0.35 * k, 0.1]} rotation={[0, -0.3, -0.25 * k]}><B p={[0, 0, 0]} s={[0.9, 0.04, 0.16]} c="#d7dde3" metal={0.8} rough={0.2} /><B p={[0.6, 0, 0]} s={[0.4, 0.08, 0.12]} c="#2a2a2e" /></group>
  </group>; };

/** green onion gas rising from the board; drift = sideways push from the fan (0 = straight up to the cook's face) */
export const Gas: React.FC<{ s: number; at?: number; drift?: number; amt?: number }> = ({ s, at = -999, drift = 0, amt = 1 }) => { const f = useCurrentFrame() + s; if (f < at) return null;
  return <>{Array.from({ length: 16 }, (_, i) => { const t = ((f - at) * 0.022 + i / 16) % 1; const x = BOARD[0] + Math.sin(i * 1.7 + f * 0.05) * 0.2 + drift * t * 3.2; const y = BOARD[1] + 0.3 + t * 1.9; const z = BOARD[2] - t * (drift ? 0.2 : 1.3);
    return <mesh key={i} position={[x, y, z]} scale={0.4 + t * 1.1}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color="#b6f27a" transparent opacity={(1 - t) * 0.45 * amt} depthWrite={false} emissive="#9fe05a" emissiveIntensity={0.3} /></mesh>; })}</>; };

/** tear drops falling from a head position */
export const Tears: React.FC<{ s: number; head: V3; at?: number }> = ({ s, head, at = -999 }) => { const f = useCurrentFrame() + s; if (f < at) return null;
  return <>{[-0.18, 0.18].map((dx, j) => Array.from({ length: 3 }, (_, i) => { const t = ((f - at) * 0.05 + i / 3 + j * 0.17) % 1;
    return <mesh key={`${j}${i}`} position={[head[0] + dx, head[1] - t * 1.2, head[2] + 0.22]} scale={[0.7, 1, 0.7]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#6fc6ff" transparent opacity={1 - t * 0.6} roughness={0.1} /></mesh>; }))}</>; };

export const Kitchen: React.FC<{ s?: number; onion?: "whole" | "half" | "chopped" | "none"; chop?: number; fridge?: number; fan?: boolean; cold?: boolean; children?: React.ReactNode }> = ({ s = 0, onion = "whole", chop, fridge = 0, fan, cold, children }) => {
  const f = useCurrentFrame() + s;
  return <group>
    <color attach="background" args={["#cfe8ff"]} />
    <hemisphereLight args={["#fff6e6", "#6b4b33", 1.1]} />
    <directionalLight position={[6, 9, 8]} intensity={2.0} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.002} />
    <pointLight position={[0, 5.8, 0]} intensity={12} distance={16} color="#fff4e0" />
    <B p={[0, -0.05, 1]} s={[16, 0.1, 14]} c="#d9cfc0" rough={0.5} />
    {Array.from({ length: 8 }, (_, i) => Array.from({ length: 7 }, (_, j) => <B key={`${i}-${j}`} p={[-7 + i * 2, 0.004, -5 + j * 2]} s={[1.96, 0.005, 1.96]} c={(i + j) % 2 ? "#e6ddd0" : "#cfc4b4"} cast={false} />))}
    <B p={[0, 3.3, -6]} s={[16, 6.6, 0.2]} c="#f1e7d2" /><B p={[-8, 3.3, 0]} s={[0.2, 6.6, 12]} c="#e6dcc6" /><B p={[0, 6.6, 0]} s={[16, 0.1, 14]} c="#f7f3ea" />
    {/* tiled splashback, window, shelves with pans */}
    {Array.from({ length: 10 }, (_, i) => Array.from({ length: 4 }, (_, j) => <B key={`t${i}-${j}`} p={[-4.5 + i, 2.3 + j * 0.5, -5.88]} s={[0.96, 0.46, 0.02]} c={(i + j) % 2 ? "#cfe7e2" : "#bfe0da"} cast={false} />))}
    <mesh position={[2.8, 4.5, -5.88]}><planeGeometry args={[2.0, 1.4]} /><meshBasicMaterial color="#bfe2ff" /></mesh><B p={[2.8, 4.5, -5.86]} s={[0.06, 1.4, 0.04]} c="#ffffff" />
    <B p={[-2.6, 4.6, -5.6]} s={[3.0, 0.08, 0.6]} c="#8b5a32" />
    {[-3.6, -2.6, -1.6].map((x, i) => <group key={x} position={[x, 5.1 - (i % 2) * 0.1, -5.5]}><Cyl p={[0, 0, 0]} r1={0.3 - i * 0.04} h={0.3} c={["#e2574c", "#3d6fb6", "#ffd23f"][i]} /></group>)}
    {/* counter facing the camera */}
    <B p={[0, 0.85, -1.6]} s={[6.4, 1.7, 1.6]} c="#6f8f9c" /><B p={[0, 1.74, -1.6]} s={[6.6, 0.1, 1.8]} c="#efe9df" rough={0.3} />
    {[-2.4, -0.8, 0.8, 2.4].map((x) => <group key={x}><B p={[x, 0.85, -0.79]} s={[1.5, 1.5, 0.04]} c="#7fa0ad" /><B p={[x + 0.5, 1.2, -0.75]} s={[0.3, 0.06, 0.04]} c="#d9b44a" /></group>)}
    <B p={[0.2, 1.8, -1.5]} s={[1.6, 0.08, 1.0]} c="#c98d52" />
    {onion !== "none" && <OnionOnBoard s={s} state={onion} chop={chop} cold={cold} />}
    <B p={[-2.2, 1.85, -1.8]} s={[0.9, 0.1, 0.9]} c="#2a2a2e" /><Cyl p={[-2.2, 2.0, -1.8]} r1={0.35} h={0.3} c="#9aa3ad" />
    <Cyl p={[2.4, 2.0, -1.9]} r1={0.22} h={0.45} c="#f4f1ea" /><Cyl p={[2.8, 1.95, -1.6]} r1={0.15} h={0.3} c="#e2574c" />
    {/* back counter and stove along the wall */}
    <B p={[0, 0.85, -5.3]} s={[10, 1.7, 1.2]} c="#6f8f9c" /><B p={[0, 1.74, -5.3]} s={[10.2, 0.1, 1.3]} c="#efe9df" />
    {[-0.4, 0.6].map((x) => <Cyl key={x} p={[x, 1.82, -5.3]} r1={0.3} h={0.04} c="#2a2a2e" />)}
    {/* fridge on the left, door opens to the camera */}
    <group position={[-5.6, 0, -4.4]}><B p={[0, 2.2, 0]} s={[1.8, 4.4, 1.6]} c="#e8ecef" rough={0.3} />
      <mesh position={[0, 2.6, 0.82]}><planeGeometry args={[1.6, 3.2]} /><meshBasicMaterial color={fridge > 0.05 ? "#e8f6ff" : "#e8ecef"} /></mesh>
      {fridge > 0.05 && <><pointLight position={[0, 2.6, 1.2]} intensity={6 * fridge} distance={5} color="#cfeaff" />{[1.6, 2.6, 3.6].map((y) => <B key={y} p={[0, y, 0.5]} s={[1.5, 0.04, 0.8]} c="#ffffff" o={0.7} />)}
        <mesh position={[0, 2.85, 0.6]}><sphereGeometry args={[0.28, 16, 12]} /><meshStandardMaterial color="#d9c7e8" /></mesh></>}
      <group position={[0.9, 0, 0.82]} rotation={[0, -fridge * 1.7, 0]}><B p={[-0.9, 2.6, 0.06]} s={[1.8, 3.4, 0.12]} c="#eef1f4" rough={0.3} /><B p={[-1.6, 2.6, 0.16]} s={[0.08, 1.2, 0.08]} c="#9aa3ad" /></group></group>
    {/* standing fan on the right */}
    <group position={[3.8, 0, -1.4]} rotation={[0, -1.9, 0]}><Cyl p={[0, 0.06, 0]} r1={0.5} h={0.1} c="#2a2a2e" /><Cyl p={[0, 1.4, 0]} r1={0.05} h={2.8} c="#555" />
      <group position={[0, 2.9, 0.1]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.03, 6, 24]} /><meshStandardMaterial color="#9aa3ad" /></mesh>
        <group rotation={[0, 0, fan ? f * 0.9 : 0]}>{[0, 1, 2].map((i) => <B key={i} p={[0.28 * Math.cos(i * 2.09), 0.28 * Math.sin(i * 2.09), 0]} s={[0.5, 0.2, 0.02]} r={[0, 0, i * 2.09]} c="#7fc3e6" o={0.85} />)}</group>
        <Cyl p={[0, 0, -0.12]} r1={0.16} h={0.2} c="#3a3a3e" rot={[Math.PI / 2, 0, 0]} /></group></group>
    {children}
  </group>; };

/** microscope view of onion cells: a grid of cells, each with two angry chemicals kept apart by a wall.
 *  slice = frame the knife sweeps through; mix = frame the chemicals merge; gas = frame the gas rises */
export const Cells: React.FC<{ s: number; slice?: number; mix?: number; gas?: number }> = ({ s, slice, mix, gas }) => { const f = useCurrentFrame() + s;
  const hex = useMemo(() => new THREE.CylinderGeometry(1, 1, 0.3, 6), []);
  const kt = slice === undefined ? -1 : (f - slice) / 14; const broken = slice !== undefined && f > slice + 8; const m = mix === undefined ? 0 : Math.max(0, Math.min(1, (f - mix) / 10));
  const cells: V3[] = []; for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) cells.push([q * 1.8 + (r % 2 ? 0.9 : 0), r * 1.56, 0]);
  return <group>
    <color attach="background" args={["#0f1a14"]} />
    <hemisphereLight args={["#e8fff0", "#203026", 1.2]} /><pointLight position={[0, 0, 8]} intensity={20} distance={20} color="#ffffff" />
    <mesh position={[0, 0, -0.5]}><circleGeometry args={[6.2, 48]} /><meshBasicMaterial color="#20372a" /></mesh>
    {cells.map((p, i) => { const centre = Math.abs(p[0]) < 1 && Math.abs(p[1]) < 1;
      return <group key={i} position={p} scale={centre ? 1 : 0.92}>
        <mesh geometry={hex} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#e9dcef" transparent opacity={centre ? 0.55 : 0.3} roughness={0.4} /></mesh>
        {centre && <>
          {!broken && <B p={[0, 0, 0.18]} s={[0.08, 1.2, 0.1]} c="#7a5af0" cast={false} />}
          {[-1, 1].map((side) => { const x = side * 0.45 * (1 - m); const col = side < 0 ? "#e2574c" : "#3d6fb6";
            return <group key={side} position={[x, 0, 0.25]}><mesh><sphereGeometry args={[0.26, 14, 10]} /><meshStandardMaterial color={m > 0.9 ? "#9fe05a" : col} /></mesh>
              {[-0.09, 0.09].map((ex) => <mesh key={ex} position={[ex, 0.05, 0.24]}><sphereGeometry args={[0.04, 6, 5]} /><meshBasicMaterial color="#111" /></mesh>)}
              <B p={[0, 0.16, 0.24]} s={[0.24, 0.03, 0.02]} r={[0, 0, side * 0.35]} c="#111" cast={false} /></group>; })}
        </>}</group>; })}
    {kt > -0.2 && kt < 1.4 && <group position={[-6 + kt * 9, 0.6, 0.6]} rotation={[0, 0, -0.5]}><B p={[0, 0, 0]} s={[3.6, 0.12, 0.5]} c="#d7dde3" metal={0.8} rough={0.15} /><B p={[2.2, 0, 0]} s={[1.0, 0.24, 0.4]} c="#2a2a2e" /></group>}
    {gas !== undefined && f >= gas && Array.from({ length: 10 }, (_, i) => { const t = ((f - gas) * 0.03 + i / 10) % 1; return <mesh key={i} position={[Math.sin(i * 2.3) * 0.5 * t, 0.2 + t * 4, 0.4]} scale={0.5 + t * 1.6}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color="#b6f27a" transparent opacity={(1 - t) * 0.6} depthWrite={false} /></mesh>; })}
    <mesh position={[0, 0, -0.45]}><ringGeometry args={[6.2, 9, 48]} /><meshBasicMaterial color="#05080a" /></mesh>
  </group>; };

/** a grumpy cartoon onion (the villain); spray = frame it starts pepper-spraying toward the camera; mood: angry | smug */
export const OnionGuy: React.FC<{ s: number; p?: V3; k?: number; spray?: number; mood?: "angry" | "smug"; bg?: boolean }> = ({ s, p = [0, 0, 0], k = 1, spray, mood = "angry", bg = true }) => { const f = useCurrentFrame() + s; const bob = 0.05 * Math.sin(f * 0.2);
  return <group>
    {bg && <><color attach="background" args={["#ffd8a8"]} /><mesh position={[0, 0, -4]}><planeGeometry args={[40, 40]} /><meshBasicMaterial color="#ffd8a8" /></mesh><hemisphereLight args={["#ffffff", "#a07050", 1.2]} /><pointLight position={[2, 3, 6]} intensity={18} distance={16} /></>}
    <group position={[p[0], p[1] + bob, p[2]]} scale={k}>
      <mesh scale={[1, 0.95, 1]}><sphereGeometry args={[1, 28, 22]} /><meshStandardMaterial color="#b98bb5" roughness={0.45} /></mesh>
      {[-0.5, 0, 0.5].map((x, i) => <mesh key={i} position={[x * 0.9, 0, 0]} scale={[0.15, 0.95, 1.01]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#a477a2" roughness={0.5} /></mesh>)}
      <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.16, 0.55, 10]} /><meshStandardMaterial color="#8a6a3a" /></mesh>
      {[-0.32, 0.32].map((x) => <group key={x} position={[x, 0.15, 0.9]}><mesh><sphereGeometry args={[0.18, 14, 10]} /><meshStandardMaterial color="#ffffff" /></mesh><mesh position={[0, -0.02, 0.14]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#111" /></mesh>
        <B p={[0, 0.26, 0.05]} s={[0.36, 0.07, 0.06]} r={[0, 0, mood === "angry" ? (x < 0 ? -0.5 : 0.5) : (x < 0 ? 0.25 : -0.25)]} c="#3a2418" cast={false} /></group>)}
      <mesh position={[0, -0.32, 0.92]} rotation={[0, 0, mood === "smug" ? Math.PI : 0]}><torusGeometry args={[0.22, 0.04, 6, 16, Math.PI]} /><meshBasicMaterial color="#3a2418" /></mesh>
      {spray !== undefined && <group position={[0.95, -0.2, 0.4]} rotation={[0, -0.6, 0]}><Cyl p={[0, 0, 0]} r1={0.14} h={0.55} c="#e5484d" /><Cyl p={[0, 0.34, 0]} r1={0.08} h={0.14} c="#222" />
        {f >= spray && Array.from({ length: 14 }, (_, i) => { const t = ((f - spray) * 0.06 + i / 14) % 1; return <mesh key={i} position={[0.2 + t * 0.6, 0.4 + Math.sin(i) * 0.15 * t, t * 3.2]} scale={0.3 + t}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#ff9a3c" transparent opacity={(1 - t) * 0.7} depthWrite={false} /></mesh>; })}</group>}
    </group>
  </group>; };
