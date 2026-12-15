// 3D sets for "What if all laws disappeared tomorrow?" (same scale and look as the cave film v2).
// Units: Aj is about 3.4 tall (1 unit ≈ 50 cm). Rooms are about 6.4 high.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { LightBeam, MorningSky, softTex } from "./caveSets";

type V3 = [number, number, number];
export const B: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: number; rough?: number; metal?: number; cast?: boolean; o?: number }> = ({ p, s, c, r, e = 0, rough = 0.8, metal = 0, cast = true, o }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} castShadow={cast} receiveShadow>
    <boxGeometry args={s} /><meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={c} emissiveIntensity={e} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>);
export const Cyl: React.FC<{ p: V3; r1: number; r2?: number; h: number; c: string; seg?: number; rot?: V3; e?: number }> = ({ p, r1, r2, h, c, seg = 12, rot, e = 0 }) => (
  <mesh position={p} rotation={rot ?? [0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /><meshStandardMaterial color={c} roughness={0.7} emissive={c} emissiveIntensity={e} /></mesh>);
export const useTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, deps: unknown[]) => useMemo(() => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, deps);
export const Sign: React.FC<{ p: V3; w: number; h: number; text: string; bg: string; fg?: string; r?: V3; size?: number; e?: number }> = ({ p, w, h, text, bg, fg = "#fff", r, size = 0.62, e = 0.15 }) => {
  const t = useTex(512, Math.round(512 * h / w), (x) => { x.fillStyle = bg; x.fillRect(0, 0, 512, 512); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 ${Math.round(512 * h / w * size)}px Poppins, sans-serif`; x.fillText(text, 256, Math.round(512 * h / w) / 2 + 4); }, [text, bg, fg]);
  return <mesh position={p} rotation={r ?? [0, 0, 0]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={e} roughness={0.6} /></mesh>; };

// ---------------- the phone on the bedside table ----------------
export const TablePhone: React.FC<{ p: V3; buzz?: boolean; s?: number }> = ({ p, buzz, s = 0 }) => { const f = useCurrentFrame() + s;
  const j = buzz && (f % 30) < 18 ? 0.025 * Math.sin(f * 2.7) : 0; const on = buzz ? 1 : 0.2;
  return <group position={[p[0] + j, p[1], p[2] + j * 0.6]} rotation={[0, 0.3 + j * 2, 0]}>
    <B p={[0, 0.03, 0]} s={[0.36, 0.06, 0.72]} c="#111317" rough={0.3} />
    <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.32, 0.66]} /><meshBasicMaterial color={on > 0.5 ? "#dfe9ff" : "#1a1d24"} /></mesh>
    {buzz && <pointLight position={[0, 0.5, 0]} intensity={2.5} distance={3} color="#cfe0ff" />}
  </group>; };

// ---------------- Aj's bedroom (morning). Window in the back wall (z = -6) at x = 3 ----------------
export const BED = { lie: [-2.3, 1.05, -2.9] as V3, sit: [-0.9, 0.95, -1.4] as V3, table: [0.6, 1.62, -5.0] as V3, window: [3, 3.7, -6] as V3, stand: [3.75, 0, -4.9] as V3 };
export const Bedroom2: React.FC<{ phoneBuzz?: boolean; s?: number; curtains?: number }> = ({ phoneBuzz, s = 0, curtains = 1 }) => {
  const wall = "#cfd8e6", floor = "#a8794f";
  return <group>
    <color attach="background" args={["#f6e7cf"]} />
    <hemisphereLight args={["#fff2df", "#6b4b33", 1.25]} />
    <directionalLight position={[10, 12, -22]} intensity={3.2} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0005} />
    <pointLight position={[0, 6, 1]} intensity={14} distance={16} decay={1.2} color="#fff0dc" />
    {/* floor, rug, ceiling */}
    <B p={[0, -0.05, 0]} s={[16, 0.1, 14]} c={floor} rough={0.6} />
    {Array.from({ length: 8 }, (_, i) => <B key={i} p={[0, 0.002, -6 + i * 1.75]} s={[16, 0.005, 0.02]} c="#8a603c" cast={false} />)}
    <B p={[-0.6, 0.02, 0.8]} s={[5.4, 0.04, 3.6]} c="#3f6f8f" />
    <B p={[0, 6.45, 0]} s={[16, 0.1, 14]} c="#f4f1ea" />
    {/* back wall with a window hole (x 1.6..4.4, y 2.2..5.2) */}
    <B p={[-3.2, 3.2, -6]} s={[9.6, 6.4, 0.3]} c={wall} /><B p={[6.2, 3.2, -6]} s={[3.6, 6.4, 0.3]} c={wall} />
    <B p={[3, 1.1, -6]} s={[2.8, 2.2, 0.3]} c={wall} /><B p={[3, 5.8, -6]} s={[2.8, 1.2, 0.3]} c={wall} />
    {/* window frame, sill, glass */}
    <B p={[3, 2.15, -5.8]} s={[3.2, 0.14, 0.6]} c="#f7f4ee" /><B p={[3, 5.22, -5.9]} s={[3.0, 0.1, 0.2]} c="#f7f4ee" />
    <B p={[1.55, 3.7, -5.9]} s={[0.1, 3.1, 0.2]} c="#f7f4ee" /><B p={[4.45, 3.7, -5.9]} s={[0.1, 3.1, 0.2]} c="#f7f4ee" /><B p={[3, 3.7, -5.9]} s={[0.08, 3.0, 0.16]} c="#f7f4ee" />
    <mesh position={[3, 3.7, -5.95]}><planeGeometry args={[2.8, 3.0]} /><meshStandardMaterial color="#cfe6ff" transparent opacity={0.12} roughness={0.05} /></mesh>
    {/* curtains */}
    {[-1, 1].map((k) => <B key={k} p={[3 + k * (1.55 + 0.5 * curtains), 3.6, -5.6]} s={[0.9, 4.4, 0.12]} c="#d9534f" rough={0.95} />)}
    <B p={[3, 5.95, -5.6]} s={[4.6, 0.08, 0.08]} c="#333" />
    {/* side walls */}
    <B p={[-8, 3.2, 0]} s={[0.3, 6.4, 14]} c="#c3cfdf" /><B p={[8, 3.2, 0]} s={[0.3, 6.4, 14]} c="#c3cfdf" />
    {/* bed: headboard on back wall */}
    <B p={[-2.4, 0.4, -2.6]} s={[3.4, 0.8, 6.0]} c="#6b4a33" />
    <B p={[-2.4, 0.9, -2.6]} s={[3.2, 0.3, 5.8]} c="#f5f3ef" />
    <B p={[-2.4, 1.1, -1.4]} s={[3.3, 0.2, 3.6]} c="#3d6fb3" rough={0.95} />
    <B p={[-2.4, 1.15, -4.9]} s={[2.4, 0.35, 1.0]} c="#ffffff" />
    <B p={[-2.4, 1.9, -5.75]} s={[3.6, 2.6, 0.3]} c="#5a3c28" />
    {/* bedside table + lamp + phone */}
    <B p={[0.6, 0.78, -5.0]} s={[1.4, 1.56, 1.2]} c="#7a5638" /><B p={[0.6, 1.0, -4.38]} s={[1.0, 0.05, 0.04]} c="#c9a46b" />
    <Cyl p={[0.2, 1.9, -5.3]} r1={0.06} h={0.6} c="#2b2b2b" /><Cyl p={[0.2, 2.35, -5.3]} r1={0.22} r2={0.38} h={0.5} c="#fff1c4" e={0.4} />
    <TablePhone p={BED.table} buzz={phoneBuzz} s={s} />
    {/* wardrobe, desk, poster */}
    <B p={[-7.0, 3.0, 2.2]} s={[1.6, 6.0, 3.6]} c="#8f6a4a" /><B p={[-6.18, 3.0, 2.2]} s={[0.04, 5.6, 0.04]} c="#5a3c28" />
    <B p={[6.4, 1.5, 1.8]} s={[2.6, 0.12, 1.6]} c="#d9c3a0" />{[-1, 1].map((k) => <B key={k} p={[6.4 + k * 1.1, 0.75, 1.8]} s={[0.12, 1.5, 1.4]} c="#d9c3a0" />)}
    <B p={[6.6, 2.3, 1.4]} s={[1.4, 0.9, 0.08]} c="#1b1d22" />
    <Sign p={[-4.6, 4.0, -5.83]} w={1.6} h={2.1} text="★" bg="#f2b33d" fg="#3a2a14" size={0.5} />
    {/* sunbeam through the window */}
    <LightBeam from={[3.8, 4.4, -6.6]} to={[1.6, 0.05, -1.6]} r={1.3} k={0.55} color="#ffe6b8" />
  </group>; };

// ---------------- living room with the TV news ----------------
const CHANNELS = [{ name: "NEWS 24", bg: "#0b2a5b", acc: "#e3262f" }, { name: "WORLD ONE", bg: "#3b0d12", acc: "#f2b33d" }, { name: "CHANNEL 7", bg: "#0e3b2e", acc: "#e3262f" }, { name: "LIVE 9", bg: "#1d1d24", acc: "#3d8bff" }];
export const TVScreen: React.FC<{ ch: number; mode?: "news" | "clock" }> = ({ ch, mode = "news" }) => {
  const c = CHANNELS[((ch % 4) + 4) % 4];
  const t = useTex(1024, 576, (x) => {
    x.fillStyle = c.bg; x.fillRect(0, 0, 1024, 576);
    const g = x.createRadialGradient(512, 260, 50, 512, 260, 600); g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(0,0,0,0.35)"); x.fillStyle = g; x.fillRect(0, 0, 1024, 576);
    x.textAlign = "center"; x.textBaseline = "middle";
    if (mode === "clock") { x.fillStyle = "#fff"; x.font = "800 210px Poppins, sans-serif"; x.fillText("00:00", 512, 230); x.fillStyle = c.acc; x.fillRect(212, 360, 600, 90); x.fillStyle = "#fff"; x.font = "800 62px Poppins, sans-serif"; x.fillText("NO MORE LAWS", 512, 407); return; }
    x.fillStyle = c.acc; x.fillRect(0, 380, 1024, 110); x.fillStyle = "#fff"; x.fillRect(0, 380, 260, 110);
    x.fillStyle = c.acc; x.font = "800 40px Poppins, sans-serif"; x.fillText("BREAKING", 130, 437);
    x.fillStyle = "#fff"; x.font = "800 50px Poppins, sans-serif"; x.textAlign = "left"; x.fillText("ALL LAWS END AT MIDNIGHT", 285, 437);
    x.fillStyle = "rgba(0,0,0,0.75)"; x.fillRect(0, 490, 1024, 50); x.fillStyle = "#e9eef7"; x.font = "600 28px Poppins, sans-serif"; x.fillText("POLICE · COURTS · PRISONS · ALL RULES CANCELLED WORLDWIDE · STAY TUNED", 20, 516);
    x.textAlign = "left"; x.fillStyle = "#fff"; x.font = "800 34px Poppins, sans-serif"; x.fillText(c.name, 40, 52); x.fillStyle = c.acc; x.beginPath(); x.arc(870, 50, 12, 0, 7); x.fill(); x.fillStyle = "#fff"; x.fillText("LIVE", 892, 52);
    // presenter silhouette
    x.fillStyle = "rgba(255,255,255,0.12)"; x.beginPath(); x.arc(512, 190, 70, 0, 7); x.fill(); x.fillRect(402, 250, 220, 130);
  }, [ch, mode]);
  return <mesh><planeGeometry args={[5.2, 2.92]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>; };
export const LOUNGE = { tv: [0, 3.4, -5.8] as V3, stand: [0.3, 0, -0.6] as V3 };
export const Lounge: React.FC<{ ch?: number; mode?: "news" | "clock" }> = ({ ch = 0, mode = "news" }) => <group>
  <color attach="background" args={["#e8dccb"]} />
  <hemisphereLight args={["#fff3e2", "#5b4636", 1.1]} />
  <directionalLight position={[-14, 10, 6]} intensity={2.4} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
  <pointLight position={[0, 3.4, -4.6]} intensity={10} distance={9} decay={1.4} color="#9fbaff" />
  <B p={[0, -0.05, 0]} s={[18, 0.1, 16]} c="#9a7552" rough={0.6} /><B p={[0, 0.02, 0.6]} s={[7, 0.04, 4.6]} c="#c9b28a" />
  <B p={[0, 3.2, -6.2]} s={[18, 6.4, 0.3]} c="#d7c7b1" /><B p={[-9, 3.2, 0]} s={[0.3, 6.4, 16]} c="#cdbca5" /><B p={[0, 6.45, 0]} s={[18, 0.1, 16]} c="#f4f1ea" />
  {/* TV unit + TV */}
  <B p={[0, 0.6, -5.5]} s={[6.4, 1.2, 1.1]} c="#3a2c22" /><B p={[0, 3.4, -5.98]} s={[5.6, 3.3, 0.16]} c="#0c0d10" rough={0.3} />
  <group position={[0, 3.4, -5.88]}><TVScreen ch={ch} mode={mode} /></group>
  {/* sofa facing the TV */}
  <B p={[0.4, 0.7, 4.6]} s={[7, 1.0, 2.4]} c="#4d6b8a" /><B p={[0.4, 1.9, 5.6]} s={[7, 1.8, 0.6]} c="#45617e" />
  {[-1, 1].map((k) => <B key={k} p={[0.4 + k * 3.6, 1.2, 4.6]} s={[0.6, 1.6, 2.4]} c="#45617e" />)}
  <B p={[0.4, 0.55, 2.2]} s={[3.0, 0.12, 1.6]} c="#6e4e36" />{[[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].map(([a, b], i) => <B key={i} p={[0.4 + a, 0.25, 2.2 + b]} s={[0.12, 0.5, 0.12]} c="#4a3324" />)}
  <Cyl p={[0.0, 0.68, 2.2]} r1={0.18} h={0.24} c="#e8e2d6" />
  {/* plant + lamp */}
  <Cyl p={[-6.6, 0.6, -4.6]} r1={0.6} r2={0.45} h={1.2} c="#b45c3c" />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-6.6 + Math.sin(i * 1.3) * 0.4, 2.0 + i * 0.15, -4.6 + Math.cos(i * 1.3) * 0.4]} rotation={[Math.sin(i) * 0.6, i, Math.cos(i) * 0.5]} castShadow><coneGeometry args={[0.35, 2.0, 5]} /><meshStandardMaterial color="#3f8a4a" flatShading /></mesh>)}
  <Cyl p={[6.8, 2.2, -4.4]} r1={0.07} h={4.4} c="#222" /><Cyl p={[6.8, 4.5, -4.4]} r1={0.4} r2={0.7} h={0.7} c="#fff1c4" e={0.5} />
</group>;

// ---------------- street (morning) ----------------
const HOUSE_COLS = ["#e9d8b9", "#c86b4f", "#9fb7c9", "#e3c25a", "#f1efe8", "#8faa7c", "#d98e5f"];
export const House: React.FC<{ x: number; z: number; w: number; h: number; c: string; roof?: string; rot?: number; door?: string; lit?: number }> = ({ x, z, w, h, c, roof = "#5b3d32", rot = 0, door = "#3b2a22", lit = 0 }) => {
  const d = 7; return <group position={[x, 0, z]} rotation={[0, rot, 0]}>
    <B p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
    <mesh position={[0, h + 1.5, 0]} rotation={[0, 0, 0]} castShadow><cylinderGeometry args={[d * 0.62, d * 0.62, w + 0.6, 3, 1]} /><meshStandardMaterial color={roof} roughness={0.8} flatShading /></mesh>
    <B p={[0, 1.9, d / 2 + 0.02]} s={[1.5, 3.8, 0.08]} c={door} /><B p={[0, 0.15, d / 2 + 0.8]} s={[2.4, 0.3, 1.4]} c="#b8b3a8" />
    {[[-w / 3, 2.6], [w / 3, 2.6], [-w / 3, h - 1.4], [w / 3, h - 1.4], [0, h - 1.4]].map(([a, b], i) => <group key={i} position={[a, b, d / 2 + 0.03]}>
      <B p={[0, 0, 0]} s={[1.5, 1.5, 0.06]} c="#f7f4ee" /><mesh position={[0, 0, 0.04]}><planeGeometry args={[1.3, 1.3]} /><meshStandardMaterial color={lit ? "#ffcf7a" : "#8fb8d8"} roughness={0.1} metalness={0.3} emissive={lit ? "#ffb347" : "#cfe3f5"} emissiveIntensity={lit ? 1.4 * lit * ((i * 7 + x) % 3 ? 1 : 0.15) : 0.15} /></mesh></group>)}
  </group>; };
export const Tree: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => <group position={p} scale={k}>
  <Cyl p={[0, 1.4, 0]} r1={0.25} r2={0.35} h={2.8} c="#6b4a33" seg={6} />
  {[[0, 3.6, 0, 1.6], [0.7, 4.4, 0.3, 1.2], [-0.6, 4.6, -0.2, 1.1], [0, 5.3, 0, 1.0]].map(([a, b, c, r], i) => <mesh key={i} position={[a, b, c]} castShadow><icosahedronGeometry args={[r, 0]} /><meshStandardMaterial color={i % 2 ? "#4f8f46" : "#3f7d3c"} flatShading /></mesh>)}
</group>;
export const Car: React.FC<{ p: V3; rot?: number; c?: string; police?: boolean; lights?: number }> = ({ p, rot = 0, c = "#2f5fa8", police, lights = 0 }) => { const f = useCurrentFrame();
  const body = police ? "#f4f4f2" : c; const blink = lights > 0 ? (Math.floor(f / 6) % 2) : -1;
  return <group position={p} rotation={[0, rot, 0]}>
    <B p={[0, 0.85, 0]} s={[2.3, 0.9, 5.2]} c={body} rough={0.35} metal={0.3} />
    <B p={[0, 1.75, -0.2]} s={[2.0, 0.95, 2.8]} c="#2a3440" rough={0.1} metal={0.4} />
    <B p={[0, 2.24, -0.2]} s={[2.04, 0.06, 2.84]} c={body} rough={0.35} />
    {police && <><B p={[1.16, 0.95, 0]} s={[0.02, 0.3, 4.8]} c="#1c3f8f" /><B p={[-1.16, 0.95, 0]} s={[0.02, 0.3, 4.8]} c="#1c3f8f" />
      <B p={[-0.45, 2.38, -0.2]} s={[0.8, 0.22, 0.5]} c="#3d6cff" e={blink === 0 ? 3 : 0.1} /><B p={[0.45, 2.38, -0.2]} s={[0.8, 0.22, 0.5]} c="#ff3b3b" e={blink === 1 ? 3 : 0.1} />
      <Sign p={[1.17, 1.0, 0.4]} w={2.4} h={0.45} text="POLICE" bg="#f4f4f2" fg="#1c3f8f" r={[0, Math.PI / 2, 0]} e={0} /></>}
    {[[1.05, 0.45, 1.7], [-1.05, 0.45, 1.7], [1.05, 0.45, -1.7], [-1.05, 0.45, -1.7]].map((q, i) => <Cyl key={i} p={q as V3} r1={0.45} h={0.35} c="#15161a" rot={[0, 0, Math.PI / 2]} />)}
    {[0.7, -0.7].map((x) => <B key={x} p={[x, 0.95, 2.61]} s={[0.4, 0.2, 0.04]} c="#fff6dc" e={0.4} />)}
  </group>; };
export const StreetLamp: React.FC<{ p: V3; on?: boolean }> = ({ p, on }) => <group position={p}><Cyl p={[0, 3.4, 0]} r1={0.1} h={6.8} c="#33363d" /><B p={[0, 6.8, 0.6]} s={[0.3, 0.12, 1.4]} c="#33363d" /><B p={[0, 6.7, 1.1]} s={[0.4, 0.1, 0.5]} c="#fff6dc" e={on ? 4 : 0.3} />{on && <pointLight position={[0, 6.2, 1.2]} intensity={14} distance={12} decay={1.5} color="#ffd9a0" />}</group>;
/** road along x at z 0 (from -60 to 60); houses on both sides. Aj's house is the one at x = 0 on the far side (front door at z = -8.5). */
export const STREET = { ajHouse: [0, 0, -12] as V3, walk: -6.2, near: 7.8 };
export const NightSky: React.FC = () => <group>
  <color attach="background" args={["#070b18"]} />
  {Array.from({ length: 160 }, (_, i) => { const a = (i * 2.399) % (Math.PI * 2), e = 0.15 + ((i * 0.618) % 1) * 1.2; return <mesh key={i} position={[180 * Math.cos(e) * Math.cos(a), 180 * Math.sin(e), 180 * Math.cos(e) * Math.sin(a)]}><sphereGeometry args={[0.35 + (i % 3) * 0.2, 4, 3]} /><meshBasicMaterial color="#e8eeff" fog={false} /></mesh>; })}
  <mesh position={[80, 70, -120]}><sphereGeometry args={[7, 20, 14]} /><meshBasicMaterial color="#f4f1e0" fog={false} /></mesh>
</group>;
export const Street: React.FC<{ mode?: "day" | "night" | "blackout" | "dusk"; extra?: React.ReactNode; noBack?: boolean }> = ({ extra, noBack, mode = "day" }) => { const nt = mode === "night" || mode === "blackout"; const lit = mode === "night" ? 1 : mode === "dusk" ? 0.7 : 0; return <group>
  {nt ? <NightSky /> : <MorningSky />}
  <fog attach="fog" args={[nt ? "#070b18" : mode === "dusk" ? "#e7b48a" : "#f3e3c8", nt ? 40 : 60, nt ? 140 : 170]} />
  <hemisphereLight args={nt ? ["#5a6aa8", "#1a1e2a", mode === "blackout" ? 1.0 : 0.45] : mode === "dusk" ? ["#ffc89a", "#4d4a5a", 1.0] : ["#fff1dc", "#6d7a5a", 1.3]} />
  <directionalLight position={nt ? [60, 50, -40] : [-40, 30, 34]} intensity={mode === "blackout" ? 1.8 : nt ? 0.7 : mode === "dusk" ? 2.2 : 3.4} color={nt ? "#8fa8ff" : mode === "dusk" ? "#ff9f5a" : "#ffe0ad"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={140} shadow-bias={-0.0005} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color={nt ? "#2f3f2a" : "#7ea05e"} roughness={1} /></mesh>
  <B p={[0, 0.0, 0]} s={[200, 0.04, 8]} c="#4a4d53" rough={0.9} cast={false} />
  {Array.from({ length: 30 }, (_, i) => <B key={i} p={[-90 + i * 6.4, 0.03, 0]} s={[3, 0.01, 0.22]} c="#f2efe4" cast={false} />)}
  {[-1, 1].map((k) => <B key={k} p={[0, 0.12, k * 5.6]} s={[200, 0.24, 3.2]} c="#c9c4b8" cast={false} />)}
  {Array.from({ length: 7 }, (_, i) => { const x = -36 + i * 12; return <group key={i}>
    {!noBack && <House x={x} z={-12} w={9} h={6.5 + (i % 3) * 0.8} c={HOUSE_COLS[i % 7]} roof={i % 2 ? "#5b3d32" : "#3f4a5a"} lit={lit} />}
    <House x={x + 6} z={24} w={9} h={6.5 + ((i + 1) % 3) * 0.8} c={HOUSE_COLS[(i + 3) % 7]} rot={Math.PI} roof={i % 2 ? "#3f4a5a" : "#6b3f2f"} lit={lit} />
    {!noBack && <Tree p={[x + 5.8, 0, -8]} k={0.9 + (i % 3) * 0.15} />}
    <StreetLamp p={[x + 2, 0, -4.4]} on={mode === "night" || mode === "dusk"} />
  </group>; })}
  <Car p={[-9, 0, -3]} rot={Math.PI / 2} c="#c8352b" /><Car p={[13, 0, -3]} rot={Math.PI / 2} c="#2f5fa8" /><Car p={[30, 0, 3]} rot={-Math.PI / 2} c="#e2e0da" /><Car p={[-26, 0, 3]} rot={-Math.PI / 2} c="#3c3f46" />
  {extra}
</group>; };

// ---------------- civic buildings ----------------
export const PoliceStation: React.FC<{ lights?: number }> = ({ lights = 0 }) => <group>
  <Street noBack />
  <group position={[0, 0, -16]}>
    <B p={[0, 4.5, 0]} s={[20, 9, 8]} c="#d8d5cf" /><B p={[0, 9.1, 0]} s={[20.4, 0.4, 8.4]} c="#3a4a6a" />
    <Sign p={[0, 7.4, 4.03]} w={8} h={1.4} text="POLICE" bg="#1c3f8f" e={0.5} />
    <B p={[0, 2.2, 4.03]} s={[3.2, 4.4, 0.1]} c="#2a3440" rough={0.2} metal={0.4} />
    {[-7, -4, 4, 7].map((x) => <B key={x} p={[x, 4, 4.03]} s={[2, 2.2, 0.1]} c="#8fb8d8" rough={0.1} metal={0.3} />)}
    <B p={[0, 0.2, 5.2]} s={[6, 0.4, 2.4]} c="#bdb8ad" />
  </group>
  <Car p={[-4, 0, -6.5]} rot={Math.PI / 2} police lights={lights} /><Car p={[5, 0, -6.5]} rot={Math.PI / 2} police lights={0} />
</group>;
export const Courthouse: React.FC<{ closed?: number }> = ({ closed = 0 }) => <group>
  <Street noBack />
  <group position={[0, 0, -18]}>
    {[0, 1, 2].map((i) => <B key={i} p={[0, 0.25 + i * 0.5, 6.2 - i * 0.8]} s={[22 - i, 0.5, 3]} c="#e5e0d4" />)}
    <B p={[0, 1.6, 0]} s={[20, 0.6, 10]} c="#ece7dc" />
    <B p={[0, 6.5, -1]} s={[18, 9.4, 7]} c="#efe9dd" />
    {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[-8.4 + i * 2.4, 6.0, 4.2]} r1={0.55} h={8.4} c="#f6f2ea" seg={14} />)}
    <B p={[0, 10.5, 3.2]} s={[20, 0.9, 3]} c="#f1ece1" />
    <mesh position={[0, 12.6, 3.2]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[11, 11, 2.4, 3, 1]} /><meshStandardMaterial color="#e9e3d6" flatShading /></mesh>
    <Sign p={[0, 10.5, 4.72]} w={9} h={0.8} text="COURT OF JUSTICE" bg="#f1ece1" fg="#4a4436" e={0} />
    {[-1, 1].map((k) => <B key={k} p={[k * 0.9 * (1 - closed) + k * 0.9 * closed * 0 + k * 0.9, 3.9, 2.55]} s={[1.8, 4.4, 0.2]} c="#5a3c28" r={[0, k * (1 - closed) * 1.2, 0]} />)}
    {closed > 0.6 && <Sign p={[0, 3.9, 2.8]} w={2.6} h={0.9} text="CLOSED" bg="#c8202a" e={0.4} />}
  </group>
</group>;
export const Prison: React.FC<{ gate?: number }> = ({ gate = 0 }) => <group>
  <MorningSky />
  <hemisphereLight args={["#fff1dc", "#6d6a5a", 1.2]} />
  <directionalLight position={[-30, 26, 30]} intensity={3.2} color="#ffe0ad" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={30} shadow-camera-bottom={-30} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#a39d86" roughness={1} /></mesh>
  <B p={[0, 4, -28]} s={[50, 8, 10]} c="#b9b4a8" />{Array.from({ length: 12 }, (_, i) => <B key={i} p={[-22 + i * 4, 5, -22.9]} s={[1.2, 0.5, 0.1]} c="#2a2c30" />)}
  <Sign p={[0, 7, -22.9]} w={12} h={1.2} text="STATE PRISON" bg="#b9b4a8" fg="#2a2c30" e={0} />
  {/* watch tower */}
  <group position={[-16, 0, -12]}><Cyl p={[0, 6, 0]} r1={1.2} h={12} c="#a9a395" seg={8} /><B p={[0, 12.6, 0]} s={[4, 2, 4]} c="#8b8577" /><B p={[0, 13.8, 0]} s={[4.6, 0.3, 4.6]} c="#4a4a4a" /></group>
  {/* fence with an open gate in the middle (x -3..3) */}
  {[-1, 1].map((k) => <group key={k}>
    {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[k * (3 + i * 3), 3.5, -6]} r1={0.12} h={7} c="#5a5d63" seg={6} />)}
    <mesh position={[k * 15, 3.4, -6]}><planeGeometry args={[24, 6.6]} /><meshStandardMaterial color="#7a7e86" transparent opacity={0.35} side={THREE.DoubleSide} wireframe /></mesh>
    <group position={[k * 3, 0, -6]} rotation={[0, -k * gate * 1.4, 0]}><B p={[-k * 1.5, 3.4, 0]} s={[3, 6.6, 0.1]} c="#5a5d63" o={0.55} /><B p={[-k * 1.5, 6.7, 0]} s={[3, 0.15, 0.15]} c="#3a3d43" /><B p={[-k * 1.5, 0.15, 0]} s={[3, 0.15, 0.15]} c="#3a3d43" /></group>
  </group>)}
  {Array.from({ length: 30 }, (_, i) => <mesh key={"w" + i} position={[-27 + i * 1.9, 7.3, -6]} rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.35, 0.04, 4, 8]} /><meshStandardMaterial color="#9aa0a8" metalness={0.6} roughness={0.4} /></mesh>)}
</group>;
export const TrafficLight: React.FC<{ p: V3; state: "red" | "off" | "green" }> = ({ p, state }) => <group position={p}>
  <Cyl p={[0, 2.6, 0]} r1={0.14} h={5.2} c="#2b2d33" /><B p={[0, 5.6, 0]} s={[0.9, 2.4, 0.7]} c="#1d1f24" />
  {(["#ff3b30", "#ffb020", "#34c759"] as const).map((c, i) => <mesh key={i} position={[0, 6.35 - i * 0.75, 0.36]}><circleGeometry args={[0.27, 20]} /><meshBasicMaterial color={(state === "red" && i === 0) || (state === "green" && i === 2) ? c : "#2a2c31"} toneMapped={false} /></mesh>)}
  {state !== "off" && <pointLight position={[0, 6.35, 0.8]} intensity={6} distance={6} color={state === "red" ? "#ff3b30" : "#34c759"} />}
</group>;

// ---------------- front door from inside the hallway ----------------
export const Hallway: React.FC<{ shadow?: number; knock?: number }> = ({ shadow = 0, knock = 0 }) => { const f = useCurrentFrame();
  const shake = knock > 0 ? 0.01 * Math.sin(f * 3.1) * knock : 0;
  return <group>
    <color attach="background" args={["#1a1714"]} />
    <hemisphereLight args={["#ffe9cf", "#3a2c22", 0.6]} />
    <pointLight position={[0, 5.6, 2]} intensity={8} distance={10} decay={1.4} color="#ffd9a8" />
    <B p={[0, -0.05, 0]} s={[8, 0.1, 12]} c="#7a5638" rough={0.6} /><B p={[0, 6.45, 0]} s={[8, 0.1, 12]} c="#efe9dd" />
    {[-1, 1].map((k) => <B key={k} p={[k * 3.6, 3.2, 0]} s={[0.3, 6.4, 12]} c="#d8cbb6" />)}
    <B p={[-2.4, 3.2, -5]} s={[2.4, 6.4, 0.3]} c="#d8cbb6" /><B p={[2.4, 3.2, -5]} s={[2.4, 6.4, 0.3]} c="#d8cbb6" /><B p={[0, 5.6, -5]} s={[2.4, 1.6, 0.3]} c="#d8cbb6" />
    {/* the door */}
    <group position={[shake, 0, -4.9]}>
      <B p={[0, 2.4, 0]} s={[2.4, 4.8, 0.16]} c="#6b2f2a" rough={0.5} />
      <mesh position={[0, 3.3, 0.09]}><planeGeometry args={[1.2, 1.6]} /><meshStandardMaterial color="#f7ecd6" emissive="#fff1d6" emissiveIntensity={1.4} /></mesh>
      {/* the silhouette behind the frosted glass */}
      {shadow > 0 && <group position={[0.05, 0, 0.1]}><mesh position={[0, 3.55, 0]}><circleGeometry args={[0.26, 24]} /><meshBasicMaterial color="#2a2018" transparent opacity={0.75 * shadow} /></mesh><mesh position={[0, 2.75, 0]}><circleGeometry args={[0.52, 24, 0, Math.PI]} /><meshBasicMaterial color="#2a2018" transparent opacity={0.75 * shadow} /></mesh></group>}
      <Cyl p={[0.9, 2.2, 0.16]} r1={0.09} h={0.3} c="#c9a24a" rot={[Math.PI / 2, 0, 0]} />
    </group>
    {/* daylight under the door, broken by two feet */}
    <mesh position={[0, 0.01, -4.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.9]} /><meshBasicMaterial map={softTex()} color="#fff0cc" transparent opacity={0.8} /></mesh>
    {shadow > 0 && [-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.02, -4.55]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.35, 0.5]} /><meshBasicMaterial color="#120d0a" transparent opacity={0.8 * shadow} /></mesh>)}
    <B p={[0, 0.03, -3.6]} s={[2.2, 0.04, 1.2]} c="#8a5a3a" />
    <B p={[3.2, 1.8, -1.6]} s={[0.6, 3.6, 2.4]} c="#5a3c28" />{[0, 1, 2].map((i) => <Cyl key={i} p={[3.25, 4.8, -2.4 + i * 0.8]} r1={0.06} h={0.5} c="#333" rot={[0, 0, Math.PI / 2]} />)}
  </group>; };
