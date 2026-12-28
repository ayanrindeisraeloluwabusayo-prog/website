// #1 The highest fall in history (Vesna Vulović, 26 January 1972). Sentences 138-162.
import React from "react";
import { Caption, ChapterCard, TwistCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { BodyCard, Chip, Stamp, md27of28, mdRecord, mdRoster, mdWake } from "./ui";
import { VESNA_CHARS, VESNA_CLIPS, cabin, corridor, dc9Sky, galley, hillside, tailFall } from "./vesnaSets";
import { hospital } from "./gunnerSets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch1"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: cabin(d(a, S(140)), "aisle") },
    { at: S(140), def: cabin(d(S(140), S(141)), "serve") },
    { at: S(141), def: dc9Sky(d(S(141), S(142)), "cruise") },
    { at: S(142), def: cabin(d(S(142), S(143)) + 2, "aisle") },
    { at: S(143), md: mdRoster(d(S(143), S(144))) },
    { at: S(144), def: dc9Sky(d(S(144), S(145)), "cruise") },
    { at: S(145), def: dc9Sky(d(S(145), S(146)), "bomb", 0.9) },
    { at: S(146), def: dc9Sky(d(S(146), S(147)), "break", 0) },
    { at: S(147), md: md27of28(d(S(147), S(148))) },
    { at: S(148), def: galley(d(S(148), S(149))) },
    { at: S(149), def: dc9Sky(2.4, "tailfall", 0) },
    { at: S(149, 2.4), def: tailFall(2.8) },
    { at: S(149, 5.2), def: hillside(d(S(149, 5.2), S(150)), "land", 0.5) },
    { at: S(150), def: hillside(2.4, "man") },
    { at: S(150, 2.4), def: hillside(d(S(150, 2.4), S(151)), "help") },
    { at: S(151), def: hospital(d(S(151), S(152)), { patient: "vesna" }) },
    { at: S(152), def: hospital(d(S(152), S(154)), { patient: "vesna", close: true }) },
    { at: S(154), def: hospital(d(S(154), S(156)), { patient: "vesna", close: true }) },
    { at: S(156), def: cabin(2.6, "aisle") }, // "the last thing she remembered was boarding the plane..."
    { at: S(156, 2.5), md: mdWake(d(S(156, 2.5), S(157))) }, // "...and the next thing was waking up in hospital": her eyes open on the ceiling
    { at: S(157), def: hospital(d(S(157), S(158)), { patient: "vesna", two: true }) },
    { at: S(158), def: corridor(d(S(158), S(159))) },
    { at: S(159), md: mdRecord({ dur: d(S(159), S(161)), head: "WORLD RECORD", line: "HIGHEST FALL SURVIVED WITHOUT A PARACHUTE", value: "10,160 M", foot: "VESNA VULOVIC · 26 JANUARY 1972", click: true }) },
    { at: S(161), def: hillside(d(S(161), b) + 1, "wide") },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(138, -0.1)} b={S(140, -0.1)} num="#1" title="THE HIGHEST FALL IN HISTORY" />
  <Caption T={T} a={S(140, 0.3)} b={S(141, -0.1)} text="22 YEARS OLD" sub="FLIGHT ATTENDANT" pos="bl" />
  <Caption T={T} a={S(141, 0.1)} b={S(142, -0.1)} text="JANUARY 26, 1972" pos="tl" />
  <Caption T={T} a={S(142, 0.3)} b={S(143, -0.1)} text="VESNA VULOVIC" sub="YUGOSLAV AIRLINES · FROM COPENHAGEN" pos="bl" />
  <Caption T={T} a={S(144, 0.2)} b={S(145, -0.1)} text="OVER CZECHOSLOVAKIA" sub="MORE THAN 10 KM UP" pos="tl" />
  <Chip T={T} a={S(145, 0.9)} b={S(146, -0.1)} text="A BOMB IN THE LUGGAGE" color="#f1ead8" />
  <Caption T={T} a={S(148, 0.3)} b={S(149, -0.1)} text="IN THE TAIL" sub="PINNED IN PLACE BY A FOOD CART" pos="tr" />
  <Caption T={T} a={S(149, 0.3)} b={S(149, 5.0)} text="10,000 METRES DOWN" sub="ABOUT 33,000 FEET" pos="tl" />
  <Caption T={T} a={S(149, 5.4)} b={S(150, -0.1)} text="A SNOWY, WOODED HILLSIDE" pos="bl" />
  <Chip T={T} a={S(150, 0.2)} b={S(151, -0.1)} text="A MAN FROM A NEARBY VILLAGE" />
  <BodyCard T={T} a={S(151, 0.1)} b={S(152, -0.1)} title="VESNA" foot="FRACTURED SKULL · TWO BROKEN LEGS · BROKEN BONES IN HER BACK" marks={[{ kind: "ring", x: 100, y: 30, at: 0.4 }, { kind: "x", x: 82, y: 245, at: 0.9 }, { kind: "x", x: 118, y: 245, at: 1.1 }, { kind: "line", x: 100, y: 80, x2: 100, y2: 175, at: 1.4 }]} />
  <Caption T={T} a={S(152, 0.2)} b={S(153, -0.1)} text="SHE CAN'T MOVE HER LEGS" pos="tr" />
  <TwistCard T={T} a={S(153, -0.05)} b={S(154, -0.05)} />
  <Caption T={T} a={S(154, 0.2)} b={S(156, -0.1)} text="SHE REMEMBERS NONE OF IT" sub="NOT THE BOMB · NOT THE FALL" pos="bl" big />
  <Caption T={T} a={S(156, 0.2)} b={S(156, 2.4)} text="HER LAST MEMORY" sub="BOARDING THE PLANE" pos="bl" />
  <Caption T={T} a={S(156, 2.9)} b={S(157, -0.1)} text="NEXT MEMORY" sub="WAKING UP IN HOSPITAL" pos="bl" />
  <Caption T={T} a={S(157, 0.3)} b={S(158, -0.1)} text="SHOCK · LOW BLOOD PRESSURE" sub="MAY HAVE HELPED KEEP HER ALIVE" pos="tl" />
  <Caption T={T} a={S(158, 0.3)} b={S(159, -0.1)} text="SHE WALKED AGAIN" sub="AND WENT BACK TO WORK FOR THE AIRLINE" pos="bl" />
  <Caption T={T} a={S(161, 0.3)} b={S(162, -0.1)} text="2009 · TWO JOURNALISTS" sub="CLAIMED THE PLANE WAS MUCH LOWER" pos="tl" />
  <Stamp T={T} a={S(162, 0.1)} b={partSpan("ch1")[1] - 0.1} text="THE RECORD STANDS" y="middle" size={150} />
</>;
export const Ch1: React.FC = () => <Part name="ch1" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(140, -0.05), S(147, -0.05), S(151, -0.05), S(159, -0.05)]} chars={VESNA_CHARS} clips={VESNA_CLIPS} />;
