# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Keeps the styles of a world's loader to the loader.

A loader stands in the page itself, in front of a whole world with its own .lamp and its own @keyframes flicker. Here every rule in
_includes/loader.html gets #first-view in front of it, and every class, id and animation a name that nothing else has: the world may
have a .lamp of its own too, with its own rules."""
import re


SHARED = ("loader", "first-", "name-first", "bare")  # these belong to base.css, which knows the helpers as .l-goes and .l-back


def own(name):
    return name if name.startswith(SHARED) else "l-" + name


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
            head = re.sub(r"\.([a-zA-Z][\w-]*)", lambda m: "." + own(m[1]), head)
            mine = ",".join(p if p.startswith(("#first-view", "html")) else "#first-view " + p for p in parts(head))
            rename = lambda m: re.sub(rf"(?<![\w-])({'|'.join(names)})(?![\w-])", r"l-\1", m[0]) if names else m[0]
            out.append(f"{mine}{{{re.sub(r'animation(?:-name)?:[^;]*', rename, re.sub(r'\s+', ' ', body))}}}")
    return "\n".join(out)


def loader(html):
    """class="lamp" becomes class="l-lamp", in the drawing and in its rules, and so do ids."""
    style = scoped("".join(re.findall(r"<style>(.*?)</style>", html, flags=re.S)))
    drawing = re.sub(r"<style>.*?</style>", "", html, flags=re.S).strip()
    drawing = re.sub(r'(?<=\sclass=")[^"]*', lambda m: " ".join(map(own, m[0].split())), drawing)
    for i in re.findall(r'\sid="([^"]+)"', drawing):
        drawing = re.sub(rf'(\sid="|href="#|url\(#){re.escape(i)}(?=["\)])', rf"\1l-{i}", drawing)
        style = re.sub(rf"url\(#{re.escape(i)}\)", f"url(#l-{i})", style)
    return f"<style>\n{style}\n</style>\n{drawing}\n"
