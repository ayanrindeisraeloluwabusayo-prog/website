// The opening hook (0-49.4 s) and the closing recap with the end card (718.1 s to the end). Old-take seconds.
// Both reuse the chapters' own shots, so the hook works as a trailer and the close as a recap.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { ShotDef } from "../w/stage";
import { Card, Look } from "../w/gn";
import { Specks, box, glow, noInk, textTex, toon } from "../w/kit3d";
import { L3, lerp, sm } from "./sets1";
import { Caption, Counter } from "./overlays";
import { Chapter, S } from "./chapter";
import { C7_SHOTS, MAURO } from "./ch7";
import { C6_SHOTS, POON } from "./ch6";
import { C5_SHOTS, BECK } from "./ch5";
import { C4_SHOTS, JUL } from "./ch4";
import { C3_SHOTS, ANNA } from "./ch3";
import { C1_SHOTS, Flash, TOM } from "./ch1";
import { SHOTS as OK_SHOTS } from "./Okene";
import { COOK } from "./sets2";

export const HOOK = { start: 0, end: 49.4 };
export const CLOSE = { start: 718.1, end: 768.0 };
const CREAM = "#f1ead8", INKC = "#0a0d0d", GOLD = "#ffcc33";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (k: number) => 1 - Math.pow(1 - k, 3);

/** the seven survivors in countdown order, each with the one small thing they kept doing */
const SEVEN: { L: Look; n: number; name: string; verb: string }[] = [
  { L: MAURO, n: 7, name: "MAURO", verb: "WALKING" }, { L: POON, n: 6, name: "POON LIM", verb: "FISHING" }, { L: BECK, n: 5, name: "BECK", verb: "WALKING" },
  { L: JUL, n: 4, name: "JULIANE", verb: "WALKING" }, { L: ANNA, n: 3, name: "ANNA", verb: "BREATHING" }, { L: COOK, n: 2, name: "HARRISON", verb: "BREATHING" }, { L: TOM, n: 1, name: "TSUTOMU", verb: "GETTING UP" },
];
/** a dark stage with all seven in a row. lightAt: seconds into the shot when they light up one by one (null = stay lit) */
const lineup = (o: { lightAt?: number | null; plates?: boolean; push?: boolean } = {}): ShotDef<{ cards: Card[]; spots: THREE.SpotLight[]; dust: Specks }> => ({
  build: () => {
    const root = new THREE.Group(); root.add(box(30, 0.1, 14, toon("#1a1d24"), 0, -0.05, 0)); root.add(box(30, 10, 0.2, toon("#14171d"), 0, 5, -4));
    for (let i = -8; i <= 8; i++) for (let j = 0; j < 6; j++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.03, 6), glow("#3a4a6a", 1)); d.position.set(i * 0.9, 0.6 + j * 0.9, -3.88); root.add(noInk(d)); }
    root.add(new THREE.HemisphereLight("#3a4a6a", "#05060a", 0.5));
    const cards: Card[] = [], spots: THREE.SpotLight[] = [];
    SEVEN.forEach((s, i) => {
      const x = (i - 3) * 1.22; const c = new Card(s.L, 1.72); c.mesh.position.set(x, 0, 0); root.add(c.mesh); cards.push(c);
      const sp = new THREE.SpotLight("#fff2d8", 0, 9, 0.32, 0.5, 1.2); sp.position.set(x, 6, 2); sp.target.position.set(x, 0, 0); root.add(sp, sp.target); spots.push(sp);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), glow("#fff2d8", 0.35)); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.01, 0.1); pool.name = "pool" + i; root.add(noInk(pool));
      if (o.plates) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: textTex("#" + s.n, GOLD, "150px Anton", 512, 170), transparent: true, toneMapped: false })); p.position.set(x, 0.18, 0.55); p.rotation.x = -0.5; root.add(noInk(p)); }
    });
    const dust = new Specks(300, [12, 5, 5], [0, 2.5, 0], "#fff2d8", 2, 0.35); root.add(dust.pts);
    return { root, bg: "#0a0c10", data: { cards, spots, dust } };
  },
  pose: (t, d) => {
    d.dust.update(t, 0.03, 0.3, 5);
    d.cards.forEach((c, i) => {
      const on = o.lightAt == null ? 1 : sm((t - o.lightAt - i * 0.22) / 0.3); d.spots[i].intensity = 30 * on;
      const pool = d.spots[i].parent!.getObjectByName("pool" + i) as THREE.Mesh; pool.visible = on > 0.05; pool.scale.setScalar(Math.max(0.01, on));
      c.set({ expr: on > 0.5 ? (i % 3 === 0 ? "relief" : "neutral") : "neutral", armL: [8, 10], armR: [8, 10], lookY: 0.05, lookX: (i - 3) * -0.08 }, new THREE.Color("#1a1d24").lerp(new THREE.Color("#ffffff"), 0.12 + on * 0.88));
    });
    return o.push ? { pos: L3([0, 1.3, 6.6], [0, 1.2, 5.0], sm(t / 6)), look: [0, 0.95, 0], fov: 46 } : { pos: [lerp(-0.4, 0.4, sm(t / 5)), 1.25, 5.6], look: [0, 0.95, 0], fov: 46 };
  },
});
/** a 7-to-1 countdown board: seven tiles that flip in from the left */
const drawBoard = (g: CanvasRenderingContext2D, t: number) => {
  const W = 1600, H = 900; g.fillStyle = "#0d1016"; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(90,110,150,0.25)"; for (let x = 20; x < W; x += 40) for (let y = 20; y < H; y += 40) g.fillRect(x, y, 3, 3);
  for (let i = 0; i < 7; i++) { const k = ease(Math.min(1, Math.max(0, (t - 0.3 - i * 0.28) / 0.35))); const x = 120 + i * 200, y = 330;
    g.save(); g.translate(x + 80, y + 120); g.scale(1, k); g.fillStyle = i === 6 ? GOLD : CREAM; g.strokeStyle = INKC; g.lineWidth = 8; g.fillRect(-80, -120, 160, 240); g.strokeRect(-80, -120, 160, 240);
    g.fillStyle = INKC; g.font = "150px Anton"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(7 - i), 0, 8); g.restore(); }
};
const board: ShotDef<{ tex: THREE.CanvasTexture; cv: HTMLCanvasElement }> = {
  build: () => { const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 900; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const root = new THREE.Group(); root.add(noInk(new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))); return { root, bg: "#0d1016", data: { tex, cv } }; },
  pose: (t, d) => { drawBoard(d.cv.getContext("2d")!, t); d.tex.needsUpdate = true; return { pos: [0, 0, lerp(10.6, 9.6, sm(t / 7))], look: [0, 0, 0], fov: 46 }; },
};

const pick = (arr: S[], i: number) => arr[i].def;
export const HOOK_SHOTS: S[] = [
  { a: 0.0, b: 7.2, def: pick(C4_SHOTS, 6) }, // a girl falls out of the sky, still in her seat
  { a: 7.2, b: 12.8, def: pick(OK_SHOTS, 12) }, // a cook in the dark at the bottom of the ocean
  { a: 12.8, b: 15.4, def: pick(C3_SHOTS, 7) }, // under the ice
  { a: 15.4, b: 17.6, def: pick(C3_SHOTS, 18) }, // her heart starts again
  { a: 17.6, b: 20.4, def: pick(C5_SHOTS, 1) }, // left for dead on Everest
  { a: 20.4, b: 22.8, def: pick(C5_SHOTS, 11) }, // walks back into camp
  { a: 22.8, b: 25.7, def: pick(C1_SHOTS, 5) }, // one bomb
  { a: 25.7, b: 29.4, def: pick(C1_SHOTS, 14) }, // and another
  { a: 29.4, b: 34.7, def: lineup({ lightAt: 2.3 }) }, // should be dead... made it out
  { a: 34.7, b: 41.8, def: board }, // counting down the seven
  { a: 41.8, b: 49.4, def: pick(C1_SHOTS, 18) }, // number one took more than sixty years to make official
];
const hookOverlays = (T: number) => <>
  <HookTitle T={T} a={0.0} b={2.4} />
  <Counter T={T} a={2.6} b={4.2} until={4.4} from={0} to={10000} unit=" FT" pos="tl" sub="ABOUT 3,000 M" />
  <Caption T={T} a={4.6} b={7.0} text="STILL IN HER SEAT" pos="tl" />
  <Caption T={T} a={7.4} b={12.6} text="TRAPPED ON THE SEA FLOOR" sub="INSIDE A SUNKEN SHIP" pos="tl" />
  <Caption T={T} a={13.0} b={17.4} text="HER HEART STOPPED FOR HOURS" pos="tl" />
  <Caption T={T} a={17.8} b={22.6} text="LEFT FOR DEAD ON EVEREST" pos="tl" />
  <Flash T={T} at={22.85} hold={0.12} decay={0.9} />
  <Caption T={T} a={23.0} b={25.5} text="ONE ATOMIC BOMB" pos="tl" />
  <Flash T={T} at={25.75} hold={0.12} decay={0.9} peak={0.8} />
  <Caption T={T} a={25.9} b={29.2} text="3 DAYS LATER, ANOTHER" pos="tl" />
  <Caption T={T} a={29.6} b={31.6} text="EVERY ONE SHOULD BE DEAD" pos="tl" />
  <Caption T={T} a={31.9} b={34.5} text="EVERY ONE MADE IT OUT" pos="tl" />
  <Caption T={T} a={35.0} b={41.6} text="THE 7 MOST IMPOSSIBLE SURVIVALS" sub="AND HOW EACH PERSON DID IT" pos="bl" />
  <Counter T={T} a={44.0} b={47.0} until={49.2} from={1945} to={2009} unit="" plain pos="tr" sub="64 YEARS TO MAKE IT OFFICIAL" />
</>;
/** the opening headline: lands in the first frames */
const HookTitle: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  if (T > b) return null; const k = ease(interpolate(T, [a, a + 0.35], [0, 1], cl)); const out = interpolate(T, [b - 0.3, b], [1, 0], cl);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 120, opacity: out }}>
    <div style={{ background: CREAM, border: `6px solid ${INKC}`, boxShadow: `14px 14px 0 ${INKC}`, padding: "16px 44px 20px", fontFamily: "Anton, sans-serif", fontSize: 92, color: INKC, transform: `scale(${0.7 + 0.3 * k}) rotate(-2deg)`, opacity: k }}>
      SHE FELL <span style={{ color: "#c0392b" }}>10,000 FT</span> AND LIVED
    </div>
  </AbsoluteFill>;
};
export const Hook: React.FC = () => <Chapter start={HOOK.start} end={HOOK.end} shots={HOOK_SHOTS} wipes={[7.2, 17.6, 29.4, 41.8]} overlays={hookOverlays} />;

// ---- the close: one line per survivor, the lineup, the reminder, the question, and the end card
export const CLOSE_SHOTS: S[] = [
  { a: 718.1, b: 720.1, def: pick(C7_SHOTS, 8) }, // a runner in the sand
  { a: 720.1, b: 722.4, def: pick(C6_SHOTS, 1) }, // a sailor alone on his raft
  { a: 722.4, b: 725.0, def: pick(C5_SHOTS, 11) }, // a doctor who stood up in the snow
  { a: 725.0, b: 727.3, def: pick(C4_SHOTS, 12) }, // a girl following a stream
  { a: 727.3, b: 729.5, def: pick(C3_SHOTS, 18) }, // a heart that started again
  { a: 729.5, b: 731.4, def: pick(OK_SHOTS, 16) }, // a cook in a bubble
  { a: 731.4, b: 734.3, def: pick(C1_SHOTS, 16) }, // a man who got back up twice
  { a: 734.3, b: 743.1, def: lineup({ lightAt: null, plates: true, push: true }) },
  { a: 743.1, b: 750.0, def: pick(OK_SHOTS, 9) }, // sat in the dark at the bottom of the sea
  { a: 750.0, b: 754.6, def: pick(OK_SHOTS, 22) }, // when help came, he took the hand
  { a: 754.6, b: 759.0, def: lineup({ lightAt: null, plates: true }) }, // which one had it hardest?
  { a: 759.0, b: 768.0, def: lineup({ lightAt: null }) }, // end card plays over it
];
const Verbs: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  const words = ["WALKING", "FISHING", "BREATHING", "GETTING UP"]; const times = [a, a + 1.0, a + 1.9, a + 2.9];
  if (T < a - 0.2 || T > a + 5.6) return null; const out = interpolate(T, [a + 5.2, a + 5.6], [1, 0], cl);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 70, opacity: out }}>
    <div style={{ display: "flex", gap: 26 }}>{words.map((w, i) => { const k = ease(interpolate(T, [times[i], times[i] + 0.3], [0, 1], cl));
      return <div key={w} style={{ background: i === 3 ? GOLD : CREAM, border: `6px solid ${INKC}`, boxShadow: `10px 10px 0 ${INKC}`, padding: "10px 28px 14px", fontFamily: "Anton, sans-serif", fontSize: 72, color: INKC, opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(${(i % 2 ? 2 : -2)}deg)` }}>{w}</div>; })}</div>
  </AbsoluteFill>;
};
/** the performed end card: logo lands, the name wipes in, the cursor clicks Subscribe, then the next-episode tease */
const EndCard: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  if (T < a) return null; const t = T - a;
  const bg = interpolate(t, [0, 0.5], [0, 0.82], cl); const logo = ease(interpolate(t, [0.2, 0.7], [0, 1], cl)); const wipe = interpolate(t, [0.7, 1.4], [0, 100], cl);
  const btn = ease(interpolate(t, [1.4, 1.8], [0, 1], cl)); const cx = interpolate(t, [2.0, 2.9], [1500, 1010], { ...cl, easing: (x) => 1 - Math.pow(1 - x, 3) }), cy = interpolate(t, [2.0, 2.9], [980, 742], { ...cl, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const press = t > 3.0 && t < 3.2 ? 0.92 : 1; const done = t > 3.1; const ring = interpolate(t, [3.05, 3.6], [0, 1], cl); const tease = ease(interpolate(t, [3.8, 4.3], [0, 1], cl));
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: `rgba(8,10,14,${bg})` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34, marginTop: -60 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ width: 170, height: 170, borderRadius: 30, background: GOLD, border: `8px solid ${INKC}`, boxShadow: `12px 12px 0 ${INKC}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Anton, sans-serif", fontSize: 120, color: INKC, transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)` }}>IS</div>
        <div style={{ fontFamily: "Anton, sans-serif", fontSize: 120, color: CREAM, WebkitTextStroke: `4px ${INKC}`, clipPath: `inset(0 ${100 - wipe}% 0 0)`, letterSpacing: 2 }}>IMPOSSIBLE SURVIVALS</div>
      </div>
      <div style={{ position: "relative", transform: `scale(${btn * press})`, opacity: btn }}>
        <div style={{ background: done ? "#2a2e36" : "#d9342b", color: "#fff", fontFamily: "Anton, sans-serif", fontSize: 64, padding: "16px 56px 20px", borderRadius: 16, border: `6px solid ${INKC}`, boxShadow: `10px 10px 0 ${INKC}` }}>{done ? "SUBSCRIBED ✓" : "SUBSCRIBE"}</div>
        {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 400 * ring, height: 400 * ring, marginLeft: -200 * ring, marginTop: -200 * ring, borderRadius: "50%", border: `6px solid ${GOLD}`, opacity: 1 - ring }} /> : null}
      </div>
      <div style={{ fontFamily: "Anton, sans-serif", fontSize: 54, color: GOLD, opacity: tease, transform: `translateY(${(1 - tease) * 30}px)` }}>NEXT TIME: THE LUCKIEST ESCAPES IN HISTORY</div>
    </AbsoluteFill>
    {t > 1.9 ? <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${cx},${cy}) scale(${press === 1 ? 2.2 : 1.9})`}><path d="M0 0 L0 34 L9 26 L15 40 L21 37 L15 24 L27 24 Z" fill="#fff" stroke={INKC} strokeWidth={2.5} strokeLinejoin="round" /></g></svg> : null}
  </AbsoluteFill>;
};
const closeOverlays = (T: number) => <>
  <Caption T={T} a={718.2} b={720.0} text="A RUNNER IN THE SAND" pos="bl" />
  <Caption T={T} a={720.2} b={722.3} text="A SAILOR WITH A BENT NAIL" pos="bl" />
  <Caption T={T} a={722.5} b={724.9} text="A DOCTOR WHO STOOD UP IN THE SNOW" pos="bl" />
  <Caption T={T} a={725.1} b={727.2} text="A GIRL FOLLOWING A STREAM" pos="bl" />
  <Caption T={T} a={727.4} b={729.4} text="A HEART THAT STARTED AGAIN" pos="bl" />
  <Caption T={T} a={729.6} b={731.3} text="A COOK IN A BUBBLE" pos="bl" />
  <Caption T={T} a={731.5} b={734.2} text="A MAN WHO GOT BACK UP. TWICE" pos="bl" />
  <Caption T={T} a={734.5} b={736.6} text="NO SUPERPOWERS" pos="bl" />
  <Verbs T={T} a={737.4} />
  <Counter T={T} a={744.5} b={748.0} until={753.0} from={0} to={60} unit=" HOURS" pos="tl" sub="IN THE DARK, ON THE SEA FLOOR" />
  <Caption T={T} a={754.8} b={758.8} text="WHO HAD IT HARDEST?" sub="TELL US IN THE COMMENTS" pos="bl" />
  <EndCard T={T} a={759.0} />
</>;
export const Close: React.FC = () => <Chapter start={CLOSE.start} end={CLOSE.end} shots={CLOSE_SHOTS} wipes={[734.3, 743.1]} overlays={closeOverlays} />;
