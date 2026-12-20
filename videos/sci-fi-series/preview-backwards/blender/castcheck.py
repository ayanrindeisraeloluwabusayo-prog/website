import sys; sys.path.insert(0, "/home/user/website/videos/sci-fi-series/preview-backwards/blender")
from lib import *
reset(); eevee(32, 1600, 900)
sc = SC(); sc.world = bpy.data.worlds.new("W"); sc.world.color = (0.05, 0.05, 0.06)
plane("floor", (20, 20), (0, 0, 0), mat("f", (0.3, 0.3, 0.3)))
specs = [("Aj", "Thinking", 60, -1.6), ("Elizabeth", "Drinking", 40, -0.5), ("Kaya", "Drinking", 40, 0.6), ("Remy", "Texting", 30, 1.7)]
for who, an, fr, x in specs:
    a, m = add_char(who, an, fr, (x, 0, 0), 0, "char"); ground(a)
light("k", "AREA", (2, -4, 4), 1500, (1, 0.95, 0.9), 3, aim=(0, 0, 1))
light("r", "AREA", (-3, 3, 3), 600, (0.7, 0.8, 1), 2, aim=(0, 0, 1))
c = camera("c", (0, -6.5, 1.3), (0, 0, 0.9), 35); sc.camera = c
sc.render.filepath = "/tmp/claude-0/s/485158825789/scratchpad/bt/cast.png"; bpy.ops.render.render(write_still=True)
