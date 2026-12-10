// Low-poly sets for the What If style (look A, Studio Green family): flat-shaded primitives, one strong colour per scene,
// soft shadows. Characters are about 3 units tall.
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";

type V3 = [number, number, number];
const B: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: number; cast?: boolean }> = ({ p, s, c, r, e = 0, cast = true }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} flatShading roughness={0.8} emissive={c} emissiveIntensity={e} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; r1: number; r2?: number; h: number; c: string; seg?: number; rot?: V3; e?: number }> = ({ p, r1, r2, h, c, seg = 8, rot, e = 0 }) => (
  <mesh position={p} rotation={rot ?? [0, 0, 0]} castShadow receiveShadow>
    <cylinderGeometry args={[r1, r2 ?? r1, h, seg]} />
    <meshStandardMaterial color={c} flatShading roughness={0.8} emissive={c} emissiveIntensity={e} />
  </mesh>
);
const Ball: React.FC<{ p: V3; r: number; c: string; d?: number; e?: number }> = ({ p, r, c, d = 1, e = 0 }) => (
  <mesh position={p} castShadow receiveShadow>
    <icosahedronGeometry args={[r, d]} />
    <meshStandardMaterial color={c} flatShading roughness={0.7} emissive={c} emissiveIntensity={e} />
  </mesh>
);

/** Lights + background + floor shared by every set. */
export const Stage: React.FC<{ bg: string; floor: string; sky?: string; key?: string; rim?: string; sun?: V3; fog?: [number, number]; noFloor?: boolean }> = ({ bg, floor, sky = "#fff4e0", key = "#fff4e0", rim = "#7dffcf", sun = [6, 14, 9], fog = [30, 70], noFloor }) => (
  <>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[bg, fog[0], fog[1]]} />
    <hemisphereLight args={[sky, floor, 1.0]} />
    <directionalLight position={sun} intensity={2.3} color={key} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0004}
      shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-6} shadow-camera-far={60} />
    <directionalLight position={[-6, 6, -8]} intensity={2.0} color={rim} />
    <directionalLight position={[0, 5, 12]} intensity={0.8} color="#ffffff" />
    {noFloor ? null : <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color={floor} roughness={0.9} /></mesh>}
  </>
);

/** Look A: bottle-green studio, foam-tile wall, glowing ring, mic stand. */
export const Studio: React.FC<{ mic?: boolean; ring?: boolean }> = ({ mic = true, ring = true }) => (
  <>
    <Stage bg="#0f4d3a" floor="#0c3d2e" />
    {Array.from({ length: 13 }, (_, i) => Array.from({ length: 9 }, (_, j) => (
      <B key={`${i}-${j}`} p={[(i - 6) * 1.9, 0.95 + j * 1.9, -7]} s={[1.8, 1.8, 0.5]} c={(i + j) % 2 ? "#17795a" : "#126247"} />)))}
    {ring ? <mesh position={[0, 6, -6.4]}><torusGeometry args={[4.4, 0.3, 12, 64]} /><meshStandardMaterial color="#c9ffe8" emissive="#7dffcf" emissiveIntensity={0.9} /></mesh> : null}
    {[-5.5, 5.5].map((x) => <Cyl key={x} p={[x, 4, -5.8]} r1={0.12} h={8} c="#fff3a3" e={0.7} />)}
    {mic ? <><Cyl p={[1.1, 1.15, 1.0]} r1={0.05} h={2.3} c="#15151a" /><Cyl p={[1.1, 0.03, 1.0]} r1={0.5} h={0.06} c="#15151a" />
      <Cyl p={[0.78, 2.28, 1.0]} r1={0.04} h={0.7} c="#15151a" rot={[0, 0, Math.PI / 2]} />
      <mesh position={[0.4, 2.3, 1.0]} rotation={[0, 0, Math.PI / 2 + 0.25]} castShadow><capsuleGeometry args={[0.14, 0.22, 4, 8]} /><meshStandardMaterial color="#c9ccd6" metalness={0.6} roughness={0.35} /></mesh></> : null}
  </>
);

/** Morning bedroom: mustard walls, window with sun stripes, bed, bedside table with lamp. */
export const Bedroom: React.FC = () => (
  <>
    <Stage bg="#e9b13a" floor="#b9772f" key="#fff1c9" rim="#ffd27a" sun={[-6, 12, 8]} />
    <B p={[0, 6, -6]} s={[30, 12, 0.3]} c="#f2c14e" />
    <B p={[-9, 6, 0]} s={[0.3, 12, 20]} c="#e8b23f" />
    {Array.from({ length: 7 }, (_, i) => <B key={i} p={[-3.5, 3.6 + i * 0.55, -5.75]} s={[5, 0.3, 0.1]} c="#fff7d6" e={0.5} />)}
    <B p={[-3.5, 5.2, -5.8]} s={[5.4, 4.2, 0.05]} c="#ffe9a8" e={0.2} />
    {/* bed */}
    <B p={[2.5, 0.6, -2.5]} s={[4.2, 1.2, 6.5]} c="#7a4b2a" />
    <B p={[2.5, 1.4, -2.3]} s={[4.0, 0.5, 6.1]} c="#ffffff" />
    <B p={[2.5, 1.75, -0.9]} s={[4.05, 0.35, 3.4]} c="#3f8fd8" />
    <B p={[2.5, 1.9, -4.8]} s={[2.4, 0.45, 1.1]} c="#fdf6e3" />
    <B p={[2.5, 2.4, -5.75]} s={[4.4, 2.6, 0.4]} c="#6b3f22" />
    {/* bedside table + lamp + clock */}
    <B p={[-0.6, 0.8, -4.8]} s={[1.4, 1.6, 1.3]} c="#8a5a33" />
    <Cyl p={[-0.9, 2.0, -4.8]} r1={0.08} h={0.8} c="#333" /><Cyl p={[-0.9, 2.6, -4.8]} r1={0.25} r2={0.45} h={0.55} c="#fff1b0" e={0.6} />
    <Ball p={[-0.25, 1.85, -4.6]} r={0.28} c="#ff6b4a" />
    <B p={[-6, 0.03, 0]} s={[4, 0.06, 4]} c="#e05a47" />
  </>
);

/** Teal living room: couch, coffee table, TV (screen colour/state passed in). */
export const Living: React.FC<{ tv?: "off" | "static" | "blue" }> = ({ tv = "off" }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage bg="#1d7a7a" floor="#16605f" rim="#9effef" />
      <B p={[0, 6, -7]} s={[30, 12, 0.3]} c="#239191" />
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[-9 + i * 3.6, 6, -6.8]} s={[0.25, 12, 0.1]} c="#2aa5a5" />)}
      {/* couch */}
      <B p={[0, 0.7, -4.2]} s={[7, 1.4, 2.4]} c="#f2a03d" /><B p={[0, 2.0, -5.2]} s={[7, 2.0, 0.7]} c="#e8902b" />
      <B p={[-3.7, 1.3, -4.2]} s={[0.7, 1.9, 2.4]} c="#e8902b" /><B p={[3.7, 1.3, -4.2]} s={[0.7, 1.9, 2.4]} c="#e8902b" />
      <B p={[-5.2, 0.4, -3.4]} s={[1.4, 0.8, 1.4]} c="#5b3a24" /><Ball p={[-5.2, 1.05, -3.4]} r={0.25} c="#ffd84a" />
      {/* TV on a stand, to the right */}
      <B p={[6.5, 0.6, -1]} s={[2.5, 1.2, 1.4]} c="#2a2a33" />
      <B p={[6.5, 2.9, -1]} s={[3.6, 2.2, 0.2]} c="#111118" r={[0, -0.5, 0]} />
      <mesh position={[6.44, 2.9, -0.9]} rotation={[0, -0.5, 0]}>
        <planeGeometry args={[3.3, 1.9]} />
        <meshBasicMaterial color={tv === "blue" ? "#3b6cff" : tv === "static" ? (f % 4 < 2 ? "#9aa0a8" : "#c7ccd4") : "#0b0b10"} />
      </mesh>
      <Cyl p={[-7, 2.2, -4]} r1={0.12} h={4.4} c="#222" /><Cyl p={[-7, 4.5, -4]} r1={0.5} r2={0.9} h={0.8} c="#fff1b0" e={0.6} />
    </>
  );
};

/** Space with a low-poly earth; `dark` 0..1 turns the city lights off. */
export const Space: React.FC<{ dark: number }> = ({ dark }) => {
  const f = useCurrentFrame();
  const lights = React.useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const u = ((i * 0.618) % 1) * Math.PI * 2, v = Math.acos(1 - 2 * (((i * 0.382) % 1) * 0.8 + 0.1));
    return { p: new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)).multiplyScalar(3.05), k: (i * 37) % 100 / 100 };
  }), []);
  const stars = React.useMemo(() => Array.from({ length: 160 }, (_, i) => [((i * 97) % 200) - 100, ((i * 53) % 120) - 30, -40 - ((i * 31) % 30)] as V3), []);
  return (
    <>
      <color attach="background" args={["#05060f"]} />
      <hemisphereLight args={["#cfe0ff", "#05060f", 0.6]} />
      <directionalLight position={[8, 6, 10]} intensity={2.6} color="#ffffff" />
      <directionalLight position={[-8, 2, -6]} intensity={2.2} color="#2ef2ff" />
      {stars.map((s, i) => <mesh key={i} position={s}><sphereGeometry args={[0.12, 4, 3]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
      <group position={[0, 4.5, 0]} rotation={[0.3, f * 0.004, 0]}>
        <mesh><icosahedronGeometry args={[3, 3]} /><meshStandardMaterial color="#2a6fdb" flatShading roughness={0.6} /></mesh>
        {[[1, 0.6, 1.2], [-1.4, 1, 0.6], [0.3, -0.9, 1.5], [-0.6, -0.3, -1.6], [1.3, 0.2, -1.1]].map((q, i) => (
          <mesh key={i} position={new THREE.Vector3(...(q as V3)).normalize().multiplyScalar(2.7)}><icosahedronGeometry args={[1.25, 1]} /><meshStandardMaterial color="#38c172" flatShading /></mesh>))}
        {lights.map((l, i) => <mesh key={i} position={l.p}><sphereGeometry args={[0.06, 6, 4]} /><meshBasicMaterial color={l.k < 1 - dark ? "#ffe680" : "#2b3140"} /></mesh>)}
      </group>
      <mesh position={[0, 4.5, -0.5]}><torusGeometry args={[4.3, 0.06, 8, 96]} /><meshBasicMaterial color="#2ef2ff" transparent opacity={0.6} /></mesh>
    </>
  );
};

/** Museum hall: marble floor, columns, plinths with velvet ropes (plinth tops at y 1.2, centred on the given x). */
export const Museum: React.FC<{ plinths: number[] }> = ({ plinths }) => (
  <>
    <Stage bg="#e9e2d0" floor="#d8cfba" key="#fff7e6" rim="#ffe1a8" />
    <B p={[0, 6, -7]} s={[34, 12, 0.3]} c="#efe7d4" />
    {[-10, -5, 5, 10].map((x) => <Cyl key={x} p={[x, 4, -6]} r1={0.7} h={8} c="#fbf7ee" seg={12} />)}
    <B p={[0, 8.3, -6]} s={[24, 0.8, 1.6]} c="#fbf7ee" />
    {plinths.map((x) => <B key={x} p={[x, 0.6, -1]} s={[2.0, 1.2, 2.0]} c="#ffffff" />)}
    {plinths.map((x) => <group key={`r${x}`}>{[-1.2, 1.2].map((dx) => <Cyl key={dx} p={[x + dx, 0.8, 0.9]} r1={0.07} h={1.6} c="#c9a227" />)}
      <mesh position={[x, 1.45, 0.9]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 2.4, 6]} /><meshStandardMaterial color="#b3122e" /></mesh></group>)}
    <B p={[0, 9.6, -6.6]} s={[9, 1.1, 0.2]} c="#b3122e" />
  </>
);

/** Corner shop: counter, shelves of colourful goods, cash register. */
export const Shop: React.FC = () => (
  <>
    <Stage bg="#ff7a59" floor="#d9573a" key="#fff0e0" rim="#ffd0a8" />
    <B p={[0, 6, -7]} s={[34, 12, 0.3]} c="#ff8f6b" />
    {[0, 1, 2, 3].map((r) => <group key={r}><B p={[-4, 1.2 + r * 1.6, -6.3]} s={[9, 0.15, 1.2]} c="#fff1e6" />
      {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-8 + i * 1, 1.75 + r * 1.6, -6.3]} s={[0.7, 0.95, 0.7]} c={["#ffd23f", "#3bceac", "#ee4266", "#540d6e", "#0ead69", "#3a86ff"][(i + r) % 6]} />)}</group>)}
    <B p={[3.5, 1.2, -1.5]} s={[6, 2.4, 1.6]} c="#3a86ff" /><B p={[3.5, 2.45, -1.5]} s={[6.2, 0.12, 1.8]} c="#fff7ee" />
    <B p={[5.2, 2.9, -1.5]} s={[1.2, 0.8, 1]} c="#2b2d42" /><B p={[5.2, 3.4, -1.7]} s={[1, 0.5, 0.1]} c="#8ef0a0" e={0.6} />
    <B p={[2, 2.65, -1.4]} s={[0.6, 0.4, 0.5]} c="#ffd23f" />
    <B p={[0, 9.5, -6.8]} s={[8, 1.4, 0.2]} c="#2b2d42" />
  </>
);

/** A road through a pastel town; `carZ` drives a car along the road (x lane 1.6). */
export const Street: React.FC<{ carZ?: number; signs?: boolean; lamps?: boolean }> = ({ carZ, signs, lamps = true }) => (
  <>
    <Stage bg="#9ad7ff" floor="#7cc26b" sky="#e9f6ff" key="#fff6e0" rim="#ffffff" sun={[8, 16, 6]} fog={[40, 110]} />
    <B p={[0, 0.02, -20]} s={[8, 0.04, 140]} c="#4a4f5c" cast={false} />
    {Array.from({ length: 20 }, (_, i) => <B key={i} p={[0, 0.05, 30 - i * 7]} s={[0.3, 0.02, 3]} c="#ffffff" cast={false} />)}
    {Array.from({ length: 14 }, (_, i) => { const side = i % 2 ? 1 : -1, z = 20 - Math.floor(i / 2) * 11, h = 4 + ((i * 7) % 5) * 1.4;
      return <group key={i}><B p={[side * 9, h / 2, z]} s={[6, h, 6]} c={["#f6b6d8", "#cdb8ff", "#ffd6a5", "#bfe7ff", "#fdffb6", "#caffbf"][i % 6]} />
        <B p={[side * 5.95, 1.2, z]} s={[0.1, 2.4, 1.4]} c="#6b4a3a" />{[1.6, -1.6].map((dz) => <B key={dz} p={[side * 5.95, h - 1.4, z + dz]} s={[0.1, 1, 1]} c="#e8f6ff" e={0.2} />)}</group>; })}
    {lamps ? Array.from({ length: 6 }, (_, i) => <group key={`l${i}`}><Cyl p={[-4.6, 2.2, 14 - i * 12]} r1={0.08} h={4.4} c="#333" /><Ball p={[-4.6, 4.5, 14 - i * 12]} r={0.3} c="#fff3b0" e={0.8} /></group>) : null}
    {signs ? <group position={[-3.2, 0, 2]}><Cyl p={[0, 2, 0]} r1={0.08} h={4} c="#6b4a3a" />
      {[[3.4, 0.4, "#ffd23f"], [2.7, -0.5, "#3a86ff"], [2.0, 0.9, "#ee4266"]].map(([y, r, c], i) => <B key={i} p={[0.6, y as number, 0]} s={[1.6, 0.45, 0.1]} c={c as string} r={[0, r as number, 0]} />)}</group> : null}
    {carZ !== undefined ? <Car z={carZ} /> : null}
  </>
);

export const Car: React.FC<{ z: number; x?: number }> = ({ z, x = 1.6 }) => (
  <group position={[x, 0, z]}>
    <B p={[0, 0.9, 0]} s={[2.4, 1, 4.4]} c="#ee4266" /><B p={[0, 1.75, -0.3]} s={[2.1, 0.8, 2.4]} c="#ff6f91" />
    <B p={[0, 1.75, 0.92]} s={[1.9, 0.6, 0.05]} c="#bfe7ff" e={0.3} />
    {[[-1.2, 1.4], [1.2, 1.4], [-1.2, -1.4], [1.2, -1.4]].map(([dx, dz], i) => <Cyl key={i} p={[dx, 0.45, dz]} r1={0.45} h={0.35} c="#1d1d24" rot={[0, 0, Math.PI / 2]} seg={10} />)}
    <Ball p={[-0.45, 1.95, -0.2]} r={0.32} c="#7a4a2b" /><Ball p={[-0.45, 2.2, -0.2]} r={0.25} c="#2b2b2b" />
  </group>
);

/** Classroom: board, desks in rows, teacher's desk. */
export const Classroom: React.FC = () => (
  <>
    <Stage bg="#5b6cff" floor="#3f4bc4" key="#f1f3ff" rim="#c4b5ff" />
    <B p={[0, 6, -7]} s={[34, 12, 0.3]} c="#6b7bff" />
    <B p={[0, 5, -6.8]} s={[10, 4, 0.2]} c="#1f5f3f" /><B p={[0, 5, -6.85]} s={[10.5, 4.5, 0.1]} c="#c8a36a" />
    {[[-3, -0.5], [3, -0.5], [-3, 3.5], [3, 3.5]].map(([x, z], i) => <group key={i}><B p={[x, 1.5, z - 1]} s={[2.6, 0.15, 1.4]} c="#d9a15b" />
      {[-1.1, 1.1].map((dx) => <B key={dx} p={[x + dx, 0.75, z - 1]} s={[0.15, 1.5, 1.2]} c="#8a5a33" />)}<B p={[x, 1.75, z - 1.2]} s={[0.9, 0.08, 0.6]} c="#2b2d42" /></group>)}
  </>
);

/** Neighbourhood: low fence, two houses, lamp posts, sunny sky; good for chats and football. */
export const Neighbourhood: React.FC<{ ball?: V3 }> = ({ ball }) => (
  <>
    <Stage bg="#8fd3ff" floor="#6fbf5e" sky="#eaf7ff" key="#fff3d6" rim="#ffffff" sun={[7, 15, 8]} fog={[35, 90]} />
    {[[-7, "#ffd6a5", "#d1495b"], [7, "#bfe7ff", "#3a86ff"]].map(([x, wall, roof], i) => <group key={i}>
      <B p={[x as number, 2.5, -8]} s={[7, 5, 5]} c={wall as string} />
      <mesh position={[x as number, 6.2, -8]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[5.2, 2.6, 4]} /><meshStandardMaterial color={roof as string} flatShading /></mesh>
      <B p={[x as number, 1.3, -5.45]} s={[1.4, 2.6, 0.1]} c="#6b4a3a" /></group>)}
    {Array.from({ length: 21 }, (_, i) => <B key={i} p={[-10 + i, 0.6, -4]} s={[0.2, 1.2, 0.2]} c="#ffffff" />)}
    <B p={[0, 1.0, -4]} s={[21, 0.15, 0.1]} c="#ffffff" /><B p={[0, 0.5, -4]} s={[21, 0.15, 0.1]} c="#ffffff" />
    {[-12, 12].map((x) => <group key={x}><Cyl p={[x, 1.5, -2]} r1={0.3} h={3} c="#7a4a2b" /><Ball p={[x, 4, -2]} r={1.8} c="#2f9e44" /></group>)}
    {ball ? <mesh position={ball} castShadow><icosahedronGeometry args={[0.38, 1]} /><meshStandardMaterial color="#ffffff" flatShading /></mesh> : null}
  </>
);
