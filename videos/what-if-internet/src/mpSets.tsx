// Sets for the owner's "Do Movie Punches Actually Hit?" Short: a film studio (a fake night-street set built from flats,
// studio lights on stands, a film camera on a tripod, a director's chair, crash mats), a sound-effects booth (foley
// table with celery, a cabbage, a leather jacket, a microphone, foam walls), a clapperboard whose chalk title writes
// itself and claps shut, and a breakaway bottle that shatters. Same scale as the other sets (Aj is about 3.4 tall).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl } from "./lawSets";
import { FONT } from "./cards";

type V3 = [number, number, number];

const StudioLight: React.FC<{ p: V3; rot?: number; on?: boolean }> = ({ p, rot = 0, on = true }) => <group position={p} rotation={[0, rot, 0]}>
  {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[0.5 * Math.sin(a), 0.5, 0.5 * Math.cos(a)]} r1={0.03} h={1.2} c="#222" rot={[0.4 * Math.cos(a), 0, -0.4 * Math.sin(a)]} />)}
  <Cyl p={[0, 2.4, 0]} r1={0.05} h={3.4} c="#2a2a2e" />
  <group position={[0, 4.2, 0]} rotation={[0.35, 0, 0]}><B p={[0, 0, 0]} s={[1.0, 0.8, 0.8]} c="#1c1c20" /><mesh position={[0, 0, 0.41]}><planeGeometry args={[0.8, 0.6]} /><meshBasicMaterial color={on ? "#fff6dc" : "#444"} toneMapped={false} /></mesh>
    {[-0.55, 0.55].map((x) => <B key={x} p={[x, 0, 0.55]} s={[0.04, 0.8, 0.5]} r={[0, x > 0 ? 0.6 : -0.6, 0]} c="#111" />)}</group>
  {on && <spotLight position={[0, 4.2, 0.4]} angle={0.6} penumbra={0.6} intensity={30} distance={18} color="#fff1d6" />}
</group>;

export const FilmCamera: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[0.45 * Math.sin(a), 1.0, 0.45 * Math.cos(a)]} r1={0.035} h={2.1} c="#333" rot={[0.25 * Math.cos(a), 0, -0.25 * Math.sin(a)]} />)}
  <B p={[0, 2.25, 0]} s={[0.5, 0.15, 0.5]} c="#222" />
  <B p={[0, 2.65, 0]} s={[0.55, 0.65, 1.1]} c="#1c1c20" /><Cyl p={[0, 2.65, 0.75]} r1={0.2} r2={0.24} h={0.5} c="#111" rot={[Math.PI / 2, 0, 0]} />
  <mesh position={[0, 2.65, 1.01]}><circleGeometry args={[0.16, 18]} /><meshStandardMaterial color="#3b6cff" metalness={0.6} roughness={0.2} /></mesh>
  {[-0.2, 0.25].map((z, i) => <Cyl key={i} p={[0, 3.2, z]} r1={0.24} h={0.1} c="#2a2a2e" rot={[0, 0, Math.PI / 2]} />)}
  <mesh position={[0.29, 2.8, -0.1]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#ff3030" toneMapped={false} /></mesh>
</group>;

const DirectorChair: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  {[[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]].map(([x, z], i) => <Cyl key={i} p={[x, 0.7, z]} r1={0.04} h={1.4} c="#6a4630" />)}
  <B p={[0, 1.2, 0]} s={[1.0, 0.06, 0.75]} c="#1c1c20" /><B p={[0, 1.95, -0.35]} s={[1.0, 0.5, 0.04]} c="#1c1c20" />
  <B p={[0, 1.95, -0.32]} s={[0.7, 0.18, 0.02]} c="#ffd23f" /></group>;

/** the film studio. inFilm hides the crew gear (for "what you see on screen" shots); mats = crash mats on the floor */
export const FilmSet: React.FC<{ inFilm?: boolean; mats?: boolean; children?: React.ReactNode }> = ({ inFilm, mats, children }) => <group>
  <color attach="background" args={[inFilm ? "#0b1024" : "#111216"]} />
  <hemisphereLight args={inFilm ? ["#b8c6ff", "#3a3028", 1.5] : ["#ffffff", "#3a3a40", 1.2]} />
  {inFilm && <spotLight position={[3, 8, 6]} angle={0.7} penumbra={0.5} intensity={60} distance={24} color="#ffd9a8" castShadow />}
  <directionalLight position={[-6, 10, 8]} intensity={inFilm ? 2.0 : 2.2} color={inFilm ? "#a8b8ff" : "#fff6e8"} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.002} />
  {/* studio floor and the fake street */}
  <B p={[0, -0.05, 2]} s={[30, 0.1, 26]} c={inFilm ? "#2c2f36" : "#3a3a40"} rough={0.7} />
  <B p={[0, 0.0, -1.0]} s={[14, 0.02, 9]} c="#33363d" cast={false} />
  {[-5.8, -2.0, 2.0, 5.8].map((x, i) => <group key={x} position={[x, 0, -5.6]}>
    <B p={[0, 3.6, 0]} s={[3.8, 7.2, 0.25]} c={["#6b3b2f", "#5e3a30", "#6f4234", "#5a362c"][i]} />
    {Array.from({ length: 8 }, (_, r) => <B key={r} p={[0, 0.5 + r * 0.9, 0.14]} s={[3.8, 0.04, 0.02]} c="#4a2a20" cast={false} />)}
    <mesh position={[0, 4.6, 0.14]}><planeGeometry args={[1.2, 1.4]} /><meshBasicMaterial color={i % 2 ? "#ffcf7a" : "#1a2238"} toneMapped={false} /></mesh>
    {!inFilm && <><B p={[0.9, 3.6, -0.6]} s={[0.1, 7.0, 0.1]} r={[0.25, 0, 0]} c="#8a7a62" /><B p={[0, 0.2, -0.9]} s={[0.8, 0.3, 0.5]} c="#55575c" /></>}</group>)}
  <Cyl p={[-4.2, 2.6, -4.6]} r1={0.08} h={5.2} c="#2a2a2e" /><mesh position={[-4.2, 5.2, -4.3]}><sphereGeometry args={[0.28, 12, 10]} /><meshBasicMaterial color="#ffe2a0" toneMapped={false} /></mesh>
  <pointLight position={[-4.2, 5.0, -4.0]} intensity={10} distance={10} color="#ffc070" />
  {[[3.4, -4.4], [4.4, -4.6]].map(([x, z], i) => <Cyl key={i} p={[x, 0.5, z]} r1={0.4} h={1.0} c={i ? "#3d6fb6" : "#3f7a4a"} />)}
  {/* crew gear (hidden in the "on screen" shots) */}
  {!inFilm && <>
    <StudioLight p={[-6.4, 0, 3.6]} rot={2.4} /><StudioLight p={[6.4, 0, 3.2]} rot={-2.4} /><StudioLight p={[-6.0, 0, -2.6]} rot={1.4} on={false} />
    <FilmCamera p={[0.6, 0, 5.4]} rot={Math.PI} />
    <DirectorChair p={[3.6, 0, 6.6]} rot={Math.PI - 0.4} />
    <Cyl p={[-2.8, 3.4, 3.8]} r1={0.03} h={6.8} c="#444" rot={[0, 0, -0.9]} /><Cyl p={[-0.2, 5.8, 2.6]} r1={0.14} h={0.7} c="#777" rot={[0, 0, -0.9]} />
    {[[-9, 4], [9, 5]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[1.4, 1.2, 1.0]} c="#2a2a2e" />)}
    <B p={[0, 0.02, 4.6]} s={[0.12, 0.02, 4.0]} c="#555" cast={false} /><B p={[1.2, 0.02, 4.6]} s={[0.12, 0.02, 4.0]} c="#555" cast={false} />
  </>}
  {mats && [[-1.2, 0, -2.2], [1.2, 0, -2.2], [0, 0, -3.6]].map((p, i) => <B key={i} p={[p[0], 0.4, p[2]]} s={[2.4, 0.8, 1.6]} c="#2f6fd0" />)}
  {children}
</group>;

/** sound-effects booth: foam walls, foley table with props, a microphone on a stand */
export const FoleyRoom: React.FC<{ s?: number; smash?: number; children?: React.ReactNode }> = ({ s = 0, smash, children }) => { const f = useCurrentFrame() + s; const k = smash !== undefined && f >= smash ? Math.min(1, (f - smash) / 6) : 0;
  return <group>
    <color attach="background" args={["#14161c"]} />
    <hemisphereLight args={["#ffe8c8", "#2a2420", 1.0]} />
    <pointLight position={[0, 5.6, 1.0]} intensity={22} distance={14} decay={1.2} color="#ffe2b8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    <B p={[0, -0.05, 0]} s={[14, 0.1, 12]} c="#4a3f38" /><B p={[0, 6.5, 0]} s={[14, 0.1, 12]} c="#2a2a2e" />
    {[[0, -5, 14, 0.2, 0], [-6.5, 0, 0.2, 12, 1]].map(([x, z, w, d, side], i) => <group key={i}><B p={[x, 3.2, z]} s={[w, 6.4, d]} c="#2b2f3a" />
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 10 }, (_, cc) => <B key={`${r}-${cc}`} p={side ? [x + 0.14, 0.8 + r * 0.95, -4.4 + cc * 0.95] : [-6.4 + cc * 1.3, 0.8 + r * 0.95, z + 0.14]} s={side ? [0.1, 0.8, 0.8] : [1.2, 0.8, 0.1]} r={side ? [0, 0, 0] : [0, 0, 0]} c={(r + cc) % 2 ? "#363b48" : "#30343f"} />))}</group>)}
    <mesh position={[3.4, 4.4, -4.85]}><planeGeometry args={[2.4, 1.2]} /><meshBasicMaterial color="#e5484d" /></mesh>
    {/* "ON AIR" sign text block */}
    <B p={[3.4, 4.4, -4.8]} s={[1.8, 0.4, 0.02]} c="#ffffff" e={0.5} />
    {/* foley table */}
    <group position={[0, 0, -1.2]}><B p={[0, 1.55, 0]} s={[4.2, 0.12, 1.8]} c="#7a5434" />{[[-1.9, -0.8], [1.9, -0.8], [-1.9, 0.8], [1.9, 0.8]].map(([x, z], i) => <Cyl key={i} p={[x, 0.75, z]} r1={0.06} h={1.5} c="#4a2c18" />)}
      {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-1.4 + i * 0.08, 1.95, -0.2 + (i % 2) * 0.1]} r1={0.05} h={0.8} c="#8fcf5a" rot={[Math.PI / 2, 0.2 * i, 0]} />)}
      <group position={[0.2, 1.85, 0.1]} scale={1 - 0.3 * k}><mesh><sphereGeometry args={[0.32, 14, 12]} /><meshStandardMaterial color="#9fd07a" roughness={0.8} /></mesh></group>
      {k > 0 && Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0.2 + Math.cos(i) * 0.5 * k, 1.75 + 0.3 * k * Math.sin(i * 2), 0.1 + Math.sin(i) * 0.5 * k]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color="#9fd07a" /></mesh>)}
      <B p={[1.4, 1.66, 0.1]} s={[0.9, 0.12, 0.7]} r={[0, 0.3, 0]} c="#3a2418" rough={0.4} /><B p={[1.2, 1.74, 0.0]} s={[0.4, 0.06, 0.5]} r={[0, 0.5, 0]} c="#4a2e1e" rough={0.4} />
      <Cyl p={[-0.6, 1.72, 0.5]} r1={0.22} h={0.22} c="#c9c2b0" /></group>
    {/* microphone */}
    <group position={[0.6, 0, 0.4]}><Cyl p={[0, 0.04, 0]} r1={0.35} h={0.08} c="#222" /><Cyl p={[0, 1.4, 0]} r1={0.03} h={2.8} c="#333" />
      <Cyl p={[-0.25, 2.8, -0.35]} r1={0.03} h={1.0} c="#333" rot={[0.9, 0, 0.4]} /><Cyl p={[-0.4, 2.95, -0.75]} r1={0.12} h={0.4} c="#111" rot={[0.9, 0, 0.4]} /></group>
    {children}
  </group>; };

/** clapperboard close-up: chalk title (two lines) writes on, then the striped arm claps shut at clap */
export const Clapper: React.FC<{ s: number; scene: string; title: string; at: number; clap: number }> = ({ s, scene, title, at, clap }) => {
  const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 700; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; x.fillStyle = "#16181c"; x.fillRect(0, 0, 1000, 700);
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 5; x.strokeRect(30, 30, 940, 640); x.beginPath(); x.moveTo(30, 250); x.lineTo(970, 250); x.moveTo(500, 30); x.lineTo(500, 250); x.moveTo(30, 560); x.lineTo(970, 560); x.stroke();
  const n = Math.max(0, Math.floor((f - at) / 0.5));
  const chalk = (t: string, cx: number, cy: number, size: number, col = "#f4f1e6") => { x.font = `800 ${size}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(t, cx, cy); };
  chalk("PROD.", 265, 90, 40, "#aaa"); chalk("ACTION FILM", 265, 170, 56); chalk("SCENE", 735, 90, 40, "#aaa"); chalk(scene.slice(0, n), 735, 170, 84, "#ffd23f");
  x.font = `800 110px ${FONT}`; const fit = Math.min(110, Math.floor(110 * 900 / Math.max(1, x.measureText(title).width)));
  chalk(title.slice(0, Math.max(0, n - scene.length)), 500, 405, fit); chalk("TAKE 1", 500, 615, 44, "#aaa");
  tex.t.needsUpdate = true;
  const open = f < clap ? 0.55 : Math.max(0, 0.55 - (f - clap) * 0.2);
  const bar = (k: string) => <group key={k}><B p={[0, 0, 0]} s={[3.7, 0.42, 0.06]} c="#0c0c0e" cast={false} />{Array.from({ length: 6 }, (_, i) => <B key={i} p={[-1.5 + i * 0.6, 0, 0.035]} s={[0.3, 0.42, 0.01]} c="#f4f4f4" cast={false} />)}</group>;
  return <group>
    <color attach="background" args={["#0e0f13"]} />
    <hemisphereLight args={["#ffffff", "#333333", 1.1]} /><pointLight position={[1, 2, 5]} intensity={14} distance={12} color="#ffffff" />
    <mesh position={[0, 0, 0]}><planeGeometry args={[3.6, 2.52]} /><meshStandardMaterial map={tex.t} roughness={0.8} emissive="#ffffff" emissiveMap={tex.t} emissiveIntensity={0.15} /></mesh>
    <B p={[0, 0, -0.05]} s={[3.7, 2.6, 0.08]} c="#0c0c0e" />
    <group position={[0, 1.47, 0]}>{bar("base")}</group>
    <group position={[-1.85, 1.68, 0.06]} rotation={[0, 0, open]}><group position={[1.85, 0.21, 0]}>{bar("arm")}</group></group>
  </group>; };

export const Shards: React.FC<{ s: number; at: number; c: V3; col?: string }> = ({ s, at, c, col = "#6fbf7a" }) => { const f = useCurrentFrame() + s; const t = (f - at) / 14; if (t < 0 || t > 2.2) return null;
  return <>{Array.from({ length: 14 }, (_, i) => { const a = i * 2.39, sp = 0.6 + (i % 4) * 0.25; const y = c[1] + sp * 1.2 * t - 3.2 * t * t * 0.6;
    return <mesh key={i} position={[c[0] + Math.cos(a) * sp * t * 1.6, Math.max(0.05, y), c[2] + Math.sin(a) * sp * t * 1.6]} rotation={[t * 6 + i, t * 4, i]}><boxGeometry args={[0.12, 0.04, 0.09]} /><meshStandardMaterial color={col} transparent opacity={0.85} roughness={0.1} /></mesh>; })}</>; };

export const Sandwich: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => <group position={p} scale={k}>
  <B p={[0, -0.1, 0]} s={[0.6, 0.1, 0.6]} c="#e8c38a" /><B p={[0, -0.02, 0]} s={[0.64, 0.05, 0.64]} c="#5fb04a" /><B p={[0, 0.03, 0]} s={[0.58, 0.05, 0.58]} c="#e2574c" />
  <B p={[0, 0.08, 0]} s={[0.62, 0.04, 0.62]} c="#ffd23f" /><B p={[0, 0.16, 0]} s={[0.6, 0.1, 0.6]} c="#e8c38a" /></group>;
