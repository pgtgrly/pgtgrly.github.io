# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Takes the picture that shows a world where its address is shared, and on the page of all worlds.

    worlds picture cola

It is the first screen, 1200 by 630. The old picture is replaced; git still has it. If a world needs more time before it
looks its best, say so in _tools/pictures.json: "warm" is how many frames to let it run first, "style" and "js" are
little changes for the picture alone, "still" takes it as somebody sees it who asked for less movement. Then look at og_alt in the world's look.yml: does it still describe the picture?
"""
import json

from . import browser, build, repo, serve, table


def run(args):
    if not args:
        repo.stop(__doc__.strip())
    names = repo.pick(args)
    server = serve.start(build.site(names))
    how = json.loads(repo.read(f"{repo.TOOLS}/pictures.json"))
    paths = {n: f"{repo.SRC}/{n}/assets/site/og.jpg" for n in names}
    taken = []

    def hear(said):
        name = said["name"]
        if said["ok"]:
            taken.append(name)
            print(f"{name}: {paths[name].replace(repo.ROOT + '/', '')}, {table.kb(said['bytes'])}", flush=True)
        else:
            print(f"{name}: did not start within five minutes, so the old picture stays", flush=True)

    worlds = [{"name": n, "to": paths[n], **how.get(n, {})} for n in names]
    browser.run("picture.mjs", {"base": server.url, "most": repo.budgets()["files"]["picture"], "worlds": worlds}, hear)
    if taken:
        print("Look at it. If the old one was better, git brings it back: git checkout -- <the file>")
    return 0 if len(taken) == len(names) else 1
