# How to stop your phone dying at 1% (YouTube Short, 17 Dec 2026)

First short in the owner's "escalation spiral" style (`video-styles/escalation-shorts.md`, technique only).

- Format: 1080x1920, 24 fps, about 48 s. Code: `../what-if-internet/src/OnePercent.tsx` (composition `OnePercent`),
  sets in `onePctSets.tsx` (Nigerian bedroom, Lagos market street, AJ POWER shops, factory, giant power bank, night street,
  city, government hall, Nigeria map from Natural Earth, calendar, banknote), Nigeria outline in `ngMap.ts`.
- Character: Aj (Mixamo, one outfit throughout). Cast: Big_Vegas (seller), Ty, Kaya, Elizabeth (buyers), The_Boss (official).
  Models and moves are kept out of git: download them as in `../what-if-backwards/model/README.md`.
- Voice E (Kokoro `am_liam:0.5,bm_george:0.5`), speed 1.25 for Shorts (checked word-perfect with Whisper), with a longer
  pause before "Your phone says one percent" and "And dies". Script: `voice/script.txt`; word timings `voice/words.json`
  and `../what-if-internet/src/onePctWords.ts`; audio `../what-if-internet/public/media/onepercent/v.mp3`.
- No music. Freesound CC0 effects in `../what-if-internet/public/sfx/op/` (licences in `_sounds.txt`), ducked under the voice.
- Banknote portrait: composition `OnePercentPortrait` → `public/media/onepercent/portrait.png`.
- Checks: composition `OnePercentSheet` renders one frame of every shot (contact sheet).
- Render: `npx remotion render src/index.ts OnePercent out.mp4 --browser-executable=<headless chrome> --gl=angle`, then
  the under-30 MB copy with ffmpeg (about 2.6 Mb/s H.264, AAC, -14 LUFS).
