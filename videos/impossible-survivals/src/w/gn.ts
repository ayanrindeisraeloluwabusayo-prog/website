// Graphic-novel people, drawn on a canvas and shown as flat cards inside the 3D sets (our own characters, drawn in code).
// Thin ink, flat colours, the side away from the light cross-hatched, a warm or cold rim light on the lit edge.
// Canvas 600 x 1000 design units, feet at y = 980, head centre at (300, 150). Angles in degrees: 0 = hanging down,
// positive = swung out to that side / up.
import * as THREE from "three";
import { NOINK } from "./ink";

export type Expr = "neutral" | "worried" | "yawn" | "scream" | "grim" | "relief" | "shut" | "terror";
export type Look = { skin: string; hair: string; shirt: string; shorts: string; rim: string; light: -1 | 1; hairStyle?: "short" | "cap" | "helmet" | "long" | "scarf" | "wrap" | "hood" | "bald"; cap?: string; suit?: boolean;
  bib?: string; straps?: string; vest?: string; dress?: boolean; glasses?: boolean; frost?: boolean; stumpR?: boolean; beard?: boolean; bandage?: boolean };
export type Pose = {
  expr: Expr; lookX?: number; lookY?: number; tilt?: number; lean?: number;
  armL: [number, number]; armR: [number, number]; legL?: [number, number]; legR?: [number, number];
  bust?: boolean; // head and shoulders only (in the water)
};
export const HARRISON: Look = { skin: "#7a4a33", hair: "#0e0e0e", shirt: "#cfd3cf", shorts: "#2a3346", rim: "#ffb35c", light: -1 };
export const INKC = "#0a0d0d";

type P = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const dark = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); };

let hatchCache: CanvasPattern | null = null;
const hatch = (ctx: CanvasRenderingContext2D) => {
  if (hatchCache) return hatchCache;
  const c = document.createElement("canvas"); c.width = c.height = 12; const g = c.getContext("2d")!;
  g.strokeStyle = "rgba(8,6,6,0.85)"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-2, 14); g.lineTo(14, -2); g.moveTo(-2, 2); g.lineTo(2, -2); g.moveTo(10, 14); g.lineTo(14, 10); g.stroke();
  hatchCache = ctx.createPattern(c, "repeat"); return hatchCache!;
};

/** fill a shape, shade the half away from the light (darker tone + hatching), add the rim light, then ink it */
function part(ctx: CanvasRenderingContext2D, path: Path2D, fill: string, L: Look, cx: number, shadeFrom = 0.15, ink = 4.5, rimPath?: Path2D) {
  ctx.fillStyle = fill; ctx.fill(path);
  ctx.save(); ctx.clip(path);
  const s = L.light === -1 ? 1 : -1; // shadow side: +x if the light comes from the left
  ctx.beginPath(); ctx.rect(s > 0 ? cx + shadeFrom * 60 : cx - shadeFrom * 60 - 2000, -2000, 2000, 4000);
  ctx.fillStyle = dark(fill, 0.62); ctx.fill(); ctx.fillStyle = hatch(ctx); ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  if (rimPath) { ctx.save(); ctx.clip(path); ctx.strokeStyle = L.rim; ctx.lineWidth = 9; ctx.stroke(rimPath); ctx.restore(); }
  ctx.strokeStyle = INKC; ctx.lineWidth = ink; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(path);
}
const capsule = (a: P, b: P, w0: number, w1 = w0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const p = new Path2D(); const ang = Math.atan2(dy, dx);
  p.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); p.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
  p.arc(b[0], b[1], w1 / 2, ang + Math.PI / 2, ang - Math.PI / 2, true); p.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2);
  p.arc(a[0], a[1], w0 / 2, ang - Math.PI / 2, ang + Math.PI / 2, true); p.closePath(); return p;
};
const limb = (o: P, len: number, deg: number, side: number): P => [o[0] + Math.sin(rad(deg)) * len * side, o[1] + Math.cos(rad(deg)) * len];

function head(ctx: CanvasRenderingContext2D, L: Look, p: Pose) {
  const lx = (p.lookX ?? 0) * 7, ly = (p.lookY ?? 0) * 6;
  const face = new Path2D("M-62 -30 Q-66 -104 0 -108 Q66 -104 62 -30 L58 34 Q48 92 0 102 Q-48 92 -58 34 Z");
  const ears = new Path2D("M-62 -8 q-18 4 -12 28 q5 14 15 10 Z M62 -8 q18 4 12 28 q-5 14 -15 10 Z");
  const rim = new Path2D(L.light === -1 ? "M-62 -30 L-58 34 Q-48 92 0 102" : "M62 -30 L58 34 Q48 92 0 102");
  if (L.hairStyle === "long") { const back = new Path2D("M-78 -40 Q-90 -128 0 -130 Q90 -128 78 -40 L92 150 Q60 176 0 160 Q-60 176 -92 150 Z"); part(ctx, back, L.hair, L, 0, 0.2); }
  if (L.hairStyle === "scarf" || L.hairStyle === "wrap" || L.hairStyle === "hood") { const back = new Path2D("M-84 -30 Q-92 -140 0 -142 Q92 -140 84 -30 L90 110 Q50 150 0 146 Q-50 150 -90 110 Z"); part(ctx, back, L.cap ?? "#3a4a7a", L, 0, 0.2); }
  if (L.hairStyle !== "scarf" && L.hairStyle !== "wrap" && L.hairStyle !== "hood") part(ctx, ears, dark(L.skin, 0.9), L, 0, 0.3);
  part(ctx, face, L.skin, L, 0, 0.12, 4.5, rim);
  // hair
  ctx.fillStyle = L.hair; ctx.strokeStyle = INKC; ctx.lineWidth = 4;
  if (L.hairStyle === "scarf" || L.hairStyle === "wrap") { const band = new Path2D("M-68 -28 Q-72 -124 0 -126 Q72 -124 68 -28 Q40 -72 0 -74 Q-40 -72 -68 -28 Z"); part(ctx, band, L.cap ?? "#3a4a7a", L, 0, 0.2); }
  if (L.hairStyle === "hood") { ctx.save(); ctx.strokeStyle = INKC; ctx.lineWidth = 34; ctx.stroke(face); ctx.strokeStyle = "#d9d2c2"; ctx.lineWidth = 26; ctx.stroke(face); ctx.restore(); }
  if (L.frost) { // raw red skin around blotchy black frostbite on the nose and cheeks
    const blobs = (pts: number[][], c: string) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y, r]) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }); ctx.fill(); };
    blobs([[-2, 4, 16], [-2, 26, 18], [-42, 30, 20], [-30, 42, 14], [42, 28, 19], [30, 42, 14], [-50, 14, 12], [50, 12, 12]], "rgba(170,50,50,0.45)");
    blobs([[-1, -4, 7], [-2, 8, 9], [-2, 22, 12], [3, 30, 8], [-44, 30, 9], [-36, 38, 7], [-48, 22, 6], [-30, 28, 5], [44, 28, 9], [36, 37, 7], [49, 20, 6], [31, 25, 5]], "rgba(34,16,24,0.86)");
  }
  if (L.beard) { const b = new Path2D("M-56 34 Q-48 100 0 108 Q48 100 56 34 Q40 76 0 80 Q-40 76 -56 34 Z"); ctx.fillStyle = L.hair; ctx.fill(b); ctx.lineWidth = 3; ctx.stroke(b); }
  if (L.hairStyle !== "helmet" && L.hairStyle !== "scarf" && L.hairStyle !== "wrap" && L.hairStyle !== "hood" && L.hairStyle !== "bald") { const hair = new Path2D(L.hairStyle === "cap" ? "M-66 -40 Q-70 -118 0 -120 Q70 -118 66 -40 Q40 -58 0 -60 Q-40 -58 -66 -40 Z" : "M-64 -34 Q-70 -116 0 -118 Q70 -116 64 -34 Q56 -70 26 -80 Q-4 -68 -34 -82 Q-60 -66 -64 -34 Z");
  ctx.fill(hair); ctx.stroke(hair); }
  if (L.hairStyle === "helmet") {
    const hd = new Path2D("M-96 -10 Q-104 -150 0 -154 Q104 -150 96 -10 L88 70 Q60 124 0 128 Q-60 124 -88 70 Z");
    ctx.fillStyle = "#e0b02a"; ctx.fill(hd); ctx.save(); ctx.clip(hd); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(L.light === -1 ? 10 : -200, -200, 200, 400); ctx.restore(); ctx.lineWidth = 5; ctx.stroke(hd);
    const fp = new Path2D("M-58 -56 Q0 -70 58 -56 L54 40 Q0 58 -54 40 Z"); ctx.fillStyle = L.skin; ctx.fill(fp); ctx.fillStyle = "rgba(150,210,220,0.25)"; ctx.fill(fp); ctx.lineWidth = 6; ctx.strokeStyle = "#2a2a2a"; ctx.stroke(fp);
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -44); ctx.lineTo(-20, -48); ctx.stroke();
    ctx.fillStyle = "#3a3a3a"; ctx.beginPath(); ctx.arc(L.light === -1 ? -92 : 92, 20, 14, 0, 7); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.stroke();
  }
  if (L.bandage) { // white wraps round the head, a patch on one cheek
    ctx.save(); ctx.lineCap = "butt"; for (const [y0, y1, w] of [[-70, -54, 22], [-46, -62, 18]]) { ctx.strokeStyle = INKC; ctx.lineWidth = w + 6; ctx.beginPath(); ctx.moveTo(-74, y0); ctx.quadraticCurveTo(0, y1 - 22, 74, y1); ctx.stroke(); ctx.strokeStyle = "#f4f1e8"; ctx.lineWidth = w; ctx.stroke(); }
    ctx.fillStyle = "#f4f1e8"; ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.fillRect(28, 14, 30, 24); ctx.strokeRect(28, 14, 30, 24); ctx.fillStyle = "rgba(170,60,50,0.35)"; ctx.beginPath(); ctx.arc(-40, 30, 14, 0, 7); ctx.fill(); ctx.restore();
  }
  if (L.hairStyle === "cap") { ctx.fillStyle = L.cap ?? "#fff"; ctx.fill(new Path2D("M-66 -40 Q-70 -118 0 -120 Q70 -118 66 -40 Z")); ctx.stroke(new Path2D("M-66 -40 Q-70 -118 0 -120 Q70 -118 66 -40 Z")); }
  ctx.lineCap = "round";
  const e = p.expr;
  // brows
  ctx.lineWidth = 6; ctx.beginPath();
  if (e === "terror") { ctx.lineWidth = 7; ctx.moveTo(-50, -38); ctx.quadraticCurveTo(-30, -44, -12, -62); ctx.moveTo(50, -38); ctx.quadraticCurveTo(30, -44, 12, -62); }
  else if (e === "worried" || e === "scream") { ctx.moveTo(-46, -30); ctx.lineTo(-14, -42); ctx.moveTo(46, -30); ctx.lineTo(14, -42); }
  else if (e === "grim") { ctx.moveTo(-46, -42); ctx.lineTo(-12, -32); ctx.moveTo(46, -42); ctx.lineTo(12, -32); }
  else { ctx.moveTo(-46, -36); ctx.quadraticCurveTo(-30, -44, -12, -38); ctx.moveTo(46, -36); ctx.quadraticCurveTo(30, -44, 12, -38); }
  ctx.stroke();
  // eyes
  const shut = e === "yawn" || e === "shut";
  const big = e === "terror" ? 1.25 : e === "scream" ? 1.35 : e === "worried" ? 1.1 : 1; const tall = e === "terror" ? 1.9 : 1;
  for (const s of [-1, 1]) {
    const x = s * 30;
    if (shut) { ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x - 15, -14); ctx.quadraticCurveTo(x, -6, x + 15, -14); ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(x, -14, 16 * big, 9 * big * tall, 0, 0, Math.PI * 2); ctx.fillStyle = "#efeadc"; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + lx, -14 + ly, 5.5 * (e === "scream" ? 0.8 : e === "terror" ? 0.55 : 1), 0, Math.PI * 2); ctx.fillStyle = INKC; ctx.fill();
    if (e === "terror") continue;
    ctx.beginPath(); ctx.arc(x + lx + 1.8, -16 + ly, 1.8, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
  }
  // nose
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L.light === -1 ? 4 : -4, -6); ctx.quadraticCurveTo(-8, 26, -4, 34); ctx.quadraticCurveTo(4, 40, 14, 32); ctx.stroke();
  // mouth
  ctx.lineWidth = 4.5; ctx.beginPath();
  if (e === "yawn") { ctx.ellipse(0, 64, 13, 20, 0, 0, Math.PI * 2); ctx.fillStyle = "#3a1412"; ctx.fill(); ctx.stroke(); }
  else if (e === "scream") { ctx.ellipse(0, 66, 18, 24, 0, 0, Math.PI * 2); ctx.fillStyle = "#3a1412"; ctx.fill(); ctx.stroke(); }
  else if (e === "terror") { ctx.moveTo(-26, 50); ctx.quadraticCurveTo(0, 40, 26, 50); ctx.quadraticCurveTo(30, 96, 0, 100); ctx.quadraticCurveTo(-30, 96, -26, 50); ctx.fillStyle = "#2a0c0a"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, 51); ctx.quadraticCurveTo(0, 44, 20, 51); ctx.lineTo(18, 57); ctx.quadraticCurveTo(0, 51, -18, 57); ctx.closePath(); ctx.fillStyle = "#efeadc"; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); }
  else if (e === "worried") { ctx.moveTo(-20, 66); ctx.quadraticCurveTo(0, 56, 20, 66); ctx.stroke(); }
  else if (e === "grim") { ctx.moveTo(-22, 62); ctx.lineTo(22, 62); ctx.stroke(); }
  else if (e === "relief") { ctx.moveTo(-22, 58); ctx.quadraticCurveTo(0, 74, 22, 58); ctx.stroke(); }
  else { ctx.moveTo(-18, 62); ctx.quadraticCurveTo(0, 66, 18, 62); ctx.stroke(); }
  if (e === "terror") { ctx.fillStyle = "#cfe6ff"; ctx.lineWidth = 2.5; for (const d0 of ["M50 -66 q8 14 0 22 q-8 -8 0 -22 z", "M-56 -50 q7 12 0 19 q-7 -7 0 -19 z", "M58 8 q6 10 0 16 q-6 -6 0 -16 z"]) { const d = new Path2D(d0); ctx.fill(d); ctx.stroke(d); }
    ctx.strokeStyle = "rgba(10,13,13,0.55)"; ctx.lineWidth = 3; ctx.beginPath(); for (const sx of [-1, 1]) { ctx.moveTo(sx * 44, 8); ctx.quadraticCurveTo(sx * 30, 16, sx * 16, 8); } ctx.stroke(); ctx.strokeStyle = INKC; }
  if (e === "worried" || e === "scream" || e === "grim") { ctx.fillStyle = "#e9b26a"; ctx.lineWidth = 2.5; const d = new Path2D("M50 -60 q7 12 0 19 q-7 -7 0 -19 z"); ctx.fill(d); ctx.stroke(d); }
}

function headExtras(ctx: CanvasRenderingContext2D, L: Look) {
  if (L.glasses) { ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-30, -14, 21, 0, 7); ctx.moveTo(51, -14); ctx.arc(30, -14, 21, 0, 7); ctx.moveTo(-9, -16); ctx.lineTo(9, -16); ctx.moveTo(-51, -18); ctx.lineTo(-62, -22); ctx.moveTo(51, -18); ctx.lineTo(62, -22); ctx.stroke(); }
  if (L.hairStyle === "wrap") { const veil = new Path2D("M-66 8 Q0 -2 66 8 L62 60 Q46 106 0 112 Q-46 106 -62 60 Z"); part(ctx, veil, L.cap ?? "#3a4a7a", L, 0, 0.2); }
}
/** draw one character in one pose onto a fresh canvas */
export function drawPerson(L: Look, p: Pose, cw = 600, ch = 1000): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const ctx = c.getContext("2d")!;
  ctx.translate(cw / 2, 0);
  ctx.translate(0, 980); ctx.rotate(rad(p.lean ?? 0)); ctx.translate(0, -980);
  const sh: P[] = [[-78, 300], [78, 300]], hip: P[] = [[-42, 600], [42, 600]];
  const arm = (i: 0 | 1, a: [number, number]) => {
    const side = i === 0 ? -1 : 1; const o = sh[i];
    const el = limb(o, 165, a[0], side); const hand = limb(el, 150, a[0] + a[1], side);
    part(ctx, capsule(o, el, 52, 44), L.shirt, L, el[0], -0.2);
    if (L.stumpR && i === 1) { // a bandaged stump where the right hand was
      const end: P = [el[0] + (hand[0] - el[0]) * 0.62, el[1] + (hand[1] - el[1]) * 0.62], mid: P = [el[0] + (hand[0] - el[0]) * 0.3, el[1] + (hand[1] - el[1]) * 0.3];
      part(ctx, capsule(el, mid, 36, 34), L.skin, L, el[0], -0.2); part(ctx, capsule(mid, end, 40, 40), "#f2efe6", L, end[0], 0.1); return;
    }
    part(ctx, capsule(el, hand, 36, 30), L.skin, L, hand[0], -0.2);
    const hp = new Path2D(); hp.arc(hand[0], hand[1], 22, 0, Math.PI * 2); part(ctx, hp, L.skin, L, hand[0], 0.1);
  };
  const leg = (i: 0 | 1, a: [number, number]) => {
    const side = i === 0 ? -1 : 1; const o = hip[i];
    const kn = limb(o, 190, a[0], side); const ft = limb(kn, 180, a[0] - a[1], side);
    part(ctx, capsule(kn, ft, 40, 34), L.skin, L, ft[0], -0.2);
    part(ctx, capsule(o, kn, 64, 56), L.shorts, L, kn[0], -0.2);
    const foot = new Path2D(); foot.ellipse(ft[0] + side * 14, ft[1] + 8, 34, 15, 0, 0, Math.PI * 2); part(ctx, foot, "#1b1b1b", L, ft[0], 0);
  };
  if (!p.bust) { leg(0, p.legL ?? [4, 0]); leg(1, p.legR ?? [4, 0]); }
  // arms behind the body if they hang, drawn first; raised arms are drawn after the torso
  const front: (0 | 1)[] = [];
  ([0, 1] as const).forEach((i) => { const a = i === 0 ? p.armL : p.armR; if (Math.abs(a[0]) > 100) front.push(i); else arm(i, a); });
  const torso = new Path2D("M-96 290 Q0 262 96 290 L84 610 Q0 628 -84 610 Z");
  part(ctx, torso, L.shirt, L, 0, 0.1, 4.5, new Path2D(L.light === -1 ? "M-96 290 L-84 610" : "M96 290 L84 610"));
  ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, 282); ctx.quadraticCurveTo(0, 316, 34, 282); ctx.stroke(); // collar
  ctx.beginPath(); ctx.moveTo(-20, 420); ctx.quadraticCurveTo(-6, 470, -24, 520); ctx.moveTo(30, 380); ctx.quadraticCurveTo(40, 430, 26, 470); ctx.stroke(); // folds
  if (L.vest) { part(ctx, new Path2D("M-92 300 Q-50 286 -22 300 L-30 560 Q-60 572 -86 560 Z"), L.vest, L, -50, 0.1); part(ctx, new Path2D("M92 300 Q50 286 22 300 L30 560 Q60 572 86 560 Z"), L.vest, L, 50, 0.1);
    ctx.strokeStyle = INKC; ctx.lineWidth = 3; for (const y of [380, 460]) { ctx.beginPath(); ctx.moveTo(-88, y); ctx.lineTo(88, y); ctx.stroke(); } }
  if (L.straps) { for (const sx of [-1, 1]) part(ctx, new Path2D(`M${sx * 58} 292 L${sx * 80} 292 L${sx * 70} 520 L${sx * 50} 520 Z`), L.straps, L, sx * 60, 0.3); }
  if (L.bib) { const b = new Path2D("M-50 400 L50 400 L48 486 L-48 486 Z"); part(ctx, b, "#f4f1ea", L, 0, 0.6, 3.5); ctx.fillStyle = INKC; ctx.font = "bold 52px Anton, sans-serif"; ctx.textAlign = "center"; ctx.fillText(L.bib, 0, 466); }
  if (L.dress && !p.bust) part(ctx, new Path2D("M-86 560 L86 560 L120 770 Q0 790 -120 770 Z"), L.shorts, L, 0, 0.1);
  else if (!p.bust) part(ctx, new Path2D("M-86 590 L86 590 L88 640 L-88 640 Z"), L.shorts, L, 0, 0.1);
  const neck = capsule([0, 222], [0, 292], 50, 56); part(ctx, neck, L.skin, L, 0, 0.1);
  front.forEach((i) => arm(i, i === 0 ? p.armL : p.armR));
  ctx.save(); ctx.translate(0, 150); ctx.rotate(rad(p.tilt ?? 0)); head(ctx, L, p); headExtras(ctx, L); ctx.restore();
  return c;
}

const texCache = new Map<string, THREE.CanvasTexture>();
export function personTexture(L: Look, p: Pose): THREE.CanvasTexture {
  const key = JSON.stringify([L, p]);
  let t = texCache.get(key);
  if (!t) { t = new THREE.CanvasTexture(drawPerson(L, p)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); }
  return t;
}

/** a flat card in the 3D world: height in metres, feet at the card's origin. Lit only by `tint` (so it matches the scene mood). */
export class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial;
  constructor(public L: Look, h = 1.8) {
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: true, fog: true });
    const g = new THREE.PlaneGeometry(h * 0.6, h); g.translate(0, h * 0.5 - h * 0.02, 0);
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 2;
  }
  set(p: Pose, tint: THREE.ColorRepresentation = "#ffffff") { this.mat.map = personTexture(this.L, p); this.mat.color.set(tint); this.mat.needsUpdate = true; }
}
