# Preview: "What If You Met Yourself… Coming Backwards?" (first ~65 s, long-form sci-fi series)

The owner's documentary-3D plan (`video-styles/long-form-documentary-3d.md`) tried for real on the first minute of the script
(`videos/what-if-backwards/SCRIPT.md`: 7:42 cold open to the bus arriving in reverse).

- **Sets:** built in Blender 4.0 (apt build, headless, EEVEE on the processor): `blender/bedroom.py` (bedroom before dawn,
  rain, red 7:42 clock) and `blender/street.py` (bus stop on a foggy street at dawn, the bus). Shared helpers in `blender/lib.py`.
- **Cast:** Mixamo Aj (you), Elizabeth (the girl; Mixamo's "Kaya" now downloads a different, male character), Remy (commuter),
  posed with Mixamo moves (`Thinking`, `Picking_Up`, `Standing_Idle`, `Walking`, `Drinking`, `Standing_Greeting`, `Texting`).
  FBX files stay out of git (`assets-private/`), get them with `tools/mixamo/` as in `videos/what-if-backwards/model/README.md`.
- **Layers per shot:** `bgclean` (set without the cast), `bgshadow` (half size, the cast's shadows only), `ch` (cast only, set as
  holdout), `fg` (foreground pieces: the phone, the bus, Aj's shoulder). `tools/prep_plates.py` folds the shadows into
  `public/plates/<shot>_bg.jpg` and writes the projected points (clock, phone screen corners, tea, vanishing point) to `src/pts.ts`.
  Run: `blender -b --python blender/bedroom.py -- plates [b01 b02 …]` (same for street.py). `PREVIEW=1` renders tiny test frames.
- **Motion (Remotion):** `src/Preview.tsx` (shot list, camera push/pan per layer for parallax, depth blur, transitions: zoom-through,
  whip pan, light wipe through the doorway) and `src/fx.tsx` (rain on the glass, dust, cracks closing one by one on the screen,
  glass flying back, steam sinking into the cup, fog banks, grain).
- **Voice:** Voice E full narration, cut after "Nobody else even looks up." (63.95 s). Captions = the script word for word
  (`tools/captions.py`, times from a Whisper transcription).
- **Sound:** `tools/mix.py`: real Freesound CC0 effects (`public/sfx/_sounds.txt`), ducked 14 dB under the voice, effects 24 LU
  under the voice, mix -14 LUFS. No music.
- Plates (`plates/`, `public/plates/`) and renders (`out/`) are kept out of git; the delivered file is in `final/`.

## How long each stage took (20 Dec 2026, this 4-core cloud machine, no graphics card)
| Stage | Time |
|---|---|
| Cast + moves from Mixamo, voice cut + Whisper timings | ~10 min |
| Blender setup, helper code, building the two sets (incl. low-res layout tests) | ~45 min of work |
| Blender plate renders (17 shots, 2-5 layers each, EEVEE 2304x1296) | ~2 h 5 min of machine time, ~6-8 min per shot; 4 shots re-rendered after checks (~25 min of that) |
| Remotion code (camera, parallax, transitions, rain, cracks, steam, bus) | ~25 min |
| Freesound effects + mix | ~15 min |
| Final video render (Remotion, 1565 frames) | 5 min 15 s |
| Contact sheet, encode, word check | ~5 min |
| **Total** | **about 3 h 50 min** from start to delivery |

For a 15-minute video (~15x the shots, ~250 shots): plate rendering is the bottleneck, ~25-30 h on this machine at this
quality (fewer if sets and angles are reused; lower EEVEE samples halve it). Remotion render ~1.3 h. Set building is a
one-time cost per place, then reused.

## Known issues in this preview
- Remy (the commuter) ended up hidden behind the shelter in the last two street shots, so only she is at the stop.
- The cup is in her right hand in the wide shots and her left hand in the close-up (the fix came after those renders).
- Aj is a stylised character; the sets and Elizabeth are realistic, so he stands out a little.
