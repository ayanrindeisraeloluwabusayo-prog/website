import { Composition } from "remotion";
import { Sample, FPS, FRAMES } from "./Sample";

export const RemotionRoot = () => (
  <Composition id="Sample" component={Sample} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
);
