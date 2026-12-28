// #7 The rock from space (Ann Hodges, 1954). Sentences 9-26 of the episode voice.
import React from "react";
import { mapShot } from "../w/maps";
import { Caption, ChapterCard, Counter } from "../ep1/overlays";
import { CHARS, CLIPS, TEXS, crowdArrive, houseHit, landlordArgue, museumCase, roomAwake, roomClose, roomImpact, roomReplay, roomWide, rockTurntable, street, CROWD_CAST } from "./annSets";
import { Cut, Part, S, partSpan } from "./ep";
import { BodyCard, Chip, Stamp } from "./ui";

const HIT = 2.35;
const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch7"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: houseHit(999) },
    { at: S(11), def: roomWide(d(S(11), S(12))) },
    { at: S(12), def: roomClose(d(S(12), S(13))) },
    { at: S(13), def: mapShot({ region: "alabama", highlight: ["Alabama"], pin: [-86.25, 33.17], dive: 2.4, height: 15,
      labels: [["ALABAMA", -86.75, 32.0, 90], ["GEORGIA", -83.4, 32.6, 80], ["MISSISSIPPI", -89.7, 32.6, 70], ["TENNESSEE", -86.4, 35.75, 72], ["FLORIDA", -82.4, 29.6, 72], ["GULF OF MEXICO", -89.5, 28.9, 64], ["SYLACAUGA", -86.25, 33.5, 44]] }) },
    { at: S(15), def: roomClose(d(S(15), S(16)) + 3) },
    { at: S(16, 0.4), def: houseHit(HIT) },
    { at: S(16, 0.4 + 2.75), def: roomImpact(0.05) },
    { at: S(17), def: rockTurntable(d(S(17), S(18))) },
    { at: S(18), def: roomReplay(d(S(18), S(19))) },
    { at: S(19), def: roomAwake(d(S(19), S(20))) },
    { at: S(20), def: street(d(S(20), S(21))) },
    { at: S(21), def: crowdArrive(d(S(21), S(22))) },
    { at: S(22), def: rockTurntable(d(S(22), S(24))) },
    { at: S(24), def: landlordArgue(d(S(24), S(26))) },
    { at: S(26), def: museumCase(d(S(26), b)) },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(9, -0.1)} b={S(11, -0.1)} num="#7" title="THE ROCK FROM SPACE" />
  <Caption T={T} a={S(13, 0.1)} b={S(15, -0.1)} text="NOV 30, 1954" pos="tl" />
  <Caption T={T} a={S(14)} b={S(15, -0.1)} text="SYLACAUGA, ALABAMA" pos="br" />
  <Caption T={T} a={S(15, 0.2)} b={S(16, 0.3)} text="ANN HODGES" sub="34 · ASLEEP AT HOME" pos="bl" />
  <Chip T={T} a={S(17, 0.1)} b={S(18, -0.1)} text="THE ROCK" />
  <Caption T={T} a={S(17, 0.6)} b={S(18, -0.1)} text="GRAPEFRUIT SIZE" sub="ABOUT 18 CM LONG" pos="tr" />
  <Counter T={T} a={S(17, 2.4)} b={S(17, 3.6)} until={S(18, -0.1)} from={0} to={3.9} decimals={1} unit=" KG" sub="ABOUT 8.5 POUNDS" pos="br" />
  <Chip T={T} a={S(18, 0.1)} b={S(19, -0.1)} text="REPLAY · SLOW MOTION" />
  <Caption T={T} a={S(18, 3.0)} b={S(19, -0.1)} text="1 ROOF  ·  2 RADIO  ·  3 HIP + HAND" pos="bl" />
  <BodyCard T={T} a={S(19, 0.4)} b={S(20, -0.1)} title="WHERE IT HIT HER" foot="HIP AND HAND · BADLY BRUISED" marks={[{ kind: "bruise", x: 128, y: 170 }, { kind: "bruise", x: 150, y: 152, at: 1.2 }]} />
  <Caption T={T} a={S(20, 0.3)} b={S(21, -0.1)} text="A BALL OF FIRE IN THE SKY" pos="tl" />
  <Caption T={T} a={S(21, 0.4)} b={S(22, -0.1)} text="WITHIN HOURS" sub="POLICE · SCIENTISTS · NEIGHBOURS" pos="tl" />
  <Chip T={T} a={S(22, 0.3)} b={S(23, -0.1)} text="METEORITE · AS OLD AS THE SOLAR SYSTEM" color="#f1ead8" />
  <Stamp T={T} a={S(23, 0.2)} b={S(24, -0.1)} text="FIRST PERSON EVER" sub="CONFIRMED HIT BY A METEORITE" />
  <Caption T={T} a={S(24, 0.3)} b={S(25, -0.1)} text="THE LANDLORD" sub="WANTED THE ROCK FOR HIMSELF" pos="tr" />
  <Chip T={T} a={S(25, 0.2)} b={S(26, -0.1)} text="SHE KEPT IT" />
  <Caption T={T} a={S(26, 0.5)} b={S(27, -0.4)} text="ALABAMA MUSEUM OF NATURAL HISTORY" pos="bl" />
</>;
export const Ch7: React.FC = () => <Part name="ch7" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(11, -0.05)]}
  chars={[...CHARS, ...CROWD_CAST.map((c) => c[0])]} clips={[...CLIPS, "Walking", "Female_Walk_Female", "Standing_Arguing", "Standing_Idle", "Happy_Hand_Gesture", "Head_Nod_Yes", "Shaking_Head_No", "Thinking"]} texs={TEXS} />;
