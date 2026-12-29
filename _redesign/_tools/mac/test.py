# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Run start.sh --time to time the current branch once without sending anything.
The separate mac-results worker starts with no flag.

What to test comes from jobs.json beside this file, so a new version of the branch can ask for something else:

    made      icons and pictures for shared links that need a real browser to be made. They come back as files
    compare   a world beside its older self, stop by stop: did it get lighter without looking different?
    check     every world that changed since it was last checked, with `worlds check`
    visits    does the front page give out worlds the way it should?
    real      a visit to every world with the wheel, the way a person comes: one sheet of pictures for each
    time      `worlds time`, only while nobody uses the Mac: it needs its window in front

It knows no other kinds. Every result is on the branch a moment after it is known.
"""
import getpass
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time

BRANCH, OUT_BRANCH = "codex/remix-151", "mac-results"
ADDRESS = "github.com/pgtgrly/pgtgrly.github.io"
HOURS = 48  # then it stops by itself
LOOK_AGAIN = 60  # seconds between two looks for a new version
AT_A_TIME = 6  # worlds in one job, so that results come in all the while
QUIET = 180  # seconds without keyboard or mouse before the speed test may take the screen
KINDS = ("made", "shots", "compare", "visits", "real", "check", "time")

TOP = os.path.abspath(sys.argv[1])
TIMING = sys.argv[2:] == ["--time"]
UNTIL = float(sys.argv[2]) if sys.argv[2:] and not TIMING else time.time() + HOURS * 3600
MYSELF = open(__file__, encoding="utf-8").read()
REPO, RESULTS, OLD, KEPT = (f"{TOP}/{d}" for d in ("repo", "results", "old", "kept"))
SRC = f"{REPO}/_redesign"
TOOLS = f"{SRC}/_tools"
ME = "-c user.name=worlds-test -c user.email=worlds-test@invalid -c commit.gpgsign=false -c core.hooksPath=/dev/null".split()


def run(command, cwd=REPO, limit=None, **more):
    """Runs something and gives back (did it go well, what it said)."""
    try:
        done = subprocess.run(command, cwd=cwd, capture_output=True, text=True, timeout=limit, stdin=subprocess.DEVNULL, **more)
        return done.returncode == 0, done.stdout + done.stderr
    except subprocess.TimeoutExpired as late:
        said = late.stdout or b""
        return False, (said.decode(errors="replace") if isinstance(said, bytes) else said) + f"\nstopped after {limit} seconds"


def follow(command, hear, limit, cwd=REPO):
    """The same, and hands on every line as it comes, so that a long job can be read while it runs."""
    env = {**os.environ, "PYTHONUNBUFFERED": "1", "EVERY": "1"}
    busy = subprocess.Popen(command, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, text=True, env=env)
    late = threading.Timer(limit, busy.kill)
    late.start()
    said = []
    for line in busy.stdout:
        said.append(line)
        hear("".join(said))
    well = busy.wait() == 0
    if not late.is_alive():
        said.append(f"\nstopped after {limit} seconds")
    late.cancel()
    return well, "".join(said)


def git(*args, cwd=REPO):
    return run(["git", *ME, *args], cwd=cwd, limit=600)


class Stop(Exception):
    pass


def must(done, why):
    if not done[0]:
        raise Stop(f"{why}\n{clean(done[1])[-600:]}")
    return done[1].strip()


def clean(text):
    """Nothing about this Mac goes out: no folders, no name of its owner or of the computer."""
    for real, says in ((TOP, "…"), (os.path.expanduser("~"), "~"), (socket.gethostname(), "mac"), (socket.gethostname().split(".")[0], "mac")):
        text = text.replace(real, says)
    return re.sub(rf"\b{re.escape(getpass.getuser())}\b", "me", text)


def say(text):
    print(f"{time.strftime('%H:%M')}  {text}", flush=True)


# ---- sending results
class Out:
    """The branch with the results: one commit, made anew each time, so that it stays small."""

    def __init__(self):
        self.to = self.way_in()
        if not os.path.exists(RESULTS + "/.git"):
            shutil.rmtree(RESULTS, ignore_errors=True)
            os.makedirs(RESULTS)
            must(git("init", "-q", cwd=RESULTS), "Could not make a folder for the results.")
            git("symbolic-ref", "HEAD", f"refs/heads/{OUT_BRANCH}", cwd=RESULTS)

    def way_in(self):
        """How this Mac may push: with what git has saved, with the gh program, or with a key."""
        tries = [[f"https://{ADDRESS}", []], [f"https://{ADDRESS}", ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential"]], [f"ssh://git@{ADDRESS}", []]]
        os.environ.setdefault("GIT_SSH_COMMAND", "ssh -oBatchMode=yes")
        for url, how in tries:
            if run(["git", *how, "push", "--dry-run", "-q", url, f"HEAD:refs/heads/{OUT_BRANCH}", "--force"], limit=60)[0]:
                return url, how
        raise Stop("GitHub doesn't let this Mac push to the site's repo, so the results couldn't get out.\nSign in once with: brew install gh && gh auth login   Then start this again.")

    def write(self, name, text):
        path = f"{RESULTS}/{name}"
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(clean(text))

    def send(self, now):
        self.write("status.txt", now + "\n")
        git("add", "-A", cwd=RESULTS)
        first = not git("rev-parse", "-q", "--verify", "HEAD", cwd=RESULTS)[0]
        git("commit", "-q", "--allow-empty", *([] if first else ["--amend"]), "-m", "Results from the Mac", cwd=RESULTS)
        url, how = self.to
        ok, said = run(["git", *how, "push", "-q", "--force", url, f"HEAD:refs/heads/{OUT_BRANCH}"], cwd=RESULTS, limit=600)
        if not ok:
            say("The results could not be sent. They go with the next ones. " + clean(said).strip()[-160:])


# ---- the version under test
def newest():
    """Takes over the newest version of the branch. The numbers that `worlds` keeps in files survive it."""
    git("fetch", "-q", "origin", f"+refs/heads/{BRANCH}:refs/remotes/origin/{BRANCH}")
    want, have = (git("rev-parse", r)[1].strip() for r in (f"origin/{BRANCH}", "HEAD"))
    if want != have and re.fullmatch(r"\w{40}", want):
        keep_numbers()
        must(git("reset", "-q", "--hard", want), "Could not take over the new version.")
        for f in ("checks.json", "times.json"):
            if os.path.exists(f"{KEPT}/{f}"):
                shutil.copy(f"{KEPT}/{f}", f"{TOOLS}/{f}")
        say(f"New version: {git('log', '-1', '--format=%h %s')[1].strip()[:80]}")
        if open(__file__, encoding="utf-8").read() != MYSELF:
            os.execv(sys.executable, [sys.executable, __file__, TOP, str(UNTIL)])  # this script is part of the site's repo too
    return git("rev-parse", "HEAD")[1].strip()


def keep_numbers():
    for f in ("checks.json", "times.json"):
        if os.path.exists(f"{TOOLS}/{f}"):
            shutil.copy(f"{TOOLS}/{f}", f"{KEPT}/{f}")


def trees():
    """A fingerprint of every folder in this version: folder -> 12 letters."""
    said = git("ls-tree", "HEAD:_redesign")[1] + "\n" + git("ls-tree", "HEAD:_redesign/_tools")[1].replace("\t", "\t_tools/")
    return {line.split("\t")[1]: line.split()[2][:12] for line in said.splitlines() if "\t" in line}


def tools(*, timing=False):
    """What the tests need, put into this folder the first time."""
    if not os.path.exists(f"{TOOLS}/node_modules/playwright"):
        say("Fetching Playwright.")
        must(run(["npm", "install", "--no-audit", "--no-fund", "--no-package-lock", "--silent"], cwd=TOOLS, limit=900), "Playwright could not be fetched.")
    there = f"{TOP}/tools/browser-is-there"  # written last, so that half a browser is fetched again
    if not os.path.exists(there):
        say("Fetching a browser for the tests, about 150 MB.")
        must(run(["npx", "--no-install", "playwright", "install", "chromium"], cwd=TOOLS, limit=1800), "The browser could not be fetched.")
        open(there, "w").close()
    if not timing:
        say("Building the site with every world.")
        whole("now", "many", "few", "none")


def whole(*kinds):
    """Has the site with every world in it built, in these kinds. Takes a second when nothing has changed."""
    code = f"import sys; sys.path.insert(0, '_redesign/_tools')\nfrom lib import build, repo\nfor k in {kinds}: build.site(repo.worlds(), k)"
    must(run([sys.executable, "-c", code], limit=1800), "The site could not be built.")
    return f"{TOP}/tmp/pgtgrly-worlds/now/site"


# ---- what there is to do
def all_worlds():
    return sorted(d for d in os.listdir(SRC) if d[0] not in "_." and os.path.exists(f"{SRC}/{d}/_data/look.yml"))


def jobs():
    asked = json.load(open(f"{TOOLS}/mac/jobs.json"))
    worlds = all_worlds()
    known = lambda names: [n for n in names if n in worlds]
    done = json.load(open(KEPT + "/done.json")) if os.path.exists(KEPT + "/done.json") else {}
    prints = trees()
    tree = lambda *paths: " ".join(prints.get(p, "") for p in paths)
    shared = tree("_base", "_kit", "_live", "_content")
    todo = []
    for kind in KINDS:
        if kind not in asked:
            continue
        if kind == "visits":
            of = {"visits": shared + tree("_tools/mac")}
        elif kind == "made":
            again = str(asked[kind].get("again", ""))
            of = {n: tree(n) + again for n in known([*asked[kind].get("icon", []), *asked[kind].get("picture", [])])}
        elif kind == "compare":
            of = {n: tree(n) + asked[kind][n] for n in known(asked[kind])}
        elif kind == "shots":
            of = {n: f"{tree(n)} {asked[kind][n]}" for n in known(asked[kind])}
        else:
            again = asked[kind].get("again", {})  # world -> a word: a new word has it tested again
            of = {n: f"{tree(n)} {shared} {again.get(n, '')}" for n in worlds}
        for name, state in of.items():
            if done.get(f"{kind} {name}") != state:
                todo.append((kind, name, state))
    return todo, done, asked


def next_job(todo):
    """The first worlds of the first kind that still have something to do. The speed test waits until nobody is there."""
    kinds = [k for k in KINDS if any(t[0] == k for t in todo) and (k != "time" or idle() > QUIET)]
    if not kinds:
        return None, []
    return kinds[0], [t for t in todo if t[0] == kinds[0]][: 2 * AT_A_TIME if kinds[0] == "check" else AT_A_TIME]


def idle():
    """Seconds since somebody touched the keyboard or the mouse."""
    said = run(["ioreg", "-c", "IOHIDSystem"], limit=20)[1] if shutil.which("ioreg") else ""
    found = re.search(r'"HIDIdleTime"\s*=\s*(\d+)', said)
    return int(found[1]) / 1e9 if found else 0


def worlds(*args, limit=3600):
    return run([sys.executable, f"{TOOLS}/worlds", *args], limit=limit)


def script(name, job, limit=3600):
    return run(["node", f"{TOOLS}/mac/{name}", json.dumps(job)], cwd=TOOLS, limit=limit)


def serve(folder):
    """The built site on an address of this computer, for the scripts beside this file."""
    sys.path.insert(0, TOOLS)
    from lib import serve as server

    return server.start(folder)


def do(kind, names, asked, hear):
    """Runs one job and gives back its report. Pictures and files go into the results by themselves."""
    if kind == "made":
        return make(names, asked[kind])
    site = whole("now", "many", "few", "none") if kind == "check" else whole("now")
    if kind == "check":
        at_once = str(max(2, min(6, (os.cpu_count() or 4) // 2)))
        return follow([sys.executable, f"{TOOLS}/worlds", "check", *names, "--at-once", at_once], hear, 3600)[1]
    if kind == "time":
        return worlds("time", *names)[1]
    if kind == "visits":
        return script("visits.mjs", {"url": serve(site).url, "worlds": len(all_worlds())})[1]
    if kind == "real":
        out = f"{RESULTS}/real"
        os.makedirs(out, exist_ok=True)
        return script("sheets.mjs", {"how": "real", "names": names, "out": out, "sites": [{"says": "now", "url": serve(site).url}]})[1]
    if kind == "shots":
        out = f"{RESULTS}/shots"
        os.makedirs(out, exist_ok=True)
        return script("sheets.mjs", {"how": "shots", "asks": {n: asked[kind][n] for n in names}, "url": serve(site).url, "out": out})[1]
    if kind == "compare":
        out, report = f"{RESULTS}/compare", ""
        os.makedirs(out, exist_ok=True)
        for n in names:
            before = older(asked["compare"][n], n)
            report += script("sheets.mjs", {"how": "held", "names": [n], "out": out, "sites": [{"says": "before", "url": serve(before).url}, {"says": "now", "url": serve(site).url}]})[1]
        return report
    raise ValueError(kind)


def make(names, asked):
    """Icons and pictures. The files go into the results, and the repo stays as it was, to the minute."""
    report = ""
    for n in names:
        for what, file in (("icon", "icon.png"), ("picture", "og.jpg")):
            if n in asked.get(what, []):
                mine = f"{SRC}/{n}/assets/site/{file}"
                was = os.stat(mine).st_mtime_ns if os.path.exists(mine) else None
                ok, said = worlds(what, n)
                report += said
                if not ok:
                    continue
                os.makedirs(f"{RESULTS}/made/{n}", exist_ok=True)
                shutil.copy(mine, f"{RESULTS}/made/{n}/{file}")
                git("checkout", "-q", "--", mine)
                if was and os.path.exists(mine):
                    os.utime(mine, ns=(was, was))
    return report


def older(commit, name):
    """The same world as it was in an older version, built on its own."""
    if not re.fullmatch(r"[0-9a-f]{7,40}", commit):
        raise ValueError("not a version: " + commit)
    to = f"{OLD}/{commit}"
    if not os.path.exists(to + "/.git"):
        must(git("worktree", "prune"), "")
        must(git("worktree", "add", "-q", "--detach", to, commit), "Could not get the older version.")
    code = f"import sys; sys.path.insert(0, '{to}/_redesign/_tools')\nfrom lib import build\nprint(build.site(['{name}'], 'now', True))"
    ok, said = run([sys.executable, "-c", code], cwd=to, limit=900, env={**os.environ, "TMPDIR": f"{TOP}/tmp/old"})
    must((ok, said), "The older version could not be built.")
    return said.strip().splitlines()[-1]


def measure():
    """One fixed revision. Keep the terminal attached so the phone URL is visible."""
    branch = must(git("branch", "--show-current"), "Cannot identify the branch.")
    if branch != BRANCH:
        raise Stop(f"This is {branch or 'a detached commit'}. Clone {BRANCH} to time the review branch.")
    revision = must(git("rev-parse", "HEAD"), "Cannot identify the revision.")
    say(f"Timing {BRANCH} at {revision}. Results stay on this Mac.")
    tools(timing=True)
    path = f"{TOOLS}/times.json"
    env = {**os.environ, "PYTHONUNBUFFERED": "1"}
    for device, flags in (("desktop", []), ("phone", ["--phone"])):
        if device == "desktop":
            say("Leave the Chromium window in front until the desktop run finishes.")
        else:
            say("Open the address below on a phone on this Wi-Fi. Keep its screen on.")
        result = subprocess.run([sys.executable, f"{TOOLS}/worlds", "time", *flags], cwd=REPO, env=env)
        if result.returncode:
            raise Stop(f"The {device} run did not finish. Any completed measurements remain in {path}.")
    say(f"Both runs finished for {revision}. Results are in {path}.")


def main():
    os.makedirs(f"{TOP}/tmp/old", exist_ok=True)
    out, built, waiting = Out(), "", False
    say("This Mac can send results. Leave this window open; Ctrl-C stops it.")
    while time.time() < UNTIL:
        version = newest()
        todo, done, asked = jobs()
        kind, some = next_job(todo)
        if not kind:
            if not waiting:
                left = "The speed test runs when nobody has touched the Mac for three minutes." if todo else "Everything is tested."
                say(left + " Waiting for a new version.")
                out.send(f"{time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}\nversion {version}\nwaiting. {len(todo)} speed tests left")
            waiting = True
            time.sleep(LOOK_AGAIN)
            continue
        waiting = False
        if built != version:
            try:
                tools()
            except Stop as why:  # the next version may be better
                say(str(why))
                out.send(f"version {version}\nwaiting for another version. {clean(str(why))}")
                while newest() == version and time.time() < UNTIL:
                    time.sleep(LOOK_AGAIN)
                continue
            built = version
        names = [n for _, n, _ in some]
        say(f"{kind}: {', '.join(names)}  ({len(todo)} to go)")
        out.send(f"{time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}\nversion {version}\ndoing {kind}: {', '.join(names)}\n{len(todo)} to go")
        start = sent = time.time()

        def hear(so_far):  # what a long job has found up to now goes out once a minute
            nonlocal sent
            if time.time() - sent > 60:
                sent = time.time()
                out.write("so-far.txt", so_far)
                out.send(f"{time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}\nversion {version}\nin the middle of {kind}: {', '.join(names)}\n{len(todo)} to go\n{os.cpu_count()} cores, load {os.getloadavg()[0]:.0f}")

        try:
            report = do(kind, names, asked, hear)
        except Exception as broke:  # one world that can't be tested doesn't stop the others
            report = f"✗ the test itself broke: {type(broke).__name__}: {broke}"
        if "browser for the checks is missing" in report:
            if os.path.exists(f"{TOP}/tools/browser-is-there"):
                os.remove(f"{TOP}/tools/browser-is-there")
            raise Stop("The browser for the tests does not start. Start this again: it fetches the browser anew.")
        for line in clean(report).splitlines():
            if re.match(r"[✗?]|\s+(start|error)", line):
                print("       " + line[:150])
        for n, state in ((n, s) for _, n, s in some):
            done[f"{kind} {n}"] = state
            out.write(f"{kind}/{n}.txt", f"version {version[:10]}, {time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}, {time.time() - start:.0f} s for {len(names)}\n\n{report}")
        keep_numbers()
        for f in ("checks.json", "times.json"):
            if os.path.exists(f"{KEPT}/{f}"):
                shutil.copy(f"{KEPT}/{f}", f"{RESULTS}/{f}")
        with open(KEPT + "/done.json", "w") as f:
            json.dump(done, f, indent=1)
    out.send(f"stopped by itself after {HOURS} hours")
    say(f"{HOURS} hours are over. Start it again if there is more to test.")


if __name__ == "__main__":
    try:
        if TIMING:
            measure()
        else:
            main()
    except Stop as why:
        sys.exit(f"\n{why}")
    except KeyboardInterrupt:
        if TIMING:
            sys.exit(f"Stopped. Any completed measurements remain in {TOOLS}/times.json.")
        print("Stopped. Start it again to pick up where it left off.")
