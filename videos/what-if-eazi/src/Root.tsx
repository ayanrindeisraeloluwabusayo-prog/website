import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import React from "react";
import { Composition } from "remotion";
import { EaziFull, EAZI_FRAMES } from "./Eazi";

export const RemotionRoot: React.FC = () => (
  <Composition id="EaziFull" component={EaziFull} width={1080} height={1920} fps={30} durationInFrames={EAZI_FRAMES} />
);
