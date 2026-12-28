import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/anton/400.css";
import React from "react";
import { Composition } from "remotion";
import { LookA, LookB, LookC } from "./Looks";
import { Okene, OKENE_FRAMES, OkeneEp, START as OK_S, END as OK_E } from "./ep1/Okene";
import { Ch7, C7 } from "./ep1/ch7";
import { Ch6, C6 } from "./ep1/ch6";
import { Ch5, C5 } from "./ep1/ch5";
import { Ch4, C4 } from "./ep1/ch4";
import { Ch3, C3 } from "./ep1/ch3";
import { Ch1, C1 } from "./ep1/ch1";
import { Hook, HOOK, Close, CLOSE } from "./ep1/bookends";
import { chapterFrames } from "./ep1/chapter";
import { T2a, T2b, T2c, T2d } from "./ep2/thumbs";
import { ThumbA, ThumbB, ThumbC, ThumbD, ThumbD2, ThumbE, ThumbF, ThumbG, ThumbH, ThumbI, ThumbJ, Pfp1, Pfp2, Pfp3, Banner } from "./ep1/thumbs";
import { RichA, RichB, RichC } from "./Rich";
import { Ch7 as E2Ch7 } from "./ep2/ch7";
import { Ch6 as E2Ch6 } from "./ep2/ch6";
import { Ch5 as E2Ch5 } from "./ep2/ch5";
import { Ch4 as E2Ch4 } from "./ep2/ch4";
import { Ch3 as E2Ch3 } from "./ep2/ch3";
import { Ch2 as E2Ch2 } from "./ep2/ch2";
import { Ch1 as E2Ch1 } from "./ep2/ch1";
import { Hook as E2Hook } from "./ep2/hook";
import { Close as E2Close } from "./ep2/close";
import { partFrames } from "./ep2/ep";
import { ActorTest, TEST_CLIPS, CastSheet } from "./ep2/ActorTest";
import { AnnSample, ANN_FRAMES, AnnCheck, CHECK_T } from "./ep2/AnnSample";
import { SampleB, SampleBD, Thumb, SAMPLE_FRAMES, FPS } from "./Sample";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AnnSample" component={AnnSample} width={1280} height={720} fps={24} durationInFrames={ANN_FRAMES} />
    <Composition id="AnnCheck" component={AnnCheck} width={960} height={540} fps={24} durationInFrames={CHECK_T.length} />
    <Composition id="E2ch7" component={E2Ch7} width={1280} height={720} fps={24} durationInFrames={partFrames("ch7")} />
    <Composition id="E2ch6" component={E2Ch6} width={1280} height={720} fps={24} durationInFrames={partFrames("ch6")} />
    <Composition id="E2ch5" component={E2Ch5} width={1280} height={720} fps={24} durationInFrames={partFrames("ch5")} />
    <Composition id="E2ch4" component={E2Ch4} width={1280} height={720} fps={24} durationInFrames={partFrames("ch4")} />
    <Composition id="E2ch3" component={E2Ch3} width={1280} height={720} fps={24} durationInFrames={partFrames("ch3")} />
    <Composition id="E2ch2" component={E2Ch2} width={1280} height={720} fps={24} durationInFrames={partFrames("ch2")} />
    <Composition id="E2ch1" component={E2Ch1} width={1280} height={720} fps={24} durationInFrames={partFrames("ch1")} />
    <Composition id="E2hook" component={E2Hook} width={1280} height={720} fps={24} durationInFrames={partFrames("hook")} />
    <Composition id="E2close" component={E2Close} width={1280} height={720} fps={24} durationInFrames={partFrames("close")} />
    <Composition id="CastSheet" component={CastSheet} width={540} height={720} fps={24} durationInFrames={400} />
    <Composition id="ActorTest" component={ActorTest} width={960} height={540} fps={24} durationInFrames={TEST_CLIPS.length * 3} />
    <Composition id="SampleB" component={SampleB} width={1920} height={1080} fps={FPS} durationInFrames={SAMPLE_FRAMES} />
    <Composition id="SampleBD" component={SampleBD} width={1920} height={1080} fps={FPS} durationInFrames={SAMPLE_FRAMES} />
    <Composition id="Thumb" component={Thumb} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    {([["ThumbA", ThumbA], ["ThumbB", ThumbB], ["ThumbC", ThumbC], ["ThumbD", ThumbD], ["ThumbD2", ThumbD2], ["ThumbE", ThumbE], ["ThumbF", ThumbF], ["ThumbG", ThumbG], ["ThumbH", ThumbH], ["ThumbI", ThumbI], ["ThumbJ", ThumbJ], ["T2a", T2a], ["T2b", T2b], ["T2c", T2c], ["T2d", T2d]] as const).map(([id, C]) => <Composition key={id} id={id} component={C} width={1920} height={1080} fps={24} durationInFrames={1} />)}
    {([["Pfp1", Pfp1], ["Pfp2", Pfp2], ["Pfp3", Pfp3]] as const).map(([id, C]) => <Composition key={id} id={id} component={C} width={800} height={800} fps={24} durationInFrames={1} />)}
    <Composition id="Banner" component={Banner} width={2560} height={1440} fps={24} durationInFrames={1} />
    <Composition id="Hook" component={Hook} width={1280} height={720} fps={24} durationInFrames={chapterFrames(HOOK.start, HOOK.end)} />
    <Composition id="Close" component={Close} width={1280} height={720} fps={24} durationInFrames={chapterFrames(CLOSE.start, CLOSE.end)} />
    <Composition id="Ch1" component={Ch1} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C1.start, C1.end)} />
    <Composition id="Ch3" component={Ch3} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C3.start, C3.end)} />
    <Composition id="Ch4" component={Ch4} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C4.start, C4.end)} />
    <Composition id="Ch5" component={Ch5} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C5.start, C5.end)} />
    <Composition id="Ch6" component={Ch6} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C6.start, C6.end)} />
    <Composition id="Ch7" component={Ch7} width={1280} height={720} fps={24} durationInFrames={chapterFrames(C7.start, C7.end)} />
    <Composition id="Ch2" component={OkeneEp} width={1280} height={720} fps={24} durationInFrames={chapterFrames(OK_S, OK_E)} />
    <Composition id="Okene" component={Okene} width={1920} height={1080} fps={24} durationInFrames={OKENE_FRAMES} />
    <Composition id="RichA" component={RichA} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="RichB" component={RichB} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="RichC" component={RichC} width={1920} height={1080} fps={24} durationInFrames={120} />
    <Composition id="LookA" component={LookA} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookB" component={LookB} width={1920} height={1080} fps={24} durationInFrames={1} />
    <Composition id="LookC" component={LookC} width={1920} height={1080} fps={24} durationInFrames={1} />
  </>
);
