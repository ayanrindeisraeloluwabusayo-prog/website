# Missed Signs, episode 2: Gabby Petito — sources and credits

Code: `videos/alcala-vox-test/src/petito/` (PT.tsx scenes, Map3D.tsx 3D map, cue.ts timing); voice and timings in
`videos/alcala-vox-test/pt/` (copied from `voice/`); sound mix `pt/mix.py` + `pt/bed.py`.

## 2-minute preview (25-26 Dec 2026) → `final/missed-signs-petito-preview-2min.mp4`
- Voice: our own, Chatterbox (Resemble AI, MIT) with our Kokoro reference `ref-voice1.wav` (owner's "sample 2": exaggeration
  0.6, cfg 0.45). The name line was re-voiced as "Her name was Gabby Petito." because the engine mangled the name on its own.
- Photos (news-published, used for news commentary): Gabby's Instagram photos as published by Oxygen (`ig-1..7.jpg`,
  oxygen.com 2021/09 articles); NBC New York stills: the couple selfie (`nbc-couple.jpg`), Brian Laundrie, Gabby smiling,
  and a frame of the van at Spread Creek from the travel YouTubers' footage (Red White & Bethune) as aired by NBC
  (`nbc-van-spread-creek.jpg`, cropped to the van). No Getty/agency photos used.
- Stock footage: Pixabay Content License (free, no credit needed), logged in `src_media/stock/_pixabay.txt`; trimmed copies in
  `alcala-vox-test/public/petito/stock/` (not in git).
- Map: US state outlines, PublicaMundi MappingAPI `us-states.json` (public domain US Census-derived data).
- Sounds: Freesound CC0, listed in `alcala-vox-test/sfx_pt/_sounds.txt` and the Alcala `sfx_src*` folders.
- Ambient bed: "PADs Menacing Suspense Scene" by Karma-Ron (Freesound 628032, CC0) — copyright-safe, unlike the TikTok track
  used in the Alcala video.
- The 911 caller's words "the gentleman was slapping the girl" are quoted from the released 911 recording (public record).

## Full video (26 Dec 2026) → `final/missed-signs-petito-full.mp4` (+ `-720p.mp4` phone copy)
- Voice: same engine and settings; the second half (sign two to the end) voiced from `voice/rest.txt` and joined by
  `voice/join_full.py`. Re-voiced lines: "Gabby keeps the van.", "August 27th, Jackson Hole.", "He walks out, comes back in,
  walks out again.", "Seven signs. A stranger who called."
- Bodycam still: Moab City Police bodycam frame (AXON BODY 3) as published by NBC New York (`nbc-bodycam-moab.jpg`); the
  hi-res couple selfie (`nbc-couple-hd.jpg`) from NBC too. Brian's portrait `nbc-brian-inset.jpg` is cropped from an NBC still.
- Quotes: the officer's line to Brian (bodycam, public record); the independent review of the Moab stop (Captain Brian Ratcliffe,
  Price City Police, Jan 2022): "several unintentional mistakes", "very likely" a long-term victim of domestic violence; the FBI
  statement of 21 Jan 2022 on Brian Laundrie's notebook. Danger-question study: Glass et al., Journal of Emergency Medicine, 2008
  (non-fatal strangulation raises the odds of later homicide about sevenfold).
- New stock (Pixabay Content License): restaurant (used blurred), cafe, hitchhiker, yosemite, swamp, swamp aerial, hotel, candle,
  rain window, texting, night drive, dark woods — logged in `src_media/stock2/_pixabay.txt`.
- New sounds (Freesound CC0, logged in `alcala-vox-test/sfx_pt/_sounds.txt`): cafe ambience (AlexanderChe), filing cabinet
  drawer, phone vibrate (mobaudio), swamp frogs and crickets, page turn, clock ticks, distant police siren (TuneSeeker), mouse
  click, quiet room tone.
- End card: the channel mascot (`brand-mascot.png`, our own logo).
- Hotline shown and read: National Domestic Violence Hotline (US), 1-800-799-7233, thehotline.org.

## Preview 2 (26 Dec 2026, owner's notes: more real video, slower narrator, music) → `final/missed-signs-petito-preview2.mp4`
- Narrator slowed from about 175 to 150 words a minute (`voice/slow_voice.py`: a little more air before each line, then 0.9x
  tempo with the voice kept, via rubberband). 150 words a minute is the usual pace for documentary narration; the top channels'
  own pace could not be measured from this computer (YouTube refuses automated transcript and audio downloads).
- Real footage: the Moab City Police bodycam video of 12 Aug 2021 (released by the police as a public record), full copy from
  archive.org item `gabby-petito-case-full-utah-bodycam-video` (`src_media/real/bodycam-full.mp4`, not in git). Clips:
  bc_drive (14 s+14), bc_approach (72 s+16), bc_window (88 s+18), bc_gabby (145 s+26, its audio used at the end of the preview).
- New stock (Pixabay Content License), map in `src_media/stock_map.txt`: search_walk, search_walk2, steps_trail, campsite,
  van_coast, van_mountain, sunrise2, caller, police_rain.
- Music: "Slow Spooky" from the owner's `sound-library/` (sent by the owner; it came from TikTok, so check YouTube's copyright
  check before publishing), 14 LU under the voice, dipping 6 dB under speech, silent under the real bodycam audio.
