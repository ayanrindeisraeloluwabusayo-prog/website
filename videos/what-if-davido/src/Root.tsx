import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import React from "react";
import { Composition } from "remotion";
import { DavidoVideo, DAVIDO_FRAMES } from "./Davido";

export const RemotionRoot: React.FC = () => (
  <Composition id="Davido" component={DavidoVideo} width={1080} height={1920} fps={30} durationInFrames={DAVIDO_FRAMES} />
);
