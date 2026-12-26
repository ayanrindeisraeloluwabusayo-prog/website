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
