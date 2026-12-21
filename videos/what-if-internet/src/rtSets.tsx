// Sets and animals for the owner's "How to Get Rid of the Rat in Your House" Short. Mixamo has no animals, so the rat,
// cat, dog and lion are built here from simple rounded shapes: they walk (legs swing, body bobs), sit, eat (head dips),
// sleep (curled, breathing), and the rat can stand up on its hind legs and point.
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { B, Cyl, Sign } from "./lawSets";
import { Dome } from "./bfSets";

type V3 = [number, number, number];
export type Kind = "rat" | "cat" | "dog" | "lion";
export type Pose = "stand" | "walk" | "sit" | "eat" | "sleep" | "up" | "point";
type Look = { L: number; H: number; Wd: number; leg: number; head: number; body: string; belly: string; ear: "round" | "point" | "flop"; tail: number; snout: number; mane?: string };
const LOOK: Record<Kind, Look> = {
  rat: { L: 0.5, H: 0.24, Wd: 0.26, leg: 0.08, head: 0.15, body: "#7d7369", belly: "#b8aca0", ear: "round", tail: 0.55, snout: 0.09 },
  cat: { L: 0.75, H: 0.32, Wd: 0.3, leg: 0.3, head: 0.21, body: "#e08a3a", belly: "#f6e2c8", ear: "point", tail: 0.6, snout: 0.05 },
  dog: { L: 1.05, H: 0.46, Wd: 0.42, leg: 0.45, head: 0.28, body: "#b9864f", belly: "#f1dcc0", ear: "flop", tail: 0.45, snout: 0.16 },
  lion: { L: 2.3, H: 1.15, Wd: 1.05, leg: 0.62, head: 0.52, body: "#d6a24c", belly: "#efd7a8", ear: "round", tail: 1.3, snout: 0.2, mane: "#b8662a" },
};
const M = (c: string, r = 0.8) => <meshStandardMaterial color={c} roughness={r} />;
/** a cartoon animal; p = where its feet stand; rot = which way it faces (0 = +z) */
export const Critter: React.FC<{ kind: Kind; p: V3; rot?: number; pose?: Pose; k?: number; s?: number; hat?: boolean; glasses?: boolean; tie?: boolean; bow?: boolean }> = ({ kind, p, rot = 0, pose = "stand", k = 1, s = 0, hat, glasses, tie, bow }) => {
  const f = useCurrentFrame() + s; const o = LOOK[kind];
  const walking = pose === "walk"; const ph = f * (kind === "rat" ? 0.9 : kind === "lion" ? 0.32 : 0.5);
  const up = pose === "up" || pose === "point";
  const sleep = pose === "sleep", sit = pose === "sit";
  const bob = walking ? Math.abs(Math.sin(ph)) * o.H * 0.12 : sleep ? Math.sin(f / 14) * o.H * 0.04 : 0;
  const legLen = sleep ? 0.001 : o.leg;
  const bodyY = (sleep ? o.H * 0.45 : legLen + o.H * 0.45) + bob;
  const headDip = pose === "eat" ? 0.35 + 0.25 * Math.abs(Math.sin(f / 5)) : sleep ? 0.2 : 0;
  // body pitch: sitting tilts up at the front, standing up is nearly vertical
  const pitch = up ? -1.25 : sit ? -0.55 : 0;
  const legs: [number, number, number][] = [[1, 1, 0], [-1, 1, Math.PI], [1, -1, Math.PI], [-1, -1, 0]]; // x side, front/back, phase
  return <group position={p} rotation={[0, rot, 0]} scale={k}>
    {/* legs (back legs stay on the ground when sitting or standing up) */}
    {!sleep && legs.map(([sx, fb, pp], i) => { const front = fb > 0; const sw = walking ? 0.55 * Math.sin(ph + pp) : 0; const hide = (up || sit) && front;
      return hide ? null : <group key={i} position={[sx * o.Wd * 0.32, legLen, fb * o.L * 0.32 * (up || sit ? 0.2 : 1)]} rotation={[sw, 0, 0]}>
        <mesh position={[0, -legLen / 2, 0]} castShadow><cylinderGeometry args={[o.Wd * (kind === "lion" ? 0.19 : 0.13), o.Wd * (kind === "lion" ? 0.16 : 0.11), legLen, 8]} />{M(o.body)}</mesh>
        <mesh position={[0, -legLen + 0.02, o.Wd * 0.05]} scale={[1, 0.6, 1.3]}><sphereGeometry args={[o.Wd * 0.14, 8, 6]} />{M(o.belly)}</mesh></group>; })}
    <group position={[0, up ? legLen * 0.6 + o.L * 0.35 : bodyY, up ? 0 : 0]} rotation={[pitch, 0, 0]}>
      {/* body */}
      <mesh castShadow scale={[o.Wd / 2, o.H / 2, o.L / 2]}><sphereGeometry args={[1, 20, 14]} />{M(o.body)}</mesh>
      <mesh position={[0, -o.H * 0.12, o.L * 0.05]} scale={[o.Wd * 0.38, o.H * 0.34, o.L * 0.4]}><sphereGeometry args={[1, 16, 10]} />{M(o.belly)}</mesh>
      {/* raised front paws (up / point) */}
      {up && [1, -1].map((sx) => { const pointing = pose === "point" && sx > 0;
        return <group key={sx} position={[sx * o.Wd * 0.42, o.H * 0.1, o.L * 0.28]} rotation={[pointing ? -1.6 + 0.15 * Math.sin(f / 3) : 0.6, 0, sx * 0.3]}>
          <mesh position={[0, 0, o.L * 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[o.Wd * 0.09, o.Wd * 0.08, o.L * 0.28, 8]} />{M(o.body)}</mesh>
          <mesh position={[0, 0, o.L * 0.3]}><sphereGeometry args={[o.Wd * 0.1, 8, 6]} />{M("#f2b8b8")}</mesh></group>; })}
      {tie && <mesh position={[0, 0, o.L * 0.47]} rotation={[0.2, 0, 0]}><boxGeometry args={[o.Wd * 0.18, o.L * 0.3, 0.01]} />{M("#c8202a", 0.5)}</mesh>}
      {bow && <mesh position={[0, o.H * 0.25, o.L * 0.45]}><torusGeometry args={[o.Wd * 0.2, o.Wd * 0.06, 6, 12]} />{M("#e5484d")}</mesh>}
      {/* tail */}
      {Array.from({ length: 8 }, (_, i) => { const t = i / 7; const wag = (kind === "dog" ? 0.6 : 0.25) * Math.sin(f / (kind === "dog" ? 2.5 : 7) + i * 0.6);
        const tx = Math.sin(wag * t) * o.tail * t, tz = -o.L * 0.48 - o.tail * t * 0.8, ty = (kind === "cat" ? 0.9 : kind === "dog" ? 0.6 : 0.1) * o.tail * t * t;
        return <mesh key={i} position={[tx, ty, tz]}><sphereGeometry args={[o.Wd * (kind === "rat" ? 0.06 : 0.09) * (1 - t * 0.5), 6, 5]} />{M(kind === "rat" ? "#d9a8a0" : o.body)}</mesh>; })}
      {kind === "lion" && <mesh position={[0, 0.9 * o.tail, -o.L * 0.48 - o.tail * 0.8]}><sphereGeometry args={[o.Wd * 0.14, 8, 6]} />{M(o.mane!)}</mesh>}
      {/* head */}
      <group position={[0, o.H * 0.35 - headDip * o.H, o.L * 0.5]} rotation={[headDip + (up ? -pitch : sit ? -pitch * 0.9 : 0), 0, 0]}>
        {o.mane && <mesh position={[0, 0, -o.head * 0.25]} scale={[1.1, 1.1, 0.8]}><sphereGeometry args={[o.head * 1.45, 16, 12]} />{M(o.mane, 0.95)}</mesh>}
        <mesh castShadow><sphereGeometry args={[o.head, 18, 14]} />{M(o.body)}</mesh>
        <mesh position={[0, -o.head * 0.25, o.head * 0.78]} scale={[1, 0.75, 1 + o.snout * 4]}><sphereGeometry args={[o.head * 0.42, 12, 10]} />{M(o.belly)}</mesh>
        <mesh position={[0, -o.head * 0.1, o.head * (0.98 + o.snout * 1.6)]}><sphereGeometry args={[o.head * 0.12, 8, 6]} />{M(kind === "rat" ? "#e88a9a" : "#2a1e1a", 0.4)}</mesh>
        {[1, -1].map((sx) => <group key={sx}>
          <mesh position={[sx * o.head * 0.38, o.head * 0.22, o.head * 0.8]}><sphereGeometry args={[o.head * 0.2, 10, 8]} />{M("#ffffff", 0.3)}</mesh>
          <mesh position={[sx * o.head * 0.38, o.head * 0.22, o.head * (sleep ? 0.9 : 0.97)]} scale={[1, sleep ? 0.2 : 1, 1]}><sphereGeometry args={[o.head * 0.11, 8, 6]} />{M("#111", 0.2)}</mesh>
          {o.ear === "round" && <mesh position={[sx * o.head * 0.62, o.head * 0.78, -o.head * 0.1]} scale={[1, 1, 0.35]}><sphereGeometry args={[o.head * (kind === "rat" ? 0.5 : 0.3), 12, 8]} />{M(kind === "rat" ? "#e8a8b0" : o.body)}</mesh>}
          {o.ear === "point" && <mesh position={[sx * o.head * 0.5, o.head * 0.9, 0]} rotation={[0, 0, -sx * 0.3]}><coneGeometry args={[o.head * 0.3, o.head * 0.6, 4]} />{M(o.body)}</mesh>}
          {o.ear === "flop" && <mesh position={[sx * o.head * 0.85, o.head * 0.2, -o.head * 0.05]} rotation={[0, 0, sx * 0.35]} scale={[0.35, 1, 0.7]}><sphereGeometry args={[o.head * 0.55, 10, 8]} />{M("#7a5530")}</mesh>}
          {(kind === "rat" || kind === "cat") && [0.05, -0.08].map((dy, j) => <mesh key={j} position={[sx * o.head * 0.55, -o.head * 0.2 + dy * o.head, o.head * 1.0]} rotation={[0, 0, sx * (0.15 + j * 0.2)]}><boxGeometry args={[o.head * 0.9, 0.006, 0.006]} />{M("#222")}</mesh>)}
        </group>)}
        {glasses && <group position={[0, o.head * 0.22, o.head * 1.02]}>{[1, -1].map((sx) => <mesh key={sx} position={[sx * o.head * 0.38, 0, 0]}><boxGeometry args={[o.head * 0.42, o.head * 0.26, 0.01]} />{M("#111", 0.2)}</mesh>)}<B p={[0, 0, 0]} s={[o.head * 0.2, o.head * 0.05, 0.01]} c="#111" /></group>}
        {hat && <group position={[0, o.head * 0.95, 0]}><Cyl p={[0, 0.02, 0]} r1={o.head * 0.75} h={0.02} c="#111" /><Cyl p={[0, o.head * 0.35, 0]} r1={o.head * 0.45} h={o.head * 0.7} c="#111" /><Cyl p={[0, o.head * 0.1, 0]} r1={o.head * 0.46} h={o.head * 0.12} c="#c8202a" /></group>}
      </group>
    </group>
    {sleep && <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[o.L * 0.6, 20]} /><meshBasicMaterial color="#000" transparent opacity={0.15} /></mesh>}
  </group>; };

/** a little wooden table with a plate of food (food 0..1 = how much is left) */
export const Table: React.FC<{ p: V3; food?: number; beans?: boolean }> = ({ p, food = 1, beans = true }) => <group position={p}>
  <B p={[0, 1.0, 0]} s={[1.8, 0.08, 1.1]} c="#7a5236" rough={0.6} />{[[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]].map(([x, z]) => <B key={`${x}${z}`} p={[x, 0.5, z]} s={[0.08, 1.0, 0.08]} c="#5a3a22" />)}
  <Cyl p={[-0.35, 1.07, 0]} r1={0.34} h={0.04} c="#f4f1ea" seg={24} />{food > 0.02 && <mesh position={[-0.35, 1.1, 0]} scale={[1, food, 1]}><sphereGeometry args={[0.27, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{M("#e2561c", 0.9)}</mesh>}
  {beans && <><Cyl p={[0.45, 1.07, 0.05]} r1={0.28} h={0.04} c="#f4f1ea" seg={24} />{food > 0.02 && <mesh position={[0.45, 1.1, 0.05]} scale={[1, food, 1]}><sphereGeometry args={[0.22, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />{M("#8a3a1e", 0.9)}</mesh>}</>}
</group>;
/** a rat hole in the back wall, and the board nailed over it */
export const Hole: React.FC<{ p: V3; board?: number }> = ({ p, board = 0 }) => <group position={p}>
  <mesh position={[0, 0.16, 0]}><circleGeometry args={[0.18, 20, 0, Math.PI]} /><meshBasicMaterial color="#111" /></mesh>
  {board > 0 && <group scale={[board, board, 1]}><B p={[0, 0.2, 0.03]} s={[0.6, 0.4, 0.04]} c="#a5764a" />{[-0.22, 0.22].map((x) => <Cyl key={x} p={[x, 0.2, 0.06]} r1={0.02} h={0.02} c="#999" rot={[Math.PI / 2, 0, 0]} />)}</group>}
</group>;
/** wooden patches over every gap (n of them showing), on the back and left walls of Aj's room */
const PATCHES: [V3, number][] = [[[-0.6, 0.35, -5.86], 0], [[1.4, 2.2, -5.86], 0], [[-2.6, 3.4, -5.86], 0], [[4.6, 0.4, -5.86], 0], [[2.6, 4.6, -5.86], 0], [[-4.0, 1.4, -5.86], 0], [[0.2, 5.2, -5.86], 0], [[3.6, 1.6, -5.86], 0]];
export const Patches: React.FC<{ n: number }> = ({ n }) => <>{PATCHES.slice(0, n).map(([p], i) => <B key={i} p={p} s={[0.7, 0.28, 0.04]} r={[0, 0, (i % 3 - 1) * 0.25]} c={i % 2 ? "#a5764a" : "#8a6038"} />)}</>;
/** curtains at the window; left 0..1 = how much the lion has not eaten */
export const Curtains: React.FC<{ p: V3; left?: number }> = ({ p, left = 1 }) => <group position={p}>
  {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 1.3, 0.2 + 1.2 * (1 - left), 0]} scale={[1, Math.max(0.02, left), 1]}><boxGeometry args={[0.9, 2.6, 0.06]} />{M("#7a2a6a", 0.95)}</mesh>)}
  <Cyl p={[0, 1.55, 0]} r1={0.03} h={3.6} c="#333" rot={[0, 0, Math.PI / 2]} />
</group>;
/** the television on a stand; broken shows a cracked screen and sparks */
export const TVSet: React.FC<{ p: V3; rot?: number; broken?: boolean; s?: number }> = ({ p, rot = 0, broken, s = 0 }) => { const f = useCurrentFrame() + s;
  return <group position={p} rotation={[0, rot, broken ? 0.35 : 0]}>
    <B p={[0, 0.5, 0]} s={[1.8, 1.0, 0.6]} c="#3a2a1e" /><B p={[0, 1.6, 0]} s={[1.9, 1.1, 0.1]} c="#111" />
    <B p={[0, 1.6, 0.06]} s={[1.75, 0.95, 0.01]} c={broken ? "#1a1c22" : "#3b6cff"} e={broken ? 0 : 0.6} />
    {broken && [0.2, 0.9, 1.9, 2.6].map((a, i) => <B key={i} p={[0.1 * Math.cos(a), 1.62, 0.07]} s={[0.9, 0.015, 0.01]} r={[0, 0, a]} c="#e8eef6" e={0.5} cast={false} />)}
    {broken && Math.floor(f / 3) % 3 === 0 && <pointLight position={[0.4, 1.9, 0.3]} intensity={6} distance={3} color="#9fd8ff" />}
  </group>; };

// ---------------- outside: the zoo, its truck and the cage ----------------
export const Cage: React.FC<{ p: V3; w?: number; d?: number; h?: number; door?: number; sign?: string }> = ({ p, w = 3.6, d = 3.0, h = 3.8, door = 0, sign }) => <group position={p}>
  <B p={[0, 0.08, 0]} s={[w, 0.16, d]} c="#7a7468" />
  <B p={[0, h, 0]} s={[w + 0.1, 0.12, d + 0.1]} c="#3a3e46" metal={0.5} />
  {Array.from({ length: 11 }, (_, i) => <Cyl key={"f" + i} p={[-w / 2 + (i / 10) * w, h / 2, d / 2]} r1={0.04} h={h} c="#3a3e46" />)}
  {Array.from({ length: 9 }, (_, i) => <group key={"s" + i}><Cyl p={[-w / 2, h / 2, -d / 2 + (i / 8) * d]} r1={0.04} h={h} c="#3a3e46" /><Cyl p={[w / 2, h / 2, -d / 2 + (i / 8) * d]} r1={0.04} h={h} c="#3a3e46" /></group>)}
  <B p={[0, h / 2, -d / 2]} s={[w, h, 0.08]} c="#6a6458" />
  {door > 0 && <group position={[w / 2 - 0.1, 1.5, d / 2 + 0.06]}><B p={[0, 0, 0]} s={[0.3, 0.36, 0.12]} c="#e0a020" metal={0.6} /><mesh position={[0, 0.25, 0]}><torusGeometry args={[0.1, 0.03, 6, 12, Math.PI]} /><meshStandardMaterial color="#c9ced6" metalness={0.8} /></mesh></group>}
  {sign && <Sign p={[0, h + 0.55, d / 2]} w={w * 0.85} h={0.7} text={sign} bg="#f4efe2" fg="#1f5a3a" size={0.5} e={0.2} />}
</group>;
export const ZooTruck: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>
  <B p={[0, 1.6, -1.2]} s={[2.6, 2.4, 4.4]} c="#2f7a3a" /><Sign p={[1.31, 1.8, -1.2]} w={3.6} h={0.8} text="CITY ZOO" bg="#2f7a3a" fg="#ffd23f" r={[0, Math.PI / 2, 0]} size={0.6} e={0.2} />
  <Sign p={[-1.31, 1.8, -1.2]} w={3.6} h={0.8} text="CITY ZOO" bg="#2f7a3a" fg="#ffd23f" r={[0, -Math.PI / 2, 0]} size={0.6} e={0.2} />
  <B p={[0, 1.3, 2.2]} s={[2.5, 1.8, 1.8]} c="#e8e4da" /><B p={[0, 1.7, 3.11]} s={[2.1, 0.8, 0.04]} c="#2a3442" rough={0.15} />
  {[[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.4], [1.2, -2.4]].map(([x, z]) => <Cyl key={`${x}${z}`} p={[x, 0.45, z]} r1={0.45} h={0.35} c="#16171a" rot={[0, 0, Math.PI / 2]} />)}
</group>;
/** the zoo entrance: grass, a path, a big arch with the sign, fences and trees, an enclosure on each side */
export const Zoo: React.FC<{ sign?: string; children?: React.ReactNode }> = ({ sign = "ZOO MANAGER: MR RAT", children }) => {
  const trees = useMemo(() => [[-9, -10], [-12, -4], [10, -9], [13, -3], [-7, -16], [8, -17], [-15, 2], [16, 3]], []);
  return <group>
    <Dome top="#5fa6e6" hor="#dcefff" /><fog attach="fog" args={["#cfe4f4", 60, 220]} />
    <hemisphereLight args={["#ffffff", "#5a7a3a", 1.3]} />
    <directionalLight position={[-20, 30, 20]} intensity={2.6} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0005} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#6fa84a" roughness={1} /></mesh>
    <B p={[0, 0.01, 0]} s={[4, 0.02, 60]} c="#d9c8a0" rough={1} cast={false} />
    {/* the arch */}
    <group position={[0, 0, -4]}>{[-2.6, 2.6].map((x) => <group key={x}><B p={[x, 3, 0]} s={[0.8, 6, 0.8]} c="#7a5236" /><mesh position={[x, 6.3, 0]}><coneGeometry args={[0.7, 0.8, 4]} /><meshStandardMaterial color="#2f7a3a" /></mesh></group>)}
      <B p={[0, 5.4, 0]} s={[6.4, 1.4, 0.4]} c="#2f7a3a" /><Sign p={[0, 5.4, 0.22]} w={6.0} h={1.2} text={sign} bg="#2f7a3a" fg="#ffd23f" size={0.42} e={0.3} /></group>
    {[-1, 1].map((sx) => <group key={sx}>{Array.from({ length: 10 }, (_, i) => <B key={i} p={[sx * (3.4 + i * 1.2), 0.6, -4]} s={[0.1, 1.2, 0.1]} c="#7a5236" />)}<B p={[sx * 8.8, 1.0, -4]} s={[11, 0.1, 0.08]} c="#7a5236" /><B p={[sx * 8.8, 0.5, -4]} s={[11, 0.1, 0.08]} c="#7a5236" /></group>)}
    {trees.map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 1.2, 0]} r1={0.25} h={2.4} c="#5a3a22" /><mesh position={[0, 3.2, 0]}><sphereGeometry args={[1.6, 12, 10]} /><meshStandardMaterial color={i % 2 ? "#2f7a3a" : "#3f8a42"} /></mesh></group>)}
    {children}
  </group>; };
