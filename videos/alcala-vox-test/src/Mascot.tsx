// 3D character logos for the owner's channel (owner, 24 Dec 2026: "a human shape, 3D, something unique", not letters).
// One chibi figure built from simple 3D shapes (a soft clay look), dressed four ways. 800x800, framed for YouTube's circle.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

const SKIN = "#8A5A3C", SKIN_D = "#6E4530", HAIR = "#141110", INK = "#16130F", RED = "#C62B1E", CREAM = "#EDE5D3", GOLD = "#F3C21D";
type V = [number, number, number];
const M: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.55, m = 0, e, ei = 0, o }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
);
const Ball: React.FC<{ p: V; r: number; c: string; s?: V; rough?: number; e?: string; ei?: number }> = ({ p, r, c, s = [1, 1, 1], rough, e, ei }) => (
  <mesh position={p} scale={s}><sphereGeometry args={[r, 48, 48]} /><M c={c} r={rough} e={e} ei={ei} /></mesh>
);
const Cap: React.FC<{ p: V; r: number; l: number; c: string; rot?: V }> = ({ p, r, l, c, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot}><capsuleGeometry args={[r, l, 10, 24]} /><M c={c} /></mesh>
);
const Cyl: React.FC<{ p: V; rt: number; rb: number; h: number; c: string; rot?: V; o?: number; e?: string; ei?: number }> = ({ p, rt, rb, h, c, rot = [0, 0, 0], o, e, ei }) => (
  <mesh position={p} rotation={rot}><cylinderGeometry args={[rt, rb, h, 48, 1, false]} /><M c={c} o={o} e={e} ei={ei} /></mesh>
);

// head: face looking at the camera, with simple, friendly features
const Head: React.FC<{ eyes?: "normal" | "glow" | "wide"; hair?: boolean; smile?: boolean; shade?: number }> = ({ eyes = "normal", hair = true, smile = true, shade = 0 }) => {
  const skin = shade ? SKIN_D : SKIN;
  return (
    <group position={[0, 2.25, 0]}>
      <Ball p={[0, 0, 0]} r={0.78} c={skin} />
      <Ball p={[-0.77, -0.02, 0]} r={0.15} c={skin} /><Ball p={[0.77, -0.02, 0]} r={0.15} c={skin} />
      {hair && <mesh position={[0, 0.06, -0.02]} rotation={[-0.25, 0, 0]}><sphereGeometry args={[0.81, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.42]} /><M c={HAIR} r={0.8} /></mesh>}
      {eyes === "glow" ? (<>
        <Ball p={[-0.26, 0.02, 0.76]} r={0.1} c="#FFF2C8" e="#FFE7A0" ei={2.5} s={[1, 0.7, 0.5]} />
        <Ball p={[0.26, 0.02, 0.76]} r={0.1} c="#FFF2C8" e="#FFE7A0" ei={2.5} s={[1, 0.7, 0.5]} />
      </>) : (<>
        {[-0.27, 0.27].map((x) => (
          <group key={x} position={[x, 0.03, 0.66]}>
            <Ball p={[0, 0, 0]} r={eyes === "wide" ? 0.15 : 0.12} c="#F7F1E6" s={[1, 1.1, 0.55]} />
            <Ball p={[0, -0.01, 0.06]} r={eyes === "wide" ? 0.085 : 0.075} c={INK} s={[1, 1, 0.6]} />
            <Ball p={[0.03, 0.03, 0.1]} r={0.022} c="#FFFFFF" e="#FFFFFF" ei={0.6} />
          </group>
        ))}
        <mesh position={[-0.27, 0.24, 0.66]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.24, 0.045, 0.06]} /><M c={HAIR} /></mesh>
        <mesh position={[0.27, 0.24, 0.66]} rotation={[0, 0, -0.12]}><boxGeometry args={[0.24, 0.045, 0.06]} /><M c={HAIR} /></mesh>
      </>)}
      <Ball p={[0, -0.13, 0.76]} r={0.08} c={skin} s={[1, 0.85, 0.8]} />
      {smile && <mesh position={[0, -0.33, 0.68]} rotation={[0.25, 0, Math.PI]}><torusGeometry args={[0.13, 0.025, 12, 32, Math.PI]} /><M c="#3A1E14" /></mesh>}
      {!smile && <mesh position={[0, -0.35, 0.71]}><boxGeometry args={[0.18, 0.035, 0.04]} /><M c="#3A1E14" /></mesh>}
    </group>
  );
};
// body: coat or hoodie, arms posed by angles
const Body: React.FC<{ c: string; coat?: boolean }> = ({ c, coat }) => (
  <group>
    {coat ? <Cyl p={[0, 0.95, 0]} rt={0.5} rb={0.78} h={1.45} c={c} /> : <Cap p={[0, 1.0, 0]} r={0.58} l={0.6} c={c} />}
    <Cyl p={[0, 1.55, 0]} rt={0.2} rb={0.24} h={0.25} c={SKIN} />
  </group>
);
const Arm: React.FC<{ side: 1 | -1; c: string; rz: number; rx?: number; hand?: V }> = ({ side, c, rz, rx = 0 }) => (
  <group position={[side * 0.55, 1.45, 0]} rotation={[rx, 0, side * rz]}>
    <Cap p={[0, -0.42, 0]} r={0.17} l={0.55} c={c} />
    <Ball p={[0, -0.86, 0]} r={0.16} c={SKIN} />
  </group>
);

// 1: the detective: fedora, trench coat, magnifying glass up to one eye
const Detective = () => (
  <group>
    <Body c="#B8894E" coat />
    <mesh position={[0, 1.42, 0.25]} rotation={[0.35, 0, 0]}><coneGeometry args={[0.42, 0.5, 3]} /><M c="#9C7240" /></mesh>
    <Arm side={-1} c="#B8894E" rz={0.25} />
    <Head eyes="normal" />
    <group position={[0, 2.86, 0]} rotation={[-0.08, 0, 0.08]}>
      <Cyl p={[0, 0, 0]} rt={1.08} rb={1.08} h={0.06} c={INK} />
      <Cyl p={[0, 0.27, 0]} rt={0.56} rb={0.66} h={0.52} c={INK} />
      <Cyl p={[0, 0.07, 0]} rt={0.665} rb={0.665} h={0.12} c={RED} />
    </group>
    {/* right arm raised, holding the glass over the left eye of the picture */}
    <group position={[0.55, 1.45, 0.1]} rotation={[-1.25, 0, -0.55]}>
      <Cap p={[0, -0.4, 0]} r={0.17} l={0.5} c="#B8894E" />
      <Ball p={[0, -0.82, 0]} r={0.16} c={SKIN} />
    </group>
    <group position={[0.27, 2.28, 1.05]}>
      <mesh><torusGeometry args={[0.32, 0.045, 16, 48]} /><M c={GOLD} r={0.3} m={0.6} /></mesh>
      <mesh><circleGeometry args={[0.3, 48]} /><M c="#CFE6F2" o={0.22} r={0.05} /></mesh>
      <Cyl p={[0.2, -0.5, -0.05]} rt={0.05} rb={0.06} h={0.42} c={INK} rot={[0, 0, 0.45]} />
      <Ball p={[0, 0, -0.18]} r={0.15} c="#F7F1E6" s={[1, 1.1, 0.4]} />
      <Ball p={[0, -0.01, -0.12]} r={0.095} c={INK} s={[1, 1, 0.4]} />
    </group>
  </group>
);
// 2: the hood: face in shadow, glowing eyes, a torch beam
const Hood = () => (
  <group>
    <pointLight position={[0, 2.3, 1.6]} intensity={2.5} distance={3} color="#FFB070" />
    <Body c="#2B2733" />
    <Arm side={-1} c="#1F1C24" rz={0.2} />
    <group position={[0.55, 1.45, 0.1]} rotation={[-1.0, 0, -0.35]}>
      <Cap p={[0, -0.4, 0]} r={0.17} l={0.5} c="#1F1C24" />
      <Ball p={[0, -0.82, 0]} r={0.16} c={SKIN_D} />
      <Cyl p={[0, -1.05, 0]} rt={0.09} rb={0.07} h={0.4} c="#2C2C2C" />
      <mesh position={[0, -2.0, 0]}><cylinderGeometry args={[0.7, 0.08, 1.6, 32, 1, true]} /><meshBasicMaterial color={GOLD} transparent opacity={0.14} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
    </group>
    <Head eyes="glow" hair={false} smile={false} shade={1} />
    <mesh position={[0, 2.32, -0.12]}><sphereGeometry args={[0.95, 48, 48, -Math.PI * 0.25, Math.PI * 1.5]} /><meshStandardMaterial color="#2B2733" roughness={0.8} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.25, 0.55]}><torusGeometry args={[0.72, 0.1, 16, 48]} /><M c="#2A2630" /></mesh>
  </group>
);
// 3: the storyteller: red hoodie, headphones, a studio mic
export const Storyteller = () => (
  <group>
    <Body c={RED} />
    <mesh position={[0, 1.58, -0.05]} rotation={[Math.PI / 2 - 0.2, 0, 0]}><torusGeometry args={[0.42, 0.14, 16, 48]} /><M c="#A8241A" /></mesh>
    <Cyl p={[-0.14, 1.3, 0.55]} rt={0.03} rb={0.03} h={0.42} c={CREAM} rot={[0.25, 0, 0]} />
    <Cyl p={[0.14, 1.3, 0.55]} rt={0.03} rb={0.03} h={0.42} c={CREAM} rot={[0.25, 0, 0]} />
    <Ball p={[-0.14, 1.08, 0.6]} r={0.045} c={CREAM} /><Ball p={[0.14, 1.08, 0.6]} r={0.045} c={CREAM} />
    <Arm side={-1} c={RED} rz={0.22} />
    <Arm side={1} c={RED} rz={0.22} />
    <Head eyes="normal" />
    <mesh position={[0, 2.35, 0]}><torusGeometry args={[0.9, 0.07, 16, 48, Math.PI]} /><M c={INK} /></mesh>
    <Cyl p={[-0.9, 2.3, 0]} rt={0.24} rb={0.24} h={0.2} c={INK} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[0.9, 2.3, 0]} rt={0.24} rb={0.24} h={0.2} c={INK} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[-1.0, 2.3, 0]} rt={0.16} rb={0.16} h={0.04} c={RED} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[1.0, 2.3, 0]} rt={0.16} rb={0.16} h={0.04} c={RED} rot={[0, 0, Math.PI / 2]} />
    <group position={[0.62, 1.2, 1.05]} rotation={[0.25, 0, -0.15]}>
      <mesh scale={[1, 1.35, 1]}><sphereGeometry args={[0.24, 32, 32]} /><M c="#2A2A2E" r={0.35} m={0.5} /></mesh>
      <Cyl p={[0, 0, 0]} rt={0.25} rb={0.25} h={0.06} c={GOLD} r={0.3} />
      <Cyl p={[0, -0.6, 0]} rt={0.045} rb={0.045} h={0.7} c={INK} />
    </group>
  </group>
);
// 4: the watcher: peeking round a wall, holding a photo with a red circle
const Watcher = () => (
  <group rotation={[0, 0.25, 0]}>
    <group rotation={[0, 0, -0.22]} position={[0.25, 0, 0]}>
      <Body c={INK} coat />
      <Head eyes="wide" smile={false} />
      <group position={[-0.55, 1.45, 0.1]} rotation={[-1.1, 0, 0.6]}>
        <Cap p={[0, -0.4, 0]} r={0.17} l={0.5} c={INK} />
        <Ball p={[0, -0.82, 0]} r={0.16} c={SKIN} />
      </group>
      <group position={[-0.9, 1.75, 0.95]} rotation={[0, 0.3, 0.12]}>
        <mesh><boxGeometry args={[0.75, 0.85, 0.03]} /><M c="#F2ECE0" r={0.8} /></mesh>
        <mesh position={[0, 0.07, 0.02]}><boxGeometry args={[0.62, 0.56, 0.01]} /><M c="#2A2622" /></mesh>
        <mesh position={[0.08, 0.1, 0.035]}><torusGeometry args={[0.16, 0.025, 10, 32]} /><M c={RED} e={RED} ei={0.3} /></mesh>
      </group>
    </group>
    <mesh position={[1.75, 1.6, 0.5]}><boxGeometry args={[1.6, 5, 1.4]} /><M c={CREAM} r={0.9} /></mesh>
  </group>
);

const Look: React.FC<{ y: number }> = ({ y }) => { const cam = useThree((st) => st.camera); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); return null; };
export const Scene: React.FC<{ bg: string; children: React.ReactNode; rim?: string; size?: number }> = ({ bg, children, rim = "#FFD9A8", size = 800 }) => (
  <AbsoluteFill style={{ background: bg }}>
    <ThreeCanvas width={size} height={size} camera={{ position: [0.5, 2.3, 6.8], fov: 30 }} flat>
      <Look y={1.8} />
      <hemisphereLight args={["#FFF4E2", "#3A2A20", 0.9]} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      <directionalLight position={[-4, 3, -3]} intensity={1.6} color={rim} />
      <group position={[0, -0.15, 0]} rotation={[0, -0.18, 0]}>{children}</group>
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.2, 48]} /><meshBasicMaterial color="#000" transparent opacity={0.18} /></mesh>
    </ThreeCanvas>
  </AbsoluteFill>
);
export const Mascot1: React.FC = () => <Scene bg={CREAM}><Detective /></Scene>;
export const Mascot2: React.FC = () => <Scene bg="#0E0C10" rim={RED}><Hood /></Scene>;
export const Mascot3: React.FC = () => <Scene bg={RED}><Storyteller /></Scene>;
export const Mascot4: React.FC = () => <Scene bg="#2A211A"><Watcher /></Scene>;
