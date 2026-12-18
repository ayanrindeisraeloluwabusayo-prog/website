// Sets for the owner's "How to Stop Your Roommate From Eating Your Food" Short: the moon, the lander, the jollof pack,
// and the family TV showing the landing live.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { NightSky } from "./lawSets";
import { softTex, MorningSky, Boulder } from "./caveSets";

type V3 = [number, number, number];
/** grey dusty ground with craters, black sky, the Earth up high */
export const Moon: React.FC = () => {
  const craters = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ x: ((i * 7.31) % 1 - 0.5) * 80, z: -((i * 3.77) % 1) * 70 + 12, r: 0.6 + ((i * 1.93) % 1) * 2.6 })), []);
  return <group>
    <NightSky />
    <hemisphereLight args={["#cfd8ff", "#3a3a40", 0.6]} />
    <directionalLight position={[30, 22, 18]} intensity={3.4} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={120} shadow-bias={-0.0005} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#9a9a96" roughness={1} /></mesh>
    {craters.map((c, i) => <group key={i} position={[c.x, 0.01, c.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[c.r, 24]} /><meshStandardMaterial color="#7d7d7a" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[c.r, c.r * 1.18, 24]} /><meshStandardMaterial color="#b4b4b0" roughness={1} /></mesh></group>)}
    <group position={[-40, 46, -120]}><mesh><sphereGeometry args={[11, 32, 24]} /><meshStandardMaterial color="#2f6fd8" emissive="#1b3f8a" emissiveIntensity={0.6} roughness={0.6} /></mesh>
      {[[3, 4, 9], [-5, -2, 8.5], [1, -6, 8.6]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[3.4, 12, 10]} /><meshStandardMaterial color="#3f9a4a" emissive="#1d4a24" emissiveIntensity={0.5} /></mesh>)}</group>
  </group>; };
/** the spacecraft: gold body, white top, four legs; flame while descending */
export const Lander: React.FC<{ p: V3; flame?: number }> = ({ p, flame = 0 }) => { const f = useCurrentFrame();
  return <group position={p}>
    <B p={[0, 2.6, 0]} s={[3.2, 2.2, 3.2]} c="#d8a83a" metal={0.7} rough={0.3} />
    <B p={[0, 4.3, 0]} s={[2.4, 1.4, 2.4]} c="#eeeeea" /><mesh position={[0, 4.4, 1.21]}><circleGeometry args={[0.4, 20]} /><meshStandardMaterial color="#26303a" roughness={0.1} /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <group key={i}><B p={[a * 1.9, 1.0, b * 1.9]} s={[0.12, 2.4, 0.12]} r={[b * 0.35, 0, -a * 0.35]} c="#cfcfcf" /><Cyl p={[a * 2.3, 0.06, b * 2.3]} r1={0.4} h={0.12} c="#cfcfcf" /></group>)}
    <B p={[0, 1.3, 1.62]} s={[0.9, 0.08, 0.9]} c="#cfcfcf" />{[0, 1, 2].map((i) => <B key={i} p={[0, 0.25 + i * 0.35, 1.9]} s={[0.8, 0.06, 0.3]} c="#cfcfcf" />)}
    <Sign p={[0, 2.6, 1.62]} w={1.6} h={0.5} text="NIGERIA" bg="#008751" size={0.55} e={0.2} />
    {flame > 0 && <group><mesh position={[0, 0.9 - flame, 0]}><coneGeometry args={[0.7, 2.2 * flame, 12]} /><meshBasicMaterial color="#ffb020" transparent opacity={0.85} toneMapped={false} /></mesh>
      <sprite position={[0, 0.4, 0]} scale={[4 * flame * (0.9 + 0.1 * Math.sin(f)), 4 * flame, 1]}><spriteMaterial map={softTex()} color="#ff8a2a" transparent opacity={0.6} depthWrite={false} /></sprite>
      <pointLight position={[0, 0.5, 0]} intensity={60 * flame} distance={14} color="#ffae5a" /></group>}
  </group>; };
/** AJ's takeaway pack of jollof, name written on the lid in marker */
export const JollofPack: React.FC<{ p: V3; open?: number; rot?: number }> = ({ p, open = 0, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.7, 0.3, 0.52]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.35} roughness={0.1} /></mesh>
  <B p={[0, 0.13, 0]} s={[0.64, 0.22, 0.46]} c="#e2561c" rough={0.95} />
  <group position={[0, 0.32, -0.26]} rotation={[-2.0 * open, 0, 0]}><B p={[0, 0, 0.26]} s={[0.72, 0.04, 0.54]} c="#d02a2a" />
    <Sign p={[0, 0.025, 0.26]} w={0.5} h={0.22} text="AJ" bg="#f4efe2" fg="#111" size={0.8} r={[-Math.PI / 2, 0, 0]} e={0.1} /></group>
</group>;
/** the family TV with the landing live on Naija News 24 */
export const MoonTV: React.FC<{ s?: number; p: V3; rot?: number; k?: number }> = ({ s = 0, p, rot = 0, k = 1 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 640; cv.height = 360; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; x.fillStyle = "#05060a"; x.fillRect(0, 0, 640, 360); x.fillStyle = "#9a9a96"; x.fillRect(0, 230, 640, 130);
  x.fillStyle = "#2f6fd8"; x.beginPath(); x.arc(520, 70, 34, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#d8a83a"; x.fillRect(150, 150, 90, 70); x.fillStyle = "#eeeeea"; x.fillRect(165, 120, 60, 32);
  const ax = 300 + 2 * ((f - s) % 60); x.fillStyle = "#f2f2f0"; x.fillRect(ax, 170, 26, 60); x.beginPath(); x.arc(ax + 13, 160, 16, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#e3262f"; x.fillRect(16, 16, 110, 40); x.fillStyle = "#fff"; x.font = "800 28px Poppins, sans-serif"; x.fillText("LIVE", 36, 46);
  x.fillStyle = "#e3262f"; x.fillRect(0, 300, 640, 50); x.fillStyle = "#fff"; x.font = "800 24px Poppins, sans-serif"; x.fillText("NAIJA NEWS 24 · FIRST NIGERIAN ON THE MOON", 16, 333);
  tex.t.needsUpdate = true;
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    <B p={[0, 0, -0.06]} s={[3.4, 2.0, 0.12]} c="#111" /><mesh><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 1.5]} intensity={8} distance={7} color="#cfe0ff" /></group>; };

// ===================== the first part: the flat, the bank, Switzerland, the rocket =====================
const steam = (f: number, n = 5, h = 1.6) => Array.from({ length: n }, (_, i) => { const t = ((f * 0.03 + i / n) % 1);
  return <sprite key={i} position={[0.1 * Math.sin(i * 2 + f * 0.05), t * h, 0]} scale={[0.4 + t * 0.8, 0.4 + t * 0.8, 1]}><spriteMaterial map={softTex()} color="#ffffff" transparent opacity={0.35 * (1 - t)} depthWrite={false} /></sprite>; });
/** a fridge; lock: chain + padlock across the doors */
export const Fridge: React.FC<{ p: V3; rot?: number; lock?: boolean }> = ({ p, rot = 0, lock }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 2.2, 0]} s={[2.0, 4.4, 1.8]} c="#e8ecef" rough={0.3} metal={0.2} /><B p={[0, 3.0, 0.91]} s={[1.96, 0.03, 0.02]} c="#9aa0a8" />
  {[1.6, 3.6].map((y) => <B key={y} p={[0.75, y, 0.94]} s={[0.08, 0.8, 0.08]} c="#9aa0a8" metal={0.6} />)}
  {lock && <group position={[0, 3.0, 0.98]}>{[-1, 1].map((k) => <mesh key={k} rotation={[0, 0, k * 0.6]}><boxGeometry args={[2.3, 0.08, 0.06]} /><meshStandardMaterial color="#6a6f77" metalness={0.8} roughness={0.3} /></mesh>)}
    <B p={[0, -0.15, 0.05]} s={[0.4, 0.45, 0.14]} c="#d8b02a" metal={0.8} rough={0.25} /><mesh position={[0, 0.15, 0.05]}><torusGeometry args={[0.14, 0.035, 6, 14, Math.PI]} /><meshStandardMaterial color="#9aa0a8" metalness={0.9} /></mesh></group>}
</group>;
/** the flat's kitchen: counter, gas cooker with the pot of jollof, top cupboards (one can open), fridge, small table */
export const KIT = { cooker: [-3.4, 0, -4.4] as V3, cupboard: [-1.2, 4.6, -5.2] as V3, fridge: [4.6, 0, -5.0] as V3, table: [1.4, 0, 0.6] as V3, hall: [6.6, 0, 1.0] as V3 };
export const Kitchen: React.FC<{ s?: number; cup?: number; pot?: boolean; fridge?: "none" | "plain" | "lock"; night?: boolean; children?: React.ReactNode }> = ({ s = 0, cup = 0, pot = true, fridge = "plain", night, children }) => { const f = useCurrentFrame() + s;
  return <group>
    <color attach="background" args={[night ? "#05070c" : "#e9e1d2"]} />
    <hemisphereLight args={night ? ["#8a9cd8", "#222638", 1.3] : ["#fff4e2", "#6b5a48", 1.2]} />
    <pointLight position={[0, 6, 0]} intensity={night ? 8 : 26} distance={18} decay={1.2} color={night ? "#9fb8ff" : "#fff0d8"} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    <B p={[0, -0.05, 0]} s={[16, 0.1, 14]} c="#c9b89c" rough={0.6} />
    {Array.from({ length: 8 }, (_, i) => Array.from({ length: 7 }, (_, j) => <B key={`${i}${j}`} p={[-7 + i * 2, 0.003, -6 + j * 2]} s={[1.96, 0.005, 1.96]} c={(i + j) % 2 ? "#d8c8ac" : "#c4b292"} cast={false} />))}
    <B p={[0, 3.2, -6]} s={[16, 6.4, 0.3]} c="#f0d9a8" /><B p={[-8, 3.2, 0]} s={[0.3, 6.4, 14]} c="#e8cf9c" /><B p={[0, 6.45, 0]} s={[16, 0.1, 14]} c="#f4f1ea" />
    {/* counter + tiles */}
    <B p={[-2.4, 1.0, -5.2]} s={[7.6, 2.0, 1.4]} c="#7a5638" /><B p={[-2.4, 2.04, -5.2]} s={[7.8, 0.08, 1.5]} c="#e8e2d6" />
    {Array.from({ length: 10 }, (_, i) => Array.from({ length: 2 }, (_, j) => <B key={`t${i}${j}`} p={[-6.1 + i * 0.8, 2.5 + j * 0.8, -5.83]} s={[0.76, 0.76, 0.02]} c={(i + j) % 2 ? "#ffffff" : "#d8ecf0"} cast={false} />))}
    {/* gas cooker + pot of jollof */}
    <group position={[KIT.cooker[0], 2.08, KIT.cooker[2] - 0.8]}><B p={[0, 0.06, 0]} s={[1.6, 0.12, 1.0]} c="#2a2a2e" />{[-0.4, 0.4].map((x) => <mesh key={x} position={[x, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.12, 0.22, 16]} /><meshBasicMaterial color={x < 0 ? "#3d8bff" : "#333"} toneMapped={false} /></mesh>)}
      {pot && <group position={[-0.4, 0.15, 0]}><Cyl p={[0, 0.3, 0]} r1={0.42} h={0.6} c="#b0b4ba" seg={20} /><mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.38, 20]} /><meshStandardMaterial color="#e2561c" roughness={0.9} /></mesh>
        <group position={[0, 0.7, 0]}>{steam(f)}</group></group>}</group>
    {/* top cupboards; the middle one opens */}
    {[-5.0, -3.4, 0.6].map((x) => <B key={x} p={[x, 4.6, -5.45]} s={[1.5, 1.6, 0.9]} c="#9a6a44" />)}
    <B p={[-1.2, 4.6, -5.6]} s={[1.5, 1.6, 0.6]} c="#6a4a30" />
    <group position={[-1.95, 4.6, -5.0]} rotation={[0, -2.0 * cup, 0]}><B p={[0.75, 0, 0]} s={[1.5, 1.6, 0.08]} c="#9a6a44" /><B p={[1.3, -0.4, 0.06]} s={[0.08, 0.3, 0.06]} c="#c9a46b" /></group>
    {/* fridge, table + chairs */}
    {fridge === "none" ? <mesh position={[KIT.fridge[0], 0.01, KIT.fridge[2]]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 1.8]} /><meshStandardMaterial color="#e6d6b8" /></mesh>
      : <Fridge p={KIT.fridge} lock={fridge === "lock"} />}
    <group position={KIT.table}><B p={[0, 1.3, 0]} s={[2.6, 0.1, 1.6]} c="#8a6a4a" />{[[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]].map(([a, b], i) => <B key={i} p={[a, 0.65, b]} s={[0.1, 1.3, 0.1]} c="#5a4030" />)}</group>
    <B p={[8, 3.2, 3.6]} s={[0.3, 6.4, 6.8]} c="#e8cf9c" /><B p={[8, 2.4, -1.4]} s={[0.2, 4.8, 2.0]} c="#5a3a22" />
    {children}
  </group>; };
/** the mini safe with a dial; open 0..1 swings the door */
export const MiniSafe: React.FC<{ p: V3; rot?: number; open?: number; spin?: number }> = ({ p, rot = 0, open = 0, spin = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 0.5, 0]} s={[1.1, 1.0, 1.0]} c="#3a3e46" metal={0.6} rough={0.35} /><B p={[0, 0.5, 0.2]} s={[0.9, 0.8, 0.62]} c="#15171a" />
  <group position={[-0.5, 0.5, 0.51]} rotation={[0, -1.9 * open, 0]}><B p={[0.5, 0, 0]} s={[1.0, 0.9, 0.08]} c="#4a4f58" metal={0.6} rough={0.3} />
    <group position={[0.5, 0.05, 0.06]} rotation={[0, 0, spin]}><Cyl p={[0, 0, 0]} r1={0.17} h={0.06} c="#c9c9c9" rot={[Math.PI / 2, 0, 0]} /><B p={[0, 0.12, 0.04]} s={[0.03, 0.08, 0.02]} c="#c8352b" /></group>
    <B p={[0.82, -0.18, 0.06]} s={[0.06, 0.2, 0.06]} c="#c9c9c9" /></group>
</group>;
/** an empty plate with "Thank you, AJ" written in sauce */
export const Plate: React.FC<{ p: V3 }> = ({ p }) => {
  const t = useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d")!; x.fillStyle = "#ffffff"; x.beginPath(); x.arc(256, 256, 250, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#dfe6ec"; x.lineWidth = 14; x.beginPath(); x.arc(256, 256, 200, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 40; i++) { x.fillStyle = "rgba(226,86,28,0.8)"; x.beginPath(); x.ellipse(120 + ((i * 97) % 280), 120 + ((i * 53) % 280), 6, 3, i, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = "#c8352b"; x.font = "italic 700 64px Georgia, serif"; x.textAlign = "center"; x.fillText("Thank you,", 256, 240); x.font = "italic 800 96px Georgia, serif"; x.fillText("AJ ♥", 256, 340);
    const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; return tt; }, []);
  return <group position={p}><mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.55, 40]} /><meshStandardMaterial map={t} roughness={0.3} /></mesh>
    <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.56, 0.45, 0.04, 40]} /><meshStandardMaterial color="#f4f4f2" /></mesh></group>; };
/** a meat mallet pounding up and down (on the counter) */
export const Mallet: React.FC<{ p: V3; s?: number }> = ({ p, s = 0 }) => { const f = useCurrentFrame() + s; const up = Math.abs(Math.sin(f * 0.45));
  return <group position={p}><B p={[0, 0.05, 0]} s={[0.9, 0.1, 0.6]} c="#a8584a" />
    <group position={[0.1, 0.25 + 0.6 * up, 0]} rotation={[0, 0, 0.3 + 0.6 * up]}><B p={[0, 0, 0]} s={[0.35, 0.22, 0.22]} c="#9aa0a8" metal={0.7} /><B p={[0.5, 0, 0]} s={[0.8, 0.07, 0.07]} c="#5a3a22" /></group></group>; };
/** a bank hall: columns, counter, round vault door, wall of deposit boxes */
export const BankHall: React.FC<{ snow?: boolean; children?: React.ReactNode }> = ({ snow, children }) => <group>
  <color attach="background" args={["#2a2420"]} />
  <hemisphereLight args={["#fff1dc", "#4a3424", 1.1]} />
  <pointLight position={[0, 8, 2]} intensity={40} distance={30} decay={1.2} color="#fff0d8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  <B p={[0, -0.05, 0]} s={[24, 0.1, 20]} c={snow ? "#e9e4da" : "#d9cfbd"} rough={0.3} />
  <B p={[0, 5, -8]} s={[24, 10, 0.4]} c={snow ? "#f4f1ea" : "#e9dfcc"} />
  {Array.from({ length: 5 }, (_, i) => <Cyl key={i} p={[-9 + i * 4.5, 5, -6.8]} r1={0.45} h={10} c="#f2ece0" />)}
  {/* round vault door */}
  <group position={[5.5, 3.4, -7.7]}><mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2.6, 2.6, 0.5, 32]} /><meshStandardMaterial color="#9aa0a8" metalness={0.8} roughness={0.3} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <B key={i} p={[Math.cos(i * 1.047) * 1.2, Math.sin(i * 1.047) * 1.2, 0.32]} s={[0.9, 0.12, 0.12]} r={[0, 0, i * 1.047]} c="#5a5f68" metal={0.8} />)}
    <Cyl p={[0, 0, 0.36]} r1={0.4} h={0.2} c="#5a5f68" rot={[Math.PI / 2, 0, 0]} /></group>
  {/* wall of deposit boxes */}
  <group position={[-5.0, 0, -7.75]}>{Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, k) => <group key={`${r}${k}`} position={[-2.5 + k * 1.0, 0.8 + r * 0.9, 0]}>
    <B p={[0, 0, 0]} s={[0.94, 0.84, 0.1]} c="#b8955a" metal={0.6} rough={0.35} /><Cyl p={[0, 0, 0.07]} r1={0.06} h={0.05} c="#3a3e46" rot={[Math.PI / 2, 0, 0]} /></group>))}</group>
  <B p={[0, 1.2, -3]} s={[7, 2.4, 1.2]} c="#5a3a26" /><B p={[0, 2.45, -3]} s={[7.2, 0.1, 1.4]} c="#e8e2d6" />
  <Sign p={[0, 8.6, -7.75]} w={9} h={1.2} text={snow ? "BANK OF THE ALPS" : "NATIONAL BANK"} bg="#1c2a4a" fg="#e8c45a" size={0.5} e={0.2} />
  {children}
</group>;
/** Switzerland: snowy mountains, pines, a white bank with a red flag */
export const Swiss: React.FC = () => <group>
  <MorningSky /><fog attach="fog" args={["#e8eef6", 60, 240]} />
  <hemisphereLight args={["#ffffff", "#8aa0b8", 1.5]} />
  <directionalLight position={[-30, 34, 26]} intensity={3.0} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={150} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#f4f7fa" roughness={1} /></mesh>
  {[[-40, -90, 40], [10, -110, 55], [55, -95, 42], [-80, -120, 50]].map(([x, z, h], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, h / 2, 0]}><coneGeometry args={[h * 0.8, h, 6]} /><meshStandardMaterial color="#8a96a8" flatShading /></mesh>
    <mesh position={[0, h * 0.78, 0]}><coneGeometry args={[h * 0.36, h * 0.45, 6]} /><meshStandardMaterial color="#ffffff" flatShading /></mesh></group>)}
  {Array.from({ length: 12 }, (_, i) => <group key={i} position={[-22 + (i % 6) * 8.5 + (i > 5 ? 4 : 0), 0, -14 - (i > 5 ? 8 : 0)]}><Cyl p={[0, 0.6, 0]} r1={0.25} h={1.2} c="#5a3a22" />
    {[0, 1, 2].map((k) => <mesh key={k} position={[0, 1.6 + k * 1.1, 0]}><coneGeometry args={[1.6 - k * 0.4, 1.8, 8]} /><meshStandardMaterial color="#2f5a3a" flatShading /></mesh>)}</group>)}
  <group position={[0, 0, -6]}><B p={[0, 3.5, 0]} s={[12, 7, 6]} c="#f6f4ee" /><mesh position={[0, 8.0, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[9, 2.4, 4]} /><meshStandardMaterial color="#7a3a2a" /></mesh>
    {[-4, 0, 4].map((x) => <B key={x} p={[x, 4.6, 3.02]} s={[1.6, 1.8, 0.05]} c="#8fb8d8" />)}<B p={[0, 1.4, 3.02]} s={[2.0, 2.8, 0.06]} c="#5a3a22" />
    <Sign p={[0, 6.4, 3.05]} w={7} h={0.9} text="BANK OF THE ALPS" bg="#1c2a4a" fg="#e8c45a" size={0.5} e={0.2} />
    <Cyl p={[7.5, 4, 3]} r1={0.08} h={8} c="#cfcfcf" /><B p={[8.4, 7.2, 3]} s={[1.8, 1.4, 0.05]} c="#d52b1e" /><B p={[8.4, 7.2, 3.03]} s={[0.9, 0.28, 0.02]} c="#ffffff" /><B p={[8.4, 7.2, 3.03]} s={[0.28, 0.9, 0.02]} c="#ffffff" /></group>
</group>;
/** the rocket with AJ's jollof on board; lift 0..1 */
export const Rocket: React.FC<{ p: V3; lift?: number }> = ({ p, lift = 0 }) => { const f = useCurrentFrame(); const y = 40 * lift * lift;
  return <group position={p}>
    <B p={[0, 0.3, 0]} s={[10, 0.6, 10]} c="#6a6f77" /><B p={[4, 7, 0]} s={[1, 14, 1]} c="#c8352b" />
    <group position={[0, y, 0]}>
      <Cyl p={[0, 7, 0]} r1={1.6} h={12} c="#f4f4f2" seg={24} /><mesh position={[0, 14.5, 0]}><coneGeometry args={[1.6, 3, 24]} /><meshStandardMaterial color="#c8352b" /></mesh>
      {[0, 1, 2, 3].map((i) => <B key={i} p={[Math.cos(i * 1.571) * 1.9, 2.0, Math.sin(i * 1.571) * 1.9]} s={[0.15, 2.6, 1.2]} r={[0, -i * 1.571, 0]} c="#c8352b" />)}
      <Sign p={[0, 8, 1.62]} w={2.2} h={4.6} text="AJ'S JOLLOF" bg="#f4f4f2" fg="#e2561c" size={0.16} e={0.05} />
      <B p={[0, 11, 1.58]} s={[1.6, 0.6, 0.05]} c="#008751" />
      {lift > 0 && <group><mesh position={[0, -1.2, 0]}><coneGeometry args={[1.3, 4, 14]} /><meshBasicMaterial color="#ffb020" transparent opacity={0.9} toneMapped={false} /></mesh><pointLight position={[0, -1, 0]} intensity={120} distance={30} color="#ffae5a" /></group>}
    </group>
    {lift > 0 && Array.from({ length: 10 }, (_, i) => { const t = ((f * 0.04 + i / 10) % 1); return <sprite key={i} position={[Math.cos(i * 2.4) * t * 9, 0.8 + t * 2, Math.sin(i * 2.4) * t * 9]} scale={[3 + t * 6, 3 + t * 6, 1]}><spriteMaterial map={softTex()} color="#d8d8d8" transparent opacity={0.6 * (1 - t)} depthWrite={false} /></sprite>; })}
  </group>; };
export { Boulder };
