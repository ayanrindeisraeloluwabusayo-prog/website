# Free voice tools (replace ElevenLabs when credits run out)

- **Narration: Kokoro-82M** (Apache-2.0, github.com/hexgrad/kokoro) through **kokoro-onnx** (MIT,
  github.com/thewh1teagle/kokoro-onnx). Free for commercial use, runs on CPU in about 3 s per sentence.
  `python -I say.py <model_dir> <out_dir> <speed> "<text>" am_michael bm_george ...`
  Model files (not in git, 350 MB): kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx GitHub release
  `model-files-v1.0`. Needs `pip install kokoro-onnx soundfile` and `espeak-ng`.
- **Transcription with word timings: faster-whisper** (MIT, github.com/SYSTRAN/faster-whisper), replaces Scribe.
  `python -I hear.py small.en file.wav [--json]` (writes file.wav.words.json for on-screen word timing).

Samples: videos/voice-samples/kokoro/ (all read the test line word-perfect when checked with Whisper).
- **Voice E (the owner's standard narrator, 17 Dec 2026): `paced_v.py`.** Kokoro blend `am_liam:0.5,bm_george:0.5` at speed
  1.15, each sentence voiced separately, short even gaps (0.22 s, 0.45 s between paragraphs), "7:42" spoken as a time.
  `python3 -I paced_v.py <model_dir> <script.txt> <out.wav>`, then `hear.py small.en <out.wav> --json` for word timings.
- **Storyteller voice (true crime, 23 Dec 2026): `storyteller.sh <script.txt> <out.wav> [1|2]`.** Free, matched by feel to the
  deep cinematic narrator style the owner liked (median pitch 96 Hz, wide 16-17 semitone rise and fall, about 3.6 words a second,
  warm dark tone). Voice 1 = am_onyx 0.45 + am_fenrir 0.35 + am_liam 0.2, pitch range x1.3; voice 2 = am_onyx 0.6 + am_liam 0.4,
  x1.45. Needs `pip install praat-parselmouth`. Not a clone of anyone: Kokoro blend, Praat "Change gender" pitch shaping
  (`shape.py`), and an overall EQ match (`tone_match.py`). Pitch shaping in Praat does not change the words, but check every line
  with `hear.py` anyway: the engine slurs some single words (voice 2 says "free" like "fray"); fix those with phonemes.
  **Owner's pick (24 Dec 2026): voice 1 at the base pace (0.98, gaps 0.5 / 0.75).** The pace is not one speed for the whole video:
  mark the script like a director with `directed.py` tags (`[slow] [fast] [tense] [low] [soft] [pause 0.8]`, `|` for a beat,
  `@fast` alone on a paragraph's first line for the whole paragraph). Fast for build-ups and lists, slow for reveals, a
  pause before a big line. Never drop the pitch on a line: the owner found it scary (24 Dec 2026), so `[low]` now only
  lowers the volume a little and is best left out. Example: `videos/alcala-vox-test/voice/own/cold-directed.txt`.
