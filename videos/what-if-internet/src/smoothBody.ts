// A smooth, one-piece 3D cartoon body (the owner's master sheet: long slim limbs that flow into each other, soft
// joints, gloved cartoon hands, chunky rounded shoes). Built once from Aj's skeleton in its rest pose: tapered
// capsules are blended into one surface (smooth union of distance fields), turned into a mesh (surface nets),
// then skinned to the same bones, so every Mixamo movement bends it like a real character.
// Clothes are made the same way: soft garments a little bigger than the body, skinned to the same bones.
import * as THREE from "three";

type V = THREE.Vector3;
export type Cap = { a: string; b: string; ra: number; rb: number; k?: number; from?: number; bone?: string; dy?: number; shape?: boolean; weight?: boolean };
type CapW = { a: V; b: V; ra: number; rb: number; bone: string; shape: boolean; weight: boolean };

// iq's round cone distance
const roundCone = (p: V, a: V, b: V, r1: number, r2: number) => {
  const bax = b.x - a.x, bay = b.y - a.y, baz = b.z - a.z; const l2 = bax * bax + bay * bay + baz * baz; if (l2 < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z) - r1;
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2; const pax = p.x - a.x, pay = p.y - a.y, paz = p.z - a.z;
  const y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y; const x2 = xx * xx + xy * xy + xz * xz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
};
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

// surface nets: a smooth mesh from a distance field on a grid
const surfaceNets = (f: (p: V) => number, min: V, max: V, step: number) => {
  const nx = Math.ceil((max.x - min.x) / step) + 1, ny = Math.ceil((max.y - min.y) / step) + 1, nz = Math.ceil((max.z - min.z) / step) + 1;
  const F = new Float32Array(nx * ny * nz); const p = new THREE.Vector3(); const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { p.set(min.x + i * step, min.y + j * step, min.z + k * step); F[id(i, j, k)] = f(p); }
  const vIdx = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1); const cid = (i: number, j: number, k: number) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos: number[] = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; for (let c = 0; c < 8; c++) { v[c] = F[id(i + C[c][0], j + C[c][1], k + C[c][2])]; if (v[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]);
      sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    vIdx[cid(i, j, k)] = pos.length / 3; pos.push(min.x + (i + sx / n) * step, min.y + (j + sy / n) * step, min.z + (k + sz / n) * step);
  }
  const ind: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) ind.push(a, c, b, a, d, c); else ind.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const s0 = F[id(i, j, k)] < 0, s1 = F[id(i + 1, j, k)] < 0; if (s0 === s1) continue;
    quad(vIdx[cid(i, j - 1, k - 1)], vIdx[cid(i, j, k - 1)], vIdx[cid(i, j, k)], vIdx[cid(i, j - 1, k)], !s0); }
  for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s0 = F[id(i, j, k)] < 0, s1 = F[id(i, j + 1, k)] < 0; if (s0 === s1) continue;
    quad(vIdx[cid(i - 1, j, k - 1)], vIdx[cid(i - 1, j, k)], vIdx[cid(i, j, k)], vIdx[cid(i, j, k - 1)], !s0); }
  for (let k = 0; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s0 = F[id(i, j, k)] < 0, s1 = F[id(i, j, k + 1)] < 0; if (s0 === s1) continue;
    quad(vIdx[cid(i - 1, j - 1, k)], vIdx[cid(i, j - 1, k)], vIdx[cid(i, j, k)], vIdx[cid(i - 1, j, k)], !s0); }
  return { pos, ind };
};

/** build one smooth skinned part from capsules (in the skeleton's rest pose, world space) */
export const buildPart = (caps: Cap[], by: (n: string) => THREE.Object3D[], mat: THREE.Material, step: number, blend: number, cache?: Map<string, THREE.BufferGeometry>, key?: string) => {
  const bone = (n: string) => by("mixamorig" + n)[0] as THREE.Bone | undefined;
  const W = (n: string) => { const b = bone(n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  const cw: CapW[] = [];
  for (const c of caps) { const a = W(c.a), b = W(c.b); if (!a || !b) continue; const d = b.clone().sub(a);
    const A = a.clone().addScaledVector(d, c.from ?? 0), B = a.clone().addScaledVector(d, c.k ?? 1); if (c.dy) { A.y += c.dy; B.y += c.dy; }
    cw.push({ a: A, b: B, ra: c.ra, rb: c.rb, bone: c.bone ?? c.a, shape: c.shape !== false, weight: c.weight !== false }); }
  const names = [...new Set(cw.filter((c) => c.weight).map((c) => c.bone))]; const bones = names.map((n) => bone(n)!).filter(Boolean);
  let geo = key && cache?.get(key);
  if (!geo) {
    const shp = cw.filter((c) => c.shape); const f = (p: V) => { let d = 1e9; for (const c of shp) d = smin(d, roundCone(p, c.a, c.b, c.ra, c.rb), blend); return d; };
    const min = new THREE.Vector3(1e9, 1e9, 1e9), max = new THREE.Vector3(-1e9, -1e9, -1e9);
    for (const c of shp) { const r = Math.max(c.ra, c.rb) + blend + step * 2; for (const q of [c.a, c.b]) { min.min(q.clone().subScalar(r)); max.max(q.clone().addScalar(r)); } }
    const { pos, ind } = surfaceNets(f, min, max, step);
    geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind);
    // normals from the field's slope (smoother than face normals)
    const nrm = new Float32Array(pos.length); const p = new THREE.Vector3(); const e = step * 0.5;
    for (let i = 0; i < pos.length; i += 3) { p.set(pos[i], pos[i + 1], pos[i + 2]);
      const dx = f(p.clone().setX(p.x + e)) - f(p.clone().setX(p.x - e)), dy = f(p.clone().setY(p.y + e)) - f(p.clone().setY(p.y - e)), dz = f(p.clone().setZ(p.z + e)) - f(p.clone().setZ(p.z - e));
      const l = Math.hypot(dx, dy, dz) || 1; nrm[i] = dx / l; nrm[i + 1] = dy / l; nrm[i + 2] = dz / l; }
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
    // skin weights: the two nearest capsules, blended softly across the joint
    const si = new Uint16Array((pos.length / 3) * 4), sw = new Float32Array((pos.length / 3) * 4);
    for (let i = 0, v = 0; i < pos.length; i += 3, v++) { p.set(pos[i], pos[i + 1], pos[i + 2]);
      const best: [number, number][] = []; // [distance, bone index]
      for (const c of cw.filter((q) => q.weight)) { const d = roundCone(p, c.a, c.b, c.ra, c.rb); const bi = names.indexOf(c.bone); const ex = best.find((x) => x[1] === bi); if (ex) ex[0] = Math.min(ex[0], d); else best.push([d, bi]); }
      best.sort((x, y) => x[0] - y[0]); const s = Math.max(blend * 0.6, 0.01);
      const w = best.slice(0, 3).map(([d]) => Math.exp(-(d - best[0][0]) / s)); const tot = w.reduce((a, b) => a + b, 0);
      for (let k = 0; k < 4; k++) { si[v * 4 + k] = k < w.length ? best[k][1] : 0; sw[v * 4 + k] = k < w.length ? w[k] / tot : 0; } }
    geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
    if (key && cache) cache.set(key, geo);
  }
  const m = new THREE.SkinnedMesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  const sk = new THREE.Skeleton(bones); m.bind(sk, new THREE.Matrix4());
  return m;
};
