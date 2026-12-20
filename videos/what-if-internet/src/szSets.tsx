// Sets for the owner's "How to Stop Snoozing Your Alarm" Short: the alarm clock (shows the time, shakes when it rings),
// the neighbour's company office with a meeting table, and the TV news about the youngest CEO in Africa.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";

type V3 = [number, number, number];

/** twin-bell alarm clock; time "5:00", ring shakes it and hops the hammer */
export const AlarmClock: React.FC<{ p: V3; time: string; ring?: boolean; k?: number; rot?: number; s?: number }> = ({ p, time, ring, k = 1, rot = 0, s = 0 }) => {
  const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; x.fillStyle = "#f8f4ea"; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#1c2230"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.fillRect(128 + Math.cos(a) * 104 - 4, 128 + Math.sin(a) * 104 - 4, 8, 8); }
  const [hh, mm] = time.split(":").map(Number); const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mm / 60 * Math.PI * 2 - Math.PI / 2;
  x.strokeStyle = "#1c2230"; x.lineCap = "round"; x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(ha) * 56, 128 + Math.sin(ha) * 56); x.stroke();
  x.lineWidth = 8; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(ma) * 88, 128 + Math.sin(ma) * 88); x.stroke();
  x.fillStyle = "#d4202a"; x.font = "800 34px Poppins, sans-serif"; x.textAlign = "center"; x.fillText(time + (hh < 12 ? " AM" : ""), 128, 196);
  tex.t.needsUpdate = true;
  const sh = ring ? 0.12 * Math.sin(f * 2.6) : 0, hop = ring ? 0.03 * Math.abs(Math.sin(f * 2.6)) : 0;
  return <group position={[p[0], p[1] + hop, p[2]]} rotation={[0, rot, sh]} scale={k}>
    <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.16, 28]} /><meshStandardMaterial color="#d4202a" roughness={0.35} /></mesh>
    <mesh position={[0, 0.3, 0.081]}><circleGeometry args={[0.26, 28]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    {[-1, 1].map((q) => <mesh key={q} position={[q * 0.19, 0.6, 0]} rotation={[0, 0, -q * 0.5]} castShadow><sphereGeometry args={[0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c9ced6" metalness={0.7} roughness={0.3} /></mesh>)}
    <B p={[ring ? 0.06 * Math.sin(f * 5.2) : 0, 0.66, 0]} s={[0.03, 0.12, 0.03]} c="#333" />
    {[-1, 1].map((q) => <Cyl key={"l" + q} p={[q * 0.17, 0.05, 0]} r1={0.03} h={0.12} c="#c9ced6" />)}
    {ring && <pointLight position={[0, 0.5, 0.4]} intensity={2} distance={2} color="#ff8a6a" />}
  </group>; };
/** a small bedside stool for the clock */
export const Stool: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cyl p={[0, 0.45, 0]} r1={0.4} h={0.9} c="#6a4630" /></group>;

/** the neighbour's company: glass wall with the city, long meeting table, a whiteboard chart; ceo adds the big desk and nameplate */
export const Office: React.FC<{ dark?: boolean; ceo?: boolean; children?: React.ReactNode }> = ({ dark, ceo, children }) => <group>
  <color attach="background" args={[dark ? "#0b1230" : "#8fb4d8"]} />
  <hemisphereLight args={["#f4f8ff", "#3a3a44", 1.0]} />
  <pointLight position={[0, 5.5, 0]} intensity={30} distance={18} decay={1.3} color="#fff6e8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  <B p={[0, -0.05, 0]} s={[16, 0.1, 14]} c="#c9c2b6" rough={0.4} />
  {/* glass wall with city lights */}
  <B p={[0, 3, -6]} s={[16, 6, 0.1]} c={dark ? "#162048" : "#a9c6e4"} rough={0.1} e={0.3} />
  {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-7 + i * 1.75, 1.6 + (i % 3) * 0.6, -6.3]} s={[1.2, 3.2 + (i % 4) * 0.9, 0.4]} c={dark ? "#2a3460" : "#7d93ad"} e={dark ? 0.2 : 0} />)}
  {dark && Array.from({ length: 30 }, (_, i) => <B key={"w" + i} p={[-7 + (i % 10) * 1.55, 1.2 + Math.floor(i / 10) * 1.1, -6.08]} s={[0.18, 0.22, 0.02]} c="#ffd98a" e={1} cast={false} />)}
  {[-6, -3, 0, 3, 6].map((x) => <B key={x} p={[x, 3, -5.9]} s={[0.12, 6, 0.12]} c="#22252b" />)}
  <B p={[-7.9, 3, 0]} s={[0.2, 6, 14]} c="#e9e4da" />
  <Sign p={[-7.75, 4.2, -1.5]} w={4.2} h={1.0} text="BOSS HOLDINGS" bg="#111318" fg="#ffd23f" r={[0, Math.PI / 2, 0]} size={0.5} e={0.3} />
  {!ceo && <>{/* meeting table and chairs */}
    <B p={[0, 1.05, -2.2]} s={[5.2, 0.1, 1.8]} c="#3a2a1e" rough={0.3} />{[[-2.3, -1.5], [2.3, -1.5], [-2.3, -2.9], [2.3, -2.9]].map(([x, z]) => <B key={`${x}${z}`} p={[x, 0.52, z]} s={[0.1, 1.04, 0.1]} c="#22252b" />)}
    {[-1.6, 0, 1.6].map((x) => <B key={x} p={[x, 1.12, -2.2]} s={[0.5, 0.02, 0.35]} c="#f4f1ea" />)}
    <group position={[4.6, 0, -4.8]}><B p={[0, 2.6, 0]} s={[2.6, 1.8, 0.08]} c="#f4f6fa" />
      {[0.4, 0.7, 1.0, 1.4].map((h, i) => <B key={i} p={[-0.8 + i * 0.55, 1.9 + h / 2, 0.05]} s={[0.32, h, 0.02]} c="#2fb37a" />)}<Cyl p={[0, 0.85, 0]} r1={0.04} h={1.7} c="#22252b" /></group></>}
  {ceo && <>{/* the CEO's desk */}
    <B p={[0, 0.55, -3.2]} s={[4.0, 1.1, 1.6]} c="#2a1a12" rough={0.3} /><B p={[0, 1.12, -3.2]} s={[4.2, 0.06, 1.8]} c="#1a1210" rough={0.2} />
    <Sign p={[0, 1.32, -2.36]} w={1.6} h={0.36} text="CEO" bg="#e0a020" fg="#111" size={0.75} e={0.3} />
    <group position={[0, 0, -4.4]}><B p={[0, 0.9, 0]} s={[1.2, 0.2, 1.1]} c="#111" /><B p={[0, 2.0, -0.5]} s={[1.2, 2.2, 0.2]} c="#111" /></group>
    <group position={[-5.6, 0, -4.6]}><Cyl p={[0, 0.4, 0]} r1={0.35} h={0.8} c="#c9a24a" /><mesh position={[0, 1.4, 0]}><sphereGeometry args={[0.7, 12, 10]} /><meshStandardMaterial color="#2f7a3a" /></mesh></group></>}
  {children}
</group>;

/** the news on Aj's TV: the youngest CEO in Africa */
export const CeoTV: React.FC<{ s?: number; p: [number, number, number]; rot?: number; k?: number }> = ({ s = 0, p, rot = 0, k = 1 }) => { const f = useCurrentFrame() + s;
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 640; cv.height = 360; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t }; }, []);
  const x = tex.cv.getContext("2d")!; const g = x.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, "#0b2a5b"); g.addColorStop(1, "#06152e"); x.fillStyle = g; x.fillRect(0, 0, 640, 360);
  // the neighbour in a suit, a trophy, flashes
  x.fillStyle = "#1a1a1e"; x.fillRect(250, 150, 120, 150); x.fillStyle = "#e9c9a8"; x.beginPath(); x.arc(310, 115, 42, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#1a1a1e"; x.fillRect(268, 66, 84, 22); x.fillRect(285, 44, 50, 26); x.fillStyle = "#c8202a"; x.fillRect(303, 160, 14, 60);
  x.fillStyle = "#e0a020"; x.fillRect(400, 190, 40, 60); x.beginPath(); x.arc(420, 180, 28, 0, Math.PI); x.fill();
  if (Math.floor(f / 7) % 3 === 0) { x.fillStyle = "rgba(255,255,255,0.55)"; x.beginPath(); x.arc(120 + (f * 37) % 400, 80, 40, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "#e3262f"; x.fillRect(16, 16, 150, 40); x.fillStyle = "#fff"; x.font = "800 26px Poppins, sans-serif"; x.textAlign = "left"; x.fillText("BREAKING", 30, 45);
  x.fillStyle = "#e3262f"; x.fillRect(0, 296, 640, 56); x.fillStyle = "#fff"; x.font = "800 23px Poppins, sans-serif"; x.fillText("YOUNGEST CEO IN AFRICA · WAKES UP AT 4AM", 14, 332);
  tex.t.needsUpdate = true;
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    <B p={[0, 0, -0.06]} s={[3.4, 2.0, 0.12]} c="#111" /><mesh><planeGeometry args={[3.2, 1.8]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 1.5]} intensity={8} distance={7} color="#cfe0ff" /></group>; };
