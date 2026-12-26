# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""What makes a world heavy, and what can go without changing how it looks.

    worlds shrink                every world, the heaviest first. Nothing changes
    worlds shrink doodles --do   does what is safe for this one, and shows before and after

What it does: moves scripts, styles and fonts that nothing loads to _redesign/_unused/<name>/; cuts typefaces down to
the letters that can be needed; packs the share picture until it fits. Scripts and styles are made smaller by themselves
whenever the site is put together. What it can't do for you: fewer triangles, simpler shaders. `worlds time` tells you
whether you need to.
"""
import gzip
import os
import shutil

from . import browser, build, graph, letters, repo, squeeze, table


def zipped(data):
    return len(gzip.compress(data if isinstance(data, bytes) else data.encode(), 6))


def weigh(name):
    """What a visitor downloads for a world, in parts, zipped. Shared files that this world loads count as well."""
    out = dict.fromkeys(("scripts", "before", "shared", "fonts", "picture", "unused"), 0)
    seen, _ = graph.walk(name)
    mine = f"{repo.SRC}/{name}/"
    for path in seen:
        if path.endswith(".woff2"):
            out["fonts"] += os.path.getsize(path)
        elif path.endswith((".js", ".mjs", ".css")):
            small = squeeze.file(path)
            text = small if small is not None else repo.read(path)
            if path.startswith(mine):
                out["scripts"] += zipped(text)
                out["before"] += zipped(repo.read(path))
            else:
                out["shared"] += zipped(text)
    pic = mine + "assets/site/og.jpg"
    out["picture"] = os.path.getsize(pic) if os.path.exists(pic) else 0
    out["unused"] = sum(os.path.getsize(f"{mine}assets/site/{f}") for f in graph.unused(name))
    return out


def fonts(name):
    """The world's typefaces that carry letters nobody needs: (file, size now, size after, a copy that is cut)."""
    top = f"{repo.SRC}/{name}/assets/site/type"
    if not os.path.isdir(top) or not letters.installed():
        return
    need = letters.used(name)
    for f in sorted(os.listdir(top)):
        if f.endswith(".woff2"):
            path, copy = f"{top}/{f}", f"{build.WORK}/fonts/{name}-{f}"
            spare = letters.has(path) - need
            if not spare:
                continue
            repo.write(f"{build.WORK}/fonts/made-from", "")  # so that `worlds tidy` knows it
            after = letters.cut(path, copy, need)
            if after < os.path.getsize(path) * 0.97:
                yield f, os.path.getsize(path), after, copy


def can_go(name, w, budget):
    """What --do would take away, in a few words."""
    spare = sum(now - after for _, now, after, _ in fonts(name))
    return ", ".join(
        [f"{table.count(len(graph.unused(name)), 'file')} nothing loads"] * bool(w["unused"])
        + [f"{table.kb(spare)} of letters nobody needs"] * bool(spare)
        + ["the picture is too big"] * (w["picture"] > budget["picture"])
    )


def look_at(name, w, budget):
    """What is over budget and needs somebody who decides how the world looks."""
    top = f"{repo.SRC}/{name}/assets/site/type"
    big = [f for f in repo.files(top) if f.endswith(".woff2") and os.path.getsize(f"{top}/{f}") > budget["font"]] if os.path.isdir(top) else []
    return ", ".join([f"{f} is over {table.kb(budget['font'])}" for f in big] + ["many typefaces"] * (w["fonts"] > budget["fonts"]))


def report(names):
    budget = repo.budgets()["files"]
    all_ = {n: weigh(n) for n in names}
    total = lambda w: w["scripts"] + w["shared"] + w["fonts"]
    order = sorted(names, key=lambda n: -total(all_[n]))
    head = ["world", "download", "its scripts", "(as written)", "shared scripts", "typefaces", "share picture", "can go", "look at"]
    rows, todo = [], []
    for n in order:
        w = all_[n]
        sizes = (total(w), w["scripts"], w["before"], w["shared"], w["fonts"], w["picture"])
        rows.append([n, *map(table.kb, sizes), can_go(n, w, budget), look_at(n, w, budget)])
        if rows[-1][-2]:
            todo.append(n)
    table.show(head, rows, right=head[1:7])
    print(f"\n{table.count(len(names), 'world')}, {table.kb(sum(map(total, all_.values())) // len(names))} each on average, zipped. What a page fetches later is not in here; `worlds time` counts it.")
    print(f"Something can go in {', '.join(todo)}. Do it with: worlds shrink <name> --do" if todo else "Nothing can go without changing how a world looks.")


def put_away(name):
    """Moves files that nothing loads out of the world. They are kept, in case one was needed after all."""
    for f in graph.unused(name):
        old, new = f"{repo.SRC}/{name}/assets/site/{f}", f"{repo.SRC}/_unused/{name}/{f}"
        size = os.path.getsize(old)
        os.makedirs(os.path.dirname(new), exist_ok=True)
        shutil.move(old, new)
        print(f"    {f}: nothing loads it. Moved to _redesign/_unused/{name}/ ({table.kb(size)})")


def cut_fonts(name):
    if not letters.installed():
        print("    typefaces: left alone. " + letters.GET)
        return
    for f, now, after, copy in fonts(name):
        shutil.copyfile(copy, f"{repo.SRC}/{name}/assets/site/type/{f}")
        print(f"    {f}: {table.kb(now)} → {table.kb(after)}, only the letters that can be needed")


def pack_picture(name):
    path, most = f"{repo.SRC}/{name}/assets/site/og.jpg", repo.budgets()["files"]["picture"]
    if not os.path.exists(path) or os.path.getsize(path) <= most:
        return
    now = os.path.getsize(path)
    browser.run("pack.mjs", {"path": path, "most": most}, lambda _: None)
    print(f"    og.jpg: {table.kb(now)} → {table.kb(os.path.getsize(path))}")


def run(args):
    names, do = repo.pick([a for a in args if not a.startswith("--")]), "--do" in args
    if set(a for a in args if a.startswith("--")) - {"--do"}:
        repo.stop("Try: worlds help shrink")
    if not do:
        report(names)
        return 0
    for name in names:
        before = weigh(name)
        print(name)
        put_away(name)
        cut_fonts(name)
        pack_picture(name)
        after = weigh(name)
        both = lambda w: w["scripts"] + w["fonts"] + w["picture"] + w["unused"]
        print(f"    {table.kb(both(before))} → {table.kb(both(after))}" if both(before) != both(after) else "    nothing to do")
    print("Now: worlds check " + " ".join(names[:5]) + (" ..." if len(names) > 5 else ""))
    return 0
