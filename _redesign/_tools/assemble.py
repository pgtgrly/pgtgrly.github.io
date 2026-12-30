#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Put every design into the site, under /remix/, where each visit gets a different one.

    _redesign/_tools/assemble.py <folder>        write the whole site there, ready for Jekyll
    _redesign/_tools/assemble.py <folder> a b c  the same, with only these designs
    --link   pictures and typefaces become links to the ones in the repo: for trying things out, never for the real site

The result has one place for words (content/) and one folder per design (remix/worlds/). The front page, the blog, the
app pages and everything else outside /remix/ are ordinary files of the repo: this copies them and changes nothing in them.
"""
import os, re, sys, json, shutil, subprocess
sys.dont_write_bytecode = True
from lib import loader, notice, squeeze
LINK = '--link' in sys.argv; sys.argv = [a for a in sys.argv if a != '--link']
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); SRC = os.path.join(ROOT, '_redesign'); OUT = os.path.abspath(sys.argv[1]); LIVE = os.path.join(SRC, '_live')
HOME, WORLDS, PARTS = '/remix', '/remix/worlds', '/remix/parts' # the page that gives out worlds, a folder for each world, and what they share
names = sys.argv[2:] or sorted(d for d in os.listdir(SRC) if d[0] not in '_.' and os.path.exists(f'{SRC}/{d}/_data/look.yml') and os.path.exists(f'{SRC}/{d}/index.html'))
read = lambda p: open(p, encoding='utf-8').read()
def put(p, s):
    p = os.path.join(OUT, p); assert not os.path.islink(p), p; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
STILL = ('.jpg', '.jpeg', '.png', '.gif', '.webp', '.ico', '.pdf', '.mp4', '.mp3', '.woff', '.woff2', '.ttf', '.otf') # nothing on the way changes these
def bring(a, b):
    os.makedirs(os.path.dirname(b), exist_ok=True); os.symlink(a, b) if LINK and a.endswith(STILL) else shutil.copy2(a, b)
# Jekyll already provides Ruby. Read each world's settings with the same
# YAML parser, paying the interpreter and library startup cost only once.
def read_looks(names):
    paths = [f'{SRC}/{n}/_data/look.yml' for n in names]
    code = 'puts JSON.generate(ARGV.map { |path| YAML.load(File.read(path)) })'
    data = subprocess.run(['ruby', '-ryaml', '-rjson', '-e', code, *paths], capture_output=True, text=True, check=True)
    return json.loads(data.stdout)

# --- words: the designs are written against _data/things.yml; on the site the same words live in content/
def words(s):
    subs = lambda a, b, t: re.sub(a, b, t)
    A = set(re.findall(r'assign (\w+) = site\.data\.things\s*-?%', s)) | {r'site\.data\.things'}; a = '(?:' + '|'.join(sorted(A, key=len, reverse=True)) + ')'
    s = subs(r'(?<![\w.])' + a + r'\.talks', 'talks', s); s = s.replace('site.data.things', 'site.data.site')
    out, i = '', 0 # inside a loop over the talks, and where one talk is picked out, their address is `link`
    for m in re.finditer(r'\{%-?\s*for (\w+) in talks\b.*?%\}', s):
        if m.start() < i: continue
        j, depth = m.end(), 1
        while depth: n = re.compile(r'\{%-?\s*(for|endfor)\b').search(s, j); depth += 1 if n.group(1) == 'for' else -1; j = n.end()
        v = m.group(1); out += s[i:m.end()] + re.sub(r'(?<![\w.])' + v + r'\.url', v + '.link', re.sub(r'(?<![\w.])' + v + r'\.id\b', v + '.slug', s[m.end():j])); i = j
    s = out + s[i:]; one = re.findall(r'assign (\w+) = talks(?:\[\d\]|\.first|\.last| \| where)', s)
    for v in one: s = re.sub(r'(?<![\w.])' + v + r'\.url', v + '.link', s)
    return re.sub(r'talks\[(\d)\]\.url', r'talks[\1].link', s)
FIND = '{%- include remix/content.html -%}'
# the designs link to / and /blog/: here that is the front page of the worlds, and the blog in their clothes. The posts are the same files (see _remix_posts below)
def inside(s): return re.sub(r'(href=")/(blog/)?"', rf'\1{HOME}/\2"', s).replace('site.posts', 'remix_posts')
def parts_of(s): return re.sub(r'\{%(-?) include ([\w-]+\.html)', r'{%\1 include remix/\2', s) # the pieces every design uses are in _includes/remix/

# --- the repo as it is, without the redesigns
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
for f in subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\0'):
    if f and not f.startswith(('_redesign/', 'remix/', '_includes/remix/')) and f != 'content/_remix_posts' and os.path.exists(f'{ROOT}/{f}'): bring(f'{ROOT}/{f}', f'{OUT}/{f}')
# the first time, the words come from _redesign/_content and the posts move in beside them; after that, content/ is what counts
AGAIN = os.path.exists(f'{OUT}/content/site.yml')
if not AGAIN: shutil.copytree(f'{SRC}/_content', f'{OUT}/content'); shutil.move(f'{OUT}/_posts', f'{OUT}/content/_posts')
os.symlink('_posts', f'{OUT}/content/_remix_posts') # every post a second time, in the clothes of a world, at /remix/blog/
assert 'remix_posts:' in read(f'{OUT}/_config.yml'), '_config.yml has to name the collections talks, apps and remix_posts'

# --- what every page shares
B = f'{SRC}/_base'; FOLDERS = ('sound', 'stage', 'toys'); SHARED = ('words', 'speller', 'apps', 'changes', 'marks', 'faces', 'telemetry', 'reader', 'page-turns', 'exits', 'site-menu', 'dwell', 'linking', 'surface', 'visible', 'journey', 'paintbox') # small modules that every design reads from the same place
shared = lambda s: re.sub(rf'/assets/site/({"|".join(SHARED)})\.js', PARTS + r'/\1.js', s).replace('/assets/site/studio-mark.svg', PARTS + '/studio-mark.svg')
piece = lambda f, s: put('_includes/remix/' + f, parts_of(inside(s)))
for f in ('apps.html', 'content.html', 'front.html', 'draw.html', 'direct.html', 'about-data.html'): piece(f, read(f'{LIVE}/{f}'))
for f in ('level.html', 'person.html', 'post-data.html', 'inner-nav.html', 'inner-end.html', 'game.html', 'app.html', 'app-words.html', 'apps-start.html', 'apps-end.html', 'exits.html', 'site-links.html', 'name-first.html'): piece(f, shared(words(read(f'{B}/_includes/{f}'))).replace('site.data.look.', 'page.look.'))
piece('telemetry.html', shared(read(f'{B}/_includes/telemetry.html')))
head = words(read(f'{B}/_includes/site-head.html')); early = re.search(r'\{%- assign early = .*?\{%- endif %\}\n', head, flags=re.S); assert early
head = head.replace(early.group(0), '').replace('site.data.look.', 'page.look.')
head = head.replace('{{ site.url }}/assets/site/og.jpg', "{{ site.url }}{% if page.look %}" + WORLDS + "/{{ page.look.name }}{% else %}" + PARTS + "{% endif %}/og.jpg")
# what each page names as its original: a world and the plain page name the page that gives out worlds, a post in a world's clothes names the ordinary post
here, front_url = "{%- assign here = site.url | append: page.url | replace: 'index.html', '' %}", "assign front_url = site.url | append: '/' %}"; assert here in head and front_url in head and "page.layout == 'post'" in head
head = head.replace(here, here + "{% assign here = here | replace: '" + HOME + "/blog/', '/blog/' %}{% if page.look or page.plain == true %}{% assign here = site.url | append: '" + HOME + "/' %}{% endif %}").replace(front_url, front_url.replace("'/'", f"'{HOME}/'")).replace("page.layout == 'post'", "page.layout == 'remix-post'")
head = head.replace('{{ page.look.og_alt | escape }}', "{% if page.look %}{{ page.look.og_alt | escape }}{% else %}{{ site.data.site.name }}{% endif %}").replace('<meta name="theme-color" content="{{ page.look.theme_color }}">\n', '')
# the little picture in the tab: a world has its own, the plain page and the front page have the site's. A blog page gets its world's from pick.html
icons = re.search(r'(<link rel="[\w-]*icon" [^\n]*\n)+', head).group(0); assert icons.count('/assets/site/icon.') == 3; own, sites = icons.replace('/assets/site/', WORLDS + '/{{ page.look.name }}/'), icons.replace('/assets/site/', HOME + '/')
head = head.replace(icons, "{% if page.look %}" + own + "{% elsif page.plain or page.pick == false or here_is_front %}" + sites + "{% else %}<noscript>" + sites + "</noscript>{% endif %}")
css = '<link rel="stylesheet" href="/assets/site/base.css">\n<link rel="stylesheet" href="/assets/site/site.css">\n'; assert css in head
head = head.replace(css, '''{% if page.look %}<meta name="theme-color" content="{{ page.look.theme_color }}">
{% include pick.html %}
{% assign early = page.look.early %}{% assign hold = page.look.hold %}''' + re.search(r'\{%- if early or hold %\}.*', early.group(0), flags=re.S).group(0).replace('site.data.look.', 'page.look.').replace(r'\/assets\/site\/', r'\/remix\/') + '''<link rel="stylesheet" href="{{ page.look.base | default: '/remix/parts/base.css' }}">
<link rel="stylesheet" href="/remix/worlds/{{ page.look.name }}/site.css">
{% elsif page.plain %}<meta name="theme-color" content="#ff5a1f">
{% if page.plain == true %}{% include pick.html %}{% endif %}<link rel="stylesheet" href="/remix/parts/base.css"><link rel="stylesheet" href="/remix/parts/plain.css">
{% elsif page.pick != false %}{% include pick.html %}
<noscript><link rel="stylesheet" href="/remix/parts/base.css"><link rel="stylesheet" href="/remix/parts/plain.css"></noscript>
{% endif %}'''); head = head.replace('{% include telemetry.html %}', "{% unless here_is_front and page.look == nil and page.plain == nil %}{% include telemetry.html %}{% endunless %}") # the front page hands over to a design, which counts the visit
assert head.count('/assets/site/type/') == 2; head = head.replace('/assets/site/type/', WORLDS + '/{{ page.look.name }}/type/').replace('/assets/site/sound/', PARTS + '/sound/').replace('/assets/site/stage/', PARTS + '/stage/').replace('/assets/site/tune.js', WORLDS + '/{{ page.look.name }}/tune.js'); assert '/assets/site/' not in head, head
piece('site-head.html', FIND + head)
for f, to in (('_layouts/post.html', '_layouts/remix-post.html'), ('blog/index.html', 'remix/blog/index.html'), ('404.html', 'remix/404.html')):
    s = words(read(f'{B}/{f}')); assert '{% include inner-top.html %}' in s and '{% include scene-end.html %}' in s
    s = s.replace('{% include inner-top.html %}', '<script>putLook(0)</script>').replace('{% include scene-end.html %}', '<script>putLook(1)</script>').replace('{% include post-data.html %}', '') # search engines are sent to the ordinary post
    s = s.replace('permalink: /404.html\n', 'permalink: /remix/404.html\n') if f == '404.html' else s.replace('---\n', '---\nsitemap: false\n', 1) if f == 'blog/index.html' else s
    if to == '_layouts/remix-post.html': assert '{{ content }}' in s; s = s.replace('{{ content }}', '{% capture at_me %} at {{ site.email }}{% endcapture %}{{ content | replace: at_me, "" | replace: site.email, "" }}') # Pranav's address stays on his own page of an old post
    put(to, parts_of(inside(s)))
put('remix/index.html', read(f'{LIVE}/index.html'))
for f in ('plain', 'worlds', 'about'): put(f'remix/{f}/index.html', read(f'{LIVE}/{f}.html')) # pages of their own, always in the plain look
had = read(f'{OUT}/llms.txt') if os.path.exists(f'{OUT}/llms.txt') else ''
mine = '\n## Magnet Mob' # what the site already told AI tools about the apps, from this heading on, stays below the new part, also the next time
for f in ('robots.txt', 'llms.txt', 'llms-full.txt'): put(f, read(f'{LIVE}/{f}')) # these are only read by machines, which look for them here
if mine in had: put('llms.txt', read(f'{LIVE}/llms.txt').rstrip('\n') + '\n' + mine + had.split(mine, 1)[1].replace('\n## Optional', '\n## More apps'))
AT = OUT + PARTS; put('remix/parts/plain.css', read(f'{LIVE}/plain.css')); shutil.copy(f'{B}/assets/site/base.css', f'{AT}/base.css')
for f in ('icon.svg', 'icon.png'): shutil.copy(f'{LIVE}/{f}', f'{OUT}{HOME}/{f}')
if os.path.exists(f'{LIVE}/og.jpg'): shutil.copy(f'{LIVE}/og.jpg', f'{AT}/og.jpg')
for f in SHARED: put(f'remix/parts/{f}.js', inside(read(f'{B}/assets/site/{f}.js')))
shutil.copy(f'{B}/assets/site/studio-mark.svg', f'{AT}/studio-mark.svg')
for d in FOLDERS:
    for f in (sorted(os.listdir(f'{B}/assets/site/{d}')) if os.path.isdir(f'{B}/assets/site/{d}') else []): put(f'remix/parts/{d}/{f}', read(f'{B}/assets/site/{d}/{f}'))
if os.path.isdir(f'{B}/assets/site/fonts'): shutil.copytree(f'{B}/assets/site/fonts', f'{AT}/fonts')
KIT = f'{SRC}/_kit/assets/site/kit'; shutil.copytree(KIT, f'{AT}/kit', ignore=shutil.ignore_patterns('start.js')); START = read(f'{KIT}/start.js').replace("'../surface.js'", f"'{PARTS}/surface.js'"); assert "import('../scene.js')" in START

def ink(colour):
    """Black or white, whichever has the higher contrast against the world's opening colour."""
    if not re.fullmatch(r'#[0-9a-fA-F]{6}', colour): return 'var(--ink)'
    def linear(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (linear(int(colour[i:i+2], 16) / 255) for i in (1, 3, 5))
    return '#000' if 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 else '#fff'

def small(a, b): # the picture of a design on the page with all of them
    try: from PIL import Image
    except ImportError: return shutil.copy(a, b) # without Pillow the page is heavier, and still right
    Image.open(a).convert('RGB').resize((480, 252), Image.LANCZOS).save(b, quality=74, optimize=True, progressive=True)

# --- the designs
listed, asks = [], {}
for n, look in zip(names, read_looks(names)):
    D = f'{SRC}/{n}'; kit = look.pop('kit', False); extra = [f[:-4] for f in os.listdir(f'{D}/_data') if f != 'look.yml' and f.endswith('.yml')]
    def path(s, js=False, at=''):
        # Only the books use this layout. Inline the shared import so a title
        # never waits on a second, sequential stylesheet request.
        if at == 'site.css' and '/assets/site/folio.css' in s:
            s = s.replace("@import url('/assets/site/folio.css');", notice.without(read(f'{B}/assets/site/folio.css')))
        s = s.replace('/assets/site/kit/start.js', f'{WORLDS}/{n}/start-kit.js').replace('/assets/site/kit/', PARTS + '/kit/').replace('/assets/site/base.css', PARTS + '/base.css').replace(r'\/assets\/site\/', r'\/remix\/')
        for d in FOLDERS: s = s.replace(f'/assets/site/{d}/', f'{PARTS}/{d}/')
        s = inside(shared(s)).replace('/assets/site/', f'{WORLDS}/{n}/')
        # a script names other files from where it stands itself: only what lies at the top is shared, not a file of the same name in a folder of its own
        def beside(m):
            to = os.path.normpath(os.path.join(os.path.dirname(at), m[2])); top = to.split('/')[0]
            return f"{m[1]}{PARTS}/{to}" if top in ('kit', *FOLDERS) or to in {f + '.js' for f in SHARED} else m[0]
        return re.sub(r"""(['"`])(\.\.?/[\w./-]*)""", beside, s) if js else s
    # Liquid files: words from content/, this design's own files, its own data
    inc = {f for f in os.listdir(f'{D}/_includes')} if os.path.isdir(f'{D}/_includes') else set()
    def liquid(s):
        s = path(words(s), True); s = re.sub(r'\{%(-?) include ([\w.-]+)', lambda m: '{%' + m.group(1) + ' include remix/' + (f'worlds/{n}/' if m.group(2) in inc else '') + m.group(2), s)
        s = s.replace('site.data.look.', 'page.look.')
        for e in extra: s = s.replace('site.data.' + e, 'page.' + e)
        return s
    front = {'layout': None, 'sitemap': False, 'look': {'name': n, 'first_ink': ink(look['theme_color']), **({'loader': f'remix/worlds/{n}/loader.html'} if 'loader.html' in inc else {}), **look}}
    s = read(f'{D}/index.html'); m = re.match(r'---\n(.*?)---\n', s, flags=re.S); more = ''.join(l + '\n' for l in m.group(1).splitlines() if not re.match(r'(layout|description|title):', l)); data = ''
    for e in extra: data += f'{e}:\n' + ''.join('  ' + l + '\n' for l in notice.without(read(f'{D}/_data/{e}.yml')).splitlines())
    put(f'remix/worlds/{n}/index.html', '---\n' + ''.join(f'{k}: {json.dumps(v, ensure_ascii=False)}\n' for k, v in front.items()) + more + data + '---\n' + FIND + liquid(s[m.end():]))
    # the top and the end of its blog pages, which any post can ask for
    parts, kinds = [], (('blog', '/blog/', ''), ('post', '/a-post/', 'post'), ('lost', '/404.html', ''))
    for f in ('inner-top.html', 'inner-end.html'):
        s = read(f'{D}/_includes/{f}') if f in inc else read(f'{B}/_includes/{f}') if f != 'inner-end.html' and os.path.exists(f'{B}/_includes/{f}') else ''
        s = liquid(s).replace("page.url", "include.url").replace("page.layout", "include.layout").replace("{% if page.date %}", "{% if include.layout == 'post' %}")
        s = re.sub(r'\{\{-?\s*(page\.(?:title|date|url|tags|excerpt|description)\b[^}]*?)\s*-?\}\}', lambda m: f'%%{asks.setdefault(m.group(1), len(asks))}%%', s) # what a design wants to know about the post it is on: the post fills it in
        left = [x for x in re.findall(r'(?:\{\{|\{%)[^}]*\bpage\.(\w+)', s) if x not in extra]; assert not left, (n, f, left)
        put(f'_includes/remix/worlds/{n}/{f}', s)
    for f in inc - {'inner-top.html', 'inner-end.html'}: put(f'_includes/remix/worlds/{n}/{f}', (loader.loader if f == 'loader.html' else str)(liquid(read(f'{D}/_includes/{f}'))))
    q = lambda k, x: "{% capture x %}{% include remix/worlds/" + n + '/' + k + " url='" + x[1] + "' layout='" + x[2] + "' %}{% endcapture %}{{ x | jsonify }}"
    put(f'remix/worlds/{n}/blog-pages.js', '---\nlayout: null\n' + data + '---\n' + FIND + 'window.LOOK = ' + json.dumps({'name': n, 'theme': look.get('theme_color', ''), 'early': look.get('early_inner', ''), 'hold': bool(look.get('hold_inner')), 'gl': bool(look.get('gl')), 'type': look.get('type') or []}, ensure_ascii=False)[:-1] + ', parts: {' + ', '.join(f"{x[0]}: [{q('inner-top.html', x)}, {q('inner-end.html', x)}]" for x in kinds) + '} };\n')
    # its own files
    A = f'{D}/assets/site'; own = set()
    for d, _, fs in os.walk(A):
        for f in fs:
            p = os.path.join(d, f); r = os.path.relpath(p, A); own.add(r); assert r not in ('blog-pages.js', 'index.html', 'start-kit.js'), (n, 'has a file with a name this script needs', r)
            if f.endswith(('.js', '.mjs', '.css', '.json', '.svg')) and 'three' not in f: t = read(p); t = re.sub(r'^---\n.*?---\n', lambda m: m[0] + FIND, liquid(t), flags=re.S) if t.startswith('---\n') else t; put(f'remix/worlds/{n}/{r}', path(t, f.endswith(('.js', '.mjs')), r)) # a file that Jekyll fills in needs to find the words too
            else: bring(p, f'{OUT}{WORLDS}/{n}/{r}')
    assert not {f.split('/')[0] for f in own if '/' in f} & {'kit', *FOLDERS}, (n, 'has a folder with the name of a shared one')
    assert not own & {f + '.js' for f in SHARED}, (n, 'has a file with the name of a shared one', own & {f + '.js' for f in SHARED})
    if kit and 'scene.js' in own: put(f'remix/worlds/{n}/start-kit.js', START.replace("import('../scene.js')", f"import('{WORLDS}/{n}/scene.js')"))
    for f in os.listdir(f'{D}/assets') if os.path.isdir(f'{D}/assets') else []: assert f == 'site', (n, 'has files outside assets/site', f)
    if 'og.jpg' in own: small(f'{A}/og.jpg', f'{OUT}{WORLDS}/{n}/small.jpg')
    listed.append(n)
# which of them visitors get: looks.yml, where a # in front of a line means that the world rests (see `worlds rest`)
LOOKS = f'{OUT}/content/looks.yml'; said = read(LOOKS) if os.path.exists(LOOKS) else ''
kept = ''.join(l for l in said.splitlines(True) if not (m := re.fullmatch(r'(?:#\s*)?-\s*([\w-]+)\s*', l)) or m[1] in listed) # a world whose folder is gone is off the list too
if kept != said and not sys.argv[2:]: put('content/looks.yml', kept)
said = kept; lines = ''.join(f'- {n}\n' for n in listed); new = [n for n in listed if not re.search(rf'(?m)^(#\s*)?-\s*{n}\s*$', said)]
if sys.argv[2:]: put('content/looks.yml', lines) # a few asked for by name: only those
elif not said: put('content/looks.yml', '# The worlds that visitors can get, one to a line. A # in front of a line rests that world.\n' + lines)
elif new and not AGAIN: put('content/looks.yml', said + ''.join(f'- {n}\n' for n in new))
elif new: print('Not in content/looks.yml, so nobody gets them yet:', ', '.join(new), ' Put them in with: _redesign/_tools/worlds wake', ' '.join(new))
for top in (OUT + WORLDS, AT): squeeze.folder(top) # smaller scripts and styles: no comments, no spare spaces, every line where it was
light = [n for n, look in zip(names, read_looks(names)) if look.get('light') is True] # they have passed `worlds count`, so a weak phone gets them first
put('_includes/remix/draw.html', read(f'{LIVE}/draw.html').replace('/*LIGHT*/[]', json.dumps(light)))
put('_includes/remix/pick.html', read(f'{LIVE}/pick.html').replace('/*ASKS*/', ', '.join('{{ ' + e + ' | jsonify }}' for e in asks)))
notice.folder(OUT, leave=['content/'] if AGAIN else []) # every page, script and style says whose it is, also the ones made here
if shutil.which('node'): # does every import lead somewhere? A world with a broken one shows only its words
    broken = subprocess.run(['node', '--experimental-vm-modules', '--no-warnings', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib', 'imports.mjs'), OUT, 'remix', '--preload'], capture_output=True, text=True); assert broken.returncode == 0, broken.stdout + broken.stderr
else: print('node is not installed, so the imports between scripts were not checked or preloaded')
print(len(listed), 'designs in', OUT)
