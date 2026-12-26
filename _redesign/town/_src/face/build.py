# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# python3 build.py : the three cuts as letters.json files; makefont.py turns each into a font file
from spacing import make
from road import Road
for name, style, kw, base, space in [('ring-road-400', 'Regular', dict(t=76, h=66), 48, 200), ('ring-road-700', 'Bold', dict(t=120, h=96, k=1.05), 40, 200), ('ring-road-lanes', 'Regular', dict(t=134, h=106, k=.94, line=27), 34, 190)]:
    make(Road(**kw).glyphs(), 'Ring Road Lanes' if 'lanes' in name else 'Ring Road', style, name + '.json', base=base, space=space)
