// Episode 2 (The Sky Tried to Kill Them): one timeline for the whole episode, in voice seconds. Every shot and caption is tied
// to a spoken sentence (S(i) = when sentence i starts, E(i) = when it ends), so when the voice is re-recorded the pictures
// follow the words. Chapters are slices of that one timeline, rendered separately and joined at the end.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Sequence, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, Shot, ShotDef } from "../w/stage";
import { InkWipe } from "../ep1/overlays";
import SENTS from "./ep2.sents.json";
import { useActorsReady } from "../w/actor";

export const LEAD = 0.8; // a breath of sound before the first word
type Sent = { p: number; text: string; start: number; end: number };
export const SN = SENTS as Sent[];
export const S = (i: number, off = 0) => SN[Math.min(i, SN.length - 1)].start + LEAD + off;
export const E = (i: number, off = 0) => SN[Math.min(i, SN.length - 1)].end + LEAD + off;
export const TOTAL = E(SN.length - 1) + 7.5; // the end card plays after the last word

export type Cut = { at: number; def?: ShotDef<any>; md?: (t: number) => React.ReactNode }; // eslint-disable-line @typescript-eslint/no-explicit-any
/** the slices the episode is rendered in: [first sentence, chapter name]; each runs until the next one starts */
export const PARTS: [number, string][] = [[0, "hook"], [9, "ch7"], [27, "ch6"], [46, "ch5"], [71, "ch4"], [97, "ch3"], [120, "ch2"], [138, "ch1"], [163, "close"]];
export const partSpan = (name: string) => {
  const i = PARTS.findIndex((p) => p[1] === name); const a = i === 0 ? 0 : S(PARTS[i][0], -0.25);
  const b = i + 1 < PARTS.length ? S(PARTS[i + 1][0], -0.25) : TOTAL; return [a, b] as const;
};
const fr = (t: number) => Math.round(t * FPS);
export const partFrames = (name: string) => { const [a, b] = partSpan(name); return fr(b) - fr(a); };

const MdShot: React.FC<{ md: (t: number) => React.ReactNode }> = ({ md }) => {
  const f = useCurrentFrame(); const { height } = useVideoConfig();
  return <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${height / 1080})`, transformOrigin: "0 0" }}>{md(f / FPS)}</AbsoluteFill>;
};

/** one part of the episode: its cuts (each runs until the next), comic overlays on top, ink wipes between scenes */
export const Part: React.FC<{ name: string; cuts: Cut[]; overlays?: (T: number) => React.ReactNode; wipes?: number[]; chars: string[]; clips: string[]; texs?: string[]; fadeOut?: number }> =
  ({ name, cuts, overlays, wipes = [], chars, clips, texs = [], fadeOut }) => {
    const [a, b] = partSpan(name); const f = useCurrentFrame(); const T = fr(a) / FPS + f / FPS; const { height } = useVideoConfig();
    const ok = useActorsReady(chars, clips, texs);
    const [h] = useState(() => delayRender("comic font")); const [fonts, setFonts] = useState(false);
    useEffect(() => { Promise.all([document.fonts.load("64px Anton"), document.fonts.ready]).then(() => { setFonts(true); continueRender(h); }); }, [h]);
    const list = useMemo(() => [...cuts].sort((x, y) => x.at - y.at), [cuts]);
    if (!ok || !fonts) return null;
    const fade = fadeOut ? interpolate(T, [fadeOut, fadeOut + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    return <AbsoluteFill style={{ background: "#05090a" }}>
      {list.map((c, i) => { const s = Math.max(fr(a), fr(c.at)), e = Math.min(fr(b), i + 1 < list.length ? fr(list[i + 1].at) : fr(b)); if (e <= s) return null;
        return <Sequence key={i} from={s - fr(a)} durationInFrames={e - s} premountFor={12}>{c.md ? <MdShot md={c.md} /> : <Shot def={c.def!} />}</Sequence>; })}
      <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${height / 1080})`, transformOrigin: "0 0" }}>
        {overlays?.(T)}
        {wipes.map((x) => <InkWipe key={x} T={T} at={x} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>;
  };
