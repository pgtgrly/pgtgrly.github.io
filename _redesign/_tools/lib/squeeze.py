# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Make scripts and styles smaller on their way into the site: comments and spare spaces go, nothing else changes. Only the
line that says whose it is stays at the top: see notice.py.

Names stay and every line keeps its number, so when Analytics reports "scene.js:120" that is line 120 of the file you
edit. A file this cannot read to its end is left as it is.
"""
import os
import re

from . import notice

STRING = r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*\""""
TOKEN = re.compile(rf"""//[^\n]*|/\*.*?\*/|{STRING}|`|\s+|[\w$]+|.""", re.S)
REGEX = re.compile(r"/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\[\n])+/[a-z]*")
TEMPLATE = re.compile(r"(?:\\.|\$(?!\{)|[^`\\$])*(`|\$\{)", re.S)  # the text of a `template`, up to its end or a ${
CSS = re.compile(rf"""/\*.*?\*/|{STRING}|\s+|[^\s'"/]+|.""", re.S)

# after one of these words a slash starts a regular expression, not a division
BEFORE_REGEX = set("return typeof case in of delete void throw new else do yield await instanceof default".split())
HEADS = {"if", "while", "for", "with"}


def is_space(token):
    return token.isspace() or token.startswith(("//", "/*"))


def gap(lines, before, after):
    """What a run of spaces and comments turns into: its line breaks, or one space where two things would run together."""
    if lines:
        return "\n" * lines
    a, b = before[-1:], after[:1]
    word = re.compile(r"[\w$]")
    joined = word.match(a) and word.match(b)
    clash = a in "+-/" and b in "+-/*>" or a == "<" and b == "!" or a.isdigit() and b == "."
    return " " if a and (joined or clash) else ""


class Script:
    """Reads a module one token at a time and remembers just enough to tell a regular expression from a division."""

    def __init__(self, text):
        self.text, self.at, self.out = text, 0, []
        self.last = self.older = ""  # the last two tokens that were not space
        self.open = []  # one entry for each open bracket: '`' for a ${ in a template, 'head' for the ( of an if
        self.after_head = False

    def regex_may_start(self):
        if self.last == ")":
            return self.after_head
        if self.last == self.older and self.last in "+-":  # n++ / 2
            return False
        if re.match(r"[\w$]", self.last[-1:]):
            return self.last in BEFORE_REGEX and self.older != "."
        return self.last[-1:] not in ("]", "}", "'", '"', "`")

    def take(self, rule):
        m = rule.match(self.text, self.at)
        if not m:
            raise ValueError(f"cannot read on from {self.text[self.at:self.at + 40]!r}")
        self.at = m.end()
        return m

    def template(self):
        """The rest of a template's text, word for word."""
        m = self.take(TEMPLATE)
        if m[1] == "${":
            self.open.append("`")
        return m[0]

    def token(self):
        start = self.at
        t = self.take(TOKEN)[0]
        if t == "`":
            return t + self.template()
        if t == "/" and self.regex_may_start():
            self.at = start
            return self.take(REGEX)[0]
        if t in "([{" and len(t) == 1:
            self.open.append("head" if t == "(" and self.last in HEADS else t)
        elif t in ")]}" and len(t) == 1:
            opened = self.open.pop()
            self.after_head = opened == "head"
            if t == "}" and opened == "`":
                return t + self.template()
        return t

    def run(self):
        lines, spaced = 0, False
        while self.at < len(self.text):
            t = self.token()
            if is_space(t):
                lines, spaced = lines + t.count("\n"), True
                continue
            if spaced:
                self.out.append(gap(lines, self.last, t))
                lines, spaced = 0, False
            self.out.append(t)
            self.older, self.last = self.last, t
        if self.open:
            raise ValueError("a bracket is left open")
        return "".join(self.out) + "\n"


def js(text):
    return Script(text).run()


def css(text):
    out, lines, spaced = [], 0, False
    for m in CSS.finditer(text):
        t = m[0]
        if t.isspace() or t.startswith("/*"):
            lines, spaced = lines + t.count("\n"), True
            continue
        if spaced and out:
            out.append("\n" * lines or " ")
        elif lines:
            out.append("\n" * lines)
        lines, spaced = 0, False
        out.append(t)
    return "".join(out) + "\n"


def file(path):
    """The small version of one file, or None when it is best left alone."""
    kind = os.path.splitext(path)[1]
    if kind not in (".js", ".mjs", ".css") or ".min." in path:
        return None
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if text.startswith("---\n"):  # Jekyll fills this one in first
        return None
    try:
        return notice.stamp(path, css(text) if kind == ".css" else js(text), same_lines=True)
    except (ValueError, IndexError) as why:
        print(f"left as it is: {path}: {why}")
        return None


def folder(top):
    for where, _, files in os.walk(top):
        for name in files:
            path = os.path.join(where, name)
            small = file(path)
            if small is not None:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(small)
