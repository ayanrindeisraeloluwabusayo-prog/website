// The channel's map shot: one engraved-style map per story region (Natural Earth outlines, public domain), a camera that dives in,
// a pin that drops, and an optional dashed route that draws itself. Same look for every chapter.
import * as THREE from "three";
import { ShotDef } from "./stage";
import { cyl, glow, noInk, toon } from "./kit3d";
import REG from "./regions.json";

type Region = keyof typeof REG;
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type MapOpts = {
  region: Region; highlight: string[]; labels: [string, number, number, number?][]; // text, lon, lat, size px
  pin: [number, number]; // where the camera dives to
  route?: [number, number][]; routeFrom?: number; routeTo?: number; // lon/lat points drawn between these seconds
  pins?: [number, number][]; // extra pins (e.g. start and end)
  dive?: number; // seconds for the dive
  height?: number; // final camera height
};
const SIZE = 40;
function project(region: Region) {
  const [L0, B0, L1, B1] = REG[region].bounds as number[];
  const k = Math.cos((((B0 + B1) / 2) * Math.PI) / 180);
  const wDeg = (L1 - L0) * k, hDeg = B1 - B0; const sx = wDeg >= hDeg ? 1 : wDeg / hDeg, sy = wDeg >= hDeg ? hDeg / wDeg : 1;
  const W = SIZE * sx, H = SIZE * sy;
  const u = (lon: number) => (lon - L0) / (L1 - L0), v = (lat: number) => 1 - (lat - B0) / (B1 - B0);
  return { W, H, u, v, xz: (lon: number, lat: number): [number, number] => [(u(lon) - 0.5) * W, (v(lat) - 0.5) * H] };
}
function mapTexture(o: MapOpts) {
  const P = project(o.region); const CW = 2048, CH = Math.round((2048 * P.H) / P.W);
  const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d")!;
  const X = (lon: number) => P.u(lon) * CW, Y = (lat: number) => P.v(lat) * CH;
  g.fillStyle = "#1c4650"; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = "rgba(160,220,215,0.16)"; g.lineWidth = 2; for (let i = 0; i < CH / 24; i++) { g.beginPath(); g.moveTo(0, i * 24); for (let x = 0; x <= CW; x += 64) g.lineTo(x, i * 24 + 5 * Math.sin(x * 0.01 + i)); g.stroke(); }
  for (const ctry of REG[o.region].countries as { name: string; rings: number[][][] }[]) for (const r of ctry.rings) {
    g.beginPath(); r.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath();
    const hi = o.highlight.includes(ctry.name); g.fillStyle = hi ? "#d9c08a" : "#a99c7c"; g.fill(); g.strokeStyle = "#0b0d0d"; g.lineWidth = hi ? 6 : 3; g.stroke();
  }
  g.textAlign = "center";
  for (const [text, lon, lat, size] of o.labels) {
    const sea = /OCEAN|SEA|GULF/.test(text); g.font = `${size ?? 90}px Anton`; g.fillStyle = sea ? "rgba(220,240,236,0.8)" : "#0b0d0d"; g.fillText(text, X(lon), Y(lat));
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const makePin = () => { const pin = new THREE.Group(); pin.add(cyl(0.05, 1.2, toon("#1a1a1a"), 0, 0.6, 0, 8)); const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), glow("#e8572a", 1.6)); h.position.y = 1.3; pin.add(h); return pin; };

export const mapShot = (o: MapOpts): ShotDef<{ pins: THREE.Object3D[]; ring: THREE.Mesh; route?: THREE.Line; n: number; p: [number, number] }> => ({
  build: () => {
    const root = new THREE.Group(); const P = project(o.region);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(P.W, P.H), new THREE.MeshBasicMaterial({ map: mapTexture(o) })); plane.rotation.x = -Math.PI / 2; root.add(noInk(plane));
    const p = P.xz(...o.pin); const pins: THREE.Object3D[] = [];
    for (const q of [o.pin, ...(o.pins ?? [])]) { const pn = makePin(); const [x, z] = P.xz(...q); pn.position.set(x, 0, z); root.add(pn); pins.push(pn); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb35c").multiplyScalar(2), transparent: true })); ring.rotation.x = -Math.PI / 2; ring.position.set(p[0], 0.02, p[1]); root.add(noInk(ring));
    let route: THREE.Line | undefined, n = 0;
    if (o.route) {
      const curve = new THREE.CatmullRomCurve3(o.route.map((q) => { const [x, z] = P.xz(...q); return new THREE.Vector3(x, 0.05, z); }));
      const pts = curve.getPoints(200); n = pts.length;
      route = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: "#ff3a1a", dashSize: 0.25, gapSize: 0.15 }));
      route.computeLineDistances(); root.add(noInk(route));
    }
    root.add(new THREE.HemisphereLight("#ffffff", "#444444", 1.6));
    return { root, bg: "#10272c", data: { pins, ring, route, n, p } };
  },
  pose: (t, d) => {
    const dv = o.dive ?? 2.6; const k = sm(t / dv); const [px, pz] = d.p;
    d.pins.forEach((pn, i) => { const a = sm((t - dv * 0.6 - i * 0.5) / 0.4); pn.scale.setScalar(Math.max(0.001, a)); pn.position.y = 2 * (1 - a); });
    const r = ((t - dv * 0.75) % 1.2) / 1.2; d.ring.scale.setScalar(t > dv * 0.75 ? 1 + 3 * r : 0.001); (d.ring.material as THREE.MeshBasicMaterial).opacity = t > dv * 0.75 ? 1 - r : 0;
    if (d.route) d.route.geometry.setDrawRange(0, Math.floor(d.n * sm((t - (o.routeFrom ?? 0)) / ((o.routeTo ?? 3) - (o.routeFrom ?? 0)))));
    const hgt = o.height ?? 5.5;
    return { pos: [lerp(px + 2, px + 0.6, k), lerp(30, hgt, k), lerp(pz + 14, pz + hgt * 0.76, k)], look: [px, 0, pz], fov: 40, roll: lerp(-8, -2, k) };
  },
});
