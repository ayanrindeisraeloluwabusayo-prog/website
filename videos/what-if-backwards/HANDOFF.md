# Handoff: "What If You Met Yourself… Coming Backwards?" (state on 16 Dec 2026)

Read this first in a new session. Everything the owner decided in the long chat that built this video.

## Owner decisions
- Topic: number 1 of the Tenet-inspired list. Script: `SCRIPT.md` (palindrome structure: 7:42 → FORWARD → THE DOOR →
  BACKWARD → 7:42). Ideas from the film only; no copied lines, names or scenes.
- No research, scientists, dates or history in scripts any more; no hour-by-hour structure (also in
  `video-styles/long-form-what-if.md`). No background music (CLAUDE.md "Music choice").
- Long-form YouTube, 16:9, under 8 minutes; Voice E (Kokoro am_liam:0.5,bm_george:0.5, speed 1.15, free tools only; chosen 17 Dec 2026, replaces Fenrir).
- Our own 3D engine (three.js in Remotion), NOT Blender (owner agreed after seeing the speed difference).
- Character: the owner rejected the plain stickman and the "stiff, boxy" coded versions. The MASTER is the owner's
  sheet (round head, smooth one-piece white body, gloved 5-finger hands, chunky trainers, simple face with heavy lids
  and thin brows; front view at `style/figures/front-for-meshy.png`). Black = forward you, white = backward you.
- Clothes change with the scene (pyjamas / sleep clothes in the bedroom), and the face (lids, brows, lashes, mouth)
  acts every line.
- Framing for phones: room above heads; faces and text out of the top and bottom ~12%.

## Where it stands
- `model/stickman-trellis.glb`: the master character (TRELLIS, free). RIGGED on 17 Dec 2026 onto Aj's REAL Mixamo skeleton in
  our own code (`../what-if-internet/src/masterFigure.tsx`, see `model/README.md`): bones fitted to the model, our skin
  weights, bendy gloved hands, the moving face, pyjamas + slippers for the bedroom. Plays Aj's own Mixamo moves.
  (A first try on 16 Dec used a copy of the skeleton and free moves because the Mixamo pass had expired; the owner wanted
  the real one, renewed the pass, and that version was replaced.)
- The 7:42 preview was re-rendered with it and sent to the owner (waiting for their feedback).
- Preview code: `../what-if-internet/src/Backwards.tsx` (`BackwardsPreview`, 7:42 cold open, 36 s, now uses `Master`), sets in
  `backSets.tsx` (moody bedroom), coded figures in `toonFigure.ts` / `smoothBody.ts` / `stickFigure.ts` (fallbacks).
- Voice for the preview: Voice E since 17 Dec 2026 (`tools/free-voice/paced_v.py`): `voice/c00.txt`, `voice/w00.json`, timings in
  `../what-if-internet/src/backWords.ts`; audio `../what-if-internet/public/media/backwards/v00.mp3`.
- Render speed measured: ~0.75 s per frame incl. sound → 10 min video ≈ 3 h, 18 min ≈ 5-5.5 h (render in chapters).

## Other open items from the same chat
- No-law video: delivered and posted; Short 1 (cold open) delivered. Owner may want Short 1 without music, and
  Shorts 2-4 (island boys, NY blackout, Montreal) later.
- Cave video thumbnail: low click rate (1.2%); offered new, clearer thumbnails ("TRAPPED. 30 DAYS.").
- Free 3D sites: Meshy and Tripo lock downloads (paid). Hunyuan3D-2 needs a Hugging Face Read token for more than a
  tiny free allowance (optional; add in the environment's Network secrets for `tencent-hunyuan3d-2.hf.space`).
