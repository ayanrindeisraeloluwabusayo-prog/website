// #5 Sucked into the storm (Ewa Wisnierska, 2007). Sentences 46-70.
import React from "react";
import { Caption, ChapterCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { Chip, Stamp, mdGps, mdMeter } from "./ui";
import { EWA_CHARS, EWA_CLIPS, ewaInside, ewaLand, ewaSky } from "./ewaSets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch5"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: ewaSky(d(a, S(48)), "wide") },
    { at: S(48), def: ewaSky(d(S(48), S(49)), "cruise") },
    { at: S(49), def: ewaSky(d(S(49), S(51)), "lift") },
    { at: S(51), def: ewaSky(d(S(51), S(53)), "horizon") },
    { at: S(53), def: ewaSky(d(S(53), S(54)), "cruise") },
    { at: S(54), def: ewaSky(d(S(54), S(55)), "horizon") },
    { at: S(55), def: ewaSky(d(S(55), S(58)), "escape") },
    { at: S(58), md: mdMeter({ dur: d(S(58), S(60)), title: "PULLED UP INSIDE THE STORM", sub: "IN A FEW MINUTES", from: 600, to: 9940, max: 10500, unit: "M", marks: [[600, "START · 600 M"], [5000, "5,000 M"], [8849, "MOUNT EVEREST · 8,849 M"], [9940, "EWA · ABOUT 9,940 M"]], t0: 0.4, t1: d(S(58), S(60)) - 0.6 }) },
    { at: S(60), def: ewaInside(d(S(60), S(61)), { ice: [0, 0.4] }) },
    { at: S(61), def: ewaInside(d(S(61), S(62)), { ice: [0.4, 0.55], hail: true }) },
    { at: S(62), def: ewaInside(d(S(62), S(63)), { ice: [0.55, 0.6], hail: true, far: true, bolts: [0.2, 0.9, 1.6] }) },
    { at: S(63), def: ewaInside(d(S(63), S(64)), { ice: [0.6, 0.7], limp: [0, 1], hail: true }) },
    { at: S(64), def: ewaInside(d(S(64), S(65)), { ice: [0.7, 0.9], limp: [1, 1], far: true, bolts: [0.6, 2.4, 4.2] }) },
    { at: S(65), def: ewaInside(d(S(65), S(67)), { ice: [0.9, 0.85], limp: [1, 0] }) },
    { at: S(67), def: ewaLand(d(S(67), S(67, 4.5)), false) },
    { at: S(67, 4.5), def: ewaLand(d(S(67, 4.5), S(68)), true) },
    { at: S(68), md: mdGps(d(S(68), S(69))) },
    { at: S(69), def: ewaLand(d(S(69), b) + 2, true) },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(46, -0.1)} b={S(48, -0.1)} num="#5" title="SUCKED INTO THE STORM" />
  <Caption T={T} a={S(51, 0.1)} b={S(53, -0.1)} text="FEBRUARY 2007" sub="NEW SOUTH WALES, AUSTRALIA" pos="tl" />
  <Caption T={T} a={S(53, 0.2)} b={S(54, -0.1)} text="EWA WISNIERSKA" sub="GERMAN PARAGLIDER · WORLD CHAMPIONSHIPS TRAINING" pos="bl" />
  <Chip T={T} a={S(55, 0.3)} b={S(58, -0.1)} text="THE STORM PULLS HER UP" color="#f1ead8" />
  <Caption T={T} a={S(60, 0.2)} b={S(61, -0.1)} text="ABOUT −50 °C" sub="ALMOST NO AIR TO BREATHE" pos="tr" />
  <Chip T={T} a={S(61, 0.2)} b={S(62, -0.1)} text="HAIL THE SIZE OF ORANGES" />
  <Chip T={T} a={S(63, 0.3)} b={S(64, -0.1)} text="SHE PASSES OUT" color="#f1ead8" />
  <Caption T={T} a={S(66, 0.2)} b={S(67, -0.1)} text="SHE WAKES UP" sub="STILL FLYING" pos="bl" />
  <Caption T={T} a={S(67, 4.6)} b={S(68, -0.1)} text="FROSTBITE · HAIL CUTS" sub="ALIVE" pos="tr" />
  <Stamp T={T} a={S(70, 0.2)} b={partSpan("ch5")[1] - 0.1} text="9,940 M · SURVIVED" sub="ONE OF VERY FEW EVER" />
</>;
export const Ch5: React.FC = () => <Part name="ch5" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(48, -0.05), S(60, -0.05)]} chars={EWA_CHARS} clips={EWA_CLIPS} />;
