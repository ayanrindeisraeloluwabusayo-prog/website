# Website

The owner is new to web design. Explain choices in plain words and avoid jargon.

## Design work

Whenever the owner needs a design (a new site, page, section, redesign or restyle):

1. Ask what it's for, who it's for, and any sites or brands they like, unless they've already said.
2. Offer several options to choose from (3–6 by default, more on request), never a single
   unasked-for pick. Draw them from all three project skills in `.claude/skills/`:
   - `design-inspo`: brand-inspired styles from the getdesign.md library (always include some)
   - `taste-skill`: art-directed directions dealt by its script
   - `ui-ux-pro-max`: a recommended style, palette and font pairing from its database
3. Show each option as a quick mockup of the top of the page, then let the owner pick, ask for
   more, or mix parts of different options. Build the full page only after they choose.
4. Use brand-inspired styles as inspiration only: no brand names, logos or proprietary fonts.

## Motion and polish

Emil Kowalski's skills (`animate`, `choreograph`, `review-animations`, `emil-design-eng`,
`mobile-native`, `break-ui` and others, listed in `skills-lock.json`) cover animation, UI polish,
mobile feel and edge-case testing. Use them once a chosen design is being built and refined.

## Studying other sites (REA)

The `reverse-engineer-anything` skill (REA, from github.com/morluto/rea) explains how a feature
on an existing site or app works. Only its instructions are installed; its tools run on demand via
`npx rea-agents`. Use it to learn techniques, then build the owner's own version: never copy
another site's content, branding or code wholesale.

## Explainer illustrations (Anatomy)

The `anatomy` skill (from github.com/wheresryan22/anatomy) builds interactive isometric
illustrations that explain an idea as a working object. Use it for explainer visuals on the
site. Never run its `publish.mjs --submit` (it posts to the author's public gallery) unless the
owner asks.

## Impeccable

The `impeccable` skill is installed but not set up yet: the owner had no site plan when it was
added. Before the first real build, run `/impeccable init` to interview the owner and write
`PRODUCT.md`. Use its commands (`critique`, `audit`, `polish`, …) to review and refine pages, and
since its design hook is off, run `.claude/skills/impeccable/scripts/impeccable detect --json
<changed files>` once a UI change is finished.

## Blender (realistic 3D shots)

Fourteen video-relevant skills from github.com/arjun988/blender-skills (MIT), renamed with a `blender-` prefix
(`blender-director` routes to the rest: `blender-lighting`, `blender-camera-cinematography`, `blender-rendering`,
`blender-materials`, `blender-lookdev`, `blender-compositing`, `blender-character-artist`, `blender-rigging`,
`blender-animation`, `blender-modeler`, `blender-stylized-style`, `blender-cartoon-style`, `blender-horror-style`).
Their shared notes are in `.claude/skills/blender-references/`; the other 80 skills (game engines, game genres) were
left out on purpose and are listed in `blender-references/NOT-INSTALLED.md`.

The skills assume Blender running on a computer with the BlenderMCP add-on. In a cloud session there is no add-on:
write a Python script and run it headless (`blender -b --python scene.py -- args`), as in `videos/blender-test/scene.py`.
Setup in a cloud session: `apt-get update && apt-get install -y --no-install-recommends blender python3-numpy`
(Blender 4.0; numpy is needed by its FBX importer). That build has no denoiser and no graphics card, so renders use
Cycles on the processor: about 25 s for a 540x960 frame at 48 samples, so plan short shots (a 2 s move at 720x1280 is
about 40 minutes). The owner compared both on the door-check video and chose the current three.js man ("A") for every video: do not use
Blender in the owner's videos. Keep it only for a separate animation project if the owner asks for it by name.
**Update (owner, 20 Dec 2026):** for the new long-form documentary series the owner asked for environments built in
Blender (detailed, not cartoony), rendered as still layers and animated in Remotion: see `video-styles/long-form-documentary-3d.md`.
Clear the FBX's stored animation (`animation_data_clear()`) before posing the man.

## Video (Remotion)

The official Remotion skills (`remotion-best-practices` routes to the rest: `remotion-create`,
`remotion-markup`, `remotion-render`, `remotion-studio`, `remotion-captions`, `remotion-license`, …,
from github.com/remotion-dev/skills, listed in `skills-lock.json`) cover making videos in code.
Use them for the owner's music videos, such as the Drah Charts template in `drah-charts/`.

## Editing real footage (video-use)

The `video-use` skill (from github.com/browser-use/video-use) edits existing footage by
conversation: transcribe, cut, colour grade, overlays, burned-in subtitles. Its helpers in
`.claude/skills/video-use/helpers/` need Python packages (`pip install requests librosa matplotlib
pillow numpy`) and ffmpeg. Transcription uses the ElevenLabs Scribe API: ask the owner for an
`ELEVENLABS_API_KEY` through the environment's credential form, never in chat or in a committed file.
Use Remotion (above) to build videos from data and templates; use video-use to cut and polish footage.

## Editing in a learned style (recut)

The `recut` skill (from github.com/Romeoonchain/recut, MIT licence, by @Romeo_Onchain, commit 8d1c006, code reviewed before
install: it sends nothing anywhere) studies a reference video (cuts, captions, colour, motion, sound), saves it as a style card,
then edits the owner's own clips in that style. Use it when the owner sends a video they like and wants their clips edited
like it, or asks for a style breakdown. Learn the technique only. The owner's standing rules here (Voice E, no background
music, thumbnails, delivery) win over the skill's defaults.
Setup in a cloud session: `pip install --break-system-packages opencv-python-headless faster-whisper 'av<16' playwright` (newer `av`
breaks transcription). Do not run its `playwright install`: `scripts/render_motion.py` was changed to use the browser
already on the machine, and `scripts/build.py` to stop cuts drifting late. Its captions want the free fonts Anton and Poppins.
The owner's own look is saved as `styles/blue-serif.md`; the first finished video is `videos/liking-gap` (copy its captions and graphics layer).

## HyperFrames (HTML rendered to video)

The HyperFrames skills (from github.com/heygen-com/hyperframes, by HeyGen; start with `hyperframes`,
plus `hyperframes-cli`, `hyperframes-registry` with ~450 ready-made blocks, `media-use`, `figma`,
`remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling`) are a second way to
make videos, from web pages. They run through `npx hyperframes`. Many media features are optional
paid services (HeyGen, ElevenLabs, Gemini…): ask for any key through the environment's credential
form, never in chat or a committed file. The CLI sends usage telemetry unless turned off
(`HYPERFRAMES_NO_TELEMETRY=1`). When rebuilding someone else's video, learn the technique and make
the owner's own version: never copy another creator's content or branding.

## Cartoon story shorts (cartoon-3d-short)

The `cartoon-3d-short` skill (from github.com/mromidev/claude-animated-shorts) makes ~60 s vertical
cartoon story shorts: flat cartoon characters in a painted 3D world, with narration, sound effects
and music, built with three.js inside Remotion. Its style notes come from a creator it studied: make
the owner's own stories, characters and shots, never copy theirs, and never publish its reference
frames (kept out of git on purpose). Some of its "user rules" (2K export, no captions, the original
author's mix levels) were the original author's preferences: confirm them with the owner first.
Before writing any cartoon script, read `.claude/skills/cartoon-3d-short/OWNER-STORY-PLAYBOOK.md` (the owner's
six-beat story formula, do's and don'ts, the look notes and the Nigerian story bank).

## The owner's video style: SaaS motion design in every video

Every video made for the owner gets a SaaS motion design treatment (the style software companies use
for product launches), with real depth: a hook headline in the first second, the "product" (the
chart, app or screen) floating on a layered stage (glow, dot grid, long soft shadow, a 3D tilt that
settles), a large cursor whose clicks cause the next thing, camera push-ins on the key moment and a
pull-back after, kinetic type, numbers that count up, UI sounds on visible actions, and a performed
end card (logo lands, name wipes in, the cursor clicks a call to action). Keep it calm while the
music and footage play: the product stays the star. Show real screens and real numbers, never an
invented UI. In the Drah Charts template this is `design.saas` (`src/Saas.tsx`).

## Keep projects separate

Drah Charts is a finished project. Don't link new work to it (its template, data, branding or
songs) unless the owner names it. Treat each new request as its own project.

## Reference editing styles

`video-styles/` holds frame-by-frame studies of editing styles the owner wants to use (technique
only, never the source footage, wording or branding). `blue-serif-explainer.md` is the first.

## Delivery

Send the owner one file per finished video: the under-30 MB copy only (about 2.5-2.8 Mb/s video, AAC audio). Do not
send or keep a separate full-quality copy unless the owner asks for one.

**Long-form YouTube videos (owner's rule, 13 Dec 2026):** send the **full-quality file** (1920x1080, 24 fps, about 8 Mb/s
H.264 + 192k AAC, -14 LUFS; roughly 250-500 MB for 10 minutes) as a **download link**, not through the chat: upload it as
an asset of a GitHub Release on this repository (`gh api` REST: create a release, then upload the asset to its
`upload_url`; release files can be up to 2 GB and are not stored in git), and give the owner the **direct file link** (`https://github.com/ayanrindeisraeloluwabusayo-prog/website/releases/download/<tag>/<file>.mp4`):
the repository is public, so it downloads straight away with no sign-in. Also try sending it in the chat with the file tool. Render
long videos in chapters (1-2 minutes each) and join them at the end. Shorts keep the under-30 MB rule above.

## Thumbnails

Every video gets a thumbnail in the video's own look (blue serif explainer style), chosen by the owner from 4
previewed options, then baked into the video's first frames and exported as `final/<name>-thumbnail.jpg`. One
design must work on TikTok, YouTube Shorts and Instagram alike (rules in the `blue-explainer-video` skill, step 8).

## The owner's narrator voice (17 Dec 2026)

**Standard voice for every new video: "Voice E"**, a free Kokoro blend `am_liam:0.5,bm_george:0.5` at speed 1.15
(made with the `paced_v.py` method: each sentence voiced separately, short even gaps). The owner chose it after matching a
reference narrator they like by feel (fast, mid-deep, very expressive storyteller), never by cloning another creator's voice.
Sample: `videos/voice-match/E-liam-george-half.mp3`. This replaces Fenrir in the recipe, the what-if-cartoon skill and older
notes; use Fenrir only to finish videos already voiced with it.

## Music choice

**Owner's rule (15 Dec 2026): no background music in any video from now on.** No track running under the whole video
(no Slow Spooky or any other bed from `sound-library/`). Each video has only the narrator's voice plus the sound effects
the scenes need (a phone buzzing, a knock, a door, footsteps), and the scene sounds the story calls for (rain, wind, a
crowd, a fire), which stay for as long as that scene lasts. This overrides the music notes in the recipe, the skills and
older video notes. Use music only if the owner asks for it in a specific video.

## Sound effects (Freesound)

The owner found the code-made sound effects weak. Use real recordings from **Freesound**: the owner's API key is a network
secret for `freesound.org` (header `Authorization: Token …`) and `cdn.freesound.org` is allowed. Download with
`python3 -I tools/freesound/fs_get.py <out_dir> "<search words>" [count] [max seconds]` (CC0 only by default: free for any
use, no credit; `--cc-by` also allows CC-BY, then credit the author in the description). Choose sounds by feel for each moment,
keep them well under the narrator, and never let them fight the voice. Mix rule (owner, 14 Dec 2026): duck every effect under the voice while it speaks (drops about 14 dB, comes back up in the gaps) and keep the effects track about 24 LU quieter than the voice overall; measure it by rendering the effects alone (`CaveSfxOnly` in `videos/what-if-internet/src/CaveSample.tsx` is the pattern). Licences are logged in `<out_dir>/_sounds.txt`.

## Named script styles

The owner chooses how a script is written by name: **You First**, **Star Proof**, **Story Flow** or **Full Blend**
(all three in one script; the owner's preferred mix). The rules for each are
in `video-styles/script-styles.md`. Use the named style exactly, and fact-check everything before showing a script.

## Explainer videos (blue-explainer-video skill)

The `blue-explainer-video` skill in `.claude/skills/` turns the owner's favourite edit (the "Why a song
gives you chills" video, `videos/chills-style-test`) into a repeatable process. It covers when to use a
picture and when to use a motion graphic, the fonts and colours, picture sourcing, and designed sound
effects. Use it whenever the owner uploads a video or gives a topic for a short explainer.

## Talking-head effects (effects skill)

The `effects` skill (from github.com/Vibha-Ramprakash/claude-video-effects, MIT licence, by
@vibha.in.progress) adds 51 ready-made effects on top of a talking-to-camera video (words behind the
head, orbiting reels, spotlight, glass widgets, checklists, stamps, zooms and more), tracking the face.
It is separate from the `blue-explainer-video` skill:
- `effects`: the owner asks for a named effect (or `/effects …`) on their footage. It changes the shot
  itself and keeps their audio.
- `blue-explainer-video`: the owner wants the blue serif explainer edit (word-by-word captions, cut-aways
  to pictures and motion graphics, designed sound).
They can be combined (effects first on the footage, then the explainer edit around it) only when the
owner asks for both. For every effects edit, follow `.claude/skills/effects/OWNER-PLAYBOOK.md` (the owner's
guide: captions on every word, subtle sound, 3-5 effects, checks, and the guide's effect names mapped
to this version).

Setup in a cloud session: run `bash .claude/skills/effects/scripts/setup.sh` (creates its `.venv`, kept out
of git), and install the graphics libraries its face tracking needs: `apt-get install -y libegl1 libgles2
libgl1`. A `TypeError: 'NoneType' object is not callable` printed at the very end of a run is a harmless
shutdown message from mediapipe; check that the output file exists.

## The owner's video recipe

Before making any psychology video, read `video-styles/OWNER-VIDEO-RECIPE.md` (voice, stock clips, 3D shot, music level,
thumbnail and delivery settings agreed in chat).

## What If Polyps videos (what-if-cartoon skill)

The owner's saved method for "What if…?" story videos is called the **"What If Polyps video"** (spelled "Polyps", confirmed
by the owner; a voice note may come through as "Police"). The masters are "What if life was not easy for Mr Eazi?" (`videos/what-if-eazi`) and "What if
Fireboy was an actual fire boy?" (`videos/what-if-fireboy`). Whenever the owner says "What if" or names the method,
follow the `what-if-cartoon` skill: cartoon characters act out every line in detailed, moving sets; graphics only as
small extras; Fenrir voice (plain read, 1.2x); sound design; the title frame as the thumbnail; -14 LUFS. Only the script
changes; keep the detail and quality.

## Map story videos (map-story-collage skill)

The `map-story-collage` skill (from Bruce, @bruceisrich on X, "Map Story Kit", ZIP uploaded by the owner on 10 Dec 2026, code
reviewed before install) makes collage-style map story videos drawn fully in code: one engraved paper map, a flying camera,
halftone paper cut-outs, marker ink, one yellow accent and ransom-note letters. Use it only when the owner asks for a map story
(history or geography that moves across a map). It is its own look (cream paper, ink and yellow, never blue), separate from the
blue serif explainer. Learn from its Alaska example but make the owner's own stories. Before the first map video, confirm with the
owner which of their standing video rules apply to this style (Kokoro voice, thumbnails, under-30 MB delivery, SaaS treatment).
Setup in a cloud session: `pip install opencv-python-headless` (numpy and Pillow are already there); fonts and Natural Earth map
data download from raw.githubusercontent.com, which works here.

## Boris 3D kit (boris-3d skill)

The `boris-3d` skill (the "Boris x Claude" kit the owner uploaded on 12 Dec 2026, reviewed before install: nothing is sent anywhere)
makes animated shorts in 15 code-built styles (`/boris-3d <request>`). Its engines pack is big, so it lives in
`.claude/skills/boris-3d/pack/` and is kept out of git: in a new session, unzip the owner's `boris-3d (1).zip` again, move its
`pack` folder there, and register it with `node .claude/skills/boris-3d/tools/engine.mjs setup .claude/skills/boris-3d/pack`.
The tools need a headless browser: install `puppeteer-core@23` (with `PUPPETEER_SKIP_DOWNLOAD=1`) into a folder named by
`BORIS_HOME`, and export `BORIS_HOME`, `BORIS_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` and
`NODE_PATH=$BORIS_HOME/node_modules` on every command. `tools/lib.mjs` was changed to launch the browser with no time limit
(long films take minutes per step on the processor). Use the kit's engines with the owner's own characters, colours and sets,
never a real channel's look.
First uses: `videos/casino-clocks` (low poly, Moody look) and `videos/no-sleep/toon-test` (3D cartoon cold-open test);
`videos/no-sleep/toon-youtube` is the same cold open in 16:9 for YouTube (`settings.format: "landscape"`, captions lowered).

Its Blender pack (`toon-blender`, in the ZIP's `boris-3d-blender-pack`) needs Blender 5. The owner asked to try it on 12 Dec 2026
(`videos/no-sleep/blender-test`, 28.5 s, 16:9). The Blender download site is blocked here, so it runs on Blender's official Python
package instead: `pip install bpy` (5.3, needs Python 3.13, in a venv) plus a small stand-in `blender` script that runs
`blender -b -P script -- args` through it, and software graphics: `apt-get install -y libegl1 libgles2 libgl1 libegl-mesa0
libgl1-mesa-dri mesa-vulkan-drivers`. Register with `node tools/blender-engine.mjs setup <pack>` and set `BORIS_BLENDER` to the
stand-in. EEVEE then takes ~12 s a frame at 960x540, 4 samples (`CZ_JITTER=0`), upscaled to 1080p. Blender crashes every few
frames in long runs, so build once with `run.py ... --save out/scene.blend`, then render from the .blend in a loop that skips
finished frames and restarts after a crash. Two processes at once are only about a quarter faster on this 4-core machine
(~12 s a frame together), and nothing else heavy should run beside them.

## Current project handoff

The backwards-time stickman video is in progress: read `videos/what-if-backwards/HANDOFF.md` before working on it.
Its master stickman is rigged in code onto Aj's real Mixamo skeleton (`videos/what-if-internet/src/masterFigure.tsx`); in a
new session download Aj.fbx and his moves first (steps in `videos/what-if-backwards/model/README.md`, kept out of git).

## Aj comedy Shorts (owner's rules, 20 Dec 2026)
- **Global audience (owner, 22 Dec 2026):** most viewers are outside Nigeria (Canada, France, Europe, other African
  countries). Write scripts everyone gets: plain everyday English, no pidgin, no Nigeria-only places, foods, slang or money;
  the turn line is "Small problem:". Universal people and situations (the friend, the mum, the guest) are what work best
  (the borrowing-friend Short is the owner's most engaged video).

The "How to…" cartoon Shorts with Aj (`videos/what-if-internet/src/OnePercent.tsx` engine; roommate, mosquito, neighbour):
- **Director's board first.** Before building, publish a shot-by-shot board (picture, words, set and props, light, each
  character's moves and face, camera, sound, on-screen text, and a notes box saved to the page's database). Read the owner's
  notes with `ArtifactData` and build only after they approve. Template: `videos/roommate-jollof/board/index.html`.
- **The title is the thumbnail.** The opening title card is fully visible on frame 0 (no pop-in), over a well-composed first
  shot, so platforms pick it as the cover automatically; also export it as `final/<name>-thumbnail.jpg`.
- **No end card.** No closing "follow / subscribe" or slogan card: end on the last story beat.
- **Narrator speed (owner's fixed rule, 20 Dec 2026; keep it unless the owner changes it):** record Voice E at Kokoro speed
  **1.32**, then speed the whole track up **1.1x** (`atempo=1.1`). Other characters' lines: their own voice at 1.1, then the
  same 1.1x. Never pick a different base speed on your own.
- Voice E for the narrator, the owner's script word for word (respell only behind the scenes), the owner's dun-dun track
  (`public/music/dundun.mp3`) about 20 LU under the voice, effects about 24 LU under. Check every word with a transcription
  before delivery.
