# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Counts what worlds ask of a weak phone. It needs no graphics card, because it counts work and not time.

    worlds count                  every world
    worlds count koi gantry       these two
    worlds count --light          the ones that say light: true in look.yml: a weak phone gets these first
    worlds count --show           the last numbers again, without counting

    --at-once 3    how many worlds to open at the same time

One visit for each world, on a small phone at the light level with its processor slowed six times: the first picture, a
rest, straight down in one and a half seconds, a rest, a tap on each stop. A * is over its limit. The limits are in
_tools/budgets.json under light, the numbers are kept in _tools/counts.json. A world may say `light: true` when nothing is.
"""
import os
import re

from . import browser, build, repo, serve, table

HEAD = ["world", "over", "words", "picture", "loading", "scroll", "taps", "script", "programs", "late", "dots", "sent", "copied", "canvas", "rest"]


def lit(name):
    return repo.look(name).get("light") == "true"


def still(name):
    """Says that nothing in it moves by itself, so at rest it must draw nothing."""
    return repo.look(name).get("rests") == "true"


def cells(name, c, limits):
    if c.get("broken"):
        return [name, "?", c["broken"][:40]] + [""] * (len(HEAD) - 3)
    star = lambda text, wrong: f"{text}*" if wrong else str(text)
    sec = lambda ms: "never" if ms is None else f"{ms / 1000:.1f} s"
    return [
        name,
        str(len(c["over"])),
        star(sec(c["words"]), c["words"] is None or c["words"] > limits["words"] * 1000),
        star(sec(c["up"]), c["up"] is None),
        star(f"{c['loading']} ms", c["loading"] > limits["loading"]),
        star(f"{c['scrolling']} ms", c["scrolling"] > limits["scrolling"]),
        star(f"{c['tapping']} ms", c["tapping"] > limits["scrolling"]),
        f"{c['ms']} ms",
        str(c["programs"]),
        star(c["late"], c["late"] > 0),
        star(f"{c['dots']} M", c["dots"] > limits["dots"]),
        star(c["sent"], c["sent"] > 0),
        star(f"{c['copied']} M", c["copied"] > limits["copied"]),
        star(f"{c['memory']} M", c["memory"] > limits["memory"]),
        star(c["rest"], c["rest"] > (0 if still(name) else limits["rest"])),
    ]


def far(c):
    """How far a world is from the limits: how many it is over, then how long it stands still."""
    return (99, 0) if c.get("broken") else (len(c["over"]), c["loading"] + 2 * c["scrolling"])


def show(rows):
    limits = repo.budgets()["light"]
    order = sorted(rows, key=lambda n: far(rows[n]))
    table.show(HEAD, [cells(n, rows[n], limits) for n in order], right=HEAD[1:])
    good = [n for n in order if not rows[n].get("broken") and not rows[n]["over"]]
    print(f"\n{len(good)} of {len(rows)} pass: {', '.join(good) or 'none'}. A * is over its limit: see light in _tools/budgets.json.")


def run(args):
    flags = {a for a in args if a.startswith("--")}
    names = [a for a in args if not a.startswith("--")]
    at_once = max(1, min(4, (os.cpu_count() or 2) - 1))
    if "--at-once" in flags:
        number = args[args.index("--at-once") + 1:][:1]
        if not number or not number[0].isdigit():
            repo.stop("--at-once needs a number after it")
        at_once = int(number[0])
        names.remove(number[0])
    if wrong := flags - {"--light", "--show", "--at-once"}:
        repo.stop(f"There is no {wrong.pop()} here. Try: worlds help count")
    names = repo.pick(names)
    if "--light" in flags:
        names = [n for n in names if lit(n)] or repo.stop("No world says light: true yet.")
    if "--show" in flags:
        kept = repo.results("counts")
        rows = {n: kept[n] for n in names if n in kept}
        show(rows) if rows else print("Nothing has been counted yet.")
        return 0
    limits, rows = repo.budgets()["light"], {}
    server = serve.start(build.site(names))

    def hear(c):
        name = c.pop("world")
        rows[name] = c
        says = "; ".join(c["over"]) or "nothing over"
        print(f"{len(rows):>4} of {len(names)}  {name}: {re.sub(r' [(]at most [^)]*[)]', '', says)[:220]}", flush=True)

    browser.run("counts.mjs", {"site": server.url, "names": names, "atOnce": at_once, "limits": limits, "still": [n for n in names if still(n)]}, hear)
    repo.keep("counts", repo.results("counts") | {n: c | {"on": repo.today()} for n, c in rows.items()})
    if missing := [n for n in names if n not in rows]:
        repo.stop(f"Not counted, because the browser stopped: {', '.join(missing)}. What it said is above.")
    print()
    show(rows)
    return 0 if len(rows) == len(names) and not any(c["over"] for c in rows.values()) else 1
