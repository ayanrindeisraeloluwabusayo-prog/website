import trimesh, numpy as np
m = trimesh.load("/home/user/website/videos/what-if-backwards/model/stickman-trellis.glb", force="mesh"); m.merge_vertices(merge_tex=True, merge_norm=True)
m = trimesh.Trimesh(m.vertices.copy(), m.faces.copy(), process=True)
trimesh.smoothing.filter_taubin(m, lamb=0.5, nu=0.53, iterations=12)
v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, iterations=1)
m = trimesh.Trimesh(v, f, process=True)
trimesh.smoothing.filter_taubin(m, lamb=0.5, nu=0.53, iterations=6)
V = m.vertices
def cut(p):  # True = remove (head above the neck, gloved hands beyond the wrist)
    y, x = p[:,1], np.abs(p[:,0])
    return (y > 0.222) | ((x > 0.095) & (y < -0.068) & (y > -0.235))  # hands only: the shins and trainers stick out as far
bad = cut(V); keep = ~bad[m.faces].any(1)
m.update_faces(keep); m.remove_unreferenced_vertices()
parts = m.split(only_watertight=False); m = max(parts, key=lambda q: len(q.faces))  # drop cut-off scraps (thumb tips)
print(len(m.vertices), len(m.faces), m.bounds.round(3))
m.export("/home/user/website/videos/what-if-internet/public/media/backwards/stickman-body.glb")
