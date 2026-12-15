// Real 3D sets for the cave film (v2): the camera can move through them, unlike the Blender stills.
// Units: Aj is about 3.4 tall (1 unit ≈ 50 cm). Low-poly rock look (flat shading, vertex colour variation).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";

type V3 = [number, number, number];
// ---------------- noise ----------------
const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = (t: number) => t * t * (3 - 2 * t);
export const noise3 = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf), l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf), zf) * 2 - 1;
};
const fbm = (x: number, y: number, z: number) => noise3(x, y, z) * 0.6 + noise3(x * 2.1, y * 2.1, z * 2.1) * 0.28 + noise3(x * 4.3, y * 4.3, z * 4.3) * 0.12;
const rand = (i: number) => hash(i, i * 0.37, i * 1.91);

/** displace every vertex along its normal by noise; colour by height/noise */
const rocky = (geo: THREE.BufferGeometry, amp: number, freq: number, seed: number, cols: [string, string], flatBottom?: number) => {
  geo = geo.index ? geo.toNonIndexed() : geo; // flat facets
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal; const v = new THREE.Vector3(), nn = new THREE.Vector3();
  const key = (x: number, y: number, z: number) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`; const memo = new Map<string, number>();
  // use the smooth (indexed) normal direction: the radial direction from the centre works for shells and boulders
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); nn.copy(v).normalize();
    const k = key(v.x, v.y, v.z); let d = memo.get(k);
    if (d === undefined) { d = fbm(v.x * freq + seed, v.y * freq + seed * 0.3, v.z * freq - seed) * amp; memo.set(k, d); }
    v.addScaledVector(nn, d); if (flatBottom !== undefined && v.y < flatBottom) v.y = flatBottom; p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const c1 = new THREE.Color(cols[0]), c2 = new THREE.Color(cols[1]); const col = new Float32Array(p.count * 3); const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); const t = Math.max(0, Math.min(1, 0.5 + 0.9 * fbm(v.x * 0.35 + 9, v.y * 0.35, v.z * 0.35))); c.copy(c1).lerp(c2, t);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); void n; return geo;
};
const rockMat = (rough = 0.95) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, flatShading: true });

export const Boulder: React.FC<{ p: V3; s: V3 | number; seed?: number; cols?: [string, string]; rot?: V3 }> = ({ p, s, seed = 1, cols = ["#8a8072", "#a89d8c"], rot }) => {
  const geo = useMemo(() => rocky(new THREE.IcosahedronGeometry(1, 2), 0.28, 1.6, seed, cols), [seed, cols[0], cols[1]]);
  const sc: V3 = typeof s === "number" ? [s, s, s] : s;
  return <mesh geometry={geo} material={rockMat()} position={p} scale={sc} rotation={rot ?? [0, seed, 0]} castShadow receiveShadow />;
};
/** inside of a rocky dome / cave (seen from inside) */
const Shell: React.FC<{ p: V3; s: V3; seed: number; cols?: [string, string]; amp?: number; det?: number; flat?: number }> = ({ p, s, seed, cols = ["#6e665b", "#93897a"], amp = 0.16, det = 5, flat }) => {
  const geo = useMemo(() => { const g = rocky(new THREE.IcosahedronGeometry(1, det), amp, 2.2, seed, cols, flat); return g; }, [seed]);
  const m = useMemo(() => { const x = rockMat(); x.side = THREE.BackSide; return x; }, []);
  return <mesh geometry={geo} material={m} position={p} scale={s} receiveShadow castShadow />;
};
/** bumpy floor patch */
const Floor: React.FC<{ p: V3; w: number; d: number; seed: number; cols?: [string, string]; amp?: number; seg?: number }> = ({ p, w, d, seed, cols = ["#6a6258", "#8a8174"], amp = 0.25, seg = 60 }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(w, d, seg, seg).toNonIndexed(); g.rotateX(-Math.PI / 2); const a = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); a.setY(i, fbm(v.x * 0.45 + seed, 0, v.z * 0.45) * amp); }
    g.computeVertexNormals(); const c1 = new THREE.Color(cols[0]), c2 = new THREE.Color(cols[1]), c = new THREE.Color(); const col = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i); c.copy(c1).lerp(c2, Math.max(0, Math.min(1, 0.5 + fbm(v.x * 0.3, 3, v.z * 0.3)))); for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g; }, [seed]);
  return <mesh geometry={geo} material={rockMat()} position={p} receiveShadow />;
};
const Stalactites: React.FC<{ n: number; c: V3; r: number; y: number; seed: number }> = ({ n, c, r, y, seed }) => <>{Array.from({ length: n }, (_, i) => {
  const a = rand(seed + i) * Math.PI * 2, d = Math.sqrt(rand(seed + i * 3)) * r, h = 0.6 + rand(seed + i * 7) * 1.6;
  return <mesh key={i} position={[c[0] + Math.cos(a) * d, y - h / 2 + 0.1 * rand(i), c[2] + Math.sin(a) * d]} rotation={[Math.PI, 0, 0]} castShadow>
    <coneGeometry args={[0.12 + 0.18 * rand(seed + i * 5), h, 6]} /><meshStandardMaterial color="#a0968a" roughness={0.8} flatShading /></mesh>; })}</>;

// soft round sprite for dust, mist, motes, breath
let _soft: THREE.Texture | null = null;
export const softTex = () => { if (_soft) return _soft; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); _soft = new THREE.CanvasTexture(c); return _soft; };

/** a beam of daylight from a crack: additive cone + floating motes */
export const LightBeam: React.FC<{ from: V3; to: V3; r?: number; k?: number; color?: string }> = ({ from, to, r = 1.1, k = 1, color = "#fff1cf" }) => {
  const f = useCurrentFrame();
  const { pos, quat, len } = useMemo(() => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); const d = b.clone().sub(a); const len = d.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()); return { pos: a.clone().add(d.multiplyScalar(0.5)), quat, len }; }, [from.join(), to.join()]);
  const motes = useMemo(() => Array.from({ length: 60 }, (_, i) => [rand(i) * 2 - 1, rand(i + 50), rand(i + 99) * 2 - 1]), []);
  return <group position={pos} quaternion={quat}>
    <mesh><cylinderGeometry args={[r * 0.25, r, len, 24, 1, true]} /><meshBasicMaterial color={color} transparent opacity={0.11 * k} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
    <mesh><cylinderGeometry args={[r * 0.12, r * 0.55, len, 24, 1, true]} /><meshBasicMaterial color={color} transparent opacity={0.1 * k} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
    {motes.map(([x, y, z], i) => { const yy = ((y + f * 0.0015 * (1 + (i % 3))) % 1) - 0.5; const rr = r * (0.25 + 0.75 * (0.5 - yy));
      return <sprite key={i} position={[x * rr * 0.8 + 0.1 * Math.sin(f / 20 + i), yy * len, z * rr * 0.8]} scale={[0.07, 0.07, 0.07]}><spriteMaterial map={softTex()} color="#fff8e0" transparent opacity={0.8 * k} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>; })}
  </group>;
};

/** spotlight aimed at a point (the target is kept in the scene so the direction updates) */
export const Spot: React.FC<{ from: V3; to: V3; angle: number; intensity: number; distance: number; color?: string; shadow?: boolean }> = ({ from, to, angle, intensity, distance, color = "#ffefcf", shadow = true }) => {
  const t = useMemo(() => new THREE.Object3D(), []); t.position.set(...to);
  return <><primitive object={t} /><spotLight position={from} target={t} angle={angle} penumbra={0.7} intensity={intensity} distance={distance} decay={1.4} color={color} castShadow={shadow} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} /></>;
};
// ---------------- the chamber (where you are trapped) ----------------
// Blocked tunnel to the left (-x), crack of daylight above (2, 7.4, -3), tally wall on the right (+x ≈ 7).
export const CH = { crack: [2.2, 7.6, -3.2] as V3, beamTo: [1.0, 0, -0.8] as V3, rubble: [-7.2, 0, -1.5] as V3, wall: [6.6, 0, -1.2] as V3, drip: [-2.6, 0, -4.4] as V3, puddle: [-2.6, 0.03, -4.2] as V3 };
export const Chamber: React.FC<{ beam?: number; marks?: number; wet?: boolean; rubble?: boolean }> = ({ beam = 1, marks = 0, wet = true, rubble = true }) => <group>
  <Shell p={[0, 1.2, -1.5]} s={[10.5, 7.4, 8.5]} seed={3} flat={-0.2} />
  <Floor p={[0, 0, -1.5]} w={22} d={18} seed={2} amp={0.18} />
  {/* rubble blocking the tunnel */}
  {rubble && Array.from({ length: 22 }, (_, i) => <Boulder key={i} seed={20 + i} p={[CH.rubble[0] - rand(i) * 1.6 + 0.5, 0.2 + rand(i + 3) * 2.6 * (1 - rand(i + 3) * 0.5), CH.rubble[2] + (rand(i + 7) - 0.5) * 4.4]} s={0.45 + rand(i + 11) * 0.9} cols={["#9a8f7e", "#b8ad9a"]} />)}
  {/* rocks around the floor */}
  {[[3.5, 0.3, 2.5, 0.6], [-3.8, 0.4, 2.2, 0.8], [4.6, 0.6, -4.4, 1.1], [-5.2, 0.5, -5.4, 1.0], [5.6, 0.3, 1.6, 0.5], [-1.5, 0.15, 3.2, 0.35]].map(([x, y, z, s], i) => <Boulder key={"r" + i} seed={60 + i} p={[x, y, z]} s={s} />)}
  <Stalactites n={26} c={[0, 0, -2]} r={6.5} y={7.6} seed={5} />
  {/* daylight crack */}
  {beam > 0 && <><LightBeam from={CH.crack} to={CH.beamTo} r={1.2} k={beam} />
    <Spot from={CH.crack} to={CH.beamTo} angle={0.22} intensity={260 * beam} distance={14} />
    <mesh position={CH.crack}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#fff3d8" /></mesh></>}
  {wet && <mesh rotation={[-Math.PI / 2, 0, 0]} position={CH.puddle}><circleGeometry args={[1.3, 24]} /><meshStandardMaterial color="#5f7684" roughness={0.08} metalness={0.25} /></mesh>}
  {/* scratches on the right wall */}
  {marks > 0 && <TallyMarks n={marks} at={[6.15, 2.4, -1.8]} rotY={-Math.PI / 2 + 0.15} />}
</group>;
export const TallyMarks: React.FC<{ n: number; at: V3; rotY: number; red?: number }> = ({ n, at, rotY, red }) => <group position={at} rotation={[0, rotY, 0]}>
  {Array.from({ length: n }, (_, i) => { const grp = Math.floor(i / 5), k = i % 5; const row = Math.floor(grp / 3), col = grp % 3; const x = col * 0.62 + k * 0.1 - 0.8, y = -row * 0.5;
    const c = red !== undefined && i >= red ? "#d9534f" : "#d8cfbd";
    return k === 4 ? <mesh key={i} position={[x - 0.2, y, 0]} rotation={[0, 0, -1.1]}><boxGeometry args={[0.035, 0.5, 0.02]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
      : <mesh key={i} position={[x, y, 0]} rotation={[0, 0, 0.06 * (k % 2 ? 1 : -1)]}><boxGeometry args={[0.035, 0.4, 0.02]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>; })}
</group>;

// ---------------- the way in (a long rocky tunnel along -z) ----------------
export const Tunnel: React.FC<{ len?: number; blocked?: number }> = ({ len = 70, blocked }) => {
  const geo = useMemo(() => { const g = new THREE.CylinderGeometry(3.2, 3.2, len, 28, 70, true).toNonIndexed(); g.rotateX(Math.PI / 2);
    const a = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const ang = Math.atan2(v.y, v.x); const d = fbm(Math.cos(ang) * 1.3 + 4, Math.sin(ang) * 1.3, v.z * 0.25) * 0.9 + 0.35 * Math.sin(v.z * 0.12);
      const r = 3.2 + d; let y = Math.sin(ang) * r * 1.05; if (y < -1.9) y = -1.9; a.setXYZ(i, Math.cos(ang) * r * 0.95, y, v.z); }
    g.computeVertexNormals(); const c1 = new THREE.Color("#6c6459"), c2 = new THREE.Color("#968b7b"), c = new THREE.Color(); const col = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i); c.copy(c1).lerp(c2, Math.max(0, Math.min(1, 0.5 + fbm(v.x * 0.5, v.y * 0.5, v.z * 0.3)))); for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g; }, [len]);
  const m = useMemo(() => { const x = rockMat(); x.side = THREE.BackSide; return x; }, []);
  return <group>
    <mesh geometry={geo} material={m} position={[0, 1.9, -len / 2 + 4]} receiveShadow castShadow />
    <Floor p={[0, 0, -len / 2 + 4]} w={7} d={len} seed={8} amp={0.12} seg={80} />
    {Array.from({ length: 18 }, (_, i) => <Boulder key={i} seed={100 + i} p={[(rand(i) > 0.5 ? 1 : -1) * (2.0 + rand(i + 1) * 0.6), 0.15, -i * 3.6 + 2]} s={0.25 + rand(i + 2) * 0.4} />)}
    {blocked !== undefined && Array.from({ length: 26 }, (_, i) => <Boulder key={"b" + i} seed={140 + i} p={[(rand(i + 4) - 0.5) * 5, 0.3 + rand(i + 5) * 3.4, blocked - rand(i + 6) * 2.5]} s={0.6 + rand(i + 9) * 0.9} cols={["#9a8f7e", "#b8ad9a"]} />)}
  </group>;
};

// ---------------- outside: car park, trail, hill with the cave mouth ----------------
export const OUT = { car: [-7, 0, 3] as V3, mouth: [0, 0, -16] as V3 };
const Tree: React.FC<{ p: V3; s: number; seed: number }> = ({ p, s, seed }) => <group position={p} scale={s} rotation={[0, seed, 0]}>
  <mesh position={[0, 1.1, 0]} castShadow><cylinderGeometry args={[0.18, 0.26, 2.2, 7]} /><meshStandardMaterial color="#5a3d26" roughness={0.9} /></mesh>
  {[0, 1, 2].map((k) => <mesh key={k} position={[0, 2.6 + k * 1.15, 0]} castShadow receiveShadow><coneGeometry args={[1.6 - k * 0.4, 2.0, 8]} /><meshStandardMaterial color={["#2f6b3a", "#3a7d44", "#469050"][k]} roughness={0.8} flatShading /></mesh>)}
</group>;
export const RedCar: React.FC<{ p: V3; rot?: number; door?: number; lights?: boolean; scale?: number }> = ({ p, rot = 0, door = 0, lights, scale = 1 }) => {
  const paint = <meshStandardMaterial color="#c8352b" roughness={0.35} metalness={0.35} />;
  const glass = <meshStandardMaterial color="#9fc2dc" roughness={0.05} metalness={0.2} transparent opacity={0.28} />;
  return <group position={p} rotation={[0, rot, 0]} scale={scale}>
    <mesh position={[0, 0.85, 0]} castShadow receiveShadow><boxGeometry args={[2.3, 0.9, 5.2]} />{paint}</mesh>
    <mesh position={[0, 1.85, -0.25]}><boxGeometry args={[2.0, 1.15, 2.8]} />{glass}</mesh>
    <mesh position={[0, 2.44, -0.25]} castShadow><boxGeometry args={[2.04, 0.06, 2.84]} />{paint}</mesh>
    {[[0.98, 1.0], [-0.98, 1.0], [0.98, -1.5], [-0.98, -1.5]].map(([x, z], i) => <mesh key={"pl" + i} position={[x, 1.85, z]}><boxGeometry args={[0.08, 1.15, 0.1]} />{paint}</mesh>)}
    <mesh position={[0, 1.85, 1.17]} rotation={[-0.6, 0, 0]} visible={false}><boxGeometry args={[1.85, 0.05, 0.9]} />{glass}</mesh>
    <mesh position={[0, 1.85, -1.67]} rotation={[0.6, 0, 0]} visible={false}><boxGeometry args={[1.85, 0.05, 0.85]} />{glass}</mesh>
    {[1, -1].map((sd) => <mesh key={sd} visible={false} position={[sd * 1.01, 1.68, -0.25]}><boxGeometry args={[0.02, 0.55, 2.4]} />{glass}</mesh>)}
    {/* driver door (left side, swings open) */}
    <group position={[1.16, 0.85, 0.55]} rotation={[0, door * 1.1, 0]}><mesh position={[0, 0.1, -0.7]} castShadow><boxGeometry args={[0.08, 1.0, 1.4]} />{paint}</mesh></group>
    {[[1.05, 1.7], [-1.05, 1.7], [1.05, -1.7], [-1.05, -1.7]].map(([x, z], i) => <mesh key={i} position={[x, 0.42, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.42, 0.42, 0.3, 16]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>)}
    {[0.7, -0.7].map((x) => <mesh key={x} position={[x, 0.95, 2.61]}><boxGeometry args={[0.45, 0.2, 0.02]} /><meshBasicMaterial color={lights ? "#fffbe6" : "#e8e4d4"} /></mesh>)}
    {[0.75, -0.75].map((x) => <mesh key={"t" + x} position={[x, 0.95, -2.61]}><boxGeometry args={[0.4, 0.18, 0.02]} /><meshBasicMaterial color="#7a1010" /></mesh>)}
  </group>;
};
export const Outside: React.FC<{ night?: boolean; storm?: boolean }> = ({ night, storm }) => {
  const hill = useMemo(() => rocky(new THREE.IcosahedronGeometry(1, 5), 0.12, 2.0, 7, ["#4f6b3a", "#6b8a4a"], 0), []);
  const trail = useMemo(() => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-7, 0.04, 6), new THREE.Vector3(-4, 0.04, 0), new THREE.Vector3(-1, 0.04, -6), new THREE.Vector3(0, 0.04, -12.5)]);
    return new THREE.TubeGeometry(c, 60, 0.9, 6, false); }, []);
  const sky = night ? "#0b1220" : storm ? "#5b6470" : "#b9dcf5";
  return <group>
    <color attach="background" args={[sky]} /><fog attach="fog" args={[sky, 45, night ? 70 : 160]} />
    {!night && !storm && <MorningSky />}
    <TrailSign p={[-2.9, 0, -2.2]} rot={0.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshStandardMaterial color={night ? "#1f2b1c" : "#5d7f3e"} roughness={1} /></mesh>
    <mesh geometry={trail} scale={[1, 0.05, 1]} receiveShadow><meshStandardMaterial color="#8a7457" roughness={1} /></mesh>
    {/* the hill, with the dark cave mouth on its face */}
    <mesh geometry={hill} material={rockMat()} position={[0, -3, -27]} scale={[19, 12, 12]} receiveShadow castShadow />
    <mesh position={[0, 2.3, -15.4]} scale={[3.3, 3.1, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="#050505" /></mesh>
    {Array.from({ length: 16 }, (_, i) => { const a = Math.PI * (i / 15); return <Boulder key={i} seed={200 + i} p={[Math.cos(a) * 3.9, Math.max(0.2, Math.sin(a) * 3.7 + 0.3), -15.2 + 0.2 * rand(i)]} s={0.55 + 0.4 * rand(i + 3)} cols={["#9a8f7e", "#b8ad9a"]} />; })}
    {[[-14, 0, -8, 1.3], [-11, 0, -14, 1.6], [12, 0, -10, 1.4], [9, 0, -5, 1.1], [-16, 0, 4, 1.5], [15, 0, 2, 1.7], [6, 0, -20, 1.5], [-7, 0, -19, 1.3], [18, 0, -16, 1.8], [-20, 0, -12, 1.9], [8, 0, 12, 1.2], [-18, 0, 22, 1.4]].map(([x, y, z, s], i) => <Tree key={i} p={[x, y, z]} s={s} seed={i} />)}
    {[[-3, 0.2, 1, 0.5], [3, 0.3, -3, 0.7], [-9, 0.2, -3, 0.6], [5, 0.2, 4, 0.4]].map(([x, y, z, s], i) => <Boulder key={"o" + i} seed={300 + i} p={[x, y, z]} s={s} />)}
    {night ? <><hemisphereLight args={["#4a64a0", "#14201a", 1.0]} /><directionalLight position={[-10, 20, 10]} intensity={1.1} color="#9fb4ff" /></>
      : <><hemisphereLight args={[storm ? "#9aa4b0" : "#cfe4ff", "#5b7a3c", storm ? 0.8 : 1.25]} />
        <directionalLight position={storm ? [14, 22, 16] : [-26, 13, 20]} intensity={storm ? 0.6 : 3.0} color={storm ? "#fff1dc" : "#ffdcae"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0004} /></>}
  </group>;
};

/** falling stones (from height h to the floor) starting at frame s */
export const Rockfall: React.FC<{ s: number; c: V3; spread: number; n?: number; h?: number }> = ({ s, c, spread, n = 30, h = 6 }) => {
  const f = useCurrentFrame() - s; if (f < 0) return null;
  return <>{Array.from({ length: n }, (_, i) => { const t0 = rand(i + 1) * 40; const t = Math.max(0, (f - t0) / 24); const g = 18; const y0 = h + rand(i + 2) * 2;
    let y = y0 - 0.5 * g * t * t; let bounce = 0; if (y < 0.2) { const tl = Math.sqrt(2 * (y0 - 0.2) / g); const tb = t - tl; bounce = Math.max(0, 1.2 * tb - 0.5 * g * tb * tb); y = 0.2 + bounce; }
    const sc = 0.15 + rand(i + 5) * 0.4;
    return <Boulder key={i} seed={400 + i} p={[c[0] + (rand(i + 3) - 0.5) * spread, y, c[2] + (rand(i + 4) - 0.5) * spread]} s={sc} rot={[t * 3 * rand(i), t * 2, 0]} />; })}</>;
};
/** dust cloud of soft sprites that bursts out from c */
export const DustCloud: React.FC<{ s: number; c: V3; n?: number; color?: string; dir?: V3 }> = ({ s, c, n = 90, color = "#b8a586", dir = [0, 0, 1] }) => {
  const f = useCurrentFrame() - s; if (f < 0) return null; const k = Math.min(1, f / 40); const fade = Math.max(0, 1 - f / 220);
  return <>{Array.from({ length: n }, (_, i) => { const a = rand(i) * Math.PI * 2, e = rand(i + 1) * 0.8, sp = 3 + rand(i + 2) * 7; const d = sp * (1 - Math.exp(-f / 30));
    const p: V3 = [c[0] + Math.cos(a) * Math.cos(e) * d * 0.7 + dir[0] * d, c[1] + Math.sin(e) * d * 0.4 + 0.5, c[2] + Math.sin(a) * Math.cos(e) * d * 0.7 + dir[2] * d];
    const sz = (1.2 + rand(i + 3) * 2.2) * (0.5 + k);
    return <sprite key={i} position={p} scale={[sz, sz, sz]}><spriteMaterial map={softTex()} color={color} transparent opacity={0.42 * fade} depthWrite={false} /></sprite>; })}</>;
};
/** small puffs of breath from the mouth (cold) */
export const Breath: React.FC<{ at: V3; every?: number }> = ({ at, every = 72 }) => { const f = useCurrentFrame();
  return <>{[0, 1, 2].map((k) => { const t = ((f + k * 6) % every) / 40; if (t > 1) return null; const s = 0.15 + t * 0.6;
    return <sprite key={k} position={[at[0] + t * 0.5, at[1] + t * 0.25, at[2] + t * 0.6]} scale={[s, s, s]}><spriteMaterial map={softTex()} color="#dfe8f2" transparent opacity={0.35 * (1 - t)} depthWrite={false} /></sprite>; })}</>; };
/** things laid out on the floor (the bag's contents) */
export const GroundItem: React.FC<{ kind: "torch" | "bottle" | "bar" | "hoodie" | "phone" | "bag"; p: V3; rot?: number; pop?: number; water?: number }> = ({ kind, p, rot = 0, pop = 1, water = 0.5 }) => {
  const s = Math.max(0.001, pop); const k = 0.02; // same size as in the hand (hand units × Aj scale)
  return <group position={p} rotation={[0, rot, 0]} scale={s}>
    {kind === "torch" && <group rotation={[0, 0, Math.PI / 2]} position={[0, 0.1, 0]}><mesh castShadow><cylinderGeometry args={[4.2 * k, 3.4 * k, 34 * k, 14]} /><meshStandardMaterial color="#2a2d33" roughness={0.35} metalness={0.6} /></mesh>
      <mesh position={[0, 20 * k, 0]} castShadow><cylinderGeometry args={[5.6 * k, 4.2 * k, 9 * k, 14]} /><meshStandardMaterial color="#3a3e46" roughness={0.3} metalness={0.7} /></mesh></group>}
    {kind === "bottle" && <group position={[0, 22 * k, 0]}><mesh castShadow><cylinderGeometry args={[7 * k, 7 * k, 44 * k, 16]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.35} roughness={0.1} /></mesh>
      <mesh position={[0, (-21 + 20 * water) * k, 0]} scale={[1, 40 * water, 1]}><cylinderGeometry args={[6.4 * k, 6.4 * k, k, 16]} /><meshStandardMaterial color="#5fb0e8" transparent opacity={0.85} /></mesh>
      <mesh position={[0, 25 * k, 0]}><cylinderGeometry args={[3.4 * k, 3.4 * k, 6 * k, 12]} /><meshStandardMaterial color="#2f7de1" /></mesh>
      <mesh position={[0, -2 * k, 0]}><cylinderGeometry args={[7.15 * k, 7.15 * k, 12 * k, 16, 1, true]} /><meshStandardMaterial color="#ffffff" /></mesh></group>}
    {kind === "bar" && <mesh position={[0, 1.5 * k, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><boxGeometry args={[9 * k, 28 * k, 3 * k]} /><meshStandardMaterial color="#e2a33a" roughness={0.5} /></mesh>}
    {kind === "hoodie" && <mesh position={[0, 4 * k, 0]} castShadow><boxGeometry args={[30 * k, 8 * k, 22 * k]} /><meshStandardMaterial color="#c0392b" roughness={0.9} /></mesh>}
    {kind === "phone" && <group position={[0, 1 * k, 0]} rotation={[-Math.PI / 2, 0, 0]}><mesh castShadow><boxGeometry args={[18 * k, 36 * k, 2.2 * k]} /><meshStandardMaterial color="#17171c" roughness={0.3} /></mesh></group>}
    {kind === "bag" && <group><mesh position={[0, 18 * k, 0]} castShadow receiveShadow><boxGeometry args={[30 * k, 36 * k, 16 * k]} /><meshStandardMaterial color="#2e5d4b" roughness={0.8} /></mesh>
      <mesh position={[0, 37 * k, -6 * k]} rotation={[-1.2, 0, 0]} castShadow><boxGeometry args={[31 * k, 2 * k, 17 * k]} /><meshStandardMaterial color="#24493b" roughness={0.8} /></mesh></group>}
  </group>;
};

/** morning sky: gradient dome, a low warm sun with glow, soft clouds and a few birds */
export const MorningSky: React.FC = () => { const f = useCurrentFrame();
  const dome = useMemo(() => { const g = new THREE.SphereGeometry(190, 32, 16); const c = new Float32Array(g.attributes.position.count * 3); const top = new THREE.Color("#6fb3ea"), hor = new THREE.Color("#ffe6c4"), x = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 190; x.copy(hor).lerp(top, Math.min(1, Math.max(0, y * 2.2))); c.set([x.r, x.g, x.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; }, []);
  const sun: V3 = [-120, 55, 95];
  return <group>
    <mesh geometry={dome}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    <sprite position={sun} scale={[70, 70, 1]}><spriteMaterial map={softTex()} color="#fff0c8" transparent opacity={0.9} fog={false} depthWrite={false} /></sprite>
    <mesh position={sun}><sphereGeometry args={[6, 16, 12]} /><meshBasicMaterial color="#fffaf0" fog={false} /></mesh>
    {[[-60, 48, -120, 1.4], [30, 58, -140, 1.8], [90, 44, -90, 1.2], [-110, 60, -40, 1.5], [60, 52, 60, 1.3]].map(([x, y, z, k], i) => <group key={i} position={[x + f * 0.03, y, z]} scale={k}>
      {[[0, 0, 0, 9], [8, 1, 2, 7], [-8, 0, 1, 6.5], [3, 4, 0, 6]].map(([a, b, c, r], j) => <mesh key={j} position={[a, b, c]} scale={[1, 0.55, 0.8]}><sphereGeometry args={[r, 10, 8]} /><meshBasicMaterial color="#ffffff" fog={false} transparent opacity={0.92} /></mesh>)}</group>)}
    {Array.from({ length: 7 }, (_, i) => { const x = -30 + ((f * 0.12 + i * 9) % 60), y = 16 + (i % 3) * 1.6 + Math.sin(f / 20 + i) * 0.4, z = -30 - (i % 4) * 3; const fl = Math.sin(f * 0.7 + i) * 0.6;
      return <group key={"b" + i} position={[x, y, z]}>{[1, -1].map((sd) => <mesh key={sd} position={[sd * 0.3, 0, 0]} rotation={[0, 0, sd * fl]}><boxGeometry args={[0.6, 0.06, 0.15]} /><meshBasicMaterial color="#2a2a30" /></mesh>)}</group>; })}
  </group>; };
/** wooden trail sign pointing to the cave */
const TrailSign: React.FC<{ p: V3; rot: number }> = ({ p, rot }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 512; c.height = 160; const x = c.getContext("2d")!;
    x.fillStyle = "#7a4f2a"; x.fillRect(0, 0, 512, 160); x.strokeStyle = "#5b3a1e"; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
    x.fillStyle = "#f6e7c8"; x.font = "bold 54px sans-serif"; x.textAlign = "center"; x.fillText("CAVE ENTRANCE", 256, 72); x.font = "bold 40px sans-serif"; x.fillText("400 m  →", 256, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return <group position={p} rotation={[0, rot, 0]}>
    <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[0.18, 2.4, 0.18]} /><meshStandardMaterial color="#5b3a1e" roughness={0.9} /></mesh>
    <mesh position={[0, 2.2, 0.1]} castShadow><boxGeometry args={[2.0, 0.62, 0.08]} /><meshStandardMaterial color="#7a4f2a" roughness={0.9} /></mesh>
    <mesh position={[0, 2.2, 0.15]}><planeGeometry args={[1.95, 0.6]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
  </group>; };
/** the inside of the cave mouth, looking out at the bright morning */
export const Entrance: React.FC = () => <group>
  <Tunnel len={40} />
  <mesh position={[0, 2, 4.4]}><planeGeometry args={[12, 8]} /><meshBasicMaterial color="#fff3dc" /></mesh>
  <directionalLight position={[0, 4, 14]} intensity={2.2} color="#ffe3bc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
  <pointLight position={[0, 2.5, 2]} intensity={14} distance={10} decay={1.3} color="#ffe6c4" />
</group>;

// ---------------- the stream cavern (after the squeeze) ----------------
// Stream runs along x at z ≈ -3. Bank where he stays: z 0..3. Ledge high on the back-left wall (top at y 3.2).
// Grey daylight patch far up the back-right wall. The squeeze comes in from the left (x ≈ -10).
export const SC = { bank: [0.8, 0, 1.2] as V3, ledgeTop: [-5.6, 3.25, -6.2] as V3, patch: [4.5, 9.0, -8.2] as V3, squeeze: [-10, 0, 0.5] as V3 };
const Ripples: React.FC<{ y: number; w: number; d: number; z: number; col?: string; flow?: number }> = ({ y, w, d, z, col = "#3d7f97", flow = 1 }) => {
  const f = useCurrentFrame();
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(255,255,255,${0.15 + 0.3 * rand(i)})`; x.lineWidth = 2 + 3 * rand(i + 1); x.beginPath(); const yy = rand(i + 2) * 256, xx = rand(i + 3) * 256; x.moveTo(xx, yy); x.quadraticCurveTo(xx + 20, yy + 6, xx + 40 + 30 * rand(i + 4), yy); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 6, d / 6); return t; }, [w, d]);
  tex.offset.set(f * 0.004 * flow, f * 0.0015); 
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, z]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color={col} map={tex} transparent opacity={0.88} roughness={0.12} metalness={0.25} /></mesh>;
};
export const StreamCave: React.FC<{ water?: number; patch?: number; dark?: boolean }> = ({ water, patch = 0, dark }) => <group>
  <Shell p={[0, 3, -3]} s={[13, 11, 9.5]} seed={11} flat={-3} />
  <Floor p={[0, 0, -2]} w={28} d={20} seed={12} amp={0.2} />
  {/* stream bed + flowing water */}
  <Ripples y={water ?? 0.06} w={30} d={water !== undefined && water > 0.3 ? 20 : 2.8} z={water !== undefined && water > 0.3 ? -2 : -3} flow={water !== undefined && water > 0.3 ? 2.5 : 1} col={water !== undefined && water > 0.3 ? "#4f6f5a" : "#3d7f97"} />
  {[[-3, 0.2, -3.9], [2.5, 0.15, -2.2], [6, 0.2, -3.7], [-7, 0.2, -2.4]].map(([x, y, z], i) => <Boulder key={"s" + i} seed={500 + i} p={[x, y, z]} s={0.35} />)}
  {/* the ledge: a shelf of rock up on the back-left wall */}
  <Boulder seed={520} p={[-5.6, 1.6, -7.2]} s={[2.6, 1.7, 1.6]} />
  <mesh position={[-5.6, 3.15, -6.3]} receiveShadow castShadow><boxGeometry args={[3.2, 0.2, 1.3]} /><meshStandardMaterial color="#8a8072" roughness={0.95} /></mesh>
  {[[-8, 1.0, -6.5, 1.4], [-3, 0.8, -7.4, 1.2], [7, 1.2, -6.5, 1.6], [9, 0.6, 1.5, 1.0], [-9, 0.5, 3, 0.9], [4, 0.4, 3.6, 0.6]].map(([x, y, z, s], i) => <Boulder key={"r" + i} seed={530 + i} p={[x, y, z]} s={s} />)}
  <Stalactites n={34} c={[0, 0, -3]} r={9} y={12.5} seed={9} />
  {/* grey daylight patch, far up */}
  {patch > 0 && <><sprite position={SC.patch} scale={[2.2, 2.2, 2.2]}><spriteMaterial map={softTex()} color="#ffffff" transparent opacity={patch} depthWrite={false} /></sprite>
    <sprite position={SC.patch} scale={[6, 6, 6]}><spriteMaterial map={softTex()} color="#cfdbe6" transparent opacity={0.7 * patch} depthWrite={false} /></sprite></>}
  {!dark && <><pointLight position={[0, 6, 5]} intensity={22} distance={22} decay={1.2} color="#9fb7e6" /><pointLight position={[-6, 4, -3]} intensity={10} distance={14} decay={1.2} color="#7fa2d8" /></>}
</group>;
/** bats flapping across, high up */
export const Bats: React.FC<{ n?: number; y?: number; z?: number }> = ({ n = 16, y = 8, z = -6 }) => { const f = useCurrentFrame();
  return <>{Array.from({ length: n }, (_, i) => { const sp = 0.05 + rand(i) * 0.05; const x = ((f * sp + rand(i + 1) * 30) % 30) - 15; const flap = Math.sin(f * 1.5 + i * 2) * 0.9;
    return <group key={i} position={[x, y + rand(i + 2) * 3 + Math.sin((f + i * 20) / 9) * 0.3, z + rand(i + 3) * 5]} rotation={[0, Math.PI / 2, 0]}>
      {[1, -1].map((sd) => <mesh key={sd} position={[0, 0, sd * 0.22]} rotation={[sd * flap, 0, 0]}><planeGeometry args={[0.16, 0.44]} /><meshBasicMaterial color="#0c0c0e" side={THREE.DoubleSide} /></mesh>)}
      <mesh><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#0c0c0e" /></mesh></group>; })}</>; };
/** the squeeze: a low, narrow crawl tunnel along -z (dark, a little blue) */
export const Squeeze: React.FC = () => <group scale={[0.62, 0.42, 1]}><Tunnel len={50} /></group>;

// ---------------- flashback sets ----------------
/** Tham Luang 2018: a flooded chamber, a muddy slope/ledge where the boys waited, brown water */
export const ThaiCave: React.FC<{ divers?: number }> = () => <group>
  <Shell p={[0, 2.5, -3]} s={[12, 8, 9]} seed={41} flat={-2.5} cols={["#6d5d48", "#8f7c62"]} />
  <Floor p={[0, 0, -2]} w={26} d={20} seed={42} amp={0.15} cols={["#6a5a44", "#7f6c54"]} />
  <Boulder seed={600} p={[0, 0.6, -5.4]} s={[6, 1.6, 2.4]} cols={["#7a6a52", "#94816a"]} />
  <mesh position={[0, 1.05, -4.4]} receiveShadow><boxGeometry args={[9, 0.2, 2.6]} /><meshStandardMaterial color="#7d6a50" roughness={1} /></mesh>
  <Ripples y={0.7} w={30} d={9} z={1.5} col="#6b5a3a" flow={0.4} />
</group>;
/** Siffre 1962: a camp in a cave - tent, folding table, lamp, notebook, field telephone */
export const SiffreCamp: React.FC = () => <group>
  <Shell p={[0, 2.5, -3]} s={[12, 8, 9]} seed={51} flat={-2.5} />
  <Floor p={[0, 0, -2]} w={26} d={20} seed={52} amp={0.15} />
  <mesh position={[-3, 1.4, -3]} castShadow receiveShadow rotation={[0, 0.3, 0]}><coneGeometry args={[2.4, 2.8, 4]} /><meshStandardMaterial color="#d9c08a" roughness={0.9} flatShading /></mesh>
  <mesh position={[1.6, 1.1, -1.6]} castShadow receiveShadow><boxGeometry args={[2.2, 0.1, 1.2]} /><meshStandardMaterial color="#8b6a44" /></mesh>
  {[[0.6, -2.1], [2.6, -2.1], [0.6, -1.1], [2.6, -1.1]].map(([x, z], i) => <mesh key={i} position={[x, 0.55, z]}><boxGeometry args={[0.08, 1.1, 0.08]} /><meshStandardMaterial color="#5b4630" /></mesh>)}
  <mesh position={[1.2, 1.2, -1.5]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.6, 0.45]} /><meshStandardMaterial color="#f1e9d6" /></mesh>
  <mesh position={[2.4, 1.3, -1.7]} castShadow><boxGeometry args={[0.45, 0.3, 0.35]} /><meshStandardMaterial color="#2b2b2b" /></mesh>
  <mesh position={[2.1, 1.35, -1.3]}><sphereGeometry args={[0.16, 12, 10]} /><meshBasicMaterial color="#ffd27a" /></mesh>
  <pointLight position={[2.1, 1.6, -1.3]} intensity={30} distance={12} decay={1.4} color="#ffc070" castShadow />
</group>;
/** Chile 2010: a mine tunnel with timber frames, a work lamp, and the drill coming through the roof */
export const Mine: React.FC<{ drill?: number }> = ({ drill = 0 }) => { const f = useCurrentFrame();
  return <group>
    <Tunnel len={40} />
    {[2, -3, -8, -13].map((z) => <group key={z} position={[0, 0, z]}>{[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 2, 0]} castShadow><boxGeometry args={[0.25, 4, 0.25]} /><meshStandardMaterial color="#6b4b2a" roughness={0.9} /></mesh>)}
      <mesh position={[0, 4, 0]} castShadow><boxGeometry args={[4.8, 0.25, 0.25]} /><meshStandardMaterial color="#6b4b2a" roughness={0.9} /></mesh></group>)}
    <pointLight position={[1.5, 3.2, -1]} intensity={22} distance={14} decay={1.3} color="#ffcf8a" />
    {drill > 0 && <group position={[0.4, 5.6 - 2.2 * drill, -5.5]}><mesh rotation={[0, f * 0.6, 0]} castShadow><cylinderGeometry args={[0.28, 0.28, 3, 12]} /><meshStandardMaterial color="#9aa0a8" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, -1.6, 0]} rotation={[0, f * 0.6, 0]}><coneGeometry args={[0.34, 0.5, 8]} /><meshStandardMaterial color="#c9a03a" metalness={0.8} roughness={0.3} /></mesh></group>}
  </group>; };
/** a rescue stretcher (orange) */
export const Stretcher: React.FC<{ p: V3; rot: number }> = ({ p, rot }) => <group position={p} rotation={[0, rot, 0]}>
  <mesh castShadow><boxGeometry args={[1.0, 0.12, 4.0]} /><meshStandardMaterial color="#e8692a" roughness={0.6} /></mesh>
  {[0.5, -0.5].map((x) => <mesh key={x} position={[x, 0.05, 0]} castShadow><boxGeometry args={[0.08, 0.08, 4.8]} /><meshStandardMaterial color="#888" metalness={0.6} /></mesh>)}
</group>;
