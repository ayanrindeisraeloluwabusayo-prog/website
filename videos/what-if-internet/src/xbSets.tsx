// Sets for the owner's "How to Fix One Christmas Light That Won't Come On" Short: Aj's house at night covered in lights
// (one bulb in the middle stays dark), the neighbourhood glowing, the Earth seen from space with one bright dot, a
// neutral state hall (national switch-on stage, committee), the big bulb close-up, and the plug that was never in.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { NgHouse } from "./onePctSets";
import { Dome } from "./bfSets";
import { XmasTree } from "./xmSets";

type V3 = [number, number, number];
const COLS = ["#ff4d4d", "#ffd23f", "#4dd2ff", "#7dff6a", "#ff7ae0"];

/** Aj's house wrapped in light strings; on 0..1 = power; dark = the one bulb in the middle stays off; plug = cable and plug in front */
export const LIGHT_MID: V3 = [0, 4.0, -2.9];
export const LitHouse: React.FC<{ on?: number; dark?: boolean; s?: number; plug?: boolean; plugged?: boolean; children?: React.ReactNode }> = ({ on = 1, dark = true, s = 0, plug, plugged, children }) => {
  const f = useCurrentFrame() + s;
  const bulbs = useMemo(() => { const a: V3[] = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30; a.push([-4.2 + 8.4 * t, 5.3 + 0.25 * Math.sin(t * Math.PI * 6), -2.95]); }       // under the eaves
    for (let i = 0; i <= 18; i++) { const t = i / 18; a.push([-4.2 + 4.2 * t, 5.8 + 1.8 * t, -2.9]); a.push([4.2 - 4.2 * t, 5.8 + 1.8 * t, -2.9]); } // roof edges
    for (let i = 0; i <= 14; i++) { const t = i / 14; a.push([-4.15, 0.4 + 4.8 * t, -2.9]); a.push([4.15, 0.4 + 4.8 * t, -2.9]); } // corners
    for (let i = 0; i <= 10; i++) { const t = i / 10; a.push([-3.6 + 2.0 * t, 3.8, -2.9]); a.push([1.6 + 2.0 * t, 3.8, -2.9]); a.push([-1.4 + 2.8 * t, 3.95 + 0.1 * Math.sin(t * 9), -2.9]); } // a garland across the middle
    for (let i = 0; i < 14; i++) a.push([-6 + (i % 7) * 2, 0.9 + Math.floor(i / 7) * 0.02, 3.0]); // along the front wall
    return a; }, []);
  const k = Math.max(0, Math.min(1, on));
  return <group>
    <Dome top="#060a1c" hor="#1b2448" /><fog attach="fog" args={["#141a34", 40, 160]} />
    <hemisphereLight args={["#7f8fd0", "#1a1410", 0.35 + 0.25 * k]} />
    <directionalLight position={[-20, 30, 20]} intensity={0.25} color="#9fb4ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#2a2a24" roughness={1} /></mesh>
    <B p={[0, 0, 9]} s={[200, 0.04, 7]} c="#26272c" rough={0.9} cast={false} />
    <NgHouse x={0} z={-6} lit={0.25} c="#c9b89a" />
    {[-15, 15, -30, 30].map((x, i) => <NgHouse key={x} x={x} z={-6} lit={0.3 + 0.7 * k} c={["#cfe0d8", "#ead0c4", "#d2d8e6", "#e6dfc0"][i]} />)}
    {/* the light strings */}
    {bulbs.map((b, i) => { const isMid = dark && Math.abs(b[0] - LIGHT_MID[0]) < 0.05 && Math.abs(b[1] - LIGHT_MID[1]) < 0.2; const tw = (Math.floor(f / 6) + i) % 4 !== 0;
      const lit = k > 0.05 && !isMid; const c = COLS[i % 5];
      return <mesh key={i} position={b}><sphereGeometry args={[isMid ? 0.13 : 0.1, 8, 6]} /><meshStandardMaterial color={lit ? c : "#3a3a3a"} emissive={lit ? c : "#000"} emissiveIntensity={lit ? (tw ? 2.2 : 1.0) * k : 0} toneMapped={false} /></mesh>; })}
    {dark && <mesh position={LIGHT_MID}><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color="#2a2a2a" roughness={0.3} /></mesh>}
    {k > 0.05 && <><pointLight position={[0, 6, 4]} intensity={28 * k} distance={30} decay={1.4} color="#ffd9a0" /><pointLight position={[-5, 3, 3]} intensity={10 * k} distance={14} color="#ff7ae0" /><pointLight position={[5, 3, 3]} intensity={10 * k} distance={14} color="#4dd2ff" /></>}
    {/* a lit Christmas tree in the yard */}
    <XmasTree p={[6.5, 0, 1.0]} k={1.2} />
    {plug && <PlugSocket p={[-3.0, 0, 1.6]} plugged={plugged} />}
    {children}
  </group>; };
/** the wall socket on a post and the plug lying on the grass (or pushed in) */
export const PlugSocket: React.FC<{ p: V3; plugged?: boolean }> = ({ p, plugged }) => <group position={p}>
  <B p={[0, 0.6, 0]} s={[0.16, 1.2, 0.16]} c="#5a5f68" /><B p={[0, 1.2, 0.1]} s={[0.5, 0.5, 0.08]} c="#f4f1ea" />
  {[-0.08, 0.08].map((x) => <B key={x} p={[x, 1.22, 0.145]} s={[0.04, 0.1, 0.01]} c="#111" />)}
  <group position={plugged ? [0, 1.22, 0.2] : [0.6, 0.06, 0.4]} rotation={plugged ? [0, 0, 0] : [Math.PI / 2, 0, 0.6]}>
    <B p={[0, 0, 0.08]} s={[0.24, 0.3, 0.16]} c="#16171a" />{[-0.07, 0.07].map((x) => <B key={x} p={[x, 0, -0.03]} s={[0.03, 0.03, 0.12]} c="#c9a24a" metal={0.8} />)}</group>
  {/* the cable running back to the house */}
  <mesh position={[0.3, 0.03, -2.2]} rotation={[Math.PI / 2, 0, 0.2]}><cylinderGeometry args={[0.025, 0.025, 5, 6]} /><meshStandardMaterial color="#111" /></mesh>
</group>;
/** one big bulb on its wire: lit or dark, close up */
export const BigBulb: React.FC<{ p: V3; lit?: boolean; k?: number; others?: boolean; s?: number }> = ({ p, lit, k = 1, others = true, s = 0 }) => { const f = useCurrentFrame() + s;
  return <group>
    <color attach="background" args={["#0a0f24"]} /><ambientLight intensity={0.5} /><pointLight position={[2, 3, 4]} intensity={20} distance={20} />
    <mesh position={[0, p[1] + 0.9 * k, p[2]]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 14, 6]} /><meshStandardMaterial color="#1a2a1a" /></mesh>
    {others && [-3, -2, -1, 1, 2, 3].map((x, i) => <group key={x} position={[x * 1.15 * k, p[1], p[2]]}><mesh position={[0, 0.5 * k, 0]}><cylinderGeometry args={[0.12 * k, 0.12 * k, 0.3 * k, 10]} /><meshStandardMaterial color="#2a5a2a" /></mesh>
      <mesh scale={[1, 1.3, 1]}><sphereGeometry args={[0.32 * k, 14, 10]} /><meshStandardMaterial color={COLS[i % 5]} emissive={COLS[i % 5]} emissiveIntensity={(Math.floor(f / 6) + i) % 4 ? 2.2 : 1.2} toneMapped={false} /></mesh></group>)}
    <group position={p} scale={k}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.13, 0.13, 0.32, 12]} /><meshStandardMaterial color="#2a5a2a" metalness={0.4} /></mesh>
      <mesh scale={[1, 1.3, 1]}><sphereGeometry args={[0.34, 18, 14]} /><meshStandardMaterial color={lit ? "#fff2b0" : "#8a8a86"} emissive={lit ? "#ffe680" : "#000"} emissiveIntensity={lit ? 3 : 0} transparent opacity={lit ? 1 : 0.8} roughness={0.15} toneMapped={false} /></mesh>
      <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.08, 0.015, 6, 12]} /><meshStandardMaterial color="#333" /></mesh>
      {lit && <pointLight intensity={30} distance={8} color="#ffe680" />}</group>
  </group>; };
/** the Earth from space, with one bright dot of light */
export const EarthView: React.FC<{ s?: number; glow?: number }> = ({ s = 0, glow = 1 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512; const x = cv.getContext("2d")!;
    x.fillStyle = "#0b2a6a"; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#1f4a2a";
    [[180, 160, 120, 90], [300, 330, 70, 120], [520, 170, 110, 80], [560, 320, 80, 110], [760, 190, 140, 90], [860, 380, 70, 50]].forEach(([cx, cy, rx, ry]) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2); x.fill(); });
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,220,150,${0.15 + (i % 5) * 0.05})`; x.fillRect((i * 337) % 1024, 120 + ((i * 97) % 280), 2, 2); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  const stars = useMemo(() => Array.from({ length: 200 }, (_, i) => [((i * 7919) % 200) - 100, ((i * 104729) % 120) - 40, -60 - (i % 30)] as V3), []);
  return <group>
    <color attach="background" args={["#02030a"]} /><ambientLight intensity={0.25} /><directionalLight position={[-10, 4, 8]} intensity={2.2} />
    {stars.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.12, 4, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    <group rotation={[0.25, -0.6 + (f - s) * 0.0015, 0]}><mesh><sphereGeometry args={[6, 48, 32]} /><meshStandardMaterial map={tex} roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.08} /></mesh>
      <mesh scale={1.04}><sphereGeometry args={[6, 32, 20]} /><meshBasicMaterial color="#6fb3ff" transparent opacity={0.12} /></mesh>
      <group position={[1.2, 2.1, 5.55]}><mesh><sphereGeometry args={[0.18 + 0.03 * Math.sin(f / 3), 12, 8]} /><meshBasicMaterial color="#fff6c0" toneMapped={false} /></mesh>
        {glow > 0 && <mesh><sphereGeometry args={[0.6, 16, 12]} /><meshBasicMaterial color="#ffd23f" transparent opacity={0.25 * glow} /></mesh>}</group></group>
  </group>; };
/** a neutral state hall: blue drapes, podium, rows of seats; sign above; stage adds the giant switch and a tree; committee adds a long table */
export const StateHall: React.FC<{ sign?: string; stage?: boolean; committee?: boolean; lever?: number; children?: React.ReactNode }> = ({ sign, stage, committee, lever = 0, children }) => <group>
  <color attach="background" args={["#1c1a26"]} />
  <hemisphereLight args={["#fff1dc", "#3a3040", 0.9]} />
  <spotLight position={[0, 14, 6]} angle={0.6} penumbra={0.6} intensity={300} distance={40} color="#fff3dc" castShadow shadow-mapSize={[1024, 1024]} />
  <pointLight position={[-6, 8, 2]} intensity={30} distance={20} color="#ffd8a0" /><pointLight position={[6, 8, 2]} intensity={30} distance={20} color="#ffd8a0" />
  <B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#3a2a40" rough={0.9} /><B p={[0, 0.2, -4.5]} s={[14, 0.4, 5]} c="#5a4638" />
  <B p={[0, 6, -8]} s={[30, 12, 0.4]} c="#e9e4da" />
  {[-10, -6, 6, 10].map((x) => <B key={x} p={[x, 6, -7.6]} s={[2.6, 12, 0.2]} c="#1e3a8a" />)}
  {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-12.5 + i * 5, 6, -7.4]} r1={0.5} h={12} c="#f2ece0" />)}
  {sign && <Sign p={[0, 8.2, -7.7]} w={9} h={1.2} text={sign} bg="#1e3a8a" fg="#ffd23f" size={0.45} e={0.3} />}
  {!committee && <><B p={[0, 1.7, -4]} s={[1.6, 2.6, 1.0]} c="#5a3a26" /><mesh position={[0, 2.2, -3.48]}><circleGeometry args={[0.42, 24]} /><meshStandardMaterial color="#c9a24a" metalness={0.6} roughness={0.3} /></mesh></>}
  {committee && <><B p={[0, 1.35, -4.2]} s={[9, 0.12, 1.4]} c="#3a2418" />{[-4.2, 4.2].map((x) => <B key={x} p={[x, 0.85, -4.2]} s={[0.12, 1.0, 1.2]} c="#2a1810" />)}
    {[-3, -1.5, 0, 1.5, 3].map((x) => <B key={x} p={[x, 1.43, -4.0]} s={[0.5, 0.03, 0.4]} c="#f4f1ea" />)}</>}
  {stage && <><XmasTree p={[-5.2, 0.4, -5.0]} k={1.8} />
    <group position={[3.4, 0.4, -4.4]}><B p={[0, 1.0, 0]} s={[1.2, 2.0, 0.8]} c="#c8202a" /><Sign p={[0, 1.6, 0.41]} w={1.0} h={0.3} text="LIGHTS" bg="#c8202a" fg="#fff" size={0.6} e={0.3} />
      <group position={[0, 1.0, 0.45]} rotation={[-0.9 + 1.8 * lever, 0, 0]}><Cyl p={[0, 0.45, 0]} r1={0.06} h={0.9} c="#c9ced6" /><mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color="#111" /></mesh></group></group>
    <group position={[-1.8, 0, 2.6]}>{[-0.4, 0.4].map((x) => <Cyl key={x} p={[x, 0.9, 0]} r1={0.03} h={1.8} c="#222" rot={[0, 0, x * 0.4]} />)}<B p={[0, 1.95, 0]} s={[0.5, 0.4, 0.8]} c="#16171a" /><Cyl p={[0, 1.95, -0.5]} r1={0.14} h={0.2} c="#333" rot={[Math.PI / 2, 0, 0]} />
      <Sign p={[0.26, 2.0, 0]} w={0.5} h={0.18} text="LIVE" bg="#e3262f" fg="#fff" r={[0, Math.PI / 2, 0]} size={0.7} e={0.4} /></group></>}
  {Array.from({ length: 3 }, (_, r) => Array.from({ length: 8 }, (_, k) => <group key={`${r}${k}`} position={[-7 + k * 2, 0, 6 + r * 2.2]}><B p={[0, 1.0, 0]} s={[1.4, 0.12, 1.3]} c="#6a2a3a" /><B p={[0, 1.6, 0.6]} s={[1.4, 1.2, 0.12]} c="#6a2a3a" /></group>))}
  {children}
</group>;
/** a TV news screen with a headline */
export const NewsScreen: React.FC<{ s?: number; head: string; sub?: string; p: V3; rot?: number; k?: number; house?: boolean }> = ({ s = 0, head, sub = "LIVE", p, rot = 0, k = 1, house = true }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 640; cv.height = 360; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; x.fillStyle = "#0a1030"; x.fillRect(0, 0, 640, 360);
  if (house) { x.fillStyle = "#e6d3b3"; x.fillRect(230, 140, 180, 110); x.fillStyle = "#7a8088"; x.beginPath(); x.moveTo(215, 140); x.lineTo(320, 85); x.lineTo(425, 140); x.fill();
    for (let i = 0; i < 26; i++) { x.fillStyle = COLS[(i + Math.floor(f / 6)) % 5]; x.beginPath(); x.arc(225 + i * 7.5, 138 + 4 * Math.sin(i), 4, 0, Math.PI * 2); x.fill(); } }
  x.fillStyle = "#e3262f"; x.fillRect(16, 16, 140, 40); x.fillStyle = "#fff"; x.font = "800 26px Poppins, sans-serif"; x.textAlign = "left"; x.fillText(sub, 30, 45);
  x.fillStyle = "#1e3a8a"; x.fillRect(0, 290, 640, 62); x.fillStyle = "#fff"; x.font = "800 24px Poppins, sans-serif"; x.fillText(head, 14, 330);
  tex.t.needsUpdate = true;
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    <B p={[0, 0, -0.06]} s={[3.4, 2.0, 0.12]} c="#111" /><mesh><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 1.5]} intensity={8} distance={7} color="#cfe0ff" /></group>; };
