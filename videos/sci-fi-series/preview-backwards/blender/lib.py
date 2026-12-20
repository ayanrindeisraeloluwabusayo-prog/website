"""Shared helpers for the preview's Blender sets: materials, cast import + Mixamo poses, layered still renders.
Run through blender -b --python <set>.py -- <out_dir> [shot ids...]"""
import bpy, math, os, json, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ROOT = "/home/user/website/assets-private/mixamo"
SC = lambda: bpy.context.scene

def reset():
    global HOLD
    HOLD = None
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------------- materials
def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, emit=None, estr=0.0, alpha=1.0, noise=None, bump=None, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = estr
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha; m.blend_method = "BLEND"; m.shadow_method = "HASHED"
    if noise:  # (scale, color2, amount): break up flat colour with a procedural texture (dirt, grain, plaster)
        sc_, c2, amt = noise
        tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = sc_; tex.inputs["Detail"].default_value = 8
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
        mix.inputs["A"].default_value = (*color, 1); mix.inputs["B"].default_value = (*c2, 1)
        mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Max"].default_value = amt
        nt.links.new(tex.outputs["Fac"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], mix.inputs["Factor"])
        nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
        # roughness varies too (wet / worn patches)
        mr2 = nt.nodes.new("ShaderNodeMapRange"); mr2.inputs["To Min"].default_value = max(0.02, rough - 0.25); mr2.inputs["To Max"].default_value = min(1, rough + 0.15)
        nt.links.new(tex.outputs["Fac"], mr2.inputs["Value"]); nt.links.new(mr2.outputs["Result"], b.inputs["Roughness"])
    if bump:  # (scale, strength)
        tex = nt.nodes.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = bump[0]; tex.inputs["Detail"].default_value = 12
        bn = nt.nodes.new("ShaderNodeBump"); bn.inputs["Strength"].default_value = bump[1]
        nt.links.new(tex.outputs["Fac"], bn.inputs["Height"]); nt.links.new(bn.outputs["Normal"], b.inputs["Normal"])
    return m

def wood_mat(name, c1=(0.28, 0.15, 0.07), c2=(0.12, 0.06, 0.025), planks=True, rough=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave"); wave.inputs["Scale"].default_value = 3.0; wave.inputs["Distortion"].default_value = 6
    wave.inputs["Detail"].default_value = 6; wave.bands_direction = "Y"
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (*c2, 1); ramp.color_ramp.elements[1].color = (*c1, 1)
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"]); nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    col = ramp.outputs["Color"]
    if planks:
        br = nt.nodes.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1.0
        br.inputs["Brick Width"].default_value = 1.6; br.inputs["Row Height"].default_value = 0.18; br.inputs["Mortar Size"].default_value = 0.004
        br.inputs["Color1"].default_value = (1, 1, 1, 1); br.inputs["Color2"].default_value = (0.75, 0.7, 0.68, 1); br.inputs["Mortar"].default_value = (0.05, 0.04, 0.03, 1)
        nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
        mul = nt.nodes.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs["Factor"].default_value = 1
        nt.links.new(col, mul.inputs["A"]); nt.links.new(br.outputs["Color"], mul.inputs["B"]); col = mul.outputs["Result"]
        bn = nt.nodes.new("ShaderNodeBump"); bn.inputs["Strength"].default_value = 0.3
        nt.links.new(br.outputs["Fac"], bn.inputs["Height"]); nt.links.new(bn.outputs["Normal"], b.inputs["Normal"])
    nt.links.new(col, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    return m

def emit_mat(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs[0], o.inputs[0]); return m

HOLD = None
def holdout():
    global HOLD
    if HOLD is None:
        HOLD = bpy.data.materials.new("HOLDOUT"); HOLD.use_nodes = True; nt = HOLD.node_tree; nt.nodes.clear()
        o = nt.nodes.new("ShaderNodeOutputMaterial"); h = nt.nodes.new("ShaderNodeHoldout"); nt.links.new(h.outputs[0], o.inputs[0])
    return HOLD

# ---------------- simple geometry
def box(name, size, loc, m=None, rot=(0, 0, 0), bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new("bev", "BEVEL"); md.width = bevel; md.segments = 3; md.limit_method = "ANGLE"
        bpy.ops.object.shade_smooth(); o.data.use_auto_smooth = True
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def cyl(name, r, h, loc, m=None, rot=(0, 0, 0), verts=32, fill="NGON"):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts, end_fill_type=fill)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o

def plane(name, size, loc, m=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1); bpy.ops.object.transform_apply(scale=True)
    if m: o.data.materials.append(m)
    return o

def text(name, s, loc, size, m, rot=(math.radians(90), 0, 0), extrude=0.0):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.data.body = s; o.data.size = size; o.data.extrude = extrude
    o.data.align_x = "CENTER"; o.data.align_y = "CENTER"
    o.data.materials.append(m); return o

def light(name, kind, loc, energy, color, size=0.5, aim=None, spot=None):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    else: d.shadow_soft_size = size
    if spot: d.spot_size = math.radians(spot); d.spot_blend = 0.6
    o = bpy.data.objects.new(name, d); SC().collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

# ---------------- cast
HEIGHT = {"Aj": 1.72, "Elizabeth": 1.66, "Remy": 1.80}
def add_char(who, anim, frame, loc, rot_z_deg, tag):
    """Import a Mixamo character and pose it on one frame of a Mixamo move. Returns (armature, meshes)."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f"{ROOT}/chars/{who}.fbx")
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == "ARMATURE")
    for o in [o for o in new if o.type in ("CAMERA", "LIGHT")]: bpy.data.objects.remove(o)
    new = [o for o in bpy.data.objects if o not in before]
    arm.animation_data_clear()
    bpy.context.view_layer.update()
    zs = [(o.matrix_world @ Vector(c)).z for o in new if o.type == "MESH" for c in o.bound_box]
    k = HEIGHT.get(who, 1.75) / (max(zs) - min(zs))
    arm.scale = tuple(x * k for x in arm.scale)
    if anim:
        b2 = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=f"{ROOT}/anims/{anim}.fbx")
        an = [o for o in bpy.data.objects if o not in b2]
        src = next(o for o in an if o.type == "ARMATURE")
        act = src.animation_data.action
        for o in an: bpy.data.objects.remove(o)
        # match bone name prefixes (mixamorig: vs mixamorig1: ...)
        pre_t = arm.data.bones[0].name.split(":")[0]; print("POSE", who, anim, pre_t, len(act.fcurves), act.fcurves[0].data_path)
        for fc in act.fcurves:
            if '"' in fc.data_path:
                bn = fc.data_path.split('"')[1]
                if ":" in bn and bn.split(":")[0] != pre_t:
                    fc.data_path = fc.data_path.replace(bn, pre_t + ":" + bn.split(":", 1)[1])
        arm.animation_data_create(); arm.animation_data.action = act
        SC().frame_set(int(frame))
        # bake the pose so later frame changes don't matter
        bpy.context.view_layer.objects.active = arm
        for pb in arm.pose.bones: pass
        mats = {pb.name: pb.matrix_basis.copy() for pb in arm.pose.bones}
        arm.animation_data.action = None
        for pb in arm.pose.bones: pb.matrix_basis = mats[pb.name]
        # keep the character on its spot: zero the hips' sideways travel
        hips = next(pb for pb in arm.pose.bones if pb.name.endswith("Hips"))
        hips.location.x = 0; hips.location.z = 0
    arm.location = loc; arm.rotation_euler = (math.radians(90), 0, math.radians(rot_z_deg))
    meshes = [o for o in new if o.type == "MESH"]
    for o in meshes + [arm]: o["tag"] = tag
    for o in meshes:
        for s in o.material_slots:
            b = s.material.node_tree.nodes.get("Principled BSDF") if s.material and s.material.use_nodes else None
            if b:
                for nm in ("Roughness", "Specular IOR Level", "Metallic"):
                    for l in list(b.inputs[nm].links): s.material.node_tree.links.remove(l)
                b.inputs["Metallic"].default_value = 0
                b.inputs["Roughness"].default_value = 0.62
                if "Specular IOR Level" in b.inputs: b.inputs["Specular IOR Level"].default_value = 0.3
    bpy.context.view_layer.update()
    return arm, meshes

def bone_world(arm, suffix):
    pb = next(pb for pb in arm.pose.bones if pb.name.endswith(suffix))
    return arm.matrix_world @ pb.head, arm.matrix_world @ pb.tail

def ground(arm, z=0.0):
    """Drop a posed character so its lowest foot/knee/hand touches z."""
    bpy.context.view_layer.update()
    low = min((arm.matrix_world @ pb.head).z for pb in arm.pose.bones if any(k in pb.name for k in ("Toe", "Foot", "Knee", "Leg")))
    arm.location.z += z - low + 0.02
    bpy.context.view_layer.update()

# ---------------- camera + layered renders
def camera(name, loc, aim, lens=35):
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.sensor_width = 36
    o = bpy.data.objects.new(name, cd); SC().collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

def eevee(samples=48, w=2304, h=1296):
    if os.environ.get("PREVIEW"): samples, w, h = 4, 768, 432
    sc = SC(); sc.render.engine = "BLENDER_EEVEE"; e = sc.eevee
    e.taa_render_samples = samples; e.use_soft_shadows = True; e.use_gtao = True; e.gtao_distance = 1.2
    e.use_bloom = True; e.bloom_intensity = 0.04; e.bloom_threshold = 1.2
    e.use_ssr = True; e.use_ssr_refraction = True; e.ssr_quality = 0.5
    e.use_volumetric_lights = True; e.volumetric_tile_size = "4"; e.volumetric_samples = 48
    e.shadow_cube_size = "2048"; e.shadow_cascade_size = "4096"; e.use_shadow_high_bitdepth = True
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"

def _swap(objs, m):
    saved = []
    for o in objs:
        if o.type not in ("MESH", "CURVE", "FONT"): continue
        for i, s in enumerate(o.material_slots):
            saved.append((o, i, s.link, s.material)); s.link = "OBJECT"; s.material = m
        if not o.material_slots:
            o.data.materials.append(None) if False else None
    return saved

def _restore(saved):
    for o, i, link, m in reversed(saved):
        s = o.material_slots[i]; s.material = None; s.link = link
        if link == "OBJECT": s.material = m

def _novol():
    w = SC().world; n = w.node_tree.nodes.get("VOL") if w else None
    if not n: return None
    for l in list(n.outputs[0].links): w.node_tree.links.remove(l)
    return n
def _revol(n):
    if n is not None:
        w = SC().world; w.node_tree.links.new(n.outputs[0], w.node_tree.nodes["World Output"].inputs["Volume"])

def tagged(tag):
    return [o for o in bpy.data.objects if o.get("tag") == tag]

def project(cam, pts):
    sc = SC(); out = {}
    for k, p in pts.items():
        v = world_to_camera_view(sc, cam, Vector(p)); out[k] = [round(v.x, 4), round(1 - v.y, 4), round(v.z, 3)]
    return out

def render_layers(cam, out_dir, shot, layers, world_vol=None, points=None, char_tags=("char",), fg_tag="fg", extra_hide=()):
    """layers: subset of bg/ch/fg. bg = set without the cast (but with the cast's shadows); ch = cast only; fg = foreground only."""
    sc = SC(); sc.camera = cam; os.makedirs(out_dir, exist_ok=True)
    chars = [o for t in char_tags for o in tagged(t) if o.type == "MESH"]
    fg = [o for o in tagged(fg_tag) if o.type in ("MESH", "CURVE", "FONT")]
    hidden_extra = [o for o in bpy.data.objects if o.name in extra_hide]
    env = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE", "FONT") and o not in chars and o not in fg]
    # see-through things (glass) must not cut holes in the cast/foreground layers: hide them there instead
    seethru = [o for o in env if any(sl.material and sl.material.blend_method == "BLEND" for sl in o.material_slots)]
    env = [o for o in env if o not in seethru]
    for o in hidden_extra: o.hide_render = True
    def go(name):
        sc.render.filepath = os.path.join(out_dir, f"{shot}_{name}.png"); bpy.ops.render.render(write_still=True)
    if "bg" in layers:
        sc.render.film_transparent = False
        for o in fg: o.hide_render = True
        for o in chars: o.hide_render = True
        go("bgclean")
        if chars:
            for o in chars: o.hide_render = False
            s = _swap(chars, holdout()); sc.render.film_transparent = True
            sc.render.resolution_percentage = 50; go("bgshadow"); sc.render.resolution_percentage = 100; _restore(s)
        for o in fg: o.hide_render = False
    if "ch" in layers and chars:
        sc.render.film_transparent = True
        for o in fg: o.hide_render = True
        for o in seethru: o.hide_render = True
        s = _swap(env, holdout()); dv = _novol()
        go("ch"); _restore(s); _revol(dv)
        for o in seethru: o.hide_render = False
        for o in fg: o.hide_render = False
    if "fg" in layers and fg:
        sc.render.film_transparent = True
        for o in seethru: o.hide_render = True
        s = _swap(env + chars, holdout()); dv = _novol(); go("fg"); _restore(s); _revol(dv)
        for o in seethru: o.hide_render = False
    sc.render.film_transparent = False
    for o in hidden_extra: o.hide_render = False
    if points:
        json.dump(project(cam, points), open(os.path.join(out_dir, f"{shot}_pts.json"), "w"))
