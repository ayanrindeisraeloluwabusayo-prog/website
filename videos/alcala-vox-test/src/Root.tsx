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
import { Mascot1, Mascot2, Mascot3, Mascot4 } from "./Mascot";
import { MapTest } from "./petito/Test";
import { PT, PT_FRAMES, PV_END } from "./petito/PT";
import { PTThumb } from "./petito/Thumbs";
import { Banner, Logo1, Logo2, Logo3, Logo4, MS1, MS2, MS3, MS4, MSBanner, MSBanner2 } from "./Brand";

export const RemotionRoot = () => (
  <>
    <Composition id="Sample" component={Sample} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
    {[["Mascot1", Mascot1], ["Mascot2", Mascot2], ["Mascot3", Mascot3], ["Mascot4", Mascot4], ["MS1", MS1], ["MS2", MS2], ["MS3", MS3], ["MS4", MS4], ["Logo1", Logo1], ["Logo2", Logo2], ["Logo3", Logo3], ["Logo4", Logo4]].map(([id, C]) => <Composition key={id as string} id={id as string} component={C as React.FC} durationInFrames={1} fps={FPS} width={800} height={800} />)}
    <Composition id="MSBanner2" component={MSBanner2} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="MSBanner" component={MSBanner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    {[["ThumbA", ThumbA], ["ThumbB", ThumbB], ["ThumbC", ThumbC], ["ThumbD", ThumbD]].map(([id, C]) => <Composition key={id as string} id={id as string} component={C as React.FC} durationInFrames={1} fps={FPS} width={1920} height={1080} />)}
    <Composition id="V8" component={V8} durationInFrames={V8_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="P2" component={P2} durationInFrames={P2_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="F8" component={F8} durationInFrames={F8_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumb8" component={Thumb8} defaultProps={{ v: 1 }} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="T2" component={T2} durationInFrames={T2_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Mix" component={Mix} durationInFrames={MIX_FRAMES} fps={FPS} width={1920} height={1080} />
    {[1, 2, 3, 4].map((v) => <Composition key={v} id={`PTThumb${v}`} component={PTThumb} defaultProps={{ v }} durationInFrames={1} fps={FPS} width={1920} height={1080} />)}
    <Composition id="PT" component={PT} durationInFrames={PT_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="PTPreview" component={PT} durationInFrames={Math.ceil(PV_END * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="MapTest" component={MapTest} durationInFrames={3} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleA" component={StyleA} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleB" component={StyleB} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleC" component={StyleC} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="StyleD" component={StyleD} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  </>
);
