# Long-form "What if YOU…" videos (agreed 13 Dec 2026)

Niche: animated what-if / survival curiosity (best niche for a new channel in `video-styles/niche-research.md` on the
other chat's branch: 52 of 60 top videos from small channels, ~50 views per subscriber). What the owner sees working on
YouTube: second-person "What if you were trapped in a cave / how long would you survive…", told over simple pictures
that slowly zoom while a narrator talks.

Format:
- About 10 minutes, 16:9, 1920x1080, 24 fps, worldwide English audience. Real research behind every fact (YouTube's
  "inauthentic content" rule: each video needs its own research, visuals and structure).
- **Split into sections** (owner's choice "B"): the video is divided into timeline parts (e.g. "Day 1", "Day 3",
  "Day 7", "Day 30" or "Hour 1"…), each opened by a short title card, so viewers feel progress and can skip around.
  Add matching YouTube chapters (timestamps) in the description.
- Pictures, not full animation: each picture is our own Mixamo cast (`assets-private/mixamo`, 19 characters, 118
  movements) posed in a Blender set (`videos/what-if-internet/blender/`), drawn as one still, then slow zoom / pan,
  word-timed captions, voice, music bed and sound effects. About 100-150 pictures per 10 minutes; under an hour of
  drawing. A few key moments can be short animated clips (Mixamo moves over a Blender background).
- Voice: Fenrir plain read unless the owner picks another for long form.
- Delivery: full-quality file via a GitHub Release direct download link (CLAUDE.md, Delivery). Render in chapters.

Idea list offered (13 Dec 2026): trapped in a cave 30 days (recommended first), lost in the Sahara, fell off a ship mid-ocean,
last person on Earth, every era of Africa's history, trapped in a lift 7 days, sun gone for 24 hours, lost in the Amazon,
woke up 1,000 years later, awake for 30 days (check the other chat's "No-sleep" story first).

## Owner decisions (14 Dec 2026)
- **Always moving video, never the still-picture version** (sample A won).
- **No sound effects / sound design** in long-form (the owner finds them weak). Voice plus a quiet music bed only, unless
  the owner asks for sound effects again.
- Sections are built into the video (title cards); the owner does not cut anything. Give YouTube chapter timestamps for the
  description with each finished video.
- On-screen text beyond captions (title cards, small info cards) must be shown to the owner as a sample before a full render.
- First script: `videos/cave-30-days/SCRIPT.md` ("What If You Were Trapped in a Cave for 30 Days?").

## v2 method and launch notes (14 Dec 2026, cave video, posted by the owner at 10:05pm Nigeria time)
- The owner rejected v1 (Aj on one background, no props). v2 (`videos/what-if-internet/src/Cave30v2.tsx`, sets in
  `caveSets.tsx`) is the standard: Aj acts every line in real 3D sets with props (bottle, torch, bag, phone, hoodie),
  true-story flashbacks acted by a cast, establish each place before entering it, match the time of day to the script.
- Voice stays Fenrir (owner tried Puck variants, kept Fenrir). Free tools only: no ElevenLabs or paid voices.
- Thumbnail: the owner picked a dark close-up with Aj facing the camera, scared, phone light above, big glowing red number
  on the left (`videos/cave-30-days/thumbs/cfinal.py`, poses from the `ThumbPose` composition). Show 4 versions first.
- Chat file limit is 400 MiB: the 5 Mb/s copy is what the owner uploads. Offer an H.265 full-quality copy if they want it.
- Not a proven format yet (owner, 14 Dec): judge it by click rate and average view duration after a few days, not by hours.
- **Next video: also make 3-4 vertical Shorts cut from it**, each ending "Full story on my channel" (owner agreed).
- Ideas offered next: lost at sea (recommended), lost in the Amazon, desert island, desert with no water, no sleep for 11
  days, no light (NEPA) for 30 days.

## Owner rules added 15 Dec 2026
- **No research in the script from now on**: no scientists, studies, dates or history lessons. Pure experience: relatable sci-fi
  that feels like it could happen to the viewer and makes them want to look things up themselves.
- **No hour-by-hour structure** (used in the cave and no-law films); find a fresh structure per story (e.g. a palindrome).
- **Full-screen framing**: on phones YouTube zooms 16:9 to fill the longer screen and cuts the top and bottom. Leave room above
  heads and keep faces and text out of the top and bottom ~12% of the frame.
- Shorts link to the long video through the Short's "Related video" setting.
- **No background music (15 Dec 2026)**: voice + scene sound effects only (rain etc. stay where the scene needs them). See CLAUDE.md "Music choice".
- **Voice shortlist (17 Dec 2026)**: from the owner's reference narrator (fast ~194 wpm, mid-deep male, very expressive; another
  creator's voice, so matched by feel, never cloned), the owner liked Kokoro **am_liam** (C) and **bm_george** (D) at speed 1.15.
  Blends offered: E = am_liam:0.5,bm_george:0.5; F = am_liam:0.7,bm_george:0.3 (clips in `videos/voice-match/`). **Owner chose E (am_liam:0.5,bm_george:0.5, speed 1.15) as the standard voice.**
