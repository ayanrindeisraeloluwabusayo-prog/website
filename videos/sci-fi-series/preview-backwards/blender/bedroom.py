"""The bedroom at 7:42, before dawn, rain outside. Detailed, film-lit, NOT cartoony.
blender -b --python bedroom.py -- <out_dir> [shot ...]"""
import sys; sys.path.insert(0, "/home/user/website/videos/sci-fi-series/preview-backwards/blender")
from lib import *

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]; WANT = argv[1:]
random.seed(4)

def face(src, dst):
    return math.degrees(math.atan2(dst[0] - src[0], -(dst[1] - src[1])))

PHONE_FLOOR = (0.42, 1.15, 0.0)
TABLE_TOP = 0.58
PHONE_TABLE = (0.13, 1.93, TABLE_TOP + 0.006)
CLOCK = (0.22, 2.22, TABLE_TOP)

def phone(name, loc, face_up=True, rz=0.0, tag=None):
    body = box(name, (0.075, 0.156, 0.008), loc, mat("phone_body", (0.02, 0.02, 0.025), 0.3, 0.6), rot=(0, 0 if face_up else math.pi, rz), bevel=0.003)
    if face_up:
        scr = plane(name + "_screen", (0.069, 0.15), (loc[0], loc[1], loc[2] + 0.0042), mat("phone_glass", (0.005, 0.006, 0.01), 0.05), rot=(0, 0, rz))
    else:
        scr = cyl(name + "_cam", 0.009, 0.004, (loc[0] + 0.02 * math.cos(rz) - 0.05 * math.sin(rz), loc[1] + 0.02 * math.sin(rz) + 0.05 * math.cos(rz), loc[2] + 0.005), mat("lens", (0.01, 0.01, 0.01), 0.1, 0.8))
    if tag:
        body["tag"] = tag; scr["tag"] = tag
    return body

def build(phone_on="floor"):
    reset(); eevee(48)
    sc = SC()
    # world: deep blue night ambient + a thin haze so the window light shows as shafts
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree
    nt.nodes["Background"].inputs["Color"].default_value = (0.006, 0.009, 0.02, 1); nt.nodes["Background"].inputs["Strength"].default_value = 1
    vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.name = "VOL"; vol.inputs["Density"].default_value = 0.018
    nt.links.new(vol.outputs[0], nt.nodes["World Output"].inputs["Volume"])

    plaster = mat("plaster", (0.36, 0.38, 0.42), 0.85, noise=(6, (0.30, 0.31, 0.34), 0.5), bump=(40, 0.05))
    floor = wood_mat("floor", (0.30, 0.17, 0.08), (0.13, 0.065, 0.03), rough=0.32)
    skirting = mat("skirting", (0.75, 0.74, 0.70), 0.4)
    # room shell 5 x 4.5 x 2.7, back wall (window) at y = 2.5
    plane("floor", (5.2, 4.8), (0, 0.25, 0), floor)
    plane("ceiling", (5.2, 4.8), (0, 0.25, 2.7), mat("ceil", (0.4, 0.4, 0.42), 0.9), rot=(math.pi, 0, 0))
    # back wall with a window hole (built from four pieces)
    WX0, WX1, WZ0, WZ1 = 0.55, 1.95, 0.85, 2.2
    for nm, x0, x1, z0, z1 in (("wb_l", -2.6, WX0, 0, 2.7), ("wb_r", WX1, 2.6, 0, 2.7), ("wb_b", WX0, WX1, 0, WZ0), ("wb_t", WX0, WX1, WZ1, 2.7)):
        box(nm, (x1 - x0, 0.15, z1 - z0), ((x0 + x1) / 2, 2.575, (z0 + z1) / 2), plaster)
    box("wall_left", (0.15, 4.8, 2.7), (-2.575, 0.25, 1.35), plaster)
    box("wall_right", (0.15, 4.8, 2.7), (2.575, 0.25, 1.35), plaster)
    box("wall_front", (5.2, 0.15, 2.7), (0, -2.2, 1.35), plaster)
    box("skirt_b", (5.0, 0.02, 0.1), (0, 2.495, 0.05), skirting); box("skirt_l", (0.02, 4.6, 0.1), (-2.495, 0.25, 0.05), skirting)
    box("skirt_r", (0.02, 4.6, 0.1), (2.495, 0.25, 0.05), skirting)
    # window: frame, sill, mullion, glass, outside view
    wf = mat("winframe", (0.82, 0.82, 0.80), 0.35)
    for nm, sz, lc in (("wf_l", (0.06, 0.18, WZ1 - WZ0), (WX0 + 0.03, 2.55, (WZ0 + WZ1) / 2)), ("wf_r", (0.06, 0.18, WZ1 - WZ0), (WX1 - 0.03, 2.55, (WZ0 + WZ1) / 2)),
                       ("wf_t", (WX1 - WX0, 0.18, 0.06), ((WX0 + WX1) / 2, 2.55, WZ1 - 0.03)), ("wf_m", (0.04, 0.12, WZ1 - WZ0), ((WX0 + WX1) / 2, 2.56, (WZ0 + WZ1) / 2)),
                       ("wf_h", (WX1 - WX0, 0.12, 0.04), ((WX0 + WX1) / 2, 2.56, 1.75))):
        box(nm, sz, lc, wf)
    box("sill", (WX1 - WX0 + 0.2, 0.26, 0.04), ((WX0 + WX1) / 2, 2.45, WZ0 - 0.02), wf, bevel=0.005)
    plane("glass", (WX1 - WX0, WZ1 - WZ0), ((WX0 + WX1) / 2, 2.6, (WZ0 + WZ1) / 2), mat("glass", (0.6, 0.7, 0.8), 0.02, alpha=0.12), rot=(math.radians(90), 0, 0))
    # outside: dark blue sky with far city lights and the shapes of the next building
    sky = bpy.data.materials.new("outside"); sky.use_nodes = True; snt = sky.node_tree; snt.nodes.clear()
    o_ = snt.nodes.new("ShaderNodeOutputMaterial"); em = snt.nodes.new("ShaderNodeEmission"); tc = snt.nodes.new("ShaderNodeTexCoord")
    grad = snt.nodes.new("ShaderNodeSeparateXYZ"); ramp = snt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.02, 0.035, 0.08, 1); ramp.color_ramp.elements[1].color = (0.003, 0.006, 0.02, 1)
    snt.links.new(tc.outputs["Generated"], grad.inputs[0]); snt.links.new(grad.outputs["Y"], ramp.inputs["Fac"])
    vor = snt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 40; vor.feature = "F1"
    lt = snt.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = 0.06
    win = snt.nodes.new("ShaderNodeMath"); win.operation = "MULTIPLY"
    ylim = snt.nodes.new("ShaderNodeMath"); ylim.operation = "LESS_THAN"; ylim.inputs[1].default_value = 0.42
    snt.links.new(tc.outputs["Generated"], vor.inputs["Vector"]); snt.links.new(vor.outputs["Distance"], lt.inputs[0])
    snt.links.new(lt.outputs[0], win.inputs[0]); snt.links.new(grad.outputs["Y"], ylim.inputs[0]); snt.links.new(ylim.outputs[0], win.inputs[1])
    mixc = snt.nodes.new("ShaderNodeMix"); mixc.data_type = "RGBA"; mixc.inputs["B"].default_value = (1.0, 0.55, 0.22, 1)
    snt.links.new(win.outputs[0], mixc.inputs["Factor"]); snt.links.new(ramp.outputs["Color"], mixc.inputs["A"])
    snt.links.new(mixc.outputs["Result"], em.inputs["Color"]); em.inputs["Strength"].default_value = 1.6
    snt.links.new(em.outputs[0], o_.inputs[0])
    plane("outside", (14, 7), (1.2, 7.5, 1.8), sky, rot=(math.radians(90), 0, 0))
    # curtains: heavy cloth, folds from a wave displacement
    cm = mat("curtain", (0.10, 0.13, 0.20), 0.9, noise=(30, (0.07, 0.09, 0.15), 0.6))
    for nm, x in (("curtain_l", WX0 - 0.25), ("curtain_r", WX1 + 0.22)):
        c = plane(nm, (0.55, 2.45), (x, 2.42, 1.3), cm, rot=(math.radians(90), 0, 0))
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=40); bpy.ops.object.mode_set(mode="OBJECT")
        tx = bpy.data.textures.new(nm + "_w", "WOOD"); tx.wood_type = "BANDNOISE"; tx.noise_scale = 0.06; tx.turbulence = 3
        d = c.modifiers.new("folds", "DISPLACE"); d.texture = tx; d.strength = 0.06; d.direction = "NORMAL"
        s = c.modifiers.new("sol", "SOLIDIFY"); s.thickness = 0.01; bpy.ops.object.shade_smooth()
    box("rail", (2.4, 0.03, 0.03), ((WX0 + WX1) / 2, 2.42, 2.45), mat("rail", (0.2, 0.2, 0.2), 0.3, 0.8))

    # bed against the back wall, left of the window
    frame = wood_mat("bedwood", (0.22, 0.12, 0.06), (0.09, 0.05, 0.02), planks=False, rough=0.45)
    box("bed_frame", (1.6, 2.1, 0.32), (-1.25, 1.42, 0.2), frame, bevel=0.01)
    box("headboard", (1.7, 0.08, 1.05), (-1.25, 2.46, 0.6), frame, bevel=0.015)
    box("mattress", (1.52, 2.0, 0.22), (-1.25, 1.42, 0.47), mat("mattress", (0.75, 0.74, 0.72), 0.8), bevel=0.06)
    duv = box("duvet", (1.62, 1.45, 0.12), (-1.25, 1.02, 0.6), mat("duvet", (0.42, 0.46, 0.55), 0.95, noise=(12, (0.33, 0.36, 0.45), 0.7), bump=(25, 0.15)), bevel=0.05)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=14); bpy.ops.object.mode_set(mode="OBJECT")
    tx = bpy.data.textures.new("duv", "CLOUDS"); tx.noise_scale = 0.35
    d = duv.modifiers.new("rumple", "DISPLACE"); d.texture = tx; d.strength = 0.09; duv.modifiers.new("sub", "SUBSURF").levels = 1
    bpy.ops.object.shade_smooth()
    duv.rotation_euler.z = math.radians(-4); duv.location.x += 0.05
    pm = mat("pillow", (0.78, 0.78, 0.76), 0.9, bump=(30, 0.1))
    for i, x in enumerate((-1.62, -0.9)):
        p = box(f"pillow{i}", (0.62, 0.38, 0.14), (x, 2.18, 0.64), pm, rot=(math.radians(-12), 0, math.radians(random.uniform(-6, 6))), bevel=0.06)
    # bedside table with the alarm clock (the phone's spot)
    nw = wood_mat("nightwood", (0.33, 0.20, 0.10), (0.16, 0.09, 0.04), planks=False, rough=0.4)
    box("night_body", (0.5, 0.42, TABLE_TOP - 0.03), (0.15, 2.18, (TABLE_TOP - 0.03) / 2), nw, bevel=0.008)
    box("night_top", (0.54, 0.46, 0.03), (0.15, 2.17, TABLE_TOP - 0.015), nw, bevel=0.006)
    box("night_drawer", (0.44, 0.01, 0.18), (0.15, 1.96, 0.36), nw, bevel=0.004)
    cyl("night_knob", 0.015, 0.03, (0.15, 1.945, 0.36), mat("brass", (0.8, 0.6, 0.3), 0.3, 1.0), rot=(math.radians(90), 0, 0))
    # alarm clock: dark plastic, black face, red digits 7:42
    box("clock_body", (0.17, 0.07, 0.08), (CLOCK[0], CLOCK[1], CLOCK[2] + 0.04), mat("clockplastic", (0.015, 0.015, 0.017), 0.35), rot=(0, 0, math.radians(-18)), bevel=0.01)
    t = text("clock_digits", "7:42", (CLOCK[0] - 0.012, CLOCK[1] - 0.037, CLOCK[2] + 0.041), 0.052, emit_mat("red", (1.0, 0.02, 0.01), 14), rot=(math.radians(90), 0, math.radians(-18)))
    light("clock_glow", "POINT", (CLOCK[0] - 0.05, CLOCK[1] - 0.15, CLOCK[2] + 0.06), 1.3, (1.0, 0.05, 0.02), 0.02)
    # a glass of water and a small lamp (off) on the table
    cyl("water", 0.035, 0.11, (0.36, 2.3, TABLE_TOP + 0.055), mat("tumbler", (0.8, 0.85, 0.9), 0.02, alpha=0.25))
    cyl("lamp_base", 0.06, 0.03, (-0.0, 2.32, TABLE_TOP + 0.015), mat("lampmetal", (0.1, 0.1, 0.1), 0.3, 0.9))
    cyl("lamp_stem", 0.008, 0.28, (-0.0, 2.32, TABLE_TOP + 0.16), mat("lampmetal2", (0.1, 0.1, 0.1), 0.3, 0.9))
    bpy.ops.mesh.primitive_cone_add(radius1=0.13, radius2=0.08, depth=0.16, location=(-0.0, 2.32, TABLE_TOP + 0.33)); bpy.context.object.name = "lamp_shade"
    bpy.context.object.data.materials.append(mat("shade", (0.75, 0.68, 0.55), 0.9))
    # desk on the right wall with books, a chair with yesterday's jacket
    dk = wood_mat("desk", (0.25, 0.14, 0.07), (0.1, 0.05, 0.02), planks=False, rough=0.4)
    box("desk_top", (0.7, 1.4, 0.04), (2.12, 0.6, 0.74), dk, bevel=0.006)
    for i, (x, y) in enumerate(((1.82, 0.0), (2.42, 0.0), (1.82, 1.25), (2.42, 1.25))):
        box(f"desk_leg{i}", (0.04, 0.04, 0.72), (x, y, 0.36), dk)
    for i in range(5):
        box(f"book{i}", (0.22, 0.03 + random.random() * 0.02, 0.28 + random.random() * 0.05), (2.3, 1.05 + i * 0.045, 0.9),
            mat(f"bookc{i}", random.choice([(0.35, 0.08, 0.06), (0.08, 0.15, 0.3), (0.5, 0.45, 0.35), (0.1, 0.25, 0.15), (0.6, 0.55, 0.5)]), 0.7))
    box("laptop", (0.34, 0.24, 0.018), (2.05, 0.4, 0.77), mat("alu", (0.35, 0.36, 0.38), 0.35, 0.9), rot=(0, 0, math.radians(8)), bevel=0.004)
    cyl("mug", 0.04, 0.1, (2.25, 0.75, 0.81), mat("mugc", (0.75, 0.3, 0.12), 0.4))
    ch = mat("chair", (0.08, 0.08, 0.09), 0.5)
    box("chair_seat", (0.45, 0.45, 0.05), (1.55, 0.55, 0.46), ch, bevel=0.01)
    box("chair_back", (0.05, 0.45, 0.5), (1.33, 0.55, 0.75), ch, bevel=0.01)
    for i, (x, y) in enumerate(((1.36, 0.36), (1.74, 0.36), (1.36, 0.74), (1.74, 0.74))):
        cyl(f"chair_leg{i}", 0.015, 0.44, (x, y, 0.22), ch)
    jk = box("jacket", (0.12, 0.5, 0.55), (1.3, 0.55, 0.7), mat("jacket", (0.12, 0.14, 0.12), 0.85, bump=(20, 0.2)), bevel=0.05)
    jk.rotation_euler.y = math.radians(8)
    # wardrobe on the left wall, door ajar to a warm hallway (front-left)
    wd = wood_mat("wardrobe", (0.42, 0.36, 0.28), (0.3, 0.25, 0.18), planks=False, rough=0.5)
    box("wardrobe", (0.62, 1.2, 2.1), (-2.18, -0.6, 1.05), wd, bevel=0.01)
    for i, y in enumerate((-0.62, -0.58)):
        box(f"wd_handle{i}", (0.02, 0.015, 0.25), (-1.86, y, 1.1), mat("brass2", (0.8, 0.6, 0.3), 0.3, 1.0))
    # doorway in the front wall, the door swung in, the hall light spilling through
    box("door", (0.85, 0.04, 2.05), (-0.85, -1.85, 1.025), mat("doorpaint", (0.7, 0.7, 0.68), 0.5), rot=(0, 0, math.radians(-70)), bevel=0.005)
    light("hall", "AREA", (-1.15, -2.6, 1.6), 140, (1.0, 0.62, 0.3), 0.6, aim=(-0.6, 0.5, 0.4))
    # rug, poster, plant
    rug = plane("rug", (1.6, 1.1), (-0.2, 0.55, 0.004), mat("rug", (0.32, 0.18, 0.12), 0.95, noise=(20, (0.2, 0.12, 0.09), 0.8), bump=(80, 0.3)))
    box("poster", (0.6, 0.02, 0.8), (-1.25, 2.49, 1.7), mat("posterc", (0.12, 0.1, 0.16), 0.6, noise=(3, (0.4, 0.2, 0.1), 0.9)), rot=(0, 0, 0))
    box("poster_frame", (0.64, 0.015, 0.84), (-1.25, 2.5, 1.7), mat("pframe", (0.05, 0.05, 0.05), 0.4))
    cyl("pot", 0.13, 0.28, (2.2, 2.2, 0.14), mat("pot", (0.45, 0.25, 0.15), 0.8))
    for i in range(14):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=0.09 + random.random() * 0.05, subdivisions=2,
                                              location=(2.2 + random.uniform(-0.15, 0.15), 2.2 + random.uniform(-0.15, 0.15), 0.4 + random.random() * 0.45))
        o = bpy.context.object; o.name = f"leaf{i}"; o.scale = (1, 0.35, 1.4); o.rotation_euler = (random.random(), random.random(), random.random())
        o.data.materials.append(mat(f"leafm{i}", (0.03, 0.12 + random.random() * 0.05, 0.04), 0.6))
    # slippers by the bed
    sl = mat("slipper", (0.25, 0.22, 0.2), 0.9)
    box("slipper_l", (0.1, 0.26, 0.05), (-0.45, 0.4, 0.025), sl, rot=(0, 0, math.radians(20)), bevel=0.02)
    box("slipper_r", (0.1, 0.26, 0.05), (-0.25, 0.35, 0.025), sl, rot=(0, 0, math.radians(-5)), bevel=0.02)

    # LIGHT: cold blue streetlight/moonlight through the window (with haze shafts), red clock, warm hall
    light("window_moon", "SPOT", (1.4, 5.5, 3.6), 9000, (0.45, 0.6, 1.0), 0.15, aim=(0.3, 0.6, 0.0), spot=38)
    light("window_fill", "AREA", ((WX0 + WX1) / 2, 2.45, 1.5), 22, (0.5, 0.62, 1.0), 1.3, aim=(0.6, 0, 0.8))
    light("room_fill", "AREA", (0.5, -1.5, 2.5), 8, (0.4, 0.5, 0.8), 3, aim=(0, 1, 0))
    return {"window": [(WX0, 2.6, WZ1), (WX1, 2.6, WZ1), (WX1, 2.6, WZ0), (WX0, 2.6, WZ0)]}


def key(a, rim=False):
    """Soft cool light from the window side on the face, as if the window lights him; plus a red/warm edge."""
    h = bone_world(a, "Head")[0]
    light("char_key", "AREA", (h.x + 0.6, h.y + 1.4, h.z + 0.5), 45, (0.55, 0.68, 1.0), 0.8, aim=h)
    light("char_edge", "AREA", (h.x - 1.0, h.y - 0.8, h.z + 0.2), 25 if rim else 10, (1.0, 0.6, 0.35), 0.5, aim=h)

def shards(center, n=14, r=0.35):
    gm = mat("shard", (0.7, 0.8, 0.9), 0.02, alpha=0.5)
    for i in range(n):
        a = random.random() * 6.28; d = 0.05 + random.random() * r
        x, y = center[0] + math.cos(a) * d, center[1] + math.sin(a) * d
        s = 0.006 + random.random() * 0.02
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=s, depth=0.002, location=(x, y, 0.002), rotation=(0, 0, random.random() * 6.28))
        o = bpy.context.object; o.name = f"shard{i}"; o.data.materials.append(gm)


def window_pts(info):
    return {f"win{i}": p for i, p in enumerate(info["window"])}

SHOTS = {}
def shot(f): SHOTS[f.__name__] = f; return f

@shot
def b01():   # wide: the room before dawn, rain, red clock
    info = build(); phone("phone_floor", PHONE_FLOOR, face_up=False, rz=0.5); shards(PHONE_FLOOR)
    cam = camera("cam", (2.05, -1.55, 1.55), (-0.3, 1.75, 0.75), 22)
    pts = window_pts(info); pts["clock"] = (CLOCK[0], CLOCK[1] - 0.04, CLOCK[2] + 0.045); pts["phone"] = PHONE_FLOOR
    render_layers(cam, OUT, "b01", ["bg"], points=pts)

@shot
def b02():   # the clock, close: 7:42
    info = build(); phone("phone_floor", PHONE_FLOOR, face_up=False, rz=0.5)
    cam = camera("cam", (0.02, 1.62, 0.72), (CLOCK[0], CLOCK[1], CLOCK[2] + 0.04), 55)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(CLOCK) - cam.location).length; cam.data.dof.aperture_fstop = 2.0
    render_layers(cam, OUT, "b02", ["bg"], points={"clock": (CLOCK[0], CLOCK[1] - 0.04, CLOCK[2] + 0.045)})

@shot
def b03():   # floor level: the phone face down, glass around it
    info = build(); phone("phone_floor", PHONE_FLOOR, face_up=False, rz=0.5); shards(PHONE_FLOOR, 22, 0.3)
    cam = camera("cam", (PHONE_FLOOR[0] + 0.55, PHONE_FLOOR[1] - 0.6, 0.16), (PHONE_FLOOR[0], PHONE_FLOOR[1], 0.0), 42)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(PHONE_FLOOR) - cam.location).length; cam.data.dof.aperture_fstop = 2.2
    render_layers(cam, OUT, "b03", ["bg"], points={"phone": PHONE_FLOOR})

@shot
def b04():   # you, standing over it, looking down
    info = build(); phone("phone_floor", PHONE_FLOOR, face_up=False, rz=0.5); shards(PHONE_FLOOR)
    pos = (0.25, 0.42, 0)
    a, _ = add_char("Aj", "Thinking", 40, pos, face(pos, PHONE_FLOOR) , "char"); ground(a)
    key(a)
    cam = camera("cam", (1.0, 2.15, 1.25), (0.3, 0.55, 0.75), 22)
    render_layers(cam, OUT, "b04", ["bg", "ch"], points={"head": bone_world(a, "Head")[0], "phone": PHONE_FLOOR})

@shot
def b05():   # you bend down to pick it up
    info = build(); shards(PHONE_FLOOR)
    pos = (0.62, 0.72, 0)
    a, _ = add_char("Aj", "Picking_Up", 62, pos, face(pos, PHONE_FLOOR), "char"); ground(a); key(a)
    hand = bone_world(a, "RightHand")[1]
    phone("phone_floor", (hand.x, hand.y, 0.004), face_up=True, rz=0.5)
    cam = camera("cam", (-0.6, -0.3, 0.75), (0.5, 0.95, 0.45), 32)
    render_layers(cam, OUT, "b05", ["bg", "ch"], points={"hand": tuple(hand), "phone": (hand.x, hand.y, 0.004)})

@shot
def b06():   # close-up: the screen under your fingers (the cracks close in Remotion)
    info = build(); shards(PHONE_FLOOR, 18, 0.25)
    pos = (0.62, 0.72, 0)
    a, _ = add_char("Aj", "Picking_Up", 62, pos, face(pos, PHONE_FLOOR), "char"); ground(a)
    hand = bone_world(a, "RightHand")[1]
    pc = (hand.x + 0.02, hand.y + 0.06, 0.004)
    phone("phone_floor", pc, face_up=True, rz=0.5)
    dv = (Vector(PHONE_FLOOR) - Vector(pos)); dv.z = 0; dv.normalize()
    side = Vector((-dv.y, dv.x, 0))
    cam = camera("cam", tuple(Vector(pc) + dv * 0.36 + side * 0.12 + Vector((0, 0, 0.30))), (pc[0], pc[1], pc[2] + 0.04), 45)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(pc) - cam.location).length; cam.data.dof.aperture_fstop = 2.8
    # the screen corners for the crack overlay
    c, s = math.cos(0.5), math.sin(0.5); hw, hh = 0.0345, 0.075
    corners = {f"scr{i}": (pc[0] + dx * c - dy * s, pc[1] + dx * s + dy * c, pc[2] + 0.0045) for i, (dx, dy) in enumerate(((-hw, hh), (hw, hh), (hw, -hh), (-hw, -hh)))}
    render_layers(cam, OUT, "b06", ["bg", "ch"], points=corners)

@shot
def b07():   # the table edge: where the phone lands (phone on its own layer, animated in Remotion)
    info = build()
    phone("phone_table", PHONE_TABLE, face_up=True, rz=0.25, tag="fg")
    cam = camera("cam", (0.75, 1.25, 0.82), (0.15, 2.05, TABLE_TOP + 0.02), 45)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(PHONE_TABLE) - cam.location).length; cam.data.dof.aperture_fstop = 2.4
    render_layers(cam, OUT, "b07", ["bg", "fg"], points={"phone": PHONE_TABLE, "clock": (CLOCK[0], CLOCK[1] - 0.04, CLOCK[2] + 0.045)})

@shot
def b08():   # you at the window, looking out at the rain
    info = build(); phone("phone_table", PHONE_TABLE, face_up=True, rz=0.25)
    pos = (1.15, 1.95, 0)
    a, _ = add_char("Aj", "Standing_Idle", 20, pos, face(pos, (1.2, 4, 1.5)), "char"); ground(a); key(a, rim=True)
    cam = camera("cam", (-0.6, -0.45, 1.45), (1.05, 2.1, 1.35), 30)
    pts = window_pts(info); pts["head"] = bone_world(a, "Head")[0]
    render_layers(cam, OUT, "b08", ["bg", "ch"], points=pts)

@shot
def b09():   # you get dressed, you go out: walking to the warm doorway
    info = build(); phone("phone_table", PHONE_TABLE, face_up=True, rz=0.25)
    bpy.data.objects["jacket"].hide_render = True
    pos = (-0.35, -0.9, 0)
    a, _ = add_char("Aj", "Walking", 14, pos, face(pos, (-0.9, -2.4, 0)), "char"); ground(a); key(a, rim=True)
    cam = camera("cam", (0.9, 1.6, 1.5), (-0.7, -1.7, 1.0), 26)
    render_layers(cam, OUT, "b09", ["bg", "ch"], points={"door": (-0.95, -2.2, 1.1), "head": bone_world(a, "Head")[0]})

for k in (WANT or list(SHOTS)):
    import time; t0 = time.time(); SHOTS[k](); print("SHOT", k, round(time.time() - t0, 1), "s", flush=True)
