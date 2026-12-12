# Cast for the Blender cold-open test: YOU, a tired young man in a blue hoodie, and ZARA, his little sister in a
# mustard hoodie with two hair puffs. Both brown-skinned, built with the engine's char.Char.
import char as ch
import cz

SKIN_YOU = '#8a5636'
SKIN_ZARA = '#9a6142'


def _puffs(color):
    def build(c):
        R = c.R
        m = cz.toon(c.name + '_puffm', color)
        for sx in (-1, 1):
            cz.sphere(f'{c.name}_puff{sx}', R * 0.42, (sx * R * 0.60, R * 0.40, R * 0.80), m, ol=0.005, parent=c.head, segs=32, rings=16)
    return build


def you():
    return ch.Char('you', shirt='#2f5d8a', skin=SKIN_YOU, shoe='#e9e4da',
                   hair=ch.hair_cap('#15100c', front=0.66, sides=0.14, back=-0.45, thick=0.02),
                   face_style={'character': 'you', 'brow_w': 1.15})


def zara():
    return ch.Char('zara', shirt='#e8a33a', skin=SKIN_ZARA, scale=0.88, shoe='#c0392b',
                   hair=ch.hair_cap('#1a120c', front=0.70, sides=0.10, back=-0.55, thick=0.02),
                   extras=_puffs('#1a120c'),
                   face_style={'character': 'zara', 'brow_w': 0.9})
