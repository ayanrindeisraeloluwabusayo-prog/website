// One chapter of the episode: its 3D shots in order, the comic overlays, and the voice track for START..END.
// All times are in the first voice take's seconds (see timeline.ts); they are mapped to the directed take here.
// Rendered at 1280x720 (overlays are laid out at 1920x1080 and scaled), enlarged to 1080p at the end.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { FPS, Shot, ShotDef } from "../w/stage";
import { InkWipe } from "./overlays";
import { VOICE, toNew, toOld } from "./timeline";

export type S = { a: number; b: number; def?: ShotDef<any>; md?: (t: number) => React.ReactNode }; // eslint-disable-line @typescript-eslint/no-explicit-any
/** a flat motion-design scene: t = seconds into the shot in the old take, laid out at 1920x1080 */
const MdShot: React.FC<{ a: number; md: (t: number) => React.ReactNode }> = ({ a, md }) => {
  const f = useCurrentFrame(); const { height } = useVideoConfig(); const t = toOld(toNew(a) + f / FPS) - a;
  return <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${height / 1080})`, transformOrigin: "0 0" }}>{md(t)}</AbsoluteFill>;
};
export const Chapter: React.FC<{ start: number; end: number; shots: S[]; wipes?: number[]; fadeOut?: boolean; overlays: (T: number) => React.ReactNode }> = ({ start, end, shots, wipes = [], fadeOut, overlays }) => {
  const f = useCurrentFrame(); const n0 = toNew(start); const T = toOld(n0 + f / FPS); const { height } = useVideoConfig(); const k = height / 1080;
  const [handle] = useState(() => delayRender("comic font")); const [ready, setReady] = useState(false);
  useEffect(() => { Promise.all([document.fonts.load("64px Anton"), document.fonts.ready]).then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  const fr = (t: number) => Math.round((toNew(t) - n0) * FPS);
  const warped = useMemo(() => shots.map((s) => s.md || !s.def ? s : ({ ...s, def: { build: s.def.build, pose: (t: number, d: unknown, r: THREE.Object3D) => s.def!.pose(toOld(toNew(s.a) + t) - s.a, d, r) } as ShotDef<unknown> })), [shots]);
  const fade = fadeOut ? interpolate(toNew(T), [toNew(end) - 1.4, toNew(end) - 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return <AbsoluteFill style={{ background: "#05090a" }}>
    {ready && warped.map((s, i) => <Sequence key={i} from={fr(s.a)} durationInFrames={Math.max(1, fr(s.b) - fr(s.a))} premountFor={12}>{s.md ? <MdShot a={s.a} md={s.md} /> : <Shot def={s.def!} />}</Sequence>)}
    <AbsoluteFill style={{ width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: "0 0" }}>
      {overlays(T)}
      {wipes.map((x) => <InkWipe key={x} T={T} at={x} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Audio src={staticFile(VOICE)} startFrom={Math.round(n0 * FPS)} endAt={Math.round(toNew(end) * FPS)} />
  </AbsoluteFill>;
};
export const chapterFrames = (start: number, end: number) => Math.round((toNew(end) - toNew(start)) * FPS);
