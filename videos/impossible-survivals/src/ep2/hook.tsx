// The cold open (sentences 0-8): five of the seven in five quick shots, the sky itself, all seven looking up, the title.
import React from "react";
import { Cut, Part, S, partSpan } from "./ep";
import { Chip, mdRecord, mdTitle } from "./ui";
import { CHARS as ANN_CHARS, CLIPS as ANN_CLIPS, TEXS, roomImpact } from "./annSets";
import { EWA_CHARS, EWA_CLIPS, ewaSky } from "./ewaSets";
import { RANKIN_CHARS, RANKIN_CLIPS, inStorm } from "./rankinSets";
import { GUN_CHARS, GUN_CLIPS, stationRoof } from "./gunnerSets";
import { SEVEN_CHARS, VESNA_CHARS, VESNA_CLIPS, dc9Sky, lineUp, tailFall } from "./vesnaSets";
import { ROY_CHARS, ROY_CLIPS } from "./roySets";

export const ALL_CHARS = [...new Set([...ANN_CHARS, ...EWA_CHARS, ...RANKIN_CHARS, ...GUN_CHARS, ...VESNA_CHARS, ...ROY_CHARS, ...SEVEN_CHARS])];
export const ALL_CLIPS = [...new Set([...ANN_CLIPS, ...EWA_CLIPS, ...RANKIN_CLIPS, ...GUN_CLIPS, ...VESNA_CLIPS, ...ROY_CLIPS])];
const cuts = (): Cut[] => {
  const [a, b] = partSpan("hook"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: ewaSky(d(a, S(1)), "lift") },
    { at: S(1), def: inStorm(d(S(1), S(2)), { yoyo: true, bolts: [1.1] }) },
    { at: S(2), def: stationRoof(d(S(2), S(3)), "through", 2.4) },
    { at: S(3), def: roomImpact(2.3) },
    { at: S(4), def: dc9Sky(2.6, "break", 0.3) },
    { at: S(4, 2.6), def: tailFall(d(S(4, 2.6), S(5))) },
    { at: S(5), def: inStorm(d(S(5), S(6)), { bolts: [0.3, 1.4], rain: true }) },
    { at: S(6), def: lineUp(d(S(6), S(7)), { up: 0.1 }) },
    { at: S(7), md: mdTitle(d(S(7), S(8))) },
    { at: S(8), md: mdRecord({ dur: d(S(8), b), head: "WORLD RECORD", line: "UNBEATEN FOR MORE THAN 50 YEARS", value: "???", foot: "WAIT FOR NUMBER ONE" }) },
  ];
};
const overlays = (T: number) => <>
  <Chip T={T} a={S(0, 0.6)} b={S(1, -0.1)} text="HIGHER THAN EVEREST" />
  <Chip T={T} a={S(1, 0.3)} b={S(2, -0.1)} text="40 MINUTES IN A STORM" />
  <Chip T={T} a={S(2, 0.4)} b={S(3, -0.1)} text="4 MILES · NO PARACHUTE" />
  <Chip T={T} a={S(3, 0.4)} b={S(4, -0.1)} text="A ROCK FROM SPACE" />
  <Chip T={T} a={S(4, 0.4)} b={S(5, -0.1)} text="33,000 FEET" />
</>;
export const Hook: React.FC = () => <Part name="hook" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(7, -0.05)]} chars={ALL_CHARS} clips={ALL_CLIPS} texs={TEXS} />;
