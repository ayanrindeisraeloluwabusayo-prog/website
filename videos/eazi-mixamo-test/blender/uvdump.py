"""Blender: write Aj's UV triangles with a body-part class and per-corner rest-pose position (for painting masks)."""
import bpy, sys, json
sys.path.insert(0, "/home/user/website/videos/eazi-mixamo-test/blender")
import eazi_char as E
bpy.ops.wm.read_factory_settings(use_empty=True)
arm, parts = E.import_aj(sys.argv[-2]); body = parts["Boy01_Body_Geo"]; E.strip(body)
me = body.data; me.calc_loop_triangles(); uv = me.uv_layers.active.data; mw = body.matrix_world
gname = {g.index: g.name.replace("mixamorig:", "") for g in body.vertex_groups}
def cls(vi):
    vg = me.vertices[vi].groups
    if not vg: return "top"
    b = gname[max(vg, key=lambda g: g.weight).group]; z = (mw @ me.vertices[vi].co).z
    if b in ("Head", "Neck"): return "head"
    if "Hand" in b: return "hand"
    if "Foot" in b or "Toe" in b: return "shoe"
    if "Leg" in b: return "pants"
    if b == "Hips": return "top" if z > 0.80 else "pants"
    return "top"
tris = []
for t in me.loop_triangles:
    cs = [cls(v) for v in t.vertices]; c = max(set(cs), key=cs.count)
    tris.append({"c": c, "uv": [list(uv[l].uv) for l in t.loops], "p": [list(mw @ me.vertices[v].co) for v in t.vertices]})
json.dump(tris, open(sys.argv[-1], "w"))
print("tris", len(tris))
