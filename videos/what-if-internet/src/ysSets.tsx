// Sets for the owner's "Here's Why Being the Youngest Sibling Is Actually an Advantage" Short: the family living room
// (sofa under a family whiteboard where each item's name is written in marker, the front door, wall clock, TV, kitchen
// counter, a vase that can fall and break, chore mess) and the back garden with a sandpit. Aj is about 3.4 tall.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, TablePhone } from "./lawSets";
import { Party } from "./xmSets";
import { Dome } from "./bfSets";
import { FONT } from "./cards";

type V3 = [number, number, number];
export const SOFA_Z = -4.25, SOFA_X = [-3.8, -2.6, -1.4];
export const DOOR_IN: V3 = [4.6, 0, -7.0], DOOR_STEP: V3 = [4.4, 0, -4.4];
export const BOARD_C: V3 = [-2.6, 3.95, -5.86];

export type WBoard = { lines?: string[]; at?: number; per?: number; list?: string[]; listAt?: number; doodle?: string };

/** the family whiteboard: big marker title that writes itself on, or a chore list */
const WhiteBoard: React.FC<{ s: number; b: WBoard }> = ({ s, b }) => {
  const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 1150; cv.height = 650; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!;
  x.fillStyle = "#f7f8f6"; x.fillRect(0, 0, 1150, 650);
  for (let i = 0; i < 9; i++) { x.fillStyle = "rgba(120,130,150,0.05)"; x.beginPath(); x.ellipse((i * 211) % 1150, (i * 137) % 650, 160, 40, 0.3, 0, Math.PI * 2); x.fill(); }
  const pen = (t: string, cx: number, cy: number, size: number, col: string, align: CanvasTextAlign = "center") => { x.font = `800 ${size}px ${FONT}`; x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(t, cx, cy); };
  if (!b.lines && !b.list) { // everyday board: family notes
    pen("FAMILY BOARD", 575, 70, 54, "#1d4f91"); pen("☐ milk", 120, 170, 44, "#333", "left"); pen("☐ bread", 120, 235, 44, "#333", "left"); pen("Dentist Tue 3pm", 120, 320, 40, "#b3261e", "left");
    pen("♡ MUM", 900, 520, 60, "#c2185b"); }
  if (b.lines) { const per = b.per ?? 0.5; let n = Math.floor((f - (b.at ?? -999)) / per);
    const ys = [150, 320, 480], sizes = [96, 136, 136], cols = ["#b3261e", "#1d4f91", "#1d4f91"];
    b.lines.forEach((ln, i) => { const show = ln.slice(0, Math.max(0, n)); n -= ln.length; x.font = `800 ${sizes[i]}px ${FONT}`; const fit = Math.min(sizes[i], Math.floor(sizes[i] * 980 / Math.max(1, x.measureText(ln).width))); if (show) pen(show, 575, ys[i], fit, cols[i]); });
    const total = b.lines.reduce((a, l) => a + l.length, 0);
    if ((f - (b.at ?? -999)) / per >= total) { x.strokeStyle = "#b3261e"; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(330, 575); x.quadraticCurveTo(575, 600, 820, 570); x.stroke(); } }
  if (b.list) { pen("CHORES", 575, 70, 64, "#b3261e");
    b.list.forEach((ln, i) => { const at = (b.listAt ?? -999) + i * 5; if (f < at) return; const [job, who] = ln.split("|"); pen(job, 130, 160 + i * 78, 50, "#333", "left"); pen(who, 1020, 160 + i * 78, 54, "#1d4f91", "right");
      x.strokeStyle = "rgba(0,0,0,0.15)"; x.lineWidth = 3; x.beginPath(); x.moveTo(130, 195 + i * 78); x.lineTo(1020, 195 + i * 78); x.stroke(); }); }
  tex.t.needsUpdate = true;
  return <mesh position={BOARD_C}><planeGeometry args={[4.6, 2.6]} /><meshStandardMaterial map={tex.t} roughness={0.35} emissive="#ffffff" emissiveMap={tex.t} emissiveIntensity={0.18} /></mesh>; };

const Frame: React.FC<{ p: V3; w: number; h: number; c: string; r?: V3 }> = ({ p, w, h, c, r }) => <group position={p} rotation={r ?? [0, 0, 0]}>
  <B p={[0, 0, 0]} s={[w + 0.14, h + 0.14, 0.06]} c="#5a3a22" /><B p={[0, 0, 0.035]} s={[w, h, 0.02]} c={c} cast={false} />
  <mesh position={[-w * 0.18, -h * 0.05, 0.05]}><circleGeometry args={[h * 0.18, 16]} /><meshStandardMaterial color="#e8c39e" /></mesh>
  <mesh position={[w * 0.18, -h * 0.08, 0.05]}><circleGeometry args={[h * 0.15, 16]} /><meshStandardMaterial color="#c98c5a" /></mesh></group>;

/** a vase on the side table; fall = frame it gets knocked (tips over, drops, breaks into shards) */
const Vase: React.FC<{ p: V3; s: number; fall?: number }> = ({ p, s, fall }) => { const f = useCurrentFrame() + s; const t = fall === undefined ? -1 : (f - fall) / 10;
  if (t < 0) return <group position={p}><Cyl p={[0, 0.35, 0]} r1={0.16} r2={0.24} h={0.7} c="#3d6fb6" seg={16} /><Cyl p={[0, 0.78, 0]} r1={0.1} r2={0.14} h={0.2} c="#3d6fb6" seg={16} />
    {[-0.12, 0, 0.12].map((dx, i) => <mesh key={i} position={[dx, 1.2, 0]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color={["#e2574c", "#ffd23f", "#ff7ae0"][i]} /></mesh>)}</group>;
  if (t < 1) { const y = p[1] + 0.35 - 1.6 * t * t * p[1]; return <group position={[p[0] + 0.6 * t, Math.max(0.2, y), p[2] + 0.3 * t]} rotation={[0, 0, -t * 2.2]}><Cyl p={[0, 0, 0]} r1={0.16} r2={0.24} h={0.7} c="#3d6fb6" seg={16} /></group>; }
  return <group position={[p[0] + 0.6, 0.03, p[2] + 0.3]}>{Array.from({ length: 9 }, (_, i) => { const a = i * 2.1, r = 0.25 + (i % 3) * 0.22 * Math.min(1, (t - 1) * 3 + 0.4);
    return <B key={i} p={[Math.cos(a) * r, 0.02, Math.sin(a) * r]} s={[0.16, 0.05, 0.12]} r={[0, a, 0]} c="#3d6fb6" />; })}</group>; };

export const FamilyHome: React.FC<{ s?: number; night?: boolean; clock?: number; door?: number; board?: WBoard; vaseFall?: number; mess?: boolean; boxes?: boolean; pram?: boolean; babyBox?: V3; tphone?: 0 | 1 | 2; party?: boolean; children?: React.ReactNode }> = ({ s = 0, night, clock = 4.0, door = 0, board = {}, vaseFall, mess, boxes, pram, babyBox, tphone = 0, party, children }) => {
  const wall = "#e9dcc6", accent = "#7fa8b8";
  const hh = (clock % 12) / 12 * Math.PI * 2, mm = (clock % 1) * Math.PI * 2;
  return <group>
    <color attach="background" args={[night ? "#070b18" : "#cfe8ff"]} />
    <hemisphereLight args={night ? ["#ffe6c4", "#2a2018", 0.75] : ["#fff6e6", "#6b4b33", 1.05]} />
    {!night && <directionalLight position={[14, 10, 6]} intensity={2.0} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.002} />}
    <pointLight position={[0, 6.0, -1]} intensity={night ? 22 : 12} distance={20} decay={1.2} color="#ffe6c0" castShadow={!!night} shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    {night && <pointLight position={[-5.8, 3.4, -4.6]} intensity={10} distance={9} color="#ffc98a" />}
    {/* floor, rug, ceiling, walls */}
    <B p={[0, -0.05, 1.5]} s={[16.4, 0.1, 15.5]} c="#a87a52" rough={0.5} />
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-7.5 + i, 0.004, 1.5]} s={[0.02, 0.005, 15.5]} c="#8e6542" cast={false} />)}
    <B p={[-2.6, 0.02, -2.2]} s={[5.6, 0.03, 3.6]} c="#b5533c" cast={false} /><B p={[-2.6, 0.035, -2.2]} s={[5.0, 0.01, 3.0]} c="#d9a35a" cast={false} />
    <B p={[0, 6.65, 1.5]} s={[16.4, 0.1, 15.5]} c="#f7f3ea" />
    <B p={[-1.7, 3.3, -6.05]} s={[12.6, 6.6, 0.2]} c={wall} /><B p={[7.0, 3.3, -6.05]} s={[2.0, 6.6, 0.2]} c={wall} /><B p={[4.6, 5.45, -6.05]} s={[2.4, 2.3, 0.2]} c={wall} />
    <B p={[0, 0.25, -5.93]} s={[16.4, 0.5, 0.05]} c="#ffffff" />
    <B p={[-8.15, 3.3, 1.5]} s={[0.2, 6.6, 15.5]} c={accent} />
    <B p={[8.15, 1.0, 1.5]} s={[0.2, 2.0, 15.5]} c={wall} /><B p={[8.15, 5.6, 1.5]} s={[0.2, 2.0, 15.5]} c={wall} />
    <B p={[8.15, 3.3, -4.4]} s={[0.2, 2.6, 3.4]} c={wall} /><B p={[8.15, 3.3, 5.6]} s={[0.2, 2.6, 7.4]} c={wall} />
    <mesh position={[8.3, 3.3, -0.9]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.6, 2.6]} /><meshBasicMaterial color={night ? "#0b1230" : "#bfe2ff"} /></mesh>
    {!night && <mesh position={[8.28, 2.6, -0.9]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[3.6, 1.0]} /><meshBasicMaterial color="#8fd07a" /></mesh>}
    {night && <mesh position={[8.27, 4.2, -0.2]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.3, 16]} /><meshBasicMaterial color="#fff6d0" toneMapped={false} /></mesh>}
    <B p={[8.0, 3.3, -0.9]} s={[0.08, 2.6, 0.08]} c="#ffffff" /><B p={[8.0, 2.0, -0.9]} s={[0.4, 0.1, 3.8]} c="#ffffff" />
    {[-2.9, 1.1].map((z) => <B key={z} p={[7.95, 3.6, z]} s={[0.1, 3.4, 0.7]} c="#c2185b" />)}
    {/* the front door in the back wall */}
    <mesh position={[4.6, 2.15, -6.3]}><planeGeometry args={[2.4, 4.3]} /><meshBasicMaterial color={night ? "#0a0f22" : "#a9d4f5"} /></mesh>
    <group position={[3.42, 0, -6.0]} rotation={[0, door * 1.5, 0]}><B p={[1.15, 2.15, 0]} s={[2.3, 4.3, 0.12]} c="#7b3f2a" /><Cyl p={[2.0, 2.1, 0.12]} r1={0.08} h={0.1} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} />
      <B p={[1.15, 3.1, 0.07]} s={[1.5, 1.2, 0.02]} c="#6a3523" /><B p={[1.15, 1.2, 0.07]} s={[1.5, 1.2, 0.02]} c="#6a3523" /></group>
    <B p={[4.6, 0.02, -5.2]} s={[2.0, 0.04, 1.0]} c="#4a5a3a" cast={false} />
    {/* the family whiteboard over the sofa */}
    <B p={[BOARD_C[0], BOARD_C[1], -5.93]} s={[4.85, 2.85, 0.06]} c="#9aa3ad" />
    <WhiteBoard s={s} b={board} />
    <B p={[BOARD_C[0], BOARD_C[1] - 1.42, -5.8]} s={[4.6, 0.06, 0.22]} c="#9aa3ad" />
    {[-3.8, -3.4, -1.6].map((x, i) => <B key={i} p={[x, BOARD_C[1] - 1.36, -5.78]} s={[0.3, 0.06, 0.06]} c={["#b3261e", "#1d4f91", "#1f7a3a"][i]} />)}
    {/* clock and photos */}
    <group position={[1.4, 5.15, -5.9]}><Cyl p={[0, 0, 0]} r1={0.5} h={0.08} c="#ffffff" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, -0.01]} r1={0.56} h={0.06} c="#2a2a2e" rot={[Math.PI / 2, 0, 0]} />
      <mesh position={[0, 0, 0.06]} rotation={[0, 0, -hh]}><boxGeometry args={[0.05, 0.32, 0.02]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0, 0.07]} rotation={[0, 0, -mm]}><boxGeometry args={[0.035, 0.46, 0.02]} /><meshStandardMaterial color="#111" /></mesh></group>
    <Frame p={[0.6, 3.5, -5.92]} w={0.9} h={0.7} c="#bfe0f0" /><Frame p={[2.0, 3.6, -5.92]} w={0.7} h={0.9} c="#f6d6c4" />
    <Frame p={[-8.02, 4.4, -2.6]} w={1.2} h={0.9} c="#d9f2c6" r={[0, Math.PI / 2, 0]} />
    {/* sofa, cushions, coffee table, lamp, plant, side table with vase */}
    <group position={[-2.6, 0, SOFA_Z]}>
      <B p={[0, 0.5, 0]} s={[4.6, 0.9, 1.7]} c="#3f6e8c" /><B p={[0, 1.55, -0.72]} s={[4.6, 1.3, 0.35]} c="#36607b" />
      <B p={[-2.35, 0.95, 0]} s={[0.3, 1.0, 1.7]} c="#36607b" /><B p={[2.35, 0.95, 0]} s={[0.3, 1.0, 1.7]} c="#36607b" />
      <B p={[-1.5, 1.4, -0.4]} s={[0.8, 0.7, 0.25]} r={[-0.2, 0, 0.1]} c="#ffd23f" /><B p={[1.5, 1.4, -0.4]} s={[0.8, 0.7, 0.25]} r={[-0.2, 0, -0.1]} c="#e2574c" /></group>
    <group position={[-2.6, 0, -2.2]}><B p={[0, 0.85, 0]} s={[2.4, 0.1, 1.1]} c="#6a4224" />{[[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]].map(([x, z], i) => <Cyl key={i} p={[x, 0.42, z]} r1={0.05} h={0.84} c="#4a2c18" />)}
      <Cyl p={[0.5, 1.0, 0]} r1={0.3} r2={0.22} h={0.2} c="#f4f1ea" seg={16} /><B p={[-0.5, 0.94, 0.1]} s={[0.5, 0.06, 0.35]} c="#1c1c20" /></group>
    <group position={[-5.6, 0, -5.0]}><Cyl p={[0, 1.6, 0]} r1={0.04} h={3.2} c="#2a2a2e" /><Cyl p={[0, 3.3, 0]} r1={0.3} r2={0.45} h={0.55} c="#f2e6cf" e={night ? 0.6 : 0.05} /><Cyl p={[0, 0.04, 0]} r1={0.35} h={0.08} c="#2a2a2e" /></group>
    <group position={[-7.2, 0, 4.2]}><Cyl p={[0, 0.5, 0]} r1={0.45} r2={0.35} h={1.0} c="#c26a3a" />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.3 * Math.cos(i * 1.3), 1.6 + (i % 2) * 0.4, 0.3 * Math.sin(i * 1.3)]}><sphereGeometry args={[0.55, 10, 8]} /><meshStandardMaterial color="#3f8a4a" roughness={0.9} /></mesh>)}</group>
    <group position={[0.6, 0, -4.6]}><B p={[0, 0.6, 0]} s={[0.9, 1.2, 0.9]} c="#6a4224" /></group>
    <Vase p={[0.6, 1.2, -4.6]} s={s} fall={vaseFall} />
    {/* TV on the left wall, bookshelf */}
    <group position={[-7.9, 0, -0.6]}><B p={[0.25, 0.6, 0]} s={[0.8, 1.2, 3.2]} c="#4a2c18" /><B p={[0.05, 3.0, 0]} s={[0.12, 1.7, 2.9]} c="#111216" />
      <mesh position={[0.13, 3.0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.7, 1.5]} /><meshBasicMaterial color={night ? "#5b7cff" : "#2b3a55"} /></mesh></group>
    <group position={[-7.6, 0, 1.6]}><B p={[0, 2.0, 0]} s={[0.9, 4.0, 2.0]} c="#7a5434" />{[0.8, 1.8, 2.8, 3.6].map((y, i) => <group key={i}><B p={[0, y, 0]} s={[0.92, 0.06, 2.0]} c="#5a3a22" />
      {[0, 1, 2, 3, 4].map((j) => <B key={j} p={[0.1, y + 0.32, -0.8 + j * 0.36]} s={[0.6, 0.55, 0.26]} c={["#e2574c", "#3d6fb6", "#ffd23f", "#3f9a5a", "#ff7ae0"][(i + j) % 5]} />)}</group>)}</group>
    {/* kitchen counter on the right wall */}
    <group position={[7.2, 0, 3.2]}><B p={[0, 0.9, 0]} s={[1.6, 1.8, 5.6]} c="#f1efe8" /><B p={[0, 1.84, 0]} s={[1.7, 0.08, 5.7]} c="#4b4f56" />
      <B p={[0, 1.86, -1.2]} s={[1.0, 0.04, 1.3]} c="#9aa3ad" /><B p={[0.5, 4.4, 0]} s={[0.7, 1.4, 5.6]} c="#f1efe8" /><Cyl p={[0.4, 2.3, -1.2]} r1={0.05} h={0.9} c="#9aa3ad" />
      {mess && [0, 1, 2, 3, 4, 5].map((i) => <Cyl key={i} p={[-0.1 + (i % 2) * 0.1, 1.95 + i * 0.09, 0.8]} r1={0.42} h={0.07} c={i % 2 ? "#f4f1ea" : "#e3ecf7"} seg={18} />)}</group>
    {mess && <><group position={[2.6, 0, 1.0]}><Cyl p={[0, 0.5, 0]} r1={0.6} r2={0.5} h={1.0} c="#c9a77a" seg={14} />{[0, 1, 2].map((i) => <B key={i} p={[0.15 * i - 0.15, 1.05, 0]} s={[0.4, 0.25, 0.5]} r={[0.3, i, 0]} c={["#e2574c", "#3d6fb6", "#f4f1ea"][i]} />)}</group>
      {[0, 1].map((i) => <mesh key={i} position={[5.6 + i * 0.7, 0.55, 5.4 - i * 0.3]}><sphereGeometry args={[0.6, 12, 10]} /><meshStandardMaterial color="#1c1c20" roughness={0.3} /></mesh>)}</>}
    {boxes && [[3.0, 0, -3.6], [3.4, 0, -2.6], [2.4, 0, -2.8]].map((p, i) => <B key={i} p={[p[0], 0.5 + (i === 2 ? 0 : 0), p[2]]} s={[1.1, 1.0, 1.0]} c="#c9a066" />)}
    {pram && <group position={[1.6, 0, -2.4]} rotation={[0, -0.5, 0]}><B p={[0, 1.5, 0]} s={[1.4, 0.8, 0.9]} c="#e8e2f0" /><mesh position={[-0.55, 2.0, 0]} rotation={[0, 0, 0.4]}><sphereGeometry args={[0.6, 14, 10, 0, Math.PI]} /><meshStandardMaterial color="#c9b6e4" side={THREE.DoubleSide} /></mesh>
      {[[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.4, z]} r1={0.35} h={0.1} c="#2a2a2e" rot={[Math.PI / 2, 0, 0]} />)}<Cyl p={[0.9, 2.2, 0]} r1={0.04} h={1.4} c="#c0c4cc" rot={[0, 0, 0.6]} /></group>}
    {babyBox && <group position={babyBox}><B p={[0, 0.5, 0.55]} s={[1.6, 1.0, 0.06]} c="#b88a50" /><B p={[0, 0.5, -0.55]} s={[1.6, 1.0, 0.06]} c="#b88a50" /><B p={[0.8, 0.5, 0]} s={[0.06, 1.0, 1.1]} c="#b88a50" /><B p={[-0.8, 0.5, 0]} s={[0.06, 1.0, 1.1]} c="#b88a50" />
      <B p={[0, 1.05, 0.75]} s={[1.6, 0.06, 0.5]} r={[-0.9, 0, 0]} c="#c9a066" /></group>}
    {/* fridge in the back-right corner */}
    <group position={[7.0, 0, -4.9]}><B p={[0, 2.1, 0]} s={[1.6, 4.2, 1.6]} c="#e8ecef" rough={0.3} /><B p={[0, 2.85, 0.81]} s={[1.56, 0.03, 0.02]} c="#b9c0c6" />
      <B p={[-0.62, 3.6, 0.84]} s={[0.08, 0.9, 0.08]} c="#9aa3ad" /><B p={[-0.62, 1.8, 0.84]} s={[0.08, 1.1, 0.08]} c="#9aa3ad" />
      {[["#e2574c", 0.2, 3.4], ["#ffd23f", 0.45, 2.2], ["#3d6fb6", 0.1, 1.6]].map(([col, x, y], i) => <B key={i} p={[x as number, y as number, 0.82]} s={[0.22, 0.18, 0.03]} c={col as string} />)}</group>
    {tphone > 0 && <><TablePhone p={[-2.1, 0.93, -2.1]} buzz={tphone === 2} s={s} /><B p={[-2.1, 0.92, -1.6]} s={[0.04, 0.02, 0.5]} c="#f4f4f4" cast={false} /><B p={[-2.1, 0.45, -1.62]} s={[0.04, 0.9, 0.04]} c="#f4f4f4" cast={false} /></>}
    {party && <Party banner={[-2.6, 5.85, -5.84]} balloons={[[-5.2, 4.6, -5.4], [-4.6, 5.0, -5.5], [0.2, 4.8, -5.4], [0.9, 4.4, -5.5], [6.2, 4.6, 4.0]]} />}
    {children}
  </group>; };

/** the back garden: lawn, fence, trees, a sandpit, two garden chairs and a sun umbrella */
export const SANDPIT: V3 = [0.2, 0, -1.6];
export const GCHAIRS: V3[] = [[3.4, 0, -3.4], [5.0, 0, -2.6]];
export const Garden: React.FC<{ children?: React.ReactNode }> = ({ children }) => <group>
  <Dome top="#5aa0e6" hor="#cfe8ff" />
  <hemisphereLight args={["#ffffff", "#5a7a3a", 1.0]} />
  <directionalLight position={[10, 14, 8]} intensity={2.4} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.002} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#6fae4a" roughness={1} /></mesh>
  {Array.from({ length: 22 }, (_, i) => <group key={i}><B p={[-10 + i, 1.1, -8]} s={[0.8, 2.2, 0.12]} c="#c9a066" /></group>)}
  <B p={[0, 1.6, -8.05]} s={[22, 0.15, 0.1]} c="#a8844e" /><B p={[0, 0.6, -8.05]} s={[22, 0.15, 0.1]} c="#a8844e" />
  {[[-7, -10], [6.5, -11], [-2, -13], [9, -9]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 1.6, 0]} r1={0.3} h={3.2} c="#6a4630" />
    {[0, 1, 2].map((j) => <mesh key={j} position={[0.6 * Math.cos(j * 2), 3.8 + j * 0.5, 0.6 * Math.sin(j * 2)]}><sphereGeometry args={[1.5, 12, 10]} /><meshStandardMaterial color={["#3f8a4a", "#4f9a52", "#367a3e"][j]} roughness={0.9} /></mesh>)}</group>)}
  {/* house wall with the back door on the left */}
  <B p={[-9.5, 3.5, 0]} s={[0.3, 7, 18]} c="#e9dcc6" /><B p={[-9.3, 2.1, -2.0]} s={[0.1, 4.2, 2.2]} c="#7b3f2a" /><B p={[-9.3, 3.9, 3.0]} s={[0.1, 2.0, 2.6]} c="#bfe2ff" />
  <B p={[-8.4, 0.08, 0]} s={[2.0, 0.16, 18]} c="#b9b2a4" cast={false} />
  {/* sandpit */}
  <group position={SANDPIT}><B p={[0, 0.25, 1.5]} s={[3.2, 0.5, 0.2]} c="#a8724a" /><B p={[0, 0.25, -1.5]} s={[3.2, 0.5, 0.2]} c="#a8724a" /><B p={[1.5, 0.25, 0]} s={[0.2, 0.5, 3.2]} c="#a8724a" /><B p={[-1.5, 0.25, 0]} s={[0.2, 0.5, 3.2]} c="#a8724a" />
    <B p={[0, 0.3, 0]} s={[2.8, 0.1, 2.8]} c="#e8d39a" rough={1} cast={false} />
    <Cyl p={[0.9, 0.55, 0.8]} r1={0.25} r2={0.3} h={0.45} c="#e2574c" /><B p={[-0.8, 0.42, -0.7]} s={[0.15, 0.08, 0.5]} r={[0, 0.6, 0]} c="#3d6fb6" />
    {[[-0.6, 0.7], [0.4, -0.8]].map(([x, z], i) => <mesh key={i} position={[x, 0.42, z]}><sphereGeometry args={[0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#dcc485" /></mesh>)}</group>
  {/* garden chairs and umbrella */}
  {GCHAIRS.map((p, i) => <group key={i} position={p} rotation={[0, -0.7 - i * 0.2, 0]}><B p={[0, 0.85, 0]} s={[1.1, 0.1, 1.0]} c="#ffffff" /><B p={[0, 1.5, -0.5]} s={[1.1, 1.2, 0.1]} r={[-0.15, 0, 0]} c="#ffffff" />
    {[[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]].map(([x, z], j) => <Cyl key={j} p={[x, 0.42, z]} r1={0.04} h={0.84} c="#dddddd" />)}</group>)}
  <group position={[4.4, 0, -4.4]}><Cyl p={[0, 2.2, 0]} r1={0.05} h={4.4} c="#dddddd" /><mesh position={[0, 4.3, 0]}><coneGeometry args={[2.4, 0.9, 8, 1, true]} /><meshStandardMaterial color="#e2574c" side={THREE.DoubleSide} /></mesh></group>
  <group position={[4.2, 0, -2.0]}><Cyl p={[0, 0.7, 0]} r1={0.5} h={0.06} c="#ffffff" /><Cyl p={[0, 0.35, 0]} r1={0.05} h={0.7} c="#dddddd" /><Cyl p={[0.15, 0.85, 0]} r1={0.08} h={0.24} c="#ffb347" /></group>
  {children}
</group>;
