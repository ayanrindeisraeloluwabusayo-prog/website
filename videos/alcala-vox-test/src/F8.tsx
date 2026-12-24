// The 8-minute YouTube video (Script 4, approved 24 Dec 2026), 1920x1080, 24 fps.
// Every scene starts on a spoken line: S("words") finds that line in full8/voice.wav.sents.json, and inside each scene
// at("words") (F8cue.ts) finds single words in full8/voice.wav.words.json. Re-record the voice and the pictures follow.
// Looks: A = 3D reconstruction (media/shot_t2*.mp4), B = evidence wall, C = serif cinema, D = isometric miniature.
// Sound (Freesound effects under the voice, no music) is mixed afterwards by full8/mix.py.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { S, SS, at } from "./F8cue";
import { FPS } from "./Sample";
import { Flash, Grain, Static } from "./Mix";
import { Sc } from "./T2";
import * as A from "./F8a";
import * as B from "./F8b";

const END = SS[SS.length - 1].end;
export const F8_FRAMES = Math.ceil((END + 2.0) * FPS);

type Scene = [string, React.FC<{ t: number; a: number; b: number }>] | [string, React.FC<{ t: number; a: number; b: number }>, number];
// [first words of the line the scene starts on, scene]
const SCENES: Scene[] = [
  ["You're at home", ({ t }) => <A.O1 t={t} />],
  ["A young woman is sitting", A.O2],
  ["They make the audience", A.O3],
  ["And then she makes", A.O4],
  ["He's handsome", A.O5],
  ["And what nobody", A.O6],
  ["@is that the man she just", A.O7],
  ["had already killed", A.O8],
  ["His face had been", A.O9],
  ["And there he was", A.O10],
  ["It would take three trials", A.O11],
  ["And the strangest moment", A.O12],
  ["We'll get there", A.O13],
  // chapter 1
  ["Los Angeles, September 1968", A.C1a],
  ["Rodney Alcala is twenty", A.C1b],
  ["One morning on Sunset", A.C1c],
  ["Officers forced", A.C1d],
  ["And while they were helping", A.C1e],
  // chapter 2
  ["He ran to New York", A.C2a],
  ["In the summer of 1971", A.C2b],
  ["But the people who caught", A.C2c],
  ["In August 1971", A.C2d],
  // chapter 3
  ["Tali's family had moved", A.C3a],
  ["Within weeks", A.C3b],
  ["That July, in New York", A.C3c],
  // chapter 4
  ["Back in Los Angeles", B.C4a],
  ["In his spare time", B.C4b],
  ["Between November 1977", B.C4c],
  ["That's five", B.C4d],
  // chapter 5
  ["On The Dating Game", B.C5a],
  ["And then the cameras stopped", B.C5b],
  ["She said no", B.C5c],
  ["In 2024", B.C5d],
  ["Think about it", B.C5e],
  ["And he wasn't finished", B.C5f],
  // chapter 6
  ["June 1979", B.C6a],
  ["Six days later", B.C6b],
  ["She never got there", B.C6c],
  ["A police sketch", B.C6d],
  ["In July 1979", B.C6e],
  // chapter 7
  ["In 1980", B.C7a],
  ["Robin's family had heard", B.C7b],
  ["And while the lawyers argued", B.C7c],
  ["So the third trial", B.C7d],
  // chapter 8
  ["2010", B.C8a],
  ["On February 25th", B.C8b],
  ["And at sentencing", B.C8c],
  ["He was sentenced to death", B.C8d],
  // chapter 9
  ["That same year", B.C9a],
  ["In 2012", B.C9b],
  ["On July 24th", B.C9c],
  // close
  ["Go back to that studio", B.K1],
  ["But two people did", B.K2],
  ["So if someone ever", B.K3],
  ["And tell me in the comments", B.K4],
];
const CHAPTERS: [string, string][] = [
  ["Los Angeles, September 1968", "The driver who didn't look away"],
  ["He ran to New York", "The man with two names"],
  ["Tali's family had moved", "The deal"],
  ["Back in Los Angeles", "The photographer"],
  ["On The Dating Game", "Bachelor Number One"],
  ["June 1979", "The girl with the borrowed bike"],
  ["In 1980", "Three trials"],
  ["2010", "Mr. Alcala, meet Mr. Alcala"],
  ["That same year", "The photographs"],
];

// scene i runs from a little before its line starts (cut lands 0.12 s before the word) until the next scene
const TIMES = (() => {
  let last = 0;
  return SCENES.map(([lead], i) => { const s = i === 0 ? 0 : (lead.startsWith("@") ? at(lead.slice(1), last) : S(lead, last)) - 0.12; last = s + 0.2; return s; });
})();
const CH = CHAPTERS.map(([lead]) => S(lead, 60));

export const F8: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map(([, C], i) => {
        const a = TIMES[i], b = i + 1 < SCENES.length ? TIMES[i + 1] : END + 2.0;
        return <Sc key={i} a={a} b={b}><C t={t} a={a + 0.12} b={b} /></Sc>;
      })}
      {CHAPTERS.map(([, title], i) => <A.Chapter key={i} t={t} a={CH[i]} n={i + 1} title={title} />)}
      {/* hits on a few cuts */}
      <Flash t={t} a={S("It's September")} d={0.22} />
      <Sc a={S("And what nobody") - 0.14} b={S("And what nobody")}><Static t={t} a={S("And what nobody") - 0.14} b={S("And what nobody")} from={2} /></Sc>
      <Flash t={t} a={at("five women", 33) - 0.05} d={0.4} c="#C62B1E" />
      <Sc a={S("We'll get there") - 0.14} b={S("We'll get there") + 0.1}><Static t={t} a={S("We'll get there") - 0.14} b={S("We'll get there") + 0.1} from={1} /></Sc>
      <Flash t={t} a={S("She said no") - 0.12} d={0.3} c="#C62B1E" />
      <Flash t={t} a={S("On February 25th") - 0.12} d={0.3} />
      <Sc a={S("Go back to that studio") - 0.14} b={S("Go back to that studio") + 0.1}><Static t={t} a={S("Go back to that studio") - 0.14} b={S("Go back to that studio") + 0.1} from={3} /></Sc>
      <Grain t={t} />
    </AbsoluteFill>
  );
};
export const F8_SCENE_TIMES = TIMES;
