// Sets for the owner's "How to Get the Present You Actually Want" Short: a Christmas tree with blinking lights, the
// poster and the billboard of the phone Aj wants, the birthday banner and balloons, and the phone picture itself.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";

type V3 = [number, number, number];
const LIGHTS = ["#ff4d4d", "#ffd23f", "#4dd2ff", "#7dff6a", "#ff7ae0"];

/** the phone he wants, as a picture: drawn once into a canvas texture */
export const usePhonePic = (big = false) => useMemo(() => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 720; const x = cv.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, "#1b2a5a"); g.addColorStop(1, "#0b1230"); x.fillStyle = g; x.fillRect(0, 0, 512, 720);
  x.fillStyle = "#ffd23f"; x.font = "900 44px Poppins, sans-serif"; x.textAlign = "center"; x.fillText(big ? "I WANT THIS PHONE" : "THIS ONE PLEASE", 256, 70);
  // the phone: rounded body, camera bump, glowing screen
  const px = 156, py = 110, pw = 200, ph = 400; x.fillStyle = "#c9ced6"; x.beginPath(); x.roundRect(px - 8, py - 8, pw + 16, ph + 16, 34); x.fill();
  x.fillStyle = "#111318"; x.beginPath(); x.roundRect(px, py, pw, ph, 28); x.fill();
  const sg = x.createLinearGradient(px, py, px + pw, py + ph); sg.addColorStop(0, "#6a5cff"); sg.addColorStop(1, "#ff5ca8"); x.fillStyle = sg; x.beginPath(); x.roundRect(px + 10, py + 10, pw - 20, ph - 20, 22); x.fill();
  x.fillStyle = "#111318"; x.beginPath(); x.roundRect(px + pw / 2 - 30, py + 18, 60, 16, 8); x.fill();
  x.fillStyle = "#fff"; x.font = "800 40px Poppins, sans-serif"; x.fillText("12:00", 256, py + 120);
  x.fillStyle = "#f4f1ea"; x.font = "800 30px Poppins, sans-serif"; x.fillText("MODEL: X PRO 256GB", 256, 580); x.fillText("COLOUR: MIDNIGHT BLUE", 256, 622);
  x.fillStyle = "#7ee0a0"; x.font = "900 38px Poppins, sans-serif"; x.fillText("PRICE: ₦650,000", 256, 676);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }, [big]);

export const PhonePoster: React.FC<{ p: V3; k?: number; r?: V3; frame?: string; light?: number }> = ({ p, k = 1, r, frame = "#f4f1ea", light = 0.25 }) => { const t = usePhonePic(true);
  return <group position={p} rotation={r ?? [0, 0, 0]} scale={k}>
    <B p={[0, 0, -0.03]} s={[2.16, 3.0, 0.04]} c={frame} />
    <mesh><planeGeometry args={[2.0, 2.8]} /><meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={light} roughness={0.6} /></mesh></group>; };
/** a roadside billboard on two posts; up 0..1 raises it */
export const Billboard: React.FC<{ p: V3; rot?: number; up?: number }> = ({ p, rot = 0, up = 1 }) => <group position={p} rotation={[0, rot, 0]}>
  {[-2.4, 2.4].map((x) => <Cyl key={x} p={[x, 2.6, 0]} r1={0.16} h={5.2} c="#5a5f68" />)}
  <group position={[0, -6 + 6 * up + 7.4, 0]}><B p={[0, 0, -0.1]} s={[7.4, 5.2, 0.2]} c="#22252b" />
    <PhonePoster p={[-1.9, 0, 0.02]} k={1.6} light={0.4} /><Sign p={[1.9, 0.8, 0.02]} w={3.2} h={1.2} text="I WANT" bg="#c8202a" fg="#fff" size={0.6} e={0.4} />
    <Sign p={[1.9, -0.6, 0.02]} w={3.2} h={1.2} text="THIS PHONE" bg="#ffd23f" fg="#111" size={0.5} e={0.4} /></group>
</group>;
/** a Christmas tree with a star and blinking lights */
export const XmasTree: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const f = useCurrentFrame();
  const bulbs = useMemo(() => Array.from({ length: 40 }, (_, i) => { const y = 0.6 + (i / 40) * 2.6; const r = 1.2 * (1 - (y - 0.4) / 3.2) + 0.08; const a = i * 2.4; return [Math.cos(a) * r, y, Math.sin(a) * r] as V3; }), []);
  return <group position={p} scale={k}>
    <Cyl p={[0, 0.25, 0]} r1={0.12} h={0.5} c="#5a3a22" /><Cyl p={[0, 0.15, 0]} r1={0.45} r2={0.35} h={0.3} c="#c8202a" />
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.1 + i * 0.85, 0]} castShadow><coneGeometry args={[1.35 - i * 0.35, 1.5, 14]} /><meshStandardMaterial color="#1f6b38" roughness={0.9} /></mesh>)}
    <mesh position={[0, 3.75, 0]}><octahedronGeometry args={[0.22]} /><meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.8} /></mesh>
    {bulbs.map((b, i) => { const on = (Math.floor(f / 8) + i) % 3 !== 0; return <mesh key={i} position={b}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color={LIGHTS[i % 5]} emissive={LIGHTS[i % 5]} emissiveIntensity={on ? 1.6 : 0.2} /></mesh>; })}
    <pointLight position={[0, 2, 1]} intensity={6} distance={5} color="#ffe2a0" />
    {[[-0.7, 0.9], [0.6, 0.8], [0.1, -0.9]].map(([x, z], i) => <group key={i} position={[x, 0.22, z]}><B p={[0, 0, 0]} s={[0.45, 0.44, 0.45]} c={["#c8202a", "#1e6bb8", "#e0a020"][i]} /><B p={[0, 0, 0]} s={[0.47, 0.46, 0.1]} c="#f4f1ea" /></group>)}
  </group>; };
/** a string of blinking fairy lights along a wall, from a to b */
export const FairyLights: React.FC<{ a: V3; b: V3; n?: number }> = ({ a, b, n = 24 }) => { const f = useCurrentFrame();
  return <group>{Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; const sag = -Math.sin(t * Math.PI) * 0.35; const on = (Math.floor(f / 7) + i) % 2 === 0;
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag, a[2] + (b[2] - a[2]) * t]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={LIGHTS[i % 5]} emissive={LIGHTS[i % 5]} emissiveIntensity={on ? 1.8 : 0.3} /></mesh>; })}</group>; };
/** party: a banner and a few balloons */
export const Party: React.FC<{ banner: V3; balloons?: V3[] }> = ({ banner, balloons = [] }) => { const f = useCurrentFrame();
  return <group><Sign p={banner} w={4.6} h={0.8} text="HAPPY BIRTHDAY!" bg="#ffd23f" fg="#c8202a" size={0.6} e={0.3} />
    {balloons.map((b, i) => <group key={i} position={[b[0], b[1] + 0.08 * Math.sin(f / 18 + i), b[2]]}><mesh scale={[1, 1.2, 1]}><sphereGeometry args={[0.32, 14, 10]} /><meshStandardMaterial color={["#e5484d", "#3b6cff", "#ffd23f", "#2fb37a"][i % 4]} roughness={0.3} /></mesh>
      <Cyl p={[0, -0.9, 0]} r1={0.008} h={1.4} c="#ddd" /></group>)}</group>; };
