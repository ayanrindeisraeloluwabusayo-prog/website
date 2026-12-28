// The close (sentences 163-175): one quick shot per survivor as they are named, all seven in a line looking up, the question, the end card.
import React from "react";
import { Cut, Part, S, partSpan } from "./ep";
import { EndCard2, mdSurvive } from "./ui";
import { TEXS, roomImpact } from "./annSets";
import { ewaSky } from "./ewaSets";
import { inStorm } from "./rankinSets";
import { snowForest, stationRoof } from "./gunnerSets";
import { lineUp, tailFall } from "./vesnaSets";
import { towerStrike } from "./roySets";
import { ALL_CHARS, ALL_CLIPS } from "./hook";
import { Caption } from "../ep1/overlays";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("close"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: lineUp(d(a, S(164)) + 3, { walk: true, from: 3 }) },
    { at: S(164), def: roomImpact(0.3) },
    { at: S(165), def: towerStrike(d(S(165), S(166)), 0.35) },
    { at: S(166), def: ewaSky(d(S(166), S(167)), "lift") },
    { at: S(167), def: inStorm(d(S(167), S(168)), { bolts: [0.4], rain: true }) },
    { at: S(168), def: snowForest(d(S(168), S(169)), "crash") },
    { at: S(169), def: stationRoof(d(S(169), S(170)), "through", 0.25) },
    { at: S(170), def: tailFall(d(S(170), S(171))) },
    { at: S(171), def: lineUp(d(S(171), S(173)), { up: 1.2 }) },
    { at: S(173), md: mdSurvive(d(S(173), S(175))) },
    { at: S(175), def: lineUp(d(S(175), b) + 1, { up: -5, from: 4 }) },
  ];
};
const overlays = (T: number) => <>
  <Caption T={T} a={S(163, 0)} b={S(164, -0.05)} text="SEVEN PEOPLE" pos="tl" big />
  <Caption T={T} a={S(164, 0.1)} b={S(165, -0.05)} text="A ROCK FROM SPACE" pos="bl" />
  <Caption T={T} a={S(165, 0.1)} b={S(166, -0.05)} text="LIGHTNING · 7 TIMES" pos="bl" />
  <Caption T={T} a={S(166, 0.1)} b={S(167, -0.05)} text="HIGHER THAN EVEREST" pos="bl" />
  <Caption T={T} a={S(167, 0.1)} b={S(168, -0.05)} text="40 MINUTES IN THE THUNDER" pos="bl" />
  <Caption T={T} a={S(168, 0.1)} b={S(169, -0.05)} text="A FOREST OF PINE TREES" pos="bl" />
  <Caption T={T} a={S(169, 0.1)} b={S(170, -0.05)} text="A GLASS ROOF" pos="bl" />
  <Caption T={T} a={S(170, 0.1)} b={S(171, -0.05)} text="MORE THAN 10 KM UP" pos="bl" />
  <Caption T={T} a={S(172, 0)} b={S(173, -0.1)} text="EVERY ONE OF THEM WALKED AWAY" pos="tl" big />
  <EndCard2 T={T} a={S(175, 0.2)} />
</>;
export const Close: React.FC = () => <Part name="close" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(164, -0.05), S(171, -0.05), S(173, -0.05)]} chars={ALL_CHARS} clips={ALL_CLIPS} texs={TEXS} />;
