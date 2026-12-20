"""Render frames from scene.blend, skipping ones already done. usage: blender -b scene.blend --python render.py -- <out_dir> <first> <last> [step]"""
import bpy, sys, os
a = sys.argv[sys.argv.index("--") + 1:]; out, f0, f1 = a[0], int(a[1]), int(a[2]); step = int(a[3]) if len(a) > 3 else 1
os.makedirs(out, exist_ok=True); sc = bpy.context.scene
for f in range(f0, f1 + 1, step):
    p = f"{out}/f{f:04d}.png"
    if os.path.exists(p): continue
    sc.frame_set(f); sc.render.filepath = p; bpy.ops.render.render(write_still=True); print("DONE", f, flush=True)
