# The set: a red boxy SUV parked at the world origin (front faces -Y, driver on +X) on a two-lane night road.
# The car never moves: the road dashes, the street lamps (each with its own light) and the pine trees slide past it
# toward +Y at SPEED, wrapping round, and the wheels spin. `drift(t)` slides the whole road sideways (the swerve).
import math, random
import bpy
import cz

SPEED = 14.0                     # m/s (about 50 km/h)
LANE_X = 1.9                     # centre line (driver side, right-hand traffic)
ROAD = (-1.85, 5.65)             # road edges in x
WRAP = (-120.0, 40.0)            # scenery lives in this y band and wraps
FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'


def _wrap(y):
    a, b = WRAP; span = b - a
    return a + ((y - a) % span)


def _bake_wrapped(obj, f0, f1, y0, drift):
    """Bake obj.location over the frames; the frame where it wraps holds (CONSTANT) so motion blur never streaks."""
    vals = []
    for f in range(f0, f1 + 1):
        t = (f - 1) / cz.FPS
        vals.append((obj.location.x + drift(t), _wrap(y0 + SPEED * t), obj.location.z))
    cz.bake(obj, 'location', vals, f0)
    act = obj.animation_data.action
    for fc in cz._fcurves(act, obj, 'location'):
        if fc.array_index != 1: continue
        kp = fc.keyframe_points
        for i in range(len(kp) - 1):
            if abs(kp[i + 1].co[1] - kp[i].co[1]) > 20: kp[i].interpolation = 'CONSTANT'
        fc.update()


def road_lamp(name, x, side):
    """A modern road lamp: grey pole, an arm over the road, a glowing head and a warm spot light pointing down."""
    root = cz.empty(name, (x, 0, 0))
    pole = cz.toon('rl_pole', '#5d636b')
    cz.cyl(name + '_pole', 0.07, 6.2, (0, 0, 0), pole, verts=12, ol=0.006, parent=root)
    cz.box(name + '_arm', (1.6, 0.09, 0.09), (side * 0.8, 0, 6.15), pole, bevel=0.01, ol=0.005, parent=root)
    cz.box(name + '_head', (0.6, 0.26, 0.12), (side * 1.55, 0, 6.08), pole, bevel=0.02, ol=0.006, parent=root)
    cz.box(name + '_bulb', (0.5, 0.2, 0.03), (side * 1.55, 0, 6.01), cz.glow('rl_bulb', '#ffcf8a', 7.0), bevel=0.005, ol=0, parent=root)
    L = cz.light(name + '_spot', 'SPOT', (x + side * 1.55, 0, 5.9), rot=(0, 0, 0), color='#ffb866', power=2600, size=0.3, shadow=True)
    L.data.spot_size = math.radians(118); L.data.spot_blend = 0.85
    L.parent = root; L.location = (side * 1.55, 0, 5.9)
    return root


def night_road(f0, f1, drift=lambda t: 0.0):
    rnd = random.Random(7)
    movers = []
    # sky: three panoramas round the car (radius ~120 m) so every camera direction has stars
    for i, (rot, sc) in enumerate(((0, 6.0), (120, 6.15), (240, 6.3))):
        cz.prop('night_sky', f'sky{i}', (0, 0, 0), rot=rot, scale=sc, time='night', moon=(i == 0), seed=4 + i)
    # ground, road, edge lines (static: they look the same everywhere along y)
    gx = cz.empty('ground_root')
    cz.box('grass', (400, 400, 0.1), (0, -60, -0.06), cz.toon('grassm', '#16211a', tex='grain'), bevel=0, ol=0, parent=gx)
    cz.box('road', (ROAD[1] - ROAD[0], 400, 0.02), ((ROAD[0] + ROAD[1]) / 2, -60, 0.0), cz.toon('asphalt', '#2b2c33', tex='grain', tex_strength=0.12), bevel=0, ol=0, parent=gx)
    for i, ex in enumerate((ROAD[0] + 0.18, ROAD[1] - 0.18)):
        cz.box(f'edge{i}', (0.12, 400, 0.01), (ex, -60, 0.016), cz.toon('linew', '#d9d6cc'), bevel=0, ol=0, parent=gx)
    # the swerve slides the static ground too
    cz.bake(gx, 'location', [(drift((f - 1) / cz.FPS), 0, 0) for f in range(f0, f1 + 1)], f0)
    # centre dashes (yellow), 3 m long every 9 m
    dmat = cz.toon('dashm', '#e6b94a')
    n = int((WRAP[1] - WRAP[0]) / 9)
    for i in range(n):
        o = cz.box(f'dash{i}', (0.13, 3.0, 0.012), (LANE_X, 0, 0.017), dmat, bevel=0, ol=0)
        movers.append((o, WRAP[0] + i * 9))
    # street lamps on the passenger (right) side, arm over the road, every 20 m
    n = int((WRAP[1] - WRAP[0]) / 20)
    for i in range(n):
        o = road_lamp(f'lamp{i}', -2.6, +1)
        movers.append((o, WRAP[0] + i * 20 + 6))
    # pine trees both sides, irregular
    y = WRAP[0]
    k = 0
    while y < WRAP[1]:
        for side in (-1, 1):
            x = (-4.6 - rnd.uniform(0, 7)) if side < 0 else (8.2 + rnd.uniform(0, 7))
            o = cz.prop('pine_tree', f'pine{k}', (x, 0, 0), rot=rnd.uniform(0, 360), size=rnd.uniform(1.6, 2.6),
                        foliage=rnd.choice(('#1f3d2c', '#24452f', '#1b3527')), bark='#3b2a20', seed=k)
            movers.append((o, y + rnd.uniform(-3, 3))); k += 1
        y += rnd.uniform(9, 14)
    for o, y0 in movers:
        _bake_wrapped(o, f0, f1, y0, drift)


def car(f0, f1):
    root = cz.prop('ld_suv', 'car', (0, 0, 0), cargo=False)
    R_T = 0.33
    spin = [-(SPEED * (f - 1) / cz.FPS) / R_T for f in range(f0, f1 + 1)]
    for w in ('FL', 'FR', 'RL', 'RR'):
        o = bpy.data.objects.get('car_wheel' + w)
        if o: cz.bake(o, 'rotation_euler', spin, f0, index=0)
    for nm, amp in (('car_dice', 6.0), ('car_tree', 4.0)):
        o = bpy.data.objects.get(nm)
        if o: cz.bake(o, 'rotation_euler', [math.radians(amp * math.sin((f - 1) / cz.FPS * 2.1)) for f in range(f0, f1 + 1)], f0, index=0)
    # no windscreen glass (its glint stripes fogged every face shot); glowing headlight lenses
    g = bpy.data.objects.get('car_glass')
    if g: g.hide_render = True; g.hide_viewport = True
    for sx in (-1, 1):
        cz.cyl(f'headglow{sx}', 0.125, 0.01, (sx * 0.615, -1.522, 0.63), cz.glow('headglowm', '#fff4dc', 6.0), rot=(90, 0, 0), verts=24, ol=0)
    # lights: moon, headlights, the dashboard glow on the faces
    cz.light('moon', 'SUN', (0, 0, 10), color='#9fb6ff', power=0.9, size=2.0, target=None).rotation_euler = (math.radians(55), 0, math.radians(150))
    for sx in (-1, 1):
        h = cz.light(f'head{sx}', 'SPOT', (sx * 0.62, -1.6, 0.66), color='#fff2d6', power=1800, size=0.08, target=(sx * 0.4, -22, 0.0))
        h.data.spot_size = math.radians(48); h.data.spot_blend = 0.5
    cz.light('dash', 'AREA', (0.0, -0.22, 1.12), color='#86cfff', power=14, size=0.9, shadow=False, target=(0, 0.45, 1.45))
    cz.light('cabin_fill', 'AREA', (0.0, -2.2, 2.4), color='#7d8fd8', power=60, size=2.0, shadow=False, target=(0, 0.4, 1.3))
    return root
