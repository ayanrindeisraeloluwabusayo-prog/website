// Missed Signs: the 3D road-trip map. US states as thin dark slabs on a night table, lit edges, a glowing red route that
// grows, a small white van driving along it, pins that rise out of the map. Labels are drawn as crisp HTML on top, placed by
// projecting each 3D point with the same camera (so they use our fonts and animate like the rest of the video).
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import GEOJ from "./us-states.json";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CREAM, RED, SANS, TYPE, clamp, inout, ramp } from "../Mix";

// ---------- geography ----------
export const LL: Record<string, [number, number]> = {
  "BLUE POINT, NY": [-73.03, 40.75],
  "NORTH PORT, FL": [-82.24, 27.04],
  "MONUMENT ROCKS, KS": [-100.79, 38.79],
  COLORADO: [-105.6, 39.1],
  "MOAB, UT": [-109.55, 38.57],
  "SALT LAKE CITY": [-111.89, 40.76],
  "JACKSON, WY": [-110.76, 43.48],
  "SPREAD CREEK, WY": [-110.44, 43.77],
  "COLTER BAY, WY": [-110.64, 43.90],
  "ARCHES ENTRANCE, UT": [-109.60, 38.62],
  "YOSEMITE, CA": [-119.54, 37.75],
  "CARLTON RESERVE, FL": [-82.30, 27.16],
};
const K = 0.1, LON0 = -98, LAT0 = 38.5, CL = Math.cos((LAT0 * Math.PI) / 180);
export const P = (lon: number, lat: number, y = 0): [number, number, number] => [(lon - LON0) * CL * K, y, -(lat - LAT0) * K];
export const PL = (name: string, y = 0) => P(LL[name][0], LL[name][1], y);

// the trip as driven (schematic between the known stops)
export const ROUTE = ["BLUE POINT, NY", "MONUMENT ROCKS, KS", "COLORADO", "MOAB, UT", "SALT LAKE CITY", "JACKSON, WY", "SPREAD CREEK, WY"];
const ROUTE_PTS: [number, number][] = [
  [-73.03, 40.75], [-75.5, 40.4], [-80.0, 40.2], [-84.5, 39.6], [-88.5, 39.0], [-93.0, 38.9], [-97.0, 38.8], [-100.79, 38.79],
  [-103.0, 39.0], [-105.6, 39.1], [-107.5, 39.2], [-109.0, 38.9], [-109.55, 38.57],
  [-110.6, 39.6], [-111.89, 40.76], [-111.6, 42.0], [-110.76, 43.48], [-110.44, 43.77],
];
// share of the route at each named stop (for "drive the van to here")
export const curve = new THREE.CatmullRomCurve3(ROUTE_PTS.map(([lo, la]) => new THREE.Vector3(...P(lo, la, 0.075))), false, "catmullrom", 0.3);
const LENS = curve.getLengths(400);
export const uAt = (name: string) => {
  const [lo, la] = LL[name];
  const target = new THREE.Vector3(...P(lo, la, 0.075));
  let best = 0, bd = 1e9;
  for (let i = 0; i <= 400; i++) { const d = curve.getPointAt(i / 400).distanceTo(target); if (d < bd) { bd = d; best = i / 400; } }
  return best;
};
void LENS;
// the drive home, Wyoming to Florida (schematic)
const HOME_PTS: [number, number][] = [[-110.44, 43.77], [-108.0, 42.6], [-104.8, 41.1], [-100.5, 39.4], [-96.5, 37.4], [-93.0, 35.3], [-90.0, 33.4], [-87.0, 31.4], [-84.6, 29.8], [-82.24, 27.04]];
export const homeCurve = new THREE.CatmullRomCurve3(HOME_PTS.map(([lo, la]) => new THREE.Vector3(...P(lo, la, 0.075))), false, "catmullrom", 0.3);

type Geo = { features: { properties: { name: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } }[] };
const GEO = GEOJ as unknown as Geo;

// ---------- camera ----------
// keys: [time, camX, camY, camZ, lookX, lookY, lookZ]
export type CK = [number, number, number, number, number, number, number];
export const camAt = (t: number, ks: CK[]) => {
  if (t <= ks[0][0]) return ks[0].slice(1);
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1];
    if (t <= b[0]) { const k = inout(clamp((t - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); }
  }
  return ks[ks.length - 1].slice(1);
};
const FOV = 34;
const makeCam = (c: number[]) => {
  const cam = new THREE.PerspectiveCamera(FOV, 1920 / 1080, 0.05, 200);
  cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return cam;
};
export const project = (p: [number, number, number], c: number[]) => {
  const v = new THREE.Vector3(...p).project(makeCam(c));
  return { x: (v.x + 1) * 960, y: (1 - v.y) * 540, vis: v.z < 1 };
};
const CamRig: React.FC<{ c: number[] }> = ({ c }) => {
  const { camera } = useThree();
  camera.position.set(c[0], c[1], c[2]);
  camera.lookAt(c[3], c[4], c[5]);
  (camera as THREE.PerspectiveCamera).fov = FOV;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- pieces ----------
const States: React.FC<{ hi: string[]; hiGlow: number }> = ({ hi, hiGlow }) => {
  const built = useMemo(() => {
    return GEO.features.filter((f) => !["Alaska", "Hawaii", "Puerto Rico"].includes(f.properties.name)).map((f) => {
      const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
      const shapes = polys.map((poly) => {
        const s = new THREE.Shape(poly[0].map(([lo, la]) => { const [x, , z] = P(lo, la); return new THREE.Vector2(x, -z); }));
        return s;
      });
      const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.05, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const edges = new THREE.EdgesGeometry(geo, 30);
      return { name: f.properties.name, geo, edges };
    });
  }, []);
  return (
    <group>
      {built.map((s) => {
        const h = hi.includes(s.name);
        return (
          <group key={s.name}>
            <mesh geometry={s.geo}>
              <meshStandardMaterial color={h ? new THREE.Color("#3A2A2A").lerp(new THREE.Color("#5A2420"), hiGlow) : "#2A3442"} roughness={0.85} metalness={0.05} />
            </mesh>
            <lineSegments geometry={s.edges}>
              <lineBasicMaterial color={h ? "#F0B8A8" : "#8C99AA"} transparent opacity={h ? 0.9 : 0.5} />
            </lineSegments>
          </group>
        );
      })}
    </group>
  );
};
const Route: React.FC<{ u: number; cv?: THREE.CatmullRomCurve3; color?: string }> = ({ u, cv = curve, color = "#FF3B2A" }) => {
  const geo = useMemo(() => {
    if (u <= 0.002) return null;
    const n = Math.max(2, Math.round(300 * u));
    const pts = Array.from({ length: n + 1 }, (_, i) => cv.getPointAt((i / n) * u));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.012, 8, false);
  }, [u, cv]);
  if (!geo) return null;
  return <mesh geometry={geo}><meshBasicMaterial color={color} /></mesh>;
};
// a lifted arc between two places (distance lines), drawn as it grows
const Arc: React.FC<{ from: string; to: string; p: number; color?: string }> = ({ from, to, p, color = "#F6F0E2" }) => {
  const geo = useMemo(() => {
    if (p <= 0.01) return null;
    const a = new THREE.Vector3(...PL(from, 0.08)), b = new THREE.Vector3(...PL(to, 0.08));
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += a.distanceTo(b) * 0.35;
    const q = new THREE.QuadraticBezierCurve3(a, mid, b);
    const m = Math.max(2, Math.round(80 * p));
    const pts: THREE.Vector3[] = Array.from({ length: m + 1 }, (_, i) => q.getPoint((i / m) * p));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length, 0.008, 6, false);
  }, [from, to, p]);
  return geo ? <mesh geometry={geo}><meshBasicMaterial color={color} /></mesh> : null;
};
// a small white van built from boxes, facing along the route
export const Van: React.FC<{ u: number; scale?: number; cv?: THREE.CatmullRomCurve3 }> = ({ u, scale = 0.06, cv = curve }) => {
  const p = cv.getPointAt(clamp(u)), d = cv.getTangentAt(clamp(Math.min(u, 0.999)));
  const yaw = Math.atan2(d.x, d.z);
  return (
    <group position={[p.x, p.y + 0.01, p.z]} rotation={[0, yaw, 0]} scale={scale}>
      <mesh position={[0, 0.55, -0.15]}><boxGeometry args={[0.9, 0.8, 1.5]} /><meshStandardMaterial color="#F4F2EC" roughness={0.4} /></mesh>
      <mesh position={[0, 0.4, 0.75]}><boxGeometry args={[0.88, 0.5, 0.5]} /><meshStandardMaterial color="#F4F2EC" roughness={0.4} /></mesh>
      <mesh position={[0, 0.72, 0.56]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.8, 0.36, 0.05]} /><meshStandardMaterial color="#1A2230" roughness={0.1} metalness={0.6} /></mesh>
      {[[-0.46, 0.18, 0.55], [0.46, 0.18, 0.55], [-0.46, 0.18, -0.55], [0.46, 0.18, -0.55]].map((w, i) => (
        <mesh key={i} position={w as [number, number, number]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.12, 16]} /><meshStandardMaterial color="#111" /></mesh>
      ))}
    </group>
  );
};
const Pin: React.FC<{ at: [number, number, number]; p: number; color?: string }> = ({ at, p, color = "#FF3B2A" }) => {
  if (p <= 0) return null;
  const h = 0.22 * p;
  return (
    <group position={at}>
      <mesh position={[0, h / 2 + 0.05, 0]}><cylinderGeometry args={[0.006, 0.006, h, 8]} /><meshBasicMaterial color={color} /></mesh>
      <mesh position={[0, h + 0.07, 0]} scale={p}><sphereGeometry args={[0.028, 20, 20]} /><meshBasicMaterial color={color} /></mesh>
      <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.03 * p, 0.05 * p + 0.06 * (1 - p), 32]} /><meshBasicMaterial color={color} transparent opacity={0.6 * p} /></mesh>
    </group>
  );
};

export type MapPin = { name: string; a: number; label?: string; sub?: string };
export type MapArc = { from: string; to: string; a: number; d?: number; color?: string };
export const Map3D: React.FC<{ t: number; cams: CK[]; route?: [number, number][]; van?: [number, number][]; home?: [number, number][]; vanHome?: [number, number][]; arcs?: MapArc[]; pins?: MapPin[]; hi?: string[]; hiA?: number; dim?: number }> =
  ({ t, cams, route = [], van, home = [], vanHome, arcs = [], pins = [], hi = [], hiA = 0, dim = 0 }) => {
    const c = camAt(t, cams);
    const key = (ks: [number, number][]) => {
      if (!ks.length) return 0;
      if (t <= ks[0][0]) return ks[0][1];
      for (let i = 0; i < ks.length - 1; i++) if (t <= ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * inout(clamp((t - ks[i][0]) / (ks[i + 1][0] - ks[i][0])));
      return ks[ks.length - 1][1];
    };
    const u = key(route), vu = van ? key(van) : -1, hu = key(home), hv = vanHome ? key(vanHome) : -1;
    return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #18202B 0%, #090C11 75%)" }}>
        <ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: FOV, position: [0, 4, 4], near: 0.05, far: 200 }}>
          <CamRig c={c} />
          <fog attach="fog" args={["#0B0F15", 4, 14]} />
          <hemisphereLight args={["#B8C8E0", "#10141A", 1.5]} />
          <directionalLight position={[-3, 6, 4]} intensity={1.6} color="#FFE8D0" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#0C1017" roughness={1} /></mesh>
          <States hi={hi} hiGlow={hiA} />
          <Route u={u} />
          {van && vu >= 0 && <Van u={vu} />}
          <Route u={hu} cv={homeCurve} color="#F6F0E2" />
          {vanHome && hv >= 0 && <Van u={hv} cv={homeCurve} />}
          {arcs.map((r) => <Arc key={r.from + r.to} from={r.from} to={r.to} p={ramp(t, r.a, r.a + (r.d ?? 1.2))} color={r.color} />)}
          {pins.map((p) => <Pin key={p.name} at={PL(p.name, 0)} p={ramp(t, p.a, p.a + 0.5)} />)}
        </ThreeCanvas>
        {/* labels */}
        {pins.map((p) => {
          const q = ramp(t, p.a + 0.15, p.a + 0.6);
          if (q <= 0) return null;
          const s = project(PL(p.name, 0.3), c);
          if (!s.vis) return null;
          return (
            <div key={p.name} style={{ position: "absolute", left: s.x + 18, top: s.y - 34, opacity: q, transform: `translateX(${(1 - q) * -20}px)`, whiteSpace: "nowrap" }}>
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: CREAM, background: "rgba(10,12,16,0.78)", padding: "4px 12px", borderLeft: `4px solid ${RED}` }}>{p.label ?? p.name}</div>
              {p.sub && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: "0.18em", color: "#F0B8A8", marginTop: 6, paddingLeft: 16 }}>{p.sub}</div>}
            </div>
          );
        })}
        {dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />}
      </AbsoluteFill>
    );
  };
