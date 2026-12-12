# blender -b -P render_blend.py -- <file.blend> <outdir> <frames: a-b,c-d> [samples] [scale]
# Renders the listed frames from a saved .blend, skipping frames already on disk (so a crashed run can resume).
import sys, os, time, bpy
a = sys.argv[sys.argv.index('--') + 1:]
blend, out, spec = a[0], a[1], a[2]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend))
sc = bpy.context.scene
if len(a) > 3: sc.eevee.taa_render_samples = int(a[3])
if len(a) > 4: sc.render.resolution_percentage = int(float(a[4]) * 100)
frames = []
for part in spec.split(','):
    if '-' in part: x, y = part.split('-'); frames += range(int(x), int(y) + 1)
    else: frames.append(int(part))
os.makedirs(out, exist_ok=True)
for f in frames:
    p = os.path.join(out, f'{f:04d}.png')
    if os.path.exists(p): continue
    t = time.time(); sc.frame_set(f); sc.render.filepath = p + '.tmp.png'
    bpy.ops.render.render(write_still=True)
    os.replace(p + '.tmp.png', p)
    print(f'RB frame {f} {time.time() - t:.1f}s', flush=True)
print('RB done', flush=True)
