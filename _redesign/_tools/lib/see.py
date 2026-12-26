# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Shows the site in your browser, and on a phone on the same wifi. When you save a file, it is built again.

    worlds see               all of them: a different world each visit
    worlds see cola          that one
    worlds see cola --quiet  don't open the browser

Nothing in the repo changes, and nothing is counted in Google Analytics. Stop it with Ctrl+C.
"""
import os
import time
import webbrowser

from . import build, repo, serve


def run(args):
    names = repo.pick([a for a in args if not a.startswith("--")])
    whole = len(names) == len(repo.worlds())
    server = serve.start(build.site(names, "see"), wifi=True, port=int(os.environ.get("PORT", 4000)))
    page = "/remix/" if whole else f"/remix/worlds/{names[0]}/"
    print(f"\n    on this computer   {server.url}{page}")
    phone = serve.wifi_address(server)
    if phone:
        print(f"    on a phone         {phone}{page}   (same wifi)")
    if whole:
        print(f"\nOne world by name: {server.url}/remix/?look={names[0]}   All of them: {server.url}/remix/worlds/   The front page: {server.url}/")
    print("\nSave a file and it is built again. Stop with Ctrl+C.", flush=True)
    if "--quiet" not in args:
        webbrowser.open(server.url + page)
    state = build.made_from(names, "see")
    while True:
        time.sleep(1.5)
        new = build.made_from(names, "see")
        if new != state:
            state = new
            rebuild(names)


def rebuild(names):
    try:
        start = time.time()
        build.site(names, "see", quiet=True)
        print(f"Built again in {time.time() - start:.0f} s. Reload the page.", flush=True)
    except SystemExit as why:  # a mistake in a file is no reason to stop showing the rest
        print(why, flush=True)
