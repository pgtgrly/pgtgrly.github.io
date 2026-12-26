# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Plain tables for a terminal."""


def show(head, rows, right=()):
    """Prints rows under a head. `right` names the columns to line up on the right, for numbers."""
    rows = [[str(c) for c in row] for row in rows]
    wide = [max(len(r[i]) for r in [head, *rows]) for i in range(len(head))]
    for n, row in enumerate([head, *rows]):
        cells = [c.rjust(w) if h in right else c.ljust(w) for c, w, h in zip(row, wide, head)]
        print("  ".join(cells).rstrip())
        if n == 0:
            print("  ".join("-" * w for w in wide))


def kb(n):
    return f"{n / 1000:.0f} kB" if n < 1e6 else f"{n / 1e6:.1f} MB"


def count(n, one, many=None):
    return f"{n} {one if n == 1 else many or one + 's'}"
