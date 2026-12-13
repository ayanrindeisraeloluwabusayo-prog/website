"""Blender background for the Mixamo test: a warm, detailed living room (one still per camera).
Coordinates are written in three.js units (x right, y up, z towards the camera; characters ~3.4 tall) and converted
to Blender (z up). The Remotion side uses the same camera numbers so Aj lines up with the room.

usage: blender -b --python living_room.py -- out.png cam_x cam_y cam_z look_x look_y look_z [samples] [width height]
"""
import bpy, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]; CAM = tuple(map(float, argv[1:4])); LOOK = tuple(map(float, argv[4:7]))
SAMPLES = int(argv[7]) if len(argv) > 7 else 96
W, H = (int(argv[8]), int(argv[9])) if len(argv) > 9 else (1080, 1920)

def B(x, y, z): return Vector((x, -z, y))  # three.js -> Blender

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, color, rough=0.6, emit=0.0, metal=0.0, noise=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    c = tuple(int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    lin = tuple(v ** 2.2 for v in c) + (1,)
    p.inputs["Base Color"].default_value = lin; p.inputs["Roughness"].default_value = rough; p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color" if "Emission Color" in p.inputs else "Emission"].default_value = lin
        p.inputs["Emission Strength"].default_value = emit
    if noise:  # subtle colour variation so surfaces don't look flat
        tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = 18; ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = tuple(v * (1 - noise) for v in lin[:3]) + (1,); ramp.color_ramp.elements[1].color = lin
        nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    return m

def box(name, p, s, m, bevel=0.0, subd=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*p)); o = bpy.context.object; o.name = name
    o.scale = (s[0], s[2], s[1]); bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 4
    if subd: md = o.modifiers.new("sd", "SUBSURF"); md.levels = subd; md.render_levels = subd
    bpy.ops.object.shade_smooth() if (bevel or subd) else None
    o.data.materials.append(m); return o

def cyl(name, p, r, h, m, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=B(*p)); o = bpy.context.object; o.name = name
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def ball(name, p, r, m, sc_=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=B(*p), segments=32, ring_count=16); o = bpy.context.object; o.name = name
    o.scale = (sc_[0], sc_[2], sc_[1]); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

# ---------------- materials ----------------
WOOD = mat("wood", "#9a6a43", 0.42, noise=0.25)
WALL = mat("wall", "#e9dcc6", 0.9, noise=0.04)
WALL2 = mat("wall2", "#c98d63", 0.9, noise=0.05)
TRIM = mat("trim", "#f4efe6", 0.5)
SOFA = mat("sofa", "#2f6e73", 0.85, noise=0.08)
SOFA_D = mat("sofa_d", "#285e62", 0.85, noise=0.08)
PIL1 = mat("pil1", "#e98b3a", 0.8, noise=0.06); PIL2 = mat("pil2", "#f1e4c8", 0.85, noise=0.05)
RUG = mat("rug", "#b5553f", 0.95, noise=0.15)
RUG2 = mat("rug2", "#f0d9a8", 0.95)
METAL = mat("metal", "#2a2a2e", 0.35, metal=0.8)
BRASS = mat("brass", "#c9a24a", 0.3, metal=0.9)
SHADE = mat("shade", "#fff0cc", 0.7, emit=2.5)
POT = mat("pot", "#d8cfc0", 0.6)
LEAF = mat("leaf", "#3f8a4f", 0.6, noise=0.2)
DARK = mat("dark", "#1b1b20", 0.4)
SCREEN = mat("screen", "#111218", 0.15)
SKY = mat("sky", "#bfe3ff", 0.5, emit=3.0)
CURT = mat("curt", "#f3e6c9", 0.9, noise=0.05)
ART1 = mat("art1", "#f2b84b", 0.7); ART2 = mat("art2", "#3e8ed0", 0.7); ART3 = mat("art3", "#e5484d", 0.7)
BOOK = [mat(f"bk{i}", c, 0.7) for i, c in enumerate(["#e5484d", "#2f9e6a", "#3e8ed0", "#f2b84b", "#7a5cc6", "#e98b3a"])]

# ---------------- room ----------------
box("floor", (0, -0.05, -1), (18, 0.1, 16), WOOD)
for i in range(-8, 9):  # plank seams
    box(f"seam{i}", (i * 1.0 + 0.5, 0.002, -1), (0.012, 0.004, 16), mat(f"seam{i}", "#6d4a2d", 0.6))
box("backwall", (0, 3.2, -4.3), (18, 6.4, 0.2), WALL)
box("accent", (3.2, 3.2, -4.18), (5.0, 6.4, 0.04), WALL2)
box("leftwall", (-7.2, 3.2, -1), (0.2, 6.4, 16), WALL)
box("base_b", (0, 0.15, -4.17), (18, 0.3, 0.06), TRIM)
# window on the left of the back wall, daylight + curtains
box("win_sky", (-4.2, 3.4, -4.19), (2.6, 3.0, 0.02), SKY)
for x in (-5.55, -2.85): box(f"win_side{x}", (x, 3.4, -4.12), (0.14, 3.2, 0.14), TRIM)
for y in (1.85, 4.95): box(f"win_tb{y}", (-4.2, y, -4.12), (2.84, 0.14, 0.14), TRIM)
box("win_mid", (-4.2, 3.4, -4.12), (0.08, 3.0, 0.08), TRIM)
box("sill", (-4.2, 1.8, -4.0), (3.2, 0.1, 0.4), TRIM)
for x in (-5.9, -2.45): box(f"curt{x}", (x, 3.3, -3.95), (0.7, 4.6, 0.18), CURT, bevel=0.06, subd=1)
cyl("rod", (-4.2, 5.75, -3.95), 0.035, 4.4, BRASS).rotation_euler = (0, math.pi / 2, 0)
# ---------------- sofa (seat top at y ~0.88, front edge z = -2.0) ----------------
box("sofa_base", (0, 0.42, -2.9), (4.8, 0.5, 1.8), SOFA_D, bevel=0.08)
for x in (-1.15, 1.15): box(f"seat{x}", (x, 0.77, -2.85), (2.25, 0.24, 1.7), SOFA, bevel=0.1, subd=1)
for x in (-1.15, 1.15): box(f"back{x}", (x, 1.55, -3.6), (2.2, 1.3, 0.5), SOFA, bevel=0.14, subd=1)
for x in (-2.55, 2.55): box(f"arm{x}", (x, 0.95, -2.9), (0.4, 1.0, 1.8), SOFA_D, bevel=0.12, subd=1)
for x in (-2.0, 2.0):
    for z in (-2.15, -3.65): cyl(f"leg{x}{z}", (x, 0.09, z), 0.06, 0.18, BRASS)
ball("pillowL", (-1.9, 1.45, -3.2), 0.42, PIL1, (1.0, 1.0, 0.38)).rotation_euler = (0.2, 0, 0.25)
ball("pillowR", (1.95, 1.45, -3.2), 0.42, PIL2, (1.0, 1.0, 0.38)).rotation_euler = (0.2, 0, -0.2)
box("throw", (1.4, 1.05, -2.6), (0.9, 0.06, 1.3), ART1, bevel=0.03, subd=1)
# rug
box("rug", (0.3, 0.01, -1.2), (6.2, 0.02, 3.8), RUG)
box("rug_in", (0.3, 0.022, -1.2), (5.4, 0.02, 3.0), RUG2)
box("rug_in2", (0.3, 0.03, -1.2), (4.8, 0.02, 2.4), RUG)
# side tables, lamp, coffee table off to the side (never between camera and the couch)
box("sidetable", (3.55, 0.55, -3.2), (0.9, 1.1, 0.9), WOOD, bevel=0.03)
cyl("lamp_base", (3.55, 1.25, -3.2), 0.18, 0.3, BRASS)
cyl("lamp_stem", (3.55, 1.75, -3.2), 0.03, 0.8, BRASS)
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.42, radius2=0.28, depth=0.5, location=B(3.55, 2.35, -3.2)); s = bpy.context.object; s.data.materials.append(SHADE)
cyl("floorlamp_pole", (-3.4, 2.0, -3.4), 0.04, 4.0, METAL)
cyl("floorlamp_base", (-3.4, 0.04, -3.4), 0.3, 0.08, METAL)
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.5, radius2=0.32, depth=0.6, location=B(-3.4, 4.1, -3.4)); s = bpy.context.object; s.data.materials.append(SHADE)
box("coffee", (3.4, 0.5, 0.2), (1.6, 0.1, 1.0), WOOD, bevel=0.04)
for x in (2.75, 4.05):
    for z in (-0.2, 0.6): cyl(f"cleg{x}{z}", (x, 0.25, z), 0.04, 0.5, METAL)
cyl("mug", (3.1, 0.66, 0.1), 0.1, 0.22, ART3)
box("book_c", (3.7, 0.6, 0.25), (0.6, 0.08, 0.45), BOOK[2], bevel=0.01)
# plant
cyl("pot", (5.3, 0.45, -3.4), 0.45, 0.9, POT)
for i in range(9):
    a = i / 9 * math.tau
    ball(f"leaf{i}", (5.3 + math.cos(a) * 0.45, 1.6 + (i % 3) * 0.35, -3.4 + math.sin(a) * 0.45), 0.42, LEAF, (0.5, 1.1, 0.18)).rotation_euler = (math.cos(a) * 0.6, 0, math.sin(a) * 0.6 + a)
# wall art and shelf
for x, c, w, h in ((-0.9, ART2, 1.3, 1.7), (0.8, ART1, 1.1, 1.1), (1.9, ART3, 0.7, 0.9)):
    box(f"frame{x}", (x, 3.9, -4.15), (w + 0.12, h + 0.12, 0.06), DARK)
    box(f"art{x}", (x, 3.9, -4.11), (w, h, 0.03), c)
box("shelf", (4.4, 3.6, -4.05), (2.2, 0.08, 0.4), WOOD)
for i in range(9): box(f"book{i}", (3.55 + i * 0.2, 3.95, -4.05), (0.16, 0.6 + 0.12 * ((i * 7) % 3), 0.34), BOOK[i % 6], bevel=0.01)
# TV on the left wall area
box("tvstand", (-5.6, 0.45, -1.0), (1.0, 0.9, 2.6), WOOD, bevel=0.03)
box("tv", (-5.95, 2.1, -1.0), (0.12, 1.4, 2.4), SCREEN)

# ---------------- lights ----------------
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.6, 0.7, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.35
def light(kind, p, energy, color=(1, 1, 1), size=1.0, aim=None):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    if kind in ("POINT", "SPOT"): d.shadow_soft_size = size
    o = bpy.data.objects.new(kind, d); sc.collection.objects.link(o); o.location = B(*p)
    if aim: o.rotation_euler = (B(*aim) - o.location).to_track_quat("-Z", "Y").to_euler()
    return o
light("AREA", (-4.2, 3.4, -3.6), 900, (0.85, 0.93, 1.0), 3.0, aim=(0.5, 0.5, -1.5))  # daylight from the window
light("AREA", (3.0, 6.0, 5.0), 1400, (1.0, 0.95, 0.88), 5.0, aim=(0, 1.2, -2.5))  # soft key from the front
light("AREA", (-2.0, 5.9, -1.0), 400, (1.0, 0.93, 0.85), 4.0, aim=(-2.0, 0, -1.0))  # ceiling bounce
light("POINT", (3.55, 2.35, -3.2), 120, (1.0, 0.75, 0.45), 0.3)  # table lamp
light("POINT", (-3.4, 4.0, -3.4), 160, (1.0, 0.78, 0.5), 0.35)  # floor lamp

# ---------------- camera + render ----------------
cd = bpy.data.cameras.new("cam"); cd.sensor_fit = "VERTICAL"; cd.angle = math.radians(30); cd.clip_end = 300
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); cam.location = B(*CAM)
cam.rotation_euler = (B(*LOOK) - cam.location).to_track_quat("-Z", "Y").to_euler(); sc.camera = cam
sc.render.engine = "CYCLES"; sc.cycles.samples = SAMPLES; sc.cycles.device = "CPU"
sc.cycles.use_denoising = False  # this Blender build has no denoiser: the still is cleaned with ffmpeg nlmeans afterwards
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
try: sc.view_settings.view_transform = "AgX"
except Exception: sc.view_settings.view_transform = "Filmic"
sc.view_settings.look = "None"; sc.render.filepath = OUT; sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
