# The stickman model (from the owner's master sheet)

- `stickman-trellis.glb`: made on 16 Dec 2026 from `../style/figures/front-for-meshy.png` with Microsoft TRELLIS (MIT licence),
  the free Hugging Face space `trellis-community/TRELLIS`, through `gradio_client` (seed 7, 12+12 steps, mesh_simplify 0.9,
  texture 1024). ~10.7k triangles, about 1 unit tall, standing with arms down. Smooth one-piece body, gloved 5-finger hands,
  chunky shoes, a sculpted face (eyes, brows, mouth). Turnaround: `stickman-trellis-turnaround.png`.
- Meshy and Tripo made models too, but both lock downloads behind a paid plan. Hunyuan3D-2 refused anonymous runs
  (daily ZeroGPU limit); a free Hugging Face Read token in the environment's Network secrets would lift that.

## Rigged onto Aj's real skeleton (17 Dec 2026, done in code, no Mixamo auto-rig)
- `prep_body.py` smooths the TRELLIS mesh, cuts off its head and solid hands (hands only: the shins and trainers stick
  out as far sideways, so the cut is limited to hand height), drops cut scraps, and saves
  `../../what-if-internet/public/media/backwards/stickman-body.glb` (needs trimesh, networkx, scipy).
- `../../what-if-internet/src/masterFigure.tsx` loads Aj's own Mixamo skeleton (`public/models/Aj.fbx`) and fits it inside
  the model: each bone keeps its own angles and is only turned and lengthened so its joints sit on joints measured on the
  model. So every Mixamo clip of Aj plays on it directly (`mx:` names, e.g. `Sleeping_Idle`, `Thinking`, `Kneeling_Down`,
  `Kneeling`, `Standing_Up`, `Neutral_Idle`; add more to `MASTER_CLIPS`). Only turning is kept from the clips; the hips'
  travel is scaled to the model's size.
- The body is skinned to Aj's bones with our own weights (arms and legs kept apart, trainers stiff on the foot).
  Hands: our bendy gloves on Aj's finger bones (the model's hands were one solid lump). Head: our sphere head with the
  moving face (`makeFace` in `toonFigure.ts`). Clothes: `outfit: "pajamas"` (top, striped bottoms, collar, buttons, felt
  slippers) or `"none"` (plain master look with white trainers).
- Files kept out of git (Mixamo rules): in a new session get them with the owner's Mixamo pass (network secret):
  `python3 -I tools/mixamo/get_character.py videos/what-if-internet/public/models/Aj.fbx Aj` and
  `python3 -I tools/mixamo/mixamo_dl.py assets-private/mixamo/anims <list> Aj`, then copy the `.fbx` moves to
  `videos/what-if-internet/public/models/anims/`. The pass expires: if Mixamo answers 401, the owner pastes a fresh one in
  the environment's Network secrets (entry `www.mixamo.com`, value `Bearer <code>`).
- Check sheet: composition `MasterSheet` (turnaround, faces, moves, hands).
