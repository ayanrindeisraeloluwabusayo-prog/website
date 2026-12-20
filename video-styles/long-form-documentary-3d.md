# Study + plan: long-form "you" documentaries in 3D (owner's new series, 20 Dec 2026)

Studied three long-form YouTube videos the owner sent, plus a screenshot of the genre (illustrated stick-figure
explainers: medieval life, prison life, surviving winter, eras of Earth, "what if" survival). Technique only: never copy
their scripts, characters, art, titles or branding.

## What the three references do
| | Prison day (8.4 min) | Medieval drinking (16.6 min) | Eras of Earth (21.3 min) |
|---|---|---|---|
| Hook | your normal morning vs a lifer's morning (the flashlight count) | "imagine you wake up and pour a beer for your 6-year-old" vs 700 years ago | "you have about two minutes left to live": a broken time machine |
| Engine | one composite character, a full day hour by hour | topic chapters that bust a myth ("it wasn't just the dirty water") | stop by stop through time, "how long do you last?" |
| Voice | calm, intimate, ~230 wpm, mid male | slow, warm, deep, ~175 wpm | lively, clear, ~200 wpm |
| Look | bright flat cartoon, white stick figure, orange jumpsuits | painted, detailed, warm sepia worlds (the "great backgrounds") | clean white pages, icons, diagrams (the most "informative") |

**What they share:**
- **Second person.** "You" are in it from the first line.
- **A contrast hook** (today vs then), then the **question said out loud** ("So here's the question we're going to answer").
- **A myth to bust** ("Most people picture… but…"), **open loops** ("wait until you see what was floating in the rivers"),
  real numbers with sources, and a recurring tracker or checklist (air / water / fire / food).
- **Pictures:** one picture per sentence or clause, a new one every 3-6 s. Mostly stills with small moves (slow zoom,
  pan, one element moving), plus big-number cards, tick/cross cards, timelines, maps and split screens.
- **The voice carries it.** It feels like a podcast: viewers come for the information, and the pictures keep their eyes busy.

## The owner's version (what makes it different)
- **Cast:** our Mixamo 3D characters (Aj and the cast) instead of stick figures, posed and acting.
- **Worlds built in Blender:** detailed, believable environments (prison block, medieval village, prehistoric shore…),
  lit like film, NOT cartoony. The owner asked for Blender for these environments (20 Dec 2026).
- **Moving pictures, not a slideshow:** every shot has camera life:
  - layered renders (background / character / foreground) for real parallax push-ins and pans, depth-of-field pulls,
    flickering light, dust, rain, smoke;
  - motivated transitions: zoom-through, match cut, whip pan, light wipe;
  - real short animated moments on the key beats (a few seconds each), where the budget allows.
- **The information layer:** our own clean motion graphics for numbers, sources, maps, timelines and a recurring tracker.
- **Voice:** a calm "podcast documentary" narrator, deeper and slower than Voice E (about 170-190 wpm, mid-low pitch).
  Build and audition it from our free voices before the first video. Voice E stays for the comedy Shorts.
- Standing rules still apply: no music (voice + real sounds), thumbnails from 4 options, long-form delivery rule.

## Production approach (fits a machine with no graphics card)
- Build each environment once in Blender (headless `bpy`); pose the Mixamo characters in it.
- Render each shot as high-quality still layers (EEVEE about a minute per 1080p plate here; Cycles for hero shots),
  then animate the camera and effects in Remotion. That's about 120-200 plates for a 15-minute video, a few hours of rendering.
- Reuse sets across videos (a library: cell block, village, street, forest, beach, sky).
- Start with a 30-60 s style test (one set, one character, two or three shots with parallax and a transition) before any full video.
