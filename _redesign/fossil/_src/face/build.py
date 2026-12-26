# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# python3 build.py : the three cuts as letters.json files; makefont.py turns each into a font file
from spacing import make
from bone import Bone
for name, family, style, kw, base, space in [
    ('long-bone-400', 'Long Bone', 'Regular', dict(t=74, h=66, k=1.13, waist=.17), 54, 226),
    ('long-bone-700', 'Long Bone', 'Bold', dict(t=116, h=98, k=1.17, waist=.2), 46, 226),
    ('long-bone-title', 'Long Bone Title', 'Regular', dict(t=134, h=124, k=1.3, waist=.44, knuckles=.68, gap=9), 30, 230)]:
    make(Bone(**kw).glyphs(), family, style, name + '.json', base=base, space=space)
