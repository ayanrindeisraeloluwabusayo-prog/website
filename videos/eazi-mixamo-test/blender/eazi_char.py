"""Turn Mixamo's Aj into Mr Eazi (owner's idea, 20 Dec 2026): keep Aj's body, skeleton and moves; take off his cap, hair,
glasses and backpack; new skin tone, beard, short hair, clothes colours, gold chain; his own 2D face cards (eyes, brows,
mouth) are kept so they can blink and talk (UV offsets per frame, see face.py)."""
import bpy, bmesh, os, math
from collections import Counter
from mathutils import Vector

DROP = {"glasses", "backpack", "hair", "cap", "pins"}

def islands(o):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    gname = {g.index: g.name.replace("mixamorig:", "") for g in o.vertex_groups}
    seen = set(); out = []
    for v in bm.verts:
        if v.index in seen: continue
        stack = [v]; isl = []; seen.add(v.index)
        while stack:
            x = stack.pop(); isl.append(x.index)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y.index not in seen: seen.add(y.index); stack.append(y)
        c = Counter()
        for i in isl:
            vg = me.vertices[i].groups
            if vg: c[gname[max(vg, key=lambda g: g.weight).group]] += 1
        zs = [me.vertices[i].co for i in isl]
        out.append((isl, c))
    bm.free(); return out

def classify(isl, c, me, mw):
    n = len(isl); top = c.most_common(1)[0][0] if c else ""
    ws = [mw @ me.vertices[i].co for i in isl]
    zmin = min(w.z for w in ws); zmax = max(w.z for w in ws); ymin = min(w.y for w in ws)
    if top == "Head" and n in (72, 4): return "glasses"
    if c.get("Hat"): return "cap"
    if top == "Head" and n == 21 and zmin > 1.8: return "cap"
    if c.get("HairA") or c.get("HairB"): return "hair"
    if top == "RHoodieString2": return "backpack"
    if top == "Spine2" and n == 18: return "pins"
    return "keep"

def strip(body):
    me = body.data; mw = body.matrix_world
    kill = []
    for isl, c in islands(body):
        k = classify(isl, c, me, mw)
        if k in DROP: kill += isl
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in kill], context="VERTS"); bm.to_mesh(me); bm.free()
    return len(kill)

def import_aj(path):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    for o in [o for o in new if o.type == "CAMERA"]: bpy.data.objects.remove(o); new.remove(o)
    arm = next(o for o in new if o.type == "ARMATURE"); arm.animation_data_clear()
    parts = {o.name: o for o in new if o.type == "MESH"}
    return arm, parts

def set_image(mat, path, socket="Base Color"):
    nt = mat.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    link = next(l for l in nt.links if l.to_node == bsdf and l.to_socket.name == socket)
    img = bpy.data.images.load(path, check_existing=True); link.from_node.image = img; return link.from_node

def dress(parts, tex_dir):
    body = parts["Boy01_Body_Geo"]; strip(body)
    set_image(body.data.materials[0], f"{tex_dir}/eazi_body.png")
    bs = next(n for n in body.data.materials[0].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bs.inputs["Roughness"].default_value = 0.62
    for nm in ("Boy01_Brows_Geo", "Boy01_Eyes_Geo", "h_Geo"):
        m = parts[nm].data.materials[0]; set_image(m, f"{tex_dir}/eazi_face.png")
        m.shadow_method = "NONE"
    return body
