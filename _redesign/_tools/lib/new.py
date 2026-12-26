# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Makes a new world that already runs, ready to be changed into something of its own.

    worlds new mill                  in 3D, with the tools in _kit
    worlds new mill --flat           drawn on a flat canvas
    worlds new mill --like library   starts as a copy of another world, icon and all

It has all five stops, Pranav's words from the data, Botch and Fetch with the word game, all the studio's apps, sound, a
typeface, telemetry, a page that works without 3D and without a script, a share picture and an icon. The files say what to
change first. `worlds check` finds one fault in it: every world draws PG in its own way for its icon. What makes a world good is in
_redesign/MAKING.md.
"""
import os
import re
import shutil

from . import repo

START = f"{repo.TOOLS}/start"
SCRIPT = {"3d": "kit/start.js", "flat": "scene.js"}


def pair():
    """The number of a word pair that no world has yet, and the words."""
    folder, pairs = repo.content() + "/_apps", []
    for f in sorted(os.listdir(folder)):
        pairs += re.findall(r"(?m)^\s*- \[(\w+), (\w+)\]", repo.read(f"{folder}/{f}"))
    taken = {int(repo.look(n).get("pair", 0)) for n in repo.worlds()}
    free = next((i for i in range(len(pairs)) if i not in taken), 0)
    return free, pairs[free] if pairs else ("", "")


def name_of(args):
    """The one name that was typed, and the flags."""
    like = None
    if "--like" in args:
        i = args.index("--like")
        like = repo.pick(args[i + 1 : i + 2])[0] if args[i + 1 : i + 2] else repo.stop("--like needs the name of a world after it")
        args = args[:i] + args[i + 2 :]
    flat = "--flat" in args
    rest = [a for a in args if a != "--flat"]
    if len(rest) != 1 or rest[0].startswith("-"):
        repo.stop(__doc__.strip())
    name = rest[0]
    if not re.fullmatch(r"[a-z][a-z0-9]{2,20}", name):
        repo.stop("A name is one word in small letters, such as mill or nighttrain. It becomes part of the address.")
    if os.path.exists(f"{repo.SRC}/{name}"):
        repo.stop(f"There is already a world called {name}.")
    return name, flat, like


def fill(folder, words):
    """Puts the title, the pair and the script's address where the templates leave room for them."""
    for f in ("_data/look.yml", "index.html"):
        text = repo.read(f"{folder}/{f}")
        for mark, value in words.items():
            text = text.replace(mark, value)
        repo.write(f"{folder}/{f}", text)


def from_start(name, kind):
    folder, (number, _) = f"{repo.SRC}/{name}", pair()
    for part in ("both", kind):
        shutil.copytree(f"{START}/{part}", folder, dirs_exist_ok=True)
    script = f'<script type="module" src="/assets/site/{SCRIPT[kind]}"></script>'
    fill(folder, {"%TITLE%": name.capitalize(), "%PAIR%": str(number), "SCENE": script})


def from_world(name, like):
    folder, (number, _) = f"{repo.SRC}/{name}", pair()
    shutil.copytree(f"{repo.SRC}/{like}", folder)
    text = repo.read(f"{folder}/_data/look.yml")
    text = re.sub(r"(?m)^title: .*", f'title: "{name.capitalize()}"', text)
    text = re.sub(r"(?m)^pair: *\d+", f"pair: {number}", text)
    repo.write(f"{folder}/_data/look.yml", text)


def run(args):
    name, flat, like = name_of(list(args))
    _, words = pair()
    if like:
        from_world(name, like)
    else:
        from_start(name, "flat" if flat else "3d")
    repo.look.cache_clear()
    print(f"Made _redesign/{name}/" + (f", a copy of {like}" if like else "") + (f". Its word pair is {' and '.join(words)}." if words[0] else "."))
    first = "index.html, _data/look.yml and assets/site/scene.js" if like else f"the files in _redesign/{name}/ (each says at the top what to change first)"
    print(f"Its icon is still {f'the one of {like}' if like else 'the one that new worlds start with'}, and that has to change: draw PG in this world's own way in assets/site/icon.svg, then run `worlds icon {name}`.")
    print(f"Next: run `_redesign/_tools/worlds see {name}`, change {first}, and when it looks right run `worlds picture {name}` and `worlds check {name}`.")
    return 0
