# 10 Weird Things You Didn't Know About Ancient Egyptians

A 9:16 short (about 86 s) in the "10 weird things" countdown style (`video-styles/ten-weird-things.md`), made fully in
code: cartoon people in a 3D world, a Kokoro voice, an original music bed, a countdown number and one-word captions.
The script and its sources are in `SCRIPT.md`.

## Make it (in order)

```
K=<folder with kokoro-v1.0.onnx and voices-v1.0.bin>
python3 -I make_voice.py $K                       # voice -> audio/voice.wav, audio/lines.json
python3 -I words_tx.py audio/voice.wav audio/words.json   # word times (pip install faster-whisper)
bash render_stills.sh 1.1 out/stills              # the 55 pictures (toon engine, ~4 min; 0.4 + out/check for a quick look)
python3 -I make_music.py                          # music bed -> audio/music_bed.wav
python3 -I make_cues.py                           # whooshes -> audio/cues.json
node ../../.claude/skills/boris-3d/tools/mix.mjs . --voice audio/voice.wav --music audio/music_bed.wav \
  --cues audio/cues.json --dur 85.9 --music-gain -17 --duck 4 --lufs -14 --out out/mix.m4a
python3 -I make_video.py                          # -> out/final.mp4 (about 5 min; "make_video.py 0 12" for a test)
```

The toon engine needs the Boris kit set up (see CLAUDE.md, "Boris 3D kit").

## Make the next one (another topic)

1. Copy this folder. Write the new `SCRIPT.md` (hook under `## 0 ·`, facts under `## 10 ·` … `## 1 ·`, the end under
   `## 99 ·`), fact-checked, with sources.
2. Run `make_voice.py`, then the word times. `python3 -I plan.py` lists each picture's length once scenes exist.
3. Rewrite `scenes/*.js`: one `still('line+seconds', S => ...)` per picture, about every 1.5 s. Reuse the cast and prop
   helpers in `sets.js` or add new ones.
4. Render the stills at 0.4 into `out/check`, look at them, fix, then render at 1.1 and run the rest.
