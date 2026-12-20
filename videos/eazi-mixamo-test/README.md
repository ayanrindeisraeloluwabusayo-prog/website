# Mr Eazi on a Lagos street: new character method, test (20 Dec 2026)

The owner wants What If videos with **Mixamo bodies** instead of the boxy coded characters: keep the Mixamo character's
body, skeleton and moves, swap the look for the artist's (skin, hair, beard, clothes, jewellery), keep a face that acts
(blinks, looks, brows, talking mouth), and sets at **Blender quality**. This 10 s test is Mr Eazi (on Aj's body).

## How it is built (`blender/`)
- `eazi_char.py`: imports Aj, removes his cap, hair, glasses, backpack and pins (by mesh island), puts on the new textures.
- `uvdump.py` + `paint.py`: repaints Aj's texture as Mr Eazi: dark skin (Aj's shading kept), full beard and moustache
  placed from 3-D positions on the head, black low cut, mustard hoodie, black tee, dark jeans; darker lips on the face sheet.
- `face.py`: Aj's face is three flat cards (eyes, brows, mouth) on a sheet of drawn shapes. Each card's picture is slid to
  another cell per frame: blinks, looks, happy/sad eyes, 14 mouth shapes; lip sync from the voice's loudness; brows move
  with shape keys (up, sad, angry). Cell names: `EYE` and `MOUTH` in `face.py`.
- `street.py` + `look.py`: the Lagos street in code (shop-houses with balconies, burglar bars, shutters, painted signs,
  goods on shelves, open drains, red earth, poles and wires, danfo, okadas, umbrella stalls, chairs, drums, palms), warm sun,
  blue sky with clouds, distance haze in the compositor. All static parts are merged by material (EEVEE on the processor
  is slow per object).
- `scene.py`: cast (Mr Eazi, Michelle shrugging, a trader sitting, a woman walking, a moving danfo), Mixamo moves as NLA
  strips (30 fps clips scaled to 24 fps), face keys, three cameras; saves the .blend. `render.py` renders frames.
- Then `overlay.py` (What If hook, name pill, captions), `mix.sh` (voice + ducked street sounds, -14 LUFS), `assemble.sh`.

## Files kept out of git (assets-private/)
Mixamo characters and moves (`tools/mixamo/get_character.py`, `mixamo_dl.py`; moves for another character are downloaded
with that character's name), the repainted textures, the .blend and the frames.

## Notes
- Some Mixamo clips (Talking, Pointing) carry a lowered hip height: `load_action(..., hips_y=-0.75)` lifts them.
- Speed: 540x960, 24 samples, ~35 s a frame per process; two processes give ~3.4 frames a minute (10 s = ~70 min).
- Voice: narrator = Voice E (`paced_v.py`); Mr Eazi's line = Kokoro `am_puck` at 1.1 (a separate character voice).
- Sounds (CC0, Freesound): `sfx/_sounds.txt`.
