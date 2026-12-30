# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Keeps the styles of a world's loader to the loader.

A loader stands in the page itself, in front of a whole world with its own .lamp and its own @keyframes flicker. Here every rule in
_includes/loader.html gets #first-view in front of it, and every animation a name that nothing else has."""
import re


def blocks(css):
    """(what stands before the brace, what stands inside), one after the other."""
    at = 0
    while (start := css.find("{", at)) >= 0:
        depth, end = 1, start + 1
        while depth:
            depth += {"{": 1, "}": -1}.get(css[end], 0)
            end += 1
        yield css[at:start].strip(), css[start + 1 : end - 1].strip()
        at = end


def parts(selector):
    """a, b:is(c, d) is two selectors, not three."""
    depth, out = 0, [""]
    for c in selector:
        depth += {"(": 1, ")": -1}.get(c, 0)
        if c == "," and not depth:
            out.append("")
        else:
            out[-1] += c
    return [p.strip() for p in out]


def scoped(css, names=None):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    names = names or set(re.findall(r"@keyframes\s+([\w-]+)", css))
    out = []
    for head, body in blocks(css):
        if head.startswith("@keyframes"):
            out.append(f"@keyframes l-{head.split()[1]}{{{re.sub(r'\s+', ' ', body)}}}")
        elif head.startswith(("@media", "@supports")):
            out.append(f"{head}{{{scoped(body, names)}}}")
        else:
            mine = ",".join(p if p.startswith(("#first-view", "html")) else "#first-view " + p for p in parts(head))
            rename = lambda m: re.sub(rf"(?<![\w-])({'|'.join(names)})(?![\w-])", r"l-\1", m[0]) if names else m[0]
            out.append(f"{mine}{{{re.sub(r'animation(?:-name)?:[^;]*', rename, re.sub(r'\s+', ' ', body))}}}")
    return "\n".join(out)


def loader(html):
    return re.sub(r"(<style>)(.*?)(</style>)", lambda m: m[1] + scoped(m[2]) + m[3], html, flags=re.S)
