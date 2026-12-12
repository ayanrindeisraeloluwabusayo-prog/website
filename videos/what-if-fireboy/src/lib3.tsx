// Library copied from the Mr Eazi What If video (sets, props, Actor, Sign). Original header:
// "What if life was not easy for Mr Eazi?" in the approved What If cartoon format (Davido v2 master):
// characters act out every line in detailed, moving sets; graphics are small extras. Our own respectful caricature.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { WORDS } from "./speech";
import { FONT, Lights, Look, Person, Pose, V3, clamp, ease, ramp } from "./kit";
import { Canvas3, Confetti3D, Crowd, DAD, FRIENDS, MicPop, PRODUCER, Parlour, Pill, Rig, Stage, TinyStudio, strokeText } from "./sets1";
import { CashRain, Car, Chair, Compound, Dust, Mansion, Palm, Puffs, SIT, base, hit, lip, step, walk } from "./sets2";

const W = WORDS;
const F = (i: number) => W[i].at;
type SP = { start: number; len: number };
const useG = (start: number) => start + useCurrentFrame();

// ---------------- cast ----------------
const FACE = { skin: "#6b4128", hair: "short" as const, hairColor: "#141110", beard: "#141110" };
export const TOSIN: Look = { ...FACE, top: "tee", topColor: "#7fa8d6", pants: "#3f5c8f" };
const EAZI: Look = { ...FACE, top: "jacket", topColor: "#e0a526", under: "#1c1c22", pants: "#2b2f3a", chain: true, glasses: "sun" };
const GRAD: Look = { ...FACE, top: "jacket", topColor: "#1c1c22", under: "#f3f0e6", pants: "#2b2f3a" };
const TIGHT: Look = { ...TOSIN, pants: "#1d3f8a", topColor: "#e46b8f" };
export const KID: Look = { ...FRIENDS[3], scale: 0.6, hair: "short", hairColor: "#141110" };
export const MUM: Look = { skin: "#6e432a", hair: "bun", hairColor: "#141110", top: "tee", topColor: "#2f9e6a", pants: "#2f9e6a", hoops: true };
export const SCI: Look = { skin: "#c98f68", hair: "short", hairColor: "#6b4a2a", top: "jacket", topColor: "#f4f4f2", under: "#8fb3d9", pants: "#3b3b45", glasses: "clear" };
export const ELDER: Look = { skin: "#4e301c", hair: "short", hairColor: "#d8d8d8", beard: "#e8e8e8", top: "tee", topColor: "#f2efe6", pants: "#f2efe6", fila: "#b03a2e", slippers: true };
export const LECT: Look = { skin: "#5e3a22", hair: "short", hairColor: "#9a9a9a", top: "jacket", topColor: "#5a4a3a", under: "#f3f0e6", pants: "#3b3b45", glasses: "clear" };

/** a person plus props that ride in their body space (no head tilt assumed for head props) */
export const Actor: React.FC<{ look: Look; pose: Pose; p?: V3; r?: number; children?: React.ReactNode }> = ({ look, pose, p = [0, 0, 0], r = 0, children }) => (
  <group position={p} rotation={[0, r, 0]}><Person look={look} pose={pose} /><group position={[0, pose.bounce ?? 0, 0]} scale={look.scale ?? 1}>{children}</group></group>
);

// ---------------- signs with text ----------------
const texCache = new Map<string, THREE.CanvasTexture>();
const signTex = (text: string, bg: string, fg: string) => {
  const k = `${text}|${bg}|${fg}`; if (texCache.has(k)) return texCache.get(k)!;
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d")!;
  x.fillStyle = bg; x.fillRect(0, 0, 512, 256); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
  const lines = text.split("\n"); let size = 110; x.font = `800 ${size}px Poppins, sans-serif`;
  while (Math.max(...lines.map((l) => x.measureText(l).width)) > 470 && size > 30) { size -= 4; x.font = `800 ${size}px Poppins, sans-serif`; }
  lines.forEach((l, i) => x.fillText(l, 256, 128 + (i - (lines.length - 1) / 2) * size * 1.05));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set(k, t); return t;
};
export const Sign: React.FC<{ p: V3; r?: V3; w: number; h: number; text: string; bg?: string; fg?: string }> = ({ p, r = [0, 0, 0], w, h, text, bg = "#ffffff", fg = "#1d1d1f" }) => {
  const t = useMemo(() => signTex(text, bg, fg), [text, bg, fg]);
  return <mesh position={p} rotation={r}><planeGeometry args={[w, h]} /><meshBasicMaterial map={t} toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};

// ---------------- props ----------------
export const Crown: React.FC = () => (
  <group position={[0, 2.86, 0.02]}><mesh><cylinderGeometry args={[0.3, 0.27, 0.16, 16, 1, true]} /><meshStandardMaterial color="#e2b23a" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <mesh key={i} position={[Math.sin(a) * 0.29, 0.14, Math.cos(a) * 0.29]}><coneGeometry args={[0.05, 0.14, 4]} /><meshStandardMaterial color="#e2b23a" metalness={0.8} roughness={0.25} /></mesh>; })}
    <mesh position={[0, 0.02, 0.29]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#e5384b" /></mesh></group>
);
export const Cloud: React.FC<{ g: number; y?: number }> = ({ g, y = 3.9 }) => (
  <group position={[0, y + Math.sin(g * 0.08) * 0.05, 0]}>
    {[[0, 0, 0, 0.45], [0.45, -0.05, 0, 0.35], [-0.45, -0.05, 0, 0.35], [0.2, 0.2, -0.1, 0.35], [-0.2, 0.18, 0.05, 0.32]].map(([x, yy, z, r], i) => <mesh key={i} position={[x, yy, z]}><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color="#6b7383" flatShading /></mesh>)}
    {Array.from({ length: 14 }, (_, i) => { const t = ((g * 0.06 + i * 0.37) % 1); return <mesh key={`d${i}`} position={[((i * 0.618) % 1 - 0.5) * 1.1, -0.3 - t * 3.6, ((i * 0.41) % 1 - 0.5) * 0.6]}><cylinderGeometry args={[0.012, 0.012, 0.22, 4]} /><meshBasicMaterial color="#9fd0ff" /></mesh>; })}
    {g % 70 < 4 ? <mesh position={[0.1, -0.6, 0]} rotation={[0, 0, 0.4]}><boxGeometry args={[0.05, 0.6, 0.02]} /><meshBasicMaterial color="#fff6a0" /></mesh> : null}
  </group>
);
export const Jerrycan: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><mesh castShadow><boxGeometry args={[0.36, 0.48, 0.2]} /><meshStandardMaterial color="#f2c21b" roughness={0.5} /></mesh>
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.24, 0.06, 0.06]} /><meshStandardMaterial color="#f2c21b" /></mesh></group>
);
export const Ball: React.FC<{ p: V3; spin?: number }> = ({ p, spin = 0 }) => (
  <group position={p} rotation={[spin, spin * 0.6, 0]}><mesh castShadow><icosahedronGeometry args={[0.16, 1]} /><meshStandardMaterial color="#f7f7f2" flatShading /></mesh>
    {[[0, 0.16, 0], [0.15, 0, 0.05], [-0.1, -0.1, 0.1]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[0.05, 5, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}</group>
);
export const Sparkles: React.FC<{ g: number; n?: number; r?: number; y?: number }> = ({ g, n = 18, r = 1.0, y = 1.8 }) => <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + g * 0.08; const yy = y + Math.sin(g * 0.1 + i) * 1.0;
  return <mesh key={i} position={[Math.cos(a) * r, yy, Math.sin(a) * r]} rotation={[g * 0.1, g * 0.13 + i, 0]} scale={0.6 + 0.4 * Math.sin(g * 0.3 + i)}><octahedronGeometry args={[0.07, 0]} /><meshBasicMaterial color="#ffe07a" /></mesh>; })}</>;
export const Hearts: React.FC<{ g: number }> = ({ g }) => <>{Array.from({ length: 16 }, (_, i) => { const t = ((g * 0.012 + i * 0.13) % 1);
  return <mesh key={i} position={[((i * 0.618) % 1 - 0.5) * 6, 1.5 + t * 4, -0.5 + ((i * 0.37) % 1) * 1.5]} scale={0.12 * (1 - t * 0.4)}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color={i % 3 ? "#ff4d6d" : "#ffd24a"} transparent opacity={1 - t} /></mesh>; })}</>;

// ---------------- new sets ----------------
export const ExamHall: React.FC<{ g: number; tosinWriting?: boolean }> = ({ g }) => (
  <>
    <Lights bg="#efe2c4" floor="#b8a27e" warm="#fff4e0" fog={[18, 40]} />
    <mesh position={[0, 3, -4.2]} receiveShadow><boxGeometry args={[16, 6, 0.2]} /><meshStandardMaterial color="#f2e6c9" roughness={0.95} /></mesh>
    <mesh position={[0, 0.5, -4.08]}><boxGeometry args={[16, 1, 0.05]} /><meshStandardMaterial color="#c88f5f" /></mesh>
    <mesh position={[0, 3.2, -4.08]}><boxGeometry args={[4.6, 2.0, 0.06]} /><meshStandardMaterial color="#2d4a3a" /></mesh>
    <Sign p={[0, 3.25, -4.03]} w={4.2} h={1.6} text={"JAMB\nUTME"} bg="#2d4a3a" fg="#f4f1ea" />
    <group position={[3.6, 3.9, -4.06]}><mesh><circleGeometry args={[0.4, 24]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0, 0.01]} rotation={[0, 0, -g * 0.05]}><planeGeometry args={[0.04, 0.34]} /><meshBasicMaterial color="#111" /></mesh></group>
    {[-2, 0, 2].flatMap((x) => [-0.4, -2.2].map((z) => ({ x, z }))).map(({ x, z }, i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 1.15, 0.55]} castShadow><boxGeometry args={[1.2, 0.06, 0.6]} /><meshStandardMaterial color="#a8774a" /></mesh>
      {[[-0.55, 0.3], [0.55, 0.3], [-0.55, 0.8], [0.55, 0.8]].map(([lx, lz], j) => <mesh key={j} position={[lx, 0.57, lz]}><boxGeometry args={[0.05, 1.14, 0.05]} /><meshStandardMaterial color="#5b4a3a" /></mesh>)}
      <mesh position={[0, 1.19, 0.5]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.45, 0.35]} /><meshStandardMaterial color="#fbfaf5" /></mesh>
    </group>)}
  </>
);
const Student: React.FC<{ g: number; x: number; z: number; o: number; look: Look }> = ({ g, x, z, o, look }) => (
  <group position={[x, 0, z]}><Chair p={[0, 0, -0.15]} c="#4a6fa8" />
    <Actor look={look} pose={{ ...base(g, o), ...SIT, armR: [-0.95, 0.05, -0.9 + 0.12 * Math.sin((g + o) * 0.9)], armL: [-0.9, 0.05, -1.0], head: [0.4, 0.05 * Math.sin(g * 0.05 + o), 0], mood: "flat", look: [0, -1] }} p={[0, -0.1, -0.1]} /></group>
);
export const Campus: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#cfe9ff" floor="#86c97a" warm="#fff3d6" fog={[20, 45]} />
    <group position={[0, 0, -7]}>
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow><boxGeometry args={[12, 5.2, 2.5]} /><meshStandardMaterial color="#efe6d6" roughness={0.8} /></mesh>
      <mesh position={[0, 5.5, 0.4]}><coneGeometry args={[6.8, 1.2, 4, 1]} /><meshStandardMaterial color="#9e3f2f" flatShading /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-3.75 + i * 1.5, 2.2, 1.45]} castShadow><cylinderGeometry args={[0.2, 0.22, 4.4, 10]} /><meshStandardMaterial color="#fbf8f0" /></mesh>)}
      <Sign p={[0, 4.75, 1.3]} w={5} h={0.8} text="UNIVERSITY" bg="#2d4a6b" fg="#ffe9a8" />
      <mesh position={[0, 0.15, 1.9]}><boxGeometry args={[6, 0.3, 1.2]} /><meshStandardMaterial color="#d8d0c0" /></mesh>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.5]}><planeGeometry args={[2.2, 12]} /><meshStandardMaterial color="#d8cdb6" /></mesh>
    <Palm p={[-5, 0, -3.5]} g={g} /><Palm p={[5.5, 0, -4]} g={g} h={4.6} />
    {[[-3.2, -1.2], [3.4, -1.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.18, 0.22, 2.8, 7]} /><meshStandardMaterial color="#7a5a3a" flatShading /></mesh>
      <mesh position={[0, 3.3, 0]} rotation={[0, g * 0.002, 0]}><icosahedronGeometry args={[1.3, 0]} /><meshStandardMaterial color="#4f9a55" flatShading /></mesh></group>)}
  </>
);
export const Bench: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[2.4, 0.1, 0.7]} /><meshStandardMaterial color="#8a5a34" /></mesh>
    <mesh position={[0, 1.4, -0.32]}><boxGeometry args={[2.4, 0.7, 0.08]} /><meshStandardMaterial color="#8a5a34" /></mesh>
    {[-1.05, 1.05].map((x) => <mesh key={x} position={[x, 0.45, 0]}><boxGeometry args={[0.1, 0.9, 0.6]} /><meshStandardMaterial color="#3b3b45" /></mesh>)}</group>
);
const FuelStation: React.FC<{ g: number; dry: boolean }> = ({ g, dry }) => (
  <>
    <Lights bg="#1e2440" floor="#3a3f4f" warm="#d9e2ff" fog={[16, 36]} />
    <mesh position={[3.2, 6.4, -12]}><circleGeometry args={[0.9, 32]} /><meshBasicMaterial color="#f6efc8" /></mesh>
    {Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[((i * 37) % 30) - 15, 4 + ((i * 17) % 9) * 0.5, -13]}><sphereGeometry args={[0.04, 4, 3]} /><meshBasicMaterial color="#fff" /></mesh>)}
    <group position={[0, 0, -1.5]}>
      <mesh position={[0, 4.0, 0]} castShadow><boxGeometry args={[9, 0.5, 4]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <mesh position={[0, 3.72, 0]}><boxGeometry args={[9.02, 0.08, 4.02]} /><meshBasicMaterial color="#e5484d" /></mesh>
      {[[-3.8, -1.6], [3.8, -1.6], [-3.8, 1.6], [3.8, 1.6]].map(([x, z], i) => <mesh key={i} position={[x, 1.9, z]}><boxGeometry args={[0.25, 3.8, 0.25]} /><meshStandardMaterial color="#d8d2c4" /></mesh>)}
      {[-1.5, 1.5].map((x) => <group key={x} position={[x, 0, 0]}><mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[0.8, 1.8, 0.5]} /><meshStandardMaterial color="#e5484d" /></mesh>
        <mesh position={[0, 1.4, 0.26]}><planeGeometry args={[0.55, 0.3]} /><meshBasicMaterial color={dry ? "#3a1010" : "#7dffb0"} /></mesh></group>)}
      <pointLight position={[0, 3.4, 0]} intensity={8} distance={12} color="#f2f6ff" />
      {dry ? <Sign p={[0, 3.2, 2.05]} w={2.4} h={0.9} text="NO FUEL" bg="#e5484d" fg="#ffffff" /> : <Sign p={[0, 4.0, 2.02]} w={3} h={0.45} text="FILLING STATION" bg="#f4f1ea" fg="#e5484d" />}
    </group>
    {[["#3e8ed0", 3.6], ["#f2c21b", 7.2], ["#e5484d", 10.8], ["#6d58b0", 14.4]].map(([c, z], i) => <Car key={i} p={[-1.5, 0, (z as number) - 0.5]} r={Math.PI / 2} c={c as string} />)}
    <Puffs g={g} p={[-1.5, 0.5, 13.0]} rate={8} c="#7a7f8a" size={0.15} />
  </>
);
export const Bedroom: React.FC<{ g: number; on: boolean }> = ({ g, on }) => (
  <>
    <Lights bg={on ? "#2a2440" : "#07070c"} floor={on ? "#6b5a48" : "#0a0a0f"} warm={on ? "#ffe2b0" : "#202036"} fog={[12, 26]} />
    {!on ? <ambientLight intensity={-0.6} /> : null}
    <mesh position={[0, 3, -2.4]} receiveShadow><boxGeometry args={[12, 6, 0.2]} /><meshStandardMaterial color={on ? "#c9b8e8" : "#121218"} /></mesh>
    <group position={[0, 4.2, 0]}><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.01, 0.01, 1, 4]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh><sphereGeometry args={[0.14, 12, 10]} /><meshBasicMaterial color={on ? "#fff1b8" : "#333"} /></mesh>{on ? <pointLight intensity={6} distance={9} color="#ffd890" /> : null}</group>
    <group position={[-2.4, 0, -1.2]}><mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[2.4, 0.5, 1.6]} /><meshStandardMaterial color="#6b4429" /></mesh>
      <mesh position={[0, 0.85, 0]}><boxGeometry args={[2.3, 0.2, 1.5]} /><meshStandardMaterial color="#e8dcc8" /></mesh>
      <mesh position={[-0.8, 1.0, 0]}><boxGeometry args={[0.5, 0.15, 1.0]} /><meshStandardMaterial color="#f4f1ea" /></mesh></group>
    <mesh position={[2.0, 0.6, -2.28]}><boxGeometry args={[0.3, 0.2, 0.04]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
    <mesh position={[1.5, 3.2, -2.28]}><boxGeometry args={[1.4, 1.1, 0.05]} /><meshStandardMaterial color="#1b2238" /></mesh>
    {[[1.2, 3.4], [1.8, 3.0], [1.5, 3.5]].map(([x, y], i) => <mesh key={i} position={[x, y, -2.24]}><planeGeometry args={[0.15, 0.12]} /><meshBasicMaterial color={on ? "#ffd98a" : "#1b2238"} /></mesh>)}
    {/* neighbour's generator noise when NEPA goes */}
    {!on ? <Puffs g={g} p={[3.5, 3.0, -2.2]} rate={7} c="#30303a" size={0.12} /> : null}
  </>
);
export const Pitch: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#ffd8a8" floor="#c9a86a" warm="#fff0d0" fog={[20, 44]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><planeGeometry args={[14, 0.08]} /><meshBasicMaterial color="#f4f1ea" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><ringGeometry args={[1.8, 1.88, 40]} /><meshBasicMaterial color="#f4f1ea" /></mesh>
    <group position={[0, 0, -6]}>{[-1.8, 1.8].map((x) => <mesh key={x} position={[x, 1.1, 0]}><cylinderGeometry args={[0.07, 0.07, 2.2, 8]} /><meshStandardMaterial color="#f4f1ea" /></mesh>)}
      <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 3.7, 8]} /><meshStandardMaterial color="#f4f1ea" /></mesh></group>
    {Array.from({ length: 10 }, (_, i) => <group key={i} position={[-9 + i * 2, 0, -9]}><mesh position={[0, 1.4, 0]}><boxGeometry args={[1.8, 2.8, 1]} /><meshStandardMaterial color={["#a7d1bd", "#e8c39e", "#c9b8e8"][i % 3]} /></mesh>
      <mesh position={[0, 2.9, 0.1]} rotation={[0.3, 0, 0]}><boxGeometry args={[2, 0.1, 1.4]} /><meshStandardMaterial color="#9e3f2f" /></mesh></group>)}
    <Palm p={[6.5, 0, -6]} g={g} />
  </>
);
export const Village: React.FC<{ g: number }> = ({ g }) => (
  <>
    <Lights bg="#3a2c5a" floor="#7a5236" warm="#ffd0a0" fog={[12, 30]} />
    <mesh position={[-3, 6, -12]}><circleGeometry args={[1, 32]} /><meshBasicMaterial color="#f6efc8" /></mesh>
    {[[-3.5, -3, 1.3], [2.8, -3.6, 1.5], [6, -1.5, 1.1]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[1.0, 1.05, 1.6, 12]} /><meshStandardMaterial color="#b5754a" flatShading /></mesh>
      <mesh position={[0, 2.1, 0]} castShadow><coneGeometry args={[1.45, 1.3, 12]} /><meshStandardMaterial color="#c9a45a" flatShading /></mesh>
      <mesh position={[0, 0.6, 1.02]}><planeGeometry args={[0.6, 1.1]} /><meshStandardMaterial color="#3a2414" /></mesh></group>)}
    <group position={[0, 0, 0.4]}>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.3, 0.08, Math.sin(i * 1.3) * 0.3]} rotation={[0, i, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.8, 6]} /><meshStandardMaterial color="#5a3a22" /></mesh>)}
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.35 + 0.05 * Math.sin(g * 0.5 + i), 0]} scale={[1 - i * 0.25, 1 + 0.15 * Math.sin(g * 0.6 + i * 2), 1 - i * 0.25]}><coneGeometry args={[0.32, 0.8, 7]} /><meshBasicMaterial color={["#ff7a1a", "#ffb02e", "#ffe07a"][i]} transparent opacity={0.9} /></mesh>)}
      <pointLight position={[0, 0.8, 0]} intensity={5 + Math.sin(g * 0.7)} distance={7} color="#ff9a40" />
      <Puffs g={g} p={[0, 0.9, 0]} rate={9} c="#4a4050" size={0.16} />
    </group>
  </>
);
export const Helicopter: React.FC<{ g: number; p: V3 }> = ({ g, p }) => (
  <group position={p}><mesh castShadow scale={[1.6, 1, 1]}><sphereGeometry args={[0.8, 14, 10]} /><meshStandardMaterial color="#f4f1ea" flatShading /></mesh>
    <mesh position={[0.7, 0.15, 0]} scale={[0.6, 0.6, 0.9]}><sphereGeometry args={[0.6, 12, 8]} /><meshStandardMaterial color="#5ab0ff" roughness={0.1} /></mesh>
    <mesh position={[-1.8, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.2, 1.6, 8]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
    <mesh position={[0, 0.95, 0]} rotation={[0, g * 0.9, 0]}><boxGeometry args={[4.2, 0.04, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
    <mesh position={[0, 0.95, 0]} rotation={[0, g * 0.9 + Math.PI / 2, 0]}><boxGeometry args={[4.2, 0.04, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
    {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, -0.85, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 2, 6]} /><meshStandardMaterial color="#333" /></mesh>)}
    <Sign p={[0, 0, 0.82]} w={1.2} h={0.4} text="LAB" bg="#2f9e6a" fg="#fff" />
  </group>
);

// ---------------- shots ----------------
const Hook3D: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 4.4, 12.0]} l={[0, 2.6, 0]} p2={[0, 3.6, 9.4]} len={len} /><Stage g={g} confetti />
    <Actor look={EAZI} pose={{ ...base(g), ...step(g, 0, 0.6), ...lip(g), armR: [-1.25, 0.2, -1.85], phoneR: "mic" }} p={[0, 0.5, 0]} /><Crowd g={g} /></Canvas3>; };
const King: React.FC<SP> = ({ start, len }) => { const g = useG(start); const cool = ramp(g, F(16), F(16) + 8);
  return <Canvas3><Rig p={[0.8, 2.6, 7.6]} l={[0, 2.0, 0]} p2={[0.3, 2.6, 6.0]} len={len} /><Mansion g={g} />
    <group position={[0, 0, -0.4]}><mesh position={[0, 0.95, -0.1]} castShadow><boxGeometry args={[1.3, 0.25, 1.1]} /><meshStandardMaterial color="#c8a227" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 2.0, -0.6]} castShadow><boxGeometry args={[1.3, 2.2, 0.2]} /><meshStandardMaterial color="#c8a227" metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, 1.6, -0.48]}><boxGeometry args={[1.0, 1.2, 0.05]} /><meshStandardMaterial color="#8a1f2c" /></mesh>
      {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 1.25, -0.1]}><boxGeometry args={[0.15, 0.4, 1.0]} /><meshStandardMaterial color="#c8a227" metalness={0.6} roughness={0.3} /></mesh>)}</group>
    <Actor look={EAZI} pose={{ ...base(g), ...SIT, ...lip(g), armL: [-0.4, 0.5, -0.9], armR: [-0.6 - 0.6 * cool, 0.4, -1.6 * cool - 0.4], twist: 0.15 * cool, head: [-0.05, 0.1, 0.12 * cool], brow: cool }} p={[0, 0.0, -0.3]}><Crown /></Actor>
    <CashRain g={g} /></Canvas3>; };
const RainCloud: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const x = 2.4 - f * 0.035;
  return <Canvas3><Rig p={[x + 0.8, 3.0, 10.0]} l={[x, 2.6, 0]} p2={[x + 0.4, 3.0, 8.8]} len={len} /><Compound g={g} />
    <Actor look={TOSIN} pose={{ ...base(g), ...walk(g, 0.16, 0.7), mood: "flat", head: [0.25, 0, 0], look: [0, 1] }} p={[x, 0, 0.6]} r={-1.2}><Cloud g={g} /></Actor>
    <Puffs g={g} p={[x, 0.05, 0.6]} rate={6} c="#9fd0ff" size={0.12} rise={0.003} />
  </Canvas3>; };
const PortHarcourt: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const wave = ramp(g, F(37), F(38)) * (1 - ramp(g, F(41), F(42)));
  return <Canvas3><Rig p={[1.0, 2.5, 8.0]} l={[0, 2.0, 0]} p2={[0.4, 2.5, 6.4]} len={len} /><Compound g={g} />
    <Actor look={TOSIN} pose={{ ...base(g), ...lip(g), armR: wave > 0 ? [-2.6 * wave - 0.15, 0.5, -0.6 + 0.4 * Math.sin(g * 0.6)] : [-0.15, 0.22, -0.7], armL: [-0.25, 0.25, -1.4] }} p={[0, 0, 0.6]}>
      <mesh position={[0.5, 0.75, 0.2]}><boxGeometry args={[0.3, 0.38, 0.2]} /><meshStandardMaterial color="#1f1f24" roughness={0.9} /></mesh></Actor>
    <Actor look={{ ...FRIENDS[2], topColor: "#c2477a" }} pose={{ ...base(g, 30), ...SIT, armR: [-0.9, 0.1, -0.6 - 0.25 * Math.sin(g * 0.3)], head: [0.35, 0, 0] }} p={[-4.0, -0.55, -1.6]} r={0.5} />
    <Actor look={KID} pose={{ ...base(g, 50), ...walk(g, 0.32, 1.1), mood: "smile" }} p={[-5 + f * 0.08, 0, 1.8]} r={Math.PI / 2} />
  </Canvas3>; };
const Generator: React.FC<SP> = ({ start, len }) => { const g = useG(start); const fall = ramp(g, F(47), F(47) + 6);
  const yank = Math.max(0, Math.sin(g * 0.35)); const shake = hit(g, F(47) + 6, 8) * 0.05;
  return <Canvas3><Rig p={[0.4 + shake, 2.6, 3.2]} l={[3.4, 1.2, -2.4]} p2={[0.8, 2.4, 2.4]} len={len} /><Compound g={g} />
    <group position={[3.4, 0, -2.4]} rotation={[0, 2.4, 0]}>
      <group rotation={[fall * -1.2, 0, 0]}><Person look={TOSIN} pose={{ ...base(g), mood: fall > 0.3 ? "shock" : "flat", brow: fall,
        armR: fall > 0 ? [-2.4, 0.6, -0.3] : [-0.9 + 1.2 * yank, 0.1, -0.3 - 0.5 * yank], armL: fall > 0 ? [-2.4, 0.6, -0.3] : [-0.4, 0.3, -0.9], legL: [-0.2 - 0.6 * fall, 0.4, 0.1], legR: [0.1 - 0.6 * fall, 0.3, 0.1], lean: 0.2 * yank * (1 - fall) }} /></group></group>
    <Dust g={g} at={F(47) + 6} p={[3.4, 0, -1.8]} />
    <mesh position={[3.9 + 0.15 * (1 - ramp(g, F(47), F(47) + 4)), 0.65, -3.1]}><cylinderGeometry args={[0.01, 0.01, 0.6, 4]} /><meshBasicMaterial color="#111" /></mesh>
  </Canvas3>; };
const Jamb: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const second = g >= F(53) - 2;
  const failAt = second ? F(56) : F(52); const k = ramp(g, failAt, failAt + 6);
  return <Canvas3><Rig p={second ? [0.4, 2.8, 5.4] : [1.0, 3.2, 5.6]} l={[0, 1.7, -0.5]} p2={second ? [0.0, 2.5, 3.6] : [0.6, 3.0, 4.6]} len={len} /><ExamHall g={g} />
    {[[-2, -0.4], [2, -0.4], [-2, -2.2], [0, -2.2], [2, -2.2]].map(([x, z], i) => <Student key={i} g={g} x={x} z={z} o={i * 17} look={[...FRIENDS, LECT][i % 5]} />)}
    <Chair p={[0, 0, -0.55]} c="#4a6fa8" />
    <Actor look={second ? { ...TOSIN, topColor: "#e7a83a" } : TOSIN} pose={{ ...base(g), ...SIT, armR: k > 0 ? [-0.6, 0.3, -1.6] : [-0.95, 0.05, -0.9 + 0.15 * Math.sin(g * 1.1)], armL: k > 0 ? [-0.6, 0.3, -1.6] : [-0.9, 0.05, -1.0],
      head: k > 0 ? [0.55 * k, 0, 0.1] : [0.4, 0, 0], mood: k > 0 ? "flat" : "talk", talk: 0.1, brow: -0.2 }} p={[0, -0.1, -0.5]} />
    <Actor look={LECT} pose={{ ...base(g, 40), ...walk(g, 0.15, 0.6), armL: [0.1, 0.1, -0.3], armR: [0.1, -0.1, -0.3], head: [0.1, 0.4, 0], mood: "flat" }} p={[3.3, 0, -3.2 + ((f * 0.04) % 4.4)]} r={0} />
  </Canvas3>; };
const Passes: React.FC<SP> = ({ start, len }) => { const g = useG(start); const up = ramp(g, F(61), F(61) + 6);
  return <Canvas3><Rig p={[0.4, 2.6, 6.4]} l={[0, 2.2, -0.4]} p2={[0.2, 2.8, 5.0]} len={len} /><ExamHall g={g} />
    {[[-2, -0.4], [2, -0.4], [-2, -2.2], [0, -2.2], [2, -2.2]].map(([x, z], i) => <Actor key={i} look={[...FRIENDS, LECT][i % 5]} pose={{ ...base(g, i * 9), ...SIT, mood: up > 0.5 ? "smile" : "flat",
      armL: [-1.2, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)) * up, -0.7], armR: [-1.2, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)) * up, -0.7] }} p={[x, -0.1, z - 0.1]} />)}
    <Actor look={{ ...TOSIN, topColor: "#2f9e6a" }} pose={{ ...base(g), ...(up > 0 ? { ...step(g, 0, 0.9), armL: [-2.8, 0.45, -0.2] as V3, armR: [-2.8, 0.45, -0.2] as V3 } : SIT), mood: up > 0.3 ? "smile" : "flat", brow: up, bounce: up * (0.1 + Math.abs(Math.sin(g * 0.4)) * 0.2) }} p={[0, up > 0 ? 0 : -0.1, -0.5]} />
    {up > 0 ? <Confetti3D g={g} n={60} area={[6, 5, 3]} /> : null}
  </Canvas3>; };
const Engineering: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const z = -3 + Math.min(f, 50) * 0.06;
  return <Canvas3><Rig p={[1.4, 2.6, z + 7.0]} l={[0, 2.0, z]} p2={[0.6, 2.6, z + 5.2]} len={len} /><Campus g={g} />
    <Actor look={TOSIN} pose={{ ...base(g), ...(f < 50 ? walk(g, 0.2) : {}), armL: [-0.9, 0.15, -1.5], mood: "smile", brow: 0.4 }} p={[0, 0, z]}>
      <mesh position={[0, 2.92, 0.02]}><sphereGeometry args={[0.44, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2c21b" roughness={0.4} /></mesh>
      <mesh position={[0, 2.92, 0.02]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.43, 0.56, 20]} /><meshStandardMaterial color="#f2c21b" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.45, 1.35, 0.35]} rotation={[-0.3, 0, 0]}><boxGeometry args={[0.35, 0.45, 0.03]} /><meshStandardMaterial color="#8a5a34" /></mesh></Actor>
    {[[-2.2, -2.4], [2.2, -3.0]].map(([x, zz], i) => <Actor key={i} look={FRIENDS[i]} pose={{ ...base(g, i * 20), ...walk(g + i * 7, 0.18, 0.8), mood: "smile" }} p={[x, 0, zz + ((f * 0.05) % 3)]} />)}
  </Canvas3>; };
const Strike: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <Canvas3><Rig p={[-1.0, 2.8, 9.4]} l={[0, 2.2, -1]} p2={[0.4, 2.8, 8.2]} len={len} /><Campus g={g} />
    {[-2.4, -0.8, 0.8, 2.4].map((x, i) => <Actor key={i} look={[LECT, DAD, { ...LECT, topColor: "#3c5c9e" }, { ...MUM, topColor: "#e5484d", pants: "#e5484d" }][i]} pose={{ ...base(g, i * 11), ...walk(g + i * 5, 0.18, 0.6), ...lip(g + i * 3), armL: [-2.75, 0.2, -0.35], armR: [-2.75, 0.2, -0.35] }} p={[x + Math.sin(f * 0.03) * 0.6, 0, -2.0]}>
      <mesh position={[0, 3.3, 0.08]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /><meshStandardMaterial color="#6b5a48" /></mesh>
      <Sign p={[0, 3.95, 0.1]} w={1.1} h={0.6} text={i % 2 ? "ASUU\nSTRIKE" : "NO PAY\nNO WORK"} bg={i % 2 ? "#e5484d" : "#f4f1ea"} fg={i % 2 ? "#fff" : "#e5484d"} /></Actor>)}
    <Bench p={[-3.2, 0, 1.2]} />
    <Actor look={TOSIN} pose={{ ...base(g), ...SIT, armL: [-0.7, 0.1, -1.9], armR: [-0.4, 0.2, -0.9], head: [0.15, 0.3, 0.25], mood: "flat" }} p={[-3.2, -0.12, 1.3]} r={0.5} />
  </Canvas3>; };
const Graduate: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const toss = ramp(g, F(81), F(82)); const fly = Math.max(0, g - F(81));
  return <Canvas3><Rig p={[0.6, 2.5, 6.8]} l={[0, 2.2, 0]} p2={[0.3, 2.7, 5.6]} len={len} /><Campus g={g} />
    <Actor look={GRAD} pose={{ ...base(g), mood: toss > 0.3 ? "smile" : "flat", brow: toss, armR: [-0.15 - 2.6 * toss, 0.3, -0.4], armL: [-0.15 - 2.6 * toss, 0.3, -0.4], bounce: toss * Math.abs(Math.sin(g * 0.4)) * 0.15 }} p={[0, 0, 0.6]}>
      <mesh position={[0, 2.02, 0.26]} scale={[1, 1, 1]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#141110" flatShading /></mesh>
      <mesh position={[0, 1.84, 0.27]}><sphereGeometry args={[0.13, 8, 6]} /><meshStandardMaterial color="#141110" flatShading /></mesh>
      <group position={[0, 2.86 + fly * 0.09 - fly * fly * 0.0012, 0.02]} rotation={[0, fly * 0.3, fly * 0.05]}>
        <mesh><boxGeometry args={[0.75, 0.05, 0.75]} /><meshStandardMaterial color="#1c1c22" /></mesh>
        <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.3, 0.3, 0.16, 12]} /><meshStandardMaterial color="#1c1c22" /></mesh>
        <mesh position={[0.3, -0.12, 0.3]}><cylinderGeometry args={[0.015, 0.015, 0.25, 4]} /><meshStandardMaterial color="#e2b23a" /></mesh></group></Actor>
    {[-2.4, 2.4].map((x, i) => <Actor key={x} look={[MUM, DAD][i]} pose={{ ...base(g, i * 13), mood: "smile", armL: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7], armR: [-1.3, 0.05 - 0.25 * Math.abs(Math.sin(g * 0.5 + i)), -0.7] }} p={[x, 0, -0.6]} r={-x * 0.15} />)}
  </Canvas3>; };
const NoJob: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const close = ramp(g, F(84) - 4, F(84) + 4);
  return <Canvas3><Rig p={[0.8, 2.4, 6.6]} l={[0, 2.0, -0.6]} p2={[0.5, 2.3, 5.6]} len={len} /><Lights bg="#dfe9f2" floor="#b9b2a4" />
    <mesh position={[0, 3, -3.2]}><boxGeometry args={[14, 6, 0.3]} /><meshStandardMaterial color="#c9c0ae" /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (1.4 - 0.7 * close), 1.6, -2.0]}><boxGeometry args={[1.4, 3.2, 0.12]} /><meshStandardMaterial color="#2d5fb8" metalness={0.3} /></mesh>)}
    <Sign p={[0, 3.6, -1.9]} w={2.4} h={0.7} text="NO VACANCY" bg="#e5484d" fg="#fff" />
    <Actor look={GRAD} pose={{ ...base(g), mood: close > 0.5 ? "shock" : "smile", brow: close, armR: [-1.0, 0.1, -1.2], armL: [-0.15, 0.22, -0.7], lean: -0.15 * close }} p={[0, 0, 0.8]}>
      <mesh position={[-0.42, 1.5, 0.55]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.32, 0.42, 0.04]} /><meshStandardMaterial color="#f4f1ea" /></mesh></Actor></Canvas3>; };
const Fuel: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const dry = g >= F(95);
  const z = 7.5 - Math.min(f, len - 40) * 0.055; const walking = f < len - 40 && !dry;
  return <Canvas3><Rig p={[7.4, 3.0, z + 2.6]} l={[1.0, 1.7, z - 0.3]} p2={[6.6, 2.8, z + 2.2]} len={len} /><FuelStation g={g} dry={dry} />
    <Actor look={TOSIN} pose={{ ...base(g), ...(walking ? walk(g, 0.14, 0.6) : {}), armR: [0.05, 0.12, -0.05], mood: dry ? "shock" : "flat", brow: dry ? 1 : 0, head: [dry ? -0.1 : 0.1, 0, 0], blink: g % 50 < 6 ? 0.8 : 0 }} p={[1.2, 0, z]} r={Math.PI}><Jerrycan p={[-0.5, 0.72, 0.05]} /></Actor>
    {[-2.2, 2.2].map((dz, i) => <Actor key={i} look={FRIENDS[i]} pose={{ ...base(g, i * 13), mood: "flat", armR: [0.05, 0.12, -0.05], head: [0.2, 0, 0.1] }} p={[1.2, 0, z + dz + 0.2 * i]} r={Math.PI}><Jerrycan p={[-0.5, 0.72, 0.05]} /></Actor>)}
    <Actor look={PRODUCER} pose={{ ...base(g, 70), ...lip(g), armL: dry ? [-1.5, 0.3, -0.2 + 0.4 * Math.sin(g * 0.5)] : [-0.15, 0.22, -0.7] }} p={[0.2, 0, -0.8]} r={0.4} />
  </Canvas3>; };
const Nepa: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const on = g >= F(102) + 6 && g < F(110) + 4;
  const plug = ramp(g, F(106), F(107));
  return <Canvas3><Rig p={[0.8, 2.5, 6.8]} l={[0.4, 1.9, -0.6]} p2={[0.4, 2.4, 5.6]} len={len} /><Bedroom g={g} on={on} />
    <Actor look={TOSIN} pose={{ ...base(g), mood: on ? "smile" : g > F(110) ? "shock" : "flat", brow: on ? 0.6 : 1, armR: [-1.2 * plug - 0.15, 0.25 - 0.1 * plug, -0.7 + 0.2 * plug], armL: on && g < F(104) ? [-2.6, 0.4, -0.3] : [-0.15, 0.22, -0.7], head: [0.15 * plug, 0.3 * plug, 0] }} p={[0.8, 0, -0.6]} r={-0.4}>
      <group position={[-0.55, 1.6 - 0.2 * plug, 0.55]}><mesh><boxGeometry args={[0.14, 0.26, 0.02]} /><meshStandardMaterial color="#17171c" /></mesh>
        <mesh position={[0, 0, 0.012]}><planeGeometry args={[0.12, 0.22]} /><meshBasicMaterial color={on ? "#7dffb0" : "#e5484d"} /></mesh></group>
      {!on ? <>{[-0.14, 0.14].map((x) => <mesh key={x} position={[x, 2.49, 0.4]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
        <mesh position={[0, 2.2, 0.41]}><boxGeometry args={[0.14, 0.03, 0.02]} /><meshBasicMaterial color="#ffffff" /></mesh></> : null}</Actor>
  </Canvas3>; };
const Football: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const lo = g >= F(119) - 4; const p = (g - (F(119) - 4)) * 0.35;
  const fall = ramp(g, F(121) + 8, F(121) + 16); const bx = lo ? 0.25 : 0.2 + Math.sin(g * 0.3) * 0.15;
  return <Canvas3><Rig p={[2.8, 2.8, 8.6]} l={[0, 1.5, 0]} p2={[2.2, 2.6, 7.4]} len={len} /><Pitch g={g} />
    <group rotation={[0, 0, fall * 1.4]} position={[fall * 0.4, 0, 0]}>
      <Actor look={{ ...TOSIN, topColor: "#e5484d", pants: "#f4f1ea" }} pose={{ ...base(g), ...(lo ? { legR: [-0.6 * Math.sin(p) * (1 - fall), 0.3, 0.55 * Math.cos(p) * (1 - fall) + 0.1] as [number, number, number], armL: [-0.3, 0.9, -0.5] as V3, armR: [-0.3, 0.9, -0.5] as V3 } : step(g, 0, 0.5)), mood: fall > 0.2 ? "shock" : "smile", brow: fall + 0.3, look: [0, -0.6] }} r={0.3} /></group>
    <Ball p={[bx + fall * 1.5, 0.16, 0.6 + fall * 0.5]} spin={g * 0.2} />
    <Dust g={g} at={F(121) + 16} p={[1.0, 0, 0]} />
    {[[-2.8, -1.5], [2.6, -2.2], [-1.2, -3.4]].map(([x, z], i) => <Actor key={i} look={{ ...FRIENDS[i], topColor: i % 2 ? "#3e8ed0" : "#e5484d" }} pose={{ ...base(g, i * 9), ...walk(g + i * 5, 0.25, 0.9), mood: fall > 0.5 ? "shock" : "smile" }} p={[x + Math.sin(g * 0.05 + i) * 0.5, 0, z]} r={-0.5 + i * 0.5} />)}
  </Canvas3>; };
const Cast: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const hop = Math.abs(Math.sin(g * 0.25)); const x = -1.8 + f * 0.03;
  return <Canvas3><Rig p={[x + 0.5, 2.6, 8.6]} l={[x, 1.8, 0]} p2={[x + 0.3, 2.5, 7.6]} len={len} /><Compound g={g} />
    <Actor look={TOSIN} pose={{ ...base(g), mood: "flat", legR: [-0.45, 0.6, 0], armL: [-0.15, 0.45, -0.2], armR: [-0.15, 0.45, -0.2], bounce: hop * 0.15, head: [0.15, 0, 0] }} p={[x, 0, 0.6]} r={-1.2}>
      <group position={[-0.17, 1.08, 0]} rotation={[-0.45, 0, 0]}><group position={[0, -0.52, 0]} rotation={[0.6, 0, 0]}><mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.19, 0.18, 0.55, 10]} /><meshStandardMaterial color="#fbfaf5" /></mesh></group></group>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.62, 0.95, 0.05]} rotation={[0, 0, -s * 0.08]}><cylinderGeometry args={[0.035, 0.035, 1.9, 6]} /><meshStandardMaterial color="#b9bcc4" metalness={0.6} roughness={0.3} /></mesh>)}</Actor>
    <Actor look={{ ...FRIENDS[2], topColor: "#c2477a" }} pose={{ ...base(g, 30), mood: "shock", armL: [-0.9, 0.2, -1.8], armR: [-0.9, 0.2, -1.8], brow: 1 }} p={[2.4, 0, -1.4]} r={-0.6} />
  </Canvas3>; };
const Jeans: React.FC<SP> = ({ start, len }) => { const g = useG(start); const squeeze = Math.sin(g * 0.3);
  return <Canvas3><Rig p={[0.5, 2.2, 6.0]} l={[0, 1.6, 0]} p2={[0.2, 2.0, 5.0]} len={len} /><Parlour />
    <mesh position={[1.9, 1.4, -1.9]}><boxGeometry args={[1.0, 2.6, 0.05]} /><meshStandardMaterial color="#c9e8ff" metalness={0.7} roughness={0.05} /></mesh>
    <Actor look={TIGHT} pose={{ ...base(g), mood: "smile", brow: 0.8, armL: [-0.1, 0.55, -2.2], armR: [-0.1, 0.55, -2.2], sway: 0.12 * squeeze, twist: 0.3 * squeeze, legL: [0, 0, 0.02], legR: [0, 0, 0.02], head: [0.25, 0.3 * squeeze, 0] }} p={[0, 0, 0.4]} />
    <Sparkles g={g} n={10} r={0.7} y={0.7} />
  </Canvas3>; };
const FamilyMeeting: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const pull = Math.sin(g * 0.35) * 0.08; const meet = g >= F(142) - 2;
  return <Canvas3><Rig p={meet ? [0, 3.6, 7.6] : [2.6, 2.4, 6.2]} l={[0, 1.3, 0]} p2={meet ? [0, 3.3, 6.6] : [2.2, 2.2, 5.4]} len={len} /><Parlour />
    <group position={[0, 0.25, -0.4]} rotation={[-1.45, 0, 0]}><group position={[0, -1.08, 0]}><Person look={TIGHT} pose={{ ...base(g), mood: "shock", brow: 1, armL: [-2.8, 0.4, -0.3], armR: [-2.8, 0.4, -0.3], legL: [0, 0, 0.05], legR: [0, 0, 0.05] }} /></group></group>
    {meet ? [[-1.4, 0.8, 0.9], [1.4, 0.8, -0.9], [-1.2, -1.8, 0.4], [1.2, -1.8, -0.4]].map(([x, z, r], i) => <group key={i}><Chair p={[x, 0, z - 0.15]} r={r} c={["#d8322f", "#2d5fb8", "#d8322f", "#2f9e6a"][i]} />
      <Actor look={[DAD, MUM, { ...FRIENDS[0] }, KID][i]} pose={{ ...base(g, i * 13), ...SIT, ...lip(g + i * 5), talk: Math.abs(Math.sin(g * 0.3 + i)) * 0.7, armR: i === 0 ? [-1.5, 0.3 + 0.12 * Math.sin(g * 0.55), -1.2] : [-0.6, 0.2, -1.2], armL: [-0.6, 0.2, -1.2], head: [0.3, 0, 0] }} p={[x, -0.1, z]} r={r} /></group>)
      : [0, 1, 2].map((i) => <Actor key={i} look={[DAD, MUM, KID][i]} pose={{ ...base(g, i * 7), mood: "talk", talk: 0.6, brow: 0.6, armL: [-1.3, 0.1, -0.2], armR: [-1.3, 0.1, -0.2], lean: -0.35, legL: [-0.5, 0.6, 0], legR: [0.2, 0.2, 0] }} p={[0, 0, 1.4 + i * 0.75 + pull]} r={Math.PI} />)}
    <Sign p={[0, 3.6, -2.25]} w={2.4} h={0.6} text="FAMILY MEETING" bg="#8a2f3c" fg="#ffe9a8" />
  </Canvas3>; };
const Internet: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <Canvas3><Rig p={[0, 2.8, 9.8]} l={[0, 2.0, 0]} p2={[0, 2.6, 7.6]} len={len} /><Compound g={g} />
    <Actor look={{ ...TOSIN }} pose={{ ...base(g), mood: g > F(155) ? "flat" : "shock", brow: 1, armL: [-0.3, 0.6, -1.0], armR: [-0.3, 0.6, -1.0], legR: [-0.45, 0.6, 0], head: [0, Math.sin(g * 0.08) * 0.3, 0] }} p={[0, 0, 0.6]}>
      <mesh position={[-0.17, 0.35, 0.05]}><cylinderGeometry args={[0.19, 0.18, 0.55, 10]} /><meshStandardMaterial color="#fbfaf5" /></mesh></Actor>
    {[[-2.2, -0.4, 0.6], [2.2, -0.4, -0.6], [-1.2, -1.8, 0.3], [1.2, -1.8, -0.3], [-3.2, -1.6, 0.8], [3.2, -1.6, -0.8]].map(([x, z, r], i) => <Actor key={i} look={[...FRIENDS, MUM, KID][i]} pose={{ ...base(g, i * 9), mood: "smile", armR: [-1.6, 0.15, -0.5], phoneR: "hand", armL: [-1.4, 0.1, -0.6], head: [0, 0, 0.05 * Math.sin(g * 0.2 + i)] }} p={[x, 0, z]} r={r} />)}
    <Hearts g={g} />
  </Canvas3>; };
const Scientists: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const land = ramp(f, 0, 30);
  return <Canvas3><Rig p={[1.0, 3.0, 9.4]} l={[0, 2.2, 0]} p2={[0.5, 2.8, 8.0]} len={len} /><Compound g={g} />
    <Helicopter g={g} p={[3.4, 4.6 - 3.4 * land, -2.2]} />
    <Chair p={[0, 0, 0.2]} />
    <Actor look={TOSIN} pose={{ ...base(g), ...SIT, mood: "flat", brow: 0.6, look: [Math.sin(g * 0.1), 0], armL: [-0.5, 0.2, -0.8], armR: [-0.5, 0.2, -0.8] }} p={[0, -0.1, 0.3]} />
    {[[-1.4, 0.8, 0.9], [1.4, 0.8, -0.9]].map(([x, z, r], i) => <Actor key={i} look={i ? { ...SCI, skin: "#7b4a2c", hair: "puffs", hairColor: "#141110" } : SCI} pose={{ ...base(g, i * 11), ...lip(g + i * 4), armR: [-1.2, 0.1, -0.9], armL: i ? [-1.6, -0.1, -0.4] : [-1.0, 0.1, -1.2], lean: 0.25, head: [0.2, 0, 0] }} p={[x, 0, z]} r={r}>
      {i ? <group position={[0.45, 1.7, 0.6]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.13, 0.025, 6, 18]} /><meshStandardMaterial color="#333" /></mesh><mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 18]} /><meshStandardMaterial color="#cfefff" transparent opacity={0.5} /></mesh></group>
        : <mesh position={[0.42, 1.45, 0.5]} rotation={[-0.8, 0, 0]}><boxGeometry args={[0.32, 0.42, 0.03]} /><meshStandardMaterial color="#f4f1ea" /></mesh>}</Actor>)}
  </Canvas3>; };
const VillagePeople: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0.4, 2.9, 9.6]} l={[0, 1.7, 0]} p2={[0.2, 2.7, 8.4]} len={len} /><Village g={g} />
    {[[-1.3, 1.0, 0.8], [1.3, 1.0, -0.8], [0, -0.8, 0]].map(([x, z, r], i) => <Actor key={i} look={[ELDER, { ...ELDER, fila: "#2d5fb8", beard: undefined, hair: "bun" as const }, { ...ELDER, fila: "#2f9e6a" }][i]} pose={{ ...base(g, i * 13), ...lip(g + i * 6), talk: Math.abs(Math.sin(g * 0.25 + i)) * 0.6, mood: "talk", brow: 0.8,
      armR: [-2.5, 0.55, -1.7 + 0.2 * Math.sin(g * 0.8 + i)], armL: [-0.6, 0.3, -1.4], head: [0.05, Math.sin(g * 0.04 + i) * 0.3, 0.15] }} p={[x, 0, z]} r={r} />)}
  </Canvas3>; };
const OneTake: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const done = g >= F(194);
  return <Canvas3><Rig p={[0.4, 2.5, 7.8]} l={[0, 2.1, 0]} p2={[0.2, 2.5, 6.2]} len={len} /><TinyStudio g={g} night />
    <Actor look={TOSIN} pose={{ ...base(g), talk: done ? 0.2 : 0.3 + 0.7 * Math.abs(Math.sin(g * 0.4)), mood: done ? "smile" : "talk", armL: [-0.9, 0.2, -1.8], head: [-0.1, 0, Math.sin(g * 0.06) * 0.08], bounce: Math.abs(Math.sin(g * 0.18)) * 0.03 }} p={[-0.6, 0, 0.2]} r={0.2} />
    <MicPop p={[-0.9, 0, 0.95]} />
    <Actor look={PRODUCER} pose={{ ...base(g, 20), ...(done ? step(g, 3, 0.7) : SIT), mood: done ? "smile" : "flat", armR: done ? [-1.4, 0.3, -1.6] : [-0.9, 0.1, -0.8], armL: done ? [-2.7, 0.4, -0.2] : [-0.9, 0.1, -0.8], brow: done ? 1 : 0 }} p={[1.6, done ? 0 : -0.1, -0.4]} r={-0.5} />
    {!done ? <Chair p={[1.6, 0, -0.55]} r={-0.5} c="#e8e8e2" /> : null}
    {Array.from({ length: 5 }, (_, i) => { const t = ((g * 0.02 + i * 0.2) % 1); return <mesh key={i} position={[-0.6 + Math.sin(i * 2 + g * 0.05) * 0.8, 2.6 + t * 2, 0.5]} scale={0.1}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffe07a" transparent opacity={1 - t} /></mesh>; })}
  </Canvas3>; };
const NumberOne: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[0, 3.6, 9.0]} l={[0, 2.6, 0]} p2={[0, 4.8, 13.0]} l2={[0, 2.4, 0]} len={len} /><Stage g={g} confetti />
    <Actor look={{ ...TOSIN, chain: true }} pose={{ ...base(g), ...step(g, 0, 0.6), armR: [-1.25, 0.2, -1.85], phoneR: "mic", talk: Math.abs(Math.sin(g * 0.4)), mood: "talk" }} p={[0, 0.5, 0]} /><Crowd g={g} /></Canvas3>; };
const Pool: React.FC<SP> = ({ start, len }) => { const g = useG(start);
  return <Canvas3><Rig p={[2.6, 2.4, 6.6]} l={[0.4, 1.0, 0]} p2={[2.0, 2.2, 5.6]} len={len} /><Mansion g={g} />
    <group position={[0.4, 0, 0.2]} rotation={[0, -0.3, 0]}>
      <mesh position={[0, 0.5, 0.6]} castShadow><boxGeometry args={[0.9, 0.12, 1.8]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <mesh position={[0, 1.05, -0.45]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.9, 0.1, 1.2]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <group position={[0, 0.72, -0.1]} rotation={[-1.05, 0, 0]}><group position={[0, -1.08, 0]}>
        <Person look={{ ...TOSIN, glasses: "sun", topColor: "#f2c21b" }} pose={{ ...base(g), mood: "smile", armL: [-0.4, 1.4, -1.6], armR: [-0.3, 0.3, -1.6], legL: [-0.95, 0.15, 0.05], legR: [-0.95, 0.15, 0.05], head: [0.5, 0.1 * Math.sin(g * 0.05), 0.1] }} /></group></group>
    </group>
    <group position={[-1.0, 0, 0.8]}><mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.35, 0.35, 0.05, 16]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.04, 0.04, 0.7, 6]} /><meshStandardMaterial color="#ccc" /></mesh>
      <mesh position={[0.1, 0.85, 0]}><cylinderGeometry args={[0.07, 0.05, 0.22, 10]} /><meshStandardMaterial color="#ff9a40" transparent opacity={0.85} /></mesh></group>
    <Sparkles g={g} n={8} r={1.8} y={2.4} />
  </Canvas3>; };
const Transform: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const k = ramp(f, 4, 22); const star = k > 0.5;
  return <Canvas3><Rig p={[0, 2.5, 7.2]} l={[0, 2.0, 0]} p2={[0, 2.5, 6.0]} len={len} /><Mansion g={g} />
    <Actor look={star ? EAZI : TOSIN} pose={{ ...base(g), mood: "smile", brow: 0.6, ...(star ? { armL: [0.05, 0.55, -1.9] as V3, armR: [-1.4, 0.3, -1.5] as V3 } : {}), bounce: Math.sin(k * Math.PI) * 0.6 }} p={[0, 0, 0.6]} r={k * Math.PI * 4} />
    <Sparkles g={g} n={24} r={1.1 + Math.sin(k * Math.PI) * 0.5} y={1.8} />
  </Canvas3>; };
const NewCar: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const walking = f < 60; const x = -2.6 + Math.min(f, 60) * 0.035;
  return <Canvas3><Rig p={[-0.4, 2.8, 10.6]} l={[-0.6, 1.6, 0]} p2={[-0.2, 2.6, 9.2]} len={len} /><Mansion g={g} />
    <Car p={[1.6, 0, -0.4]} r={0.15} c="#1d1d24" />
    <Actor look={EAZI} pose={{ ...base(g), ...(walking ? walk(g, 0.2) : step(g, 0, 0.5)), mood: "smile", ...(walking ? {} : { armR: [-1.6, 0.4, -0.4] as V3 }) }} p={[x, 0, 0.9]} r={walking ? Math.PI / 2 : 0.2}>
      {walking ? <mesh position={[-0.5, 0.95, 0.15]}><boxGeometry args={[0.1, 0.18, 0.04]} /><meshStandardMaterial color="#1d1d24" /></mesh> : null}</Actor>
    <Sparkles g={g} n={6} r={2.0} y={1.4} />
  </Canvas3>; };
const NoFuel: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f; const turn = ramp(g, F(235), F(236)); const dead = g >= F(237);
  const sputter = !dead && g > F(236) ? Math.sin(g * 2.2) * 0.02 : 0;
  return <Canvas3><Rig p={[0.5, 2.3, 3.6]} l={[0, 2.0, 0]} p2={[0.3, 2.25, 3.0]} len={len} /><Mansion g={g} />
    <group position={[0, sputter, 0]}>
      <mesh position={[0, 1.0, -0.6]}><boxGeometry args={[2.4, 0.3, 2.2]} /><meshStandardMaterial color="#2a2a30" /></mesh>
      <mesh position={[0, 1.55, -0.75]}><boxGeometry args={[0.9, 1.0, 0.15]} /><meshStandardMaterial color="#3a3a42" /></mesh>
      <mesh position={[0, 3.05, -0.2]}><boxGeometry args={[2.6, 0.08, 2.6]} /><meshStandardMaterial color="#1d1d24" /></mesh>
      {[-1.25, 1.25].map((x) => <mesh key={x} position={[x, 2.1, 0.7]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.1, 1.9, 0.1]} /><meshStandardMaterial color="#1d1d24" /></mesh>)}
      <Actor look={EAZI} pose={{ ...base(g), ...SIT, mood: dead ? "shock" : "smile", brow: dead ? 1 : 0.3, armL: [-1.25, 0.15, -0.35], armR: dead ? [-1.25, 0.15, -0.35] : [-1.0 - 0.1 * turn, 0.0, -0.9], head: dead ? [0.35 * ramp(g, F(238), F(238) + 10), 0, 0] : [0, 0, 0] }} p={[0, -0.05, -0.55]} />
      <group position={[0, 1.85, 0.35]} rotation={[-1.1, 0, 0]}><mesh><torusGeometry args={[0.3, 0.035, 8, 24]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group>
      <mesh position={[0, 1.45, 0.72]}><boxGeometry args={[2.2, 0.35, 0.4]} /><meshStandardMaterial color="#2a2a30" /></mesh>
      <group position={[0.65, 1.55, 0.51]}><mesh><circleGeometry args={[0.13, 20]} /><meshBasicMaterial color="#f4f1ea" /></mesh>
        <mesh position={[0, 0, 0.005]} rotation={[0, 0, 1.2 - 0.1 * turn]}><planeGeometry args={[0.02, 0.2]} /><meshBasicMaterial color="#e5484d" /></mesh>
        <mesh position={[0.18, -0.08, 0]}><circleGeometry args={[0.03, 10]} /><meshBasicMaterial color={g % 16 < 8 ? "#ff3030" : "#551010"} /></mesh></group>
    </group>
    {g > F(236) ? <Puffs g={g} p={[1.4, 0.5, -1.4]} rate={5} c="#505058" size={0.2} /> : null}
  </Canvas3>; };
const TikTok: React.FC<SP> = ({ start, len }) => { const f = useCurrentFrame(); const g = start + f;
  return <Canvas3><Rig p={[-1.6, 2.6, 8.6]} l={[0, 1.9, 0]} p2={[-0.8, 2.5, 7.2]} len={len} /><Compound g={g} />
    <group position={[0.2, 0, 2.6]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.03, 0.03, 1.8, 6]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0, 2.1, 0]}><torusGeometry args={[0.45, 0.05, 10, 32]} /><meshBasicMaterial color="#fffaf0" /></mesh>
      <mesh position={[0, 2.1, 0]}><boxGeometry args={[0.2, 0.36, 0.03]} /><meshStandardMaterial color="#17171c" /></mesh>
      <mesh position={[0.08, 2.24, 0.02]}><sphereGeometry args={[0.025, 6, 4]} /><meshBasicMaterial color="#ff3040" /></mesh>
      <pointLight position={[0, 2.1, 0.3]} intensity={3} distance={5} color="#fff6e0" /></group>
    <Actor look={EAZI} pose={{ ...base(g), ...step(g, 0, 1.1), ...lip(g), mood: "smile" }} p={[0, 0, 0.4]} />
    {[[-2.0, -0.8, 0.6], [2.0, -0.8, -0.6], [-3.0, -1.9, 0.7]].map(([x, z, r], i) => <Actor key={i} look={[FRIENDS[0], MUM, KID][i]} pose={{ ...base(g, i * 9), mood: "smile", talk: Math.abs(Math.sin(g * 0.4 + i)) * 0.6, armL: [-0.6, 0.2, -1.6], armR: [-0.6, 0.2, -1.6], bounce: Math.abs(Math.sin(g * 0.3 + i)) * 0.06 }} p={[x, 0, z]} r={r} />)}
  </Canvas3>; };
const EndCard: React.FC<SP> = ({ start }) => { const f = useCurrentFrame(); const g = start + f;
  return <AbsoluteFill>
    <Canvas3><Rig p={[0, 2.6, 9.2]} l={[0, 1.9, 0]} p2={[0, 2.6, 8.4]} len={90} /><Compound g={g} />
      <Actor look={EAZI} pose={{ ...base(g), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile", brow: 0.8, head: [0, Math.sin(g * 0.06) * 0.15, 0.1] }} p={[0, 0, 0.6]} />
      {[[-1.9, -0.4, 0.4], [1.9, -0.4, -0.4], [-3.1, -1.4, 0.5]].map(([x, z, r], i) => <Actor key={i} look={[FRIENDS[0], MUM, KID][i]} pose={{ ...base(g, i * 9), armL: [0.05, 0.6, -1.9], armR: [0.05, 0.6, -1.9], mood: "smile" }} p={[x, 0, z]} r={r} />)}</Canvas3>
    <div style={{ ...strokeText, position: "absolute", top: 180, left: 40, right: 40, textAlign: "center", fontSize: 112, lineHeight: 1.05, color: "#fff", transform: `scale(${interpolate(f, [0, 8], [0.7, 1], clamp)})` }}>What do you<br /><span style={{ color: "#ffe23b" }}>think?</span></div>
    <Pill text="COMMENT BELOW 👇" at={start + 12} top={1300} />
  </AbsoluteFill>; };

// ---------------- 2D ----------------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number): React.CSSProperties => ({ opacity: f >= W[i].at - 1 ? 1 : 0, display: "inline-block", marginRight: 18, transform: `scale(${interpolate(f, [W[i].at - 1, W[i].at + 4], [0.6, 1], clamp)})` });
  return <>
    <div style={{ ...strokeText, position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontSize: 110, color: "#ffe23b" }}><span style={w(0)}>What</span><span style={w(1)}>if</span></div>
    <div style={{ ...strokeText, position: "absolute", top: 235, left: 30, right: 30, textAlign: "center", fontSize: 96, lineHeight: 1.05, color: "#fff" }}>{[2, 3, 4, 5].map((i) => <span key={i} style={w(i)}>{W[i].w}</span>)}</div>
    <div style={{ ...strokeText, position: "absolute", top: 1170, left: 40, right: 40, textAlign: "center", fontSize: 104, lineHeight: 1.05, color: "#fff" }}>
      <span style={w(6)}>for</span><span style={{ ...w(7), color: "#ffe23b" }}>Mr</span><span style={{ ...w(8), color: "#ffe23b" }}>Eazi?</span></div>
  </>;
};
const FIRST = 9;
const PHR: { a: number; b: number }[] = (() => { const o: { a: number; b: number }[] = []; let a = FIRST; for (let i = FIRST; i < W.length; i++) { if (/[.,?!:;"]$/.test(W[i].w) || i - a >= 4) { o.push({ a, b: i }); a = i + 1; } } return o; })();
const Caption: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame(); if (f < F(FIRST) - 2 || f >= until) return null;
  const ph = PHR.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHR.length || f < W[PHR[i + 1].a].at - 2)); if (!ph) return null;
  const pop = interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.85, 1], clamp);
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1170, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.18, color: "#ffe23b", transform: `scale(${pop})`,
    WebkitTextStroke: "8px #141414", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.55)" } as React.CSSProperties}>{W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ")}</div>;
};
const Stamp: React.FC<{ at: number; text: string }> = ({ at, text }) => { const f = useCurrentFrame(); if (f < at) return null; const k = interpolate(f, [at, at + 6], [1.8, 1], clamp);
  return <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}><div style={{ border: "10px solid #e5484d", color: "#e5484d", fontFamily: FONT, fontWeight: 900, fontSize: 96, padding: "4px 30px", borderRadius: 16, background: "rgba(255,255,255,0.85)", transform: `scale(${k}) rotate(-8deg)`, opacity: interpolate(f, [at, at + 3], [0, 1], clamp) }}>{text}</div></div>; };
const YearCount: React.FC<{ from: number; to: number }> = ({ from, to }) => { const f = useCurrentFrame(); const y = Math.max(1, Math.min(7, Math.round(interpolate(f, [from, to], [1, 7], clamp))));
  return <Pill text={`YEAR ${y} OF 4 😩`} at={from} top={306} bg={y > 4 ? "#e5484d" : "#7a5cc6"} />; };

// ---------------- timeline ----------------
export const END_CARD = 2186;
export const EAZI_FRAMES = END_CARD + 90;
const SHOTS: { a: number; b: number; C: React.FC<SP>; ui?: React.ReactNode }[] = [
  { a: 0, b: F(9) - 2, C: Hook3D },
  { a: F(9) - 2, b: F(20) - 2, C: King, ui: <><Pill text="MR EAZI" at={F(9)} /><Pill text="KING OF BANKU MUSIC 👑" at={F(12)} top={228} bg="#c8a227" /><Pill text="MOST FRA MAN" at={F(16)} top={306} bg="#7a5cc6" /></> },
  { a: F(20) - 2, b: F(30) - 2, C: RainCloud, ui: <Pill text="NOT ONE EASY DAY" at={F(27)} bg="#e5484d" /> },
  { a: F(30) - 2, b: F(43) - 2, C: PortHarcourt, ui: <><Pill text="NOT A SUPERSTAR" at={F(34)} bg="#e5484d" /><Pill text="TOSIN · PORT HARCOURT" at={F(39)} top={228} /></> },
  { a: F(43) - 2, b: F(49) - 2, C: Generator, ui: <Pill text="NOTHING WORKS" at={F(47)} bg="#e5484d" /> },
  { a: F(49) - 2, b: F(58) - 2, C: Jamb, ui: <><Pill text="JAMB" at={F(51)} /><Stamp at={F(52)} text="FAILED" /><Pill text="AGAIN?" at={F(53)} top={228} bg="#7a5cc6" /></> },
  { a: F(58) - 2, b: F(62) - 2, C: Passes, ui: <><Pill text="4TH ATTEMPT" at={F(58)} bg="#e58a2b" /><Pill text="PASSED ✓" at={F(61)} top={228} /></> },
  { a: F(62) - 2, b: F(72) - 2, C: Engineering, ui: <><Pill text="ENGINEERING" at={F(67)} /><Pill text="4-YEAR COURSE" at={F(69)} top={228} bg="#7a5cc6" /></> },
  { a: F(72) - 2, b: F(77) - 2, C: Strike, ui: <><Pill text="ASUU STRIKE" at={F(72)} bg="#e5484d" /><Pill text="ANOTHER ONE" at={F(74)} top={228} bg="#e5484d" /></> },
  { a: F(77) - 2, b: F(83) - 2, C: Graduate, ui: <YearCount from={F(77) - 2} to={F(80)} /> },
  { a: F(83) - 2, b: F(85) - 2, C: NoJob },
  { a: F(85) - 2, b: F(102) - 2, C: Fuel, ui: <><Pill text="3:00 AM ⛽" at={F(88)} bg="#7a5cc6" /><Pill text="NO FUEL" at={F(95)} top={228} bg="#e5484d" /></> },
  { a: F(102) - 2, b: F(113) - 2, C: Nepa, ui: <><Pill text="UP NEPA! 💡" at={F(102) + 6} bg="#e5b82b" /><Pill text="NEPA TAKES LIGHT" at={F(110)} top={228} bg="#e5484d" /></> },
  { a: F(113) - 2, b: F(122) - 2, C: Football, ui: <Pill text="ONE LEG-OVER" at={F(119)} /> },
  { a: F(122) - 2, b: F(130) - 2, C: Cast, ui: <Pill text="BROKEN LEG 🩼" at={F(128)} bg="#e5484d" /> },
  { a: F(130) - 2, b: F(135) - 2, C: Jeans, ui: <Pill text="SKIN-TIGHT 👖" at={F(134)} bg="#7a5cc6" /> },
  { a: F(135) - 2, b: F(146) - 2, C: FamilyMeeting },
  { a: F(146) - 2, b: F(159) - 2, C: Internet, ui: <><Pill text="VIRAL 📱" at={F(148)} /><Pill text="UNLUCKIEST MAN IN NIGERIA" at={F(155)} top={228} bg="#e5484d" /></> },
  { a: F(159) - 2, b: F(165) - 2, C: Scientists, ui: <Pill text="SCIENTISTS 🔬" at={F(159)} /> },
  { a: F(165) - 2, b: F(183) - 2, C: VillagePeople, ui: <Pill text="VILLAGE PEOPLE: CONFUSED 🤔" at={F(167)} bg="#7a5cc6" /> },
  { a: F(183) - 2, b: F(200) - 2, C: OneTake, ui: <><Pill text="ONE TAKE ✓" at={F(194)} /><Pill text="FIRST TRY ✓" at={F(196)} top={228} bg="#7a5cc6" /><Pill text="NO STRESS ✓" at={F(198)} top={306} bg="#e58a2b" /></> },
  { a: F(200) - 2, b: F(208) - 2, C: NumberOne, ui: <Pill text="#1 IN 12 COUNTRIES" at={F(203)} bg="#c8a227" /> },
  { a: F(208) - 2, b: F(216) - 2, C: Pool, ui: <Pill text="FINALLY EASY 😎" at={F(214)} /> },
  { a: F(216) - 2, b: F(221) - 2, C: Transform, ui: <Pill text="MR EAZI" at={F(219)} bg="#c8a227" /> },
  { a: F(221) - 2, b: F(233) - 2, C: NewCar, ui: <Pill text="NEW CAR 🚗" at={F(225)} /> },
  { a: F(233) - 2, b: F(239) - 2, C: NoFuel, ui: <Pill text="NO FUEL 😭" at={F(237)} bg="#e5484d" /> },
  { a: F(239) - 2, b: END_CARD, C: TikTok, ui: <Pill text="FRA-ING ON TIKTOK" at={F(246)} bg="#7a5cc6" /> },
  { a: END_CARD, b: EAZI_FRAMES, C: EndCard },
];
// sound design: whoosh into every cut, booms on the hard hits, comic womps on fails, risers into reveals
const SFX: [number, string, number][] = [
  ...SHOTS.slice(1).map((s) => [s.a - 15, "whoosh", 0.3] as [number, string, number]),
  ...[F(47), F(83), F(110), F(128), F(155)].map((a) => [a, "boom", 0.55] as [number, string, number]),
  [F(56) + 4, "womp", 0.45], [F(237) + 6, "womp", 0.5],
  [F(60) - 36, "riser", 0.35], [F(203) - 36, "riser", 0.35], [F(219) - 36, "riser", 0.3],
  [F(60), "ding", 0.4], [F(194), "ding", 0.35], [F(203), "ding", 0.35], [F(52), "pop", 0.5], [F(95), "pop", 0.4],
];
const BEATS = [F(5), F(16), F(47) + 6, F(52), F(56), F(61), F(84), F(95), F(110), F(121) + 16, F(134), F(155), F(194), F(203), F(220), F(237)];
const talking = (x: number) => W.some((w) => x >= w.at - 3 && x < w.end + 3);
const music = (x: number) => { let d = 0; for (let k = -6; k <= 6; k += 3) d += talking(x + k) ? 1 : 0;
  let v = (0.36 - 0.08 * (d / 5)) * Math.min(1, x / 6) * (x > END_CARD ? 1.2 : 1) * (x > EAZI_FRAMES - 30 ? Math.max(0, (EAZI_FRAMES - x) / 30) : 1);
  if (x >= F(237) - 2 && x < F(239) - 4) v *= 0.05; // music drops under "No fuel."
  if (x >= F(233) - 2 && x < F(237) - 2) v *= 0.4; // tension while he turns the key
  if (x >= F(20) - 2 && x < F(21)) v *= 0.35; // "But..."
  if (x >= F(83) - 2 && x < F(85) - 4) v *= 0.15; // "No job."
  if (x >= F(110) - 2 && x < F(110) + 24) v *= 0.3; // NEPA takes light
  return v; };
export const EaziFull: React.FC = () => {
  const f = useCurrentFrame();
  const punch = 1 + Math.max(0, ...BEATS.map((b) => hit(f, b, 8))) * 0.045;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      {SHOTS.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none"><AbsoluteFill><s.C start={s.a} len={s.b - s.a} /></AbsoluteFill></Sequence>)}
    </AbsoluteFill>
    {SHOTS.map((s, i) => (f >= s.a && f < s.b ? <React.Fragment key={`u${i}`}>{s.ui}</React.Fragment> : null))}
    {f < F(9) - 2 ? <Hook /> : null}
    <Caption until={END_CARD} />
    <Audio src={staticFile("media/voice.mp3")} />
    <Audio src={staticFile("music.wav")} volume={(x) => music(x)} />
    {SFX.map(([at, name, vol], i) => <Sequence key={`fx${i}`} from={Math.max(0, at)} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>)}
  </AbsoluteFill>;
};
export const _keep = { ease, Car, Chair, Palm, useMemo };
