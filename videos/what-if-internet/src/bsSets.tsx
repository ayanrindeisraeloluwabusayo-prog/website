// Set for the owner's "How to Sit Next to Your Best Friend in Class" Short: one bright classroom (green chalkboard on
// the front wall, four columns of desks in three rows, the teacher's desk, windows with daylight on the left, the door
// front right, a wall clock and posters). The board can show a chalk title that writes itself on (the trick cards),
// an eye chart, or a sum. Same scale as the other sets: Aj is about 3.4 tall.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";
import { FONT } from "./cards";

type V3 = [number, number, number];
export const COLS = [-5.0, -2.6, 2.6, 5.0], ROWS = [-1.6, 1.7, 5.0];
/** where a student sits at desk (col, row): model position and rotation (facing the board) */
export const SEAT = (c: number, r: number): V3 => [COLS[c], 0.0, ROWS[r] + 1.0];
export const FACE_BOARD = Math.PI;
export const BOARD_Y = 3.75, BOARD_Z = -6.85;
export const TEACH_DESK: V3 = [4.4, 0, -4.6];

export type Board = { lines?: string[]; at?: number; per?: number; doodle?: "fight" | "eyes" | "clock" | "math" | "new" | "halo" | "none"; sum?: string; sumAt?: number; lesson?: boolean };

const ChalkBoard: React.FC<{ s: number; b: Board }> = ({ s, b }) => {
  const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 1400; cv.height = 720; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!;
  // board surface with faint old chalk smudges
  x.fillStyle = "#2f4a3a"; x.fillRect(0, 0, 1400, 720);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${0.025 + 0.02 * ((i * 37) % 5) / 5})`; x.beginPath(); x.ellipse((i * 173) % 1400, (i * 97) % 720, 120 + (i * 31) % 90, 30 + (i * 13) % 30, (i % 7) * 0.4, 0, Math.PI * 2); x.fill(); }
  const chalk = (t: string, cx: number, cy: number, size: number, col = "#f4f1e6", align: CanvasTextAlign = "center") => {
    x.font = `800 ${size}px ${FONT}`; x.textAlign = align; x.textBaseline = "middle";
    x.fillStyle = col; x.globalAlpha = 0.55; x.fillText(t, cx + 2, cy + 1); x.globalAlpha = 0.9; x.fillText(t, cx, cy); x.globalAlpha = 1; };
  if (b.lesson) { chalk("Monday", 120, 70, 44, "#f4f1e6", "left"); chalk("FRACTIONS", 120, 150, 56, "#ffe28a", "left"); chalk("1/2 + 1/4 = 3/4", 120, 240, 44, "#f4f1e6", "left");
    chalk("Homework p. 42", 1280, 650, 40, "#f4f1e6", "right"); }
  const lines = b.lines ?? [];
  const per = b.per ?? 2; const at = b.at ?? -999; let n = Math.max(0, Math.floor((f - at) / per * 1.0) * 1);
  const sizes = lines.length === 3 ? [96, 128, 128] : [110, 130];
  const ys = lines.length === 3 ? [190, 330, 465] : [230, 390];
  lines.forEach((ln, i) => { const show = ln.slice(0, Math.max(0, n)); n -= ln.length; if (show) chalk(show, 700, ys[i], sizes[i], i === 0 ? "#ffe28a" : "#f4f1e6"); });
  const total = lines.reduce((a, l) => a + l.length, 0); const done = (f - at) / per >= total;
  x.strokeStyle = "rgba(244,241,230,0.9)"; x.lineWidth = 7; x.lineCap = "round";
  if (lines.length && done) { // underline + small doodle under the title
    x.beginPath(); x.moveTo(470, ys[ys.length - 1] + 78); x.quadraticCurveTo(700, ys[ys.length - 1] + 98, 930, ys[ys.length - 1] + 74); x.stroke();
    const d = b.doodle ?? "none", cy = 655;
    if (d === "fight") { [[600, cy], [800, cy]].forEach(([cx, yy], k) => { x.beginPath(); x.arc(cx, yy, 46, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx - 24, yy - 18 + (k ? 0 : 8)); x.lineTo(cx - 6, yy - 10); x.moveTo(cx + 24, yy - 18 + (k ? 8 : 0)); x.lineTo(cx + 6, yy - 10); x.moveTo(cx - 18, yy + 22); x.lineTo(cx + 18, yy + 22); x.stroke(); });
      chalk("⚡", 700, cy, 70); }
    if (d === "eyes") { ["E", "F P", "T O Z"].forEach((t, k) => chalk(t, 700, cy - 50 + k * 42, 60 - k * 14)); }
    if (d === "clock") { x.beginPath(); x.arc(700, cy - 10, 52, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(700, cy - 10); x.lineTo(700, cy - 48); x.moveTo(700, cy - 10); x.lineTo(728, cy + 6); x.stroke(); }
    if (d === "math") chalk("2 + 2 = ?", 700, cy, 64);
    if (d === "new") chalk("HELLO, I'M NEW", 700, cy, 52);
    if (d === "halo") { x.beginPath(); x.ellipse(700, cy - 38, 70, 18, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(700, cy + 20, 34, 0, Math.PI * 2); x.stroke(); }
  }
  if (b.sum) { const show = b.sum.slice(0, Math.max(0, Math.floor((f - (b.sumAt ?? -999)) / 3))); chalk(show, 700, 380, 170); }
  tex.t.needsUpdate = true;
  return <mesh position={[0, BOARD_Y, BOARD_Z]}><planeGeometry args={[7, 3.6]} /><meshStandardMaterial map={tex.t} roughness={0.9} emissive="#ffffff" emissiveMap={tex.t} emissiveIntensity={0.12} /></mesh>; };

const EyeChart: React.FC = () => { const t = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 384; const x = cv.getContext("2d")!; x.fillStyle = "#fbfaf4"; x.fillRect(0, 0, 256, 384);
  x.fillStyle = "#111"; x.textAlign = "center"; ["E", "F P", "T O Z", "L P E D", "P E C F D"].forEach((s, i) => { x.font = `800 ${90 - i * 17}px ${FONT}`; x.fillText(s, 128, 90 + i * 66); });
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; return tt; }, []);
  return <mesh position={[-4.4, 3.9, -6.88]}><planeGeometry args={[1.1, 1.65]} /><meshStandardMaterial map={t} /></mesh>; };

const Poster: React.FC<{ p: V3; r?: V3; c: string; t: string }> = ({ p, r, c, t }) => { const tx = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 340; const x = cv.getContext("2d")!; x.fillStyle = c; x.fillRect(0, 0, 256, 340);
  x.fillStyle = "#fff"; x.font = `900 44px ${FONT}`; x.textAlign = "center"; t.split("\n").forEach((l, i) => x.fillText(l, 128, 90 + i * 56)); x.fillStyle = "rgba(255,255,255,0.5)"; x.fillRect(40, 250, 176, 16); x.fillRect(60, 280, 136, 12);
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; return tt; }, [c, t]);
  return <mesh position={p} rotation={r ?? [0, 0, 0]}><planeGeometry args={[1.3, 1.72]} /><meshStandardMaterial map={tx} /></mesh>; };

const Desk: React.FC<{ p: V3; books?: boolean }> = ({ p, books }) => <group position={p}>
  <B p={[0, 1.45, 0]} s={[2.0, 0.1, 1.1]} c="#c98d52" rough={0.6} />
  <B p={[0, 1.15, -0.45]} s={[1.9, 0.5, 0.06]} c="#8b5a32" />
  {[[-0.92, -0.48], [0.92, -0.48], [-0.92, 0.48], [0.92, 0.48]].map(([x, z], i) => <Cyl key={i} p={[x, 0.7, z]} r1={0.04} h={1.4} c="#55585e" />)}
  {books && <><B p={[-0.55, 1.54, -0.1]} s={[0.5, 0.08, 0.66]} c="#3d6fb6" /><B p={[-0.55, 1.61, -0.12]} s={[0.46, 0.06, 0.6]} c="#e2574c" /></>}
  {/* chair behind the desk (student faces -z) */}
  <B p={[0, 0.88, 1.0]} s={[1.05, 0.08, 0.9]} c="#3f7fb8" />
  <B p={[0, 1.55, 1.42]} s={[1.05, 0.9, 0.07]} c="#3f7fb8" />
  {[[-0.46, 0.62], [0.46, 0.62], [-0.46, 1.38], [0.46, 1.38]].map(([x, z], i) => <Cyl key={i} p={[x, 0.43, z]} r1={0.035} h={0.86} c="#55585e" />)}
</group>;

export const Classroom: React.FC<{ s?: number; board?: Board; eye?: boolean; clock?: number; door?: number; chart?: boolean; extraDesk?: boolean; children?: React.ReactNode }> = ({ s = 0, board = { lesson: true }, eye, clock = 9.0, door = 0, chart = true, extraDesk, children }) => {
  const wall = "#f1e3c4", trim = "#c9a77a";
  const hh = (clock % 12) / 12 * Math.PI * 2, mm = (clock % 1) * Math.PI * 2;
  return <group>
    <color attach="background" args={["#cfe8ff"]} />
    <hemisphereLight args={["#fff6e6", "#7a5a40", 1.05]} />
    <directionalLight position={[-14, 10, 4]} intensity={2.2} color="#fff0d6" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.002} />
    <pointLight position={[0, 6.0, 0]} intensity={16} distance={20} decay={1.2} color="#fff4e0" />
    {/* floor, ceiling, walls */}
    <B p={[0, -0.05, 1]} s={[16.4, 0.1, 17]} c="#b98a5e" rough={0.55} />
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-7.5 + i, 0.004, 1]} s={[0.02, 0.005, 17]} c="#9c7048" cast={false} />)}
    <B p={[0, 6.65, 1]} s={[16.4, 0.1, 17]} c="#f7f3ea" />
    {[-3.5, 3.5].map((x) => [-3, 3].map((z) => <B key={`${x}${z}`} p={[x, 6.56, z]} s={[2.4, 0.06, 0.6]} c="#ffffff" e={0.8} cast={false} />))}
    <B p={[0, 3.3, -7.05]} s={[16.4, 6.6, 0.2]} c={wall} />
    <B p={[0, 0.25, -6.93]} s={[16.4, 0.5, 0.05]} c={trim} />
    <B p={[0, 3.3, 9.5]} s={[16.4, 6.6, 0.2]} c={wall} />
    {/* left wall with three big windows */}
    {[[-3.6], [1.0], [5.6]].map(([z], i) => <group key={i}>
      <mesh position={[-8.12, 3.6, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.0, 2.8]} /><meshBasicMaterial color="#bfe2ff" /></mesh>
      <mesh position={[-8.1, 2.9, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.0, 1.1]} /><meshBasicMaterial color="#8fd07a" /></mesh>
      <B p={[-8.0, 3.6, z]} s={[0.08, 2.8, 0.08]} c="#ffffff" /><B p={[-8.0, 3.6, z]} s={[0.08, 0.08, 3.0]} c="#ffffff" /></group>)}
    <B p={[-8.2, 1.1, 1]} s={[0.2, 2.2, 17]} c={wall} /><B p={[-8.2, 5.75, 1]} s={[0.2, 1.7, 17]} c={wall} />
    {[-5.7, -1.3, 3.3, 7.9].map((z) => <B key={z} p={[-8.2, 3.6, z]} s={[0.2, 2.8, 1.2]} c={wall} />)}
    <B p={[-7.95, 2.15, 1]} s={[0.4, 0.1, 17]} c="#ffffff" />
    {/* right wall with the door near the front */}
    <B p={[8.2, 3.3, 2.2]} s={[0.2, 6.6, 14.6]} c={wall} />
    <B p={[8.2, 5.3, -5.6]} s={[0.2, 2.6, 2.6]} c={wall} />
    <group position={[8.1, 0, -6.5]} rotation={[0, -door * 1.4, 0]}><B p={[0, 2.0, 1.1]} s={[0.12, 4.0, 2.2]} c="#8b5a32" /><Cyl p={[-0.12, 2.0, 1.9]} r1={0.07} h={0.08} c="#d9b44a" rot={[0, 0, Math.PI / 2]} /></group>
    <mesh position={[8.25, 2.0, -5.4]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.2, 4.0]} /><meshBasicMaterial color="#e9e2d2" /></mesh>
    {/* the board */}
    <B p={[0, BOARD_Y, -6.94]} s={[7.4, 4.0, 0.08]} c="#7a5434" />
    <ChalkBoard s={s} b={board} />
    <B p={[0, BOARD_Y - 1.95, -6.8]} s={[7.2, 0.08, 0.3]} c="#7a5434" />
    {[-1.8, -1.6, 2.4].map((x, i) => <B key={i} p={[x, BOARD_Y - 1.88, -6.78]} s={[0.22, 0.05, 0.05]} c={["#ffffff", "#ffd23f", "#ffffff"][i]} />)}
    {eye && <EyeChart />}
    {/* wall clock */}
    <group position={[5.6, 5.3, -6.9]}><Cyl p={[0, 0, 0]} r1={0.55} h={0.08} c="#ffffff" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, -0.01]} r1={0.6} h={0.06} c="#2a2a2e" rot={[Math.PI / 2, 0, 0]} />
      <B p={[0.18 * Math.sin(hh), 0.18 * Math.cos(hh), 0.06]} s={[0.05, 0.05, 0.02]} r={[0, 0, -hh]} c="#111" />
      <mesh position={[0, 0, 0.06]} rotation={[0, 0, -hh]}><boxGeometry args={[0.05, 0.34, 0.02]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0, 0.07]} rotation={[0, 0, -mm]}><boxGeometry args={[0.035, 0.48, 0.02]} /><meshStandardMaterial color="#111" /></mesh></group>
    <Poster p={[-6.3, 4.0, -6.9]} c="#e2574c" t={"READ\nEVERY\nDAY"} />
    <Poster p={[-8.05, 4.2, 7.3]} r={[0, Math.PI / 2, 0]} c="#3d6fb6" t={"MATHS\nIS\nFUN"} />
    <Poster p={[8.05, 4.2, 1.8]} r={[0, -Math.PI / 2, 0]} c="#3f9a5a" t={"BE\nKIND"} />
    <Poster p={[8.05, 4.2, 4.6]} r={[0, -Math.PI / 2, 0]} c="#e09a2c" t={"THINK\nBIG"} />
    {/* the teacher's desk with an apple, books and the seating chart */}
    <group position={TEACH_DESK}>
      <B p={[0, 1.5, 0]} s={[3.0, 0.12, 1.4]} c="#7a4e2c" /><B p={[0, 0.75, -0.62]} s={[2.9, 1.4, 0.1]} c="#6a4224" />
      <B p={[-1.4, 0.75, 0]} s={[0.12, 1.5, 1.3]} c="#6a4224" /><B p={[1.4, 0.75, 0]} s={[0.12, 1.5, 1.3]} c="#6a4224" />
      <mesh position={[-0.9, 1.72, 0.1]} castShadow><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#d93a2b" roughness={0.4} /></mesh>
      <B p={[0.8, 1.62, -0.1]} s={[0.7, 0.12, 0.5]} c="#3f9a5a" /><B p={[0.8, 1.73, -0.1]} s={[0.66, 0.1, 0.46]} c="#e2c14c" />
      {chart && <B p={[0.0, 1.565, 0.25]} s={[0.6, 0.01, 0.8]} c="#fbfaf4" cast={false} />}
      {/* teacher's chair */}
      <B p={[0, 0.9, -1.3]} s={[1.0, 0.1, 0.9]} c="#2c2c30" /><B p={[0, 1.7, -1.72]} s={[1.0, 1.4, 0.1]} c="#2c2c30" />
    </group>
    {/* the student desks */}
    {ROWS.map((z, r) => COLS.map((x, c2) => <Desk key={`${r}-${c2}`} p={[x, 0, z]} books={(r + c2) % 2 === 0} />))}
    {extraDesk && <Desk p={[1.6, 0, -4.4]} />}
    {children}
  </group>; };
