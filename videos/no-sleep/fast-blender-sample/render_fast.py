# blender -b -P render_fast.py -- <scene.blend> <outdir> <plan.json>
# Renders the stills (sharper: bigger and more samples) and the 12-a-second clip frames the plan needs, skipping any
# already on disk (Blender crashes every few frames on this machine, so a loop restarts it). Logs each render's seconds.
import sys, os, time, json, bpy
a = sys.argv[sys.argv.index('--') + 1:]
blend, out, plan = a[0], a[1], json.load(open(a[2]))
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend))
sc = bpy.context.scene
jobs = []
for s in plan['segments']:
    if s['kind'] == 'still': jobs.append(('still', s['frame']))
    elif s['kind'] == 'clip': jobs += [('clip', f) for f in range(s['frames'][0], s['frames'][1] + 1, plan['clip']['step'])]
os.makedirs(out, exist_ok=True)
log = open(os.path.join(out, 'times.log'), 'a')
for kind, f in jobs:
    p = os.path.join(out, f'{kind}_{f:04d}.png')
    if os.path.exists(p): continue
    cfg = plan[kind]
    sc.render.resolution_percentage = int(cfg['scale'] * 100); sc.eevee.taa_render_samples = cfg['samples']
    t = time.time(); sc.frame_set(f); sc.render.filepath = p + '.tmp.png'
    bpy.ops.render.render(write_still=True)
    os.replace(p + '.tmp.png', p)
    dt = time.time() - t; log.write(f'{kind} {f} {dt:.1f}\n'); log.flush()
    print(f'RF {kind} {f} {dt:.1f}s', flush=True)
print('RF done', flush=True)
