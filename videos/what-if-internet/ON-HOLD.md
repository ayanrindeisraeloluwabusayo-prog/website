# What If video: ON HOLD (paused 10 Dec 2026 by the owner)

## Where we are
- v1 (blocky Quaternius characters) was finished and sent; the owner wants far more character acting (80% characters).
- Chosen direction: **Mixamo characters** (free Adobe account; royalty-free commercial use; never share raw files)
  animated with smooth library animations, rendered in our three.js + Remotion scenes (look A, Studio Green family).
- First Mixamo character downloaded: **Aj** (assets-private/mixamo/Aj.fbx). Test: preview/aj-test-fixed.mp4.
- Fixed in Aj: eyes behind the glasses (face pieces drawn with polygon offset; duplicate head bones matched in world
  space), true colours (sRGB textures), warm key + cyan rim light, normal head movement.
- Aj's face sheet has ~60 eye expressions, ~30 mouths, brows: blinking / talking / shock can be added by moving the
  texture offset (grid of 10 x 10 cells: eyes cols 0-5 in pairs, mouths cols 6-8, brows col 9).

## Still to do when we resume
1. Owner downloads the 27 Mixamo animations in MIXAMO-LIST.md (FBX Binary, Without Skin, 30 fps) and sends them.
2. Owner sends screenshots of Characters pages 2 and 3; pick the rest of the cast (ideally Black cartoon characters;
   otherwise test darkening skin on Claire / Amy / Sporty Granny / The Boss).
3. Load Mixamo animations directly (same skeleton: no transfer needed), add blinking + talking mouths from the face sheet,
   phone props in hand, 3D message notifications, soft-shadow/glow post effects.
4. Rebuild the 30-second test, then the full 2:09 video (script, voice and music are already done:
   SCRIPT.md, public/media/voice.mp3, public/music_ponpon.wav).
Known small issue: with the free placeholder animations his knees bow slightly; real Mixamo animations should fix it.

## Tools in place
- src/ual.ts: animation transfer between skeletons (cartoon <- library, Mixamo <- library).
- assets-private/ (git-ignored): quaternius (52 blocky characters), ual1/ual2 (86 CC0 animations), ubc, mixamo.
- Voice: Kokoro 70% am_michael + 30% am_onyx, speed 1.28 (scratchpad kvenv; reinstall per tools/free-voice/README.md).
