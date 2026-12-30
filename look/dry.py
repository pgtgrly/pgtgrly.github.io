# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""A page for each world with only its loader on it, and a picture of the world's opening behind it."""
import os, re, sys, json
site, out = sys.argv[1], sys.argv[2]; names = sys.argv[3:]
sys.path.insert(0, site + '/_redesign/_tools')
from lib import loader
R = site + '/_redesign'
read = lambda p: open(p, encoding='utf-8').read()
notes = lambda s: re.sub(r'\{%-?\s*comment\s*-?%\}.*?\{%-?\s*endcomment\s*-?%\}', '', s, flags=re.S)
def ink(c):
    l = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = (l(int(c[i:i+2], 16) / 255) for i in (1, 3, 5)); return '#000' if .2126 * r + .7152 * g + .0722 * b > .179 else '#fff'
first = notes(read(f'{R}/_base/_includes/name-first.html'))
os.makedirs(out, exist_ok=True)
for n in names:
    look = read(f'{R}/{n}/_data/look.yml'); get = lambda k: (re.search(rf'(?m)^{k}:\s*"?([^"#\n]*#?[0-9a-fA-F]*)"?', look) or [0, ''])[1].strip()
    named = 'name_first: true' in look; own = f'{R}/{n}/_includes/loader.html'
    art = loader.loader(notes(read(own))) if os.path.exists(own) else '<div class="first-mark"><i></i></div>'
    s = first
    s = re.sub(r'\{%-?\s*if site\.data\.look\.loader.*?endif\s*-?%\}', lambda m: art, s, flags=re.S)
    s = re.sub(r'\{%-?\s*if site\.data\.look\.name_first\s*%\}(.*?)\{%\s*endif\s*-?%\}', lambda m: m[1] if named else '', s, flags=re.S)
    s = re.sub(r'\{%\s*unless.*?endunless\s*%\}', '' if named else ' class="bare"', s, flags=re.S)
    s = re.sub(r'\{%\s*if page\.weight.*?endif\s*%\}', '', s); s = re.sub(r'\{%\s*if site\.data\.look\.loading.*?endif\s*%\}', '', s)
    s = s.replace("{% include site-links.html %}", '<a href="#a">Blog</a> <a href="#b">Résumé</a> <a href="#c">Studio</a>').replace('{{ first_person.name | escape }}', 'Pranav Garg').replace('{{ first_person.bio | escape }}', 'I like to tinker, make games, and work on hard engineering problems.')
    colour = get('theme_color'); s = s.replace('{{ site.data.look.theme_color }}', colour).replace("{{ site.data.look.first_ink | default: 'var(--ink)' }}", (get('first_ink') or ink(colour))).replace('/remix/worlds/{{ look }}/icon.svg', f'/w/{n}/assets/site/icon.svg')
    s = re.sub(r'\{%.*?%\}', '', s, flags=re.S); assert '{{' not in s, re.findall(r'\{\{.*?\}\}', s)
    type_ = f'<link rel="stylesheet" href="/w/{n}/assets/site/type/type.css">' if os.path.exists(f'{R}/{n}/assets/site/type/type.css') else ''
    open(f'{out}/{n}.html', 'w', encoding='utf-8').write(f'''<!doctype html><html lang="en" class="js" data-look="{n}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{type_}<link rel="stylesheet" href="/base.css"><link rel="stylesheet" href="/w/{n}/site.css"></head><body class="front"><img src="/behind/{n}.jpg" alt="" style="position:fixed;inset:0;width:100vw;height:100vh;max-width:none;object-fit:cover;object-position:50% 0;z-index:8000"><p class="exits" style="--opening-ink:{ink(colour)}"><a href="#p">Plain page</a><a href="#w">All worlds</a></p>{s}<main style="height:4000px"></main></body></html>''')
