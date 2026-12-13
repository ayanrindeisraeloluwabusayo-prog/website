"""Blender background: a cave chamber with a collapsed entrance and a shaft of daylight (one still per camera).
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


import random
random.seed(7)
ROCK = mat("rock", "#5a4c40", 0.85, noise=0.35)
ROCK2 = mat("rock2", "#3e342c", 0.9, noise=0.3)
WET = mat("wet", "#4a3f36", 0.35, noise=0.3)
WATER = mat("water", "#0e2a33", 0.05, metal=0.2)
MOSS = mat("moss", "#4b6b3a", 0.8, noise=0.3)
DUST = bpy.data.materials.new("dust"); DUST.use_nodes = True
nt = DUST.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"]); vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = 0.02
nt.links.new(vol.outputs[0], nt.nodes["Material Output"].inputs["Volume"])

def rocky(o, strength, scale):
    tex = bpy.data.textures.new(o.name + "_t", "CLOUDS"); tex.noise_scale = scale
    sub = o.modifiers.new("sd", "SUBSURF"); sub.levels = 2; sub.render_levels = 3
    d = o.modifiers.new("disp", "DISPLACE"); d.texture = tex; d.strength = strength
    bpy.ops.object.shade_smooth()

# chamber: a big squashed sphere seen from inside
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=B(0, 3.5, -2)); cave = bpy.context.object
cave.scale = (16, 15, 8.5); bpy.ops.object.transform_apply(scale=True); rocky(cave, 2.2, 1.6); cave.data.materials.append(ROCK)
# floor: flat where people stand, rocky at the edges
bpy.ops.mesh.primitive_plane_add(size=40, location=B(0, 0, -2)); fl = bpy.context.object; fl.data.materials.append(WET)
for i in range(70):
    a = random.uniform(0, math.tau); r = random.uniform(4.5, 12)
    x, z = math.cos(a) * r, -3 + math.sin(a) * r * 0.6
    if z > 0.5 or abs(x) < 2.5 and z > -4: continue
    s = random.uniform(0.2, 1.2)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=s, location=B(x, s * 0.4, z)); o = bpy.context.object
    o.scale = (random.uniform(0.8, 1.6), random.uniform(0.8, 1.4), random.uniform(0.5, 0.9)); o.rotation_euler = (random.random(), random.random(), random.random())
    o.data.materials.append(random.choice([ROCK, ROCK2])); bpy.ops.object.shade_flat()
# collapsed entrance behind (rubble pile blocking the tunnel)
for i in range(45):
    s = random.uniform(0.3, 1.1)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=s, location=B(random.uniform(-2.2, 2.2) + 3.5, random.uniform(0, 4.5) * (1 - abs(random.uniform(-1, 1)) * 0.3), -8.0 + random.uniform(-0.8, 0.8)))
    o = bpy.context.object; o.rotation_euler = (random.random() * 3, random.random() * 3, 0); o.data.materials.append(random.choice([ROCK, ROCK2]))
# stalactites and stalagmites
for i in range(26):
    x, z = random.uniform(-9, 9), random.uniform(-9, 2); h = random.uniform(0.8, 2.6)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=random.uniform(0.15, 0.4), depth=h, location=B(x, 8.2 - h / 2, z)); o = bpy.context.object
    o.rotation_euler = (math.pi, 0, 0); o.data.materials.append(ROCK2)
for i in range(10):
    x, z = random.choice([-1, 1]) * random.uniform(4, 9), random.uniform(-8, 0); h = random.uniform(0.6, 1.8)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=random.uniform(0.2, 0.45), depth=h, location=B(x, h / 2, z)); bpy.context.object.data.materials.append(ROCK2)
# a dark pool and some moss
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=2.4, fill_type="NGON", location=B(-4.2, 0.02, -2.5)); p = bpy.context.object; p.scale = (1.4, 0.8, 1); p.data.materials.append(WATER)
for i in range(8):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.3, 0.7), location=B(random.uniform(-8, -5), random.uniform(0.1, 0.4), random.uniform(-6, -1)))
    o = bpy.context.object; o.scale = (1.4, 1.4, 0.3); o.data.materials.append(MOSS)
# dusty air inside the beam
bpy.ops.mesh.primitive_cube_add(size=1, location=B(1.45, 4.75, -2.85)); dv = bpy.context.object; dv.scale = (3.2, 3.2, 10); dv.rotation_euler = (math.radians(19), math.radians(-12), 0); dv.data.materials.append(DUST)

# ---------------- lights ----------------
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.06, 0.08, 1)
def light(kind, p, energy, color=(1, 1, 1), size=1.0, aim=None, spot=None):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    if kind in ("POINT", "SPOT"): d.shadow_soft_size = size
    if spot: d.spot_size = spot; d.spot_blend = 0.6
    o = bpy.data.objects.new(kind, d); sc.collection.objects.link(o); o.location = B(*p)
    if aim: o.rotation_euler = (B(*aim) - o.location).to_track_quat("-Z", "Y").to_euler()
    return o
light("SPOT", (2.5, 9.5, -4.5), 26000, (1.0, 0.93, 0.8), 0.4, aim=(0.4, 0, -1.2), spot=math.radians(28))  # daylight through a crack
light("AREA", (-6, 3, 4), 1100, (0.45, 0.6, 1.0), 6.0, aim=(0, 1.5, -3))
light("AREA", (7, 4, 2), 700, (1.0, 0.7, 0.45), 5.0, aim=(0, 1.5, -4))  # warm bounce
light("AREA", (0, 3, 9), 500, (0.8, 0.85, 1.0), 6.0, aim=(0, 2, -3))  # soft front  # cold fill
light("POINT", (3.5, 1.2, -7.2), 60, (1.0, 0.55, 0.25), 0.5)  # faint warm glow by the rubble

# ---------------- camera + render ----------------
cd = bpy.data.cameras.new("cam"); cd.sensor_fit = "VERTICAL"; cd.angle = math.radians(30); cd.clip_end = 300
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); cam.location = B(*CAM)
cam.rotation_euler = (B(*LOOK) - cam.location).to_track_quat("-Z", "Y").to_euler(); sc.camera = cam
sc.render.engine = "CYCLES"; sc.cycles.samples = SAMPLES; sc.cycles.device = "CPU"; sc.cycles.use_denoising = False
sc.cycles.volume_bounces = 0; sc.cycles.max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
try: sc.view_settings.view_transform = "AgX"
except Exception: sc.view_settings.view_transform = "Filmic"
sc.render.filepath = OUT; sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
