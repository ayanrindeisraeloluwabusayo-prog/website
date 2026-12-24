# Credits: Alcala Vox-style sample

- Script: our own, written from the checked fact list in FACTS.md (sources listed there).
- Voice: Kokoro-82M (Apache-2.0), "Voice E" blend am_liam:0.5 + bm_george:0.5 at 1.15.
- Stock clips (Pixabay Content License, free, no credit needed): TV static by padrinan (pixabay.com/videos/id-58011),
  vintage camera by tommyvideo (id-5598), night headlights by FindingFootage (id-6455). Downloaded but not used:
  vintage police car by doktorkleinmusic (id-338520).
- Sound effects: Freesound, all CC0 (no credit needed); list in sfx_src/_sounds.txt.
- Graphics, silhouettes, the dating-show set, case file and timeline: drawn in code for this video. No logos, no TV footage,
  no photos of real people.
- Fonts: Inter Tight, Newsreader, Courier Prime (SIL Open Font License).

## Mix sample (final/alcala-mix-sample.mp4)
- 3D shots: our own Blender scene (blender/studio.py) with the Microsoft Rocketbox avatar already used in our other videos (MIT licence).
- Extra CC0 sounds from Freesound (sfx_src2/_sounds.txt): "ThumbTack" by Nicolas4677, "Picture Drop_Heavy Paper_Near_Mono" by _stubb,
  "Big Switch Off with Hum" by Qvantor, "lightapplause.mp3" by shelbyshark, "Stick - Whoosh 7 (Soft)" by Sadiquecat,
  "Kodak Box 620 Camera Shutter.wav" by yfjesse. CC0: no credit needed, listed for our records.

## Test 2: YouTube-version opening (final/alcala-test2-youtube-opening.mp4)
- Script: Script 3 (the YouTube version) in SCRIPTS.md, from the checked facts in FACTS.md.
- Voice: our own free storyteller voice 1 (Kokoro-82M, Apache-2.0: am_onyx 0.45 + am_fenrir 0.35 + am_liam 0.2, shaped with Praat),
  directed with pace and mood tags (tools/free-voice/directed.py). No ElevenLabs.
- 3D: our Blender studio (blender/studio.py) with the Microsoft Rocketbox avatar Business_Male_01 (MIT licence) as a suited stand-in,
  moved with Mixamo motions (Sitting Talking, Sitting Idle) retargeted by blender/retarget.py.
- Sound effects: Freesound, all CC0 (no credit needed); list in sfx_src3/_sounds.txt. No music.
- Miniatures (studio, courtroom, Sunset Boulevard), evidence board, wanted poster and timeline: drawn in code. No photos of real people.

## The 8-minute YouTube video (final/alcala-8min-youtube.mp4)
- Script: Script 4 (the compressed YouTube version, approved by the owner on 24 Dec 2026) in SCRIPTS.md, from the checked facts in FACTS.md.
- Voice: our own free storyteller voice 1 (Kokoro-82M, Apache-2.0), directed (full8/voice.txt). No ElevenLabs, no pitch drops.
- 3D: the three test-2 Blender shots (our studio, the Microsoft Rocketbox avatar, MIT licence; Mixamo motions).
- Sound effects: Freesound, all CC0 (no credit needed); lists in sfx_src/, sfx_src2/, sfx_src3/ and sfx_src4/_sounds.txt. No music.
- "Woman of the Hour" is named as a fact only (as text); no poster, footage or logo from the film.
- Miniatures (studio, street, camp, post office, beach, courtroom), evidence boards, posters, timelines and the photo wall: drawn in code.
  No photos of real people; victims appear by name only.
- Loudness for YouTube: -14 LUFS integrated, true peak at or under -1.5 dBTP (full8/mix.py measures it).

## The 2-minute photo preview (24 Dec 2026, `src/P2.tsx`, voice and timings in `p2/`)

Real photos, shown in the owner's new paper-cut look. The owner approved using the victims' photos (fair use, in a
documentary retelling; portraits only, no crime-scene images).

| File (`public/photos/`) | What | Source | Rights |
|---|---|---|---|
| `Alcala-FBI-Wanted1971.png` | FBI wanted poster, 1971 | Wikimedia Commons | US federal government work: public domain |
| `Rodney_Alcala_1979_mugshot.jpg` | Huntington Beach Police arrest photo, 1979 | Wikimedia Commons | marked public domain on Commons |
| `Rodney_Alcala_CDCR.jpg` | California prison photo (later years) | Wikimedia Commons | California state record, on Commons as public domain |
| `Alcala-sketch.jpg` | police sketch, 1979 | Wikimedia Commons | as listed on Commons (not used in the preview) |
| `oxygen_rodney-alcala.jpg` | portrait of Alcala, 1970s | Oxygen (oxygen.com) article on the case | press photo: fair use |
| `victim_alcala_barcomb_jill.jpg`, `victim_alcala_wixted_georgia.jpg`, `victim_alcala_lamb_charlotte.jpg`, `victim_alcala_paranteau_jill.jpg`, `victim_alcala_samsoe_robin.jpg` | victims' portraits | NBC New York, "Five Victims: The 'Dating Game' Serial Killer Rodney Alcala Slayings" (2019) | family/press photos: fair use |

No photos were found for Cornelia Crilley or Ellen Hover; they are shown as name cards. Tali Shapiro (a child at the time)
is shown by name only.

Stock footage (`public/stock/`, Pixabay Content License: free to use, no credit needed), logged in `public/stock/_pixabay.txt`:
an LA street from the air, a hot rod close-up, a car's side mirror, TV static. The police car clip is `public/media/policecar.mp4`
(from the earlier tests).
Voice: our own, made with Chatterbox (Resemble AI, MIT licence) using our earlier Kokoro voice as the reference
(`tools/free-voice/expressive.py`). Sounds: Freesound CC0, as listed in `sfx_src*/_sounds.txt`.
