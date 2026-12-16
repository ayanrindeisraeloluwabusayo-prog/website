# The stickman model (from the owner's master sheet)

- `stickman-trellis.glb`: made on 16 Dec 2026 from `../style/figures/front-for-meshy.png` with Microsoft TRELLIS (MIT licence),
  the free Hugging Face space `trellis-community/TRELLIS`, through `gradio_client` (seed 7, 12+12 steps, mesh_simplify 0.9,
  texture 1024). ~10.7k triangles, about 1 unit tall, standing with arms down. Smooth one-piece body, gloved 5-finger hands,
  chunky shoes, a sculpted face (eyes, brows, mouth). Turnaround: `stickman-trellis-turnaround.png`.
- Meshy and Tripo made models too, but both lock downloads behind a paid plan. Hunyuan3D-2 refused anonymous runs
  (daily ZeroGPU limit); a free Hugging Face Read token in the environment's Network secrets would lift that.

## Next steps (not done yet)
1. Rig it to Aj's Mixamo skeleton (Mixamo auto-rig with the stored Mixamo access, or our own skin weights fitted to the
   mesh, like `src/smoothBody.ts`), so every Mixamo clip plays on it.
2. Replace the sculpted face with our moving face rig from `src/toonFigure.ts` (lids, lashes, brows, mouth) for expressions:
   swap the head for our sphere head, or paint the face area plain.
3. Clothes per scene (pyjamas in the bedroom), then re-render the 7:42 preview (`BackwardsPreview`).
