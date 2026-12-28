// Episode 2 sample: the start of #7, Ann Hodges (voice C). Shows the upgraded animation: rigged 3D people moved by real
// motion capture inside the graphic-novel sets, plus motion design where it explains something (map, rock card, slow-motion
// replay with the rock's path, bruise diagram, the record stamp). Timed to the voice's sentences.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, Shot, ShotDef } from "../w/stage";
import { mapShot } from "../w/maps";
import { useActorsReady } from "../w/actor";
import { Caption, ChapterCard, Counter } from "../ep1/overlays";
import { CREAM, GOLD, INK, RED, ease, back } from "../w/md";
import { CHARS, CLIPS, TEXS, houseHit, museumCase, roomAwake, roomClose, roomImpact, roomReplay, roomWide, rockTurntable, street } from "./annSets";
import SENTS from "./sample.sents.json";

export const LEAD = 2.2; // the chapter card plays before the voice
const S = (i: number) => SENTS[i].start + LEAD, E = (i: number) => SENTS[i].end + LEAD;
export const ANN_SECONDS = E(11) + 2.2;
export const ANN_FRAMES = Math.round(ANN_SECONDS * FPS);

type Cut = { a: number; b: number; def: ShotDef<any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
const HIT_IN_HOUSE = 2.35; // seconds into the house shot when the fireball hits the roof ("...smashes")
const cuts = (): Cut[] => {
  const c: [number, number, (d: number) => ShotDef<any>][] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
    [0, S(2), roomWide],
    [S(2), S(4), () => mapShot({ region: "alabama", highlight: ["Alabama"], pin: [-86.25, 33.17], dive: 2.4, height: 15,
      labels: [["ALABAMA", -86.75, 32.0, 90], ["GEORGIA", -83.4, 32.6, 80], ["MISSISSIPPI", -89.7, 32.6, 70], ["TENNESSEE", -86.4, 35.75, 72], ["FLORIDA", -82.4, 29.6, 72], ["GULF OF MEXICO", -89.5, 28.9, 64], ["SYLACAUGA", -86.25, 33.5, 44]] })],
    [S(4), S(5), roomClose],
    [S(5), S(5) + 2.75, () => houseHit(HIT_IN_HOUSE)],
    [S(5) + 2.75, S(6), () => roomImpact(0.05)],
    [S(6), S(7), rockTurntable],
    [S(7), S(8), roomReplay],
    [S(8), S(9), roomAwake],
    [S(9), S(10), street],
    [S(10), ANN_SECONDS, museumCase],
  ];
  return c.map(([a, b, f]) => ({ a, b, def: f(b - a) }));
};

const fr = (t: number) => Math.round(t * FPS);
const Chip: React.FC<{ T: number; a: number; b: number; text: string; color?: string; x: number; y: number }> = ({ T, a, b, text, color = GOLD, x, y }) => {
  if (T < a || T > b) return null; const k = ease((T - a) / 0.3); const o = Math.min(1, (b - T) / 0.2);
  return <div style={{ position: "absolute", left: x, top: y, background: color, color: INK, fontFamily: "Anton", fontSize: 40, padding: "6px 22px 10px", border: `5px solid ${INK}`, borderRadius: 12, boxShadow: `8px 8px 0 ${INK}`, opacity: k * o, transform: `translateY(${(1 - k) * 20}px)`, letterSpacing: 2 }}>{text}</div>;
};
/** the bruise diagram: a body outline on a floating card, a purple bruise spreading from the hip */
const Bruise: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  if (T < a || T > b) return null; const t = T - a; const k = ease(t / 0.6); const out = Math.min(1, (b - T) / 0.25); const sp = ease((t - 0.7) / 2.2);
  return <div style={{ position: "absolute", right: 90, top: 150, width: 420, height: 640, perspective: 1200, opacity: k * out }}>
    <div style={{ width: "100%", height: "100%", background: CREAM, border: `6px solid ${INK}`, borderRadius: 26, boxShadow: `0 40px 80px rgba(0,0,0,0.5), 12px 12px 0 ${INK}`, transform: `rotateY(${(1 - k) * -25}deg) scale(${0.85 + 0.15 * back(t / 0.6)})`, overflow: "hidden" }}>
      <div style={{ fontFamily: "Anton", fontSize: 40, color: INK, padding: "16px 26px 0" }}>WHERE IT HIT HER</div>
      <svg viewBox="0 0 200 300" width={400} height={540} style={{ position: "absolute", left: 4, top: 80 }}>
        <defs><radialGradient id="br"><stop offset="0%" stopColor="#5b2a7a" stopOpacity="0.95" /><stop offset="60%" stopColor="#7a3a8a" stopOpacity="0.6" /><stop offset="100%" stopColor="#7a3a8a" stopOpacity="0" /></radialGradient></defs>
        <circle cx="100" cy="34" r="20" fill="#e9dcc8" stroke={INK} strokeWidth="4" />
        <path d="M70 62 Q100 54 130 62 L138 150 Q140 170 132 182 L128 286 L108 286 L102 196 L98 196 L92 286 L72 286 L68 182 Q60 170 62 150 Z" fill="#e9dcc8" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M70 66 L46 150 L56 154 L76 92 M130 66 L154 150 L144 154 L124 92" fill="#e9dcc8" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="128" cy="170" rx={4 + 30 * sp} ry={6 + 46 * sp} fill="url(#br)" />
        <circle cx="150" cy="152" r={2 + 9 * sp} fill="url(#br)" />
        <circle cx="128" cy="168" r={6} fill="none" stroke={RED} strokeWidth="3" opacity={1 - sp} />
      </svg>
      <div style={{ position: "absolute", bottom: 18, left: 26, right: 26, fontFamily: "Anton", fontSize: 30, color: "#5a2a1a", opacity: sp }}>HIP AND HAND · BADLY BRUISED</div>
    </div>
  </div>;
};
/** the record moment: FIRST PERSON EVER lands like a stamp, then the line wipes in */
const Record: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  if (T < a) return null; const t = T - a; const k = Math.min(1, t / 0.25); const s = t < 0.25 ? 2.4 - 1.4 * ease(k) : 1 + 0.03 * Math.exp(-(t - 0.25) * 8) * Math.sin((t - 0.25) * 40);
  const w = ease((t - 0.7) / 0.6); const fade = Math.min(1, Math.max(0, (b - T) / 0.4));
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 110, opacity: fade }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 40% at 50% 78%, rgba(10,13,13,${0.55 * k}), transparent 75%)` }} />
    <div style={{ fontFamily: "Anton", fontSize: 170, color: GOLD, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", textShadow: `12px 12px 0 ${INK}`, transform: `scale(${s}) rotate(-4deg)`, opacity: k, lineHeight: 1 }}>FIRST PERSON EVER</div>
    <div style={{ marginTop: 34, background: CREAM, border: `6px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}`, padding: "12px 40px 16px", fontFamily: "Anton", fontSize: 64, color: INK, clipPath: `inset(0 ${100 - w * 100}% 0 0)` }}>CONFIRMED HIT BY A METEORITE</div>
  </AbsoluteFill>;
};
const Overlays: React.FC<{ T: number }> = ({ T }) => <>
  <ChapterCard T={T} a={0.15} b={LEAD + 0.2} num="#7" title="THE ROCK FROM SPACE" />
  <Caption T={T} a={S(2) + 0.1} b={S(4) - 0.1} text="NOV 30, 1954" pos="tl" />
  <Caption T={T} a={S(3)} b={S(4) - 0.1} text="SYLACAUGA, ALABAMA" pos="br" />
  <Caption T={T} a={S(4) + 0.2} b={S(5) - 0.1} text="ANN HODGES" sub="34 · ASLEEP AT HOME" pos="bl" />
  <Chip T={T} a={S(6) + 0.1} b={S(7) - 0.1} text="THE ROCK" x={90} y={80} color={CREAM} />
  <Caption T={T} a={S(6) + 0.6} b={S(7) - 0.1} text="GRAPEFRUIT SIZE" sub="ABOUT 18 CM LONG" pos="tr" />
  <Counter T={T} a={S(6) + 2.6} b={S(6) + 3.8} until={S(7) - 0.1} from={0} to={3.9} decimals={1} unit=" KG" sub="ABOUT 8.5 POUNDS" pos="br" />
  <Chip T={T} a={S(7) + 0.1} b={S(8) - 0.1} text="REPLAY · SLOW MOTION" x={90} y={80} />
  <Caption T={T} a={S(7) + 3.0} b={S(8) - 0.1} text="1 ROOF  ·  2 RADIO  ·  3 HIP + HAND" pos="bl" />
  <Bruise T={T} a={S(8) + 0.4} b={S(9) - 0.1} />
  <Caption T={T} a={S(9) + 0.3} b={S(10) - 0.1} text="A BALL OF FIRE IN THE SKY" pos="tl" />
  <Chip T={T} a={S(10) + 0.4} b={S(11)} text="METEORITE" x={90} y={80} color={CREAM} />
  <Record T={T} a={S(11) + 0.35} b={ANN_SECONDS - 0.3} />
</>;

export const AnnSample: React.FC = () => {
  const f = useCurrentFrame(); const T = f / FPS; const { height } = useVideoConfig();
  const ok = useActorsReady(CHARS, CLIPS, TEXS);
  const list = React.useMemo(() => (ok ? cuts() : []), [ok]);
  const fade = interpolate(T, [ANN_SECONDS - 0.8, ANN_SECONDS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#05090a" }}>
    {ok && list.map((s, i) => <Sequence key={i} from={fr(s.a)} durationInFrames={Math.max(1, fr(s.b) - fr(s.a))} premountFor={6}><Shot def={s.def} /></Sequence>)}
    <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${height / 1080})`, transformOrigin: "0 0" }}><Overlays T={T} /></AbsoluteFill>
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Sequence from={fr(LEAD)}><Audio src={staticFile("ep2-sample.wav")} /></Sequence>
  </AbsoluteFill>;
};

// check sheet: one frame from each moment worth looking at
import { Freeze } from "remotion";
export const CHECK_T = [1.0, 4.5, 7.6, 10.2, 13.6, 17.2, 18.4, 18.95, 20.0, 22.5, 25.5, 26.6, 28.5, 30.2, 33.0, 35.0, 36.5, 39.5, 42.0, 45.5];
export const AnnCheck: React.FC = () => { const f = useCurrentFrame(); return <Freeze frame={Math.round(CHECK_T[f % CHECK_T.length] * FPS)}><AnnSample /></Freeze>; };
