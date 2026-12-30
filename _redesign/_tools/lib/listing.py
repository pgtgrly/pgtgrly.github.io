# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Every world on one line: its size, when it was checked and timed, and whether it rests.

    worlds list            all of them
    worlds list --todo     only the ones that need something: never checked, changed since, with faults, or over budget
"""
import gzip

from . import check, repo, table, timing


def size(name):
    """What a visitor downloads of this world's own files, zipped. The parts all worlds share are not in it."""
    total = 0
    for f in repo.files(f"{repo.SRC}/{name}/assets"):
        if f.endswith("og.jpg") or f.endswith(".txt"):
            continue
        with open(f"{repo.SRC}/{name}/assets/{f}", "rb") as file:
            data = file.read()
        total += len(data) if f.endswith(".woff2") else len(gzip.compress(data, 5))
    return total


def checked(name, done):
    """When it was checked and what came of it, or an empty text."""
    r = done.get(name)
    if not r:
        return "never", True
    if r["of"] != check.print_of(name):
        return f"{r['on']}, changed since", True
    how = " (quick)" if r.get("quick") else ""
    return (f"{r['on']}, {table.count(r['faults'], 'fault')}{how}", True) if r["faults"] else (f"{r['on']} ✓{how}", bool(how))


def timed(name, kind):
    day, row = timing.last(kind, name)
    if not row:
        return "never", True
    if row.get("broken"):
        return f"{day}, got stuck", True
    late = max(timing.over(row, timing.budget_of(row, kind)).values()) > 1.02
    return f"{day}, {row['fps']} frames/s" + (", over budget" if late else ""), late


def run(args):
    if set(args) - {"--todo"}:
        repo.stop("Try: worlds help list")
    done, (_, off) = repo.results("checks"), repo.rotation()
    rows, asleep = [], 0
    for name in repo.worlds():
        c, c_todo = checked(name, done)
        t, t_todo = timed(name, "desktop")
        p, p_todo = timed(name, "phone")
        asleep += name in off
        if "--todo" in args and not (c_todo or t_todo or p_todo):
            continue
        rows.append([name, repo.look(name).get("title", ""), table.kb(size(name)), c, t, p, "rests" if name in off else ""])
    if rows:
        table.show(["world", "title", "own size", "checked", "timed on a desktop", "timed on a phone", ""], rows, right=["own size"])
    print(f"\n{table.count(len(repo.worlds()), 'world')}, {asleep} resting." + (f" {len(rows)} need something." if "--todo" in args else ""))
    return 0
