"""Paints the scenery of each level from the ripped sheets into public/sprites/maps.

Run from the project root, after build_sprites.py:  python3 scripts/build_maps.py [town ...]
Everything that never changes is painted here. The game adds what moves or varies:
people, badges, items, caves, pads, machines' signs, arrows, and the houses in Saffron.
Which tiles can be walked on is up to the `map` in src/levels, so change both together.
"""
import multiprocessing
import os
import sys
from kit import (BACKDROPS, CLEAR, GRASS, SPRITES, atlas, box, building, canvas, colours, cut, fill, flowers, forest, hedge, lawn,
                 lift, paving, pokemon, put, road, trim, ungrid, walk, water, write)

GYM = lambda: building('cerulean', 456, 296, 112, 80)
CENTER = lambda: building('celadon', 736, 160, 80, 72, (770, 240, 40, 30))
PURPLE_HOUSE = lambda: building('fiveIsland', 184, 80, 80, 56)
FOUNTAIN = lambda: lift(cut('celadon', 194, 340, 44, 48))


def pallet():
    """Pallet Town: a seaside village round a small green, with a secret in each corner."""
    w, h = 24, 19
    cv = lawn(w, h)
    cove = box(-1, 15, 14, 2)
    sea = box(-1, 17, w + 2, 3) | box(13, 16, 12, 1)
    water(cv, sea | box(-1, 16, 14, 1))
    lanes = box(11, 2, 2, 13) | box(3, 6, 15, 1) | box(3, 6, 1, 8) | box(3, 13, 16, 1)
    road(cv, lanes | cove, 'sand', also=sea | box(11, 1, 2, 1), edge=True)
    fill(cv, ungrid('tileset', 69, 460, 1, 1), 0, 16, 12, 1)    # the surf
    put(cv, ungrid('tileset', 35, 477, 1, 1), 12, 16)
    for col, x in ((6, 184), (7, 216)):
        fill(cv, cut('fiveIsland', x, 232), col, 16, 1, 2)      # the jetty
    for block in ((0, 0, 5, 1), (14, 0, 5, 1), (0, 2, 1, 6), (22, 2, 1, 7)):
        forest(cv, *block)
    for c, r in ((10, 0), (10, 1), (13, 0), (13, 1), (0, 14), (1, 14)):
        put(cv, atlas('bush'), c, r)
    for c, r in box(11, 0, 2, 2) | box(18, 2, 4, 1):
        put(cv, atlas('tallgrass'), c, r)
    on = lambda img, col, ground: put(cv, img, col, ground + 1, 0, -len(img))
    on(trim(ungrid('buildings', 17, 154, 5, 5)), 2, 5)
    on(trim(ungrid('buildings', 119, 171, 5, 4)), 16, 5)
    # The lab's roof is on the sheet in two parts, and the top one is two tiles wider
    top = ungrid('buildings', 442, 578, 8, 2)[:24]
    on(trim([row[:16] + row[32:96] + row[112:] for row in top]) + ungrid('buildings', 459, 697, 6, 5), 14, 12)
    on(lift(ungrid('tileset', 239, 1, 3, 4), GRASS | {(56, 168, 152)}), 6, 11)
    flowers(cv, [(5, 8), (9, 8), (5, 12), (9, 12), (8, 4), (9, 4), (21, 10), (21, 11)])
    thing = lambda i: cut('people', 9 + 17 * i, 2522, 16, 16, BACKDROPS)
    for i, c, r in ((10, 10, 7), (9, 13, 3), (3, 7, 2), (8, 21, 14)):    # two signs, the empty ball, the rival's plan
        put(cv, thing(i), c, r)
    put(cv, atlas('grass'), 21, 2)
    put(cv, pokemon(9, 1), 21, 2)
    put(cv, atlas('tallgrass')[12:], 21, 2, 0, 12)              # Mew is standing in it
    put(cv, pokemon(6, 6), 4, 15)
    put(cv, pokemon(6, 2), 8, 17)
    rock = {(48, 96, 176), (64, 120, 184), (72, 120, 216), (72, 144, 216)}
    put(cv, lift(ungrid('tileset', 171, 239, 2, 2), rock), 19, 17)
    return cv


def pewter():
    """Pewter City: Brock's front yard, with the museum's shuttle and a Kabuto among the rocks."""
    cv = lawn(16, 13)
    road(cv, walk((4, 10), 'R3 U2') + walk((4, 10), 'U2'), 'sand')
    put(cv, lift(cut('pewter', 200, 216, 112, 80), GRASS | {(115, 205, 164), (65, 180, 139), (24, 164, 106)}), 4, 3)
    sand = {(197, 189, 139), (164, 139, 115), (131, 106, 82), (172, 172, 172), (205, 205, 197)}
    put(cv, lift(cut('pewter', 872, 624, 32, 24), sand | {(148, 148, 156)}), 5, 8, 0, 4)
    for x in (1, 13):
        for y in (1, 3):
            put(cv, atlas('bigPine'), x, y)
    put(cv, atlas('gymSign'), 3, 6)
    posts = {(238, 246, 238), (189, 197, 205), (98, 98, 74), (123, 123, 123)}
    near_post = lambda i: i <= 5 or 21 <= i <= 26 or i >= 41
    shuttle = [[c if 2 <= j <= 28 or (c[:3] in posts and near_post(i)) else CLEAR for i, c in enumerate(row)]
               for j, row in enumerate(cut('pewter', 688, 752, 48, 31))]
    put(cv, shuttle, 12, 7, 0, 8)
    for x in (8, 10, 14):
        put(cv, lift(cut('pewter', 864, 594, 15, 14), sand), x, 11, 0, 1)
    put(cv, pokemon(7, 8), 12, 11)
    flowers(cv, [(8, 9)])
    return cv


def cerulean():
    """Cerulean City: two streets facing each other over a river that steps down across the map."""
    w, h = 28, 23
    cv = lawn(w, h)
    top = lambda c: 9 if c < 5 else 10 if c < 12 else 11 if c < 20 else 12
    bottom = lambda c: 11 if c < 4 else 12 if c < 10 else 13 if c < 18 else 14
    water(cv, {(c, r) for c in range(-1, w + 1) for r in range(top(c), bottom(c) + 1)})
    road(cv, box(6, 3, 3, 3) | set(walk((7, 4), 'D3 R6')) | box(7, 7, 18, 2), 'sand')
    road(cv, box(6, 15, 3, 3) | set(walk((3, 16), 'R4')) | box(3, 16, 2, 8) | box(3, 19, 22, 2), 'sand')
    for block in ((0, 0, 14, 1), (0, 2, 1, 3), (26, 2, 1, 5), (0, 14, 1, 4), (26, 16, 1, 3), (0, 22, 1, 1), (6, 22, 11, 1)):
        forest(cv, *block)
    put(cv, GYM(), 10, 2)
    house = building('cerulean', 136, 160, 112, 56, (400, 230, 60, 20))
    put(cv, [[CLEAR if y < 4 and (x < 8 or x > 103) else c for x, c in enumerate(r)] for y, r in enumerate(house)], 18, 3, 0, 8)
    put(cv, building('cerulean', 344, 424, 240, 64), 10, 15)     # the town's own terrace: house, Mart, house
    for x, y in ((7, 16), (7, 4)):
        for dx in (-1, 1):
            put(cv, atlas('rock'), x + dx, y - 1)
    flowers(cv, [(10, 9), (11, 9), (15, 9), (16, 9), (6, 18), (8, 18)])
    put(cv, pokemon(6, 2), 15, 12)
    put(cv, pokemon(4, 0), 18, 9)
    put(cv, pokemon(1, 2), 5, 14)
    return cv


def vermilion():
    """Vermilion Harbor: one stone street comes down to the quay, passes the S.S. Anne and turns up to the gym."""
    w, h = 28, 21
    cv = lawn(w, h)
    piers = box(3, 13, 2, 4) | box(21, 13, 2, 4)
    stone = box(3, 0, 2, 11) | box(21, 7, 2, 4) | box(3, 11, 20, 2) | {(7, 10), (17, 10)} | piers
    shore = lambda c: 15 if c < 1 else 14 if c < 3 else 13 if c < 23 else 14 if c < 26 else 16
    sea = {(c, r) for c in range(-1, w + 1) for r in range(shore(c), h + 1)} - piers
    water(cv, sea)
    foam = {(74, 123, 222), (74, 148, 222)}
    for x, y, sx, sy in ((1, 17, 600, 104), (1, 19, 456, 104), (26, 17, 456, 104), (26, 19, 600, 104)):
        put(cv, cut('ssAnne', sx - 16, sy - 16, 32, 32, foam), 0, 0, x * 16 - 8, y * 16 - 8)
    # White rails along the sea, kerb stones along the lawn, and a gap for the gangway
    kerb = lambda x, y, kw, kh: lift(cut('vermilion', x, y, kw, kh))
    rails = {(-1, 0): (cut('vermilion', 360, 616, 8, 16), 0, 0), (1, 0): (cut('vermilion', 400, 616, 8, 16), 8, 0),
             (0, 1): (cut('ssAnne', 920, 496, 16, 8), 0, 8)}
    kerbs = {(-1, 0): (kerb(570, 408, 5, 16), 0, 0), (1, 0): (kerb(609, 408, 5, 16), 11, 0),
             (0, -1): (kerb(575, 346, 16, 6), 0, 0), (0, 1): (kerb(575, 346, 16, 6)[::-1], 0, 10)}
    for c, r in stone:
        put(cv, cut('ssAnne', 752, 64), c, r)
    for c, r in sorted(stone, key=lambda p: (p[1], p[0])):
        for d in ((0, -1), (0, 1), (-1, 0), (1, 0)):
            n = (c + d[0], r + d[1])
            if n in stone or not (0 <= n[0] < w and 0 <= n[1] < h):
                continue
            edge = (rails.get(d) if (c, r) != (10, 12) else None) if n in sea else kerbs[d]
            if edge:
                put(cv, edge[0], c, r, *edge[1:])
    for block in ((-1, 0, 2, 1), (5, 0, 12, 1), (5, 2, 6, 1), (0, 2, 1, 6), (26, 2, 1, 7)):
        forest(cv, *block)

    def dry(img):
        """Clears the scraps of sea above an orange roof."""
        roof = lambda c: c[:3] == (123, 123, 131) or c[0] > 180 and c[2] < 60 or c == (189, 106, 57, 255)
        return [[c if j > 3 or roof(c) or i in (0, len(row) - 1) and c[2] < 150 else CLEAR for i, c in enumerate(row)] for j, row in enumerate(img)]
    put(cv, dry(building('vermilion', 136, 80, 80, 64, (140, 145, 40, 30))), 6, 7)
    put(cv, CENTER(), 11, 6, 0, 8)
    put(cv, dry(building('vermilion', 440, 367, 64, 65, (190, 440, 20, 20))), 16, 7)
    put(cv, building('vermilion', 184, 360, 112, 80, (190, 465, 60, 15)), 18, 2)
    flowers(cv, box(20, 8, 1, 2) | box(23, 8, 1, 2))
    put(cv, atlas('ssAnne'), 9, 13, 0, 4)
    put(cv, cut('ferry', 136, 136), 10, 13)
    put(cv, pokemon(1, 8), 11, 5)
    beacon = lift(cut('vermilion', 332, 536, 24, 48), {(49, 98, 180), (65, 123, 189)} | foam | colours(cut('ssAnne', 560, 64, 60, 20)))
    for x in (3, 21):
        put(cv, beacon, x, 17, 4, 0)
    return cv


def celadon():
    """Celadon City: brick side streets round one pale zigzag, from the flats to Erika's gym."""
    cv = lawn(28, 21)
    route = set(walk((6, 17), 'R4 U2 ' * 4))
    side = set(walk((0, 17), 'R5') + walk((3, 11), 'R11') + walk((14, 8), 'D4') + walk((10, 18), 'D2 R17')) - route
    # Where two streets meet, neither has a fringe
    road(cv, side, 'brick', also=route, edge=True)
    road(cv, route, 'plaza', also=side, edge=True)
    for x in (19, 21, 23, 25):
        put(cv, atlas('bigPine'), x, 1)
    store = lift(cut('celadon', 144, 121, 144, 165))
    put(cv, store[:158] + lift(store[158:], colours(atlas('plaza'))), 1, 0, 0, 10)
    put(cv, building('celadon', 432, 114, 112, 118, (430, 235, 20, 10)), 11, 0, 0, 10)
    put(cv, lift(cut('celadon', 129, 458, 127, 78)), 19, 4, 1, 1)
    put(cv, building('celadon', 576, 448, 64, 72, (420, 480, 40, 40)), 1, 12, 0, 8)
    put(cv, building('celadon', 544, 160, 64, 72), 5, 12, 0, 8)
    for x in (0, 2, 4, 6):
        put(cv, atlas('bigPine'), x, 18)
    put(cv, CENTER(), 22, 15, 0, 8)
    put(cv, FOUNTAIN(), 12, 17, 2, 0)
    pond = lift(cut('celadon', 384, 378, 96, 47))
    across = [*range(32), *(32 + i % 32 for i in range(16)), *range(64, 96)]
    down = [*range(24), *(24 + i % 8 for i in range(16)), *range(24, 47)]
    put(cv, [[pond[y][x] for x in across] for y in down], 16, 16)
    flowers(cv, [(9, 16), (13, 14), (17, 12), (21, 10)])
    put(cv, atlas('snorlax'), 24, 12)
    put(cv, pokemon(9, 5), 8, 19)
    splash = lambda col, y: cut('people', 9 + 17 * col, y, 16, 16, BACKDROPS)
    put(cv, splash(9, 1426), 19, 17)
    put(cv, pokemon(6, 3), 17, 17)
    put(cv, splash(3, 2607), 17, 17, 0, 2)
    put(cv, pokemon(4, 8), 19, 15)
    return cv


def lavender():
    """Lavender Town: one street wraps a memorial garden at the foot of the tower."""
    w = 25
    cv = lawn(w, 23)
    road(cv, box(5, 15, 15, 2) | box(5, 17, 2, 7) | box(18, 17, 2, 7) | box(5, 13, 1, 2) | box(18, 13, 1, 2), 'plaza')
    for block in ((-1, 0, 13, 2), (1, 4, 3, 1), (18, 4, 3, 1), (1, 6, 3, 1), (18, 6, 3, 1), (-1, 4, 1, 10), (24, 4, 1, 10),
                  (1, 19, 2, 2), (20, 19, 2, 2), (7, 19, 1, 2), (16, 19, 1, 2)):
        forest(cv, *block)
    hedge(cv, 9, 22, 7)
    put(cv, ungrid('buildings', 221, 0, 7, 15), 9, 0)
    put(cv, ungrid('buildings', 153, 408, 5, 4), 3, 9)
    put(cv, ungrid('buildings', 680, 119, 5, 4), 17, 9)
    around = GRASS | colours(cut('pillar', 124, 684, 7, 40)) | colours(cut('pillar', 142, 730, 24, 6)) | colours(cut('pillar', 119, 664, 13, 17))
    stone = [[CLEAR if c[1] > c[2] + 8 else c for c in row] for row in lift(cut('pillar', 132, 662, 41, 67), around)]
    put(cv, stone, 0, 0, 12 * 16 + 8 - len(stone[0]) // 2, 21 * 16 + 10 - len(stone))
    flowers(cv, [(c, r) for c in (9, 10, 14, 15) for r in (19, 21)] + [(c, 14) for c in (2, 3, 7, 8, 16, 17, 19, 20)])
    put(cv, pokemon(4, 6), 14, 20)
    return cv


def fuchsia():
    """Fuchsia City: three ponds below the warden's terrace, and Koga's gym at the end of the walk."""
    top, cliff, side = 9, 6, 12
    cv = lawn(27, 16)
    turf = {(115, 205, 164), (65, 180, 139), (139, 222, 189), (164, 230, 197)}
    ground = turf | colours(cut('fiveIsland', 136, 88, 32, 64)) | colours(cut('pillar', 283, 130, 4, 100))
    for r in range(cliff):
        put(cv, lift(cut('pillar', 264, 120 + 16 * r), ground), side, r)
    for c in range(side):
        put(cv, lift(cut('fiveIsland', 264 + 16 * (c % 6), 200), ground), c, cliff)
    put(cv, lift(cut('pillar', 264, 264), ground), side, cliff)
    road(cv, set(walk((2, top), 'D4 R4 U4 R2 D4 R4 U4 R3 D4 R4 U4 R1')) | box(2, 5, 1, 4), 'sand')
    put(cv, cut('fiveIsland', 192, 168), 2, cliff)
    house = lift(cut('fiveIsland', 184, 80, 80, 56), turf)
    put(cv, house, 1, 1, 0, 8)
    for c in (14, 17, 20, 23):
        put(cv, lift(cut('berryForest', 680, 498, 48, 52), turf), c, 0)
    put(cv, building('vermilion', 184, 360, 112, 80, (190, 465, 60, 15)), 17, top - 5)
    ripple = cut('people', 9 + 17 * 6, 2624, 16, 16, BACKDROPS)
    for x, who in zip((2, 8, 15), ((4, 0), (6, 4), (2, 4))):
        for i, sx in enumerate((104, 120, 184)):
            for j, sy in enumerate((536, 552, 568, 616)):
                put(cv, lift(cut('berryForest', sx, sy), turf), x + 1 + i, top + j)
        flowers(cv, [(x + 1, top + 5), (x + 3, top + 5)])
        put(cv, ripple, x + 2, top + 1, 0, 5)
        put(cv, pokemon(*who), x + 2, top + 1)
    for c, r in box(8, 2, 3, 2):
        put(cv, atlas('tallgrass'), c, r)
    put(cv, pokemon(0, 8), 9, 3)
    put(cv, pokemon(6, 8), 7, 5)
    put(cv, pokemon(8, 0), 14, 4)
    put(cv, atlas('gymSign'), 23, top)
    put(cv, house, 21, 11, 0, 8)
    return cv


def saffron():
    """Saffron City: the railing, the gym's row and Silph Co. The game adds the houses along the three streets."""
    w, h = 33, 26
    cv = lawn(w, h)
    paving(cv, box(2, 2, 29, 24))
    paving(cv, box(21, 17, 9, 6), dark=True)
    for y in range(2, h):
        put(cv, cut('saffron', 232, 200), 1, y)
        put(cv, cut('saffron', 856, 296), 31, y)
    for c in range(2, 31):
        put(cv, cut('saffron', 248 + 16 * (c % 4), 168), c, 2)
    put(cv, cut('saffron', 232, 168), 1, 2)
    put(cv, cut('saffron', 856, 248), 31, 2)
    for block in ((0, 0, 17, 1), (-1, 2, 1, 12), (32, 2, 1, 12)):
        forest(cv, *block)
    on = lambda img, col, ground: put(cv, img, col, ground + 1, 0, -len(img))
    on(building('saffron', 472, 281, 144, 239), 21, 17)
    on(trim(atlas('greenWide')), 2, 22)
    on(lift(building('saffron', 696, 153, 112, 79), GRASS | colours(cut('saffron', 620, 140, 70, 18))), 7, 22)
    on(building('saffron', 360, 576, 80, 72), 14, 22)
    put(cv, FOUNTAIN(), 24, 19, 2, 4)
    put(cv, pokemon(1, 7), 21, 21)
    put(cv, pokemon(8, 10), 28, 21)
    forest(cv, 0, 25, 17, 1)
    return cv


def cinnabar():
    """Cinnabar Island: Blaine's quiz inside the Pokemon Lab, along the lab's own blue rug."""
    w, h, mid = 20, 14, 7
    lobby, room1, room2, room3 = 8, 464, 712, 960            # left edge of each lab room on the sheet
    lab = lambda room, c, r, cols=1, rows=1: cut('cinnabar', room + 16 * c, 448 + 16 * r, 16 * cols, 16 * rows)
    cv = canvas(w, h)
    fill(cv, lab(room3, 9, 3), 0, 3, w, h - 4)
    fill(cv, lab(room2, 0, 5), 0, 3, 1, h - 4)
    fill(cv, lab(room3, 2, 0, 1, 3), 0, 0, w, 1)
    put(cv, lab(room1, 0, 0, 1, 3), 0, 0)
    put(cv, lab(room1, 14, 0, 1, 3), w - 1, 0)
    put(cv, lab(lobby, 1, 0, 6, 3), 1, 0)
    put(cv, lab(room3, 3, 0, 11, 3), 7, 0)
    # Each quarter of a runner tile is cut from the rug's edges, mitred where two edges meet
    rug = cut('cinnabar', 530, 498, 108, 76)
    cells = {tile for k in range(3) for moves in ('U2 R5 D2', 'D2 R5 U2') for tile in walk((2 + 5 * k, mid), moves)}
    for c, r in cells:
        for j in range(16):
            for i in range(16):
                right, low = i > 7, j > 7
                a, b = 15 - i if right else i, 15 - j if low else j
                beside, along = (c + (1 if right else -1), r) in cells, (c, r + (1 if low else -1)) in cells
                from_side = rug[34][107 - a if right else a]
                from_end = rug[75 - b if low else b][54]
                corner = rug[75 - b if low else b][107 - a if right else a]
                cv[r * 16 + j][c * 16 + i] = ((from_side if a > b else from_end) if beside and along
                                              else from_end if beside else from_side if along else corner)
    for x in (2, 7, 12):
        put(cv, cut('viridian', 1208, 56), x, mid)
        put(cv, atlas('quizMachine'), x + 1, mid - 1)
    thing = lambda i: cut('people', 9 + 17 * i, 2522, 16, 16, BACKDROPS)
    put(cv, thing(4), 6, mid + 1)
    put(cv, thing(5), 11, mid + 1)
    put(cv, pokemon(7, 4), 16, mid + 1)
    put(cv, lab(room3, 2, 3, 4, 3), 7, 10)
    put(cv, lab(room2, 11, 6, 4, 3)[:40], 13, 10, 0, 8)
    put(cv, cut('cinnabar', 571, 596, 26, 16), 2, 12, -5, 4)
    put(cv, pokemon(7, 8), 16, 3)
    return cv


def viridian():
    """Viridian Gym: Giovanni's stage at the top, and the way there along his carpet and spinning floor."""
    w, h = 23, 18
    cv = canvas(w, h)
    gym = lambda x, y, gw=16, gh=16: cut('viridian', 1032 + x, 24 + y, gw, gh)
    fill(cv, gym(208, 32), 0, 2, w, h - 3)
    fill(cv, gym(208, 0, 16, 32), 0, 0, w, 1)
    deep = lambda part: part[:11] + part[11:19] * 4 + part[20:]
    put(cv, deep(gym(19, 29, 13, 27)), 7, 0, 3, 29)
    put(cv, deep(gym(48, 29, 13, 27)), 15, 0, 0, 29)
    for x in range(8, 15):
        put(cv, deep(gym(32, 29, 16, 27)), x, 0, 0, 29)
    for x in (3, 7, 14, 18):
        put(cv, gym(32, 0), x, 0, 8)
    for x, y in walk((12, 11), 'D2 R4 U2 R3 D2 R2 U5 L10'):
        put(cv, gym(160, 192), x, y)
    for x0, x1, y in ((0, 9, 6), (13, w - 1, 6), (12, 18, 9), (0, w - 1, 14)):
        for x in range(x0, x1 + 1):
            put(cv, gym(80 if x == x0 and x0 else 208 if x == x1 and x1 < w - 1 else 144, 236, 16, 36), x, y, 0, -4)
    down = [a + b for a, b in zip(cut('cinnabar', 530, 520, 8, 16), cut('cinnabar', 630, 520, 8, 16))]
    for x, y in {(3, 11)} | box(5, 9, 3, 1) | box(5, 13, 3, 1) | box(9, 11, 3, 1):
        put(cv, atlas('rug'), x, y)
    for x, y in box(4, 9, 1, 5) | box(8, 9, 1, 5) | box(11, 5, 1, 3):
        put(cv, down, x, y)
    for x, y in ((4, 9), (4, 11), (4, 13), (8, 9), (8, 11), (8, 13), (11, 8)):
        put(cv, gym(176, 32), x, y)
    put(cv, atlas('quizMachine'), 5, 10)
    for x in (10, 12):
        put(cv, atlas('statue'), x, 6)
    plant = lift(cut('hideout', 1616, 76, 16, 28, {(164, 164, 98), (197, 197, 156), (131, 131, 82)}), {(123, 123, 123)})
    for x in (1, 5, 17, 21):
        put(cv, plant, x, 2, 0, 4)
    put(cv, gym(267, 356, 26, 16), 2, 16, -5, 12)
    return cv


TOWNS = (pallet, pewter, cerulean, vermilion, celadon, lavender, fuchsia, saffron, cinnabar, viridian)


def build(name):
    write(f'{SPRITES}maps/{name}.png', globals()[name]())


if __name__ == '__main__':
    os.makedirs(SPRITES + 'maps', exist_ok=True)
    with multiprocessing.Pool(4) as pool:
        pool.map(build, sys.argv[1:] or [town.__name__ for town in TOWNS], chunksize=1)
