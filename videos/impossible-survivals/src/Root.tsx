import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/anton/400.css";
import React from "react";
import { Composition } from "remotion";
import { LookA, LookB, LookC } from "./Looks";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="LookA" component={LookA} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookB" component={LookB} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookC" component={LookC} width={1920} height={1080} fps={24} durationInFrames={1} />
  </>
);
