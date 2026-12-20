"""Mr Eazi on a Lagos street: 10 s, 9:16 test of the owner's new method (Mixamo body + artist's look + acting face +
high-quality Blender set). Builds everything and saves scene.blend; render with render.py.
usage: blender -b --python scene.py -- <out.blend> [res_w res_h samples]"""
import bpy, sys, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import street as S, look, eazi_char as E, face as Fc

ROOT = "/home/user/website"; PRIV = f"{ROOT}/assets-private"; VOICE = f"{ROOT}/videos/eazi-mixamo-test/voice"
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else f"{PRIV}/eazi/scene.blend"
RW, RH, SMP = (int(args[1]), int(args[2]), int(args[3])) if len(args) > 3 else (540, 960, 24)
FPS = 24; T = lambda s: int(round(s * FPS)) + 1          # seconds -> frame
# timeline (seconds): narrator 0.30-4.50 | Eazi 4.75-7.35 | narrator 7.60-8.70 | end 10.0
S1, S2, S3, END = T(0), T(4.6), T(7.45), T(10.0) - 1
EAZI_LINE = T(4.75)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = look.setup(res=(RW, RH), samples=SMP); sc.frame_start, sc.frame_end = 1, END

# ------------------------------------------------------------------ set
S.build()
S.box("slab_cross", (3.83, -1.0, 0.045), (0.8, 1.6, 0.1), S.mat_grime("drain", (0.5, 0.48, 0.45)))
S.danfo((2.3, 15, 0), rz=0.08); S.okada((-2.9, 5, 0), rz=0.4); S.okada((4.9, 8.5, 0), rz=-1.2, color=(0.1, 0.2, 0.6))
S.umbrella((5.75, -2.35, 0), (0.85, 0.08, 0.08), (1, 1, 1), r=1.45); S.stall((5.6, -2.4, 0), rz=math.pi / 2)
S.umbrella((-5.2, 3.5, 0), (0.1, 0.3, 0.85), (1, 0.85, 0.1)); S.stall((-4.6, 3.6, 0), rz=-math.pi / 2, goods="orange")
S.umbrella((5.2, 19, 0), (0.1, 0.55, 0.2), (1, 1, 1))
for x, y, rz, c in [(5.9, 0.4, 2.6, (0.8, 0.1, 0.1)), (6.1, 1.1, 3.4, (0.1, 0.3, 0.8)), (-5.75, 3.55, -math.pi / 2, (0.8, 0.1, 0.1)),
                    (-5.9, 6.8, 1.2, (0.95, 0.95, 0.95)), (5.5, 12.0, 2.0, (0.1, 0.5, 0.2))]:
    S.chair((x, y, 0), rz, c)
for i, (x, y) in enumerate([(-6.0, 9.5), (-6.2, 10.2), (6.1, 4.0), (6.3, 4.7)]):
    S.cyl(f"drum{i}", (x, y, 0.45), 0.3, 0.9, S.mat_basic("drum", (0.05, 0.25, 0.75), 0.35), verts=20)
for i, (x, y) in enumerate([(5.0, 2.2), (5.3, 2.4), (-5.4, 12.0)]):
    S.box(f"can{i}", (x, y, 0.25), (0.3, 0.2, 0.5), S.mat_basic("jerry", (0.95, 0.75, 0.05), 0.4), bevel=0.04)
S.box("gen", (6.0, 6.5, 0.32), (0.7, 0.5, 0.55), S.mat_basic("genred", (0.75, 0.1, 0.05), 0.4), bevel=0.04)
S.palm((-6.3, 30, 0)); S.neem((6.2, 26, 0)); S.palm((6.0, 48, 0), h=8.5); S.palm((-6.1, 55, 0), h=9)
# boards facing the camera: A-frames, a pole sign, a banner across the street
def board(x, y, w, h, bg, fg, lines, rz=0.0):
    S.box(f"brd_{x}_{y}", (x, y, h / 2 + 0.05), (w, 0.04, h), S.mat_basic(f"brd_{bg}", bg, 0.6), rot=(0.12, 0, rz))
    for i, (t, sz) in enumerate(lines):
        S.text(f"brt_{x}_{y}_{i}", t, (x - math.sin(rz) * 0.03, y - 0.03, h * (0.72 - i * 0.36) + 0.05), sz,
               S.mat_basic(f"brf_{fg}", fg, 0.5), (math.pi / 2 + 0.12, 0, rz), width=w * 0.9)
board(4.95, 0.9, 0.7, 0.9, (0.98, 0.82, 0.08), (0.08, 0.08, 0.1), [("POS", 0.24), ("TRANSFER", 0.11)], rz=0.2)
board(-5.1, 7.5, 0.75, 0.95, (0.08, 0.3, 0.7), (1, 1, 1), [("RECHARGE", 0.12), ("CARD", 0.2)], rz=-0.15)
board(5.3, 13.5, 0.8, 1.0, (0.85, 0.1, 0.1), (1, 1, 1), [("PURE", 0.2), ("WATER", 0.17)], rz=0.1)
S.box("bnr", (0, 24, 5.3), (7.6, 0.03, 1.0), S.mat_basic("banner", (0.95, 0.95, 0.9), 0.7))
S.text("bnr_t", "AJEGUNLE ROAD MARKET  •  WELCOME", (0, 23.97, 5.3), 0.42, S.mat_basic("bnr_ink", (0.1, 0.35, 0.15), 0.6), (math.pi / 2, 0, 0), width=7.0)
for x in (-3.8, 3.8): S.wire(f"bnr_rope{x}", [(x, 24, 5.8), (x * 1.18, 24, 7.6)], S.mat_basic("wire", (0.02, 0.02, 0.02), 0.5), r=0.012)
S.merge_static()

# ------------------------------------------------------------------ characters
def root_for(name, arm):
    r = bpy.data.objects.new(name, None); sc.collection.objects.link(r); arm.parent = r; return r

def load_action(path, tag, hips_y=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    a = next(o for o in new if o.type == "ARMATURE").animation_data.action; a.name = tag; a.use_fake_user = True
    if hips_y is not None:   # some Mixamo clips carry a lowered hip height; lift them back to a standing height
        for fc in a.fcurves:
            if fc.data_path.endswith('Hips"].location') and fc.array_index == 1:
                m = sum(k.co[1] for k in fc.keyframe_points) / len(fc.keyframe_points)
                for k in fc.keyframe_points: k.co[1] += hips_y - m; k.handle_left[1] += hips_y - m; k.handle_right[1] += hips_y - m
    for o in new: bpy.data.objects.remove(o)
    return a

def strip(arm, action, start, scale=30 / FPS ** 0 * 0.8, repeat=1.0, blend_in=0, extrap="HOLD_FORWARD"):
    ad = arm.animation_data or arm.animation_data_create()
    tr = ad.nla_tracks.new(); st = tr.strips.new(action.name, int(start), action)
    st.scale = 0.8; st.repeat = repeat; st.blend_in = blend_in; st.extrapolation = extrap
    st.use_auto_blend = False; return st

def key(o, f, loc=None, rz=None):
    if loc is not None: o.location = loc; o.keyframe_insert("location", frame=f)
    if rz is not None: o.rotation_euler = (0, 0, rz); o.keyframe_insert("rotation_euler", frame=f)

def import_char(path, tint=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    for o in [o for o in new if o.type == "CAMERA"]: bpy.data.objects.remove(o); new.remove(o)
    arm = next(o for o in new if o.type == "ARMATURE"); arm.animation_data_clear()
    if tint:
        for o in new:
            if o.type != "MESH": continue
            for m in o.data.materials:
                nt = m.node_tree; b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
                ln = next((l for l in nt.links if b and l.to_node == b and l.to_socket.name == "Base Color"), None)
                if not ln: continue
                mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1
                mx.inputs[7].default_value = (*tint, 1); nt.links.new(ln.from_socket, mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    return arm

ANIM = f"{PRIV}/mixamo/anims"
# Mr Eazi (Aj underneath)
arm, parts = E.import_aj(f"{PRIV}/mixamo/chars/Aj.fbx"); E.dress(parts, f"{PRIV}/eazi"); eazi = root_for("EAZI", arm)
h = Fc.rig(parts)
# gold chain on the chest, following the upper spine
import bmesh
cu = bpy.data.curves.new("chain", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0052; cu.bevel_resolution = 2
sp = cu.splines.new("POLY"); n = 40; sp.points.add(n - 1); sp.use_cyclic_u = True
for i, p in enumerate(sp.points):
    a = 2 * math.pi * i / n; x = 0.118 * math.sin(a); y = -0.012 + 0.1 * -math.cos(a)
    front = max(0.0, -math.cos(a)); z = 1.355 - 0.1 * front ** 2.2 + 0.012 * (1 - front)
    p.co = (x, y - 0.035 * front, z, 1)
chain = bpy.data.objects.new("chain", cu); sc.collection.objects.link(chain)
cu.materials.append(S.mat_basic("gold", (0.83, 0.52, 0.12), 0.28, 1.0))
pend = S.box("pendant", (0, -0.158, 1.25), (0.032, 0.01, 0.042), S.mat_basic("gold", (0.83, 0.52, 0.12)), bevel=0.006)
for ob in (chain, pend):
    if ob.users_collection and ob.users_collection[0] != sc.collection:
        for c in ob.users_collection: c.objects.unlink(ob)
        sc.collection.objects.link(ob)
    mw = ob.matrix_world.copy(); ob.parent = arm; ob.parent_type = "BONE"; ob.parent_bone = "mixamorig:Spine2"
    bpy.context.view_layer.update(); ob.matrix_world = mw
focus = bpy.data.objects.new("eazi_focus", None); sc.collection.objects.link(focus); focus.parent = eazi; focus.location = (0, 0, 1.5)

walk = load_action(f"{ANIM}/Swagger_Walk.fbx", "e_walk"); wave = load_action(f"{ANIM}/Waving.fbx", "e_wave")
talk = load_action(f"{ANIM}/Talking.fbx", "e_talk", hips_y=-0.75); sad = load_action(f"{ANIM}/Sad_Idle.fbx", "e_sad")
strip(arm, walk, S1, repeat=2.0, extrap="HOLD")
strip(arm, wave, S2, repeat=2.0)
strip(arm, talk, S2 + 26, blend_in=6)
strip(arm, sad, S3 + 14, repeat=2.0, blend_in=12)
key(eazi, S1, loc=(3.1, 4.3, 0), rz=0.0); key(eazi, S2 - 1, loc=(3.1, -0.5, 0), rz=0.0)
for fc in eazi.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = "LINEAR"
key(eazi, S2, loc=(3.05, -0.65, 0), rz=math.radians(61))
for fc in eazi.animation_data.action.fcurves:
    for k in fc.keyframe_points[-1:]: k.interpolation = "CONSTANT"
    fc.keyframe_points[-2].interpolation = "CONSTANT"

# face: happy walk, blinks, talks on his line, deflates after the shrug
Fc.set_cell(h, "eyes", "open", 1); Fc.set_cell(h, "mouth", "smile", 1); Fc.brow(h, "up", 0.0, 1); Fc.brow(h, "sad", 0.0, 1); Fc.brow(h, "angry", 0.0, 1)
Fc.blinks(h, [22, 70]); Fc.set_cell(h, "eyes", "left", 44); Fc.set_cell(h, "eyes", "open", 56)
Fc.set_cell(h, "eyes", "right", 88); Fc.set_cell(h, "eyes", "open", 100)
Fc.set_cell(h, "eyes", "wide", S2); Fc.brow(h, "up", 1.0, S2); Fc.set_cell(h, "eyes", "open", S2 + 10)
end = Fc.lipsync(h, f"{VOICE}/eazi.wav", EAZI_LINE, end_cell="grin")
Fc.brow(h, "up", 1.0, EAZI_LINE + 30); Fc.brow(h, "up", 0.3, EAZI_LINE + 40); Fc.blinks(h, [EAZI_LINE + 22])
Fc.brow(h, "up", 0.6, end); Fc.set_cell(h, "eyes", "happy", end + 2); Fc.set_cell(h, "eyes", "open", end + 9)
Fc.brow(h, "up", 0.0, S3 + 14); Fc.brow(h, "sad", 0.0, S3 + 8); Fc.brow(h, "sad", 1.0, S3 + 16)
Fc.set_cell(h, "eyes", "half", S3 + 14); Fc.set_cell(h, "eyes", "down", S3 + 24); Fc.set_cell(h, "mouth", "rest", S3 + 12); Fc.set_cell(h, "mouth", "frown", S3 + 18)
Fc.blinks(h, [S3 + 40], base="down")

# the woman at the tomato stall (Michelle) who shrugs
m_arm = import_char(f"{PRIV}/mixamo/chars/Michelle.fbx"); mich = root_for("MICHELLE", m_arm)
MA = f"{PRIV}/mixamo/anims_michelle"
m_idle = load_action(f"{MA}/Happy_Idle.fbx", "m_idle"); m_shrug = load_action(f"{MA}/Shrugging.fbx", "m_shrug"); m_look = load_action(f"{MA}/Looking_Around.fbx", "m_look")
strip(m_arm, m_idle, 1, repeat=6.0, extrap="HOLD"); strip(m_arm, m_shrug, S3 + 6, blend_in=5)
key(mich, 1, loc=(4.45, -1.4, 0), rz=math.radians(-118))

# background life: a trader sitting at the orange stall, a woman walking down the far shoulder, a danfo coming in
bv = import_char(f"{PRIV}/mixamo/chars/Big_Vegas.fbx", tint=(0.42, 0.27, 0.19)); bvr = root_for("TRADER", bv)
strip(bv, load_action(f"{PRIV}/mixamo/anims_bigvegas/Sitting_Talking.fbx", "bv_sit"), 1, repeat=1.0, extrap="HOLD")
key(bvr, 1, loc=(-5.65, 3.55, 0), rz=math.radians(90)); bvr.scale = (0.85, 0.85, 0.85)
el = import_char(f"{PRIV}/mixamo/chars/Elizabeth.fbx"); elr = root_for("WALKER", el)
strip(el, load_action(f"{PRIV}/mixamo/anims_elizabeth/Walking_With_Shopping_Bag.fbx", "el_walk"), 1, repeat=8.0, extrap="HOLD")
key(elr, 1, loc=(-5.0, 21, 0), rz=0.0); key(elr, END, loc=(-5.0, 11.5, 0), rz=0.0)
for fc in elr.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = "LINEAR"
moving = S.danfo((-1.7, 34, 0), rz=0.0); moving.name = "danfo_moving"
key(moving, 1, loc=(-1.7, 34, 0)); key(moving, END, loc=(-1.7, 6, 0))
for fc in moving.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = "LINEAR"

# ------------------------------------------------------------------ cameras
c1, t1 = look.camera("cam1", (2.45, -2.4, 1.05), (3.0, 4.0, 1.55), lens=26, dof=focus, fstop=4.0)
key(c1, S1, loc=(2.45, -2.4, 1.05)); key(c1, S2 - 1, loc=(2.35, -3.7, 1.1))
key(t1, S1, loc=(3.05, 4.0, 1.6)); key(t1, S2 - 1, loc=(3.1, -0.2, 1.45))
c2, t2 = look.camera("cam2", (4.75, -2.05, 1.5), (3.05, -0.62, 1.47), lens=45, fstop=2.0)
c2.data.dof.use_dof = True; c2.data.dof.focus_distance = 2.2
key(c2, S2, loc=(4.8, -2.1, 1.5)); key(c2, S3 - 1, loc=(4.55, -1.88, 1.5))
c3, t3 = look.camera("cam3", (2.5, -3.35, 1.3), (3.72, -1.0, 1.15), lens=24, fstop=2.8)
c3.data.dof.use_dof = True; c3.data.dof.focus_distance = 2.6
key(c3, S3, loc=(2.5, -3.35, 1.3)); key(c3, END, loc=(2.62, -3.05, 1.32))
key(t3, S3, loc=(3.72, -1.0, 1.15)); key(t3, END, loc=(3.68, -1.0, 1.2))
for cam in (c1, t1, c2, c3, t3):
    for fc in cam.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = "BEZIER"; k.easing = "EASE_IN_OUT"
for nm, f, cam in (("s1", S1, c1), ("s2", S2, c2), ("s3", S3, c3)):
    mk = sc.timeline_markers.new(nm, frame=f); mk.camera = cam
sc.camera = c1
print("FRAMES", S1, S2, S3, END, "line", EAZI_LINE, end)
bpy.ops.wm.save_as_mainfile(filepath=OUT)
