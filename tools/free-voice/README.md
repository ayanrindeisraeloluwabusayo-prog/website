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
