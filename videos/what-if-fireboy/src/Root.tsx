import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import React from "react";
import { Composition } from "remotion";
import { FireboyFull, FB_FRAMES } from "./Fireboy";

export const RemotionRoot: React.FC = () => (
  <Composition id="FireboyFull" component={FireboyFull} width={1080} height={1920} fps={30} durationInFrames={FB_FRAMES} />
);
