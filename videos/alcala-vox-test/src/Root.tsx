import React from "react";
import { Composition } from "remotion";
import { Sample, FPS, FRAMES } from "./Sample";
import { StyleA, StyleB, StyleC, StyleD } from "./Styles";
import { Mix, MIX_FRAMES } from "./Mix";
import { T2, T2_FRAMES } from "./T2";
import { F8, F8_FRAMES } from "./F8";
import { Thumb8 } from "./Thumb8";
import { P2, P2_FRAMES } from "./P2";
import { V8, V8_FRAMES } from "./V8";
import { ThumbA, ThumbB, ThumbC, ThumbD } from "./Thumbs";

export const RemotionRoot = () => (
  <>
    <Composition id="Sample" component={Sample} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
    {[["ThumbA", ThumbA], ["ThumbB", ThumbB], ["ThumbC", ThumbC], ["ThumbD", ThumbD]].map(([id, C]) => <Composition key={id as string} id={id as string} component={C as React.FC} durationInFrames={1} fps={FPS} width={1920} height={1080} />)}
    <Composition id="V8" component={V8} durationInFrames={V8_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="P2" component={P2} durationInFrames={P2_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="F8" component={F8} durationInFrames={F8_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumb8" component={Thumb8} defaultProps={{ v: 1 }} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="T2" component={T2} durationInFrames={T2_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Mix" component={Mix} durationInFrames={MIX_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleA" component={StyleA} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleB" component={StyleB} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleC" component={StyleC} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleD" component={StyleD} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  </>
);
