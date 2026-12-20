import React from "react";
import { Composition } from "remotion";
import { Preview, DURATION, FPS } from "./Preview";
export const Root: React.FC = () => <Composition id="Preview" component={Preview} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />;
