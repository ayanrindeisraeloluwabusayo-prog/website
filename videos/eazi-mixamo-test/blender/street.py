"""A Lagos street built in code for Blender (EEVEE): road, open drains, red-earth shoulders, two rows of painted
shop-houses with balconies, burglar bars, roll-up shutters and hand-painted signs, power poles with sagging wires,
a danfo, okadas, umbrella stalls, plastic chairs, water drums, a palm tree. Street runs along +Y; the camera looks up it.
Our own invented shop names (no real brands)."""
import bpy, math, random
from mathutils import Vector

R = random.Random(11)
FONT = "/home/user/website/.claude/skills/effects/fonts/ArchivoBlack-Regular.ttf"
FONT2 = "/home/user/website/.claude/skills/effects/fonts/Anton-Regular.ttf"
COL = None

def coll(name="Street"):
    global COL
    COL = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(COL); return COL

def link(o):
    COL.objects.link(o); return o

# ---------------------------------------------------------------- materials
MATS = {}
def nodes(m):
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(b.outputs[0], out.inputs[0]); return nt, b

def mat_basic(name, col, rough=0.6, metal=0.0, coat=0.0, emit=None, es=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, b = nodes(m)
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    MATS[name] = m; return m

def mat_grime(name, col, rough=0.88, grime=0.55, scale=3.0, streak=True, bump=0.15):
    """painted plaster / concrete: tone noise, dirt rising from the ground, rain streaks, rough bump"""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, b = nodes(m); L = nt.links
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = scale; n1.inputs["Detail"].default_value = 8
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[0].color = (col[0] * 0.78, col[1] * 0.76, col[2] * 0.72, 1); ramp.color_ramp.elements[1].color = (*col, 1)
    L.new(n1.outputs["Fac"], ramp.inputs[0])
    # dirt from the ground up (world Z)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sep.inputs[0])
    sepw = nt.nodes.new("ShaderNodeSeparateXYZ"); geo = nt.nodes.new("ShaderNodeNewGeometry"); L.new(geo.outputs["Position"], sepw.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0.0; mr.inputs[2].default_value = 1.4
    mr.inputs[3].default_value = grime; mr.inputs[4].default_value = 0.0; L.new(sepw.outputs["Z"], mr.inputs[0])
    dirt = (0.16, 0.11, 0.07, 1)
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
    L.new(mr.outputs[0], mix.inputs["Factor"]); L.new(ramp.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (0.55, 0.45, 0.36, 1)
    last = mix.outputs[2]
    if streak:
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (9, 9, 0.6); L.new(tc.outputs["Object"], mp.inputs[0])
        n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 2.5; n2.inputs["Detail"].default_value = 4
        L.new(mp.outputs[0], n2.inputs["Vector"])
        r2 = nt.nodes.new("ShaderNodeValToRGB"); r2.color_ramp.elements[0].position = 0.55; r2.color_ramp.elements[1].position = 0.8
        r2.color_ramp.elements[0].color = (1, 1, 1, 1); r2.color_ramp.elements[1].color = (0.7, 0.66, 0.6, 1)
        L.new(n2.outputs["Fac"], r2.inputs[0])
        m2 = nt.nodes.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "MULTIPLY"; m2.inputs["Factor"].default_value = 1
        L.new(last, m2.inputs[6]); L.new(r2.outputs[0], m2.inputs[7]); last = m2.outputs[2]
    L.new(last, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    n3 = nt.nodes.new("ShaderNodeTexNoise"); n3.inputs["Scale"].default_value = 60; L.new(tc.outputs["Object"], n3.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; L.new(n3.outputs["Fac"], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    MATS[name] = m; return m

def mat_asphalt():
    if "asphalt" in MATS: return MATS["asphalt"]
    m = bpy.data.materials.new("asphalt"); nt, b = nodes(m); L = nt.links
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 0.35; n1.inputs["Detail"].default_value = 6
    L.new(tc.outputs["Object"], n1.inputs["Vector"])
    r1 = nt.nodes.new("ShaderNodeValToRGB"); e = r1.color_ramp.elements
    e[0].position = 0.38; e[0].color = (0.075, 0.068, 0.062, 1); e[1].position = 0.66; e[1].color = (0.17, 0.155, 0.14, 1)
    L.new(n1.outputs["Fac"], r1.inputs[0])
    # sand blown onto the road edges
    geo = nt.nodes.new("ShaderNodeNewGeometry"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sp.inputs[0])
    ab = nt.nodes.new("ShaderNodeMath"); ab.operation = "ABSOLUTE"; L.new(sp.outputs["X"], ab.inputs[0])
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 1.6; L.new(tc.outputs["Object"], n2.inputs["Vector"])
    ad = nt.nodes.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 1.2; L.new(n2.outputs["Fac"], ad.inputs[0]); L.new(ab.outputs[0], ad.inputs[2])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 3.0; mr.inputs[2].default_value = 4.0; L.new(ad.outputs[0], mr.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(mr.outputs[0], mx.inputs["Factor"]); L.new(r1.outputs[0], mx.inputs[6])
    mx.inputs[7].default_value = (0.36, 0.2, 0.11, 1)
    # cracks / patches
    vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.feature = "DISTANCE_TO_EDGE"; vo.inputs["Scale"].default_value = 2.2; L.new(tc.outputs["Object"], vo.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeMapRange"); cr.inputs[1].default_value = 0.0; cr.inputs[2].default_value = 0.006; cr.inputs[3].default_value = 0.78; cr.inputs[4].default_value = 1.0
    L.new(vo.outputs["Distance"], cr.inputs[0])
    m2 = nt.nodes.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "MULTIPLY"; m2.inputs["Factor"].default_value = 1
    L.new(mx.outputs[2], m2.inputs[6]); L.new(cr.outputs[0], m2.inputs[7]); L.new(m2.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.92; b.inputs["Specular IOR Level"].default_value = 0.12
    n3 = nt.nodes.new("ShaderNodeTexNoise"); n3.inputs["Scale"].default_value = 140; L.new(tc.outputs["Object"], n3.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.25; L.new(n3.outputs["Fac"], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    MATS["asphalt"] = m; return m

def mat_zinc(name="zinc", rust=0.5):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, b = nodes(m); L = nt.links
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 9; wv.wave_profile = "SIN"
    L.new(tc.outputs["Object"], wv.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.6; L.new(wv.outputs["Fac"], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 3; n.inputs["Detail"].default_value = 10; L.new(tc.outputs["Object"], n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    e[0].position = 0.5 - rust * 0.25; e[0].color = (0.42, 0.42, 0.4, 1); e[1].position = 0.62; e[1].color = (0.33, 0.14, 0.05, 1)
    L.new(n.outputs["Fac"], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"])
    b.inputs["Metallic"].default_value = 0.55; b.inputs["Roughness"].default_value = 0.55
    MATS[name] = m; return m

def mat_stripes(name, c1, c2, n=8):
    """umbrella canopy: alternating wedges around the Z axis"""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, b = nodes(m); L = nt.links
    tc = nt.nodes.new("ShaderNodeTexCoord"); g = nt.nodes.new("ShaderNodeTexGradient"); g.gradient_type = "RADIAL"
    L.new(tc.outputs["Object"], g.inputs[0])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = n; L.new(g.outputs[0], mul.inputs[0])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "PINGPONG"; fr.inputs[1].default_value = 1.0; L.new(mul.outputs[0], fr.inputs[0])
    gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.5; L.new(fr.outputs[0], gt.inputs[0])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(gt.outputs[0], mx.inputs["Factor"])
    mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1); L.new(mx.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.7
    b.inputs["Subsurface Weight"].default_value = 0.0
    MATS[name] = m; return m

# ---------------------------------------------------------------- primitives
def box(name, loc, size, mat, bevel=0.0, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    sx, sy, sz = (s / 2 for s in size)
    v = [(-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz), (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me.from_pydata(v, [], f); me.update()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot
    me.materials.append(mat)
    if bevel:
        md = o.modifiers.new("bev", "BEVEL"); md.width = bevel; md.segments = 2; md.limit_method = "ANGLE"
    return o

def cyl(name, loc, r, h, mat, verts=16, rot=(0, 0, 0), r2=None, cap=True):
    me = bpy.data.meshes.new(name); v = []; f = []
    r2 = r if r2 is None else r2
    for i in range(verts):
        a = 2 * math.pi * i / verts
        v.append((r * math.cos(a), r * math.sin(a), -h / 2)); v.append((r2 * math.cos(a), r2 * math.sin(a), h / 2))
    for i in range(verts):
        j = (i + 1) % verts; f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    if cap:
        f.append(tuple(2 * i for i in reversed(range(verts)))); f.append(tuple(2 * i + 1 for i in range(verts)))
    me.from_pydata(v, [], f); me.update()
    for p in me.polygons: p.use_smooth = True
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot; me.materials.append(mat)
    return o

def sphere(name, loc, r, mat, scale=(1, 1, 1)):
    me = bpy.data.meshes.new(name)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=r); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.scale = scale; me.materials.append(mat); return o

def text(name, body, loc, size, mat, rot, font=FONT, extrude=0.01, align="CENTER", width=None):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = body; cu.size = size; cu.extrude = extrude
    cu.align_x = align; cu.align_y = "CENTER"
    try: cu.font = bpy.data.fonts.load(font, check_existing=True)
    except Exception: pass
    o = link(bpy.data.objects.new(name, cu)); o.location = loc; o.rotation_euler = rot; cu.materials.append(mat)
    if width:
        bpy.context.view_layer.update()
        if o.dimensions.x > width: s = width / o.dimensions.x; o.scale = (s, s, s)
    return o

def wire(name, pts, mat, r=0.009):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 1
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    o = link(bpy.data.objects.new(name, cu)); cu.materials.append(mat); return o

def sag(a, b, drop, n=16):
    a, b = Vector(a), Vector(b)
    return [tuple(a.lerp(b, t) - Vector((0, 0, drop * 4 * t * (1 - t)))) for t in (i / (n - 1) for i in range(n))]

# ---------------------------------------------------------------- street pieces
PAINT = [(0.86, 0.8, 0.64), (0.55, 0.7, 0.78), (0.9, 0.66, 0.5), (0.6, 0.78, 0.62), (0.82, 0.82, 0.78),
         (0.86, 0.74, 0.44), (0.88, 0.62, 0.66), (0.72, 0.84, 0.86), (0.93, 0.88, 0.72)]
SIGNS = [("MAMA TOLU KITCHEN", "Rice • Beans • Swallow", (0.75, 0.08, 0.06), (1, 0.95, 0.85)),
         ("BLESSED PHONES & ACCESSORIES", "Repairs • Chargers • Cases", (0.05, 0.25, 0.6), (1, 0.85, 0.1)),
         ("GOD'S TIME BARBING SALON", "Low cut • Fade • Beards", (0.08, 0.08, 0.1), (1, 0.82, 0.15)),
         ("EMEKA & SONS PROVISIONS", "Wholesale & Retail", (0.1, 0.45, 0.2), (1, 1, 1)),
         ("POS • TRANSFER • WITHDRAWAL", "Open 24 hours", (0.95, 0.75, 0.05), (0.1, 0.1, 0.12)),
         ("FAITH FABRICS & ANKARA", "Lace • Ankara • Aso-oke", (0.55, 0.05, 0.4), (1, 0.95, 0.8)),
         ("JUST CHILL SPOT", "Cold drinks • Suya • Pepper soup", (0.9, 0.35, 0.05), (1, 1, 1)),
         ("GRACE PHARMACY", "Drugs • Baby things", (0.1, 0.5, 0.55), (1, 1, 1)),
         ("ALHAJI KABIRU ELECTRICALS", "Wires • Bulbs • Generators", (0.2, 0.2, 0.55), (1, 0.9, 0.2)),
         ("SWEET MOTHER BUKKA", "Amala • Ewedu • Gbegiri", (0.85, 0.15, 0.15), (1, 0.95, 0.4))]

def building(side, y0, w, floors, paint, sign_i, detail=True):
    """a shop-house whose street face is at |x|=6.6; ground floor shop recessed under a balcony"""
    fx = side * 6.6; dep = 7.0; fh = 3.1; H = floors * fh
    cx = side * (6.6 + dep / 2); yc = y0 + w / 2
    wall = mat_grime(f"paint_{PAINT.index(paint)}", paint)
    conc = mat_grime("concrete", (0.6, 0.58, 0.55), grime=0.4)
    dark = mat_basic("shop_dark", (0.03, 0.028, 0.025), 0.9)
    # upper body
    box(f"bld_{side}_{y0:.0f}", (cx, yc, fh + (H - fh) / 2), (dep, w, H - fh), wall)
    # ground floor: side pillars + back wall (shop recessed 1.1 m)
    box(f"pl_a_{side}_{y0:.0f}", (side * (6.6 + 0.2), y0 + 0.2, fh / 2), (0.4, 0.4, fh), wall)
    box(f"pl_b_{side}_{y0:.0f}", (side * (6.6 + 0.2), y0 + w - 0.2, fh / 2), (0.4, 0.4, fh), wall)
    box(f"gbk_{side}_{y0:.0f}", (side * (6.6 + 1.1 + dep / 2), yc, fh / 2), (dep - 1.1, w - 0.1, fh), wall)
    # shop interior: dark opening with shelves of goods and a warm bulb
    box(f"open_{side}_{y0:.0f}", (side * (6.6 + 1.12), yc, 1.25), (0.02, w - 1.0, 2.5), dark)
    for s in range(3):
        z = 0.5 + s * 0.65
        box(f"shelf_{side}_{y0:.0f}_{s}", (side * (6.6 + 1.0), yc, z), (0.22, w - 1.3, 0.03), mat_basic("wood", (0.3, 0.18, 0.09), 0.7))
        n = int((w - 1.4) / 0.22)
        for k in range(n):
            if R.random() < 0.25: continue
            c = R.choice([(0.85, 0.1, 0.1), (0.95, 0.8, 0.1), (0.1, 0.4, 0.85), (0.95, 0.95, 0.9), (0.2, 0.65, 0.25), (0.9, 0.45, 0.05)])
            hh = R.uniform(0.15, 0.38)
            box(f"good_{side}_{y0:.0f}_{s}_{k}", (side * (6.6 + 1.0), y0 + 0.75 + k * 0.22, z + hh / 2 + 0.015), (0.16, 0.17, hh),
                mat_basic(f"good_{c}", c, 0.45), bevel=0.01)
    bulb = sphere(f"bulb_{side}_{y0:.0f}", (side * 7.0, yc, 2.65), 0.05, mat_basic("bulb", (1, 0.85, 0.6), 0.3, emit=(1, 0.75, 0.45), es=25))
    L = bpy.data.lights.new(f"shopL_{side}_{y0:.0f}", "POINT"); L.energy = 40; L.color = (1, 0.72, 0.45); L.shadow_soft_size = 0.2; L.use_shadow = False
    lo = link(bpy.data.objects.new(L.name, L)); lo.location = (side * 7.0, yc, 2.5)
    # roll-up shutter, half up
    box(f"shut_{side}_{y0:.0f}", (side * (6.6 + 0.35), yc, fh - 0.45), (0.05, w - 0.9, 0.8), mat_zinc("shutter", 0.25), rot=(0, 0, 0))
    # balcony slab overhang + railing
    box(f"slab_{side}_{y0:.0f}", (side * (6.6 - 0.45), yc, fh + 0.06), (0.9 + 0.02, w, 0.18), conc)
    if detail:
        rail = mat_basic("iron", (0.08, 0.08, 0.09), 0.45, 0.5)
        box(f"rtop_{side}_{y0:.0f}", (side * (6.6 - 0.86), yc, fh + 1.1), (0.05, w - 0.1, 0.05), rail)
        bal = box(f"bal_{side}_{y0:.0f}", (side * (6.6 - 0.86), y0 + 0.15, fh + 0.62), (0.025, 0.025, 0.95), rail)
        ar = bal.modifiers.new("arr", "ARRAY"); ar.count = int((w - 0.3) / 0.14); ar.relative_offset_displace = (0, 0, 0); ar.use_constant_offset = True
        ar.use_relative_offset = False; ar.constant_offset_displace = (0, 0.14, 0)
    # upper windows: frame, glass louvres, burglar bars
    glass = mat_basic("glass", (0.06, 0.09, 0.11), 0.08, 0.2)
    frame = mat_basic("frame", (0.85, 0.85, 0.82), 0.5)
    bars = mat_basic("bars", (0.12, 0.12, 0.13), 0.4, 0.6)
    for fl in range(1, floors):
        nwin = max(1, int(w / 1.9)); sp = w / nwin
        for k in range(nwin):
            wy = y0 + sp * (k + 0.5); wz = fl * fh + 1.55
            box(f"gl_{side}_{y0:.0f}_{fl}_{k}", (side * (6.6 - 0.005), wy, wz), (0.02, 1.1, 1.2), glass)
            for dz in (-0.62, 0.62):
                box(f"fr_{side}_{y0:.0f}_{fl}_{k}_{dz}", (side * (6.6 - 0.03), wy, wz + dz), (0.06, 1.24, 0.07), frame)
            for dy in (-0.58, 0.58):
                box(f"fv_{side}_{y0:.0f}_{fl}_{k}_{dy}", (side * (6.6 - 0.03), wy + dy, wz), (0.06, 0.07, 1.3), frame)
            b0 = cyl(f"bar_{side}_{y0:.0f}_{fl}_{k}", (side * (6.6 - 0.09), wy - 0.48, wz), 0.012, 1.2, bars, verts=6)
            ar = b0.modifiers.new("arr", "ARRAY"); ar.count = 7; ar.use_relative_offset = False; ar.use_constant_offset = True
            ar.constant_offset_displace = (0, 0.16, 0)
            for dz in (-0.3, 0.3):
                box(f"bh_{side}_{y0:.0f}_{fl}_{k}_{dz}", (side * (6.6 - 0.09), wy, wz + dz), (0.02, 1.0, 0.02), bars)
            if detail and R.random() < 0.3:   # AC unit under a window
                box(f"ac_{side}_{y0:.0f}_{fl}_{k}", (side * (6.6 - 0.25), wy + 0.3, wz - 0.95), (0.5, 0.75, 0.45), mat_basic("ac", (0.85, 0.85, 0.82), 0.5), bevel=0.02)
    # parapet + cornice + roof clutter
    box(f"corn_{side}_{y0:.0f}", (side * (6.6 + dep / 2 - 0.1), yc, H + 0.08), (dep + 0.25, w + 0.05, 0.16), conc)
    if detail and R.random() < 0.6:
        cyl(f"tank_{side}_{y0:.0f}", (side * (6.6 + 2.5), yc + R.uniform(-1, 1), H + 0.75), 0.55, 1.2, mat_basic("tank", (0.05, 0.05, 0.06), 0.5), verts=20)
    # shop sign on the balcony edge, facing the road
    name, sub, bg, fg = SIGNS[sign_i % len(SIGNS)]
    rotz = -side * math.pi / 2
    box(f"sign_{side}_{y0:.0f}", (side * (6.6 - 0.92), yc, fh - 0.25), (0.05, w - 0.5, 0.62), mat_basic(f"sbg_{sign_i}", bg, 0.55))
    t = text(f"st_{side}_{y0:.0f}", name, (side * (6.6 - 0.955), yc, fh - 0.17), 0.27, mat_basic(f"sfg_{sign_i}", fg, 0.5), (math.pi / 2, 0, rotz), width=w - 0.9)
    text(f"ss_{side}_{y0:.0f}", sub, (side * (6.6 - 0.955), yc, fh - 0.43), 0.14, mat_basic(f"sfg_{sign_i}", fg, 0.5), (math.pi / 2, 0, rotz), font=FONT2, width=w - 1.5)

def pole(x, y, h=8.5):
    wood = mat_grime("pole", (0.35, 0.27, 0.2), grime=0.2, streak=False)
    cyl(f"pole_{x}_{y}", (x, y, h / 2), 0.11, h, wood, verts=10, r2=0.085)
    box(f"arm_{x}_{y}", (x, y, h - 0.4), (1.5, 0.1, 0.1), wood)
    cyl(f"tr_{x}_{y}", (x + (0.35 if x > 0 else -0.35), y, h - 1.2), 0.22, 0.6, mat_basic("trafo", (0.45, 0.47, 0.45), 0.5, 0.4), verts=12) if R.random() < 0.3 else None
    return [(x + dx, y, h - 0.35) for dx in (-0.65, 0.0, 0.65)]

def danfo(loc, rz=0.0):
    yel = mat_basic("danfo", (0.95, 0.62, 0.02), 0.32, coat=0.6)
    blk = mat_basic("black", (0.02, 0.02, 0.02), 0.5)
    gl = mat_basic("vglass", (0.03, 0.04, 0.05), 0.05, 0.3)
    root = link(bpy.data.objects.new("danfo", None)); root.location = loc; root.rotation_euler = (0, 0, rz)
    parts = [box("d_body", (0, 0, 1.25), (1.9, 4.6, 1.75), yel, bevel=0.12),
             box("d_nose", (0, -2.55, 0.85), (1.85, 0.6, 0.95), yel, bevel=0.15),
             box("d_wind", (0, -2.33, 1.62), (1.7, 0.08, 0.75), gl, rot=(0.25, 0, 0)),
             box("d_win_l", (-0.96, 0.25, 1.62), (0.02, 3.6, 0.62), gl), box("d_win_r", (0.96, 0.25, 1.62), (0.02, 3.6, 0.62), gl),
             box("d_s1_l", (-0.955, 0, 1.08), (0.02, 4.55, 0.07), blk), box("d_s2_l", (-0.955, 0, 0.95), (0.02, 4.55, 0.07), blk),
             box("d_s1_r", (0.955, 0, 1.08), (0.02, 4.55, 0.07), blk), box("d_s2_r", (0.955, 0, 0.95), (0.02, 4.55, 0.07), blk),
             box("d_bump", (0, -2.86, 0.48), (1.9, 0.12, 0.18), mat_basic("chrome", (0.7, 0.7, 0.7), 0.25, 1.0)),
             box("d_door", (0.955, -1.2, 1.2), (0.03, 0.9, 1.45), gl)]
    for sx, sy in ((-0.8, -1.6), (0.8, -1.6), (-0.8, 1.5), (0.8, 1.5)):
        parts.append(cyl("d_tyre", (sx, sy, 0.36), 0.36, 0.25, mat_basic("tyre", (0.025, 0.025, 0.025), 0.85), verts=20, rot=(0, math.pi / 2, 0)))
        parts.append(cyl("d_rim", (sx * 1.06, sy, 0.36), 0.2, 0.02, mat_basic("rim", (0.6, 0.6, 0.62), 0.35, 0.9), verts=16, rot=(0, math.pi / 2, 0)))
    for sx in (-0.65, 0.65):
        parts.append(sphere("d_lamp", (sx, -2.85, 0.92), 0.12, mat_basic("lamp", (1, 1, 0.9), 0.2, emit=(1, 0.95, 0.8), es=2)))
    parts.append(box("d_rack", (0, 0.3, 2.2), (1.6, 3.4, 0.06), mat_basic("rack", (0.15, 0.15, 0.15), 0.5, 0.7)))
    for p in parts: p.parent = root
    return root

def okada(loc, rz=0.0, color=(0.7, 0.05, 0.05)):
    root = link(bpy.data.objects.new("okada", None)); root.location = loc; root.rotation_euler = (0, 0, rz)
    tyre = mat_basic("tyre", (0.025, 0.025, 0.025), 0.85); body = mat_basic(f"okb_{color}", color, 0.35, coat=0.5)
    ch = mat_basic("chrome", (0.7, 0.7, 0.7), 0.25, 1.0)
    ps = [cyl("ok_w1", (0, -0.65, 0.32), 0.31, 0.09, tyre, verts=20, rot=(0, math.pi / 2, 0)),
          cyl("ok_w2", (0, 0.65, 0.32), 0.31, 0.09, tyre, verts=20, rot=(0, math.pi / 2, 0)),
          box("ok_tank", (0, -0.2, 0.78), (0.3, 0.55, 0.25), body, bevel=0.08),
          box("ok_seat", (0, 0.35, 0.8), (0.28, 0.7, 0.1), mat_basic("seat", (0.05, 0.05, 0.05), 0.6), bevel=0.04),
          box("ok_eng", (0, 0.0, 0.45), (0.26, 0.45, 0.3), mat_basic("engine", (0.2, 0.2, 0.2), 0.4, 0.6), bevel=0.04),
          cyl("ok_fork", (0, -0.6, 0.65), 0.025, 0.75, ch, verts=8, rot=(0.35, 0, 0)),
          cyl("ok_bar", (0, -0.75, 1.0), 0.02, 0.7, ch, verts=8, rot=(0, math.pi / 2, 0)),
          sphere("ok_lamp", (0, -0.82, 0.92), 0.08, mat_basic("lamp", (1, 1, 0.9), 0.2, emit=(1, 0.95, 0.8), es=2)),
          box("ok_rack", (0, 0.82, 0.8), (0.3, 0.35, 0.04), ch)]
    for p in ps: p.parent = root
    return root

def umbrella(loc, c1, c2, r=1.35, tilt=0.0):
    root = link(bpy.data.objects.new("umb", None)); root.location = loc; root.rotation_euler = (tilt, 0, R.uniform(0, 6))
    pole_ = cyl("u_pole", (0, 0, 1.15), 0.025, 2.3, mat_basic("upole", (0.85, 0.85, 0.85), 0.4, 0.5), verts=8)
    can = cyl("u_can", (0, 0, 2.28), r, 0.32, mat_stripes(f"umb_{c1}{c2}", c1, c2), verts=24, r2=0.05, cap=False)
    can.data.polygons.foreach_set("use_smooth", [True] * len(can.data.polygons))
    sol = can.modifiers.new("sol", "SOLIDIFY"); sol.thickness = 0.01
    pole_.parent = root; can.parent = root; return root

def chair(loc, rz, col):
    m = mat_basic(f"chair_{col}", col, 0.35)
    root = link(bpy.data.objects.new("chair", None)); root.location = loc; root.rotation_euler = (0, 0, rz)
    ps = [box("c_seat", (0, 0, 0.43), (0.44, 0.42, 0.04), m, bevel=0.02), box("c_back", (0, 0.2, 0.68), (0.42, 0.04, 0.45), m, bevel=0.02, rot=(-0.12, 0, 0))]
    for sx, sy in ((-0.19, -0.18), (0.19, -0.18), (-0.19, 0.18), (0.19, 0.18)):
        ps.append(cyl("c_leg", (sx, sy, 0.21), 0.022, 0.43, m, verts=6))
    for p in ps: p.parent = root
    return root

def stall(loc, rz=0.0, goods="tomato"):
    root = link(bpy.data.objects.new("stall", None)); root.location = loc; root.rotation_euler = (0, 0, rz)
    wood = mat_grime("tablewood", (0.42, 0.28, 0.16), grime=0.15, streak=False)
    ps = [box("t_top", (0, 0, 0.78), (1.3, 0.75, 0.05), wood)]
    for sx, sy in ((-0.6, -0.32), (0.6, -0.32), (-0.6, 0.32), (0.6, 0.32)): ps.append(box("t_leg", (sx, sy, 0.39), (0.05, 0.05, 0.78), wood))
    basin = mat_basic("basin", (0.75, 0.75, 0.73), 0.3, 0.9)
    tom = mat_basic("tomato", (0.75, 0.05, 0.02), 0.25); pep = mat_basic("pepper", (0.9, 0.2, 0.02), 0.25)
    oni = mat_basic("onion", (0.6, 0.25, 0.3), 0.4); ora = mat_basic("orange", (0.95, 0.5, 0.05), 0.5)
    for i, (bx, mat) in enumerate(((-0.4, tom), (0.0, pep), (0.4, oni if goods == "tomato" else ora))):
        ps.append(cyl("t_basin", (bx, 0, 0.86), 0.17, 0.1, basin, verts=18, r2=0.2))
        for k in range(9):
            a = k / 9 * 6.28; rr = 0.1 if k else 0
            ps.append(sphere("t_fruit", (bx + rr * math.cos(a), rr * math.sin(a), 0.93 + (0.06 if not k else 0)), 0.055, mat))
    for p in ps: p.parent = root
    return root

def palm(loc, h=7.5):
    trunk = mat_grime("trunk", (0.38, 0.32, 0.25), grime=0.0, streak=False, scale=12, bump=0.6)
    leaf = mat_basic("frond", (0.12, 0.32, 0.06), 0.55)
    root = link(bpy.data.objects.new("palm", None)); root.location = loc
    t = cyl("p_trunk", (0, 0, h / 2), 0.2, h, trunk, verts=10, r2=0.15); t.parent = root
    import bmesh
    for k in range(11):
        a = k / 11 * 6.28 + R.uniform(-0.1, 0.1)
        me = bpy.data.meshes.new("frond"); bm = bmesh.new(); n = 10; L = R.uniform(2.6, 3.4)
        prev = None
        for i in range(n + 1):
            u = i / n; wdt = 0.42 * math.sin(math.pi * min(1, u * 1.1)) + 0.02
            x = u * L; z = 0.9 * u - 1.6 * u * u
            v1 = bm.verts.new((x, -wdt, z - 0.05 * wdt)); v2 = bm.verts.new((x, 0, z + 0.04)); v3 = bm.verts.new((x, wdt, z - 0.05 * wdt))
            if prev: bm.faces.new((prev[0], v1, v2, prev[1])); bm.faces.new((prev[1], v2, v3, prev[2]))
            prev = (v1, v2, v3)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        fo = link(bpy.data.objects.new("frond", me)); me.materials.append(leaf)
        fo.location = (0, 0, h); fo.rotation_euler = (0, R.uniform(-0.25, 0.15), a); fo.parent = root
        sol = fo.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.01
    return root

def neem(loc, s=1.0):
    root = link(bpy.data.objects.new("tree", None)); root.location = loc
    bark = mat_grime("bark", (0.25, 0.2, 0.15), grime=0, streak=False, scale=10, bump=0.5)
    t = cyl("tr_trunk", (0, 0, 1.6 * s), 0.18 * s, 3.2 * s, bark, verts=10, r2=0.12 * s); t.parent = root
    lf = mat_grime("leaves", (0.16, 0.34, 0.1), rough=0.75, grime=0, streak=False, scale=9, bump=0.9)
    for k in range(7):
        o = sphere("tr_leaf", (R.uniform(-1, 1) * s, R.uniform(-1, 1) * s, (3.4 + R.uniform(0, 1.3)) * s), R.uniform(1.0, 1.5) * s, lf)
        d = o.modifiers.new("d", "DISPLACE"); tx = bpy.data.textures.new("leafnoise", "CLOUDS"); tx.noise_scale = 0.35; d.texture = tx; d.strength = 0.35
        sub = o.modifiers.new("sub", "SUBSURF"); sub.levels = 1; sub.render_levels = 1
        o.modifiers.move(1, 0); o.parent = root
    return root

def build(length=(-16, 75)):
    coll("Street")
    y0, y1 = length; L = y1 - y0
    # ground: road, drains, shoulders
    box("road", (0, (y0 + y1) / 2, -0.05), (7.0, L, 0.1), mat_asphalt())
    red = mat_grime("laterite", (0.42, 0.22, 0.11), rough=0.95, grime=0.0, streak=False, scale=1.5, bump=0.5)
    conc = mat_grime("drain", (0.5, 0.48, 0.45), grime=0.3, streak=False)
    mud = mat_basic("drainwater", (0.05, 0.06, 0.03), 0.1)
    for s in (-1, 1):
        box(f"shoulder_{s}", (s * 5.35, (y0 + y1) / 2, -0.03), (2.5, L, 0.1), red)
        box(f"drainL_{s}", (s * 3.55, (y0 + y1) / 2, -0.18), (0.1, L, 0.5), conc)
        box(f"drainR_{s}", (s * 4.12, (y0 + y1) / 2, -0.18), (0.1, L, 0.5), conc)
        box(f"drainB_{s}", (s * 3.83, (y0 + y1) / 2, -0.4), (0.5, L, 0.05), mud)
        y = y0
        while y < y1:   # slab crossings over the drain
            box(f"slab_{s}_{y:.0f}", (s * 3.83, y, 0.04), (0.75, 1.2, 0.1), conc); y += R.uniform(4, 9)
        box(f"walk_{s}", (s * 8.5, (y0 + y1) / 2, -0.04), (4.0, L, 0.1), red)
    # buildings
    si = 0
    for s in (-1, 1):
        y = y0
        while y < y1:
            w = R.uniform(4.5, 7.2); fl = R.choice([2, 2, 3, 3, 3, 4])
            building(s, y, w, fl, R.choice(PAINT), si, detail=y < 45); si += 3 if s > 0 else 1
            y += w + R.uniform(0.0, 0.6)
    # poles and wires
    blk = mat_basic("wire", (0.02, 0.02, 0.02), 0.5)
    for s in (-1, 1):
        prev = None
        for y in range(int(y0), int(y1), 13):
            tops = pole(s * 4.5, y + (9 if s > 0 else 0))
            if prev:
                for a, b in zip(prev, tops): wire(f"w_{s}_{y}", sag(a, b, R.uniform(0.5, 0.8)), blk)
            prev = tops
    for y in (8, 22, 37):   # wires across the street
        wire(f"wx_{y}", sag((-4.5, y, 8.0), (4.5, y + 3, 7.9), 0.9), blk)
        wire(f"wx2_{y}", sag((-4.5, y, 7.7), (6.6, y + 1.5, 5.6), 0.6), blk)
    return COL


def merge_static(keep=()):
    """join every static mesh/text of the street by material into a few objects (EEVEE on the processor is slow per object)"""
    import bmesh
    dg = bpy.context.evaluated_depsgraph_get(); groups = {}
    for o in list(COL.objects):
        if o.type not in ("MESH", "FONT", "CURVE") or o.name in keep: continue
        groups.setdefault(o.active_material.name if o.active_material else "none", []).append(o)
    for mname, objs in groups.items():
        bm = bmesh.new()
        for o in objs:
            ev = o.evaluated_get(dg); me = ev.to_mesh()
            me.transform(o.matrix_world); bm.from_mesh(me); ev.to_mesh_clear()
        me = bpy.data.meshes.new("M_" + mname); bm.to_mesh(me); bm.free()
        if mname in bpy.data.materials: me.materials.append(bpy.data.materials[mname])
        no = bpy.data.objects.new("M_" + mname, me); COL.objects.link(no)
        for o in objs: bpy.data.objects.remove(o)
    for o in [o for o in COL.objects if o.type == "EMPTY"]:
        if not o.children: bpy.data.objects.remove(o)
