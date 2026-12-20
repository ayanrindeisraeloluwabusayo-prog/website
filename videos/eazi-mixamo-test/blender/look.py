"""Light, sky, haze and render settings for the Lagos street (EEVEE, warm late-afternoon sun)."""
import bpy, math

def setup(res=(720, 1280), samples=48):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.fps = 24; ee = sc.eevee
    ee.taa_render_samples = samples; ee.use_gtao = True; ee.gtao_distance = 1.2; ee.gtao_factor = 1.1
    ee.use_bloom = True; ee.bloom_intensity = 0.04; ee.bloom_threshold = 1.2
    ee.use_ssr = False; ee.use_soft_shadows = True; ee.shadow_cube_size = "1024"; ee.shadow_cascade_size = "4096"
    ee.use_volumetric_lights = True; ee.volumetric_start = 1; ee.volumetric_end = 120; ee.volumetric_tile_size = "8"
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Punchy" if False else "None"
    sc.view_settings.exposure = 0.0
    try: sc.view_settings.look = "AgX - Punchy"
    except Exception: pass
    # sky: warm horizon to deep blue, soft clouds
    w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links
    bg = nt.nodes["Background"]; tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (1.0, 0.8, 0.58, 1); e[1].position = 0.35; e[1].color = (0.18, 0.42, 0.9, 1)
    L.new(sep.outputs["Z"], ramp.inputs[0])
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.6, 1.6, 5.0); L.new(tc.outputs["Generated"], mp.inputs[0])
    cn = nt.nodes.new("ShaderNodeTexNoise"); cn.inputs["Scale"].default_value = 2.2; cn.inputs["Detail"].default_value = 8; cn.inputs["Roughness"].default_value = 0.62
    L.new(mp.outputs[0], cn.inputs["Vector"])
    cm = nt.nodes.new("ShaderNodeMapRange"); cm.inputs[1].default_value = 0.5; cm.inputs[2].default_value = 0.72; L.new(cn.outputs["Fac"], cm.inputs[0])
    hz = nt.nodes.new("ShaderNodeMapRange"); hz.inputs[1].default_value = 0.02; hz.inputs[2].default_value = 0.12; L.new(sep.outputs["Z"], hz.inputs[0])
    cl = nt.nodes.new("ShaderNodeMath"); cl.operation = "MULTIPLY"; L.new(cm.outputs[0], cl.inputs[0]); L.new(hz.outputs[0], cl.inputs[1])
    mx0 = nt.nodes.new("ShaderNodeMix"); mx0.data_type = "RGBA"; L.new(cl.outputs[0], mx0.inputs["Factor"]); L.new(ramp.outputs[0], mx0.inputs[6])
    mx0.inputs[7].default_value = (1.0, 0.95, 0.88, 1); L.new(mx0.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.1
    sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 5.0; sun.color = (1, 0.85, 0.66); sun.angle = math.radians(2.0)
    sun.shadow_cascade_max_distance = 60; sun.shadow_cascade_count = 4
    so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(42), 0, math.radians(-150))
    fill = bpy.data.lights.new("skyfill", "SUN"); fill.energy = 0.45; fill.color = (0.8, 0.86, 1.0); fill.use_shadow = False
    fo = bpy.data.objects.new("skyfill", fill); sc.collection.objects.link(fo); fo.rotation_euler = (math.radians(-35), 0, math.radians(60))
    # distance haze in the compositor (mist pass), kept off the sky
    vl = sc.view_layers[0]; vl.use_pass_mist = True; vl.use_pass_z = True
    sc.world.mist_settings.start = 10; sc.world.mist_settings.depth = 85; sc.world.mist_settings.falloff = "QUADRATIC"
    sc.use_nodes = True; ct = sc.node_tree; ct.nodes.clear(); CL = ct.links
    rl = ct.nodes.new("CompositorNodeRLayers"); comp = ct.nodes.new("CompositorNodeComposite")
    lt = ct.nodes.new("CompositorNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = 1000; CL.new(rl.outputs["Depth"], lt.inputs[0])
    mul = ct.nodes.new("CompositorNodeMath"); mul.operation = "MULTIPLY"; CL.new(rl.outputs["Mist"], mul.inputs[0]); CL.new(lt.outputs[0], mul.inputs[1])
    mul2 = ct.nodes.new("CompositorNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = 0.5; CL.new(mul.outputs[0], mul2.inputs[0])
    mx = ct.nodes.new("CompositorNodeMixRGB"); mx.inputs[2].default_value = (0.95, 0.84, 0.7, 1)
    CL.new(mul2.outputs[0], mx.inputs[0]); CL.new(rl.outputs["Image"], mx.inputs[1])
    lens = ct.nodes.new("CompositorNodeLensdist"); lens.inputs["Dispersion"].default_value = 0.006; CL.new(mx.outputs[0], lens.inputs["Image"])
    CL.new(lens.outputs[0], comp.inputs[0])
    return sc

def camera(name, loc, target, lens=28, dof=None, fstop=2.8):
    cam = bpy.data.cameras.new(name); cam.lens = lens; cam.sensor_width = 36
    o = bpy.data.objects.new(name, cam); bpy.context.scene.collection.objects.link(o); o.location = loc
    tgt = bpy.data.objects.new(name + "_tgt", None); bpy.context.scene.collection.objects.link(tgt); tgt.location = target
    c = o.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
    if dof:
        cam.dof.use_dof = True; cam.dof.focus_object = dof; cam.dof.aperture_fstop = fstop
    return o, tgt
