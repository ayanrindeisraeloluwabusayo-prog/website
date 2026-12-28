// #6 The man lightning couldn't kill (Roy Sullivan, 1942-1977). Sentences 27-45.
import React from "react";
import { Caption, ChapterCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { BodyCard, Chip, mdOdds, mdRecord, mdStrikes } from "./ui";
import { ROY_CHARS, ROY_CLIPS, forestLook, struckAgain, towerStrike } from "./roySets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch6"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: towerStrike(d(a, S(29)), d(a, S(28, 0.4))) },
    { at: S(29), def: forestLook(d(S(29), S(30))) },
    { at: S(30), def: forestLook(d(S(30), S(31)), true) },
    { at: S(31), def: towerStrike(d(S(31), S(32)), 99, true) },
    { at: S(32), def: towerStrike(d(S(32), S(33)), d(S(32), S(32, 1.6))) },
    { at: S(33), def: forestLook(d(S(33), S(34)) + 4) },
    { at: S(34), def: forestLook(d(S(34), S(35)) + 8) },
    { at: S(35), md: mdStrikes({ dur: d(S(35), S(37)), at: [0.1, 0.5, d(S(35), S(36, 0.1))], where: ["1942 · FIRE LOOKOUT TOWER", "AGAIN", "AND AGAIN"] }) },
    { at: S(37), def: struckAgain("truck", d(S(37), S(38)), 0.45) },
    { at: S(38), def: struckAgain("yard", d(S(38), S(39)), 0.4) },
    { at: S(39), def: struckAgain("river", d(S(39), S(40)), 0.45) },
    { at: S(40), def: struckAgain("yard", d(S(40), S(41)), 0.35, true) },
    { at: S(41), def: struckAgain("drive", d(S(41), S(42)), 99) },
    { at: S(42), md: mdStrikes({ dur: d(S(42), S(44)), at: [0.1, 0.35, 0.6, 0.85, 1.1, 1.35, 1.6], where: ["1942 · LOOKOUT TOWER", "1969 · HIS TRUCK", "1970 · FRONT YARD", "1972 · RANGER STATION", "1973 · OUT ON PATROL", "1976 · AT A CAMPSITE", "1977 · OUT FISHING"] }) },
    { at: S(44), md: mdOdds(d(S(44), S(45))) },
    { at: S(45), md: mdRecord({ dur: d(S(45), b), head: "WORLD RECORD", line: "MOST LIGHTNING STRIKES SURVIVED", value: "7", foot: "ROY C. SULLIVAN · 1942 - 1977", click: true }) },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(27, -0.1)} b={S(29, -0.1)} num="#6" title="THE MAN LIGHTNING COULDN'T KILL" />
  <Caption T={T} a={S(31, 0.2)} b={S(32, -0.1)} text="ROY SULLIVAN" sub="PARK RANGER · SHENANDOAH, VIRGINIA" pos="bl" />
  <Caption T={T} a={S(32, 0.2)} b={S(33, -0.1)} text="1942" sub="STRIKE NUMBER 1" pos="tl" />
  <BodyCard T={T} a={S(33, 0.2)} b={S(34, -0.1)} title="STRIKE 1" foot="A BURN DOWN HIS LEG · A LOST TOENAIL" marks={[{ kind: "line", x: 124, y: 120, x2: 118, y2: 280 }, { kind: "x", x: 118, y: 286, at: 1.6 }]} />
  <Caption T={T} a={S(34, 0.2)} b={S(35, -0.1)} text="MOST PEOPLE: NEVER" pos="tr" />
  <Chip T={T} a={S(37, 0.2)} b={S(38, -0.1)} text="IN HIS TRUCK" />
  <Chip T={T} a={S(38, 0.2)} b={S(39, -0.1)} text="IN HIS FRONT YARD" />
  <Chip T={T} a={S(39, 0.2)} b={S(40, -0.1)} text="OUT FISHING" />
  <Chip T={T} a={S(40, 0.2)} b={S(41, -0.1)} text="HIS HAIR CAUGHT FIRE" color="#f1ead8" />
  <Caption T={T} a={S(41, 0.4)} b={S(42, -0.1)} text="A CAN OF WATER" sub="ALWAYS ON THE SEAT, JUST IN CASE" pos="bl" />
</>;
export const Ch6: React.FC = () => <Part name="ch6" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(29, -0.05), S(35, -0.05), S(42, -0.05)]} chars={ROY_CHARS} clips={ROY_CLIPS} />;
