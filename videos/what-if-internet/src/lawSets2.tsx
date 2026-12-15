// More sets for "What if all laws disappeared tomorrow?": downtown shops, fire, shop inside, market, water pump,
// cooking pot, flood water, the island and the sea, a small boat, a sailing ship, the law stone, the street meeting.
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign, Street, Car, StreetLamp, NightSky, Tree, useTex } from "./lawSets";
import { Boulder, MorningSky, softTex } from "./caveSets";

type V3 = [number, number, number];

// ---------------- fire (flickering, for the blackout and the island) ----------------
export const Fire: React.FC<{ p: V3; k?: number; light?: number }> = ({ p, k = 1, light = 60 }) => { const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.9) + 0.1 * Math.sin(f * 2.3);
  return <group position={p} scale={k}>
    {[0, 1, 2, 3, 4].map((i) => { const a = i * 1.26, r = i === 0 ? 0 : 0.22; const h = (i === 0 ? 1.3 : 0.85) * (0.85 + 0.25 * Math.sin(f * 0.7 + i * 2));
      return <mesh key={i} position={[Math.cos(a) * r, h / 2, Math.sin(a) * r]}><coneGeometry args={[i === 0 ? 0.32 : 0.2, h, 6]} /><meshBasicMaterial color={i % 2 ? "#ffb020" : "#ff5a1f"} transparent opacity={0.9} toneMapped={false} /></mesh>; })}
    <sprite position={[0, 0.7, 0]} scale={[3.2 * fl, 3.2 * fl, 1]}><spriteMaterial map={softTex()} color="#ff8a2a" transparent opacity={0.5} depthWrite={false} /></sprite>
    {[0, 1, 2].map((i) => <B key={i} p={[Math.cos(i * 2.1) * 0.25, 0.08, Math.sin(i * 2.1) * 0.25]} s={[0.9, 0.12, 0.14]} r={[0, i * 2.1, 0]} c="#3a2416" />)}
    <pointLight position={[0, 1.2, 0]} intensity={light * fl} distance={14} decay={1.5} color="#ff8a3a" />
  </group>; };
const Smoke: React.FC<{ p: V3 }> = ({ p }) => { const f = useCurrentFrame();
  return <group position={p}>{Array.from({ length: 6 }, (_, i) => { const t = ((f * 0.02 + i / 6) % 1); return <sprite key={i} position={[Math.sin(i * 3 + f * 0.01) * 1.2 * t, 1 + t * 9, 0]} scale={[2 + t * 5, 2 + t * 5, 1]}><spriteMaterial map={softTex()} color="#3a3a40" transparent opacity={0.45 * (1 - t)} depthWrite={false} /></sprite>; })}</group>; };

// ---------------- downtown: a row of shops and a bank ----------------
const SHOPS = [["BAKERY", "#c86b4f"], ["BANK", "#2f4f7a"], ["SHOES", "#8f6a4a"], ["PHONES", "#3d7a5a"], ["GROCER", "#b8902a"], ["PHARMACY", "#3a8a8a"]];
/** smashed: indices of shops with broken windows. fire: index of a shop on fire. old: 1960s look. */
export const Downtown: React.FC<{ mode?: "day" | "night" | "blackout"; smashed?: number[]; fire?: number; boxes?: boolean; old?: boolean }> = ({ mode = "day", smashed = [], fire, boxes, old }) => {
  const nt = mode !== "day";
  return <group>
    <Street mode={mode} noBack />
    {SHOPS.map(([name, col], i) => { const x = -27 + i * 10.6; const br = smashed.includes(i);
      return <group key={i} position={[x, 0, -12]}>
        <B p={[0, 5, 0]} s={[10.2, 10, 7]} c={i % 2 ? "#d9cfbf" : "#c9b9a2"} />
        <B p={[0, 10.15, 0]} s={[10.4, 0.3, 7.2]} c="#5a5048" />
        <Sign p={[0, 7.6, 3.53]} w={7} h={1.3} text={name} bg={col} e={nt && mode !== "blackout" ? 0.9 : 0.2} />
        <B p={[0, 6.4, 4.2]} s={[8.6, 0.12, 1.6]} r={[0.25, 0, 0]} c={i % 2 ? "#c8352b" : "#2f6fa8"} />
        <B p={[0, 3.0, 3.52]} s={[8.4, 4.4, 0.12]} c="#3a3530" />
        {br ? <group>
            <mesh position={[0, 3.0, 3.6]}><planeGeometry args={[7.8, 3.9]} /><meshStandardMaterial color="#0d0e10" /></mesh>
            {Array.from({ length: 7 }, (_, k) => <mesh key={k} position={[-3.6 + (k % 2) * 7.2 + Math.sin(k) * 0.3, 1.3 + k * 0.5, 3.62]} rotation={[0, 0, k * 0.9]}><circleGeometry args={[0.6, 3]} /><meshStandardMaterial color="#9fc2dc" transparent opacity={0.5} /></mesh>)}
            {Array.from({ length: 10 }, (_, k) => <mesh key={"g" + k} position={[-3 + k * 0.7, 0.26, 4.6 + (k % 3) * 0.4]} rotation={[-Math.PI / 2, 0, k]}><circleGeometry args={[0.22, 3]} /><meshStandardMaterial color="#cfe6ff" metalness={0.4} roughness={0.1} /></mesh>)}
          </group>
          : <mesh position={[0, 3.0, 3.6]}><planeGeometry args={[7.8, 3.9]} /><meshStandardMaterial color={nt ? (mode === "blackout" ? "#0d1016" : "#ffd28a") : "#9fc2dc"} emissive={mode === "night" ? "#ffb347" : "#000000"} emissiveIntensity={mode === "night" ? 0.8 : 0} roughness={0.1} metalness={0.3} /></mesh>}
        <B p={[3.4, 2.0, 3.6]} s={[1.3, 4.0, 0.14]} c="#2a2420" />
        {[0, 1, 2].map((k) => <B key={k} p={[-2.4 + k * 2.2, 8.9, 3.53]} s={[1.4, 1.4, 0.08]} c="#8fb8d8" />)}
      </group>; })}
    {fire !== undefined && <><Fire p={[-27 + fire * 10.6, 0.3, -7.4]} k={2.2} light={140} /><Smoke p={[-27 + fire * 10.6, 2, -8]} /></>}
    {boxes && Array.from({ length: 8 }, (_, k) => <B key={k} p={[-14 + k * 3.7, 0.55, -6.6 + (k % 2) * 0.8]} s={[1.0, 0.8, 0.9]} r={[0, k, 0]} c={k % 2 ? "#b08a5a" : "#c9a46b"} />)}
    {old && <Car p={[-4, 0, -3]} rot={Math.PI / 2} c="#7a8a6a" />}
    {nt && <StreetLamp p={[-30, 0, -4.4]} on={mode === "night"} />}
  </group>; };

// ---------------- inside the corner shop ----------------
export const ShopInside: React.FC = () => <group>
  <color attach="background" args={["#efe6d6"]} />
  <hemisphereLight args={["#fff4e2", "#5b4636", 1.2]} />
  <pointLight position={[0, 6, 2]} intensity={30} distance={18} decay={1.3} color="#fff0d8" castShadow />
  <B p={[0, -0.05, 0]} s={[18, 0.1, 16]} c="#b9b2a4" rough={0.7} />
  {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-8 + i * 2, 0.002, 0]} s={[0.03, 0.005, 16]} c="#a39b8c" cast={false} />)}
  <B p={[0, 3.2, -6.2]} s={[18, 6.4, 0.3]} c="#e9dcc4" /><B p={[0, 6.45, 0]} s={[18, 0.1, 16]} c="#f4f1ea" />
  {/* shelves with goods */}
  {[-5, 0, 5].map((x) => <group key={x} position={[x, 0, -5.4]}>
    <B p={[0, 2.6, 0]} s={[4.4, 5.2, 1.2]} c="#7a5638" />
    {[0.9, 2.1, 3.3, 4.5].map((y, r) => Array.from({ length: 6 }, (_, k) => <B key={`${r}-${k}`} p={[-1.8 + k * 0.72, y + 0.35, 0.3]} s={[0.55, 0.7, 0.5]} c={["#d9534f", "#f2b33d", "#3d8bff", "#4caf50", "#ffffff", "#8e44ad"][(k + r + x) % 6 < 0 ? 0 : (k + r * 2 + Math.abs(x)) % 6]} />))}
  </group>)}
  {/* counter and till */}
  <B p={[0, 1.3, -1.6]} s={[7, 2.6, 1.6]} c="#a0522d" /><B p={[0, 2.63, -1.6]} s={[7.2, 0.08, 1.8]} c="#e8e2d6" />
  <B p={[1.8, 3.0, -1.7]} s={[1.0, 0.7, 0.9]} c="#2b2d33" /><B p={[1.8, 3.5, -1.9]} s={[0.9, 0.5, 0.1]} c="#7fd1a8" e={0.6} />
  {/* bread on the counter */}
  <mesh position={[-1.4, 2.85, -1.5]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.22, 0.8, 4, 8]} /><meshStandardMaterial color="#c98a3e" roughness={0.8} /></mesh>
  <Sign p={[0, 5.6, -6.03]} w={5} h={0.9} text="CORNER SHOP" bg="#c8352b" />
</group>;

// ---------------- barter market on the street ----------------
const Stall: React.FC<{ p: V3; col: string; goods: "rice" | "batteries" | "petrol" | "medicine" }> = ({ p, col, goods }) => <group position={p}>
  <B p={[0, 1.4, 0]} s={[4.2, 0.12, 2.2]} c="#8a6a4a" />{[[-1.9, -0.9], [1.9, -0.9], [-1.9, 0.9], [1.9, 0.9]].map(([a, b], i) => <B key={i} p={[a, 0.7, b]} s={[0.12, 1.4, 0.12]} c="#5a4030" />)}
  {[[-1.9, -0.9], [1.9, -0.9]].map(([a, b], i) => <B key={"p" + i} p={[a, 2.6, b]} s={[0.1, 2.4, 0.1]} c="#5a4030" />)}
  <B p={[0, 3.85, -0.2]} s={[4.6, 0.08, 2.8]} r={[0.18, 0, 0]} c={col} />
  {goods === "rice" && [0, 1, 2].map((i) => <Cyl key={i} p={[-1.2 + i * 1.2, 1.95, 0]} r1={0.42} r2={0.5} h={1.0} c="#efe6d0" seg={8} />)}
  {goods === "batteries" && Array.from({ length: 12 }, (_, i) => <Cyl key={i} p={[-1.5 + (i % 6) * 0.6, 1.7, -0.3 + Math.floor(i / 6) * 0.6]} r1={0.14} h={0.5} c={i % 2 ? "#e3b23c" : "#222"} />)}
  {goods === "petrol" && [0, 1, 2].map((i) => <B key={i} p={[-1.2 + i * 1.2, 2.0, 0]} s={[0.8, 1.1, 0.5]} c={i % 2 ? "#c8352b" : "#2f8a4a"} />)}
  {goods === "medicine" && Array.from({ length: 8 }, (_, i) => <B key={i} p={[-1.5 + (i % 4) * 1.0, 1.65, -0.3 + Math.floor(i / 4) * 0.6]} s={[0.7, 0.4, 0.45]} c="#ffffff" />)}
  {goods === "medicine" && <Sign p={[0, 3.2, 0.95]} w={1.2} h={1.2} text="+" bg="#ffffff" fg="#d0202a" size={0.9} />}
</group>;
export const Market: React.FC<{ mode?: "day" | "dusk" }> = ({ mode = "day" }) => <group>
  <Street mode={mode} />
  <Stall p={[-9, 0, -6.6]} col="#e3b23c" goods="rice" /><Stall p={[-3, 0, -6.6]} col="#3d8bff" goods="batteries" />
  <Stall p={[3, 0, -6.6]} col="#c8352b" goods="petrol" /><Stall p={[9, 0, -6.6]} col="#ffffff" goods="medicine" />
  <Sign p={[0, 5.8, -7.6]} w={8} h={1.1} text="SWAP MARKET · NO MONEY" bg="#1d1f24" fg="#ffcf5a" />
</group>;

// ---------------- water pump, cooking pot, flood water ----------------
export const WaterPump: React.FC<{ p: V3; pump?: number }> = ({ p, pump = 0 }) => <group position={p}>
  <B p={[0, 0.15, 0]} s={[2.4, 0.3, 2.4]} c="#9a948a" /><Cyl p={[0, 1.6, 0]} r1={0.28} h={3.0} c="#2f6f5a" />
  <Cyl p={[0, 2.4, 0.5]} r1={0.1} h={0.9} c="#2f6f5a" rot={[Math.PI / 2, 0, 0]} />
  <group position={[0, 3.1, 0]} rotation={[0, 0, -0.3 + 0.6 * pump]}><B p={[-0.9, 0, 0]} s={[1.8, 0.12, 0.12]} c="#2f6f5a" /></group>
  <Cyl p={[0, 0.5, 1.1]} r1={0.5} r2={0.4} h={0.7} c="#8a8f96" />
  {pump > 0.5 && <mesh position={[0, 1.6, 0.95]}><cylinderGeometry args={[0.05, 0.05, 1.4, 6]} /><meshStandardMaterial color="#9fd0ff" transparent opacity={0.7} /></mesh>}
</group>;
export const Pot: React.FC<{ p: V3 }> = ({ p }) => <group position={p}>
  <Fire p={[0, 0, 0]} k={0.9} light={40} />
  <Cyl p={[0, 1.35, 0]} r1={1.0} r2={0.8} h={1.2} c="#3a3d43" seg={16} />
  <mesh position={[0, 1.96, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.95, 18]} /><meshStandardMaterial color="#c98a3e" /></mesh>
  {[0, 1, 2].map((i) => <B key={i} p={[Math.cos(i * 2.1) * 1.0, 0.45, Math.sin(i * 2.1) * 1.0]} s={[0.16, 0.9, 0.16]} c="#555" />)}
</group>;
export const FloodWater: React.FC<{ h: number }> = ({ h }) => { const f = useCurrentFrame();
  return <mesh position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 60, 40, 12]} /><meshStandardMaterial color="#5b6e6a" transparent opacity={0.85} roughness={0.15} metalness={0.2} emissive="#22302e" emissiveIntensity={0.2 + 0.05 * Math.sin(f / 9)} /></mesh>; };

// ---------------- a book on a table ----------------
export const BookTable: React.FC<{ open?: number }> = () => {
  const t = useTex(512, 720, (x) => { x.fillStyle = "#1d2a22"; x.fillRect(0, 0, 512, 720); x.strokeStyle = "#c9a24a"; x.lineWidth = 8; x.strokeRect(24, 24, 464, 672);
    x.fillStyle = "#e9dcb4"; x.textAlign = "center"; x.font = "800 64px Georgia, serif"; x.fillText("LORD", 256, 240); x.font = "600 40px Georgia, serif"; x.fillText("OF THE", 256, 300); x.font = "800 64px Georgia, serif"; x.fillText("FLIES", 256, 370);
    x.font = "500 30px Georgia, serif"; x.fillText("a novel · 1954", 256, 620); }, []);
  return <group>
    <color attach="background" args={["#1b1612"]} />
    <hemisphereLight args={["#ffe2bd", "#2a1e16", 0.7]} />
    <pointLight position={[1.5, 4, 2]} intensity={22} distance={10} decay={1.4} color="#ffd9a8" castShadow />
    <B p={[0, 0.5, 0]} s={[10, 1, 6]} c="#5a3c28" rough={0.5} />
    <group position={[0, 1.12, 0.2]} rotation={[-Math.PI / 2, 0, 0.15]}>
      <mesh castShadow><boxGeometry args={[2.0, 2.8, 0.22]} /><meshStandardMaterial color="#e8e0cc" /></mesh>
      <mesh position={[0, 0, 0.12]}><planeGeometry args={[2.0, 2.8]} /><meshStandardMaterial map={t} roughness={0.7} /></mesh>
    </group>
    <Cyl p={[2.6, 1.4, -1.2]} r1={0.35} r2={0.3} h={0.8} c="#e8e2d6" />
  </group>; };

// ---------------- the sea and the island ('Ata: a steep rocky volcanic island) ----------------
export const Sea: React.FC<{ storm?: boolean; night?: boolean; dusk?: boolean }> = ({ storm, night, dusk }) => { const f = useCurrentFrame();
  const geo = React.useMemo(() => new THREE.PlaneGeometry(600, 600, 120, 120), []);
  const pos = geo.attributes.position; const amp = storm ? 0.9 : 0.25;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, amp * (Math.sin(x * 0.18 + f * 0.09) + Math.sin(y * 0.23 - f * 0.07) * 0.8 + Math.sin((x + y) * 0.5 + f * 0.2) * 0.25)); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <group>
    {night ? <NightSky /> : storm ? <color attach="background" args={["#4a5462"]} /> : <MorningSky />}
    <fog attach="fog" args={[night ? "#070b18" : storm ? "#4a5462" : dusk ? "#f0b98a" : "#cfe3f2", storm ? 20 : 80, storm ? 110 : 320]} />
    <hemisphereLight args={night ? ["#3a4a7a", "#0a1018", 0.45] : storm ? ["#9aa6b8", "#2a323c", 1.0] : ["#fff1dc", "#2a5a7a", 1.4]} />
    <directionalLight position={night ? [60, 50, -40] : [-60, 40, 40]} intensity={night ? 0.8 : storm ? 1.0 : dusk ? 2.4 : 3.2} color={night ? "#8fa8ff" : dusk ? "#ff9f5a" : "#ffe6c0"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={200} />
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><meshStandardMaterial color={night ? "#0c1a2a" : storm ? "#2c3e4a" : "#1f6e8f"} roughness={0.25} metalness={0.15} flatShading /></mesh>
  </group>; };
/** the island centred at the origin: a ledge at y ~ 2.2 where the boys camp (x -4..6, z 2..10) */
export const ISLAND = { camp: [1, 2.2, 6] as V3, fire: [1, 2.2, 6] as V3, peak: [0, 26, -30] as V3 };
export const Island: React.FC<{ fire?: boolean; garden?: boolean }> = ({ fire, garden }) => <group>
  <Boulder p={[0, -4, -30]} s={[26, 30, 17]} seed={31} cols={["#4f4a40", "#6b6455"]} />
  <Boulder p={[-20, -2, -14]} s={[12, 12, 9]} seed={32} cols={["#4f4a40", "#6b6455"]} />
  <Boulder p={[20, -3, -13]} s={[11, 10, 9]} seed={33} cols={["#4f4a40", "#6b6455"]} />
  {/* green on the upper slopes */}
  <Boulder p={[0, 18, -32]} s={[18, 9, 12]} seed={34} cols={["#3f7d3c", "#5a9a4a"]} />
  {/* the flat ledge by the water where they live */}
  <mesh position={[1, 1.1, 6]} receiveShadow castShadow><cylinderGeometry args={[9, 10.5, 2.2, 9]} /><meshStandardMaterial color="#6b6455" flatShading roughness={0.95} /></mesh>
  <mesh position={[1, 2.22, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[8.6, 9]} /><meshStandardMaterial color="#8a7d62" flatShading /></mesh>
  {[[-6, 2.2, 2], [7, 2.2, 3], [-3, 2.2, 0.5]].map((q, i) => <Tree key={i} p={q as V3} k={1.1} />)}
  {/* a palm-leaf shelter */}
  <group position={[-3.6, 2.2, 7.4]} rotation={[0, 0.6, 0]}><B p={[0, 1.4, 0]} s={[0.15, 2.8, 0.15]} c="#6b4a33" /><B p={[2.6, 1.0, 0]} s={[0.15, 2.0, 0.15]} c="#6b4a33" /><B p={[1.3, 2.3, 0]} s={[3.4, 0.1, 2.6]} r={[0, 0, -0.3]} c="#7a9a46" /></group>
  {garden && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[4 + (i % 5) * 0.7, 2.5, 8.6 + Math.floor(i / 5) * 0.8]} castShadow><coneGeometry args={[0.3, 0.7, 5]} /><meshStandardMaterial color="#4f9a46" flatShading /></mesh>)}
  {fire && <Fire p={ISLAND.fire} k={1.3} light={90} />}
  {[0, 1, 2, 3, 4, 5].map((i) => <B key={"s" + i} p={[1 + Math.cos(i) * 1.6, 2.3, 6 + Math.sin(i) * 1.6]} s={[0.45, 0.2, 0.45]} c="#5a5348" />)}
</group>;
export const Boat: React.FC<{ p: V3; rock?: number; wreck?: boolean }> = ({ p, rock = 0, wreck }) => { const f = useCurrentFrame();
  return <group position={[p[0], p[1] + 0.2 * Math.sin(f * 0.12) * rock, p[2]]} rotation={[0.12 * Math.sin(f * 0.1) * rock, 0, 0.18 * Math.sin(f * 0.13 + 1) * rock + (wreck ? 0.5 : 0)]}>
    <B p={[0, 0.4, 0]} s={[3.0, 0.8, 8]} c="#8a5a3a" /><B p={[0, 0.85, 0]} s={[2.6, 0.1, 7.6]} c="#6b4a33" />
    <B p={[0, 1.0, 3.8]} s={[2.2, 0.6, 0.6]} r={[0.3, 0, 0]} c="#8a5a3a" />
    {!wreck && <><B p={[0, 3.6, 0.6]} s={[0.15, 5.4, 0.15]} c="#5a4030" /><mesh position={[0.05, 3.8, -0.4]} castShadow><planeGeometry args={[2.2, 3.6]} /><meshStandardMaterial color="#e9e1cc" side={THREE.DoubleSide} /></mesh></>}
    {[[-0.6, 1.0, -1.6], [0.6, 1.0, 1.2]].map((q, i) => <B key={i} p={q as V3} s={[2.4, 0.12, 0.6]} c="#5a4030" />)}
  </group>; };
export const Ship: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => { const f = useCurrentFrame();
  return <group position={[p[0], p[1] + 0.15 * Math.sin(f * 0.08), p[2]]} rotation={[0, rot, 0.03 * Math.sin(f * 0.07)]}>
    <B p={[0, 1.2, 0]} s={[6, 2.4, 20]} c="#f2efe8" /><B p={[0, 0.3, 0]} s={[6.1, 0.6, 20.1]} c="#1c3f8f" />
    <B p={[0, 2.5, 0]} s={[5.6, 0.2, 19.4]} c="#a5784e" />
    <B p={[0, 3.6, -4]} s={[4, 2, 5]} c="#f2efe8" />{[-1, 1].map((k) => <B key={k} p={[k * 2.02, 3.8, -4]} s={[0.04, 0.8, 3.6]} c="#2a3440" />)}
    <Cyl p={[0, 11, 2]} r1={0.18} h={17} c="#6b4a33" />
    <mesh position={[0, 10.5, 4.6]} castShadow><planeGeometry args={[0.1, 0.1]} /><meshStandardMaterial color="#fff" /></mesh>
    <mesh position={[0.05, 11, 5]} rotation={[0, Math.PI / 2, 0]} castShadow><planeGeometry args={[5.6, 13]} /><meshStandardMaterial color="#f4efe2" side={THREE.DoubleSide} /></mesh>
  </group>; };

// ---------------- the law stone (Hammurabi), shown in a dark museum hall ----------------
export const Stele: React.FC = () => {
  const t = useTex(256, 1024, (x) => { x.fillStyle = "#1c1d22"; x.fillRect(0, 0, 256, 1024); x.fillStyle = "#3a3c44";
    for (let r = 0; r < 120; r++) for (let k = 0; k < 9; k++) if ((r * 7 + k * 3) % 5) x.fillRect(16 + k * 26, 300 + r * 6, 12 + ((r + k) % 3) * 4, 3);
    x.fillStyle = "#2c2e36"; x.beginPath(); x.arc(128, 150, 90, 0, 7); x.fill(); }, []);
  return <group>
    <color attach="background" args={["#0c0b0a"]} />
    <hemisphereLight args={["#7a6a52", "#0a0908", 0.8]} />
    <spotLight position={[3, 12, 8]} angle={0.45} penumbra={0.6} intensity={700} distance={30} decay={1.4} color="#ffe2b8" castShadow />
    <B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#2a2622" rough={0.4} />
    <B p={[0, 0.35, 0]} s={[3.6, 0.7, 2.6]} c="#3a3630" />
    <group position={[0, 4.3, 0]}>
      <mesh castShadow><cylinderGeometry args={[1.3, 1.55, 7.2, 24, 1, false, 0, Math.PI * 2]} /><meshStandardMaterial color="#1f2026" roughness={0.35} metalness={0.2} /></mesh>
      <mesh position={[0, 0, 1.42]}><planeGeometry args={[1.9, 7]} /><meshStandardMaterial map={t} roughness={0.5} transparent opacity={0.9} /></mesh>
      <mesh position={[0, 3.6, 0]}><sphereGeometry args={[1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1f2026" roughness={0.35} /></mesh>
    </group>
    <Sign p={[3.4, 1.2, 1.4]} w={2.4} h={0.7} text="LAWS OF HAMMURABI · c. 1754 BC" bg="#1a1916" fg="#d9c79a" size={0.3} r={[-0.3, -0.4, 0]} e={0.1} />
  </group>; };

// ---------------- the Sunday street meeting ----------------
export const MEET = { seats: [[-4.2, 0, -3.2], [-2.2, 0, -4.4], [0.4, 0, -4.8], [3.0, 0, -4.4], [4.8, 0, -3.0]] as V3[], speaker: [0.2, 0, -0.2] as V3, board: [6.4, 0, -6.2] as V3 };
export const Chair: React.FC<{ p: V3; rot: number }> = ({ p, rot }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.2, 0]} s={[1.4, 0.12, 1.3]} c="#8a5a3a" /><B p={[0, 2.0, -0.6]} s={[1.4, 1.5, 0.1]} c="#8a5a3a" />
  {[[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55]].map(([a, b], i) => <B key={i} p={[a, 0.6, b]} s={[0.1, 1.2, 0.1]} c="#5a4030" />)}</group>;
export const Meeting: React.FC<{ mode?: "day" | "dusk" }> = ({ mode = "dusk" }) => <group>
  <Street mode={mode} />
  {MEET.seats.map((q, i) => <Chair key={i} p={q} rot={Math.atan2(MEET.speaker[0] - q[0], MEET.speaker[2] - q[2])} />)}
  <group position={MEET.board} rotation={[0, -0.6, 0]}>
    <B p={[0, 1.6, 0]} s={[0.1, 3.2, 0.1]} c="#5a4030" r={[0.15, 0, 0]} />
    <Sign p={[0, 3.6, 0.12]} w={3.2} h={2.2} text="RULES" bg="#f6f0e2" fg="#1b1b1b" size={0.3} e={0} />
  </group>
  <WaterPump p={[-8, 0, -6.6]} />
</group>;
export { StreetLamp };
