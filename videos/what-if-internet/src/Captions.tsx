// Two-tier captions from the style study: a big outlined hook typed word by word (yellow "What if", white rest, key words in
// scene green), then small yellow phrase captions at chest height for the rest of the video.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { WORDS } from "./speech";
import { FONT } from "./cards";

const W = WORDS;
const big: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontStyle: "italic", lineHeight: 0.98, letterSpacing: -1, textAlign: "center",
  paintOrder: "stroke fill", WebkitTextStroke: "22px #0b0b10", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.35))" } as React.CSSProperties;

/** Big hook lines. lines: arrays of word indices; colour per line. */
export const BigWords: React.FC<{ lines: { idx: number[]; color: string; top: number; size: number }[]; until: number; always?: boolean }> = ({ lines, until, always }) => {
  const f = useCurrentFrame();
  if (f >= until) return null;
  return <>{lines.map((l, i) => (
    <div key={i} style={{ ...big, position: "absolute", left: 30, right: 30, top: l.top, fontSize: l.size, color: l.color }}>
      {l.idx.map((k) => { const on = always || f >= W[k].at - 1; const s = interpolate(f, [W[k].at - 1, W[k].at + 4], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <span key={k} style={{ display: "inline-block", opacity: on ? 1 : 0, transform: `scale(${always ? 1 : s})`, marginRight: 22 }}>{W[k].w}</span>; })}
    </div>))}</>;
};

/** Phrases: break the script into chunks of up to 5 words at punctuation. */
const PHRASES: { a: number; b: number }[] = (() => {
  const out: { a: number; b: number }[] = []; let a = 0;
  for (let i = 0; i < W.length; i++) {
    const end = /[.,?!:;"…]$|\.\.\.$/.test(W[i].w) || i - a >= 4 || (i + 1 < W.length && W[i + 1].p !== W[i].p);
    if (end) { out.push({ a, b: i }); a = i + 1; }
  }
  return out;
})();

export const Phrases: React.FC<{ from: number; to: number; top?: number }> = ({ from, to, top = 1180 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const ph = PHRASES.find((p, i) => f >= W[p.a].at - 2 && (i + 1 >= PHRASES.length || f < W[PHRASES[i + 1].a].at - 2));
  if (!ph) return null;
  const text = W.slice(ph.a, ph.b + 1).map((x) => x.w).join(" ");
  const k = interpolate(f, [W[ph.a].at - 2, W[ph.a].at + 3], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.12, color: "#FFE23B",
    paintOrder: "stroke fill", WebkitTextStroke: "9px #0b0b10", transform: `scale(${k})`, filter: "drop-shadow(0 5px 0 rgba(0,0,0,0.35))" } as React.CSSProperties}>{text}</div>;
};
