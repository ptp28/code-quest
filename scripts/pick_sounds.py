"""Copies the sounds the game uses from sheets/sounds into public/sounds.

The effects are numbered as in the original game, in hexadecimal: firered_0007.wav
is walking into a wall. The tunes come from the soundtrack.
Run from the project root:  python3 scripts/pick_sounds.py
"""
import glob
import os
import shutil

SOURCE = 'sheets/sounds'
TARGET = 'public/sounds'

EFFECTS = {
    'step': 0x40,      # footsteps on a wooden bridge: the original has none for grass or roads
    'bump': 0x07,
    'cave': 0x09,
    'pad': 0x27,
    'spin': 0x99,
    'machine': 0x02,
    'right': 0x19,
    'mistake': 0x16,   # the buzz of a wrong answer in Blaine's gym
    'unlock': 0x26,
    'select': 0x05,
    'page': 0x66,
}
TUNES = {
    'item': 'Obtained an Item!',
    'gift': 'Obtained a Key Item!',
    'flute': 'Poké Flute',
    'badge': 'Obtained a Badge!',
    'music': 'POKEMON GO WALKING (MAP) Sound Effect Best Sound Effects TV',  # plays in the background
}


def find(ending):
    """The files may sit in folders of their own."""
    return next(iter(glob.glob(os.path.join(SOURCE, '**', '*' + ending), recursive=True)), None)


os.makedirs(TARGET, exist_ok=True)
for name, ending in [(n, '%04X.wav' % i) for n, i in EFFECTS.items()] + [(n, t + '.mp3') for n, t in TUNES.items()]:
    path = find(ending)
    if path:
        shutil.copyfile(path, os.path.join(TARGET, name + ending[-4:]))
    else:
        print('missing:', name, '(a file ending in "%s")' % ending)
