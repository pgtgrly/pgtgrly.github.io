# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# python3 build.py : the three cuts as letters.json files; makefont.py turns each into a font file
from spacing import make
from wire import Wire
for name, style, kw, base, space in [('eyelet-400', 'Regular', dict(t=70), 78, 250), ('eyelet-700', 'Bold', dict(t=104, wide=1.06), 74, 250), ('eyelet-title', 'Regular', dict(t=42, eye=42), 74, 260)]:
    make(Wire(**kw).glyphs(), 'Eyelet Title' if 'title' in name else 'Eyelet', style, name + '.json', base=base, space=space)
