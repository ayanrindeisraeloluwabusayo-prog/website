import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/anton/400.css";
import React from "react";
import { Composition } from "remotion";
import { LookA, LookB, LookC } from "./Looks";
import { Okene, OKENE_FRAMES } from "./ep1/Okene";
import { RichA, RichB, RichC } from "./Rich";
import { SampleB, SampleBD, Thumb, SAMPLE_FRAMES, FPS } from "./Sample";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SampleB" component={SampleB} width={1920} height={1080} fps={FPS} durationInFrames={SAMPLE_FRAMES} />
    <Composition id="SampleBD" component={SampleBD} width={1920} height={1080} fps={FPS} durationInFrames={SAMPLE_FRAMES} />
    <Composition id="Thumb" component={Thumb} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="Okene" component={Okene} width={1920} height={1080} fps={24} durationInFrames={OKENE_FRAMES} />
    <Composition id="RichA" component={RichA} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="RichB" component={RichB} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="RichC" component={RichC} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="LookA" component={LookA} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookB" component={LookB} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookC" component={LookC} width={1920} height={1080} fps={24} durationInFrames={1} />
  </>
);
