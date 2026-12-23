"""Put a Mixamo movement onto the Rocketbox realistic man (3ds Max Biped skeleton) inside Blender.

retarget(arm, fbx_path, src_start, seconds, fps=24, step=1) keys arm's pose bones from frame 1.
Method: every bone gets a geometric frame (its direction to the next joint plus the body's left or forward axis) on both
skeletons at rest. Each frame, the world rotation the Mixamo bone has made since rest is carried onto the matching Biped
bone through those frames, so different rest poses, bone axes and facing don't matter. Hips height is scaled by leg length.
Only the movement is used: the Mixamo character itself is never imported into the scene (animation-only FBX, no skin)."""
import bpy
from mathutils import Matrix, Vector, Quaternion

M = "mixamorig:"
B = "Bip01 "
PAIRS = [("Hips", "Pelvis"), ("Spine", "Spine"), ("Spine1", "Spine1"), ("Spine2", "Spine2"), ("Neck", "Neck"), ("Head", "Head")]
for s, t in (("Left", "L"), ("Right", "R")):
    PAIRS += [(f"{s}Shoulder", f"{t} Clavicle"), (f"{s}Arm", f"{t} UpperArm"), (f"{s}ForeArm", f"{t} Forearm"), (f"{s}Hand", f"{t} Hand"),
              (f"{s}UpLeg", f"{t} Thigh"), (f"{s}Leg", f"{t} Calf"), (f"{s}Foot", f"{t} Foot"), (f"{s}ToeBase", f"{t} Toe0")]
    for mf, bf in (("Thumb", "0"), ("Index", "1"), ("Middle", "2"), ("Ring", "3"), ("Pinky", "4")):
        PAIRS += [(f"{s}Hand{mf}1", f"{t} Finger{bf}"), (f"{s}Hand{mf}2", f"{t} Finger{bf}1"), (f"{s}Hand{mf}3", f"{t} Finger{bf}2")]
# the joint each bone points at (None: use a fixed direction)
SRC_NEXT = {"Hips": "Spine", "Spine": "Spine1", "Spine1": "Spine2", "Spine2": "Neck", "Neck": "Head", "Head": "HeadTop_End"}
TGT_NEXT = {"Pelvis": "Spine", "Spine": "Spine1", "Spine1": "Spine2", "Spine2": "Neck", "Neck": "Head", "Head": None}
for s, t in (("Left", "L"), ("Right", "R")):
    SRC_NEXT.update({f"{s}Shoulder": f"{s}Arm", f"{s}Arm": f"{s}ForeArm", f"{s}ForeArm": f"{s}Hand", f"{s}Hand": f"{s}HandMiddle1",
                     f"{s}UpLeg": f"{s}Leg", f"{s}Leg": f"{s}Foot", f"{s}Foot": f"{s}ToeBase", f"{s}ToeBase": f"{s}Toe_End"})
    TGT_NEXT.update({f"{t} Clavicle": f"{t} UpperArm", f"{t} UpperArm": f"{t} Forearm", f"{t} Forearm": f"{t} Hand", f"{t} Hand": f"{t} Finger2",
                     f"{t} Thigh": f"{t} Calf", f"{t} Calf": f"{t} Foot", f"{t} Foot": f"{t} Toe0", f"{t} Toe0": None})
    for mf, bf in (("Thumb", "0"), ("Index", "1"), ("Middle", "2"), ("Ring", "3"), ("Pinky", "4")):
        SRC_NEXT.update({f"{s}Hand{mf}1": f"{s}Hand{mf}2", f"{s}Hand{mf}2": f"{s}Hand{mf}3", f"{s}Hand{mf}3": f"{s}Hand{mf}4"})
        TGT_NEXT.update({f"{t} Finger{bf}": f"{t} Finger{bf}1", f"{t} Finger{bf}1": f"{t} Finger{bf}2", f"{t} Finger{bf}2": None})
ARMLIKE = ("Shoulder", "Arm", "Hand", "Clavicle", "Finger", "Forearm", "ForeArm")


def rot3(m):
    return m.to_3x3().normalized()


def frame(d, side):
    d = d.normalized(); s = (side - d * side.dot(d)).normalized(); return Matrix((d, s, d.cross(s))).transposed()


def rest_frames(arm, names, nxt, prefix, up_name, left, fwd):
    W = arm.matrix_world; out = {}; last = {}
    for n in names:
        bone = arm.data.bones[prefix + n]
        h = W @ bone.head_local
        c = nxt.get(n)
        if c and (prefix + c) in arm.data.bones:
            d = (W @ arm.data.bones[prefix + c].head_local) - h
        elif n == up_name:
            d = Vector((0, 0, 1))
        else:   # chain end: keep the parent's direction
            d = last.get(bone.parent.name if bone.parent else "", Vector((0, 0, 1)))
        last[bone.name] = d
        out[n] = frame(d, fwd if any(k in n for k in ARMLIKE) else left)
    return out


def retarget(arm, fbx_path, src_start=1, seconds=6.0, fps=24, step=1):
    sc = bpy.context.scene
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=fbx_path)
    new = [o for o in bpy.data.objects if o not in before]
    src = next(o for o in new if o.type == "ARMATURE")
    for o in new:
        if o is not src: bpy.data.objects.remove(o)
    act = src.animation_data.action
    src_fps = 30.0
    pairs = [(a, b) for a, b in PAIRS if (M + a) in src.data.bones and (B + b) in arm.data.bones]
    # body axes at rest
    def axes(a, lthigh, rthigh, hips, neck):
        W = a.matrix_world
        left = (W @ a.data.bones[lthigh].head_local) - (W @ a.data.bones[rthigh].head_local); left.normalize()
        up = (W @ a.data.bones[neck].head_local) - (W @ a.data.bones[hips].head_local); up.normalize()
        return left, up.cross(left).normalized()
    sl, sf = axes(src, M + "LeftUpLeg", M + "RightUpLeg", M + "Hips", M + "Neck")
    tl, tf = axes(arm, B + "L Thigh", B + "R Thigh", B + "Pelvis", B + "Neck")
    Fs = rest_frames(src, [a for a, _ in pairs], SRC_NEXT, M, "Head", sl, sf)
    Ft = rest_frames(arm, [b for _, b in pairs], TGT_NEXT, B, "Head", tl, tf)
    Bs = {a: rot3(src.matrix_world @ src.data.bones[M + a].matrix_local) for a, _ in pairs}
    Bt = {b: rot3(arm.matrix_world @ arm.data.bones[B + b].matrix_local) for _, b in pairs}
    corr = {b: Fs[a] @ Ft[b].inverted() for a, b in pairs}
    # leg length ratio for hips movement
    def leg(a, th, ca, ft):
        W = a.matrix_world; bb = a.data.bones
        return ((W @ bb[ca].head_local) - (W @ bb[th].head_local)).length + ((W @ bb[ft].head_local) - (W @ bb[ca].head_local)).length
    ratio = leg(arm, B + "L Thigh", B + "L Calf", B + "L Foot") / leg(src, M + "LeftUpLeg", M + "LeftLeg", M + "LeftFoot")
    s_hip0 = src.matrix_world @ src.data.bones[M + "Hips"].head_local
    t_hip0 = arm.matrix_world @ arm.data.bones[B + "Pelvis"].head_local
    # parents first
    depth = lambda b: 0 if b.parent is None else 1 + depth(b.parent)
    order = sorted(pairs, key=lambda p: depth(arm.data.bones[B + p[1]]))
    PB = arm.pose.bones
    for _, b in pairs: PB[B + b].rotation_mode = "QUATERNION"
    Rarm = rot3(arm.matrix_world); Rarm_i = Rarm.inverted(); Wi = arm.matrix_world.inverted()
    nframes = int(seconds * fps)
    for f in range(1, nframes + 1, step):
        sf_ = src_start + (f - 1) * src_fps / fps
        src.animation_data.action = act
        sc.frame_set(int(sf_), subframe=sf_ - int(sf_))
        S = {a: rot3(src.matrix_world @ src.pose.bones[M + a].matrix) for a, _ in pairs}
        s_hip = src.matrix_world @ src.pose.bones[M + "Hips"].head
        for a, b in order:
            delta_s = S[a] @ Bs[a].inverted()
            Pt = delta_s @ corr[b] @ Bt[b]          # carry the Mixamo bone's turn onto the Biped bone
            pb = PB[B + b]
            bpy.context.view_layer.update()
            cur = pb.matrix.copy()
            loc = cur.translation
            if b == "Pelvis":
                loc = Wi @ (t_hip0 + (s_hip - s_hip0) * ratio)
            pb.matrix = Matrix.LocRotScale(loc, (Rarm_i @ Pt).to_quaternion(), cur.to_scale())
        bpy.context.view_layer.update()
        for _, b in pairs:
            PB[B + b].keyframe_insert("rotation_quaternion", frame=f)
        PB[B + "Pelvis"].keyframe_insert("location", frame=f)
    bpy.data.objects.remove(src)
    sc.frame_set(1)
    return nframes
