import React from "react";
import { AbsoluteFill, interpolate, random, Easing } from "remotion";

const W = 1920, H = 1080;
type Pt = [number, number];

// ---------------------------------------------------------------- rain on the window (clipped to the glass)
export const Rain: React.FC<{ f: number; window: Pt[] | null; density?: number }> = ({ f, window, density = 1 }) => {
  if (!window) return null;
  const xs = window.map((p) => p[0] * W), ys = window.map((p) => p[1] * H);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const clip = `polygon(${window.map((p) => `${p[0] * 100}% ${p[1] * 100}%`).join(",")})`;
  const n = Math.round(90 * density);
  const streaks = Array.from({ length: n }, (_, i) => {
    const sp = 55 + random(`s${i}`) * 40;                  // px per frame: rain outside, falling past
    const len = 40 + random(`l${i}`) * 70;
    const x = x0 + random(`x${i}`) * (x1 - x0);
    const y = y0 - 100 + (((random(`y${i}`) * (y1 - y0 + 200)) + f * sp) % (y1 - y0 + 200));
    return <div key={i} style={{ position: "absolute", left: x + (y - y0) * 0.08, top: y, width: 1.4, height: len, transform: "rotate(-4.5deg)",
      background: "linear-gradient(rgba(200,220,255,0), rgba(200,220,255,0.35))" }} />;
  });
  const drops = Array.from({ length: Math.round(40 * density) }, (_, i) => {
    // drops on the glass: sit, then run down in little jumps
    const x = x0 + random(`dx${i}`) * (x1 - x0);
    const start = random(`dy${i}`) * (y1 - y0) + y0;
    const run = Math.max(0, ((f + random(`dp${i}`) * 200) % 200) - 120) * (2 + random(`dv${i}`) * 3);
    const r = 2 + random(`dr${i}`) * 3.5;
    return <React.Fragment key={"d" + i}>
      <div style={{ position: "absolute", left: x, top: start + run, width: r * 2, height: r * 2.4, borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.7), rgba(170,200,255,0.25) 50%, rgba(0,0,0,0.15))" }} />
      {run > 0 && <div style={{ position: "absolute", left: x + r - 0.8, top: start, width: 1.6, height: run, background: "rgba(190,210,255,0.18)" }} />}
    </React.Fragment>;
  });
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, clipPath: clip }}>{streaks}{drops}</div>;
};

// ---------------------------------------------------------------- dust in the window light
export const Dust: React.FC<{ f: number; seed: number }> = ({ f, seed }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 50 }, (_, i) => {
      const x = random(`dx${seed}${i}`) * W + Math.sin(f * 0.02 + i) * 30;
      const y = random(`dy${seed}${i}`) * H - f * (0.15 + random(`dv${seed}${i}`) * 0.3);
      const s = 1.5 + random(`ds${seed}${i}`) * 3;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i * 2.3));
      return <div key={i} style={{ position: "absolute", left: x, top: ((y % H) + H) % H, width: s, height: s, borderRadius: "50%",
        background: "rgba(190,210,255,0.55)", opacity: tw * 0.5, filter: "blur(0.6px)" }} />;
    })}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- homography: unit square -> quad (for matrix3d)
function homography(q: Pt[]): string {
  const [p0, p1, p2, p3] = q.map((p) => [p[0] * W, p[1] * H]);
  const S = 100;
  // solve for h mapping (0,0),(S,0),(S,S),(0,S) -> p0..p3
  const src = [[0, 0], [S, 0], [S, S], [0, S]], dst = [p0, p1, p2, p3];
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  // gaussian elimination
  const n = 8; const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / M[c][c]; for (let k2 = c; k2 <= n; k2++) M[r][k2] -= k * M[c][k2]; }
  }
  const h = M.map((r, i) => r[n] / r[i]);
  const [a, b2, c, d, e, f2, g, hh] = h;
  return `matrix3d(${a},${d},0,${g}, ${b2},${e},0,${hh}, 0,0,1,0, ${c},${f2},0,1)`;
}

// cracks on the phone screen that close one by one, tip first, back into the impact point
export const Cracks: React.FC<{ f: number; quad: Pt[]; closeFrom: number; closeTo: number; glintAt: number }> = ({ f, quad, closeFrom, closeTo, glintAt }) => {
  const imp: Pt = [62, 36];
  const lines = Array.from({ length: 16 }, (_, i) => {
    const ang = (i / 16) * Math.PI * 2 + random(`ca${i}`) * 0.3;
    const len = 40 + random(`cl${i}`) * 70;
    const pts: Pt[] = [imp]; let [x, y] = imp;
    const steps = 6;
    for (let k = 1; k <= steps; k++) {
      const a = ang + (random(`cj${i}${k}`) - 0.5) * 0.6;
      x += Math.cos(a) * len / steps; y += Math.sin(a) * len / steps * 2.1;
      pts.push([x, y]);
    }
    return pts;
  });
  const rings = Array.from({ length: 5 }, (_, i) => 6 + i * 6);
  const order = lines.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));
  const per = (closeTo - closeFrom) / lines.length;
  const tint = interpolate(f, [closeFrom, closeTo], [0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glint = interpolate(f, [glintAt, glintAt + 14], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 0, top: 0, width: 100, height: 100, transformOrigin: "0 0", transform: homography(quad) }}>
    <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: "absolute", overflow: "hidden" }}>
      <defs><clipPath id="scr"><rect x={0} y={0} width={100} height={100} rx={4} /></clipPath></defs>
      <g clipPath="url(#scr)">
        <rect x={0} y={0} width={100} height={100} fill={`rgba(120,140,170,${tint * 0.35})`} />
        {lines.map((pts, i) => {
          const rank = order.indexOf(i);
          const k = interpolate(f, [closeFrom + rank * per, closeFrom + (rank + 1.6) * per], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
          let L = 0; for (let j = 1; j < pts.length; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          return <polyline key={i} points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgba(235,245,255,0.85)" strokeWidth={0.55}
            strokeDasharray={L} strokeDashoffset={L * (1 - k)} strokeLinecap="round" />;
        })}
        {rings.map((r, i) => {
          const k = interpolate(f, [closeFrom + (closeTo - closeFrom) * 0.45, closeFrom + (closeTo - closeFrom) * (0.55 + i * 0.08)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <ellipse key={i} cx={imp[0]} cy={imp[1]} rx={r * k} ry={r * 2 * k} fill="none" stroke="rgba(230,240,255,0.5)" strokeWidth={0.35} strokeDasharray="3 2" opacity={k} />;
        })}
        <rect x={glint} y={-20} width={14} height={140} fill="url(#gl)" transform={`rotate(25 ${glint} 50)`} opacity={f > glintAt && f < glintAt + 16 ? 0.9 : 0} />
        <defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.8" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      </g>
    </svg>
  </div>;
};

// glass pieces on the floor fly back up into the screen
export const FlyingShards: React.FC<{ f: number; quad: Pt[]; from: number; to: number }> = ({ f, quad, from, to }) => {
  const cx = quad.reduce((a, p) => a + p[0], 0) / 4 * W, cy = quad.reduce((a, p) => a + p[1], 0) / 4 * H;
  return <>{Array.from({ length: 22 }, (_, i) => {
    const st = from + (to - from) * (i / 22) * 0.9, en = st + 10 + random(`fe${i}`) * 8;
    const k = interpolate(f, [st, en], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
    if (k <= 0 || k >= 1) return null;
    const a = random(`fa${i}`) * Math.PI * 2, d = 160 + random(`fd${i}`) * 300;
    const sx = cx + Math.cos(a) * d, sy = cy + Math.sin(a) * d * 0.55 + 60;
    const x = sx + (cx + (random(`tx${i}`) - 0.5) * 70 - sx) * k, y = sy + (cy + (random(`ty${i}`) - 0.5) * 120 - sy) * k - Math.sin(k * Math.PI) * 60;
    const s = 5 + random(`fs${i}`) * 9;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s * 0.8, clipPath: "polygon(50% 0, 100% 100%, 0 80%)",
      background: "linear-gradient(135deg, rgba(255,255,255,0.95), rgba(160,190,230,0.6))", transform: `rotate(${k * 540 + i * 40}deg)`, opacity: 0.9 * (1 - k * 0.6) }} />;
  })}</>;
};

// ---------------------------------------------------------------- steam that sinks DOWN into the cup
export const Steam: React.FC<{ f: number; at: Pt; width: number }> = ({ f, at, width }) => {
  const cx = at[0] * W, cy = at[1] * H, rw = Math.max(30, width * W);
  return <AbsoluteFill style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 46 }, (_, i) => {
      const period = 60 + random(`sp${i}`) * 40;
      const ph = ((f + random(`so${i}`) * period) % period) / period;   // 0 = high above, 1 = into the tea
      const k = Easing.in(Easing.quad)(ph);
      const y = cy - (1 - k) * (240 + random(`sh${i}`) * 160);
      const x = cx + (random(`sx${i}`) - 0.5) * rw * 2.2 * (1 - k) + Math.sin(ph * 6 + i) * 18 * (1 - k);
      const s = (60 + random(`ss${i}`) * 70) * (0.35 + 0.65 * (1 - k));
      const op = interpolate(ph, [0, 0.25, 0.85, 1], [0, 0.22, 0.18, 0]);
      return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s * 1.3, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(235,240,245,0.9), rgba(235,240,245,0))", opacity: op, filter: "blur(6px)" }} />;
    })}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- drifting fog banks
export const Fog: React.FC<{ f: number; seed: number; light?: boolean }> = ({ f, seed, light }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
    {Array.from({ length: 7 }, (_, i) => {
      const x = random(`fx${seed}${i}`) * W * 1.4 - W * 0.2 + f * (0.4 + random(`fv${seed}${i}`) * 0.8);
      const y = H * (0.35 + random(`fy${seed}${i}`) * 0.5);
      const s = 600 + random(`fs${seed}${i}`) * 700;
      return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 4, width: s, height: s / 2, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(170,180,200,0.55), rgba(170,180,200,0))", opacity: light ? 0.12 : 0.22 }} />;
    })}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- film grain
export const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <svg width={W} height={H}>
      <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={W} height={H} filter="url(#gr)" />
    </svg>
  </AbsoluteFill>
);
