# "10 weird things" countdown shorts: a frame-by-frame study

Studied 15 Dec 2026 from five vertical shorts the owner uploaded: four "10 weird things you didn't know about …" videos
(a chef, a bodybuilder-actor, a physicist, Vikings) and one story short in the same look (a young Roman kidnapped by pirates).
These notes cover technique only. Never copy their wording, facts list, characters, brands or look, and never show real
people's faces or likenesses. Our version is `videos/weird-egypt` (built in code with the toon engine).

## The numbers (measured)

| | length | shots | average shot | words a second |
|---|---|---|---|---|
| Chef | 64.9 s | 38 | 1.7 s (median 1.45) | about 3.2 |
| Bodybuilder | 63.8 s | 31 | 2.1 s (median 1.8) | 3.7 |
| Physicist | 39.8 s | 24 | 1.7 s | 4.4 |
| Vikings | 70.9 s | 32 | 2.2 s (median 1.4) | 4.0 |
| Pirates story | 157.4 s | 78 | 2.0 s (median 1.75) | 3.4 |

All are 9:16 (they arrived as 360x640; publish at 1080x1920), 30 fps (the story at 24).

## What is on screen

- **The picture**: a believable scene (a real-looking set and body) with a flat cartoon face on top (big white eyes, a
  simple mouth). The joke is the mix: serious world, silly face. Faces change expression from shot to shot.
- **The countdown number** ("10." … "1.") sits top-left in a bold italic comic font, white with a black outline, for
  the whole fact. It is not spoken: the voice only says "First," "Next," and then a bridge line.
- **Captions**: one word at a time (two when a word is tiny: "a week", "of all"), white comic font, thick black outline,
  centred a little below the middle. They change on every spoken word.
- **Shots**: a new picture every 1.4-2.2 s, 3-6 pictures per fact. A wide to set the place, then closer on the
  person, then a detail (the object the fact is about). Pictures hold with a slow push-in; a quick blur whip or zoom
  marks a new fact.
- **Small effects**: sweat drops, tears, stress marks, a ghost overlay, sparkles, speed blur. Never more than one at once.
- **The running gag**: a small background character holding a "follow" sign appears in several shots, not just at the end.

## What you hear

- One fast, punchy narrator (3.2-4.4 words a second), almost no pauses, then a short beat before each new fact.
- A light music bed under the voice, and a whoosh on each new fact.

## How the script is built

1. **Hook (2-3 s)**: "Ten weird things you didn't know about [subject]." over the most dramatic picture.
2. **Fact 10** opens with "First," and **fact 9** with "Next,".
3. **Every fact after that** opens with a short bridge that promises more ("and that's just the warm-up", "it gets
   stranger", "stranger still", "and it doesn't stop there"). Write fresh bridges each time; never reuse theirs.
4. Each fact is 2-4 short sentences: the weird claim, the one detail that makes it real, sometimes a punch line.
5. **Fact 1** is flagged as the weirdest. In the owner's scripts the twist is always introduced with "But here's the twist:".
6. **End**: a one-line call to follow, over the running gag character.

The story version (the pirates short) drops the countdown and tells one true story in the same picture style, with the
same one-word captions and fast cuts, ending on an ironic one-line kicker.

## Where the originals were weak (do better)

- Several "facts" were shaky or myths (horned helmets on screen, unsourced claims). Ours are checked and listed with
  sources in each script; claims that rest on one old writer or one lab test say so ("Herodotus wrote", "may have").
- They show real people's faces, real brands and logos. Ours use invented characters, invented signs, no brands.

## How we build it (no AI pictures)

`videos/weird-egypt` is the template:
- `SCRIPT.md`: the script (`## 10 · Title` per fact) and the sources.
- `make_voice.py`: Kokoro voice (am_fenrir at speed 1.3, short gaps) -> `audio/voice.wav`, `audio/lines.json`; then
  word times from the speech recogniser -> `audio/words.json`.
- `sets.js` + `scenes/*.js`: every picture is a `still('line+seconds', S => ...)` built in the toon engine (cartoon
  people in a 3D world, our own props). `render_stills.sh 1.1 out/stills` draws them (55 pictures in about 4 minutes).
- `make_music.py`: an original music bed made in code; `make_cues.py`: whooshes; `mix.mjs` mixes to -14 LUFS.
- `make_video.py`: cuts, push-ins, blur whips, the countdown number and one-word captions -> `out/final.mp4`.
