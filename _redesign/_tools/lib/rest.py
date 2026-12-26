# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Take worlds out of the rotation, and put them back.

    worlds rest <name> [...]
    worlds wake <name> [...]

A resting world keeps its folder and its own address; visitors just don't get it any more. This edits looks.yml, beside
the site's other words, where a # in front of a line means that the world rests.
"""
import re

from . import repo

HEAD = """# The worlds that visitors can get, one to a line. A # in front of a line rests that world.
"""


def rewrite(names, rests):
    on, off = repo.rotation()
    path = repo.content() + "/looks.yml"
    try:
        lines = repo.read(path).splitlines()
    except FileNotFoundError:
        lines = HEAD.splitlines() + [f"- {n}" for n in on]
    for n in names:
        line = f"# - {n}" if rests else f"- {n}"
        at = [i for i, old in enumerate(lines) if re.fullmatch(rf"#?\s*-\s*{re.escape(n)}\s*", old)]
        if at:
            lines[at[0]] = line
        else:
            lines.append(line)
    repo.write(path, "\n".join(lines) + "\n")
    return path


def run(args, rests):
    if not args:
        repo.stop(__doc__.strip())
    names = repo.pick(args)
    on, off = repo.rotation()
    if rests and not set(on) - set(names):
        repo.stop("Then there would be no world left for visitors, so nothing was changed.")
    path = rewrite(names, rests)
    on, off = repo.rotation()
    now = ("rests" if rests else "is back") if len(names) == 1 else ("rest" if rests else "are back")
    print(f"{', '.join(names)} {now}. {len(on)} worlds in the rotation, {len(off)} resting.")
    print(f"Changed: {path.replace(repo.ROOT + '/', '')}. " + ("Commit and push it to make it so." if "/content/" in path else "It counts from the next `worlds put`."))
    return 0
