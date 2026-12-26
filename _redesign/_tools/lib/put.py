# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Puts the whole site in place in this repo: content/, looks/ and the pages that use them. It neither commits nor pushes.

    worlds put

Commit your other changes first. Words are never overwritten: once content/ is there, it is yours. Everything goes live
when it reaches master, not before.
"""
import subprocess

from . import repo


def run(args):
    if args:
        repo.stop(__doc__.strip())
    return subprocess.run([f"{repo.TOOLS}/apply.sh"]).returncode
