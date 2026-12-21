// Sets for the owner's "How to Escape That Friend Who Always Borrows Money" Short: a rainy London street and flat, the
// network provider's shop (SIM registration stuck at 47%), a Tibetan monastery in the snow, a mountain peak above the
// clouds, a bonfire and a sale table.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign, useTex } from "./lawSets";

type V3 = [number, number, number];

/** a sky dome with a two-colour gradient */
export const Dome: React.FC<{ top: string; hor: string; r?: number }> = ({ top, hor, r = 190 }) => {
  const g = useMemo(() => { const g = new THREE.SphereGeometry(r, 32, 16); const c = new Float32Array(g.attributes.position.count * 3);
    const T = new THREE.Color(top), H = new THREE.Color(hor), x = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / r; x.copy(H).lerp(T, Math.min(1, Math.max(0, y * 2.2))); c.set([x.r, x.g, x.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; }, [top, hor, r]);
  return <mesh geometry={g}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} /></mesh>; };

/** falling rain streaks inside a box around c */
export const Rain: React.FC<{ c: V3; w?: number; h?: number; d?: number; n?: number; s?: number }> = ({ c, w = 30, h = 14, d = 16, n = 500, s = 0 }) => {
  const f = useCurrentFrame() + s; const ref = React.useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 3.7) * 9876.54 % 1].map(Math.abs)), [n]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  React.useLayoutEffect(() => { const im = ref.current; if (!im) return;
    seeds.forEach(([a, b, e], i) => { const y = h - ((b * h + f * 0.55) % h); m.makeTranslation(c[0] - w / 2 + a * w, c[1] + y, c[2] - d / 2 + e * d); im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[undefined, undefined, n]}><boxGeometry args={[0.012, 0.45, 0.012]} /><meshBasicMaterial color="#c9d4e2" transparent opacity={0.55} /></instancedMesh>; };

// ---------------- London ----------------
const Terrace: React.FC<{ x: number; c: string; door: string }> = ({ x, c, door }) => <group position={[x, 0, -9]}>
  <B p={[0, 5.5, 0]} s={[6.2, 11, 4]} c={c} rough={0.95} />
  <B p={[0, 11.2, 0]} s={[6.4, 0.4, 4.2]} c="#e9e4da" />
  {[[-1.6, 3.2], [1.6, 3.2], [-1.6, 6.4], [1.6, 6.4], [-1.6, 9.3], [1.6, 9.3]].map(([wx, wy], i) => <group key={i}>
    <B p={[wx, wy, 2.02]} s={[1.5, 1.9, 0.05]} c="#2a3442" rough={0.2} /><B p={[wx, wy, 2.05]} s={[1.7, 0.12, 0.06]} c="#f4f1ea" /><B p={[wx, wy - 1.0, 2.08]} s={[1.8, 0.16, 0.2]} c="#f4f1ea" /></group>)}
  {x % 2 === 0 ? null : null}
  <B p={[0, 1.3, 2.03]} s={[1.3, 2.6, 0.08]} c={door} rough={0.4} /><B p={[0, 2.75, 2.05]} s={[1.7, 0.3, 0.1]} c="#f4f1ea" />
  <B p={[0, 0.12, 2.6]} s={[2.2, 0.24, 1.0]} c="#bdb8ae" />
</group>;
export const DoubleDecker: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 2.5, 0]} s={[10, 4.4, 2.6]} c="#d4202a" rough={0.45} />
  <B p={[0, 4.75, 0]} s={[10, 0.12, 2.65]} c="#b51a22" />
  {[1.6, 3.6].map((y) => <B key={y} p={[0, y, 1.31]} s={[9.2, 0.9, 0.04]} c="#1d2430" rough={0.15} />)}
  {[1.6, 3.6].map((y) => <B key={"b" + y} p={[0, y, -1.31]} s={[9.2, 0.9, 0.04]} c="#1d2430" rough={0.15} />)}
  <B p={[5.01, 3.2, 0]} s={[0.04, 1.6, 2.2]} c="#1d2430" rough={0.15} />
  <B p={[4.9, 4.25, 0]} s={[0.1, 0.5, 1.8]} c="#111" /><Sign p={[5.03, 4.25, 0]} w={1.7} h={0.4} text="LONDON" bg="#111" fg="#ffb020" r={[0, Math.PI / 2, 0]} size={0.7} e={0.4} />
  {[-3.4, 3.4].map((x) => [-1.3, 1.3].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.55, z]} r1={0.55} h={0.3} c="#16171a" rot={[Math.PI / 2, 0, 0]} />))}
</group>;
export const PhoneBox: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.4, 0]} s={[1.1, 2.8, 1.1]} c="#c8202a" rough={0.4} />
  <mesh position={[0, 2.95, 0]}><cylinderGeometry args={[0.62, 0.62, 0.3, 4, 1, false, Math.PI / 4]} /><meshStandardMaterial color="#c8202a" /></mesh>
  {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, i * Math.PI / 2, 0]}><B p={[0, 1.5, 0.56]} s={[0.8, 1.7, 0.03]} c="#2a3442" rough={0.2} />
    <Sign p={[0, 2.55, 0.57]} w={0.86} h={0.18} text="TELEPHONE" bg="#f4f1ea" fg="#222" size={0.7} e={0.2} /></group>)}
</group>;
const Lamp: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cyl p={[0, 2.4, 0]} r1={0.07} h={4.8} c="#1a1c20" /><B p={[0, 4.95, 0]} s={[0.4, 0.5, 0.4]} c="#f2e6b8" e={0.6} /></group>;
/** grey wet London street: terraced houses, a red bus, a phone box, a clock tower far off, drizzle */
export const LondonStreet: React.FC<{ busX?: number; rain?: boolean; s?: number; children?: React.ReactNode }> = ({ busX = -8, rain = true, s = 0, children }) => <group>
  <Dome top="#8e9aab" hor="#cfd5dd" /><fog attach="fog" args={["#c4cbd4", 25, 120]} />
  <hemisphereLight args={["#e4e9f0", "#4a4c52", 1.4]} />
  <directionalLight position={[-20, 30, 20]} intensity={1.3} color="#eef2f8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-bias={-0.0005} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#5d6168" roughness={0.35} metalness={0.2} /></mesh>
  <B p={[0, 0.08, -4]} s={[200, 0.16, 6]} c="#a9a59d" rough={0.6} cast={false} />
  {Array.from({ length: 20 }, (_, i) => <B key={i} p={[-60 + i * 6.4, 0.01, 4]} s={[3, 0.01, 0.15]} c="#f4f1ea" cast={false} />)}
  {[-25, -18.6, -12.2, -5.8, 0.6, 7, 13.4, 19.8].map((x, i) => <Terrace key={x} x={x} c={["#8a4a3a", "#9a5a42", "#7e4436", "#a5674a", "#8a4a3a", "#93533f", "#7a4234", "#9a5a42"][i]} door={["#1e3a6a", "#c8202a", "#1f5a3a", "#111", "#e0a020", "#1e3a6a", "#7a2a6a", "#111"][i]} />)}
  {[-14, -2, 10].map((x) => <Lamp key={x} p={[x, 0.16, -1.4]} />)}
  <PhoneBox p={[4.2, 0.16, -2.2]} />
  <DoubleDecker p={[busX, 0, 4.2]} />
  {/* the clock tower, far off */}
  <group position={[30, 0, -70]}><B p={[0, 22, 0]} s={[6, 44, 6]} c="#c9b48a" rough={0.9} />
    {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, i * Math.PI / 2, 0]}><Cyl p={[0, 36, 3.05]} r1={2.2} h={0.1} c="#f4f1e6" rot={[Math.PI / 2, 0, 0]} e={0.3} />
      <B p={[0, 36.6, 3.15]} s={[0.15, 1.3, 0.05]} c="#111" /><B p={[0.5, 36, 3.15]} s={[1.0, 0.12, 0.05]} c="#111" /></group>)}
    <mesh position={[0, 48, 0]}><coneGeometry args={[4.4, 8, 4]} /><meshStandardMaterial color="#5a5a4a" /></mesh></group>
  {rain && <Rain c={[0, 0, 0]} w={40} h={14} d={20} n={900} s={s} />}
  {children}
</group>;
/** the London flat: grey window with rain, sofa, coffee table with tea and the phone */
export const LondonFlat: React.FC<{ s?: number; phone?: boolean; children?: React.ReactNode }> = ({ s = 0, phone = true, children }) => {
  const f = useCurrentFrame() + s;
  return <group>
    <color attach="background" args={["#2a2e35"]} />
    <hemisphereLight args={["#dfe6ef", "#3a342e", 0.9]} />
    <pointLight position={[-3.2, 3.6, -1.5]} intensity={18} distance={12} color="#ffd9a0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    <directionalLight position={[2, 4, -8]} intensity={0.9} color="#cfd8e6" />
    <B p={[0, -0.05, 0]} s={[12, 0.1, 12]} c="#7a5a40" rough={0.7} />
    <B p={[0, 3, -5]} s={[12, 6, 0.2]} c="#cdd3c8" rough={0.95} /><B p={[-5.5, 3, 0]} s={[0.2, 6, 12]} c="#c4cabf" rough={0.95} />
    {/* window with rain */}
    <B p={[1.8, 3.4, -4.88]} s={[3.2, 2.6, 0.05]} c="#8d99aa" e={0.5} /><B p={[1.8, 3.4, -4.84]} s={[0.1, 2.6, 0.06]} c="#f4f1ea" /><B p={[1.8, 3.4, -4.84]} s={[3.2, 0.1, 0.06]} c="#f4f1ea" />
    {Array.from({ length: 14 }, (_, i) => <B key={i} p={[0.3 + (i * 0.23) % 3.0, 4.6 - ((i * 0.37 + f * 0.04) % 2.5), -4.82]} s={[0.02, 0.25, 0.01]} c="#e6edf6" e={0.6} cast={false} />)}
    <B p={[1.8, 2.0, -4.7]} s={[3.6, 0.12, 0.4]} c="#f4f1ea" />
    {/* rug, sofa, table, lamp, a frame */}
    <B p={[0, 0.01, -0.6]} s={[5, 0.02, 3.4]} c="#6a2f3a" rough={1} cast={false} />
    <group position={[-0.4, 0, -3.2]}><B p={[0, 0.55, 0]} s={[3.4, 0.6, 1.2]} c="#2f4a6a" rough={0.9} /><B p={[0, 1.15, -0.5]} s={[3.4, 1.1, 0.3]} c="#2f4a6a" rough={0.9} />
      {[-1.75, 1.75].map((x) => <B key={x} p={[x, 0.85, 0]} s={[0.3, 0.9, 1.2]} c="#2a4260" rough={0.9} />)}</group>
    <group position={[-0.4, 0, -1.3]}><B p={[0, 0.48, 0]} s={[1.8, 0.08, 0.9]} c="#4a3426" rough={0.5} />{[[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]].map(([x, z]) => <B key={`${x}${z}`} p={[x, 0.24, z]} s={[0.07, 0.48, 0.07]} c="#3a2a1e" />)}
      {phone && <B p={[0.3, 0.53, 0.05]} s={[0.22, 0.02, 0.42]} c="#121318" rough={0.2} />}
      <Cyl p={[-0.4, 0.6, 0]} r1={0.1} h={0.2} c="#f4f1ea" /></group>
    <group position={[-4.4, 0, -3.8]}><Cyl p={[0, 1.6, 0]} r1={0.04} h={3.2} c="#222" /><mesh position={[0, 3.3, 0]}><coneGeometry args={[0.45, 0.5, 16, 1, true]} /><meshStandardMaterial color="#f2e2c0" emissive="#ffd9a0" emissiveIntensity={0.7} side={THREE.DoubleSide} /></mesh></group>
    <B p={[-2.0, 3.6, -4.88]} s={[1.2, 0.9, 0.05]} c="#e0a020" /><B p={[-2.0, 3.6, -4.85]} s={[1.0, 0.7, 0.03]} c="#5f86c8" />
    {children}
  </group>; };

// ---------------- the network provider's shop ----------------
const Progress: React.FC<{ p: V3; r?: V3; pct: number; ring?: boolean }> = ({ p, r, pct, ring }) => {
  const t = useTex(512, 320, (x) => { x.fillStyle = "#f4f6fa"; x.fillRect(0, 0, 512, 320); x.fillStyle = "#1f8a4a"; x.fillRect(0, 0, 512, 56);
    x.fillStyle = "#fff"; x.font = "800 30px Poppins, sans-serif"; x.textAlign = "left"; x.fillText("MYNET  SIM REGISTRATION", 20, 39);
    x.fillStyle = "#1c2230"; x.font = "700 34px Poppins, sans-serif"; x.fillText("Registering new number…", 24, 130);
    x.fillStyle = "#dfe3ea"; x.fillRect(24, 170, 464, 48); x.fillStyle = "#2fb37a"; x.fillRect(24, 170, 464 * pct / 100, 48);
    x.fillStyle = "#1c2230"; x.font = "800 44px Poppins, sans-serif"; x.fillText(`${Math.round(pct)}%`, 24, 280); }, [Math.round(pct)]);
  return <group position={p} rotation={r ?? [0, 0, 0]}>
    <B p={[0, 0, -0.04]} s={[1.5, 1.0, 0.06]} c="#16171a" /><mesh position={[0, 0, 0.0]}><planeGeometry args={[1.4, 0.875]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
    <B p={[0, -0.62, -0.1]} s={[0.12, 0.3, 0.08]} c="#16171a" /><B p={[0, -0.78, -0.1]} s={[0.5, 0.04, 0.3]} c="#16171a" />
    {ring && null}
  </group>; };
export const SimCard: React.FC<{ p: V3; k?: number; r?: V3 }> = ({ p, k = 1, r }) => <group position={p} rotation={r ?? [0, 0, 0]} scale={k}>
  <B p={[0, 0, 0]} s={[0.85, 0.54, 0.03]} c="#f4f6fa" rough={0.4} /><B p={[-0.18, 0, 0.02]} s={[0.26, 0.22, 0.01]} c="#e8c45a" metal={0.7} rough={0.3} />
  <Sign p={[0.18, 0.12, 0.02]} w={0.4} h={0.12} text="MYNET" bg="#f4f6fa" fg="#1f8a4a" size={0.8} e={0.1} />
</group>;
/** counter at z -1.8; attendant stands at [0.9, 0, -3.0], customer at [0.4, 0, -0.2] */
export const NetShop: React.FC<{ pct?: number; children?: React.ReactNode }> = ({ pct = 47, children }) => <group>
  <color attach="background" args={["#1d2a24"]} />
  <hemisphereLight args={["#f4fbff", "#3a4a40", 1.2]} />
  <pointLight position={[0, 5, 1]} intensity={30} distance={20} decay={1.3} color="#f4fbff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  <B p={[0, -0.05, 0]} s={[14, 0.1, 12]} c="#dcdfe2" rough={0.35} />
  <B p={[0, 3, -5]} s={[14, 6, 0.2]} c="#1f8a4a" /><B p={[-6.5, 3, 0]} s={[0.2, 6, 12]} c="#e9efe9" />
  <Sign p={[0, 4.8, -4.88]} w={8} h={1.1} text="MYNET · SIM REGISTRATION" bg="#1f8a4a" fg="#ffd23f" size={0.5} e={0.4} />
  <Sign p={[-3.6, 2.8, -4.88]} w={2.4} h={3.0} text="NEW SIM!" bg="#ffd23f" fg="#1f8a4a" size={0.28} e={0.2} />
  <Sign p={[3.8, 2.8, -4.88]} w={2.4} h={3.0} text="FAST DATA" bg="#f4f6fa" fg="#1f8a4a" size={0.24} e={0.2} />
  {/* counter */}
  <B p={[0.4, 0.6, -1.8]} s={[5.4, 1.2, 1.0]} c="#f4f6fa" rough={0.4} /><B p={[0.4, 1.24, -1.8]} s={[5.6, 0.08, 1.2]} c="#2fb37a" />
  <Sign p={[0.4, 0.6, -1.29]} w={3.6} h={0.5} text="CUSTOMER CARE" bg="#f4f6fa" fg="#1f8a4a" size={0.6} e={0.1} />
  <Progress p={[1.9, 1.95, -1.95]} r={[0, -0.55, 0]} pct={pct} />
  {/* SIM stand */}
  <group position={[-1.6, 1.3, -1.9]}>{Array.from({ length: 6 }, (_, i) => <SimCard key={i} p={[(i % 3) * 0.5 - 0.5, 0.35 + Math.floor(i / 3) * 0.4, 0]} k={0.5} r={[-0.2, 0, 0]} />)}</group>
  {/* queue posts and chairs */}
  {[-4, -2.4].map((x) => <group key={x} position={[x, 0, 1.2]}><Cyl p={[0, 0.5, 0]} r1={0.05} h={1} c="#c9ced6" /><Cyl p={[0, 0.02, 0]} r1={0.22} h={0.04} c="#c9ced6" /></group>)}
  <B p={[-3.2, 0.92, 1.2]} s={[1.6, 0.06, 0.04]} c="#c8202a" cast={false} />
  {[3.4, 4.4, 5.4].map((x) => <group key={x} position={[x, 0, 1.6]}><B p={[0, 0.5, 0]} s={[0.8, 0.08, 0.8]} c="#2f4a6a" /><B p={[0, 0.9, -0.36]} s={[0.8, 0.8, 0.08]} c="#2f4a6a" /></group>)}
  {children}
</group>;

// ---------------- Tibet ----------------
const PrayerFlags: React.FC<{ a: V3; b: V3; n?: number }> = ({ a, b, n = 14 }) => { const f = useCurrentFrame(); const C = ["#1e6bb8", "#f4f6fa", "#c8202a", "#1f8a4a", "#f4c20d"];
  return <group>{Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; const sag = -Math.sin(t * Math.PI) * 0.9;
    const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag, a[2] + (b[2] - a[2]) * t];
    return <mesh key={i} position={[p[0], p[1] - 0.3, p[2]]} rotation={[0.25 * Math.sin(f / 6 + i), Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, 0.1 * Math.sin(f / 5 + i * 1.3)]}><planeGeometry args={[0.45, 0.55]} /><meshStandardMaterial color={C[i % 5]} side={THREE.DoubleSide} /></mesh>; })}</group>; };
const Peak: React.FC<{ p: V3; h: number; w?: number; c?: string }> = ({ p, h, w = 0.7, c = "#7d7f8a" }) => <group position={p}>
  <mesh position={[0, h / 2, 0]}><coneGeometry args={[h * w, h, 7]} /><meshStandardMaterial color={c} flatShading /></mesh>
  <mesh position={[0, h * 0.8, 0]}><coneGeometry args={[h * w * 0.4, h * 0.42, 7]} /><meshStandardMaterial color="#f6f8fb" flatShading /></mesh></group>;
export const Temple: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => <group position={p} scale={k}>
  <B p={[0, 2.5, 0]} s={[12, 5, 6]} c="#f2eee4" rough={0.95} />
  <B p={[0, 6.2, 0]} s={[10, 2.4, 5]} c="#8c2a1e" rough={0.9} />
  <B p={[0, 7.55, 0]} s={[11, 0.3, 5.8]} c="#e0a020" metal={0.5} rough={0.4} />
  <mesh position={[0, 8.6, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[5.4, 2.0, 4]} /><meshStandardMaterial color="#e0a020" metalness={0.5} roughness={0.35} /></mesh>
  <Cyl p={[0, 10.2, 0]} r1={0.25} r2={0.05} h={1.6} c="#e0a020" />
  {[-4, -1.3, 1.3, 4].map((x) => <B key={x} p={[x, 2.8, 3.02]} s={[0.9, 1.4, 0.05]} c="#2a1a12" />)}
  <B p={[0, 1.4, 3.02]} s={[1.8, 2.8, 0.06]} c="#8c2a1e" /><B p={[0, 1.4, 3.06]} s={[0.1, 2.7, 0.02]} c="#e0a020" />
  {[-5.4, 5.4].map((x) => <Cyl key={x} p={[x, 2.5, 3.1]} r1={0.3} h={5} c="#8c2a1e" />)}
</group>;
/** the monastery courtyard: stone floor, steps down at the front (z > 3), the temple behind, prayer flags, snowy peaks.
 *  tod: 0 = morning, 1 = noon, 2 = night (for the time-lapse); mist adds morning fog */
export const Monastery: React.FC<{ tod?: number; mist?: boolean; children?: React.ReactNode }> = ({ tod = 0.5, mist, children }) => {
  const night = Math.max(0, Math.min(1, tod - 1)); const day = 1 - night;
  const top = new THREE.Color("#4f8fd6").lerp(new THREE.Color("#0b1230"), night).getStyle(), hor = new THREE.Color(mist ? "#e8e2da" : "#dbe8f4").lerp(new THREE.Color("#2a2f50"), night).getStyle();
  return <group>
    <Dome top={top} hor={hor} />{mist ? <fog attach="fog" args={["#e8e2da", 12, 90]} /> : <fog attach="fog" args={[hor, 60, 260]} />}
    <hemisphereLight args={["#ffffff", "#6a6470", 0.4 + 1.0 * day]} />
    <directionalLight position={[-30 + 60 * Math.min(1, tod), 30, 20]} intensity={0.3 + 2.6 * day} color={tod < 0.3 ? "#ffd2a0" : "#ffffff"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-bias={-0.0005} />
    {night > 0.3 && <pointLight position={[0, 3, 0]} intensity={12 * night} distance={14} color="#ffb060" />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]}><planeGeometry args={[500, 500]} /><meshStandardMaterial color="#eef1f5" roughness={1} /></mesh>
    {/* courtyard platform and steps */}
    <B p={[0, -3.05, -4]} s={[24, 6, 20]} c="#a8a296" rough={0.95} />
    {Array.from({ length: 10 }, (_, i) => <B key={i} p={[0, -0.3 - i * 0.6, 6.4 + i * 0.7]} s={[5, 0.6, 0.7]} c="#9a9488" rough={0.95} />)}
    {Array.from({ length: 6 }, (_, i) => Array.from({ length: 5 }, (_, j) => <B key={`${i}${j}`} p={[-10 + i * 4, 0.005, -12 + j * 4]} s={[3.9, 0.01, 3.9]} c={(i + j) % 2 ? "#b4ad9f" : "#aaa395"} cast={false} />))}
    <Temple p={[0, 0, -11]} />
    {[-9, 9].map((x) => <Cyl key={x} p={[x, 4, -2]} r1={0.12} h={8} c="#5a3a22" />)}
    <PrayerFlags a={[-9, 7.8, -2]} b={[0, 9, -8]} /><PrayerFlags a={[9, 7.8, -2]} b={[0, 9, -8]} /><PrayerFlags a={[-9, 7.8, -2]} b={[9, 7.8, -2]} n={20} />
    {[[-60, -110, 70], [-10, -140, 90], [50, -120, 75], [100, -90, 60], [-110, -80, 55], [130, -40, 45], [-140, -20, 50]].map(([x, z, h], i) => <Peak key={i} p={[x, -6, z]} h={h} />)}
    {children}
  </group>; };
/** a lone summit above a sea of cloud; Aj stands at the origin */
export const Summit: React.FC<{ s?: number; children?: React.ReactNode }> = ({ s = 0, children }) => { const f = useCurrentFrame() + s;
  const clouds = useMemo(() => Array.from({ length: 70 }, (_, i) => { const a = i * 2.39996, r = 8 + (i % 17) * 5.5; return [Math.cos(a) * r, -9 - (i % 3), Math.sin(a) * r, 4 + (i % 5) * 1.6] as [number, number, number, number]; }), []);
  return <group>
    <Dome top="#3d7dd0" hor="#ffd9a8" /><fog attach="fog" args={["#ffe2bd", 60, 220]} />
    <hemisphereLight args={["#fff4e0", "#8090b0", 1.2]} />
    <directionalLight position={[-30, 14, -40]} intensity={2.8} color="#ffcf8a" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
    <mesh position={[0, -11, 0]}><coneGeometry args={[9, 22, 8]} /><meshStandardMaterial color="#7d7f8a" flatShading /></mesh>
    <mesh position={[0, -1.2, 0]}><coneGeometry args={[2.4, 2.8, 8]} /><meshStandardMaterial color="#f6f8fb" flatShading /></mesh>
    <Cyl p={[0, -0.05, 0]} r1={1.1} r2={1.3} h={0.1} c="#eef1f5" />
    {clouds.map(([x, y, z, r], i) => <mesh key={i} position={[x + 0.6 * Math.sin((f + i * 30) / 90), y, z]} scale={[1.6, 0.45, 1.2]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color="#fbf6ef" roughness={1} /></mesh>)}
    {[[-40, -60, 30], [35, -80, 40], [80, -30, 26], [-90, -20, 34]].map(([x, z, h], i) => <Peak key={i} p={[x, -12, z]} h={h} />)}
    {children}
  </group>; };
/** a bonfire: logs, flickering flames, warm light */
export const Bonfire: React.FC<{ p: V3; s?: number; k?: number }> = ({ p, s = 0, k = 1 }) => { const f = useCurrentFrame() + s;
  return <group position={p} scale={k}>
    {[0, 1, 2, 3].map((i) => <Cyl key={i} p={[0, 0.15, 0]} r1={0.12} h={1.4} c="#4a2a16" rot={[Math.PI / 2, i * 0.8, 0.2]} />)}
    {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, fl = 0.75 + 0.25 * Math.sin(f * 0.7 + i * 2.1);
      return <mesh key={i} position={[Math.cos(a) * 0.22, 0.4 + 0.35 * fl, Math.sin(a) * 0.22]} scale={[1, fl, 1]}><coneGeometry args={[0.24, 1.1, 8]} /><meshBasicMaterial color={i % 2 ? "#ffb020" : "#ff6a1a"} transparent opacity={0.9} toneMapped={false} /></mesh>; })}
    <mesh position={[0, 0.7 + 0.1 * Math.sin(f * 0.9), 0]}><coneGeometry args={[0.16, 0.9, 8]} /><meshBasicMaterial color="#fff2b0" toneMapped={false} /></mesh>
    <pointLight position={[0, 1.2, 0]} intensity={30 + 8 * Math.sin(f * 0.8)} distance={9} color="#ff9a40" />
  </group>; };
/** things thrown on the fire, drawn as simple objects */
export const Thing: React.FC<{ kind: "cash" | "laptop" | "heart" | "phone"; p: V3; r?: V3; k?: number }> = ({ kind, p, r, k = 1 }) => <group position={p} rotation={r ?? [0, 0, 0]} scale={k}>
  {kind === "cash" && [0, 1, 2].map((i) => <B key={i} p={[0, i * 0.04, 0]} s={[0.7, 0.03, 0.34]} c="#2f9a5a" />)}
  {kind === "laptop" && <><B p={[0, 0, 0]} s={[0.8, 0.04, 0.55]} c="#b8bec8" metal={0.6} /><B p={[0, 0.28, -0.27]} s={[0.8, 0.55, 0.03]} c="#b8bec8" metal={0.6} /><B p={[0, 0.28, -0.25]} s={[0.7, 0.45, 0.01]} c="#5f86c8" e={0.5} /></>}
  {kind === "heart" && <><B p={[0, 0, 0]} s={[0.6, 0.75, 0.05]} c="#e0a020" /><Sign p={[0, 0, 0.03]} w={0.48} h={0.62} text="♥" bg="#f4d8dc" fg="#d52b4e" size={0.7} e={0.2} /></>}
  {kind === "phone" && <><B p={[0, 0, 0]} s={[0.3, 0.6, 0.04]} c="#16171a" /><B p={[0, 0, 0.025]} s={[0.26, 0.52, 0.01]} c="#9fd8ff" e={0.6} /></>}
</group>;

// ---------------- the sale table ----------------
export const SaleTable: React.FC<{ p: V3; tv?: boolean; prices?: string[] }> = ({ p, tv = true, prices = ["£40", "£15", "£5"] }) => <group position={p}>
  <B p={[0, 0.8, 0]} s={[3.4, 0.1, 1.2]} c="#8a6a4a" />{[[-1.6, -0.5], [1.6, -0.5], [-1.6, 0.5], [1.6, 0.5]].map(([x, z]) => <B key={`${x}${z}`} p={[x, 0.4, z]} s={[0.08, 0.8, 0.08]} c="#5a4030" />)}
  {tv && <group position={[-0.8, 1.35, 0]}><B p={[0, 0, 0]} s={[1.2, 0.8, 0.12]} c="#16171a" /><B p={[0, 0, 0.065]} s={[1.08, 0.68, 0.01]} c="#2a3442" rough={0.15} /><B p={[0, -0.45, 0]} s={[0.4, 0.1, 0.3]} c="#16171a" /></group>}
  <group position={[0.5, 1.15, 0]}><B p={[0, 0, 0]} s={[0.4, 0.6, 0.4]} c="#2a2c30" /><Cyl p={[0, 0.08, 0.21]} r1={0.13} h={0.02} c="#555" rot={[Math.PI / 2, 0, 0]} /></group>
  <group position={[1.2, 0.85, 0.2]}><Cyl p={[0, 0.02, 0]} r1={0.25} h={0.04} c="#e0a020" /><Cyl p={[0, 0.4, 0]} r1={0.03} h={0.8} c="#e0a020" /><mesh position={[0, 0.85, 0]}><coneGeometry args={[0.25, 0.3, 12, 1, true]} /><meshStandardMaterial color="#f4f1ea" side={THREE.DoubleSide} /></mesh></group>
  {[[-0.8, 1.9], [0.5, 1.6], [1.2, 1.9]].map(([x, y], i) => <Sign key={i} p={[x, y, 0.3]} w={0.6} h={0.28} text={prices[i]} bg="#ffd23f" fg="#111" size={0.7} e={0.3} />)}
  <group position={[2.4, 0, 0.3]}><Cyl p={[0, 0.8, 0]} r1={0.05} h={1.6} c="#5a4030" /><Sign p={[0, 1.8, 0.03]} w={1.6} h={0.8} text="SALE" bg="#c8202a" fg="#fff" size={0.6} e={0.3} /></group>
</group>;
