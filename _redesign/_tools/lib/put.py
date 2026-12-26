# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Puts the worlds in place in this repo: remix/ and the pieces its pages use. The front page, the blog and every other
page stay as they are. It neither commits nor pushes.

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
