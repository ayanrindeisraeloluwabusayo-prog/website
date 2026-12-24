"""Preview frame A: dark 3D reconstruction of a 1978 TV dating-show studio (EEVEE).
usage: blender -b --python studio.py -- <out.png> <char.fbx> <pose.fbx> [res_pct] [samples]
A Mixamo man sits on Bachelor No. 1's stool in a hazy spotlight, backlit so his face stays in shadow. Two empty-looking
stools behind him, the patterned divider wall to his right, an old studio camera in the foreground, red rim light."""
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, CHAR, POSE = argv[0], argv[1], argv[2]
PCT = int(argv[3]) if len(argv) > 3 else 100
SAMPLES = int(argv[4]) if len(argv) > 4 else 64

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col, rough=0.5, metal=0.0, emit=None, es=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    return m

def box(name, loc, size, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel: bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    o.data.materials.append(m); return o

def cyl(name, loc, r, h, m, rot=(0, 0, 0), verts=32):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=h, rotation=rot, vertices=verts); o = bpy.context.object; o.name = name
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# ---------------- render look ----------------
sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.resolution_percentage = PCT
ee = sc.eevee; ee.taa_render_samples = SAMPLES; ee.use_gtao = True; ee.gtao_distance = 1.0; ee.use_bloom = True; ee.bloom_intensity = 0.06; ee.bloom_threshold = 0.9
ee.use_soft_shadows = True; ee.shadow_cube_size = "2048"; ee.use_volumetric_lights = True; ee.use_volumetric_shadows = True
ee.volumetric_start = 0.5; ee.volumetric_end = 30; ee.volumetric_tile_size = "4"; ee.volumetric_samples = 96
sc.view_settings.view_transform = "AgX"
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
sc.view_settings.exposure = 0.3
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.004, 0.006, 1)
# studio haze: a volume over the whole set
vol = w.node_tree.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = 0.022; vol.inputs["Anisotropy"].default_value = 0.45
w.node_tree.links.new(vol.outputs[0], w.node_tree.nodes["World Output"].inputs["Volume"])

# ---------------- set ----------------
floor_m = mat("floor", (0.03, 0.025, 0.022), 0.22)
box("floor", (0, 0, -0.05), (40, 40, 0.1), floor_m)
# back wall: 70s stripes in dim orange / mustard / brown, a few glowing bulbs
stripes = [(0.3, 0.11, 0.03), (0.34, 0.22, 0.04), (0.12, 0.06, 0.03)]
for i in range(24):
    box(f"stripe{i}", (-6 + i * 0.5, 4.2, 2.5), (0.5, 0.1, 5), mat(f"s{i}", stripes[i % 3], 0.6))
bulb = mat("bulb", (1, 0.8, 0.5), 0.3, emit=(1, 0.72, 0.42), es=6)
for i in range(9):
    for j in range(2):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(-4 + i * 1.0, 4.1, 3.4 + j * 0.9)); bpy.context.object.data.materials.append(bulb)
# the divider wall between the bachelorette and the bachelors (to his right, camera left)
div_m = [mat("d0", (0.6, 0.25, 0.06), 0.5), mat("d1", (0.65, 0.45, 0.1), 0.5), mat("d2", (0.25, 0.12, 0.05), 0.5)]
for i in range(6):
    box(f"div{i}", (-1.55, -0.2 + i * 0.28, 1.45), (0.22, 0.28, 2.9), div_m[i % 3], bevel=0.01)
# stools: chrome post, dark seat
chrome = mat("chrome", (0.8, 0.8, 0.82), 0.18, 1.0); seat_m = mat("seat", (0.05, 0.035, 0.03), 0.45)
STOOLS = [(0.0, 0.0), (1.35, 1.1), (2.7, 2.2)]

# ---------------- the man ----------------
def import_fbx(p):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=p); return [o for o in bpy.data.objects if o not in before]
new = import_fbx(CHAR)
arm = next(o for o in new if o.type == "ARMATURE"); arm.animation_data_clear()
ROCKET = CHAR.endswith("man.fbx")
if ROCKET:
    # Rocketbox realistic adult (3ds Max Biped skeleton): textures by hand, then a seated pose built by aiming bones
    import os
    AV = os.path.dirname(CHAR)
    def tex(m, colour, normal=None, alpha=None):
        nt = m.node_tree; b = nt.nodes["Principled BSDF"]
        for n in [n for n in nt.nodes if n.type == "TEX_IMAGE" or n.type == "NORMAL_MAP"]: nt.nodes.remove(n)
        c = nt.nodes.new("ShaderNodeTexImage"); c.image = bpy.data.images.load(f"{AV}/{colour}"); nt.links.new(c.outputs[0], b.inputs["Base Color"])
        if normal:
            ni = nt.nodes.new("ShaderNodeTexImage"); ni.image = bpy.data.images.load(f"{AV}/{normal}"); ni.image.colorspace_settings.name = "Non-Color"
            nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(ni.outputs[0], nm.inputs["Color"]); nt.links.new(nm.outputs[0], b.inputs["Normal"])
        if alpha:
            nt.links.new(c.outputs["Alpha"], b.inputs["Alpha"]); m.blend_method = "HASHED"; m.shadow_method = "HASHED"
        b.inputs["Roughness"].default_value = 0.55
        b.inputs["Specular IOR Level"].default_value = 0.3
    for o in new:
        if o.type != "MESH": continue
        for m in o.data.materials:
            if m.name.endswith("_body"): tex(m, "body_color.jpg", "body_normal.jpg")
            elif m.name.endswith("_head"): tex(m, "head_color.jpg", "head_normal.jpg")
            else: tex(m, "opacity_color.png", alpha=True)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
    PB = arm.pose.bones
    def aim_bone(name, child, d):
        pb = PB[name]; bpy.context.view_layer.update()
        cur = (PB[child].head - pb.head).normalized() if child else (pb.tail - pb.head).normalized()
        q = cur.rotation_difference((arm.matrix_world.to_3x3().inverted() @ Vector(d)).normalized())
        from mathutils import Matrix
        M = pb.matrix.copy(); hd = M.translation.copy()
        R = q.to_matrix().to_4x4(); M2 = R @ M; M2.translation = hd; pb.matrix = M2
        bpy.context.view_layer.update()
    FWD = Vector((0, -1, 0))   # Rocketbox faces -Y here
    MOTION = os.environ.get("MOTION")   # a Mixamo move (animation-only FBX) to act out instead of the still seated pose
    if MOTION:
        bpy.ops.object.mode_set(mode="OBJECT")
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from retarget import retarget
        NFR = retarget(arm, MOTION, int(os.environ.get("MOTION_START", "1")), float(os.environ.get("MOTION_SECS", "6")))
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE")
    for sd, sx in (() if MOTION else (("L", 1), ("R", -1))):
        aim_bone(f"Bip01 {sd} Thigh", f"Bip01 {sd} Calf", (0.07 * sx, -1.0, -0.12))
        aim_bone(f"Bip01 {sd} Calf", f"Bip01 {sd} Foot", (0.02 * sx, -0.18, -1.0))
        aim_bone(f"Bip01 {sd} UpperArm", f"Bip01 {sd} Forearm", (0.12 * sx, -0.32, -1.0))
        aim_bone(f"Bip01 {sd} Forearm", f"Bip01 {sd} Hand", (-0.12 * sx, -1.0, -0.42))
    if not MOTION: aim_bone("Bip01 Spine1", "Bip01 Neck", (0, -0.12, 1.0))
    aim_bone("Bip01 Head", None, (0.08, -0.05, 1.0)) if False else None
    bpy.ops.object.mode_set(mode="OBJECT")
    arm.rotation_euler[2] = math.radians(-30)
    bpy.context.view_layer.update()
    if MOTION:   # turn him so he faces where the still pose faced (towards camera left), whatever the move's own facing
        sc.frame_set(1); bpy.context.view_layer.update(); W = arm.matrix_world
        lft = (W @ PB["Bip01 L Thigh"].head) - (W @ PB["Bip01 R Thigh"].head); upv = (W @ PB["Bip01 Neck"].head) - (W @ PB["Bip01 Pelvis"].head)
        fw = upv.cross(lft); fw.z = 0; fw.normalize(); want = Vector((0.866, -0.5, 0))
        arm.rotation_euler[2] += math.atan2(fw.x * want.y - fw.y * want.x, fw.dot(want)); bpy.context.view_layer.update()
    hips = PB["Bip01 Pelvis"]
    lowest = min((arm.matrix_world @ b.head).z for b in PB if "Toe" in b.name or "Foot" in b.name)
    arm.location.z -= lowest - 0.03
    bpy.context.view_layer.update()
else:
    pn = import_fbx(POSE); pa = next(o for o in pn if o.type == "ARMATURE"); act = pa.animation_data.action
    for o in pn: bpy.data.objects.remove(o)
    arm.animation_data_create().action = act
    sc.frame_set(int(act.frame_range[0] + (act.frame_range[1] - act.frame_range[0]) * 0.4))
    arm.rotation_euler[2] = math.radians(-28)
    bpy.context.view_layer.update()
    hips = arm.pose.bones["mixamorig:Hips"]
    lowest = min((arm.matrix_world @ b.head).z for b in arm.pose.bones if "Foot" in b.name or "Toe" in b.name)
    arm.location.z -= lowest - 0.02
    bpy.context.view_layer.update()
hz = (arm.matrix_world @ hips.head).z
hx, hy = (arm.matrix_world @ hips.head).x, (arm.matrix_world @ hips.head).y
seat_z = hz - 0.12
for k, (sx, sy) in enumerate(STOOLS):
    x, y = (hx, hy) if k == 0 else (hx + sx, hy + sy)
    cyl(f"seat{k}", (x, y, seat_z), 0.22, 0.07, seat_m)
    cyl(f"post{k}", (x, y, seat_z / 2), 0.025, seat_z, chrome)
    cyl(f"ring{k}", (x, y, seat_z * 0.38), 0.17, 0.02, chrome)
    cyl(f"base{k}", (x, y, 0.015), 0.24, 0.03, chrome)
# darken his clothes a touch so he reads as a shape
for o in new:
    if o.type == "MESH":
        for m in o.data.materials:
            b = m.node_tree.nodes.get("Principled BSDF")
            if b: b.inputs["Roughness"].default_value = 0.55

# ---------------- old studio camera in the foreground (out of focus) ----------------
TVX, TVY = hx - 2.75, hy - 3.0
cam_body = mat("cambody", (0.09, 0.09, 0.1), 0.35, 0.4)
box("tvcam", (TVX, TVY, 1.45), (0.55, 0.9, 0.5), cam_body, bevel=0.03)
cyl("tvlens", (TVX + 0.15, TVY + 0.6, 1.45), 0.13, 0.5, cam_body, rot=(math.radians(90), 0, 0))
cyl("tvped", (TVX, TVY - 0.1, 0.6), 0.06, 1.2, chrome)
tally = mat("tally", (1, 0.1, 0.05), 0.3, emit=(1, 0.08, 0.03), es=25)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(TVX + 0.22, TVY + 0.4, 1.75)); bpy.context.object.data.materials.append(tally)

# ---------------- lights ----------------
def light(name, kind, loc, energy, col, rot=None, size=0.3, spot=None, blend=0.3, shadow=True):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = col
    if kind in ("SPOT", "AREA", "POINT"): L.shadow_soft_size = size
    if kind == "SPOT": L.spot_size = math.radians(spot); L.spot_blend = blend
    L.use_shadow = shadow
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if rot: o.rotation_euler = rot
    return o
def aim(o, target):
    d = Vector(target) - o.location; o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
# hard top spotlight on Bachelor No. 1 (cuts through the haze)
s = light("topspot", "SPOT", (hx + 0.15, hy + 0.35, 6.5), 7000, (1.0, 0.86, 0.68), spot=24, blend=0.25, size=0.08); aim(s, (hx, hy, 0.9))
# red rim from behind
r = light("rim", "AREA", (hx + 1.6, hy + 1.6, 1.9), 140, (1.0, 0.12, 0.06), size=0.6); aim(r, (hx, hy, 1.15)); r.data.use_shadow = False
r2 = light("rim2", "AREA", (hx - 0.3, hy + 1.9, 2.4), 70, (1.0, 0.45, 0.3), size=0.8); aim(r2, (hx, hy, 1.3)); r2.data.use_shadow = False
# faint cold fill from the camera side so the shape isn't pure black
f = light("fill", "AREA", (hx - 1.0, hy - 3.5, 2.0), 35, (0.55, 0.65, 1.0), size=2.0); aim(f, (hx, hy, 1.2))
# dim pools on the other two stools
for k, (sx, sy) in enumerate(STOOLS[1:]):
    p = light(f"pool{k}", "SPOT", (hx + sx, hy + sy - 0.2, 5.5), 220, (1.0, 0.85, 0.7), spot=20, blend=0.4, size=0.1); aim(p, (hx + sx, hy + sy, 0))

# ---------------- camera: low, close, long-ish lens, shallow focus ----------------
cd = bpy.data.cameras.new("cam"); cd.lens = 40; cd.sensor_width = 36
co = bpy.data.objects.new("cam", cd); sc.collection.objects.link(co); sc.camera = co
co.location = (hx - 1.2, hy - 3.6, 0.85); aim(co, (hx - 0.35, hy, 1.2))
foc = bpy.data.objects.new("focus", None); sc.collection.objects.link(foc); foc.location = (hx, hy, 1.3)
cd.dof.use_dof = True; cd.dof.focus_object = foc; cd.dof.aperture_fstop = 1.8

for o in sc.objects:
    if o.type == 'LIGHT' and o.name != 'topspot': o.data.volume_factor = 0.0
SHOT = argv[5] if len(argv) > 5 else None
if not SHOT:
    sc.frame_set(int(os.environ.get("STILL_FRAME", "1")))
    sc.render.filepath = OUT
    bpy.ops.render.render(write_still=True)
    print("hips", hz, "saved", OUT)
else:
    # moving shots for the video (24 fps); saved as .blend and rendered frame by frame by render_shot.py
    sc.render.fps = 24; sc.frame_start = 1
    def cam_key(f, loc, tgt, lens=None):
        co.location = loc; aim(co, tgt); co.keyframe_insert("location", frame=f); co.keyframe_insert("rotation_euler", frame=f)
        if lens: cd.lens = lens; cd.keyframe_insert("lens", frame=f)
    def ease_all(o):
        ad = o.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                for k in fc.keyframe_points: k.interpolation = "BEZIER"; k.easing = "AUTO"
    if SHOT == "push":
        sc.frame_end = 205
        cam_key(1, (hx - 1.65, hy - 4.7, 0.95), (hx - 0.55, hy, 1.15))
        cam_key(205, (hx - 0.95, hy - 2.55, 1.08), (hx - 0.15, hy, 1.32))
    elif SHOT in ("wide", "lightsoff"):
        cd.dof.aperture_fstop = 3.5
        if SHOT == "wide":
            sc.frame_end = 110
            cam_key(1, (hx + 0.9, hy - 5.6, 1.6), (hx - 0.45, hy + 0.5, 1.1), 30)
            cam_key(110, (hx + 0.6, hy - 6.3, 1.7), (hx - 0.45, hy + 0.5, 1.1), 30)
        else:
            sc.frame_end = 136
            cam_key(1, (hx + 0.6, hy - 6.3, 1.7), (hx - 0.45, hy + 0.5, 1.1), 30)
            cam_key(136, (hx + 0.75, hy - 5.9, 1.65), (hx - 0.4, hy + 0.5, 1.1), 30)
            # the show ends: bulbs and pools go out, the tally light dies, the top spot dims to a glow
            def key_light(name, f0, f1, v0, v1):
                L = bpy.data.objects[name].data; L.energy = v0; L.keyframe_insert("energy", frame=f0); L.energy = v1; L.keyframe_insert("energy", frame=f1)
            key_light("pool0", 26, 30, 220, 0); key_light("pool1", 30, 34, 220, 0)
            key_light("topspot", 36, 46, 7000, 900); key_light("rim", 36, 50, 140, 40); key_light("rim2", 36, 50, 70, 10)
            for m, (f0, f1, v0) in (("bulb", (20, 26, 6)), ("tally", (24, 26, 25))):
                b = bpy.data.materials[m].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
                b.default_value = v0; b.keyframe_insert("default_value", frame=f0); b.default_value = 0; b.keyframe_insert("default_value", frame=f1)
    elif SHOT == "act":   # medium shot of him acting out the Mixamo move, slow drift in
        sc.frame_end = NFR
        cam_key(1, (hx - 1.25, hy - 3.3, 1.05), (hx - 0.3, hy, 1.15))
        cam_key(NFR, (hx - 1.0, hy - 2.7, 1.1), (hx - 0.2, hy, 1.22))
    ease_all(co)
    bpy.ops.wm.save_as_mainfile(filepath=OUT)
    print("saved blend", OUT, sc.frame_end)
