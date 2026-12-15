---
name: what-if-cartoon
description: The owner's "What If Polyps video" method (the owner's own name for it, spelled "Polyps"; a voice note may come through as "Police" or similar - it means this). Makes "What if…?" cartoon story videos (vertical 9:16, about 75-90 s) exactly like the masters "What if life was not easy for Mr Eazi?" (videos/what-if-eazi, Dec 11 2026) and "What if Fireboy was an actual fire boy?" (videos/what-if-fireboy, Dec 12 2026) - rounded low-poly toon characters acting out every line in detailed, moving 3D sets, the Fenrir voice read straight at 1.2x, sound design, yellow "What if" hook that is also the cover frame, small yellow outlined captions, label pills, -14 LUFS. Use whenever the owner says "What if", "What If Polyps video", sends a "What if…" script or topic, or asks for a video "like the last one".
---

# What If Polyps video (the owner's saved method)

**Name:** the owner calls this the **"What If Polyps video" method** (spelled "Polyps", confirmed by the owner; a voice
note may come through as "Police").
Whenever the owner says "What if…" or names this method, use everything below without asking again. Small changes
the owner asks for on one video are fine; the stored format stays the same.

**Masters to copy (newest first):**
- `videos/what-if-fireboy` (composition `FireboyFull`, delivered `final/what-if-fireboy-FINAL.mp4`), Dec 12 2026.
- `videos/what-if-eazi` (composition `EaziFull`, delivered `final/what-if-eazi-FINAL.mp4`), Dec 11 2026.
  Start a new video by copying the newest master's project files (`kit.tsx`, `sets1.tsx`, `sets2.tsx`, `lib3.tsx`,
  scripts, `public/sfx`) and its shot structure; only the script, cast and sets change.
- Origin of the look: `videos/what-if-davido` v2 (`DavidoFull`).

The master copy is **`videos/what-if-davido/`**, composition `DavidoFull` in `src/Davido2.tsx`
(delivered as `preview/what-if-davido-v2.mp4`). The owner approved it as THE format for future videos:
"how well detailed it is, the quality, and how there's more going on in the background. It's not just still."
Only the script changes; keep the quality, detail and storytelling.

## What makes it (keep all of these)

1. **Cartoon first.** The characters act out every line. Motion graphics are small extras on top
   (label pills, a phone screen at most once or twice), never the main picture. The owner rejected a version
   that leaned on cards ("stale", "not well detailed").
2. **Living backgrounds.** Every set has something moving: generator smoke, clothes swaying on the line,
   a kid rolling a tyre, a woman frying akara, a neighbour reading the paper, a swinging bulb, confetti,
   crowd bouncing, cash rain. Never a still room with one person in it.
3. **Real acting.** Characters walk (legs bend, arms swing), dance (step-touch), sit on chairs and sofas, fall,
   point, flex, shrug, hand over cash, wag a finger, carry a bucket on the head. Eyebrows lift, eyes look,
   mouths talk with the voice (`lip(g)`), blink. Every move eases in and out: no snapping, no glitching.
4. **Story beats as gags.** Turn each line into a visual joke where possible ("fall back on" = he literally
   falls; "small budget" = pockets turned out; "Lapo baby" = hard cut from mansion to compound).
5. **Camera.** A slow push or drift in every shot, quick cuts inside a line for lists ("same talent / same
   confidence / same energy" = 3 angles), a small zoom punch on key words (`beats` list), shake on impacts.
6. **Look.** Pastel, warm, bright even light, soft shadows. Faceted round heads (16x12 sphere), ball nose,
   dot eyes with a highlight, ball hands. Nigerian settings and details (face-me-I-face-you block with
   burglar bars, danfo, plastic chairs, water drums, generator, palm tree, parlour with a red sofa).
7. **Famous people** (owner's choice): a respectful caricature from their signature look (hair, beard, glasses,
   chains, clothes) plus a green name pill (e.g. "DAVIDO"). No logos, no claims of endorsement.

## Text on screen
- **Hook (first ~2 s, also the thumbnail frame):** "What if" in yellow, the name huge in white, the rest of the
  question at the bottom with the key words in yellow. Poppins 900 italic, thick black outline (`strokeText`).
- **Captions:** small yellow Poppins 800 at chest height (top 1170), black outline 8px, 1-5 words per phrase,
  a small pop on each new phrase.
- **Label pills:** top of frame, green / purple / red / orange / gold, stacked up to three (150, 228, 306).
- **End card:** "What do you **think?**" (think in yellow) with the cast shrugging, plus "COMMENT BELOW 👇".

## Sound
- **Voice (changed 2026-12-11 on the Mr Eazi video):** Kokoro **`am_fenrir`** (the owner's "voice B, bold"), a plain
  natural read like the Human Nature videos: `scripts/natural.py <kokoro-dir> voice/spoken.txt raw.wav am_fenrir 1.25 0.22`
  (speed 1.25 = the owner's "1.2x"), then `tools/free-voice/tighten.py raw.wav raw.wav.words.json out.wav 0.4 0.3`
  (transcribe raw.wav first), then `highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9`.
  **No dramatic pauses**: the owner tried a directed read (`scripts/perform.py`) and disliked it ("it sounds like it's
  cracking"). The old Michael + Onyx blend (`scripts/paced.py`, speed 1.28) was replaced.
  Write a separate spoken text with phonetic spellings for names and Yoruba/Pidgin words (Davido → Dahveedo,
  Omo Baba Olowo → Awmaw Bahbah Awlawwaw, Osun → Awshoon, Mr Eazi → Mister Easy, ASUU → Ahsoo, NEPA → Neepa,
  fra → frah) and keep the real spelling for captions. Check with `k.tokenizer.phonemize(text, "en-us")`.
- **Sound design:** whoosh into every cut, a low boom on hard hits, a comic womp on fails, a riser and ding into
  reveals (`scripts/make_sfx.py public/sfx`), and the music dipping on tense lines (see `SFX` in `videos/what-if-eazi/src/Eazi.tsx`).
- **Music:** NONE by default since 15 Dec 2026 (owner: voice + scene sound effects only, see CLAUDE.md). Only if asked: choose by feel from `sound-library/` (CLAUDE.md). Fit it so its last big hit lands on the end card:
  `scripts/fitcut.py` (shortens a long track with a beat-matched jump) or `scripts/fitpp.py` (lengthens).
  Music sits under the voice with a gentle duck while words play.
- **Loudness:** the final file must be **-14 LUFS, peak about -1 dB** (TikTok / Shorts standard; the owner said
  the earlier -19 LUFS was too quiet). `scripts/loudness.sh in.mp4 out.mp4` does it and the under-30 MB encode.

## Steps for a new script
1. Read the owner's script. Tidy grammar and flow only, keep their jokes and wording. Fact-check every real
   claim (CLAUDE.md) and list the checks in `SCRIPT.md`.
2. New project folder `videos/what-if-<topic>/`: copy `package.json`, `package-lock.json`, `tsconfig.json`,
   `remotion.config.ts`, `.gitignore`, `scripts/` and `src/index.ts` from `videos/what-if-davido`; symlink
   `node_modules` to `../what-if-internet/node_modules` (or run `npm ci`). Copy `src/kit.tsx` (people + sets),
   and the parts of `Davido.tsx` / `Davido2.tsx` you need (Stage, Crowd, TinyStudio, Parlour, Compound, Mansion,
   props, helpers `base`, `lip`, `walk`, `step`, `SIT`, `hit`, camera `Rig`). Keep each project separate.
3. Voice: `voice/display.txt` (captions) and `voice/spoken.txt` (phonetic), then
   `kvenv/bin/python scripts/paced.py <kokoro-dir> voice/spoken.txt raw.wav 1.28 0.10 0.18`, clean with the
   chain above, check it with `tools/free-voice/hear.py small.en voice.wav --json`, then
   `python3 scripts/align2.py voice/display.txt voice.wav.words.json src/speech.ts` and
   `python scripts/voiceenv.py voice.wav src/voiceEnv.ts`.
4. Storyboard: one shot per line or two, cut on word times `F(i)`. For each shot write the set, who acts,
   the action, what moves in the background, the camera move, and any pill. Reuse and extend the sets;
   add new detailed sets when the story needs them (market, classroom, church, office, bus stop…).
5. Check stills of every shot at scale 0.4 (`scripts/stills.mjs`) and fix framing (people cut off, someone
   blocking the hero, props through bodies) before the full render.
6. Send a 30-second preview first when the voice or look changes. Render (`GL=swangle node scripts/render-full.mjs out/full.mp4 0 <last> 1 4 <Comp>`,
   about 0.25 s a frame). **Thumbnail = the hook frame** (the owner's choice): take the frame where the whole "What if…"
   title is on screen, save it as `final/<name>-thumbnail.jpg`, put it in as the first 2 frames (audio delayed 67 ms), then
   `scripts/loudness.sh` (-14 LUFS). Send the one under-30 MB file plus the thumbnail.

## Tools setup (cloud session)
- Kokoro: a Python 3.12 venv with `kokoro-onnx soundfile librosa faster-whisper`; model files
  `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub release "model-files-v1.0"
  (github.com/thewh1teagle/kokoro-onnx/releases). Keep them in the scratchpad, not in git.
- Rendering: Remotion 4 + `@remotion/three` with the pre-installed headless Chromium and `GL=swangle`.
