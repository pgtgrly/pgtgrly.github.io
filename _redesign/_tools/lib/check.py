# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Finds faults in worlds, and says what to do about them.

    worlds check                  every world (this takes a while)
    worlds check cola newyork     these two
    worlds check --changed        the worlds you touched since the last push; a change in _base or _kit means all of them
    worlds check cola --quick     only what can be read, and every stop on a desktop and a phone
    worlds check --read           only what can be read, for every world: a minute or two
    worlds check site             the pages that belong to no world: /remix/ and its lists, the blog, the sitemap, llms.txt

    --at-once 3    how many worlds to open at the same time

Set WORLDS_SHOTS to a folder to keep the phone and desktop pictures from the contrast checks.

It looks at the real site, built in a temporary folder, with today's words and with other words and long lists. It checks:
links, files, words typed into the code, Pranav's words and the scene's, the picture for shared links, the icons, search data, telemetry,
the line that says whose it all is, email addresses, dashes and forgotten test output; then, in a browser, a scene that is hidden, text that is cut off, covered, small or faint at ten sizes,
at twelve scroll positions on a phone, the first paint with scripts delayed, tap boxes and swipes from nine places per stop, the page
without a script, without 3D and with less movement, the keyboard, every button, the apps, errors and requests to other
sites. A world that says `light: true` is counted as well: see `worlds help count`. Slow worlds are not faults: that is what `worlds time` is for.
"""
import hashlib
import os
import re
import sys
import time

from . import browser, build, counting, leftovers, read, repo, serve, shared, table, variants

QUICK, READ, CHANGED, AT_ONCE = "--quick", "--read", "--changed", "--at-once"
SITE = "site"  # what the pages that belong to no world are called here


def options(args):
    """Splits what was typed into the worlds, whether the shared pages come too, the flags, and how many at once."""
    names, flags, at_once = [], set(), max(1, min(4, (os.cpu_count() or 2) // 3))
    todo = list(args)
    while todo:
        a = todo.pop(0)
        if a == AT_ONCE:
            at_once = int(todo.pop(0)) if todo and todo[0].isdigit() else repo.stop("--at-once needs a number after it")
        elif a in (QUICK, READ, CHANGED):
            flags.add(a)
        elif a.startswith("-"):
            repo.stop(f"There is no {a} here. Try: worlds help check")
        else:
            names.append(a)
    if CHANGED in flags:
        worlds, with_site = repo.changed()
        if not worlds and not with_site:
            print("Nothing has changed since the last push.")
            sys.exit(0)
        return worlds, with_site, flags, at_once
    with_site = SITE in names or not names
    worlds = [n for n in names if n != SITE]
    return repo.pick(worlds) if worlds or not names else [], with_site, flags, at_once


def print_of(name):
    """A short fingerprint of a world's files, to tell later whether it changed after it was checked."""
    sum_ = hashlib.sha1()
    for f in sorted(repo.files(f"{repo.SRC}/{name}")):
        with open(f"{repo.SRC}/{name}/{f}", "rb") as file:
            sum_.update(f.encode() + file.read())
    return sum_.hexdigest()[:10]


def tell(name, faults, seconds=None):
    """Prints one world's faults, the same kind together."""
    took = f" ({seconds} s)" if seconds else ""
    if not faults:
        print(f"✓ {name}{took}")
        return
    print(f"✗ {name}: {table.count(len(faults), 'fault')}{took}")
    kinds = dict.fromkeys(kind for kind, _, _ in faults)
    for kind in kinds:
        mine = [(where, what) for k, where, what in faults if k == kind]
        most = 200 if os.environ.get("EVERY") else 8
        for where, what in mine[:most]:
            print(f"    {kind}: {what}" + (f"  [{where}]" if where else ""))
        if len(mine) > most:
            print(f"    {kind}: and {len(mine) - most} more like these")


def by_reading(names, with_site, now, many):
    find = leftovers.Finder(repo.content())
    out = {n: [(kind, "", what) for kind, what in read.world(n, now, many, find)] for n in names}
    return ({SITE: shared.faults(now)} if with_site else {}) | out


def copy_for_phone():
    """Use the same lines the visitor gets, even after a change of job or a new post."""
    folder = repo.content()
    site = dict(leftovers.values(f"{folder}/site.yml"))
    files = list(variants.word_files(folder))
    files += [f"{repo.posts()}/{f}" for f in repo.files(repo.posts())]
    keys = {"name", "bio", "job", "work", "talking", "title", "short", "line", "event", "about", "intro", "when"}
    copy = {v for path in files for k, v in leftovers.values(path) if k in keys}
    # Contact names are inline mappings. Keep the two shared exits out of
    # this list so a persistent menu cannot hide a gap in a long page.
    links = re.findall(r"(?m)^\s*- \{ name: ([^,]+), url: [\"']?https?://", repo.read(f"{folder}/site.yml"))
    copy.update(name.strip(" \"'") for name in links)
    return {"bio": site["bio"], "lines": sorted(copy)}


def by_looking(names, faults, quick, at_once, now, many):
    """Opens the worlds in a browser. Each one is printed as soon as it is done."""
    sites = {"now": now}
    if names and not quick:
        sites |= {"many": many, "few": build.site(names, "few"), "none": build.site(names, "none")}
    servers = {kind: serve.start(site) for kind, site in sites.items()}
    left = set(faults)
    warnings = {name: [] for name in names}

    def hear(line):
        name = line["world"]
        if line.get("done"):
            left.discard(name)
            tell(name, faults[name], line["seconds"])
            for kind, where, what in warnings.get(name, ()):
                print(f"    warning, {kind}: {what}  [{where}]")
            if name != SITE and not os.environ.get("ROUNDS"):
                keep(name, faults[name], quick)
        elif line.get("warning"):
            warnings[name].append((line["kind"], line["where"], line["what"]))
        elif "opened" in line:
            if not quick:
                print(f"    {name}: opened after {line['opened'] / 1000:.1f} s on a phone, with its scripts held back for 4")
        elif "broke" in line:
            print(f"? {name}: the browser stopped twice, so it was not looked at to the end ({line['broke']})")
            if faults[name]:
                tell(name, faults[name])
        elif "took" in line:
            print(f"    {name}: {line['took']} took {line['s']} s")
        else:
            faults[name].append((line["kind"], line["where"], line["what"]))

    job = {"names": names, "shared": SITE in faults, "quick": quick, "atOnce": at_once, "post": a_post(now), "sites": {k: s.url for k, s in servers.items()}}
    job["copy"] = copy_for_phone()
    job |= {"light": [n for n in names if counting.lit(n)], "still": [n for n in names if counting.still(n)], "limits": repo.budgets()["light"]}
    if os.environ.get("ROUNDS"):  # for working on the checks themselves: only some of them, with their times
        job |= {"rounds": os.environ["ROUNDS"].split(","), "slow": True}
    went_well = browser.run("look.mjs", job, hear)
    if left or not went_well:
        print(f"Not looked at to the end: {', '.join(sorted(left)) or 'everything'}. When the computer is short of memory, use --at-once 1.")
        return False
    return True


def a_post(site):
    """The address of one blog post, to see it in each world's clothes."""
    posts = [f for f in repo.files(site + "/remix/blog") if re.match(r"\d{4}/.*index\.html$", f)]
    return "/remix/blog/" + max(posts).removesuffix("index.html") if posts else "/remix/blog/"


def keep(name, faults, quick):
    done = repo.results("checks")
    done[name] = {"on": repo.today(), "faults": len(faults), "of": print_of(name)} | ({"quick": True} if quick else {})
    repo.keep("checks", done)


def run(args):
    names, with_site, flags, at_once = options(args)
    start = time.time()
    some = names or repo.worlds()[:1]  # the shared pages need a site to stand in
    now, many = build.site(some), build.site(some, "many")
    faults = by_reading(names, with_site, now, many)
    whole = True
    if READ in flags:
        for name, found in faults.items():
            if found or len(faults) < 12:
                tell(name, found)
    else:
        sys.stdout.flush()
        whole = by_looking(names, faults, QUICK in flags, at_once, now, many)
    return sum_up(faults, whole, time.time() - start)


def sum_up(faults, whole, seconds):
    bad = [n for n in faults if faults[n]]
    named = ", ".join(bad[:12]) + (" ..." if len(bad) > 12 else "")
    looked = "Shared pages" if set(faults) == {SITE} else table.count(len(faults) - (SITE in faults), "world") + (" and the shared pages" if SITE in faults else "")
    print(f"\n{looked} in {seconds / 60:.1f} minutes: " + (f"faults in {len(bad)} ({named})." if bad else "no faults." if whole else "no faults so far, but not everything was looked at."))
    return 1 if bad or not whole else 0
