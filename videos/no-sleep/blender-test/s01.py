# S01 NIGHT ROAD, the whole cold open (0.0-28.5 s). The car sits at the origin and the road slides past.
# The black "One second. Two. Three." beat (10.5-13.7 s) is not rendered here: it is black with digits, made in post.
import os, sys, math

F0, F1 = 1, 856

# shot starts (s) from the narration words
T_HANDS, T_SIS, T_SLEPT, T_FINE, T_ROAD, T_BLACK = 1.36, 2.75, 5.45, 7.35, 9.05, 10.5
T_WAKE, T_SWERVE, T_TITLE, T_WRONG, T_SISTER, T_END = 13.7, 16.0, 17.65, 19.7, 24.0, 28.5


def build(ctx):
    cz, cam = ctx.cz, ctx.cam
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import common, cast

    def drift(t):     # the swerve: the road slides 1.1 m sideways after the horn and eases back
        if t < T_WAKE: return 0.0
        k = (t - T_WAKE)
        return 1.1 * math.exp(-k / 1.4) * math.sin(min(k, 0.6) / 0.6 * math.pi / 2)

    cz.setup(F1, world='#0a0f1e', world_strength=0.55)
    common.car(F0, F1)
    common.night_road(F0, F1, drift)

    # ---- YOU, driving (+X seat). Hands at ten and two on the wheel (torso frame).
    y = cast.you()
    y.place(-1, 0.38, 0.37, 0)
    y.set(-1, dur=0.01, hL=(0.14, -0.41, 0.36), hR=(-0.14, -0.41, 0.36))
    import bpy; bpy.context.view_layer.update()
    y.sit(-1, dur=0.01, feet_y=-0.40, feet_z=0.42)
    y.face(-1, 'sleepy'); y.set(-1, dur=0.01, hpitch=-3)
    y.face(T_FINE + 0.7, 'smile', big=False)                 # "...fine."
    y.face(T_ROAD + 0.4, 'asleep')                           # eyes close as the road disappears
    y.face(T_WAKE, 'shocked'); y.set(T_WAKE, dur=0.12, lean=-6, hpitch=6)
    y.set(T_WAKE, dur=0.12, hL=(0.15, -0.38, 0.40), hR=(-0.15, -0.38, 0.40))
    y.face(T_SWERVE + 0.6, 'scared', big=False); y.set(T_SWERVE + 0.4, dur=0.6, lean=0, hpitch=0)
    y.face(T_WRONG, 'worried', big=False)
    y.face(22.0, 'thinking', big=False)
    y.blink(3.2); y.blink(6.4); y.blink(7.2); y.blink(18.6); y.blink(21.3); y.blink(23.4)
    y.bake(F0, F1)

    # ---- ZARA, asleep in the passenger seat (-X), head tipped toward the window, hands in her lap
    z = cast.zara()
    z.place(-1, -0.38, 0.37, 0)
    z.set(-1, dur=0.01, hL=(0.09, -0.2, 0.05), hR=(-0.09, -0.2, 0.05), hroll=13, hpitch=-6)
    bpy.context.view_layer.update()
    z.sit(-1, dur=0.01, feet_y=-0.38, feet_z=0.42)
    z.face(-1, 'asleep')
    z.set(T_WAKE + 0.2, dur=0.5, hroll=8, hpitch=-3)        # the horn stirs her, she stays asleep
    z.face(25.70, 'calm'); z.set(25.6, dur=0.5, hroll=0, hpitch=0, hyaw=-10)   # "...proves it": her eyes open
    z.face(26.6, 'knowing', big=False); z.look(26.6, 0.35, 0.05)
    z.bake(F0, F1)

    # ---- camera (lens numbers: vertical sensor fit, so a landscape frame reads about 1.8x wider than the mm says)
    c = cam.Cam(lens=40, fstop=2.8)
    yh = (y.head, (0, 0, 0)); zh = (z.head, (0, 0, 0))
    # A: "Three a.m." - outside, low and ahead, the car coming at us under the lamps
    c.frame(0.0, (2.6, -6.0, 0.8), (0.2, 0.0, 1.0), lens=34, fstop=4.0, focus=(0.0, -1.5, 0.9), fly=0, creep=0.0012)
    # B: "Your hands are on the wheel." - through the driver window, hands and the glowing clock
    c.frame(T_HANDS, (0.55, -0.95, 1.18), (0.38, -0.02, 1.12), lens=40, fstop=2.8, focus=(0.38, 0.0, 1.12), fly=0, creep=0.0015)
    # C: "Your little sister is asleep..." - through the passenger window, Zara asleep, lamp light sweeping
    c.frame(T_SIS, (-1.55, -0.55, 1.36), (-0.38, 0.40, 1.24), lens=44, fstop=2.8, focus=zh, fly=0, creep=0.0016)
    # D: "You haven't slept in forty-eight hours." - your tired face through the windscreen
    c.frame(T_SLEPT, (0.52, -1.35, 1.48), (0.38, 0.40, 1.40), lens=52, fstop=2.8, focus=yh, fly=0, creep=0.0018)
    # E: "And you feel... fine." - the two of them, front
    c.frame(T_FINE, (0.0, -2.7, 1.52), (0.0, 0.40, 1.28), lens=40, fstop=4.0, focus=(0.0, 0.40, 1.35), fly=0, creep=0.0012)
    # F: "Then the road disappears." - over your shoulder, the road rushing in, pushing forward (fade to black in post)
    c.frame(T_ROAD, (0.0, 1.25, 1.60), (0.30, -14.0, 0.9), lens=34, fstop=5.6, focus=(0.3, -8, 0.6), fly=0, creep=0.0)
    c.frame(T_BLACK, (0.0, 0.95, 1.58), (0.30, -14.0, 0.9), lens=40, fly=int((T_BLACK - T_ROAD) * 30), creep=0.0)
    # H: the horn - your face, eyes wide (jolt)
    c.frame(T_WAKE, (0.48, -1.25, 1.50), (0.38, 0.40, 1.42), lens=50, fstop=2.8, focus=yh, fly=0, creep=0.0015)
    c.jolt(T_WAKE, amp=0.05, frames=12)
    # H2: high and behind - the car swerving back into its lane, Zara still asleep
    c.frame(T_SWERVE, (-3.6, 7.5, 4.6), (0.4, -5.0, 0.4), lens=30, fstop=8.0, focus=(0, 0, 1.0), fly=0, creep=0.0008)
    # I: "So what if you could never sleep again?" - pulling back and up, the car small in the dark (title in post)
    c.frame(T_TITLE, (1.2, 4.5, 2.0), (0.6, -6.0, 0.9), lens=32, fstop=8.0, focus=(0, 0, 1.0), fly=0, creep=0.0)
    c.frame(T_WRONG, (2.0, 15.0, 6.2), (0.6, -6.0, 0.5), lens=32, fly=int((T_WRONG - T_TITLE) * 30), creep=0.0)
    # J: "Before this is over..." - side close on you through the driver window, a slow push
    c.frame(T_WRONG, (0.95, -1.35, 1.50), (0.38, 0.40, 1.42), lens=46, fstop=2.8, focus=yh, fly=0, creep=0.0)
    c.frame(T_SISTER, (0.80, -1.00, 1.47), (0.38, 0.40, 1.42), lens=50, fly=int((T_SISTER - T_WRONG) * 30), creep=0.0)
    # K: "...and your sister will be the one who proves it." - Zara close, her eyes open
    c.frame(T_SISTER, (-0.50, -1.30, 1.40), (-0.38, 0.42, 1.30), lens=50, fstop=2.8, focus=zh, fly=0, creep=0.0)
    c.frame(T_END, (-0.46, -0.95, 1.38), (-0.38, 0.42, 1.30), lens=54, fly=int((T_END - T_SISTER) * 30), creep=0.0)
    c.bake(F0, F1)
    return F0, F1
