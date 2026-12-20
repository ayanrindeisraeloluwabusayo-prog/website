"""The bus stop on a foggy street at dawn. Detailed, film-lit, NOT cartoony.
blender -b --python street.py -- <out_dir> [shot ...]"""
import sys; sys.path.insert(0, "/home/user/website/videos/sci-fi-series/preview-backwards/blender")
from lib import *

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]; WANT = argv[1:]

def face(src, dst):
    return math.degrees(math.atan2(dst[0] - src[0], -(dst[1] - src[1])))

BUS_Y = 1.75
BUS_X = 5.6   # centre when stopped (rear at x = -0.4, front at x = 11.6)
LIZ = (0.45, 5.05, 0.15)

def build():
    random.seed(11)
    reset(); eevee(48)
    sc = SC()
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree
    # dawn sky: warm low band under deep blue
    bg = nt.nodes["Background"]; tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB"); el = ramp.color_ramp.elements
    el[0].position = 0.45; el[0].color = (0.42, 0.26, 0.2, 1); el[1].position = 0.62; el[1].color = (0.035, 0.05, 0.1, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 0.9
    vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.name = "VOL"; vol.inputs["Density"].default_value = 0.03
    vol.inputs["Color"].default_value = (0.55, 0.62, 0.78, 1)
    nt.links.new(vol.outputs[0], nt.nodes["World Output"].inputs["Volume"])
    sc.eevee.volumetric_end = 140

    # road, wet asphalt with puddles
    asph = mat("asphalt", (0.035, 0.037, 0.04), 0.35, noise=(3, (0.02, 0.022, 0.025), 1.0), bump=(120, 0.15))
    plane("road", (400, 7.2), (60, 0, 0), asph)
    lm = mat("paint", (0.75, 0.75, 0.7), 0.5)
    for i in range(-10, 60):
        plane(f"dash{i}", (2.5, 0.12), (i * 6, 0, 0.003), lm)
    plane("edge_line_n", (400, 0.1), (60, 3.3, 0.003), mat("yellow", (0.7, 0.5, 0.08), 0.5))
    plane("edge_line_n2", (400, 0.1), (60, 3.12, 0.003), mat("yellow2", (0.7, 0.5, 0.08), 0.5))
    box("curb_n", (400, 0.2, 0.15), (60, 3.6, 0.075), mat("curb", (0.38, 0.37, 0.35), 0.7, noise=(30, (0.25, 0.25, 0.24), 0.8)))
    box("curb_s", (400, 0.2, 0.15), (60, -3.6, 0.075), mat("curb2", (0.38, 0.37, 0.35), 0.7))
    # pavements: paving slabs
    pav = bpy.data.materials.new("paving"); pav.use_nodes = True; pnt = pav.node_tree; pb = pnt.nodes["Principled BSDF"]
    br = pnt.nodes.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1.6; br.inputs["Mortar Size"].default_value = 0.01
    br.inputs["Color1"].default_value = (0.26, 0.25, 0.24, 1); br.inputs["Color2"].default_value = (0.2, 0.2, 0.19, 1); br.inputs["Mortar"].default_value = (0.05, 0.05, 0.05, 1)
    br.inputs["Brick Width"].default_value = 0.6; br.inputs["Row Height"].default_value = 0.6
    ptc = pnt.nodes.new("ShaderNodeTexCoord"); pnt.links.new(ptc.outputs["Object"], br.inputs["Vector"]); pnt.links.new(br.outputs["Color"], pb.inputs["Base Color"])
    pb.inputs["Roughness"].default_value = 0.45
    bn = pnt.nodes.new("ShaderNodeBump"); bn.inputs["Strength"].default_value = 0.4; pnt.links.new(br.outputs["Fac"], bn.inputs["Height"]); pnt.links.new(bn.outputs["Normal"], pb.inputs["Normal"])
    box("pave_n", (400, 4.4, 0.15), (60, 5.9, 0.075), pav)
    box("pave_s", (400, 4.4, 0.15), (60, -5.9, 0.075), pav)

    # buildings both sides: facades with lit and dark windows, shop fronts
    def facade(name, x, y, wdt, hgt, side):
        col = random.choice([(0.32, 0.24, 0.2), (0.4, 0.38, 0.34), (0.22, 0.2, 0.2), (0.45, 0.33, 0.25), (0.3, 0.3, 0.33)])
        m = bpy.data.materials.new(name + "_m"); m.use_nodes = True; fnt = m.node_tree; fb = fnt.nodes["Principled BSDF"]
        ftc = fnt.nodes.new("ShaderNodeTexCoord"); bk = fnt.nodes.new("ShaderNodeTexBrick")
        bk.inputs["Scale"].default_value = 1.0; bk.inputs["Brick Width"].default_value = 1.6; bk.inputs["Row Height"].default_value = 3.0
        bk.inputs["Mortar Size"].default_value = 0.55; bk.offset = 0; bk.inputs["Mortar Smooth"].default_value = 0
        # "bricks" are windows, "mortar" is wall
        r = random.random()
        lit = (1.0, 0.62, 0.3) if r > 0.4 else (0.5, 0.65, 0.9)
        bk.inputs["Color1"].default_value = (*lit, 1); bk.inputs["Color2"].default_value = (0.02, 0.025, 0.03, 1); bk.inputs["Mortar"].default_value = (*col, 1)
        mp = fnt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (math.radians(90), 0, 0)
        fnt.links.new(ftc.outputs["Object"], mp.inputs["Vector"])
        fnt.links.new(mp.outputs["Vector"], bk.inputs["Vector"]); fnt.links.new(bk.outputs["Color"], fb.inputs["Base Color"])
        # only some windows glow
        nz = fnt.nodes.new("ShaderNodeTexWhiteNoise"); fl = fnt.nodes.new("ShaderNodeMath"); fl.operation = "GREATER_THAN"; fl.inputs[1].default_value = 0.72
        snap = fnt.nodes.new("ShaderNodeVectorMath"); snap.operation = "SNAP"; snap.inputs[1].default_value = (1.6, 3.0, 1)
        fnt.links.new(mp.outputs["Vector"], snap.inputs[0]); fnt.links.new(snap.outputs[0], nz.inputs["Vector"]); fnt.links.new(nz.outputs["Value"], fl.inputs[0])
        inv = fnt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1
        fnt.links.new(bk.outputs["Fac"], inv.inputs[1])
        mul = fnt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; fnt.links.new(inv.outputs[0], mul.inputs[0]); fnt.links.new(fl.outputs[0], mul.inputs[1])
        em = fnt.nodes.new("ShaderNodeMath"); em.operation = "MULTIPLY"; em.inputs[1].default_value = 3.0; fnt.links.new(mul.outputs[0], em.inputs[0])
        fb.inputs["Emission Color"].default_value = (*lit, 1); fnt.links.new(em.outputs[0], fb.inputs["Emission Strength"])
        fb.inputs["Roughness"].default_value = 0.8
        b = box(name, (wdt, 6, hgt), (x, y + side * 3, hgt / 2), m)
        # cornice and a shop front at street level
        box(name + "_cornice", (wdt + 0.1, 0.4, 0.3), (x, y - side * 0.05, hgt - 0.2), mat(name + "_c", tuple(c * 0.8 for c in col), 0.8))
        sf = box(name + "_shop", (wdt - 0.6, 0.15, 2.6), (x, y - side * 0.03, 1.45), mat(name + "_s", (0.06, 0.07, 0.08), 0.2, 0.3,
                 emit=random.choice([(1.0, 0.75, 0.45), (0.3, 0.35, 0.4), (0.9, 0.9, 1.0)]), estr=random.choice([0.0, 0.0, 0.0, 0.25, 0.5])))
        box(name + "_sign", (wdt - 0.6, 0.2, 0.55), (x, y - side * 0.08, 3.1), mat(name + "_sg", random.choice([(0.1, 0.2, 0.15), (0.35, 0.08, 0.06), (0.08, 0.1, 0.2)]), 0.5))
    x = -40
    while x < 90:
        wd = random.uniform(6, 11); facade(f"bn{int(x)}", x + wd / 2, 8.1, wd - 0.1, random.uniform(7, 15), 1); x += wd
    x = -40
    while x < 90:
        wd = random.uniform(6, 11); facade(f"bs{int(x)}", x + wd / 2, -8.1, wd - 0.1, random.uniform(7, 15), -1); x += wd

    # street lights (warm sodium heads, light pools in the fog)
    pole = mat("pole", (0.12, 0.13, 0.13), 0.4, 0.7)
    for i, lx in enumerate(range(-30, 80, 15)):
        cyl(f"pole{i}", 0.07, 7.5, (lx, 3.95, 3.75), pole)
        box(f"arm{i}", (0.08, 1.6, 0.08), (lx, 3.2, 7.4), pole)
        box(f"head{i}", (0.6, 0.3, 0.12), (lx, 2.5, 7.35), mat(f"lamp{i}", (0.1, 0.1, 0.1), 0.4, emit=(1.0, 0.62, 0.3), estr=30))
        light(f"street{i}", "SPOT", (lx, 2.5, 7.2), 2500, (1.0, 0.62, 0.32), 0.2, aim=(lx, 2.5, 0), spot=95)
    # trees in pits along the pavement
    for i, tx in enumerate((-18, -9.5, 12, 22, 33)):
        cyl(f"trunk{i}", 0.12, 4.0, (tx, 6.9, 2.0), mat(f"bark{i}", (0.08, 0.06, 0.05), 0.9, bump=(40, 0.4)))
        for j in range(9):
            bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(0.7, 1.2), subdivisions=3,
                location=(tx + random.uniform(-1, 1), 6.9 + random.uniform(-0.8, 0.8), 4.2 + random.uniform(0, 1.8)))
            o = bpy.context.object; o.name = f"canopy{i}_{j}"; o.data.materials.append(mat(f"lf{i}{j}", (0.05, 0.09 + random.random() * 0.04, 0.05), 0.8, bump=(15, 0.6)))
            d = o.modifiers.new("d", "DISPLACE"); t = bpy.data.textures.new(f"t{i}{j}", "CLOUDS"); t.noise_scale = 0.3; d.texture = t; d.strength = 0.4

    # the shelter: steel posts, roof with a light strip, glass back and side, bench, lit poster box
    steel = mat("steel", (0.3, 0.32, 0.33), 0.35, 0.8)
    glass = mat("shelterglass", (0.7, 0.8, 0.85), 0.05, alpha=0.15)
    for i, (px, py) in enumerate(((-1.6, 4.3), (1.6, 4.3), (-1.6, 5.9), (1.6, 5.9))):
        box(f"post{i}", (0.08, 0.08, 2.5), (px, py, 1.4), steel)
    box("roof", (3.6, 1.9, 0.1), (0, 5.05, 2.7), steel, bevel=0.01)
    box("roof_light", (3.0, 0.12, 0.02), (0, 4.6, 2.64), mat("strip", (0.1, 0.1, 0.1), 0.4, emit=(0.85, 0.92, 1.0), estr=12))
    light("shelter_light", "AREA", (0, 4.9, 2.55), 120, (0.85, 0.92, 1.0), 2.0, aim=(0, 4.9, 0))
    box("back_glass", (3.2, 0.02, 2.0), (0, 5.9, 1.25), glass)
    box("side_glass", (0.02, 1.5, 2.0), (-1.6, 5.1, 1.25), glass)
    box("bench", (2.2, 0.38, 0.05), (-0.2, 5.62, 0.62), mat("benchm", (0.15, 0.16, 0.17), 0.3, 0.8))
    for i, bx in enumerate((-1.1, 0.7)):
        box(f"bench_leg{i}", (0.05, 0.3, 0.45), (bx, 5.62, 0.38), steel)
    box("ad_box", (0.15, 1.25, 1.85), (1.6, 5.1, 1.3), steel, bevel=0.01)
    ad = bpy.data.materials.new("ad"); ad.use_nodes = True; ant = ad.node_tree; ab = ant.nodes["Principled BSDF"]
    atc = ant.nodes.new("ShaderNodeTexCoord"); asep = ant.nodes.new("ShaderNodeSeparateXYZ"); ar = ant.nodes.new("ShaderNodeValToRGB")
    ar.color_ramp.elements[0].color = (0.9, 0.35, 0.15, 1); ar.color_ramp.elements[1].color = (0.15, 0.3, 0.8, 1)
    ant.links.new(atc.outputs["Generated"], asep.inputs[0]); ant.links.new(asep.outputs["Z"], ar.inputs["Fac"])
    ant.links.new(ar.outputs["Color"], ab.inputs["Emission Color"]); ab.inputs["Emission Strength"].default_value = 1.1; ab.inputs["Base Color"].default_value = (0, 0, 0, 1)
    box("ad_face", (0.02, 1.1, 1.7), (1.52, 5.1, 1.3), ad)
    # stop sign on a pole, bin, bollards
    cyl("sign_pole", 0.04, 3.0, (-2.4, 4.2, 1.6), steel)
    cyl("sign_disc", 0.32, 0.03, (-2.4, 4.2, 2.85), mat("signred", (0.6, 0.06, 0.05), 0.4), rot=(math.radians(90), 0, 0))
    box("timetable", (0.4, 0.03, 0.55), (-2.4, 4.18, 1.7), mat("tt", (0.85, 0.85, 0.8), 0.5, emit=(0.9, 0.9, 0.85), estr=0.4))
    cyl("bin", 0.25, 0.85, (2.5, 4.3, 0.57), mat("binm", (0.05, 0.12, 0.08), 0.5, 0.4))
    for i, bx in enumerate((-6, -4.5, 6.5, 8)):
        cyl(f"bollard{i}", 0.08, 0.9, (bx, 3.95, 0.6), mat(f"bol{i}", (0.05, 0.05, 0.05), 0.4))
    # parked car across the road
    car = mat("carpaint", (0.18, 0.2, 0.22), 0.25, 0.6)
    box("car_body", (4.3, 1.8, 0.8), (14, -2.4, 0.6), car, bevel=0.15)
    box("car_cabin", (2.4, 1.6, 0.6), (13.8, -2.4, 1.25), mat("carglass", (0.02, 0.025, 0.03), 0.05, 0.3), bevel=0.15)
    for i, (wx, wy) in enumerate(((12.6, -1.5), (15.4, -1.5), (12.6, -3.3), (15.4, -3.3))):
        cyl(f"carwheel{i}", 0.33, 0.22, (wx, wy, 0.33), mat("tyre", (0.02, 0.02, 0.02), 0.8), rot=(math.radians(90), 0, 0))
    # the morning light: cool ambient from the sky, a faint warm sun glow far down the street
    light("dawn_glow", "SUN", (0, 0, 10), 0.35, (1.0, 0.7, 0.5), 2.0, aim=(-10, 3, 0))
    light("sky_fill", "AREA", (0, 4, 12), 250, (0.55, 0.65, 0.95), 20, aim=(0, 4, 0))


def bus(name="bus", doors_open=False, x=BUS_X, tag="fg"):
    objs = []
    paint = mat("buspaint", (0.42, 0.05, 0.05), 0.28, 0.35)
    L, W, H = 12.0, 2.55, 3.0
    objs.append(box("bus_body", (L, W, H - 0.4), (x, BUS_Y, 0.4 + (H - 0.4) / 2), paint, bevel=0.12))
    gl = mat("busglass", (0.01, 0.012, 0.015), 0.04, 0.2)
    interior = mat("businside", (0.05, 0.05, 0.05), 0.5, emit=(1.0, 0.85, 0.6), estr=1.4)
    objs.append(box("bus_windows", (L - 1.2, W + 0.03, 1.1), (x + 0.2, BUS_Y, 2.1), gl))
    objs.append(box("bus_inner", (L - 1.4, W - 0.1, 1.0), (x + 0.2, BUS_Y, 2.1), interior))
    objs.append(box("bus_rearwin", (0.04, W - 0.5, 1.0), (x - L / 2 - 0.01, BUS_Y, 2.15), gl))
    objs.append(box("bus_frontwin", (0.04, W - 0.3, 1.5), (x + L / 2 + 0.01, BUS_Y, 1.9), gl))
    objs.append(box("bus_skirt", (L + 0.02, W + 0.02, 0.35), (x, BUS_Y, 0.55), mat("busgrey", (0.08, 0.08, 0.09), 0.5)))
    # tail lights red + reversing lights white (it's reversing)
    red = mat("tail", (0.3, 0.0, 0.0), 0.3, emit=(1.0, 0.03, 0.02), estr=25)
    wht = mat("reverse", (0.5, 0.5, 0.5), 0.3, emit=(1.0, 0.95, 0.85), estr=40)
    for s in (-1, 1):
        objs.append(box(f"tail{s}", (0.05, 0.2, 0.5), (x - L / 2 - 0.02, BUS_Y + s * (W / 2 - 0.2), 1.0), red))
        objs.append(box(f"rev{s}", (0.05, 0.2, 0.15), (x - L / 2 - 0.02, BUS_Y + s * (W / 2 - 0.2), 0.62), wht))
    objs.append(text("bus_number", "42", (x - L / 2 - 0.05, BUS_Y, 2.82), 0.32, emit_mat("amber", (1.0, 0.55, 0.05), 12), rot=(math.radians(90), 0, math.radians(-90))))
    objs.append(box("bus_numbox", (0.03, 1.0, 0.36), (x - L / 2 - 0.02, BUS_Y, 2.82), mat("nb", (0.01, 0.01, 0.01), 0.3)))
    for i, (wx, s) in enumerate(((x - 3.8, 1), (x + 3.8, 1), (x - 3.8, -1), (x + 3.8, -1))):
        objs.append(cyl(f"wheel{i}", 0.5, 0.3, (wx, BUS_Y + s * (W / 2 - 0.1), 0.5), mat("tyre2", (0.02, 0.02, 0.02), 0.85), rot=(math.radians(90), 0, 0)))
        objs.append(cyl(f"hub{i}", 0.28, 0.32, (wx, BUS_Y + s * (W / 2 - 0.1), 0.5), mat("hubm", (0.5, 0.5, 0.5), 0.3, 0.9), rot=(math.radians(90), 0, 0)))
    # two sets of doors on the kerb side (+y): middle and front
    dm = mat("doorglass", (0.02, 0.03, 0.03), 0.05, 0.3)
    for i, dx in enumerate((x + 0.4, x + 5.0)):
        for s in (-1, 1):
            off = (0.62 * s) if doors_open else (0.3 * s)
            objs.append(box(f"door{i}{s}", (0.58, 0.05, 2.2), (dx + off, BUS_Y + W / 2 + (0.06 if doors_open else 0.02), 1.4), dm))
        if doors_open:  # the bright inside shows through the open doorway
            objs.append(box(f"doorway{i}", (1.2, 0.02, 2.1), (dx, BUS_Y + W / 2 - 0.02, 1.35), mat("doorlight", (0.1, 0.1, 0.1), 0.5, emit=(1.0, 0.88, 0.7), estr=3)))
    light("rev_spot", "SPOT", (x - L / 2 - 0.3, BUS_Y, 0.7), 400, (1, 0.95, 0.85), 0.1, aim=(x - L / 2 - 6, BUS_Y, 0), spot=70)
    for o in objs:
        o["tag"] = tag
    return objs


def cup_at(a, tag="char"):
    """An open paper cup of tea held in her left hand (the drinking hand); returns the point at the tea's surface."""
    m2 = bone_world(a, "LeftHandMiddle1")[0]; th = bone_world(a, "LeftHandThumb2")[0]; hd = bone_world(a, "LeftHand")[0]
    c = (m2 + th) / 2 * 0.75 + hd * 0.25
    ch = bone_world(a, "Spine2")[0]; out = Vector((c.x - ch.x, c.y - ch.y, 0)).normalized()
    c = c + out * 0.04 + Vector((0, 0, -0.012))
    cup = cyl("cup", 0.042, 0.115, (c.x, c.y, c.z + 0.01), mat("paper", (0.85, 0.83, 0.78), 0.6), verts=48, fill="NOTHING")
    cup.modifiers.new("t", "SOLIDIFY").thickness = 0.003
    cyl("cup_base", 0.041, 0.003, (c.x, c.y, c.z - 0.046), mat("paper2", (0.85, 0.83, 0.78), 0.6), verts=48)["tag"] = tag
    slv = cyl("sleeve", 0.0445, 0.05, (c.x, c.y, c.z + 0.0), mat("sleeve", (0.45, 0.3, 0.18), 0.8), verts=48, fill="NOTHING")
    slv.modifiers.new("t", "SOLIDIFY").thickness = 0.002
    tea = cyl("tea", 0.0405, 0.004, (c.x, c.y, c.z + 0.052), mat("tea", (0.16, 0.06, 0.015), 0.05), verts=48)
    for o in (cup, slv, tea): o["tag"] = tag
    return (c.x, c.y, c.z + 0.055)


def key(h, power=60, col=(0.85, 0.9, 1.0), frm=(0.8, -1.2, 0.5)):
    light("char_key", "AREA", (h.x + frm[0], h.y + frm[1], h.z + frm[2]), power, col, 1.0, aim=h)

SHOTS = {}
def shot(f): SHOTS[f.__name__] = f; return f

@shot
def s01():   # wide: the bus stop in the fog, the girl with the tea, you arriving
    build()
    liz, _ = add_char("Elizabeth", "Drinking", 40, LIZ, face(LIZ, (-3, 3.5)), "char"); ground(liz, 0.15)
    tea = cup_at(liz)
    rp = (2.7, 5.25, 0.15); remy, _ = add_char("Remy", "Texting", 30, rp, face(rp, (2.5, 3)), "char"); ground(remy, 0.15)
    ap = (-6.6, 4.25, 0.15); aj, _ = add_char("Aj", "Walking", 14, ap, face(ap, (0, 4.6)), "char"); ground(aj, 0.15)
    key(bone_world(liz, "Head")[0], 40); key(bone_world(aj, "Head")[0], 30, frm=(1.2, -1.0, 0.6))
    cam = camera("cam", (-11.5, 6.6, 1.7), (0.5, 4.6, 1.3), 30)
    render_layers(cam, OUT, "s01", ["bg", "ch"], points={"tea": tea, "liz": bone_world(liz, "Head")[0], "aj": bone_world(aj, "Head")[0]})

@shot
def s02():   # close: the tea, the steam sinking into the cup
    build()
    liz, _ = add_char("Elizabeth", "Drinking", 40, LIZ, face(LIZ, (-3, 3.5)), "char"); ground(liz, 0.15)
    tea = cup_at(liz)
    t = Vector(tea)
    key(t, 25, frm=(-0.6, -0.8, 0.4))
    cam = camera("cam", (t.x - 0.36, t.y - 0.40, t.z + 0.34), (t.x, t.y, t.z - 0.03), 50)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (t - cam.location).length; cam.data.dof.aperture_fstop = 2.0
    render_layers(cam, OUT, "s02", ["bg", "ch"], points={"tea": tea, "tea_l": (t.x - 0.039, t.y, t.z), "tea_r": (t.x + 0.039, t.y, t.z)})

@shot
def s03():   # over your shoulder: she sees you staring, she smiles
    build()
    ap = (-1.25, 4.35, 0.15)
    liz, _ = add_char("Elizabeth", "Standing_Idle", 30, LIZ, face(LIZ, ap), "char"); ground(liz, 0.15)
    tea = cup_at(liz)
    aj, _ = add_char("Aj", "Standing_Idle", 10, ap, face(ap, LIZ), "fg"); ground(aj, 0.15)
    h = bone_world(liz, "Head")[0]
    key(h, 45, frm=(-1.2, -0.6, 0.5))
    ah = bone_world(aj, "Head")[0]
    cam = camera("cam", (ah.x - 0.75, ah.y - 0.85, ah.z + 0.05), (h.x, h.y, h.z - 0.15), 40)
    render_layers(cam, OUT, "s03", ["bg", "ch", "fg"], points={"liz": h, "tea": tea}, char_tags=("char",), fg_tag="fg")

@shot
def s04():   # her, closer: "You don't remember me yet. You will."
    build()
    ap = (-1.25, 4.35, 0.15)
    liz, _ = add_char("Elizabeth", "Standing_Greeting", 26, LIZ, face(LIZ, ap), "char"); ground(liz, 0.15)
    tea = cup_at(liz)
    h = bone_world(liz, "Head")[0]
    key(h, 45, frm=(-1.2, -0.6, 0.5))
    cam = camera("cam", (h.x - 1.7, h.y - 0.95, h.z - 0.02), (h.x, h.y, h.z - 0.12), 45)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (h - cam.location).length; cam.data.dof.aperture_fstop = 2.8
    render_layers(cam, OUT, "s04", ["bg", "ch"], points={"liz": h})

@shot
def s05():   # the bus arrives, reversing up the road (bus on its own layer; doors-open copy too)
    build()
    liz, _ = add_char("Elizabeth", "Drinking", 40, LIZ, face(LIZ, (-3, 3.5)), "char"); ground(liz, 0.15)
    cup_at(liz)
    bus(doors_open=False)
    cam = camera("cam", (-6.0, 5.6, 1.6), (14, 2.2, 1.6), 30)
    pts = {"vp": (400, BUS_Y, 1.5), "busrear": (BUS_X - 6, BUS_Y, 1.5)}
    render_layers(cam, OUT, "s05", ["bg", "ch", "fg"], points=pts)
    for o in tagged("fg"): bpy.data.objects.remove(o)
    bus(doors_open=True)
    render_layers(cam, OUT, "s05open", ["fg"])

@shot
def s06():   # nobody else even looks up: the bus behind them, doors open, eyes on phone and tea
    build()
    bus(doors_open=True, tag="bus")
    bpy.data.lights["shelter_light"].energy = 50
    rp = (3.3, 4.35, 0.15); remy, _ = add_char("Remy", "Texting", 30, rp, face(rp, (-4, 7.2)), "char"); ground(remy, 0.15)
    lp = (0.2, 4.95, 0.15); liz, _ = add_char("Elizabeth", "Drinking", 40, lp, face(lp, (-4, 7.2)), "char"); ground(liz, 0.15)
    cup_at(liz)
    key(bone_world(remy, "Head")[0], 40, frm=(-1.2, 1.0, 0.5)); key(bone_world(liz, "Head")[0], 30, frm=(-1.2, 1.0, 0.5))
    cam = camera("cam", (-4.6, 7.4, 1.6), (6.5, 2.4, 1.6), 30)
    render_layers(cam, OUT, "s06", ["bg", "ch"], points={"remy": bone_world(remy, "Head")[0]})

for k in (WANT or list(SHOTS)):
    import time; t0 = time.time(); SHOTS[k](); print("SHOT", k, round(time.time() - t0, 1), "s", flush=True)
