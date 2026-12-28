// #4 The man who rode the thunder (William Rankin, 26 July 1959). Sentences 71-96.
import React from "react";
import { Caption, ChapterCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { BodyCard, Chip, mdBook, mdWatch } from "./ui";
import { RANKIN_CHARS, RANKIN_CLIPS, cockpit, freefall, inStorm, jetAbove, treeLand } from "./rankinSets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch4"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: jetAbove(d(a, S(73)), "wide") },
    { at: S(73), def: jetAbove(d(S(73), S(74)), "pass") },
    { at: S(74), def: jetAbove(d(S(74), S(76)), "flameout", 0.5) },
    { at: S(76), def: cockpit(d(S(76), S(77))) },
    { at: S(77), def: jetAbove(d(S(77), S(78)), "falling", 0) },
    { at: S(78), def: cockpit(d(S(78), S(79)), d(S(78), S(78, 0.75)), true) },
    { at: S(79), def: freefall(d(S(79), S(81)), "tumble") },
    { at: S(81), def: freefall(d(S(81), S(83)), "above") },
    { at: S(83), def: freefall(d(S(83), S(84)), "enter") },
    { at: S(84), def: inStorm(d(S(84), S(85)), { open: [0.5, 1.6], rain: true }) },
    { at: S(85), def: inStorm(d(S(85), S(86)), { yoyo: true, rain: true, far: true }) },
    { at: S(86), def: inStorm(d(S(86), S(87)), { yoyo: true, rain: true, bolts: [0.3, 1.5] }) },
    { at: S(87), def: inStorm(d(S(87), S(88)), { yoyo: true, rain: true }) },
    { at: S(88), def: inStorm(d(S(88), S(89)), { yoyo: true, hail: true, rain: true, bolts: [1.1] }) },
    { at: S(89), md: mdWatch(d(S(89), S(92))) },
    { at: S(92), def: treeLand(d(S(92), S(93)), "through") },
    { at: S(93), def: treeLand(d(S(93), S(94)), "hang") },
    { at: S(94), def: treeLand(d(S(94), S(95)), "stand") },
    { at: S(95), def: treeLand(d(S(95), S(96)), "walk") },
    { at: S(96), md: mdBook(d(S(96), b)) },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(71, -0.1)} b={S(73, -0.1)} num="#4" title="THE MAN WHO RODE THE THUNDER" />
  <Caption T={T} a={S(73, 0.2)} b={S(74, -0.1)} text="NINE MILES UP" sub="ABOVE A HUGE STORM" pos="tl" />
  <Chip T={T} a={S(74, 0.5)} b={S(75, 0)} text="ENGINE FAILURE" color="#f1ead8" />
  <Caption T={T} a={S(75, 0.1)} b={S(76, -0.1)} text="JULY 26, 1959" sub="NORTH CAROLINA, USA" pos="tl" />
  <Caption T={T} a={S(76, 0.4)} b={S(77, -0.1)} text="LT. COL. WILLIAM RANKIN" sub="US MARINE CORPS PILOT · ABOUT 47,000 FT" pos="bl" />
  <Chip T={T} a={S(78, 0.1)} b={S(79, -0.1)} text="EJECT" />
  <Caption T={T} a={S(79, 0.2)} b={S(81, -0.1)} text="NO PRESSURE SUIT" sub="BRUTAL COLD · ALMOST NO AIR" pos="tr" />
  <Caption T={T} a={S(82, 0.1)} b={S(83, -0.1)} text="PARACHUTE: OPENS BY ITSELF" sub="MUCH LOWER DOWN" pos="bl" />
  <Chip T={T} a={S(85, 0.3)} b={S(86, -0.1)} text="UP · DOWN · UP AGAIN" color="#f1ead8" />
  <Chip T={T} a={S(87, 0.2)} b={S(88, -0.1)} text="RAIN SO HARD HE COULD DROWN" color="#f1ead8" />
  <Chip T={T} a={S(88, 0.2)} b={S(89, -0.1)} text="HAIL FROM EVERY SIDE" />
  <Caption T={T} a={S(93, 0.1)} b={S(94, -0.1)} text="JUMPED 6:00 · DOWN 6:40" sub="ABOUT 40 MINUTES IN THE STORM" pos="tl" />
  <BodyCard T={T} a={S(94, 0.2)} b={S(95, -0.1)} title="RANKIN" foot="BATTERED · FROSTBITTEN · BRUISED ALL OVER" marks={[{ kind: "bruise", x: 100, y: 150 }, { kind: "bruise", x: 150, y: 200, at: 0.4 }, { kind: "bruise", x: 115, y: 260, at: 0.8 }, { kind: "ring", x: 100, y: 330, at: 1.2 }]} />
  <Caption T={T} a={S(95, 0.3)} b={S(96, -0.1)} text="ALIVE" sub="HE WALKED TO A ROAD FOR HELP" pos="br" />
</>;
export const Ch4: React.FC = () => <Part name="ch4" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(73, -0.05), S(79, -0.05), S(89, -0.05), S(96, -0.05)]} chars={RANKIN_CHARS} clips={RANKIN_CLIPS} />;
