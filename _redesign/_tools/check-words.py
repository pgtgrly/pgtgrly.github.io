#!/usr/bin/env python3
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Change every line in content/, add a post and a talk, build the site again, and list any design that still says something old.

    _redesign/_tools/check-words.py <assembled folder> [Gemfile]
"""
import os, re, sys, shutil, subprocess, codecs, html, tempfile
W = os.path.abspath(sys.argv[1]); env = {**os.environ, **({'BUNDLE_GEMFILE': os.path.abspath(sys.argv[2])} if len(sys.argv) > 2 else {})}; A = tempfile.mkdtemp(prefix='words-'); O = A + '/_site'
shutil.copytree(W, A, dirs_exist_ok=True, ignore=shutil.ignore_patterns('.jekyll-cache', '_site')); C = A + '/content'
rot = lambda s: ''.join(p if p[:1] == '{' and p[-1:] == '}' else codecs.encode(p, 'rot13') for p in re.split(r'(\{\w+\})', s)) # same length and shape, no word left as it was
KEEP = ('url', 'link', 'store', 'date', 'year', 'featured', 'mark', 'show', 'resume', 'list')
def line(l, inside=''):
    m = re.match(r'^(\s*(?:- )?)(\w+)(:\s+)(.*?)(\s+#.*)?$', l)
    if l.lstrip().startswith('#') or not m: return re.sub(r'(name: )([^,}]+)', lambda k: k.group(1) + rot(k.group(2)), l) if '{ name:' in l else l
    return l if m.group(2) in KEEP else m.group(1) + m.group(2) + m.group(3) + rot(m.group(4)) + (m.group(5) or '')
old = open(C + '/site.yml', encoding='utf-8').read(); facts = set()
for p in [C + '/site.yml'] + [f'{C}/{d}/{f}' for d in ('_talks', '_apps') for f in os.listdir(f'{C}/{d}')]:
    s = open(p, encoding='utf-8').read(); s2 = '\n'.join(line(l) for l in s.split('\n')); open(p, 'w', encoding='utf-8').write(s2)
    hidden = re.search(r'(?m)^show: false', s)
    if not hidden: facts |= {x for x in re.findall(r'"([^"\n]{6,})"', re.sub(r'(?m)^mark:.*', '', s)) if not re.match(r'https?:|/', x)}
open(C + '/_posts/2025-12-20-a-new-post.md', 'w').write('---\ntitle: Zebra umbrella\ndescription: A new one\n---\nHello.\n'); open(C + '/_talks/a-new-talk.md', 'w').write('---\ntitle: Quokka lantern\nshort: Quokka lantern\nevent: SomeConf\nplace: Nowhere\nwhen: December 2025\nyear: 2025\ndate: 2025-12-20\nlink: "https://example.com/quokka"\n---\n')
r = subprocess.run(['bundle', 'exec', 'jekyll', 'build', '-q', '-d', O], cwd=A, env=env, capture_output=True, text=True)
if not os.path.exists(O + '/index.html'): sys.exit('did not build\n' + r.stderr[-1500:])
FACT = re.compile(r'opensearch|software engineer|\baws\b|\biphone|\bipad\b|coming soon|small games|strange consequences|word ?game ?pop|damaged ?cron ?job|ruby ?conf|linkedin|github(?!\.com)|aman kumar|sachet|like to tinker|happy accidents|visit the studio|my next one', re.I); clean = lambda s: html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'https?://[^\s"\'<]+', '', re.sub(r'<script type="application/ld\+json">.*?</script>|<script async.*?</script>', '', s, flags=re.S)))); bad = 0; nop = []; not_ = []
letters = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); posts = letters(' '.join(re.sub(r'\]\([^)]*\)|<[^>]+>', ' ', html.unescape(open(f'{C}/_posts/{f}', encoding='utf-8').read())) for f in os.listdir(C + '/_posts'))) # the test leaves the posts themselves alone, so their own words are not leftovers
def scan(who, t):
    global bad
    for m in list(dict.fromkeys(x.group(0).lower() for x in FACT.finditer(t)))[:6]:
        at = [k.start() for k in FACT.finditer(t) if k.group(0).lower() == m and letters(t[max(0, k.start() - 24):k.end() + 24]) not in posts]
        if not at: continue
        i = at[0]; bad += 1; print(f'  ✗ {who}: still says “{" ".join(t[max(0, i - 30):i + 50].split())}”')
looks = sorted(d for d in os.listdir(O + '/remix/worlds') if os.path.exists(f'{O}/remix/worlds/{d}/index.html'))
for n in looks:
    s = open(f'{O}/remix/worlds/{n}/index.html', encoding='utf-8').read(); scan(n, clean(s) + ' '.join(re.findall(r'(?:alt|aria-label|content|data-[\w-]+)="([^"]*)"', re.sub(r'content="[^"]*https?:[^"]*"', '', s))))
    for f in facts:
        if len(f) > 14 and f in html.unescape(s): bad += 1; print(f'  ✗ {n}: still says “{f[:70]}”')
    if 'Zebra umbrella' not in s: nop.append(n)
    if 'Quokka lantern' not in s: not_.append(n)
    for d, _, fs in os.walk(f'{O}/remix/worlds/{n}'):
        for f in fs:
            if f.endswith('.js') and 'three' not in f: t = open(os.path.join(d, f), encoding='utf-8', errors='ignore').read(); t = re.sub(r'(^|[\s;{}(])//[^\n]*', r'\1', re.sub(r'/\*.*?\*/', '', t, flags=re.S)); scan(f'{n}/{f}', re.sub(r'https?://[^\s"\'`]+', '', t))
for f in ('remix/index.html', 'remix/blog/index.html', 'remix/404.html'): scan(f, clean(open(f'{O}/{f}', encoding='utf-8').read()))
print(f'{len(looks)} designs, with every line of content/ changed: ' + ('all of them changed with it' if not bad else f'{bad} things did not')); print('new post on the front page: ' + ('every design' if not nop else 'all but ' + ', '.join(nop))); print('new talk on the front page: ' + ('every design' if not not_ else 'all but ' + ', '.join(not_)))
shutil.rmtree(A, ignore_errors=True)
