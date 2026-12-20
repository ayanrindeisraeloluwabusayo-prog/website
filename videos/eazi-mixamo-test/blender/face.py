"""Aj's 2D face cards (eyes, brows, mouth) driven per frame: each card's texture is slid to another cell of the face
atlas (Mapping node, constant keys), brows move with shape keys. Cells were read off the atlas sheet."""
import bpy, math, wave, struct
from mathutils import Vector

# (column, row) cells on the atlas
EYE = {"open": (0, 0), "right": (0, 2), "left": (0, 4), "down": (0, 8), "half": (0, 9), "closed": (1, 3), "happy": (1, 2),
       "wide": (2, 8), "lidded": (1, 0), "heavy": (0, 6), "squint": (1, 7)}
MOUTH = {"rest": (1, 0), "smile": (0, 1), "small": (1, 4), "mid": (1, 5), "open": (0, 7), "open2": (1, 7), "wide": (0, 3),
         "grin": (2, 0), "frown": (2, 7), "o": (1, 8), "flat": (0, 0), "smirk": (0, 9), "teeth": (0, 2), "sad": (1, 9)}
STEP = {"eyes": (0.2, 0.1), "mouth": (0.1, 0.1)}

def rig(parts):
    """add a Mapping node to each card material, brow shape keys; returns handles"""
    h = {}
    for key, nm in (("eyes", "Boy01_Eyes_Geo"), ("mouth", "h_Geo"), ("brows", "Boy01_Brows_Geo")):
        m = parts[nm].data.materials[0]; nt = m.node_tree
        uv = nt.nodes.new("ShaderNodeUVMap"); mp = nt.nodes.new("ShaderNodeMapping")
        nt.links.new(uv.outputs[0], mp.inputs[0])
        for n in nt.nodes:
            if n.type == "TEX_IMAGE": nt.links.new(mp.outputs[0], n.inputs["Vector"])
        h[key] = mp
    o = parts["Boy01_Brows_Geo"]; inv = o.matrix_world.to_3x3().inverted()
    o.shape_key_add(name="Basis")
    xs = [ (o.matrix_world @ v.co).x for v in o.data.vertices ]; xmax = max(abs(x) for x in xs)
    for name, fn in (("up", lambda x: 0.011), ("sad", lambda x: 0.012 * (1 - abs(x) / xmax) - 0.004 * abs(x) / xmax),
                     ("angry", lambda x: -0.012 * (1 - abs(x) / xmax) + 0.002)):
        sk = o.shape_key_add(name=name)
        for i, v in enumerate(o.data.vertices):
            sk.data[i].co = v.co + inv @ Vector((0, 0, fn(xs[i])))
    h["brow_keys"] = o.data.shape_keys
    return h

def set_cell(h, part, cell, frame):
    c, r = (EYE if part == "eyes" else MOUTH)[cell]; du, dv = STEP[part]
    mp = h[part]; mp.inputs["Location"].default_value = (c * du, -r * dv, 0)
    mp.inputs["Location"].keyframe_insert("default_value", frame=frame)
    fc = mp.id_data.animation_data.action.fcurves
    for f in fc:
        for k in f.keyframe_points: k.interpolation = "CONSTANT"

def brow(h, name, value, frame):
    kb = h["brow_keys"].key_blocks[name]; kb.value = value; kb.keyframe_insert("value", frame=frame)

def wav_env(path, fps=24):
    w = wave.open(path); n = w.getnframes(); sr = w.getframerate(); ch = w.getnchannels(); sw = w.getsampwidth()
    raw = w.readframes(n); w.close()
    fmt = {2: "h", 4: "i"}[sw]; vals = struct.unpack("<%d%s" % (n * ch, fmt), raw)[::ch]
    step = sr // fps; out = []
    for i in range(0, n, step):
        seg = vals[i:i + step]; out.append((sum(v * v for v in seg) / max(1, len(seg))) ** 0.5)
    m = max(out) or 1; return [v / m for v in out]

def lipsync(h, path, start_frame, end_cell="grin"):
    env = wav_env(path); alt = 0
    for i, e in enumerate(env):
        f = start_frame + i
        if e < 0.08: cell = "rest"
        elif e < 0.25: cell = ("teeth", "mid")[alt % 2]
        elif e < 0.5: cell = ("open2", "mid")[alt % 2]
        else: cell = ("open", "wide", "open2")[alt % 3]
        alt += 1 if i % 2 else 0
        set_cell(h, "mouth", cell, f)
    set_cell(h, "mouth", end_cell, start_frame + len(env))
    return start_frame + len(env)

def blinks(h, frames, base="open"):
    for f in frames:
        set_cell(h, "eyes", "half", f); set_cell(h, "eyes", "closed", f + 1); set_cell(h, "eyes", "half", f + 3); set_cell(h, "eyes", base, f + 4)
