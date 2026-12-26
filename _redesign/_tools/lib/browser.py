# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Starts the browser scripts in _tools/browser and reads what they say."""
import json
import os
import subprocess

from . import repo

GET = "Get it with: cd _redesign/_tools && npm install && npx playwright install chromium"


def run(script, job, hear):
    """Runs one script and hands every line it says to `hear` at once. Gives back whether it went well."""
    repo.need("node", "It drives the browser. Get it from https://nodejs.org")
    if not os.path.exists(f"{repo.TOOLS}/node_modules/playwright"):
        repo.stop(f"Playwright is missing. {GET}")
    command = ["node", f"{repo.TOOLS}/browser/{script}", json.dumps(job)]
    with subprocess.Popen(command, stdout=subprocess.PIPE, text=True) as p:
        try:
            for line in p.stdout:
                hear(json.loads(line)) if line.startswith("{") else print(line, end="")
        except KeyboardInterrupt:
            p.terminate()
            raise
    return p.returncode == 0
