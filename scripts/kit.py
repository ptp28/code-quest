"""Shared tools for cutting the ripped sheets and pasting the pieces together.

Nothing here draws: every pixel is copied from a ripped sheet in sheets/.
"""
import re
import struct
import zlib

SHEETS_FOLDER = 'sheets/'      # the ripped sheets, as downloaded
SPRITES = 'public/sprites/'    # what the game loads
CLEAR = (0, 0, 0, 0)
GRASS = {(112, 200, 160), (64, 176, 136), (160, 224, 192), (136, 216, 184)}
BACKDROPS = {(255, 127, 39), (34, 177, 76), (255, 0, 255)}

_GBA = 'Game Boy Advance - Pokemon FireRed _ LeafGreen - '
_TOWN, _WILD = _GBA + 'Maps (Towns, Buildings, Etc.) - ', _GBA + 'Maps (Caves, Forests, Oceans, Etc.) - '
SHEETS = {
    'celadon': 'Game Boy Advance - Pokemon FireRed LeafGreen - Celadon City',
    **{name: _TOWN + town for name, town in {
        'saffron': 'Saffron City', 'cerulean': 'Cerulean City', 'vermilion': 'Vermilion City', 'pewter': 'Pewter City',
        'cinnabar': 'Cinnabar Island', 'viridian': 'Viridian City', 'fiveIsland': 'Five Island', 'ssAnne': 'S.S. Anne',
        'ferry': 'Seagallop Ferry', 'hideout': 'Rocket Hideout'}.items()},
    'berryForest': _WILD + 'Berry Forest', 'pillar': _WILD + 'Memorial Pillar',
    'people': _GBA + 'Trainers & Non-Playable Characters - Overworld NPCs',
}


def read(path):
    """A PNG as rows of (r, g, b, a)."""
    data = open(path, 'rb').read()
    i, packed = 8, b''
    while i < len(data):
        n, = struct.unpack('>I', data[i:i + 4])
        kind, body = data[i + 4:i + 8], data[i + 8:i + 8 + n]
        i += 12 + n
        if kind == b'IHDR':
            w, h, _, colour = struct.unpack('>IIBB', body[:10])
        if kind == b'IDAT':
            packed += body
    bpp = {2: 3, 6: 4}[colour]
    raw, stride, rows, k = zlib.decompress(packed), w * bpp, [], 0
    above = bytearray(stride)
    for _ in range(h):
        kind, line = raw[k], bytearray(raw[k + 1:k + 1 + stride])
        k += 1 + stride
        if kind:
            for x in range(stride):
                a = line[x - bpp] if x >= bpp else 0
                b = above[x]
                c = above[x - bpp] if x >= bpp else 0
                if kind == 1:
                    guess = a
                elif kind == 2:
                    guess = b
                elif kind == 3:
                    guess = (a + b) // 2
                else:
                    e = a + b - c
                    pa, pb, pc = abs(e - a), abs(e - b), abs(e - c)
                    guess = a if pa <= pb and pa <= pc else b if pb <= pc else c
                line[x] = (line[x] + guess) & 255
        rows.append([tuple(line[x:x + 4]) if bpp == 4 else (*line[x:x + 3], 255) for x in range(0, stride, bpp)])
        above = line
    return rows


def write(path, rows):
    raw = b''.join(b'\0' + b''.join(bytes(c) for c in row) for row in rows)
    chunk = lambda kind, body: struct.pack('>I', len(body)) + kind + body + struct.pack('>I', zlib.crc32(kind + body))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', len(rows[0]), len(rows), 8, 6, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b''))


_open = {}


def sheet(name):
    """A sheet by its short name in SHEETS, or by its file name."""
    if name not in _open:
        folder = SPRITES if name == 'world' else SHEETS_FOLDER  # world.png is one we made ourselves
        _open[name] = read(f'{folder}{SHEETS.get(name, name)}.png')
    return _open[name]


# ── Cutting ──

def cut(name, x, y, w=16, h=16, drop=()):
    """w x h pixels from (x, y). Colours in drop become see-through."""
    return [[CLEAR if c[3] < 128 or c[:3] in drop else c for c in row[x:x + w]] for row in sheet(name)[y:y + h]]


def ungrid(name, x, y, cols, rows, drop=()):
    """Tiles from a sheet that has a 1px gap between them, joined up."""
    lines = []
    for j in range(rows * 16):
        line = []
        for c in range(cols):
            line += cut(name, x + 17 * c, y + j + j // 16, 16, 1, drop)[0]
        lines.append(line)
    return lines


def colours(img):
    return {c[:3] for row in img for c in row}


def lift(img, ground=GRASS):
    """Clears the ground around a building: only where it touches the picture's edge, so the same colours inside stay."""
    h, w = len(img), len(img[0])
    img = [list(row) for row in img]
    todo = [(x, y) for y in range(h) for x in range(w) if x in (0, w - 1) or y in (0, h - 1)]
    while todo:
        x, y = todo.pop()
        if 0 <= x < w and 0 <= y < h and img[y][x][3] and img[y][x][:3] in ground:
            img[y][x] = CLEAR
            todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return img


LAWN = GRASS | {(115, 205, 164), (65, 180, 139), (139, 222, 189), (164, 230, 197), (189, 230, 164)}
PAVING = {(189, 189, 139), (148, 148, 98), (213, 213, 164), (205, 205, 189), (180, 180, 164), (222, 222, 205)}


def building(sheet, x, y, w, h, *ground):
    """A building without the ground around it. ground: (x, y, w, h) samples of anything else that surrounds it."""
    around = LAWN | PAVING
    for area in ground:
        around = around | colours(cut(sheet, *area))
    return lift(cut(sheet, x, y, w, h), around)


def trim(img):
    """Without its empty rows."""
    return [row for row in img if any(c[3] for c in row)]


def stand(img):
    """Adds empty rows on top until it is a whole number of tiles tall, so it stands on the ground."""
    return [[CLEAR] * len(img[0]) for _ in range(-len(img) % 16)] + img


_places = {}


def atlas(name):
    """A piece build_sprites.py has already cut into world.png."""
    if not _places:
        with open('src/sprites/atlas.ts') as f:
            _places.update((k, [int(n) for n in v.split(',')]) for k, v in re.findall(r'(\w+): \[([\d, ]+)\]', f.read()))
    return cut('world', *_places[name])


# ── Pasting ──

def canvas(cols, rows):
    return [[(0, 0, 0, 255)] * (cols * 16) for _ in range(rows * 16)]


def put(cv, img, col, row, dx=0, dy=0):
    """Pastes at a tile, plus an offset in pixels. Whatever falls outside the canvas is left off."""
    x0, y0 = int(col * 16) + dx, int(row * 16) + dy
    for y, line in enumerate(img, y0):
        if 0 <= y < len(cv):
            for x, c in enumerate(line, x0):
                if c[3] and 0 <= x < len(cv[0]):
                    cv[y][x] = c


def fill(cv, img, col, row, cols, rows):
    for r in range(row, row + rows):
        for c in range(col, col + cols):
            put(cv, img, c, r)


def box(col, row, w, h):
    return {(c, r) for c in range(col, col + w) for r in range(row, row + h)}


def walk(start, moves):
    """Every tile of a walk, such as walk((6, 17), 'R4 U2 ' * 4)."""
    x, y = start
    tiles = [start]
    for move in moves.split():
        dx, dy = {'R': (1, 0), 'L': (-1, 0), 'U': (0, -1), 'D': (0, 1)}[move[0]]
        for _ in range(int(move[1:])):
            x, y = x + dx, y + dy
            tiles.append((x, y))
    return tiles


# ── Ground ──

def lawn(cols, rows):
    cv = canvas(cols, rows)
    for y in range(rows):
        for x in range(cols):
            put(cv, atlas('grassTuft' if (x * 7 + y * 11) % 9 == 0 else 'grass'), x, y)
    return cv


def road(cv, cells, style, also=(), edge=False):
    """Paves cells with a grassy fringe. No fringe where it meets the cells in also, or the map's edge if edge is set."""
    cells = set(cells)
    joined = cells | set(also)
    strip, inset = atlas(style), 3 if style == 'sand' else 0
    part = lambda i, x, y, w, h: [r[i * 16 + x:i * 16 + x + w] for r in strip[y:y + h]]
    cols, rows = len(cv[0]) // 16, len(cv) // 16
    open_ = lambda x, y: (x, y) not in joined and not (edge and not (0 <= x < cols and 0 <= y < rows))
    for x, y in cells:
        put(cv, part(0, 0, 0, 16, 16), x, y)
        if open_(x, y - 1): put(cv, part(3, 0, inset, 16, 4), x, y)
        if open_(x, y + 1): put(cv, part(4, 0, 12 - inset, 16, 4), x, y, 0, 12)
        if open_(x - 1, y): put(cv, part(1, inset, 0, 4, 16), x, y)
        if open_(x + 1, y): put(cv, part(2, 12 - inset, 0, 4, 16), x, y, 12, 0)


def paving(cv, cells, dark=False):
    """Saffron's city paving, light or the yellower kind in front of its buildings."""
    for c, r in cells:
        put(cv, cut('saffron', (520 if dark else 248) + 16 * (c % 2), 536 if dark else 560 + 16 * (r % 2)), c, r)


def water(cv, cells):
    """Water with banks wherever it meets anything else. Each quarter of a tile picks the bank that suits its neighbours."""
    cells, tiles = set(cells), atlas('water')
    for x, y in cells:
        for right in (0, 1):
            for low in (0, 1):
                c = 1 if (x + (1 if right else -1), y) in cells else 2 * right
                r = 1 if (x, y + (1 if low else -1)) in cells else 2 * low
                sx, sy = c * 16 + right * 8, r * 16 + low * 8
                put(cv, [line[sx:sx + 8] for line in tiles[sy:sy + 8]], x, y, right * 8, low * 8)


# ── Plants and creatures ──

_tree = []


def forest(cv, col, row, wide, deep):
    """A block of trees, 2 x 2 tiles each; their tips overlap the row behind."""
    if not _tree:
        whole = cut('saffron', 616, 58, 32, 17) + cut('vermilion', 680, 252, 32, 29)
        _tree.extend(lift(whole, GRASS | colours(cut('vermilion', 376, 30, 26, 130)) | colours(cut('saffron', 620, 54, 8, 4))))
    for r in range(deep):
        for c in range(wide):
            put(cv, _tree, col + 2 * c, row + 2 * r - 1, 0, 2)


def flowers(cv, cells):
    for c, r in cells:
        put(cv, atlas('flower'), c, r)


def hedge(cv, col, row, n):
    whole = atlas('hedge')
    for i in range(n):
        x = 0 if i == 0 else 32 if i == n - 1 else 16
        put(cv, [r[x:x + 16] for r in whole], col + i, row)


def pokemon(row, col):
    """A small Pokemon from the people sheet: rows 0-9, columns 0-11."""
    return cut('people', 9 + 17 * col, 2219 + 17 * row, 16, 16, BACKDROPS)
