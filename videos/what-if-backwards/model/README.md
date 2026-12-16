# The stickman model (from the owner's master sheet)

- `stickman-trellis.glb`: made on 16 Dec 2026 from `../style/figures/front-for-meshy.png` with Microsoft TRELLIS (MIT licence),
  the free Hugging Face space `trellis-community/TRELLIS`, through `gradio_client` (seed 7, 12+12 steps, mesh_simplify 0.9,
  texture 1024). ~10.7k triangles, about 1 unit tall, standing with arms down. Smooth one-piece body, gloved 5-finger hands,
  chunky shoes, a sculpted face (eyes, brows, mouth). Turnaround: `stickman-trellis-turnaround.png`.
- Meshy and Tripo made models too, but both lock downloads behind a paid plan. Hunyuan3D-2 refused anonymous runs
  (daily ZeroGPU limit); a free Hugging Face Read token in the environment's Network secrets would lift that.

## Rigged (16 Dec 2026, done in code, no Mixamo)
- `prep_body.py` smooths the TRELLIS mesh, cuts off its head and solid hands, and saves
  `../../what-if-internet/public/media/backwards/stickman-body.glb` (run with trimesh, networkx, scipy).
- `../../what-if-internet/src/masterFigure.tsx` builds Aj's Mixamo bone layout and names (Hips, Spine…, 4-joint fingers)
  at joints measured on the model, skins the body to them with our own weights, adds our bendy gloved hands (every
  finger joint bends), our sphere head with the moving face (`makeFace` in `toonFigure.ts`), and pyjamas
  (`outfit: "pajamas"`: top, striped bottoms, collar, buttons, bare feet) or the plain look with trainers (`"none"`).
- Moves: Quaternius Universal Animation Library 1 + 2 (CC0, free, ~86 clips incl. fingers), matched bone by bone.
  The files are kept out of git: get them with `bash tools/ual/get_ual.sh videos/what-if-internet/public/models`.
  Clip names: `Idle_Loop`, `Fixing_Kneeling`, `Idle_No_Loop`, `Idle_FoldArms_Loop`, `Idle_TalkingPhone_Loop`,
  `Sitting_Idle_Loop`, `Walk_Loop`, `Interact`, `Yes`, `LayToIdle` … (full list: `node` + the glb's animations).
  `lie: true` lays any pose flat on its back (the bed shot). Aj's own Mixamo files were never saved in the repo and
  the Mixamo pass had expired; the owner said to skip Mixamo.
- Check sheet: composition `MasterSheet` (turnaround, faces, moves, hands).
- Known small issue: in the plain look (trainers) the feet can point a little down in some moves.
