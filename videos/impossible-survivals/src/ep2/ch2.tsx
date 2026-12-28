// #2 Through the glass roof (Alan Magee, 3 January 1943). Sentences 120-137.
import React from "react";
import { Caption, ChapterCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { BodyCard, Chip, Stamp, mdGlass, mdMeter } from "./ui";
import { GUN_CHARS, GUN_CLIPS, b17Day, dayFall, hospital, memorial, stationRoof } from "./gunnerSets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch2"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: b17Day(d(a, S(122)), "flak") },
    { at: S(122), def: b17Day(d(S(122), S(123)), "turret") },
    { at: S(123), def: b17Day(d(S(123), S(125)), "flak") },
    { at: S(125), def: b17Day(d(S(125), S(127)), "spin", 0.3) },
    { at: S(127), def: b17Day(d(S(127), S(128)), "out", 0) },
    { at: S(128), def: dayFall(d(S(128), S(129))) },
    { at: S(129), md: mdMeter({ dur: d(S(129), S(130)), title: "HE FALLS", sub: "NO PARACHUTE", from: 22000, to: 0, max: 22000, unit: "FT", marks: [[22000, "ABOUT 22,000 FT · OVER 4 MILES"], [0, "THE STATION ROOF"]], t0: 0.2, t1: d(S(129), S(130)) - 0.2 }) },
    { at: S(130), def: stationRoof(d(S(130), S(131)), "through", 1.2) },
    { at: S(131), def: stationRoof(d(S(131), S(132)), "floor") },
    { at: S(132), def: stationRoof(d(S(132), S(133)), "floor") },
    { at: S(133), def: stationRoof(d(S(133), S(133, 2.2)), "soldiers") },
    { at: S(133, 2.2), def: hospital(d(S(133, 2.2), S(134)), { patient: "magee" }) },
    { at: S(134), md: mdGlass(d(S(134), S(136))) },
    { at: S(136), def: hospital(d(S(136), S(137)), { patient: "magee", close: true }) },
    { at: S(137), def: memorial(d(S(137), b) + 1) },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(120, -0.1)} b={S(122, -0.1)} num="#2" title="THROUGH THE GLASS ROOF" />
  <Chip T={T} a={S(122, 0.4)} b={S(123, -0.1)} text="THE BALL TURRET" />
  <Caption T={T} a={S(123, 0.1)} b={S(124, -0.1)} text="JANUARY 3, 1943" sub="SAINT-NAZAIRE, FRANCE" pos="tl" />
  <Caption T={T} a={S(124, 0.4)} b={S(125, -0.1)} text="ALAN MAGEE" sub="US GUNNER · B-17 BOMBER" pos="bl" />
  <Chip T={T} a={S(126, 0.2)} b={S(127, -0.1)} text="PARACHUTE DAMAGED" color="#f1ead8" />
  <Chip T={T} a={S(128, 0.2)} b={S(129, -0.1)} text="HE PASSES OUT" color="#f1ead8" />
  <Caption T={T} a={S(131, 0.3)} b={S(132, -0.1)} text="ALIVE" sub="ON THE STATION FLOOR" pos="tr" big />
  <BodyCard T={T} a={S(132, 0.2)} b={S(133, -0.1)} title="MAGEE" foot="A BADLY HURT ARM · BROKEN BONES · MANY WOUNDS" marks={[{ kind: "line", x: 160, y: 140, x2: 176, y2: 230 }, { kind: "x", x: 120, y: 300, at: 0.6 }, { kind: "bruise", x: 100, y: 180, at: 1.0 }, { kind: "bruise", x: 140, y: 250, at: 1.3 }]} />
  <Caption T={T} a={S(133, 0.2)} b={S(133, 2.1)} text="TAKEN PRISONER" pos="tl" />
  <Caption T={T} a={S(133, 2.3)} b={S(134, -0.1)} text="GERMAN DOCTORS" sub="SAVED HIS LIFE" pos="tl" />
  <Stamp T={T} a={S(136, 0.1)} b={S(137, -0.1)} text="LIVED TO 84" />
  <Caption T={T} a={S(137, 0.6)} b={partSpan("ch2")[1] - 0.1} text="A MEMORIAL TO MAGEE AND HIS CREW" sub="SAINT-NAZAIRE · 50 YEARS AFTER THE RAID" pos="bl" />
</>;
export const Ch2: React.FC = () => <Part name="ch2" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(122, -0.05), S(129, -0.05), S(134, -0.05)]} chars={GUN_CHARS} clips={GUN_CLIPS} />;
