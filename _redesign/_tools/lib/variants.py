# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""The same site with other words, to find out what a world does when they change. This only touches a copy.

many   every line but Pranav's name says something else, and there are twelve posts, six talks and six apps
few    one post, one talk, and one app that has nothing to spell
none   no app at all
"""
import codecs
import os
import re

from . import repo

SAYS = {"many": " with other words and long lists", "few": " with one of everything", "none": " without any app"}

# lines whose value is an address, a date or a setting: they stay
KEEP = ("url", "link", "store", "date", "year", "featured", "mark", "motion", "show", "resume", "list", "guest", "photo")
LONG = "How a very small change to one plugin took a search cluster down, and what came after"
TITLES = ["Zebra umbrella", LONG, "Hot reload", "Why the build is slow", "Reading other people’s code before breakfast", "Letters in a sack", "Notes", "Four small games and a cron job", "The long way round", "Seventeen", "A map of the build", "One more"]
PAIR = ("FIRE", "FIREFLY")
APP = """---
name: "{name}"
line: "{line}"
date: {date}
when: "Out now on Android"
link: "https://example.com/{slug}/"
{spell}---
"""
TALK = """---
title: "{title}"
short: "{title}"
event: "SomeConf"
place: "Nowhere"
when: "December 2025"
year: 2025
date: 2025-12-{day}
link: "https://example.com/talk-{day}"
---
"""


def turned(text):
    """Every letter thirteen places on: the same length and shape, and no word left as it was. {holes} stay."""
    # An anchor or alias joins two uses of the same line in site.yml.
    parts = re.split(r"(\{\w+\}|[&*]\w+)", text)
    return "".join(p if i % 2 else codecs.encode(p, "rot13") for i, p in enumerate(parts))


def turned_line(line):
    m = re.match(r"^(\s*(?:- )?)(\w+)(:\s+)(.*?)(\s+#.*)?$", line)
    if line.lstrip().startswith("#") or not m:
        return re.sub(r"(name: )([^,}]+)", lambda k: k[1] + turned(k[2]), line) if "{ name:" in line else line
    return line if m[2] in KEEP else m[1] + m[2] + m[3] + turned(m[4]) + (m[5] or "")


def word_files(folder):
    """The files with Pranav's own lines: site.yml, the talks and the apps. Posts are left alone."""
    yield f"{folder}/site.yml"
    for d in ("_talks", "_apps"):
        for f in sorted(os.listdir(f"{folder}/{d}")):
            yield f"{folder}/{d}/{f}"


def turn_words(folder):
    for path in word_files(folder):
        # Pranav's own name stays: some worlds have its letters made by hand, and no others
        own = path.endswith("site.yml") and "name:"
        lines = repo.read(path).split("\n")
        repo.write(path, "\n".join(line if own and line.startswith(own) else turned_line(line) for line in lines))


def clear(folder, leave=0):
    """Move all but the newest few files of a folder out of the way, inside the copy."""
    names, aside = sorted(os.listdir(folder)), f"{os.path.dirname(folder)}/_aside"
    os.makedirs(aside, exist_ok=True)
    for f in names[: len(names) - leave]:
        os.replace(f"{folder}/{f}", f"{aside}/{f}")


def app(folder, slug, name, date, line, spell=None):
    pairs = f"spell:\n  - [{spell[0]}, {spell[1]}]\n" if spell else ""
    repo.write(f"{folder}/_apps/{slug}.md", APP.format(name=name, line=line, date=date, slug=slug, spell=pairs))


def feature(folder, slug):
    path = f"{folder}/site.yml"
    repo.write(path, re.sub(r"(?m)^(  featured:).*", rf"\1 {slug}", repo.read(path)))


def many(folder):
    turn_words(folder)
    for f in os.listdir(f"{folder}/_apps"):  # an app's file name is on the page as well
        os.replace(f"{folder}/_apps/{f}", f"{folder}/_apps/{turned(f[:-3])}.md")
    for i, title in enumerate(TITLES):
        repo.write(f"{folder}/_posts/2025-12-{i + 1:02}-more-{i}.md", f"---\ntitle: \"{title}\"\n---\nA few lines.\n")
    for day in range(10, 13):
        repo.write(f"{folder}/_talks/more-{day}.md", TALK.format(title=LONG if day == 11 else f"Quokka lantern {day}", day=day))
    app(folder, "moss", "Moss Telephone", "2027-01-03", "Keep {now} or hold on for {later}?", PAIR)
    app(folder, "fern", "Fern Radio", "2027-01-02", "Tune the fern until it answers, then do not hang up on it.")
    app(folder, "newt", "Newt", "2027-01-01", "Count the newts.")
    feature(folder, "moss")


def few(folder):
    clear(f"{folder}/_posts", 1)
    clear(f"{folder}/_talks", 1)
    clear(f"{folder}/_apps")
    app(folder, "moss", "Moss Telephone", "2027-01-03", "Ring the moss and see who picks up.")
    feature(folder, "moss")


def none(folder):
    clear(f"{folder}/_apps")
    feature(folder, "nothing")


def change(source, kind):
    {"many": many, "few": few, "none": none}[kind](f"{source}/content")
