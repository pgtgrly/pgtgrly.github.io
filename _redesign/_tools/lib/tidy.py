# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Clears the trial builds that the other commands leave in the temporary folder, and says how much room that gives back.

    worlds tidy          clear them
    worlds tidy --show   only say what is there

Nothing in the repo changes. The next command that needs a build makes it again. A build that another `worlds` command is
still using stays.
"""
import os
import shutil

from . import build, table


def size(top):
    """What a folder takes, in bytes. A link takes next to nothing."""
    return sum(os.lstat(os.path.join(d, f)).st_size for d, _, files in os.walk(top) for f in files)


def builds():
    """The folders that build.py and shrink.py made: each has a made-from file in it. Nothing else is ever touched."""
    names = sorted(os.listdir(build.WORK)) if os.path.isdir(build.WORK) else []
    return [n for n in names if os.path.isfile(f"{build.WORK}/{n}/made-from")]


def run(args):
    found = [(n, size(f"{build.WORK}/{n}"), build.hold(n, alone=True)) for n in builds()]
    if not found:
        print("There is nothing to clear.")
        return 0
    table.show(("build", "takes", ""), [(n, table.kb(takes), "" if free else "in use, so it stays") for n, takes, free in found], right=("takes",))
    can_go = [(n, takes) for n, takes, free in found if free]
    freed = table.kb(sum(takes for _, takes in can_go))
    if "--show" in args:
        print(f"\n{freed} can go, in {build.WORK}")
        return 0
    print(flush=True)
    for name, _ in can_go:
        shutil.rmtree(f"{build.WORK}/{name}")
    print(f"{freed} cleared, in {build.WORK}")
    return 0
