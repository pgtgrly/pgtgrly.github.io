# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Times worlds: when the first picture is there, how smoothly every stop runs, how much is drawn and downloaded.

    worlds time                  every world, in a browser window that goes through them by itself
    worlds time cola newyork     these two
    worlds time --phone          gives an address; open it on a phone on the same wifi and put the phone down
    worlds time --show           the last numbers again, without measuring. With --phone, the phone's
    worlds time --compare        what changed between the last two times

The slowest come first. A number with a * is over budget, and *1.5× says how many times. The budgets are in
_tools/budgets.json. Leave the window in front and the computer alone while it runs, and plug a phone in. The numbers
are kept in _tools/times.json.
"""
import json
import os
import re
import sys
import threading
import time
import urllib.parse

from . import browser, build, repo, serve, table

OLD_ONES = 3  # how many dates to keep for one world
SOFTWARE = re.compile(r"swiftshader|llvmpipe|software|basic render", re.I)
NOTE = """<!doctype html><meta name="viewport" content="width=device-width"><title>{0}</title>
<body style="font: 1.2rem/1.5 system-ui; margin: 15vh auto; max-width: 26rem; padding: 0 1rem"><p>{0}</p>"""


class Tour:
    """Which worlds are still to come, and what the ones before them said."""

    def __init__(self, names, tell):
        self.left, self.tell = list(names), tell
        self.now, self.tries, self.sent = None, 0, 0
        self.over = threading.Event()
        self.lock = threading.Lock()

    def start(self):
        """The world to open now. One that was opened before and never came back is given up on."""
        with self.lock:
            if self.now:
                self.tries += 1
                if self.tries > 1:
                    self.close({"broken": True})
            return self.next()

    def next(self):
        if not self.now and self.left:
            self.now, self.tries, self.sent = self.left.pop(0), 0, 0
        if not self.now:
            self.over.set()
        return self.now

    def close(self, said):
        self.tell(self.now, said | {"download": self.sent})
        self.now = None

    def done(self, said):
        with self.lock:
            if said.pop("name", None) == self.now and self.now:
                self.close(said)
            return self.next()


class Handler(serve.Handler):
    """The site with the tour's script in every page, and a few addresses for the tour itself."""

    tour = None

    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/tour", "/_tour/start"):
            name = self.tour.start()
            return self.go(f"/remix/worlds/{name}/?tour=1" if name else "/_tour/end")
        if path == "/_tour/end":
            return self.answer(200, NOTE.format("That was the last one. The numbers are on the computer.").encode(), kind="text/html")
        if path == "/_tour/alive":
            return self.answer(200, b"{}")
        if path == "/_tour/tour.js":
            return self.answer(200, repo.read(f"{repo.TOOLS}/browser/tour.js").encode(), kind="text/javascript")
        super().do_GET()

    def do_POST(self):
        said = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.answer(200, json.dumps({"next": self.tour.done(said)}).encode())

    def go(self, to):
        self.send_response(302)
        self.send_header("Location", to)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def wrap(self, file, data, packed):
        self.tour.sent += len(data)
        if "tour=1" not in urllib.parse.urlsplit(self.path).query:
            return data, packed
        page = repo.read(file).replace("<head>", '<head><script src="/_tour/tour.js"></script>', 1)
        return serve.ANALYTICS.sub(b"data:text/javascript,", page.encode()), False


# ---- numbers
def summary(said):
    """The few numbers that are kept: over all stops, the slowest and the heaviest."""
    if said.get("broken") or not said.get("stops"):
        return {"broken": True}
    stops = said["stops"]
    slow = min(range(len(stops)), key=lambda i: stops[i]["fps"])
    return {
        "first": round(said["first"] / 1000, 1),
        "fps": stops[slow]["fps"],
        "at": slow + 1,
        "worst": max(s["worst"] for s in stops),
        "triangles": max(s["triangles"] for s in stops),
        "download": said["download"],
        "stops": [s["fps"] for s in stops],
    } | ({"light": True} if said.get("level") in ("light", "still") else {}) | ({"software": True} if SOFTWARE.search(said.get("card", "")) else {})


def over(row, budget):
    """How many times over budget each number is; 1 is just at it."""
    if row.get("broken"):
        return {"broken": 99}
    out = {k: row[k] / budget[k] for k in ("first", "worst", "triangles", "download")}
    return out | {"fps": budget["fps"] / max(1, row["fps"])}


def budget_of(row, kind):
    """A phone that got the light level is measured against that: it draws thirty pictures a second on purpose."""
    return repo.budgets()["light" if row.get("light") else kind]


def line(name, row, budget):
    if row.get("broken"):
        return [name, "did not get through", "", "", "", "", ""]
    much = over(row, budget)
    star = lambda key, text: text + (f" *{much[key]:.1f}×" if much[key] > 1.02 else "")
    return [
        name,
        star("first", f"{row['first']:.1f} s"),
        star("fps", str(row["fps"])),
        str(row["at"]),
        star("worst", f"{row['worst']} ms"),
        star("triangles", f"{row['triangles'] / 1000:.0f} k"),
        star("download", table.kb(row["download"])),
    ]


def show(rows, kind):
    """The table, slowest first, and one line about what is over budget and by how much."""
    budget = repo.budgets()[kind]
    much = {n: max(over(rows[n], budget_of(rows[n], kind)).values()) for n in rows}
    order = sorted(rows, key=lambda n: -much[n])
    head = ["world", "first picture", "frames/s", "at stop", "worst frame", "triangles", "download"]
    table.show(head, [line(n, rows[n], budget_of(rows[n], kind)) for n in order], right=head[1:])
    bad = [n for n in order if much[n] > 1.02]
    print(f"\n* over budget, and how many times: {len(bad)} of {len(rows)} worlds. The budgets on a {kind}: first picture {budget['first']} s, {budget['fps']} frames a second, worst frame {budget['worst']} ms, {budget['triangles'] / 1e6} million triangles, {table.kb(budget['download'])} to download.")
    if any(r.get("light") for r in rows.values()):
        print(f"{table.count(sum(bool(r.get('light')) for r in rows.values()), 'world')} ran at the light level and {'was' if len(rows) == 1 else 'were'} measured against {repo.budgets()['light']['fps']} frames a second.")
    if any(r.get("software") for r in rows.values()):
        print("These were drawn without a graphics card, so the frames say little about a real computer. The triangles and the download are right.")


def write(kind, name, row):
    """Adds one result to times.json, one short line for each world and date."""
    all_ = repo.results("times")
    dates = all_.setdefault(kind, {}).setdefault(name, {})
    dates[repo.today()] = row
    for old in sorted(dates)[:-OLD_ONES]:
        del dates[old]
    lines = []
    for k in sorted(all_):
        worlds = [f'  "{n}": {{\n' + ",\n".join(f'   "{d}": {json.dumps(all_[k][n][d])}' for d in sorted(all_[k][n])) + "\n  }" for n in sorted(all_[k])]
        lines.append(f' "{k}": {{\n' + ",\n".join(worlds) + "\n }")
    repo.write(f"{repo.TOOLS}/times.json", "{\n" + ",\n".join(lines) + "\n}\n")


def last(kind, name, back=0):
    """The newest result of a world, or the one before it."""
    dates = repo.results("times").get(kind, {}).get(name, {})
    old = sorted(dates)
    return (old[-1 - back], dates[old[-1 - back]]) if len(old) > back else (None, None)


def compare(names, kind):
    rows = []
    for n in names:
        (new_day, new), (old_day, old) = last(kind, n), last(kind, n, 1)
        if not old or new.get("broken") or old.get("broken"):
            continue
        cell = lambda k, unit="": f"{old[k]}{unit} → {new[k]}{unit}" if old[k] != new[k] else f"{new[k]}{unit}"
        rows.append((new["fps"] - old["fps"], [n, old_day, new_day, cell("fps"), cell("first", " s"), cell("worst", " ms"), f"{(new['download'] - old['download']) / 1000:+.0f} kB"]))
    if not rows:
        repo.stop("No world has been timed on two dates yet.")
    table.show(["world", "then", "now", "frames/s", "first picture", "worst frame", "download"], [r for _, r in sorted(rows, key=lambda r: r[0])])
    return 0


# ---- running it
def options(args):
    flags = {a for a in args if a.startswith("--")}
    if wrong := flags - {"--phone", "--show", "--compare", "--pretend"}:
        repo.stop(f"There is no {wrong.pop()} here. Try: worlds help time")
    return repo.pick([a for a in args if not a.startswith("--")]), flags


def on_phone(server):
    """Says where to go."""
    at = serve.wifi_address(server)
    if not at:
        repo.stop("This computer is on no network, so a phone can't reach it.")
    print(f"\nOpen this on the phone, on the same wifi as this computer:\n\n    {at}/tour\n")
    print("Then put the phone down with its screen on. If a world makes the browser give up, open the address again: it goes on with the next one.\n", flush=True)


def run(args):
    names, flags = options(args)
    kind = "phone" if "--phone" in flags else "desktop"
    if "--compare" in flags:
        return compare(names, kind)
    if "--show" in flags:
        rows = {n: last(kind, n)[1] for n in names if last(kind, n)[1]}
        show(rows, kind) if rows else print(f"Nothing has been timed on a {kind} yet.")
        return 0
    site, rows = build.site(names), {}

    def tell(name, said):
        rows[name] = summary(said)
        write(kind, name, rows[name])
        at = f"{len(rows)} of {len(names)}"
        print(f"{at:>10}  " + "  ".join(line(name, rows[name], budget_of(rows[name], kind))), flush=True)

    tour = Tour(names, tell)
    # --pretend: a phone that isn't there, played by the browser on this computer
    real_phone = kind == "phone" and "--pretend" not in flags
    server = serve.start(site, type("Timed", (Handler,), {"tour": tour}), wifi=real_phone, port=4321)
    if real_phone:
        on_phone(server)
        while not tour.over.wait(1):
            pass
    else:
        headed = sys.platform == "darwin" or bool(os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY"))
        print("A window goes through the worlds now. Leave it in front." if headed else "There is no screen here, so this runs without a window.", flush=True)
        browser.run("time.mjs", {"url": server.url + "/_tour/start", "phone": kind == "phone", "headed": headed}, lambda _: None)
    time.sleep(0.5)
    print()
    if rows:
        show(rows, kind)
    return 0 if len(rows) == len(names) else 1
