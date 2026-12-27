// "The Bubble at the Bottom of the Sea" (Harrison Okene), chapter 2 of episode 1, in the 3D graphic-novel look.
// Times are seconds in the episode voice track (voice/ep1.wav); this composition plays START..END of it.
import { SurvivalFile } from "../w/files";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FPS, Shot, ShotDef } from "../w/stage";
import { titleWater, toiletRoom, tugNight } from "./sets1";
import { airPocket, alive, bell, capsize, chamber, corridor, crew, cutaway, darkRise, deadly, divers, galley, mapDive, search, theHand, sinkDown, surface, tugMorning, twelve } from "./sets2";
import { Caption, ChapterCard, Counter, InkWipe, TwistCard } from "./overlays";
import { Chapter } from "./chapter";

export const START = 531.0, END = 637.0;
export const OKENE_FRAMES = Math.round((END - START) * FPS);
type S = { a: number; b: number; def: ShotDef<any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
export const SHOTS: S[] = [
  { a: 531.0, b: 535.9, def: titleWater },
  { a: 535.9, b: 537.4, def: tugNight },
  { a: 537.4, b: 545.1, def: toiletRoom(542.5 - 537.4) },
  { a: 545.1, b: 547.3, def: tugMorning(false) },
  { a: 547.3, b: 549.9, def: galley },
  { a: 549.9, b: 551.6, def: tugMorning(true) },
  { a: 551.6, b: 554.1, def: mapDive },
  { a: 554.1, b: 557.9, def: capsize },
  { a: 557.9, b: 562.0, def: sinkDown },
  { a: 562.0, b: 566.8, def: darkRise },
  { a: 566.8, b: 570.4, def: corridor },
  { a: 570.4, b: 575.4, def: cutaway },
  { a: 575.4, b: 578.2, def: airPocket("wide") },
  { a: 578.2, b: 579.9, def: airPocket("freeze") },
  { a: 579.9, b: 581.5, def: airPocket("hungry") },
  { a: 581.5, b: 584.3, def: airPocket("drink") },
  { a: 584.3, b: 587.4, def: airPocket("hours") },
  { a: 587.4, b: 589.6, def: airPocket("thin") },
  { a: 589.6, b: 592.9, def: surface },
  { a: 592.9, b: 595.4, def: crew },
  { a: 595.4, b: 601.9, def: divers },
  { a: 601.9, b: 608.6, def: search },
  { a: 608.6, b: 610.8, def: theHand },
  { a: 610.8, b: 614.8, def: alive },
  { a: 614.8, b: 619.9, def: deadly },
  { a: 619.9, b: 623.0, def: bell },
  { a: 623.0, b: 629.3, def: chamber },
  { a: 629.3, b: 637.0, def: twelve },
];
const fr = (t: number) => Math.round((t - START) * FPS);

export const Okene: React.FC = () => {
  const f = useCurrentFrame(); const T = START + f / FPS;
  // the 3D sets draw text (map, cutaway) onto canvases when they are built, so wait for the comic font first
  const [handle] = useState(() => delayRender("comic font")); const [ready, setReady] = useState(false);
  useEffect(() => { Promise.all([document.fonts.load("64px Anton"), document.fonts.ready]).then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  const fade = interpolate(T, [635.6, 636.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#05090a" }}>
    {ready && SHOTS.map((s, i) => <Sequence key={i} from={fr(s.a)} durationInFrames={fr(s.b) - fr(s.a)} premountFor={12}><Shot def={s.def!} /></Sequence>)}
    {okeneOverlays(T)}
    {/* ink-blot transitions at the big jumps in place or time */}
    {[545.1, 551.6, 570.4, 589.6, 629.3].map((x) => <InkWipe key={x} T={T} at={x} />)}
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Audio src={staticFile("ep1.wav")} startFrom={Math.round(START * FPS)} />
  </AbsoluteFill>;
};

export const OKENE_WIPES = [545.1, 551.6, 570.4, 589.6, 629.3];
export function okeneOverlays(T: number) {
  return <>
  <SurvivalFile T={T} a={630.6} b={635.0} i={5} />
    {/* comic captions, each one timed to its word */}
    <ChapterCard T={T} a={531.3} b={535.9} num="#2" title="THE BUBBLE AT THE BOTTOM OF THE SEA" />
    <Caption T={T} a={545.26} b={547.3} text="MAY 2013" pos="tl" />
    <Caption T={T} a={547.55} b={549.9} text="HARRISON OKENE" sub="THE SHIP'S COOK" pos="bl" />
    <Caption T={T} a={550.35} b={551.6} text="THE JASCON-4" sub="AN OFFSHORE TUGBOAT" pos="tr" />
    <Caption T={T} a={552.3} b={554.1} text="OFF THE COAST OF NIGERIA" pos="tl" />
    <Counter T={T} a={558.3} b={560.9} until={562.0} from={0} to={30} unit=" M DOWN" pos="tr" />
    <Caption T={T} a={573.65} b={575.4} text="AIR POCKET" sub="JUST OVER A METRE HIGH" pos="tr" />
    <Caption T={T} a={578.6} b={579.9} text="FREEZING" pos="tl" />
    <Caption T={T} a={580.2} b={581.5} text="HUNGRY" pos="tl" />
    <Counter T={T} a={584.6} b={587.3} until={587.4} from={1} to={44} unit="" prefix="HOUR " pos="tl" />
    <Caption T={T} a={587.6} b={589.6} text="THE AIR IS RUNNING OUT" pos="bl" />
    <Caption T={T} a={593.0} b={595.4} text="11 CREWMATES LOST" pos="tl" />
    <Caption T={T} a={598.1} b={601.9} text="NOT A RESCUE TEAM" sub="SENT TO BRING UP BODIES" pos="bl" />
    <TwistCard T={T} a={601.9} b={603.5} />
    <Caption T={T} a={603.7} b={606.4} text="60 HOURS LATER" pos="tl" />
    <Caption T={T} a={613.15} b={614.8} text="HE'S ALIVE" pos="bl" big />
    <Caption T={T} a={617.4} b={619.9} text="TOO FAST = DEADLY" sub="THE BENDS" pos="tr" />
    <Caption T={T} a={621.9} b={623.0} text="A SEALED CHAMBER" pos="tl" />
    <Counter T={T} a={623.9} b={624.75} until={629.3} from={0} to={2.5} unit=" DAYS" decimals={1} pos="tl" sub="IN A PRESSURE CHAMBER" />
    <Caption T={T} a={633.0} b={636.9} text="1 OF 12 CAME HOME" pos="bl" big />
  </>;
}
export const OkeneEp: React.FC = () => <Chapter start={START} end={END} shots={SHOTS} wipes={OKENE_WIPES} overlays={okeneOverlays} />;
