"""Blender backgrounds for "What if you were trapped in a cave for 30 days?" (16:9 long form). One still per set + camera.
Coordinates in three.js units (x right, y up, z to camera; Aj ~3.4 tall), converted to Blender with B().
Sets: chamber (daylight beam), night (same chamber, no beam), tunnel (low crawl), stream (river cave, ledge, grey
daylight patch high up), outside (hillside trail, car, cave mouth), rain (outside, stormy).
usage: blender -b --python sets.py -- <set> out.png cam_x cam_y cam_z look_x look_y look_z [samples] [width height]"""
import bpy, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SET = argv[0]; OUT = argv[1]; argv = argv[1:]
CAM = tuple(map(float, argv[1:4])); LOOK = tuple(map(float, argv[4:7]))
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

def rocky(o, strength, scale):
    tex = bpy.data.textures.new(o.name + "_t", "CLOUDS"); tex.noise_scale = scale
    sub = o.modifiers.new("sd", "SUBSURF"); sub.levels = 2; sub.render_levels = 3
    d = o.modifiers.new("disp", "DISPLACE"); d.texture = tex; d.strength = strength
    bpy.ops.object.shade_smooth()
def stone(p, s, m=None, flat=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=s, location=B(*p)); o = bpy.context.object
    o.scale = (random.uniform(0.8, 1.6), random.uniform(0.8, 1.4), random.uniform(0.5, 0.9)); o.rotation_euler = (random.random(), random.random(), random.random())
    o.data.materials.append(m or random.choice([ROCK, ROCK2])); bpy.ops.object.shade_flat() if flat else bpy.ops.object.shade_smooth(); return o
def dust(p, s, rot, dens=0.02):
    D = bpy.data.materials.new("dust"); D.use_nodes = True; nt = D.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"])
    v = nt.nodes.new("ShaderNodeVolumePrincipled"); v.inputs["Density"].default_value = dens; nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*p)); o = bpy.context.object; o.scale = s; o.rotation_euler = rot; o.data.materials.append(D)
def stalactites(n, top, xr, zr, m=ROCK2):
    for i in range(n):
        x, z = random.uniform(*xr), random.uniform(*zr); h = random.uniform(0.8, 2.6)
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=random.uniform(0.15, 0.4), depth=h, location=B(x, top - h / 2, z)); o = bpy.context.object
        o.rotation_euler = (math.pi, 0, 0); o.data.materials.append(m)

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes["Background"]; BG.inputs[0].default_value = (0.05, 0.06, 0.08, 1)
def light(kind, p, energy, color=(1, 1, 1), size=1.0, aim=None, spot=None):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    if kind in ("POINT", "SPOT"): d.shadow_soft_size = size
    if spot: d.spot_size = spot; d.spot_blend = 0.6
    if kind == "SUN": d.angle = math.radians(size)
    o = bpy.data.objects.new(kind, d); sc.collection.objects.link(o); o.location = B(*p)
    if aim: o.rotation_euler = (B(*aim) - o.location).to_track_quat("-Z", "Y").to_euler()
    return o

def chamber(day):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=B(0, 3.5, -2)); cave = bpy.context.object
    cave.scale = (16, 15, 8.5); bpy.ops.object.transform_apply(scale=True); rocky(cave, 2.2, 1.6); cave.data.materials.append(ROCK)
    bpy.ops.mesh.primitive_plane_add(size=40, location=B(0, 0, -2)); bpy.context.object.data.materials.append(WET)
    for i in range(70):
        a = random.uniform(0, math.tau); r = random.uniform(4.5, 12); x, z = math.cos(a) * r, -3 + math.sin(a) * r * 0.6
        if z > 0.5 or abs(x) < 2.5 and z > -4: continue
        s = random.uniform(0.2, 1.2); stone((x, s * 0.4, z), s)
    for i in range(45):  # the rockfall that closed the tunnel
        s = random.uniform(0.3, 1.1)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=s, location=B(random.uniform(-2.2, 2.2) + 3.5, random.uniform(0, 4.5) * (1 - abs(random.uniform(-1, 1)) * 0.3), -8.0 + random.uniform(-0.8, 0.8)))
        o = bpy.context.object; o.rotation_euler = (random.random() * 3, random.random() * 3, 0); o.data.materials.append(random.choice([ROCK, ROCK2]))
    stalactites(26, 8.2, (-9, 9), (-9, 2))
    for i in range(10):
        x, z = random.choice([-1, 1]) * random.uniform(4, 9), random.uniform(-8, 0); h = random.uniform(0.6, 1.8)
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=random.uniform(0.2, 0.45), depth=h, location=B(x, h / 2, z)); bpy.context.object.data.materials.append(ROCK2)
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=2.4, fill_type="NGON", location=B(-4.2, 0.02, -2.5)); p = bpy.context.object; p.scale = (1.4, 0.8, 1); p.data.materials.append(WATER)
    for i in range(8):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.3, 0.7), location=B(random.uniform(-8, -5), random.uniform(0.1, 0.4), random.uniform(-6, -1)))
        o = bpy.context.object; o.scale = (1.4, 1.4, 0.3); o.data.materials.append(MOSS)
    # the wall Aj scratches his tally on (flat-ish face to the right)
    tw = box("tallywall", (5.6, 2.0, -4.6), (1.4, 4.0, 3.4), WET); rocky(tw, 0.25, 0.8)
    if day:
        dust((1.45, 4.75, -2.85), (3.2, 3.2, 10), (math.radians(19), math.radians(-12), 0))
        light("SPOT", (2.5, 9.5, -4.5), 26000, (1.0, 0.93, 0.8), 0.4, aim=(0.4, 0, -1.2), spot=math.radians(28))
        light("AREA", (-6, 3, 4), 1100, (0.45, 0.6, 1.0), 6.0, aim=(0, 1.5, -3))
        light("AREA", (7, 4, 2), 700, (1.0, 0.7, 0.45), 5.0, aim=(0, 1.5, -4))
        light("AREA", (0, 3, 9), 500, (0.8, 0.85, 1.0), 6.0, aim=(0, 2, -3))
        light("POINT", (3.5, 1.2, -7.2), 60, (1.0, 0.55, 0.25), 0.5)
    else:  # night: no beam, only a cold dim fill so the viewer can still read the cave
        light("AREA", (-6, 4, 5), 850, (0.35, 0.5, 1.0), 7.0, aim=(0, 1.5, -3))
        light("AREA", (0, 5, 9), 420, (0.45, 0.55, 0.9), 7.0, aim=(0, 2, -3))
        light("AREA", (6, 3, 1), 160, (0.4, 0.5, 0.95), 5.0, aim=(0, 1.5, -4))
        BG.inputs[0].default_value = (0.01, 0.012, 0.02, 1)

def tunnel():
    # a low, narrow crawl passage running along z; Aj crawls towards the camera
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=40, location=B(0, 1.0, -8)); t = bpy.context.object
    t.rotation_euler = (0, 0, 0); t.scale = (2.4, 20, 1.25)  # Blender: x wide, y = length (three -z), z = height
    bpy.ops.object.transform_apply(scale=True); t.rotation_euler = (math.radians(90), 0, 0); bpy.ops.object.transform_apply(rotation=True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode="OBJECT")
    rocky(t, 0.55, 0.9); t.data.materials.append(ROCK)
    bpy.ops.mesh.primitive_plane_add(size=1, location=B(0, 0, -8)); fl = bpy.context.object; fl.scale = (4.2, 40, 1); fl.data.materials.append(WET)
    for i in range(30): stone((random.uniform(-1.9, 1.9), 0.05, random.uniform(-25, 5)), random.uniform(0.08, 0.25))
    light("AREA", (0, 1.6, 8), 700, (0.4, 0.55, 1.0), 3.5, aim=(0, 0.6, -2)); light("POINT", (0, 1.5, 1), 60, (0.45, 0.6, 1.0), 1.0)
    light("POINT", (0, 1.2, -12), 120, (0.45, 0.6, 1.0), 1.0)
    BG.inputs[0].default_value = (0.0, 0.0, 0.0, 1)

def stream():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=B(0, 4.5, -4)); cave = bpy.context.object
    cave.scale = (22, 18, 11); bpy.ops.object.transform_apply(scale=True); rocky(cave, 2.6, 1.4); cave.data.materials.append(ROCK)
    bpy.ops.mesh.primitive_plane_add(size=50, location=B(0, 0, -4)); bpy.context.object.data.materials.append(WET)
    # the stream: a dark channel across the room, behind where Aj stands
    bpy.ops.mesh.primitive_plane_add(size=1, location=B(0, 0.03, -5.5)); s = bpy.context.object; s.scale = (40, 2.6, 1); s.data.materials.append(mat("stream", "#123c48", 0.03, metal=0.3))
    for i in range(40):
        x = random.uniform(-14, 14); side = random.choice([-1, 1]); stone((x, 0.1, -5.5 + side * random.uniform(1.4, 2.2)), random.uniform(0.2, 0.6), WET, flat=False)
    for i in range(50):
        a = random.uniform(0, math.tau); r = random.uniform(7, 15); x, z = math.cos(a) * r, -4 + math.sin(a) * r * 0.6
        if z > -1 and abs(x) < 6: continue
        s = random.uniform(0.3, 1.3); stone((x, s * 0.4, z), s)
    # ledge high on the back-left wall (Aj climbs here during the flood); top surface at y = 2.6
    lg = box("ledge", (-6.5, 1.3, -9.0), (4.4, 2.6, 2.6), ROCK); rocky(lg, 0.3, 0.7)
    for i in range(14): stone((random.uniform(-9, -4), random.uniform(0, 1.6), random.uniform(-10.5, -7.8)), random.uniform(0.4, 0.9))
    stalactites(30, 10.5, (-12, 12), (-12, 0))
    # grey daylight patch, far up the right wall (a small opening)
    bpy.ops.mesh.primitive_circle_add(vertices=32, radius=0.55, fill_type="NGON", location=B(6.5, 9.6, -10.5)); g = bpy.context.object
    g.rotation_euler = (math.radians(70), 0, math.radians(-20)); g.data.materials.append(mat("gap", "#c9d2dc", 1.0, emit=4.0))
    light("SPOT", (6.5, 9.4, -10.2), 900, (0.8, 0.85, 0.95), 0.5, aim=(4, 0, -6), spot=math.radians(40))
    light("AREA", (-7, 5, 6), 1800, (0.35, 0.5, 1.0), 8.0, aim=(0, 1.5, -5))
    light("AREA", (2, 6, 10), 900, (0.45, 0.55, 0.9), 8.0, aim=(0, 2, -5))
    light("AREA", (0, 0.8, -5.5), 90, (0.3, 0.6, 0.8), 6.0, aim=(0, 5, -5.5))  # faint glint off the water
    BG.inputs[0].default_value = (0.01, 0.012, 0.02, 1)

GRASS = None
def outside(storm):
    sky = (0.55, 0.7, 0.95, 1) if not storm else (0.12, 0.14, 0.17, 1); BG.inputs[0].default_value = sky; BG.inputs[1].default_value = 1.0 if not storm else 0.6
    grass = mat("grass", "#4f7a33", 0.9, noise=0.45); dirt = mat("dirt", "#8a6a48", 0.95, noise=0.4)
    bpy.ops.mesh.primitive_plane_add(size=200, location=B(0, 0, -20)); bpy.context.object.data.materials.append(grass)
    # dirt trail from the parking spot (left, near) to the cave mouth (centre, far)
    for i in range(14):
        t = i / 13; x = -7 + 7 * t; z = 3 - 17 * t
        bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1.3, fill_type="NGON", location=B(x, 0.01 + i * 0.0005, z)); c = bpy.context.object; c.scale = (1.4, 1.0, 1); c.data.materials.append(dirt)
    # rocky hillside with the cave mouth
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=B(0, -4, -26)); h = bpy.context.object; h.scale = (30, 16, 12)
    bpy.ops.object.transform_apply(scale=True); rocky(h, 2.0, 1.8); h.data.materials.append(mat("hill", "#6f6a5c", 0.9, noise=0.5))
    # cave mouth: a black opening set into the front of the hill, framed by boulders
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=B(0, 1.2, -11.2)); m = bpy.context.object; m.scale = (2.3, 0.5, 2.1); m.data.materials.append(mat("mouth", "#030202", 1.0))
    for i in range(26):
        a = random.uniform(-0.15, math.pi + 0.15); stone((math.cos(a) * 2.9, max(0.2, math.sin(a) * 2.9), -10.9 + random.uniform(-0.3, 0.3)), random.uniform(0.45, 0.95))
    for i in range(30):
        x = random.uniform(-14, 14)
        if abs(x) > 4: stone((x, 0.2, random.uniform(-14, -9)), random.uniform(0.3, 1.2))
    # trees
    trunk = mat("trunk", "#4a3626", 0.9); leaf = mat("leaf", "#2f5a2a", 0.85, noise=0.35)
    for x, z in [(-12, -8), (-15, -2), (11, -6), (14, -11), (-9, -15), (9, -16), (17, -3), (-18, -9), (6, -19), (-5, -20)]:
        hgt = random.uniform(4, 7); cyl("tr", (x, hgt * 0.25, z), 0.25, hgt * 0.5, trunk, 10)
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=random.uniform(1.6, 2.4), depth=hgt, location=B(x, hgt * 0.5 + 1, z)); bpy.context.object.data.materials.append(leaf)
    # Aj's parked car (simple hatchback)
    red = mat("car", "#b23a2e", 0.35, metal=0.3); glass = mat("glass", "#1b2430", 0.1, metal=0.5); tyre = mat("tyre", "#151515", 0.8)
    box("car_body", (-6.5, 0.95, -1.0), (4.4, 1.1, 2.0), red, bevel=0.3); box("car_top", (-6.8, 1.9, -1.0), (2.6, 0.9, 1.8), glass, bevel=0.25)
    for dx in (-1.4, 1.4):
        for dz in (-0.95, 0.95):
            o = cyl("wheel", (-6.5 + dx, 0.42, -1.0 + dz), 0.42, 0.3, tyre, 20); o.rotation_euler = (0, 0, 0)
            o.rotation_euler = (math.radians(90), 0, 0)
    # flat rock to sit on near the mouth (seat top at y = 0.55)
    box("seat", (2.2, 0.27, -9.5), (1.6, 0.55, 1.2), ROCK, bevel=0.15)
    if storm:
        light("SUN", (5, 20, 10), 0.8, (0.7, 0.78, 0.9), 8.0, aim=(0, 0, -10))
    else:
        light("SUN", (12, 20, 14), 4.2, (1.0, 0.95, 0.85), 2.0, aim=(0, 0, -8))
        light("AREA", (0, 8, 16), 1800, (0.7, 0.8, 1.0), 20.0, aim=(0, 1, -8))

{"chamber": lambda: chamber(True), "night": lambda: chamber(False), "tunnel": tunnel, "stream": stream,
 "outside": lambda: outside(False), "rain": lambda: outside(True)}[SET]()

cd = bpy.data.cameras.new("cam"); cd.sensor_fit = "VERTICAL"; cd.angle = math.radians(30); cd.clip_end = 400
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); cam.location = B(*CAM)
cam.rotation_euler = (B(*LOOK) - cam.location).to_track_quat("-Z", "Y").to_euler(); sc.camera = cam
sc.render.engine = "CYCLES"; sc.cycles.samples = SAMPLES; sc.cycles.device = "CPU"; sc.cycles.use_denoising = False
sc.cycles.volume_bounces = 0; sc.cycles.sample_clamp_indirect = 2.0; sc.cycles.max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
try: sc.view_settings.view_transform = "AgX"
except Exception: sc.view_settings.view_transform = "Filmic"
sc.render.filepath = OUT; sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
