import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900-italic.css";
import "@fontsource/poppins/800-italic.css";
import React from "react";
import { Composition } from "remotion";
import { Film, FRAMES } from "./Film";
import { Film30, CUT_FRAMES } from "./Film2";
import { UalTest } from "./UalTest";
import { MotionSample } from "./MotionSample";
import { AjTest } from "./AjTest";
import { Cave30v2, V2_END, TorchTest, ThumbPose } from "./Cave30v2";
import { BackwardsPreview, BK_PREVIEW, MasterSheet, StickLooks, ToonSheet } from "./Backwards";
import { NoLaw, NL_FRAMES, NL_PREVIEW, NoLawSound, NoLawThumb, NoLawShort, NLS_FRAMES } from "./NoLaw";
import { Cave30, CAVE30_FRAMES } from "./Cave30";
import { CaveVideo, CavePictures, CaveSound, CaveSfxOnly, CAVE_FRAMES } from "./CaveSample";
import { BlenderCouch, COUCH_FRAMES } from "./BlenderCouch";
import { CastTest } from "./CastTest";
import { AjHost, AJ_FRAMES } from "./AjHost";
import { PodcastPreview, PREVIEW_FRAMES } from "./Podcast";
import { ToonPreview, TOON_FRAMES } from "./Toon";
import { ThumbA, ThumbB, ThumbC, ThumbD } from "./Thumbs";
import { P1, P2, P3, P4, Looks, DKnee, DThigh, DSit } from "./Preview";
import { AjProfile } from "./AjProfile";
import { BrainFreezeShort, BrainFreezeSfx, BrainFreezeVoice, BrainFreezeMusic, BrainFreezeSheet, BZ_FRAMES, BZ_SHEET } from "./Bz";
import { OnionShort, OnionSfx, OnionVoice, OnionMusic, OnionSheet, OC_FRAMES, OC_SHEET } from "./Oc";
import { PlaneWindowShort, PlaneWindowSfx, PlaneWindowVoice, PlaneWindowMusic, PlaneWindowSheet, PW_FRAMES, PW_SHEET } from "./Pw";
import { MoviePunchShort, MoviePunchSfx, MoviePunchVoice, MoviePunchMusic, MoviePunchSheet, MP_FRAMES, MP_SHEET } from "./Mp";
import { TallCurseShort, TallCurseSfx, TallCurseVoice, TallCurseMusic, TallCurseSheet, TC_FRAMES, TC_SHEET } from "./Tc";
import { BodyTrollShort, BodyTrollSfx, BodyTrollVoice, BodyTrollMusic, BodyTrollSheet, BT_FRAMES, BT_SHEET } from "./Bt";
import { YoungestShort, YoungestSfx, YoungestVoice, YoungestMusic, YoungestSheet, YS_FRAMES, YS_SHEET } from "./Ys";
import { BffSeat, BffSeat30, BffSeatSfx, BffSeatVoice, BffSeatMusic, BffSeatSheet, BS_FRAMES, BS30_FRAMES, BS_SHEET } from "./Bs";
import { FamGroupShort, FamGroupSfx, FamGroupVoice, FamGroupMusic, FamGroupSheet, FG_FRAMES, FG_SHEET } from "./FamGroup";
import { BulbShort, BulbSfx, BulbVoice, BulbMusic, BulbSheet, XB_FRAMES, XB_SHEET } from "./Bulb";
import { XmasShort, XmasSfx, XmasVoice, XmasMusic, XmasSheet, XM_FRAMES, XM_SHEET } from "./Xmas";
import { RatShort, RatSfx, RatVoice, RatMusic, RatSheet, RT_FRAMES, RT_SHEET } from "./Rat";
import { SnoozeShort, SnoozeSfx, SnoozeVoice, SnoozeMusic, SnoozeSheet, SZ_FRAMES, SZ_SHEET } from "./Snooze";
import { BorrowShort, BorrowSfx, BorrowVoice, BorrowMusic, BorrowSheet, BF_FRAMES, BF_SHEET } from "./Borrow";
import { RoommateEndA, RoommateEndB, RoommateSheet, RM_END_LEN, RM_SHEET, RoommateShort, RoommateSfx, RoommateVoice, RoommateMusic, RM_FRAMES } from "./Roommate";
import { NeighbourShort, NeighbourSfx, NeighbourVoice, NeighbourMusic, NB_FRAMES, NeighbourTest, NeighbourTestSfx, NeighbourTestVoice, NeighbourTestMusic, NeighbourSheet, NB_TEST, NB_SHEET } from "./Neighbour";
import { AjBanner, AjBannerSafe } from "./AjBanner";
import { MosquitoShort, MosquitoSfx, MosquitoVoice, MosquitoMusic, MQ_FRAMES, MosquitoTest, MosquitoTestSfx, MosquitoTestVoice, MosquitoTestMusic, MosquitoSheet, MQ_TEST, MQ_SHEET } from "./Mosquito";
import { OnePercent2, OnePercent2FullSfx, OnePercent2FullVoice, OnePercent2Music, OP2_FRAMES, OnePercent2Test, OnePercent2Sfx, OnePercent2Voice, OnePercent2Sheet, OP2_TEST, OP2_SHEET } from "./OnePercent2";
import { OnePercent, OnePercentSfx, OnePercentVoice, OnePercentSheet, OnePercentPortrait, OP_FRAMES, OP_SHEET } from "./OnePercent";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BrainFreeze" component={BrainFreezeShort} width={1080} height={1920} fps={24} durationInFrames={BZ_FRAMES} />
    <Composition id="BrainFreezeSheet" component={BrainFreezeSheet} width={1080} height={1920} fps={24} durationInFrames={BZ_SHEET} />
    <Composition id="BrainFreezeSfx" component={BrainFreezeSfx} width={320} height={180} fps={24} durationInFrames={BZ_FRAMES} />
    <Composition id="BrainFreezeVoice" component={BrainFreezeVoice} width={320} height={180} fps={24} durationInFrames={BZ_FRAMES} />
    <Composition id="BrainFreezeMusic" component={BrainFreezeMusic} width={320} height={180} fps={24} durationInFrames={BZ_FRAMES} />
    <Composition id="Onion" component={OnionShort} width={1080} height={1920} fps={24} durationInFrames={OC_FRAMES} />
    <Composition id="OnionSheet" component={OnionSheet} width={1080} height={1920} fps={24} durationInFrames={OC_SHEET} />
    <Composition id="OnionSfx" component={OnionSfx} width={320} height={180} fps={24} durationInFrames={OC_FRAMES} />
    <Composition id="OnionVoice" component={OnionVoice} width={320} height={180} fps={24} durationInFrames={OC_FRAMES} />
    <Composition id="OnionMusic" component={OnionMusic} width={320} height={180} fps={24} durationInFrames={OC_FRAMES} />
    <Composition id="PlaneWindow" component={PlaneWindowShort} width={1080} height={1920} fps={24} durationInFrames={PW_FRAMES} />
    <Composition id="PlaneWindowSheet" component={PlaneWindowSheet} width={1080} height={1920} fps={24} durationInFrames={PW_SHEET} />
    <Composition id="PlaneWindowSfx" component={PlaneWindowSfx} width={320} height={180} fps={24} durationInFrames={PW_FRAMES} />
    <Composition id="PlaneWindowVoice" component={PlaneWindowVoice} width={320} height={180} fps={24} durationInFrames={PW_FRAMES} />
    <Composition id="PlaneWindowMusic" component={PlaneWindowMusic} width={320} height={180} fps={24} durationInFrames={PW_FRAMES} />
    <Composition id="MoviePunch" component={MoviePunchShort} width={1080} height={1920} fps={24} durationInFrames={MP_FRAMES} />
    <Composition id="MoviePunchSheet" component={MoviePunchSheet} width={1080} height={1920} fps={24} durationInFrames={MP_SHEET} />
    <Composition id="MoviePunchSfx" component={MoviePunchSfx} width={320} height={180} fps={24} durationInFrames={MP_FRAMES} />
    <Composition id="MoviePunchVoice" component={MoviePunchVoice} width={320} height={180} fps={24} durationInFrames={MP_FRAMES} />
    <Composition id="MoviePunchMusic" component={MoviePunchMusic} width={320} height={180} fps={24} durationInFrames={MP_FRAMES} />
    <Composition id="TallCurse" component={TallCurseShort} width={1080} height={1920} fps={24} durationInFrames={TC_FRAMES} />
    <Composition id="TallCurseSheet" component={TallCurseSheet} width={1080} height={1920} fps={24} durationInFrames={TC_SHEET} />
    <Composition id="TallCurseSfx" component={TallCurseSfx} width={320} height={180} fps={24} durationInFrames={TC_FRAMES} />
    <Composition id="TallCurseVoice" component={TallCurseVoice} width={320} height={180} fps={24} durationInFrames={TC_FRAMES} />
    <Composition id="TallCurseMusic" component={TallCurseMusic} width={320} height={180} fps={24} durationInFrames={TC_FRAMES} />
    <Composition id="BodyTroll" component={BodyTrollShort} width={1080} height={1920} fps={24} durationInFrames={BT_FRAMES} />
    <Composition id="BodyTrollSheet" component={BodyTrollSheet} width={1080} height={1920} fps={24} durationInFrames={BT_SHEET} />
    <Composition id="BodyTrollSfx" component={BodyTrollSfx} width={320} height={180} fps={24} durationInFrames={BT_FRAMES} />
    <Composition id="BodyTrollVoice" component={BodyTrollVoice} width={320} height={180} fps={24} durationInFrames={BT_FRAMES} />
    <Composition id="BodyTrollMusic" component={BodyTrollMusic} width={320} height={180} fps={24} durationInFrames={BT_FRAMES} />
    <Composition id="Youngest" component={YoungestShort} width={1080} height={1920} fps={24} durationInFrames={YS_FRAMES} />
    <Composition id="YoungestSheet" component={YoungestSheet} width={1080} height={1920} fps={24} durationInFrames={YS_SHEET} />
    <Composition id="YoungestSfx" component={YoungestSfx} width={320} height={180} fps={24} durationInFrames={YS_FRAMES} />
    <Composition id="YoungestVoice" component={YoungestVoice} width={320} height={180} fps={24} durationInFrames={YS_FRAMES} />
    <Composition id="YoungestMusic" component={YoungestMusic} width={320} height={180} fps={24} durationInFrames={YS_FRAMES} />
    <Composition id="BffSeat" component={BffSeat} width={1080} height={1920} fps={24} durationInFrames={BS_FRAMES} />
    <Composition id="BffSeat30" component={BffSeat30} width={1080} height={1920} fps={24} durationInFrames={BS30_FRAMES} />
    <Composition id="BffSeatSheet" component={BffSeatSheet} width={1080} height={1920} fps={24} durationInFrames={BS_SHEET} />
    <Composition id="BffSeatSfx" component={BffSeatSfx} width={320} height={180} fps={24} durationInFrames={BS_FRAMES} />
    <Composition id="BffSeatVoice" component={BffSeatVoice} width={320} height={180} fps={24} durationInFrames={BS_FRAMES} />
    <Composition id="BffSeatMusic" component={BffSeatMusic} width={320} height={180} fps={24} durationInFrames={BS_FRAMES} />
    <Composition id="FamGroup" component={FamGroupShort} width={1080} height={1920} fps={24} durationInFrames={FG_FRAMES} />
    <Composition id="FamGroupSheet" component={FamGroupSheet} width={1080} height={1920} fps={24} durationInFrames={FG_SHEET} />
    <Composition id="FamGroupSfx" component={FamGroupSfx} width={320} height={180} fps={24} durationInFrames={FG_FRAMES} />
    <Composition id="FamGroupVoice" component={FamGroupVoice} width={320} height={180} fps={24} durationInFrames={FG_FRAMES} />
    <Composition id="FamGroupMusic" component={FamGroupMusic} width={320} height={180} fps={24} durationInFrames={FG_FRAMES} />
    <Composition id="Bulb" component={BulbShort} width={1080} height={1920} fps={24} durationInFrames={XB_FRAMES} />
    <Composition id="BulbSheet" component={BulbSheet} width={1080} height={1920} fps={24} durationInFrames={XB_SHEET} />
    <Composition id="BulbSfx" component={BulbSfx} width={320} height={180} fps={24} durationInFrames={XB_FRAMES} />
    <Composition id="BulbVoice" component={BulbVoice} width={320} height={180} fps={24} durationInFrames={XB_FRAMES} />
    <Composition id="BulbMusic" component={BulbMusic} width={320} height={180} fps={24} durationInFrames={XB_FRAMES} />
    <Composition id="Xmas" component={XmasShort} width={1080} height={1920} fps={24} durationInFrames={XM_FRAMES} />
    <Composition id="XmasSheet" component={XmasSheet} width={1080} height={1920} fps={24} durationInFrames={XM_SHEET} />
    <Composition id="XmasSfx" component={XmasSfx} width={320} height={180} fps={24} durationInFrames={XM_FRAMES} />
    <Composition id="XmasVoice" component={XmasVoice} width={320} height={180} fps={24} durationInFrames={XM_FRAMES} />
    <Composition id="XmasMusic" component={XmasMusic} width={320} height={180} fps={24} durationInFrames={XM_FRAMES} />
    <Composition id="Rat" component={RatShort} width={1080} height={1920} fps={24} durationInFrames={RT_FRAMES} />
    <Composition id="RatSheet" component={RatSheet} width={1080} height={1920} fps={24} durationInFrames={RT_SHEET} />
    <Composition id="RatSfx" component={RatSfx} width={320} height={180} fps={24} durationInFrames={RT_FRAMES} />
    <Composition id="RatVoice" component={RatVoice} width={320} height={180} fps={24} durationInFrames={RT_FRAMES} />
    <Composition id="RatMusic" component={RatMusic} width={320} height={180} fps={24} durationInFrames={RT_FRAMES} />
    <Composition id="Snooze" component={SnoozeShort} width={1080} height={1920} fps={24} durationInFrames={SZ_FRAMES} />
    <Composition id="SnoozeSheet" component={SnoozeSheet} width={1080} height={1920} fps={24} durationInFrames={SZ_SHEET} />
    <Composition id="SnoozeSfx" component={SnoozeSfx} width={320} height={180} fps={24} durationInFrames={SZ_FRAMES} />
    <Composition id="SnoozeVoice" component={SnoozeVoice} width={320} height={180} fps={24} durationInFrames={SZ_FRAMES} />
    <Composition id="SnoozeMusic" component={SnoozeMusic} width={320} height={180} fps={24} durationInFrames={SZ_FRAMES} />
    <Composition id="Borrow" component={BorrowShort} width={1080} height={1920} fps={24} durationInFrames={BF_FRAMES} />
    <Composition id="BorrowSheet" component={BorrowSheet} width={1080} height={1920} fps={24} durationInFrames={BF_SHEET} />
    <Composition id="BorrowSfx" component={BorrowSfx} width={320} height={180} fps={24} durationInFrames={BF_FRAMES} />
    <Composition id="BorrowVoice" component={BorrowVoice} width={320} height={180} fps={24} durationInFrames={BF_FRAMES} />
    <Composition id="BorrowMusic" component={BorrowMusic} width={320} height={180} fps={24} durationInFrames={BF_FRAMES} />
    <Composition id="RoommateEndA" component={RoommateEndA} width={1080} height={1920} fps={24} durationInFrames={RM_END_LEN} />
    <Composition id="RoommateEndB" component={RoommateEndB} width={1080} height={1920} fps={24} durationInFrames={RM_END_LEN} />
    <Composition id="RoommateSheet" component={RoommateSheet} width={1080} height={1920} fps={24} durationInFrames={RM_SHEET} />
    <Composition id="Roommate" component={RoommateShort} width={1080} height={1920} fps={24} durationInFrames={RM_FRAMES} />
    <Composition id="RoommateSfx" component={RoommateSfx} width={320} height={180} fps={24} durationInFrames={RM_FRAMES} />
    <Composition id="RoommateVoice" component={RoommateVoice} width={320} height={180} fps={24} durationInFrames={RM_FRAMES} />
    <Composition id="RoommateMusic" component={RoommateMusic} width={320} height={180} fps={24} durationInFrames={RM_FRAMES} />
    <Composition id="Neighbour" component={NeighbourShort} width={1080} height={1920} fps={24} durationInFrames={NB_FRAMES} />
    <Composition id="NeighbourSfx" component={NeighbourSfx} width={320} height={180} fps={24} durationInFrames={NB_FRAMES} />
    <Composition id="NeighbourVoice" component={NeighbourVoice} width={320} height={180} fps={24} durationInFrames={NB_FRAMES} />
    <Composition id="NeighbourMusic" component={NeighbourMusic} width={320} height={180} fps={24} durationInFrames={NB_FRAMES} />
    <Composition id="NeighbourTest" component={NeighbourTest} width={1080} height={1920} fps={24} durationInFrames={NB_TEST} />
    <Composition id="NeighbourTestSfx" component={NeighbourTestSfx} width={320} height={180} fps={24} durationInFrames={NB_TEST} />
    <Composition id="NeighbourTestVoice" component={NeighbourTestVoice} width={320} height={180} fps={24} durationInFrames={NB_TEST} />
    <Composition id="NeighbourTestMusic" component={NeighbourTestMusic} width={320} height={180} fps={24} durationInFrames={NB_TEST} />
    <Composition id="NeighbourSheet" component={NeighbourSheet} width={1080} height={1920} fps={24} durationInFrames={NB_SHEET} />
    <Composition id="AjBanner" component={AjBanner} width={2560} height={1440} fps={24} durationInFrames={4} />
    <Composition id="AjBannerSafe" component={AjBannerSafe} width={2560} height={1440} fps={24} durationInFrames={4} />
    <Composition id="AjProfile" component={AjProfile} width={1080} height={1080} fps={24} durationInFrames={4} />
    <Composition id="Mosquito" component={MosquitoShort} width={1080} height={1920} fps={24} durationInFrames={MQ_FRAMES} />
    <Composition id="MosquitoSfx" component={MosquitoSfx} width={320} height={180} fps={24} durationInFrames={MQ_FRAMES} />
    <Composition id="MosquitoVoice" component={MosquitoVoice} width={320} height={180} fps={24} durationInFrames={MQ_FRAMES} />
    <Composition id="MosquitoMusic" component={MosquitoMusic} width={320} height={180} fps={24} durationInFrames={MQ_FRAMES} />
    <Composition id="MosquitoTest" component={MosquitoTest} width={1080} height={1920} fps={24} durationInFrames={MQ_TEST} />
    <Composition id="MosquitoTestSfx" component={MosquitoTestSfx} width={320} height={180} fps={24} durationInFrames={MQ_TEST} />
    <Composition id="MosquitoTestVoice" component={MosquitoTestVoice} width={320} height={180} fps={24} durationInFrames={MQ_TEST} />
    <Composition id="MosquitoTestMusic" component={MosquitoTestMusic} width={320} height={180} fps={24} durationInFrames={MQ_TEST} />
    <Composition id="MosquitoSheet" component={MosquitoSheet} width={1080} height={1920} fps={24} durationInFrames={MQ_SHEET} />
    <Composition id="OnePercent2" component={OnePercent2} width={1080} height={1920} fps={24} durationInFrames={OP2_FRAMES} />
    <Composition id="OnePercent2FullSfx" component={OnePercent2FullSfx} width={320} height={180} fps={24} durationInFrames={OP2_FRAMES} />
    <Composition id="OnePercent2FullVoice" component={OnePercent2FullVoice} width={320} height={180} fps={24} durationInFrames={OP2_FRAMES} />
    <Composition id="OnePercent2Music" component={OnePercent2Music} width={320} height={180} fps={24} durationInFrames={OP2_FRAMES} />
    <Composition id="OnePercent2Test" component={OnePercent2Test} width={1080} height={1920} fps={24} durationInFrames={OP2_TEST} />
    <Composition id="OnePercent2Sfx" component={OnePercent2Sfx} width={320} height={180} fps={24} durationInFrames={OP2_TEST} />
    <Composition id="OnePercent2Voice" component={OnePercent2Voice} width={320} height={180} fps={24} durationInFrames={OP2_TEST} />
    <Composition id="OnePercent2Sheet" component={OnePercent2Sheet} width={1080} height={1920} fps={24} durationInFrames={OP2_SHEET} />
    <Composition id="OnePercent" component={OnePercent} width={1080} height={1920} fps={24} durationInFrames={OP_FRAMES} />
    <Composition id="OnePercentSfx" component={OnePercentSfx} width={320} height={180} fps={24} durationInFrames={OP_FRAMES} />
    <Composition id="OnePercentVoice" component={OnePercentVoice} width={320} height={180} fps={24} durationInFrames={OP_FRAMES} />
    <Composition id="OnePercentSheet" component={OnePercentSheet} width={1080} height={1920} fps={24} durationInFrames={OP_SHEET} />
    <Composition id="OnePercentPortrait" component={OnePercentPortrait} width={512} height={512} fps={24} durationInFrames={1} />
    <Composition id="Toon" component={ToonPreview} width={1080} height={1920} fps={30} durationInFrames={TOON_FRAMES} />
    <Composition id="Podcast" component={PodcastPreview} width={1080} height={1920} fps={30} durationInFrames={PREVIEW_FRAMES} />
    <Composition id="AjHost" component={AjHost} width={1080} height={1920} fps={30} durationInFrames={AJ_FRAMES} />
    <Composition id="CastTest" component={CastTest} width={1920} height={1080} fps={30} durationInFrames={60} />
    <Composition id="BlenderCouch" component={BlenderCouch} width={1080} height={1920} fps={30} durationInFrames={COUCH_FRAMES} />
    <Composition id="NoLaw" component={NoLaw} width={1920} height={1080} fps={24} durationInFrames={NL_FRAMES} />
    <Composition id="NoLawSound" component={NoLawSound} width={320} height={180} fps={24} durationInFrames={NL_FRAMES} />
    <Composition id="NoLawPreview" component={NoLaw} width={1920} height={1080} fps={24} durationInFrames={NL_PREVIEW} />
    <Composition id="MasterSheet" component={MasterSheet} width={1920} height={1080} fps={24} durationInFrames={24} />
    <Composition id="ToonSheet" component={ToonSheet} width={1920} height={1080} fps={24} durationInFrames={16} />
    <Composition id="StickLooks" component={StickLooks} width={1920} height={1080} fps={24} durationInFrames={8} />
    <Composition id="BackwardsPreview" component={BackwardsPreview} width={1920} height={1080} fps={24} durationInFrames={BK_PREVIEW} />
    <Composition id="NoLawShort" component={NoLawShort} width={1080} height={1920} fps={24} durationInFrames={NLS_FRAMES} />
    <Composition id="NoLawThumb" component={NoLawThumb} width={1920} height={1080} fps={24} durationInFrames={4} />
    <Composition id="ThumbPose" component={ThumbPose} width={1920} height={1080} fps={24} durationInFrames={4} />
    <Composition id="TorchTest" component={TorchTest} width={1920} height={1080} fps={24} durationInFrames={30} />
      <Composition id="Cave30v2" component={Cave30v2} width={1920} height={1080} fps={24} durationInFrames={V2_END} />
      <Composition id="Cave30" component={Cave30} width={1920} height={1080} fps={24} durationInFrames={CAVE30_FRAMES} />
    <Composition id="CaveVideo" component={CaveVideo} width={1920} height={1080} fps={30} durationInFrames={CAVE_FRAMES} />
    <Composition id="CaveSound" component={CaveSound} width={1920} height={1080} fps={30} durationInFrames={CAVE_FRAMES} />
    <Composition id="CaveSfxOnly" component={CaveSfxOnly} width={320} height={180} fps={30} durationInFrames={CAVE_FRAMES} />
    <Composition id="CavePictures" component={CavePictures} width={1920} height={1080} fps={30} durationInFrames={CAVE_FRAMES} />
    <Composition id="AjTest" component={AjTest} width={1080} height={1920} fps={30} durationInFrames={240} />
    <Composition id="MotionSample" component={MotionSample} width={1080} height={1920} fps={30} durationInFrames={180} />
    <Composition id="UalTest" component={UalTest} width={1080} height={1920} fps={30} durationInFrames={150} />
    <Composition id="Film30" component={Film30} width={1080} height={1920} fps={30} durationInFrames={CUT_FRAMES} />
    <Composition id="Film" component={Film} width={1080} height={1920} fps={30} durationInFrames={FRAMES} />
    {([["ThumbA", ThumbA], ["ThumbB", ThumbB], ["ThumbC", ThumbC], ["ThumbD", ThumbD], ["P1", P1], ["P2", P2], ["P3", P3], ["P4", P4], ["Looks", Looks], ["DKnee", DKnee], ["DThigh", DThigh], ["DSit", DSit]] as const).map(([id, C]) => (
      <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={1} />))}
  </>
);
