// Sets for "What If You Met Yourself… Coming Backwards?" — the moody stickman film.
// Dark, rainy, one strong light per scene. Red = forward, blue = backward. Units: Aj is ~3.4 tall (1 unit ≈ 50 cm).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, useTex } from "./lawSets";
import { Spot } from "./caveSets";

type V3 = [number, number, number];
const rnd = (seed: number) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

// ---------------- rain outside a window (or anywhere): thin streaks, falling (dir 1) or rising (dir -1) ----------------
export const RainBox: React.FC<{ c: V3; s: V3; n?: number; dir?: number; col?: string; op?: number; speed?: number }> = ({ c, s, n = 260, dir = 1, col = "#a9c8ff", op = 0.45, speed = 0.55 }) => {
  const f = useCurrentFrame();
  const seeds = useMemo(() => { const R = rnd(11); return Array.from({ length: n }, () => [R(), R(), R(), 0.5 + R() * 0.8]); }, [n]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 6);
  seeds.forEach(([a, b, k, v], i) => { const x = c[0] + (a - 0.5) * s[0], z = c[2] + (b - 0.5) * s[2];
    const y0 = ((k * s[1] - dir * f * speed * v) % s[1] + s[1]) % s[1]; const y = c[1] - s[1] / 2 + y0; const L = 0.35 * v;
    pos.set([x, y, z, x - 0.02, y + L * (dir > 0 ? 1 : -1), z], i * 6); });
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <lineSegments geometry={geo}><lineBasicMaterial color={col} transparent opacity={op} /></lineSegments>;
};

// ---------------- dust in a light beam ----------------
const Dust: React.FC<{ c: V3; s: V3; n?: number; col?: string }> = ({ c, s, n = 90, col = "#cfe0ff" }) => { const f = useCurrentFrame();
  const P = useMemo(() => { const R = rnd(5); return Array.from({ length: n }, () => [R(), R(), R(), R() * 6.28]); }, [n]);
  return <group>{P.map(([a, b, k, ph], i) => <mesh key={i} position={[c[0] + (a - 0.5) * s[0] + 0.15 * Math.sin(f / 60 + ph), c[1] + (b - 0.5) * s[1] + 0.1 * Math.sin(f / 47 + ph * 2), c[2] + (k - 0.5) * s[2]]}>
    <sphereGeometry args={[0.012, 5, 4]} /><meshBasicMaterial color={col} transparent opacity={0.55} /></mesh>)}</group>; };

// ---------------- the phone (0.3 x 0.15 units). heal 0 = shattered, 1 = perfect; glow = screen light ----------------
export const Phone: React.FC<{ p: V3; rot?: V3; heal: number; glow: number; faceUp?: boolean; light?: number }> = ({ p, rot = [0, 0, 0], heal, glow, faceUp = true, light = 1 }) => {
  const crack = useTex(256, 512, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#dff1ff"); g.addColorStop(1, "#a9d4ff"); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    x.fillStyle = "#0b1726"; x.font = "700 64px Poppins, sans-serif"; x.textAlign = "center"; x.fillText("7:42", 128, 140); x.font = "600 22px Poppins, sans-serif"; x.fillText("Tuesday", 128, 180);
  }, []);
  const lines = useTex(256, 512, (x) => { x.clearRect(0, 0, 256, 512); x.strokeStyle = "rgba(20,30,45,0.95)"; x.lineWidth = 3; const R = rnd(3);
    const hit = [170, 330]; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(hit[0], hit[1]); let px = hit[0], py = hit[1]; const a = R() * 6.28;
      for (let k = 0; k < 5; k++) { px += Math.cos(a + (R() - 0.5) * 0.7) * (20 + R() * 40); py += Math.sin(a + (R() - 0.5) * 0.7) * (20 + R() * 40); x.lineTo(px, py); } x.stroke(); }
    for (let r = 18; r < 90; r += 22) { x.beginPath(); x.arc(hit[0], hit[1], r, 0, 6.28); x.stroke(); } }, []);
  const k = 1 - heal;
  return <group position={p} rotation={rot}>
    <mesh castShadow><boxGeometry args={[0.15, 0.018, 0.3]} /><meshStandardMaterial color="#111318" roughness={0.3} metalness={0.4} /></mesh>
    <mesh position={[0, faceUp ? 0.0095 : -0.0095, 0]} rotation={[faceUp ? -Math.PI / 2 : Math.PI / 2, 0, 0]}><planeGeometry args={[0.138, 0.285]} />
      <meshBasicMaterial map={crack} color={new THREE.Color(0.25 + 0.75 * glow, 0.25 + 0.75 * glow, 0.25 + 0.75 * glow)} toneMapped={false} /></mesh>
    {k > 0.01 && <mesh position={[0, faceUp ? 0.0101 : -0.0101, 0]} rotation={[faceUp ? -Math.PI / 2 : Math.PI / 2, 0, 0]}><planeGeometry args={[0.138, 0.285]} /><meshBasicMaterial map={lines} transparent opacity={k} toneMapped={false} /></mesh>}
    <pointLight position={[0, faceUp ? 0.25 : -0.05, 0]} intensity={(faceUp ? 3.2 : 0.6) * glow * light} distance={3.2} decay={1.5} color="#cfe6ff" />
  </group>;
};
// glass bits flying back INTO the screen: t 0 = scattered on the floor, 1 = home
export const Shards: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const S = useMemo(() => { const R = rnd(21); return Array.from({ length: 22 }, () => { const a = R() * 6.28, d = 0.25 + R() * 0.7; return { x: Math.cos(a) * d, z: Math.sin(a) * d, ox: (R() - 0.5) * 0.12, oz: (R() - 0.5) * 0.25, r: R() * 6, s: 0.012 + R() * 0.02, lag: R() * 0.4 }; }); }, []);
  return <group position={p}>{S.map((s, i) => { const u = Math.min(1, Math.max(0, (t - s.lag) / (1 - s.lag))); const e = u * u * (3 - 2 * u); const arc = Math.sin(e * Math.PI) * 0.25;
    if (e > 0.995) return null;
    return <mesh key={i} position={[s.x + (s.ox - s.x) * e, 0.01 + arc, s.z + (s.oz - s.z) * e]} rotation={[s.r, s.r * 2 + e * 6, 0]}>
      <tetrahedronGeometry args={[s.s, 0]} /><meshStandardMaterial color="#dff1ff" emissive="#9fd2ff" emissiveIntensity={0.9} roughness={0.1} metalness={0.2} /></mesh>; })}</group>;
};

// ---------------- the digital clock ----------------
const Clock: React.FC<{ p: V3; rot?: number; text?: string }> = ({ p, rot = 0, text = "7:42" }) => {
  const t = useTex(256, 128, (x) => { x.fillStyle = "#050506"; x.fillRect(0, 0, 256, 128); x.fillStyle = "#ff3b30"; x.font = "700 92px 'Courier New', monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 128, 68); }, [text]);
  return <group position={p} rotation={[0, rot, 0]}>
    <B p={[0, 0.16, 0]} s={[0.56, 0.32, 0.22]} c="#141416" rough={0.4} />
    <mesh position={[0, 0.17, 0.111]}><planeGeometry args={[0.5, 0.25]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    <pointLight position={[0, 0.2, 0.4]} intensity={0.9} distance={2.2} decay={1.6} color="#ff3b30" />
  </group>;
};

// ---------------- the bedroom at 7:42 (before dawn, raining). Back wall z = -5, window x 1.6..4.6 ----------------
export const BED_ROOM = { phone: [0.9, 0, -0.6] as V3, kneel: [1.55, 0, -0.35] as V3, table: [-1.35, 1.34, -4.25] as V3, door: [5.4, 0, 2.6] as V3 };
export const MoodyBedroom: React.FC<{ moon?: number }> = ({ moon = 1 }) => {
  const wall = "#2a3346", wall2 = "#232b3c";
  const planks = useTex(1024, 1024, (x) => { const R = rnd(9); for (let i = 0; i < 16; i++) { const v = 40 + R() * 18; x.fillStyle = `rgb(${v + 18},${v + 8},${v})`; x.fillRect(0, i * 64, 1024, 64);
    x.fillStyle = "rgba(0,0,0,0.35)"; x.fillRect(0, i * 64, 1024, 2); for (let j = 0; j < 3; j++) { const sx = R() * 1024; x.fillRect(sx, i * 64, 2, 64); }
    for (let j = 0; j < 30; j++) { x.fillStyle = `rgba(0,0,0,${R() * 0.08})`; x.fillRect(R() * 1024, i * 64 + R() * 60, 40 + R() * 200, 1); } } }, []);
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(2, 2);
  const poster = useTex(256, 360, (x) => { x.fillStyle = "#121722"; x.fillRect(0, 0, 256, 360); x.strokeStyle = "#3b4a66"; x.lineWidth = 6; x.beginPath(); x.arc(128, 150, 70, 0, 6.28); x.stroke();
    x.beginPath(); x.moveTo(40, 300); x.lineTo(216, 300); x.stroke(); x.fillStyle = "#56688c"; x.font = "700 30px Poppins"; x.textAlign = "center"; x.fillText("ORBIT", 128, 340); }, []);
  return <group>
    <color attach="background" args={["#05070c"]} />
    <fog attach="fog" args={["#070a12", 14, 34]} />
    <ambientLight intensity={0.3} color="#6a7fbf" />
    <hemisphereLight args={["#5a6ea8", "#1a1410", 1.0]} />
    <pointLight position={[0, 5.4, 1.5]} intensity={5} distance={14} decay={1.3} color="#8796c8" />
    {/* moonlight through the window: a cool spot that throws the frame's shadow across the floor */}
    <Spot from={[3.1, 6.6, -9]} to={[0.6, 0, 0.6]} intensity={480 * moon} distance={30} angle={0.38} color="#9fb8ff" />
    <pointLight position={[3.1, 3.6, -6.4]} intensity={6 * moon} distance={8} decay={1.6} color="#7f9cff" />
    {/* the hallway light under the door */}
    <pointLight position={[6.3, 0.3, 2.6]} intensity={3} distance={4} decay={1.8} color="#ffb46b" />
    {/* floor, rug, ceiling */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial map={planks} roughness={0.55} metalness={0.05} /></mesh>
    <mesh position={[-0.4, 0.012, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[2.3, 48]} /><meshStandardMaterial color="#2c2430" roughness={1} /></mesh>
    <mesh position={[-0.4, 0.014, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[1.9, 2.05, 48]} /><meshStandardMaterial color="#4a3a48" roughness={1} /></mesh>
    <B p={[0, 6.05, 0]} s={[14, 0.1, 12]} c="#161b26" />
    {/* back wall with the window hole */}
    <B p={[-2.95, 3, -5]} s={[9.1, 6, 0.3]} c={wall} /><B p={[5.8, 3, -5]} s={[2.4, 6, 0.3]} c={wall} />
    <B p={[3.1, 1.05, -5]} s={[3.0, 2.1, 0.3]} c={wall} /><B p={[3.1, 5.45, -5]} s={[3.0, 1.1, 0.3]} c={wall} />
    <B p={[0, 0.12, -4.83]} s={[14, 0.24, 0.05]} c="#151a24" />
    {/* window frame, sill, mullions, glass, rain and the far city */}
    <B p={[3.1, 2.08, -4.78]} s={[3.3, 0.12, 0.55]} c="#3a4357" /><B p={[3.1, 4.92, -4.9]} s={[3.1, 0.12, 0.25]} c="#1a1f2a" />
    <B p={[1.58, 3.5, -4.9]} s={[0.12, 2.9, 0.25]} c="#1a1f2a" /><B p={[4.62, 3.5, -4.9]} s={[0.12, 2.9, 0.25]} c="#1a1f2a" />
    <B p={[3.1, 3.5, -4.9]} s={[0.09, 2.85, 0.18]} c="#1a1f2a" /><B p={[3.1, 3.55, -4.9]} s={[3.0, 0.08, 0.18]} c="#1a1f2a" />
    <mesh position={[3.1, 3.5, -4.95]}><planeGeometry args={[3.0, 2.85]} /><meshStandardMaterial color="#5f7fb8" transparent opacity={0.10} roughness={0.05} /></mesh>
    <RainBox c={[3.1, 3.4, -6.2]} s={[4, 5, 1.6]} n={220} />
    <mesh position={[3.1, 3.2, -12]}><planeGeometry args={[18, 9]} /><meshBasicMaterial color="#0d1424" /></mesh>
    {[[-1.5, 2.4, 1.6], [0.6, 3.4, 1.2], [2.8, 2.0, 2.0], [5.0, 3.0, 1.4], [7.0, 2.6, 1.8]].map(([x, h, w], i) => <group key={i}>
      <mesh position={[x, h / 2 + 0.4, -11]}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#121b30" /></mesh>
      {Array.from({ length: 6 }, (_, j) => <mesh key={j} position={[x - w / 3 + (j % 3) * w / 3, 0.9 + Math.floor(j / 3) * 0.6 + (i % 2) * 0.3, -10.95]}><planeGeometry args={[0.12, 0.16]} /><meshBasicMaterial color={(i + j) % 3 ? "#1e2944" : "#ffcf7a"} /></mesh>)}</group>)}
    {/* curtains half drawn */}
    <B p={[1.25, 3.5, -4.6]} s={[0.7, 4.3, 0.12]} c="#3b2430" rough={0.95} /><B p={[4.95, 3.5, -4.6]} s={[0.7, 4.3, 0.12]} c="#3b2430" rough={0.95} />
    <B p={[3.1, 5.72, -4.58]} s={[4.6, 0.06, 0.06]} c="#0e0f12" metal={0.6} />
    {/* side walls; the door on the right with light under it */}
    <B p={[-7, 3, 0]} s={[0.3, 6, 12]} c={wall2} /><B p={[7, 3, -1.2]} s={[0.3, 6, 9.6]} c={wall2} />
    <B p={[7, 4.6, 3.6]} s={[0.3, 2.8, 2.4]} c={wall2} />
    <B p={[6.82, 1.6, 2.6]} s={[0.08, 3.2, 1.9]} c="#1b1712" /><Cyl p={[6.74, 1.6, 1.9]} r1={0.05} h={0.04} c="#8a7a5a" rot={[0, 0, Math.PI / 2]} />
    <mesh position={[6.75, 0.02, 2.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 1.9]} /><meshBasicMaterial color="#ffb46b" transparent opacity={0.6} /></mesh>
    {/* bed against the left wall, headboard on the back wall */}
    <B p={[-4.4, 0.35, -2.7]} s={[3.2, 0.7, 4.4]} c="#2a1e18" />
    <B p={[-4.4, 0.82, -2.7]} s={[3.0, 0.3, 4.2]} c="#c9c6bf" />
    <mesh position={[-4.4, 1.08, -1.95]} castShadow receiveShadow><boxGeometry args={[3.15, 0.28, 2.9]} /><meshStandardMaterial color="#2d3a55" roughness={1} /></mesh>
    <mesh position={[-4.1, 1.2, -1.1]} rotation={[0, 0.25, -0.12]} castShadow><boxGeometry args={[1.3, 0.24, 1.0]} /><meshStandardMaterial color="#334263" roughness={1} /></mesh>
    <B p={[-5.1, 1.15, -4.3]} s={[1.1, 0.32, 0.7]} c="#d8d4cc" /><B p={[-3.7, 1.12, -4.35]} s={[1.0, 0.28, 0.65]} c="#cfcac1" />
    <B p={[-4.4, 1.8, -4.85]} s={[3.4, 2.4, 0.2]} c="#1d1511" />
    {/* bedside table: drawer, clock, lamp (off), glass of water */}
    <B p={[-1.35, 0.65, -4.25]} s={[1.1, 1.3, 0.9]} c="#2b2019" /><B p={[-1.35, 0.9, -3.79]} s={[0.9, 0.36, 0.02]} c="#241a14" /><Cyl p={[-1.35, 0.9, -3.77]} r1={0.03} h={0.04} c="#8a7a5a" rot={[Math.PI / 2, 0, 0]} />
    <Clock p={[-1.6, 1.3, -4.35]} rot={0.35} />
    <Cyl p={[-1.0, 1.32, -4.45]} r1={0.12} h={0.04} c="#1a1a1c" /><Cyl p={[-1.0, 1.6, -4.45]} r1={0.02} h={0.55} c="#1a1a1c" /><Cyl p={[-1.0, 1.98, -4.45]} r1={0.12} r2={0.24} h={0.3} c="#3a3a40" />
    <mesh position={[-0.92, 1.42, -4.05]} castShadow><cylinderGeometry args={[0.06, 0.05, 0.2, 16]} /><meshStandardMaterial color="#cfe6ff" transparent opacity={0.35} roughness={0.05} /></mesh>
    {/* wardrobe, chair with a jacket, shoes, posters */}
    <B p={[-6.3, 2.4, 2.4]} s={[1.2, 4.8, 2.6]} c="#211913" /><B p={[-5.68, 2.4, 2.4]} s={[0.02, 4.4, 0.02]} c="#0e0b09" />
    <B p={[4.6, 1.0, 0.9]} s={[1.0, 0.1, 1.0]} c="#2b2019" />{[[4.18, 0.48], [5.02, 1.32]].map(([x, z], i) => <B key={i} p={[x, 0.48, z]} s={[0.08, 0.96, 0.08]} c="#2b2019" />)}
    {[[4.18, 1.32], [5.02, 0.48]].map(([x, z], i) => <B key={"l" + i} p={[x, 0.48, z]} s={[0.08, 0.96, 0.08]} c="#2b2019" />)}
    <B p={[4.6, 1.75, 1.36]} s={[1.0, 1.4, 0.08]} c="#2b2019" />
    <mesh position={[4.6, 1.75, 1.28]} rotation={[0.15, 0, 0]} castShadow><boxGeometry args={[1.1, 1.0, 0.25]} /><meshStandardMaterial color="#5a1f1f" roughness={1} /></mesh>
    <B p={[3.2, 0.08, 2.4]} s={[0.55, 0.16, 0.22]} c="#141414" /><B p={[3.5, 0.08, 2.75]} s={[0.55, 0.16, 0.22]} c="#141414" r={[0, 0.4, 0]} />
    <mesh position={[-1.2, 3.6, -4.84]}><planeGeometry args={[1.1, 1.55]} /><meshStandardMaterial map={poster} roughness={0.7} /></mesh>
    <Dust c={[2.2, 2.4, -2.2]} s={[2.4, 3.2, 4]} />
  </group>;
};
