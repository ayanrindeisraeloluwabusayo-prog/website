// Sets for the Short "How to stop your phone dying at 1%" (vertical, 24 fps). Everyday Nigerian places, our own designs.
// Same scale as the other films: Aj is about 3.4 tall (1 unit ≈ 50 cm).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign, useTex, NightSky } from "./lawSets";
import { MorningSky, softTex, LightBeam } from "./caveSets";
import { NG_OUTLINE, NG_CITIES } from "./ngMap";

type V3 = [number, number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
export const YEL = "#ffd23f";

// ---------------- the phone screen (canvas) ----------------
/** pct: battery number shown; dead: 0..1 screen goes black; mode "lock" shows time + battery, "guess" shows a flickering number */
export const drawScreen = (x: CanvasRenderingContext2D, w: number, h: number, pct: number, dead: number, mode: "lock" | "guess" | "charge" | "pass" = "lock") => {
  if (mode === "pass") { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1d2b4f"); g.addColorStop(1, "#0b1020"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const tries = Math.floor(pct); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.font = `600 ${w * 0.085}px Poppins, sans-serif`; x.fillText("Enter passcode", w / 2, h * 0.22);
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(w * (0.22 + i * 0.112), h * 0.32, w * 0.03, 0, Math.PI * 2); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke(); if (i < (tries % 7)) { x.fillStyle = "#fff"; x.fill(); } }
    if (tries >= 7) { x.fillStyle = "#ff453a"; x.font = `700 ${w * 0.075}px Poppins, sans-serif`; x.fillText("Wrong passcode", w / 2, h * 0.44); }
    if (tries >= 14) { x.fillStyle = YEL; x.font = `800 ${w * 0.07}px Poppins, sans-serif`; x.fillText("Try again in", w / 2, h * 0.58); x.font = `800 ${w * 0.11}px Poppins, sans-serif`; x.fillText("60 minutes", w / 2, h * 0.67); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { if (r === 3 && k !== 1) continue; x.beginPath(); x.arc(w * (0.28 + k * 0.22), h * (0.78 + r * 0.055), w * 0.06, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,0.12)"; x.fill(); }
    if (dead > 0) { x.fillStyle = `rgba(0,0,0,${dead})`; x.fillRect(0, 0, w, h); } return; }
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1d2b4f"); g.addColorStop(1, "#0b1020"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(255,255,255,0.9)"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `600 ${w * 0.09}px Poppins, sans-serif`; x.fillText("23:47", w / 2, h * 0.2);
  // battery icon
  const bw = w * 0.5, bh = w * 0.22, bx = (w - bw) / 2, by = h * 0.42;
  x.strokeStyle = "#ffffff"; x.lineWidth = w * 0.018; x.strokeRect(bx, by, bw, bh); x.fillStyle = "#ffffff"; x.fillRect(bx + bw, by + bh * 0.3, w * 0.03, bh * 0.4);
  const low = pct <= 5; x.fillStyle = mode === "charge" ? "#3ddc84" : low ? "#ff3b30" : pct < 20 ? "#ffcc00" : "#3ddc84";
  x.fillRect(bx + w * 0.02, by + w * 0.02, Math.max(w * 0.012, (bw - w * 0.04) * pct / 100), bh - w * 0.04);
  x.fillStyle = low ? YEL : "#ffffff"; x.font = `800 ${w * (low ? 0.24 : 0.17)}px Poppins, sans-serif`;
  x.fillText(`${Math.round(pct)}%`, w / 2, h * 0.68);
  if (mode === "guess") { x.font = `800 ${w * 0.1}px Poppins, sans-serif`; x.fillStyle = "rgba(255,210,63,0.85)"; x.fillText("?", w * 0.82, h * 0.6); }
  if (dead > 0) { x.fillStyle = `rgba(0,0,0,${dead})`; x.fillRect(0, 0, w, h); }
};
/** a detailed phone lying in a hand or on a table; screen drawn live */
export const PhoneMesh: React.FC<{ p?: V3; r?: V3; k?: number; pct: number; dead?: number; mode?: "lock" | "guess" | "charge" | "pass"; light?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], k = 1, pct, dead = 0, mode = "lock", light = 1 }) => {
  const tex = useTex(256, 512, (x) => drawScreen(x, 256, 512, pct, dead, mode), [Math.round(pct), Math.round(dead * 20), mode]);
  return <group position={p} rotation={r} scale={k}>
    <mesh castShadow><boxGeometry args={[0.38, 0.78, 0.045]} /><meshStandardMaterial color="#121318" roughness={0.25} metalness={0.5} /></mesh>
    <mesh position={[0, 0, 0.024]}><planeGeometry args={[0.35, 0.74]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    <mesh position={[0.07, 0.3, -0.026]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.01, 16]} /><meshStandardMaterial color="#050506" /></mesh>
    {dead < 0.9 && light > 0 && <pointLight position={[0, 0, 0.6]} intensity={2.2 * light * (1 - dead)} distance={3.5} color="#a9c4ff" />}
  </group>; };

// ---------------- power bank ----------------
/** a power bank; leds 0..4 lit, red when 0 (blinking) */
export const PowerBank: React.FC<{ p?: V3; r?: V3; k?: number; leds?: number; col?: string; label?: boolean }> = ({ p = [0, 0, 0], r = [0, 0, 0], k = 1, leds = 4, col = "#22252b", label = true }) => { const f = useCurrentFrame();
  return <group position={p} rotation={r} scale={k}>
    <mesh castShadow receiveShadow><boxGeometry args={[0.5, 0.9, 0.18]} /><meshStandardMaterial color={col} roughness={0.35} metalness={0.2} /></mesh>
    <mesh position={[0, 0.455, 0]}><boxGeometry args={[0.46, 0.012, 0.15]} /><meshStandardMaterial color="#3a3e46" /></mesh>
    {[0, 1, 2, 3].map((i) => { const on = leds === 0 ? i === 0 && (f % 12) < 6 : i < leds;
      return <mesh key={i} position={[-0.12 + i * 0.08, -0.3, 0.092]}><circleGeometry args={[0.022, 10]} /><meshBasicMaterial color={on ? (leds === 0 ? "#ff3030" : "#4dd8ff") : "#2a2e36"} toneMapped={false} /></mesh>; })}
    {label && <mesh position={[0, 0.12, 0.091]}><planeGeometry args={[0.3, 0.07]} /><meshBasicMaterial color="#ffd23f" /></mesh>}
  </group>; };

// ---------------- Aj's bedroom (Nigerian flat): louvre window with burglar bars, standing fan, ankara bedspread ----------------
export const ROOM = { bedSit: [-1.6, 0.95, -1.2] as V3, lie: [-1.9, 1.15, -2.6] as V3, stool: [0.55, 1.1, -4.4] as V3, socket: [1.6, 1.0, -5.83] as V3, window: [3.4, 3.6, -6] as V3, door: [6.5, 0, 0] as V3 };
const Ankara: React.FC<{ p: V3; s: V3 }> = ({ p, s }) => {
  const t = useTex(256, 256, (x) => { x.fillStyle = "#e8742a"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = 32 + i * 64, cy = 32 + j * 64;
      x.fillStyle = (i + j) % 2 ? "#1e4fa0" : "#f6c445"; x.beginPath(); x.arc(cx, cy, 24, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#7b1e2b"; x.beginPath(); x.arc(cx, cy, 11, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#1a7a4a"; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 32, cy + 32); x.lineTo(cx + 32, cy - 32); x.stroke(); } }, []);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3);
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial map={t} roughness={0.95} /></mesh>; };
export const Fan: React.FC<{ p: V3; on?: boolean; rot?: number }> = ({ p, on = true, rot = 0.5 }) => { const f = useCurrentFrame();
  return <group position={p} rotation={[0, rot, 0]}>
    <Cyl p={[0, 0.06, 0]} r1={0.6} h={0.12} c="#dfe3ea" /><Cyl p={[0, 1.6, 0]} r1={0.06} h={3.1} c="#cfd4dc" />
    <group position={[0, 3.3, 0.15]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.25, 0.45, 14]} /><meshStandardMaterial color="#e8ebf0" roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.35]}><torusGeometry args={[0.78, 0.025, 6, 32]} /><meshStandardMaterial color="#d6dbe3" /></mesh>
      <group position={[0, 0, 0.32]} rotation={[0, 0, on ? f * 1.3 : 0.4]}>
        {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, i * 2.094]} position={[Math.cos(i * 2.094) * 0.36, Math.sin(i * 2.094) * 0.36, 0]}><boxGeometry args={[0.62, 0.24, 0.02]} /><meshStandardMaterial color="#7fb6e8" transparent opacity={on ? 0.35 : 0.9} /></mesh>)}
      </group>
    </group></group>; };
/** light: "on" = warm bulb on (constant light), "phone" = only the phone glows (night), "day" */
export const NgRoom: React.FC<{ light?: "on" | "phone" | "day"; medal?: boolean; note?: boolean; outside?: "dark" | "lit" | "day"; fan?: boolean }> = ({ light = "phone", medal, note, outside = "dark", fan }) => {
  const wall = "#7fb3a6", night = light !== "day";
  return <group>
    <color attach="background" args={[night ? "#04060b" : "#f3e1c0"]} />
    <hemisphereLight args={light === "on" ? ["#ffe9c8", "#4a3a2a", 0.9] : light === "day" ? ["#fff2df", "#6b4b33", 1.2] : ["#8a9cd8", "#222638", 1.6]} />
    {light === "on" && <><pointLight position={[0, 6.0, -1]} intensity={26} distance={18} decay={1.2} color="#ffe2b0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
      <mesh position={[0, 6.1, -1]}><sphereGeometry args={[0.16, 12, 10]} /><meshBasicMaterial color="#fff6dc" toneMapped={false} /></mesh></>}
    {light === "day" && <directionalLight position={[12, 10, -20]} intensity={2.6} color="#ffe2b0" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />}
    {light === "phone" && <><directionalLight position={[8, 7, -14]} intensity={1.4} color="#8fa6ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
      <pointLight position={[1.5, 3.2, 0.5]} intensity={9} distance={10} color="#9fb8ff" /><pointLight position={[0.5, 4.2, -3.0]} intensity={6} distance={7} color="#8fa6ff" /></>}
    <B p={[0, -0.05, 0]} s={[16, 0.1, 14]} c="#8a6a52" rough={0.5} />
    {Array.from({ length: 7 }, (_, i) => Array.from({ length: 8 }, (_, j) => <B key={`${i}-${j}`} p={[-7 + j * 2, 0.003, -6 + i * 2]} s={[1.96, 0.005, 1.96]} c={(i + j) % 2 ? "#9c7a5e" : "#8f6e55"} cast={false} />))}
    <B p={[0, 6.45, 0]} s={[16, 0.1, 14]} c="#efece4" />
    {/* back wall with the louvre window (x 2.2..4.6, y 2.2..5.0) */}
    <B p={[-2.9, 3.2, -6]} s={[10.2, 6.4, 0.3]} c={wall} /><B p={[6.3, 3.2, -6]} s={[3.4, 6.4, 0.3]} c={wall} />
    <B p={[3.4, 1.1, -6]} s={[2.4, 2.2, 0.3]} c={wall} /><B p={[3.4, 5.7, -6]} s={[2.4, 1.4, 0.3]} c={wall} />
    <mesh position={[3.4, 3.6, -6.4]}><planeGeometry args={[2.4, 2.8]} /><meshBasicMaterial color={outside === "day" ? "#bfe0ff" : outside === "lit" ? "#1a2238" : "#03050a"} /></mesh>
    {outside === "lit" && [0, 1, 2].map((i) => <mesh key={i} position={[2.7 + i * 0.6, 3.0 + (i % 2) * 0.5, -6.35]}><planeGeometry args={[0.18, 0.14]} /><meshBasicMaterial color="#ffc36a" toneMapped={false} /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <B key={i} p={[3.4, 2.4 + i * 0.34, -5.95]} s={[2.3, 0.04, 0.26]} r={[0.6, 0, 0]} c="#d8e6ee" o={0.45} cast={false} />)}
    {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[2.4 + i * 0.4, 3.6, -5.75]} r1={0.03} h={2.8} c="#2a2a2e" />)}
    <B p={[3.4, 2.15, -5.8]} s={[2.7, 0.12, 0.5]} c="#e9e4da" />
    {/* bed with ankara cover */}
    <B p={[-1.9, 0.4, -2.6]} s={[3.4, 0.8, 6.0]} c="#5a3a26" />
    <B p={[-1.9, 0.92, -2.6]} s={[3.2, 0.3, 5.8]} c="#f2efe8" />
    <Ankara p={[-1.9, 1.12, -1.6]} s={[3.3, 0.16, 3.8]} />
    <B p={[-1.9, 1.2, -4.9]} s={[2.4, 0.35, 1.0]} c="#f7f3ea" />
    <B p={[-1.9, 2.0, -5.75]} s={[3.6, 2.6, 0.3]} c="#4a2f1e" />
    {/* stool, socket with extension board on the wall */}
    <Cyl p={[0.55, 0.55, -4.4]} r1={0.5} r2={0.45} h={1.1} c="#7a5638" />
    <B p={[1.6, 1.0, -5.83]} s={[0.5, 0.5, 0.06]} c="#f0f0ea" /><B p={[1.5, 0.98, -5.79]} s={[0.08, 0.14, 0.03]} c="#222" /><B p={[1.7, 0.98, -5.79]} s={[0.08, 0.14, 0.03]} c="#222" />
    <B p={[1.0, 0.08, -5.2]} s={[1.2, 0.12, 0.36]} c="#f2f2ec" />
    {/* wardrobe, calendar, standing fan */}
    <B p={[-7.0, 3.0, 1.8]} s={[1.6, 6.0, 3.6]} c="#8f6a4a" /><B p={[-6.18, 3.0, 1.8]} s={[0.04, 5.6, 0.04]} c="#5a3c28" />
    <Sign p={[-5.2, 4.2, -5.83]} w={1.3} h={1.7} text="2026" bg="#f4efe2" fg="#1e6b3a" size={0.24} e={0.05} />
    <Fan p={[5.6, 0, -3.6]} on={fan ?? light !== "phone"} rot={-0.7} />
    {medal && <group position={[-3.6, 4.1, -5.82]}><mesh><torusGeometry args={[0.3, 0.04, 6, 20, Math.PI]} /><meshStandardMaterial color="#1e8a4a" /></mesh>
      <mesh position={[0, -0.55, 0.02]}><cylinderGeometry args={[0.28, 0.28, 0.06, 24]} /><meshStandardMaterial color="#e8b93a" metalness={0.8} roughness={0.25} /></mesh></group>}
    {note && <B p={[-0.2, 4.2, -5.83]} s={[1.8, 0.9, 0.05]} c="#2f7a4a" e={0.1} />}
    {light === "day" && <LightBeam from={[4.0, 4.4, -6.6]} to={[1.6, 0.05, -1.6]} r={1.2} k={0.5} color="#ffe6b8" />}
  </group>; };

// ---------------- Lagos market street (day) ----------------
const Umbrella: React.FC<{ p: V3; a: string; b: string }> = ({ p, a, b }) => <group position={p}>
  <Cyl p={[0, 1.8, 0]} r1={0.05} h={3.6} c="#d8d8d8" />
  {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 3.7, 0]} rotation={[0, i * Math.PI / 4, 0]}><coneGeometry args={[2.2, 0.8, 2, 1, true, 0, Math.PI / 4]} /><meshStandardMaterial color={i % 2 ? a : b} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}
</group>;
export const Danfo: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.9, 0]} s={[3.0, 2.8, 7.4]} c="#f4c20d" rough={0.5} />
  <B p={[0, 2.65, 0]} s={[3.02, 0.22, 7.42]} c="#111" /><B p={[0, 1.45, 0]} s={[3.02, 0.18, 7.42]} c="#111" />
  {[-1, 1].map((k) => Array.from({ length: 4 }, (_, i) => <B key={`${k}${i}`} p={[k * 1.51, 2.35, -2.6 + i * 1.6]} s={[0.04, 0.8, 1.3]} c="#26303a" rough={0.2} />))}
  <B p={[0, 2.3, 3.71]} s={[2.6, 1.0, 0.04]} c="#26303a" rough={0.2} />
  {[[-1.2, 2.4], [1.2, 2.4], [-1.2, -2.4], [1.2, -2.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.5, z]} r1={0.5} h={0.4} c="#15161a" rot={[0, 0, Math.PI / 2]} />)}
  {[-0.9, 0.9].map((x) => <B key={x} p={[x, 1.2, 3.71]} s={[0.4, 0.22, 0.04]} c="#fff6dc" e={0.3} />)}
</group>;
export const Keke: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.2, 0]} s={[1.8, 1.4, 3.0]} c="#1f8a4a" /><B p={[0, 2.3, -0.1]} s={[1.9, 0.12, 3.2]} c="#111" />
  {[-0.85, 0.85].map((x) => <B key={x} p={[x, 1.75, -0.1]} s={[0.08, 1.0, 0.08]} c="#111" />)}
  {[[-0.8, -1], [0.8, -1], [0, 1.3]].map(([x, z], i) => <Cyl key={i} p={[x, 0.35, z]} r1={0.35} h={0.25} c="#15161a" rot={[0, 0, Math.PI / 2]} />)}
</group>;
const Pole: React.FC<{ x: number; z: number }> = ({ x, z }) => <group position={[x, 0, z]}>
  <Cyl p={[0, 5, 0]} r1={0.12} h={10} c="#6b5a48" /><B p={[0, 9.4, 0]} s={[2.4, 0.12, 0.12]} c="#6b5a48" />
  <Cyl p={[0.7, 8.9, 0]} r1={0.35} h={0.9} c="#8a8f96" /></group>;
const STALL_GOODS = ["#e3b23c", "#3d8bff", "#c8352b", "#2f8a4a", "#ffffff", "#8e44ad"];
export const MKT = { stall: [0.6, 0, -5.2] as V3, front: [0.6, 0, -2.2] as V3, road: -0.2 };
export const MarketStreet: React.FC<{ crowd?: boolean; wares?: "phone" | "none" }> = ({ wares = "phone" }) => {
  const shops = useMemo(() => ["MAMA T PROVISIONS", "GOD'S TIME PHONES", "BLESSED FASHION", "NO WAHALA KITCHEN", "ACCESSORIES 4 LESS"], []);
  return <group>
    <MorningSky />
    <fog attach="fog" args={["#f2dcb5", 30, 110]} />
    <hemisphereLight args={["#fff1dc", "#7a5a3a", 1.2]} />
    <directionalLight position={[-30, 34, 26]} intensity={3.2} color="#ffe0ad" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-far={120} shadow-bias={-0.0005} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#b0784a" roughness={1} /></mesh>
    <B p={[0, 0, 4]} s={[200, 0.04, 7]} c="#55575c" rough={0.9} cast={false} />
    {Array.from({ length: 20 }, (_, i) => <B key={i} p={[-60 + i * 6.4, 0.03, 4]} s={[3, 0.01, 0.2]} c="#f2e9b4" cast={false} />)}
    {/* shop buildings behind the stalls */}
    {shops.map((n, i) => { const x = -22 + i * 11; return <group key={i} position={[x, 0, -10.5]}>
      <B p={[0, 4, 0]} s={[10.6, 8, 5]} c={["#e6d3b3", "#cfe0d8", "#ead0c4", "#e6dfc0", "#d2d8e6"][i]} />
      <B p={[0, 8.15, 0]} s={[10.8, 0.3, 5.2]} c="#7a4a32" />
      <Sign p={[0, 6.4, 2.53]} w={8.6} h={1.1} text={n} bg={["#c8352b", "#1e6bb8", "#8e44ad", "#1f8a4a", "#e0a020"][i]} size={0.5} />
      <B p={[0, 2.4, 2.52]} s={[7, 4.0, 0.08]} c="#3a3530" />
      {Array.from({ length: 3 }, (_, k) => <B key={k} p={[-3 + k * 3, 2.4, 2.6]} s={[2.4, 3.6, 0.04]} c={STALL_GOODS[(i + k) % 6]} />)}
      <Cyl p={[3.8, 9.2, 0]} r1={0.9} h={1.8} c="#1a1a1e" />
    </group>; })}
    {/* stalls with umbrellas */}
    {[-12, -5.4, 0.6, 7, 13.5].map((x, i) => <group key={i}>
      <B p={[x, 1.3, -5.2]} s={[3.6, 0.14, 1.8]} c="#8a6a4a" />
      {[[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]].map(([a, b], k) => <B key={k} p={[x + a, 0.65, -5.2 + b]} s={[0.1, 1.3, 0.1]} c="#5a4030" />)}
      {i === 2 && wares === "phone" ? Array.from({ length: 8 }, (_, k) => <PowerBank key={k} p={[x - 1.3 + (k % 4) * 0.85, 1.65, -5.5 + Math.floor(k / 4) * 0.6]} r={[-1.2, 0, 0]} k={0.8} leds={4} col={["#22252b", "#d9dde4", "#1e6bb8", "#c8352b"][k % 4]} label={false} />)
        : Array.from({ length: 6 }, (_, k) => <B key={k} p={[x - 1.3 + (k % 3) * 1.3, 1.6, -5.5 + Math.floor(k / 3) * 0.6]} s={[0.9, 0.45, 0.45]} c={STALL_GOODS[(k + i) % 6]} />)}
      <Umbrella p={[x, 0, -5.4]} a={["#e03a3a", "#1e6bb8", "#f4c20d", "#1f8a4a", "#e8742a"][i]} b="#f6f1e6" />
    </group>)}
    <Pole x={-17} z={-1.2} /><Pole x={18} z={-1.2} />
    <mesh position={[-4, 9.2, -1.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 26, 4]} /><meshStandardMaterial color="#111" /></mesh>
    <Danfo p={[-14, 0, 4.6]} rot={Math.PI / 2} /><Keke p={[12, 0, 3.2]} rot={-Math.PI / 2} />
  </group>; };

// ---------------- wheelbarrow full of power banks (placed in front of Aj) ----------------
export const Wheelbarrow: React.FC<{ p: V3; rot: number; load?: number }> = ({ p, rot, load = 1 }) => { const f = useCurrentFrame();
  return <group position={p} rotation={[0, rot, 0]}>
    <group position={[0, 0, 1.9]}>
      <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[2.0, 0.9, 2.4]} /><meshStandardMaterial color="#2f6fa8" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.5, 1.1]} rotation={[f * 0.25, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.5, 0.5, 0.25, 16]} /><meshStandardMaterial color="#15161a" /></mesh>
      {[-0.7, 0.7].map((x) => <group key={x}><B p={[x, 1.0, -1.3]} s={[0.1, 0.1, 1.6]} r={[-0.25, 0, 0]} c="#6b5a48" /><B p={[x, 0.45, -0.7]} s={[0.1, 0.9, 0.1]} c="#555" /></group>)}
      {Array.from({ length: Math.round(14 * load) }, (_, i) => <PowerBank key={i} p={[-0.6 + (i % 4) * 0.4, 1.85 + Math.floor(i / 8) * 0.3, -0.7 + (Math.floor(i / 4) % 2) * 0.9 + (i % 3) * 0.12]} r={[-1.4, (i * 0.7) % 1, 0.2 * Math.sin(i)]} k={0.75} leds={4} col={["#22252b", "#d9dde4", "#1e6bb8", "#c8352b"][i % 4]} label={false} />)}
    </group></group>; };

// ---------------- "AJ POWER" shop and the row of shops ----------------
export const ShopFront: React.FC<{ x?: number; z?: number; open?: number; small?: boolean }> = ({ x = 0, z = -8, open = 1 }) => <group position={[x, 0, z]}>
  <B p={[0, 4.2, 0]} s={[9.6, 8.4, 5]} c="#f2ece0" /><B p={[0, 8.55, 0]} s={[9.8, 0.3, 5.2]} c="#1f8a4a" />
  <Sign p={[0, 6.7, 2.53]} w={8.2} h={1.5} text="AJ POWER" bg="#111318" fg={YEL} size={0.62} e={0.35} />
  <B p={[0, 2.6, 2.52]} s={[7.4, 4.4, 0.08]} c="#2a2d33" />
  <mesh position={[0, 2.6, 2.6]}><planeGeometry args={[7.0, 4.0]} /><meshStandardMaterial color="#ffe7a8" emissive="#ffcf70" emissiveIntensity={0.5 * open} /></mesh>
  {Array.from({ length: 3 }, (_, r) => Array.from({ length: 7 }, (_, k) => <PowerBank key={`${r}${k}`} p={[-2.7 + k * 0.9, 1.3 + r * 1.1, 2.7]} k={0.9} leds={4} col={["#22252b", "#d9dde4", "#1e6bb8", "#c8352b"][(k + r) % 4]} label={false} />))}
  <B p={[0, 4.95, 3.3]} s={[8.6, 0.1, 1.6]} r={[0.25, 0, 0]} c={YEL} />
</group>;
export const ShopRow: React.FC<{ n: number }> = ({ n }) => <group>
  <MorningSky /><fog attach="fog" args={["#f2dcb5", 50, 160]} />
  <hemisphereLight args={["#fff1dc", "#7a5a3a", 1.2]} />
  <directionalLight position={[-30, 34, 26]} intensity={3.0} color="#ffe0ad" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={160} shadow-bias={-0.0005} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#b0784a" roughness={1} /></mesh>
  <B p={[0, 0, 4]} s={[300, 0.04, 7]} c="#55575c" rough={0.9} cast={false} />
  {Array.from({ length: 10 }, (_, i) => <group key={i} visible={i < n}><ShopFront x={i * 10.4} z={-8} /></group>)}
</group>;

// ---------------- factory ----------------
export const FAC = { giant: [0, 0, -30] as V3 };
export const Factory: React.FC<{ giant?: number; pct?: number }> = ({ giant = 0, pct = 100 }) => { const f = useCurrentFrame();
  return <group>
    <color attach="background" args={["#1a1d22"]} />
    <hemisphereLight args={["#dfe8ff", "#2a2420", 0.8]} />
    {[-14, 0, 14].map((x) => [-6, -20].map((z) => <group key={`${x}${z}`}><pointLight position={[x, 13, z]} intensity={60} distance={30} decay={1.3} color="#f4f0ff" />
      <B p={[x, 13.6, z]} s={[3, 0.2, 0.6]} c="#ffffff" e={2} cast={false} /></group>))}
    <directionalLight position={[10, 30, 10]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={80} />
    <B p={[0, -0.05, -14]} s={[60, 0.1, 50]} c="#6f7378" rough={0.7} />
    {Array.from({ length: 6 }, (_, i) => <B key={i} p={[-8 + i * 3.2, 0.005, -14]} s={[0.15, 0.01, 50]} c="#e8c020" cast={false} />)}
    <B p={[0, 9, -40]} s={[60, 18, 0.5]} c="#8a9098" /><B p={[-30, 9, -14]} s={[0.5, 18, 50]} c="#7f858c" /><B p={[30, 9, -14]} s={[0.5, 18, 50]} c="#7f858c" />
    {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-24 + i * 6, 14.5, -14]} s={[0.4, 0.6, 50]} c="#4a4f56" />)}
    <Sign p={[0, 15, -39.6]} w={22} h={2.6} text="AJ POWER · FACTORY" bg="#111318" fg={YEL} size={0.5} e={0.4} />
    {/* two conveyor lines with power banks gliding */}
    {[-7, 7].map((x, li) => <group key={x}>
      <B p={[x, 1.6, -14]} s={[2.4, 0.3, 36]} c="#2b2e33" /><B p={[x, 1.78, -14]} s={[2.0, 0.06, 36]} c="#15171a" />
      {Array.from({ length: 10 }, (_, k) => <B key={k} p={[x + 1.25, 0.8, -30 + k * 3.6]} s={[0.15, 1.6, 0.15]} c="#4a4f56" />)}
      {Array.from({ length: 14 }, (_, k) => { const z = -32 + ((k * 2.6 + f * 0.09 * (li ? 1 : 1.2)) % 36); return <PowerBank key={k} p={[x, 2.15, z]} r={[-Math.PI / 2, 0, 0]} k={1.3} leds={4} col={["#22252b", "#d9dde4", "#1e6bb8", "#c8352b"][k % 4]} label={false} />; })}
      {[0, 1].map((m) => <group key={m} position={[x, 0, -24 + m * 14]}>
        <B p={[0, 3.6, 0]} s={[3.2, 2.2, 2.4]} c="#e8c020" /><B p={[0, 2.4 + 0.3 * Math.abs(Math.sin(f * 0.25 + m + li)), 0]} s={[0.8, 0.6, 0.8]} c="#555b63" metal={0.6} />
        <B p={[0, 1.2, 1.4]} s={[0.4, 2.4, 0.3]} c="#c8352b" /></group>)}
    </group>)}
    {giant > 0 && <GiantBank p={FAC.giant} k={giant} pct={pct} />}
  </group>; };
/** the biggest power bank in Africa (about 30 high) */
export const GiantBank: React.FC<{ p: V3; k?: number; pct?: number; cable?: boolean; glow?: number }> = ({ p, k = 1, pct = 100, cable, glow = 1 }) => {
  const t = useTex(512, 256, (x) => { x.fillStyle = "#06080c"; x.fillRect(0, 0, 512, 256); x.fillStyle = YEL; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 150px Poppins, sans-serif"; x.fillText(`${Math.round(pct)}%`, 256, 136); }, [Math.round(pct)]);
  return <group position={p} scale={k}>
    <B p={[0, 15, 0]} s={[16, 30, 6]} c="#22252b" rough={0.35} metal={0.3} />
    <B p={[0, 30.2, 0]} s={[15, 0.4, 5]} c="#3a3e46" />
    <mesh position={[0, 20, 3.02]}><planeGeometry args={[9, 4.5]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-4.5 + i * 3, 7, 3.02]}><circleGeometry args={[0.7, 20]} /><meshBasicMaterial color={i < Math.ceil(pct / 25) ? "#4dd8ff" : "#2a2e36"} toneMapped={false} /></mesh>)}
    <Sign p={[0, 26, 3.02]} w={12} h={2.2} text="AJ POWER" bg="#22252b" fg={YEL} size={0.62} e={0.4} />
    {glow > 0 && <pointLight position={[0, 14, 10]} intensity={80 * glow} distance={40} decay={1.4} color="#9fdcff" />}
    {cable && <mesh position={[8.5, 1.0, 10]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.6, 0.6, 20, 10]} /><meshStandardMaterial color="#111" /></mesh>}
  </group>; };

// ---------------- night street with houses that light up one by one ----------------
export const NgHouse: React.FC<{ x: number; z: number; rot?: number; lit: number; c: string }> = ({ x, z, rot = 0, lit, c }) => <group position={[x, 0, z]} rotation={[0, rot, 0]}>
  <B p={[0, 2.6, 0]} s={[8, 5.2, 6]} c={c} />
  <mesh position={[0, 6.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[6.2, 2.0, 4]} /><meshStandardMaterial color="#7a8088" metalness={0.4} roughness={0.5} /></mesh>
  {[-2.6, 2.6].map((wx) => <mesh key={wx} position={[wx, 2.8, 3.02]}><planeGeometry args={[1.8, 1.6]} /><meshStandardMaterial color={lit > 0 ? "#ffcf7a" : "#0b0e14"} emissive="#ffb347" emissiveIntensity={1.4 * lit} toneMapped={false} /></mesh>)}
  <B p={[0, 1.6, 3.02]} s={[1.4, 3.2, 0.06]} c="#3a2a20" />
  {lit > 0 && <pointLight position={[0, 3, 5.5]} intensity={40 * lit} distance={20} decay={1.4} color="#ffbf6a" />}
  <B p={[0, 0.9, 6.2]} s={[9, 1.8, 0.25]} c="#c9c2b4" /><Cyl p={[3.2, 7.4, -1.6]} r1={0.7} h={1.4} c="#1a1a1e" />
</group>;
export const HC = ["#e6d3b3", "#cfe0d8", "#ead0c4", "#e6dfc0", "#d2d8e6", "#e0c6a8", "#c9dbe9"];
export const NightStreet: React.FC<{ litAt: (i: number) => number; bank?: boolean; bankPct?: number; only?: number }> = ({ litAt, bank = true, bankPct = 100 }) => <group>
  <NightSky /><fog attach="fog" args={["#070b18", 40, 160]} />
  <hemisphereLight args={["#6a7ab8", "#22263a", 1.35]} />
  <directionalLight position={[60, 50, -40]} intensity={1.2} color="#8fa8ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={30} shadow-camera-bottom={-30} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#2a2420" roughness={1} /></mesh>
  <B p={[0, 0, 0]} s={[200, 0.04, 7]} c="#3a3c40" rough={0.9} cast={false} />
  {Array.from({ length: 8 }, (_, i) => <group key={i}><NgHouse x={-40 + i * 11} z={-11} lit={litAt(i * 2)} c={HC[i % 7]} /><NgHouse x={-34.5 + i * 11} z={13} rot={Math.PI} lit={litAt(i * 2 + 1)} c={HC[(i + 3) % 7]} /></group>)}
  {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-36 + i * 14, 0, -4.6]}><Cyl p={[0, 4, 0]} r1={0.1} h={8} c="#4a4a50" />
    <B p={[0, 7.8, 0.6]} s={[0.3, 0.12, 1.4]} c="#4a4a50" /><B p={[0, 7.7, 1.1]} s={[0.4, 0.1, 0.5]} c="#fff6dc" e={litAt(i * 2.6) > 0 ? 4 : 0.1} /></group>)}
  {bank && <group position={[30, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><GiantBank p={[0, 0, 0]} k={0.5} pct={bankPct} /></group>}
</group>;

// ---------------- the city from above (lights wave out from the power bank) ----------------
export const City: React.FC<{ wave: number; dark?: boolean }> = ({ wave, dark }) => {
  const blocks = useMemo(() => { const a: { x: number; z: number; h: number; w: number; d: number }[] = []; let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 6; j++) { if (j === -1 || i === 2) continue; const r = Math.hypot(i, j + 4); const tall = r < 4 ? 6 + rnd() * 26 : 2 + rnd() * 6;
      a.push({ x: i * 6 + (rnd() - 0.5), z: j * 6 + (rnd() - 0.5), h: tall, w: 3 + rnd() * 2, d: 3 + rnd() * 2 }); } return a; }, []);
  return <group>
    <NightSky /><fog attach="fog" args={["#070b18", 60, 220]} />
    <hemisphereLight args={["#4a5a90", "#10121a", 0.45]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#14161c" roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 60]}><planeGeometry args={[600, 70]} /><meshStandardMaterial color="#0a1830" roughness={0.2} metalness={0.4} /></mesh>
    <B p={[12, 1.2, 60]} s={[3, 0.4, 70]} c="#3a3c42" />
    {blocks.map((b, i) => { const r = Math.hypot(b.x - 12, b.z + 24); const on = !dark && r < wave ? 1 : 0;
      return <group key={i} position={[b.x, 0, b.z]}>
        <mesh position={[0, b.h / 2, 0]}><boxGeometry args={[b.w, b.h, b.d]} /><meshStandardMaterial color="#20242c" roughness={0.8} emissive="#ffb24a" emissiveIntensity={on * 0.0} /></mesh>
        {on > 0 && <mesh position={[0, b.h / 2, b.d / 2 + 0.02]}><planeGeometry args={[b.w * 0.8, b.h * 0.85]} /><meshBasicMaterial color={i % 5 === 0 ? "#bfe6ff" : "#ffc46a"} transparent opacity={0.85} toneMapped={false} /></mesh>}
        {on > 0 && <mesh position={[0, b.h + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[b.w * 0.6, b.d * 0.6]} /><meshBasicMaterial color="#ffcf80" transparent opacity={0.5} toneMapped={false} /></mesh>}
      </group>; })}
    {Array.from({ length: 40 }, (_, i) => { const x = -84 + i * 4.3; const on = !dark && Math.hypot(x - 12, 6 + 24) < wave; return <mesh key={i} position={[x, 0.3, -6]}><sphereGeometry args={[0.35, 6, 4]} /><meshBasicMaterial color={on ? "#ffe0a0" : "#202020"} toneMapped={false} /></mesh>; })}
    <GiantBank p={[12, 0, -24]} k={0.6} pct={100} glow={dark ? 0 : 1} />
  </group>; };

// ---------------- government hall ----------------
const Flag: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const f = useCurrentFrame();
  return <group position={p} scale={k}><Cyl p={[0, 3, 0]} r1={0.06} h={6} c="#c9a24a" /><mesh position={[0, 5.4, 0]}><sphereGeometry args={[0.12, 8, 6]} /><meshStandardMaterial color="#e8c45a" metalness={0.7} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0.45 + i * 0.6, 4.6 + 0.05 * Math.sin(f * 0.2 + i), 0.04 * Math.sin(f * 0.25 + i * 1.3)]}><planeGeometry args={[0.6, 1.6]} /><meshStandardMaterial color={i === 1 ? "#ffffff" : "#008751"} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}</group>; };
export const HALL = { podium: [0, 0, -4] as V3, aj: [2.6, 0, 0.6] as V3, off: [-0.4, 0, -3.0] as V3 };
export const GovHall: React.FC<{ stage?: boolean }> = () => <group>
  <color attach="background" args={["#2a2018"]} />
  <hemisphereLight args={["#fff1dc", "#4a3424", 0.9]} />
  <spotLight position={[0, 14, 6]} angle={0.6} penumbra={0.6} intensity={300} distance={40} color="#fff3dc" castShadow shadow-mapSize={[1024, 1024]} />
  <pointLight position={[-6, 8, 2]} intensity={30} distance={20} color="#ffd8a0" /><pointLight position={[6, 8, 2]} intensity={30} distance={20} color="#ffd8a0" />
  <B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#5a2a20" rough={0.9} />
  <B p={[0, 0.2, -4.5]} s={[14, 0.4, 5]} c="#7a5638" />
  <B p={[0, 6, -8]} s={[30, 12, 0.4]} c="#e9dfcc" />
  {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-12.5 + i * 5, 6, -7.4]} r1={0.5} h={12} c="#f2ece0" />)}
  <B p={[0, 7.4, -7.7]} s={[7, 4.6, 0.1]} c="#008751" /><B p={[0, 7.4, -7.6]} s={[2.4, 4.6, 0.1]} c="#ffffff" />
  <mesh position={[0, 7.4, -7.5]}><circleGeometry args={[1.0, 28]} /><meshStandardMaterial color="#c9a24a" metalness={0.6} roughness={0.3} /></mesh>
  <B p={[0, 1.7, -4]} s={[1.6, 2.6, 1.0]} c="#5a3a26" /><mesh position={[0, 2.2, -3.48]}><circleGeometry args={[0.42, 24]} /><meshStandardMaterial color="#c9a24a" metalness={0.6} roughness={0.3} /></mesh>
  <Cyl p={[0.3, 3.3, -3.8]} r1={0.03} h={0.7} c="#222" rot={[0.5, 0, 0]} />
  <Flag p={[-4.5, 0.4, -6.2]} /><Flag p={[3.2, 0.4, -6.2]} />
  {Array.from({ length: 3 }, (_, r) => Array.from({ length: 8 }, (_, k) => <group key={`${r}${k}`} position={[-7 + k * 2, 0, 5 + r * 2.2]}><B p={[0, 1.2, 0]} s={[1.4, 0.12, 1.3]} c="#8a2a2a" /><B p={[0, 2.0, 0.6]} s={[1.4, 1.5, 0.1]} c="#8a2a2a" /></group>))}
  {[-6, 6].map((x) => <group key={x} position={[x, 11, -2]}><mesh><sphereGeometry args={[0.7, 12, 10]} /><meshBasicMaterial color="#fff2cc" toneMapped={false} /></mesh></group>)}
</group>;

// ---------------- Nigeria from above: the map lights up from the plug ----------------
const NG_SC = 3.2, NG_C = [8.7, 9.1];
export const ngXY = (lon: number, lat: number): [number, number] => [(lon - NG_C[0]) * NG_SC, -(lat - NG_C[1]) * NG_SC];
export const NgMap: React.FC<{ lit: number; plug?: number }> = ({ lit, plug = 0 }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); NG_OUTLINE.forEach(([lo, la], i) => { const [x, y] = ngXY(lo, la); if (i) s.lineTo(x, -y); else s.moveTo(x, -y); });
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; }, []);
  const f = useCurrentFrame(); const lagos = ngXY(3.38, 6.52);
  return <group>
    <color attach="background" args={["#05070d"]} /><NightSky />
    <hemisphereLight args={["#4a5a90", "#10121a", 0.5]} />
    <directionalLight position={[10, 30, 20]} intensity={0.8} color="#9fb2ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#070a12" roughness={1} /></mesh>
    <mesh geometry={geo}><meshStandardMaterial color="#56627a" emissive="#1c2a40" emissiveIntensity={0.6} roughness={0.6} /></mesh>
    {NG_CITIES.map(([lo, la, big], i) => { const [x, z] = ngXY(lo, la); const r = Math.hypot(x - lagos[0], z - lagos[1]); const on = clamp01(lit * 40 - r) ;
      return <group key={i} position={[x, 1.7, z]}><mesh><sphereGeometry args={[big ? 0.55 : 0.35, 10, 8]} /><meshBasicMaterial color={on > 0 ? "#fff1b0" : "#30343c"} toneMapped={false} /></mesh>
        {on > 0 && <sprite scale={[big ? 5 : 3, big ? 5 : 3, 1]}><spriteMaterial map={softTex()} color="#ffd36a" transparent opacity={0.8 * on * (0.85 + 0.15 * Math.sin(f * 0.3 + i))} depthWrite={false} /></sprite>}</group>; })}
    {/* the plug and cable going in at Lagos */}
    <group position={[lagos[0] - 3, 2.6 + 12 * (1 - ease(plug)), lagos[1] + 4]} scale={3.5}>
      <B p={[0, 0.8, 0]} s={[1.6, 1.6, 1.0]} c="#e8e8e8" /><B p={[-0.35, -0.3, 0]} s={[0.18, 0.7, 0.1]} c="#c9a24a" metal={0.7} /><B p={[0.35, -0.3, 0]} s={[0.18, 0.7, 0.1]} c="#c9a24a" metal={0.7} />
      <mesh position={[-6, 1.4, 4]} rotation={[0, 0.9, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 14, 8]} /><meshStandardMaterial color="#111" /></mesh>
    </group>
  </group>; };

// ---------------- ceremony stage (medal), calendar, banknote ----------------
export const Calendar: React.FC<{ flip: number }> = ({ flip }) => {
  const a = useTex(512, 640, (x) => { x.fillStyle = "#fbf7ee"; x.fillRect(0, 0, 512, 640); x.fillStyle = "#c8352b"; x.fillRect(0, 0, 512, 130);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "800 70px Poppins, sans-serif"; x.fillText("MARCH", 256, 92);
    x.fillStyle = "#1b1b1b"; x.font = "800 260px Poppins, sans-serif"; x.fillText("14", 256, 420); x.font = "700 44px Poppins, sans-serif"; x.fillStyle = "#666"; x.fillText("Tuesday", 256, 520); }, []);
  const b = useTex(512, 640, (x) => { x.fillStyle = "#fbf7ee"; x.fillRect(0, 0, 512, 640); x.fillStyle = "#008751"; x.fillRect(0, 0, 512, 130);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "800 64px Poppins, sans-serif"; x.fillText("MARCH", 256, 92);
    x.fillStyle = "#1b1b1b"; x.font = "800 260px Poppins, sans-serif"; x.fillText("15", 256, 400); x.fillStyle = "#008751"; x.font = "800 50px Poppins, sans-serif"; x.fillText("PUBLIC HOLIDAY", 256, 490); x.fillStyle = "#c8352b"; x.font = "800 64px Poppins, sans-serif"; x.fillText("AJ DAY", 256, 575); }, []);
  return <group>
    <color attach="background" args={["#cfe0d8"]} /><hemisphereLight args={["#fff4e2", "#7a6a5a", 1.3]} />
    <directionalLight position={[3, 5, 6]} intensity={1.6} castShadow />
    <B p={[0, 0, -0.3]} s={[20, 20, 0.2]} c="#7fb3a6" />
    <mesh position={[0, 0, 0]}><planeGeometry args={[3.2, 4]} /><meshStandardMaterial map={b} roughness={0.9} /></mesh>
    <group position={[0, 2, 0.02]} rotation={[-Math.PI * ease(flip), 0, 0]}><mesh position={[0, -2, 0]}><planeGeometry args={[3.2, 4]} /><meshStandardMaterial map={a} side={THREE.DoubleSide} roughness={0.9} /></mesh></group>
    <Cyl p={[0, 2.2, 0.05]} r1={0.08} h={0.2} c="#333" rot={[Math.PI / 2, 0, 0]} />
  </group>; };
export const Banknote: React.FC<{ portrait: THREE.Texture | null; spin?: number }> = ({ portrait, spin = 0 }) => {
  const t = useTex(1024, 480, (x) => { const g = x.createLinearGradient(0, 0, 1024, 480); g.addColorStop(0, "#cfe8c4"); g.addColorStop(1, "#8cc49a"); x.fillStyle = g; x.fillRect(0, 0, 1024, 480);
    x.strokeStyle = "#2f6a40"; x.lineWidth = 10; x.strokeRect(14, 14, 996, 452); x.lineWidth = 2; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(780, 240, 30 + i * 5, 0, Math.PI * 2); x.strokeStyle = `rgba(47,106,64,${0.06 + (i % 3) * 0.03})`; x.stroke(); }
    x.fillStyle = "#1f4a2c"; x.textAlign = "left"; x.font = "800 46px Poppins, sans-serif"; x.fillText("CENTRAL BANK OF AJ", 60, 90);
    x.font = "800 150px Poppins, sans-serif"; x.fillStyle = "#1f4a2c"; x.fillText("₦1%", 60, 300); x.font = "700 40px Poppins, sans-serif"; x.fillText("ONE PERCENT NAIRA", 64, 390);
    x.fillStyle = "#f4f0dc"; x.beginPath(); x.ellipse(800, 240, 150, 190, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#2f6a40"; x.lineWidth = 8; x.stroke(); }, []);
  return <group rotation={[0, spin, 0]}>
    <mesh castShadow><boxGeometry args={[6.4, 3.0, 0.02]} /><meshStandardMaterial color="#9fcfa6" /></mesh>
    <mesh position={[0, 0, 0.012]}><planeGeometry args={[6.4, 3.0]} /><meshStandardMaterial map={t} roughness={0.85} /></mesh>
    {portrait && <mesh position={[(800 - 512) / 1024 * 6.4, 0, 0.016]}><circleGeometry args={[0.92, 40]} /><meshStandardMaterial map={portrait} color="#bfe0b8" roughness={0.9} /></mesh>}
  </group>; };
export const Stage: React.FC = () => <group>
  <GovHall />
  <B p={[0, 0.6, 1.5]} s={[10, 1.2, 6]} c="#1a4a32" />
</group>;
export { LightBeam };
