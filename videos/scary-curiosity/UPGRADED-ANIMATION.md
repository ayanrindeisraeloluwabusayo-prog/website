# Scary Curiosity: the upgraded animation (28 Dec 2026)

The owner asked for better animation for episode 2: same look, but people that move like people (episode 1's flat cut-out
figures switched between a few fixed poses, so hands and arms looked stiff).

**What changed:** the sets were already real 3D with ink outlines; now the people are too. Each person is a rigged 3D character
moved by real motion capture (Mixamo moves: sleeping, sitting up and rubbing a sore side, flinching, pointing...), drawn with the
same banded ink shading and hatching as the sets. Code: `videos/impossible-survivals/src/w/actor.ts` (loads a character, restyles
it, plays any move on it), the ink pass now follows bending bodies (`src/w/ink.ts`). Characters and moves stay out of git
(`public/models`, copied from `assets-private/mixamo`).

- Ann Hodges = Mixamo "Elizabeth" restyled: skin recoloured to Ann's complexion (`public/models/ann_body.png`, made from the
  model's own texture), a 1950s blouse and slacks. Sleeping is held still with slow breathing so the draped quilt stays on her.
- Motion design only where it explains something: map with pin, the rock card with a counter, a slow-motion replay with the
  rock's path (1 roof, 2 radio, 3 hip), the bruise diagram, the record stamp.
- Script rule from the owner: "Here's the twist" is said once per video (the biggest turn); every other turn gets its own lead-in.

Sample: `src/ep2/AnnSample.tsx` (composition `AnnSample`, 1280x720, upscaled to 1080p), sound `mix_ann.py`,
delivered as `final/ep2-sample-upgraded-animation.mp4`.

**Speed measured:** 48 s of video rendered in 869 s (about 18 s of rendering per second of video, 1280x720, 2 at once).
A 12-minute episode is about 3.5-4 hours of rendering, plus about 2-3 hours for the voice (Chatterbox on the processor).

**Still to do for a full episode:** other Mixamo stock characters (Aj, Ty, Big Vegas) look too cartoony or like caricatures next to
Ann; download realistic adults from Mixamo (the owner's pass is a network secret) for crowds and other people in each story.
