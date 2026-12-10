import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import React from "react";
import { Composition } from "remotion";
import { DavidoVideo, DAVIDO_FRAMES } from "./Davido";
import { Davido15, TEST_FRAMES, DavidoFull, FULL_FRAMES } from "./Davido2";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="DavidoFull" component={DavidoFull} width={1080} height={1920} fps={30} durationInFrames={FULL_FRAMES} />
  <Composition id="D15x12" component={Davido15} width={1080} height={1920} fps={30} durationInFrames={TEST_FRAMES} defaultProps={{ v: "12" as const }} />
  <Composition id="D15x20" component={Davido15} width={1080} height={1920} fps={30} durationInFrames={TEST_FRAMES} defaultProps={{ v: "20" as const }} />
  <Composition id="Davido" component={DavidoVideo} width={1080} height={1920} fps={30} durationInFrames={DAVIDO_FRAMES} />
  </>
);
