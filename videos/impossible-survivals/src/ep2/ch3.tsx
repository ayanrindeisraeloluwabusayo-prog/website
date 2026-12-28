// #3 Jump, or burn (Nicholas Alkemade, March 1944). Sentences 97-119.
import React from "react";
import { Caption, ChapterCard } from "../ep1/overlays";
import { Cut, Part, S, partSpan } from "./ep";
import { Chip, Stamp, mdMeter } from "./ui";
import { GUN_CHARS, GUN_CLIPS, interrogation, lancNight, nightFall, snowForest, turret, wreck } from "./gunnerSets";

const cuts = (): Cut[] => {
  const [a, b] = partSpan("ch3"); const d = (x: number, y: number) => y - x;
  return [
    { at: a, def: lancNight(d(a, S(99)), "burning") },
    { at: S(99), def: turret(d(S(99), S(100)), "outside") },
    { at: S(100), def: turret(d(S(100), S(101)), "pack") },
    { at: S(101), def: lancNight(d(S(101), S(102)), "flight") },
    { at: S(102), def: turret(d(S(102), S(103)), "watch") },
    { at: S(103), def: lancNight(d(S(103), S(104)), "attack", 1.6) },
    { at: S(104), def: turret(d(S(104), S(105)), "pack") },
    { at: S(105), def: turret(d(S(105), S(107)), "decide") },
    { at: S(107), def: lancNight(d(S(107), S(108)) + 0.6, "exit", 0) },
    { at: S(108), md: mdMeter({ dur: d(S(108), S(110)), title: "HE FALLS", sub: "NO PARACHUTE", from: 18000, to: 0, max: 18000, unit: "FT", marks: [[18000, "18,000 FT · OVER 5 KM"], [0, "THE GROUND"]], t0: 0.2, t1: d(S(108), S(110)) - 0.2 }) },
    { at: S(110), def: nightFall(d(S(110), S(111))) },
    { at: S(111), def: snowForest(d(S(111), S(112)), "crash") },
    { at: S(112), def: snowForest(d(S(112), S(112, 2.6)), "lying") },
    { at: S(112, 2.6), def: snowForest(d(S(112, 2.6), S(113)), "stars") },
    { at: S(113), def: interrogation(d(S(113), S(115)), "doubt") },
    { at: S(115), def: interrogation(d(S(115), S(116)), "shrug") },
    { at: S(116), def: wreck(d(S(116), S(117))) },
    { at: S(117), def: snowForest(d(S(117), S(119)), "bare") },
    { at: S(119), def: snowForest(d(S(119), b) + 1, "stars") },
  ];
};
const overlays = (T: number) => <>
  <ChapterCard T={T} a={S(97, -0.1)} b={S(99, -0.1)} num="#3" title="JUMP, OR BURN" />
  <Chip T={T} a={S(100, 0.3)} b={S(101, -0.1)} text="HIS PARACHUTE IS BURNING" color="#f1ead8" />
  <Caption T={T} a={S(101, 0.1)} b={S(102, -0.1)} text="MARCH 1944" sub="NIGHT RAID OVER GERMANY" pos="tl" />
  <Caption T={T} a={S(102, 0.3)} b={S(103, -0.1)} text="NICHOLAS ALKEMADE" sub="RAF TAIL GUNNER · LANCASTER BOMBER" pos="bl" />
  <Chip T={T} a={S(103, 0.3)} b={S(104, -0.1)} text="NIGHT FIGHTER" />
  <Caption T={T} a={S(106, 0)} b={S(107, -0.1)} text="BURN · OR JUMP" sub="WITHOUT A PARACHUTE" pos="tr" big />
  <Chip T={T} a={S(107, 0)} b={S(108, -0.1)} text="HE JUMPS" />
  <Caption T={T} a={S(111, 0.3)} b={S(112, -0.1)} text="PINE BRANCHES · DEEP SNOW" sub="THEY SLOWED HIM DOWN" pos="bl" />
  <Caption T={T} a={S(112, 0.3)} b={S(112, 2.5)} text="HE CAN MOVE" sub="HIS ARMS · HIS LEGS" pos="tr" />
  <Chip T={T} a={S(114, 0.2)} b={S(116, -0.1)} text="NOBODY BELIEVED HIM" color="#f1ead8" />
  <Caption T={T} a={S(116, 0.4)} b={S(117, -0.1)} text="THE BURNT PARACHUTE" sub="EXACTLY WHERE HE SAID" pos="bl" />
  <Caption T={T} a={S(117, 0.4)} b={S(119, -0.1)} text="A FEW METRES AWAY" sub="NO SNOW · BARE FROZEN GROUND" pos="tr" />
  <Stamp T={T} a={S(119, 0.3)} b={partSpan("ch3")[1] - 0.1} text="LIVED UNTIL 1987" sub="HOME AFTER THE WAR" />
</>;
export const Ch3: React.FC = () => <Part name="ch3" cuts={React.useMemo(cuts, [])} overlays={overlays} wipes={[S(99, -0.05), S(108, -0.05), S(113, -0.05)]} chars={GUN_CHARS} clips={GUN_CLIPS} />;
