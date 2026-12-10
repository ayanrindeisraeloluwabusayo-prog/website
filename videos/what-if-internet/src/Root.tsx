import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import "@fontsource/poppins/800-italic.css";
import React from "react";
import { Composition } from "remotion";
import { Film, FRAMES } from "./Film";

export const RemotionRoot: React.FC = () => (
  <Composition id="Film" component={Film} width={1080} height={1920} fps={30} durationInFrames={FRAMES} />
);
