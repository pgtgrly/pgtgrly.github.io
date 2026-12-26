#!/bin/bash
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# Draws the constellation figures again and writes figures.js and plates.js. Change a figure in sculpts.mjs, then:
#   bash _src/make.sh <an empty folder to work in> [where to write, default assets/site]
# It takes a few minutes. Needs node and python3. To look at one figure: node sculpts.mjs Leo, which writes eng_Leo.png (needs Pillow).
set -e
here=$(cd "$(dirname "$0")" && pwd); to=$(cd "${2:-$here/../assets/site}" && pwd); mkdir -p "$1/js"; cd "$1"
cp "$here"/*.mjs "$here/pack.py" .; cp "$here/../assets/site/sky.js" js/sky.mjs
node stars.mjs Tau Leo UMa Sco Cyg Ori Peg CMa Crv Lep
for id in Tau Leo UMa Sco Cyg Peg CMa Crv; do node export.mjs $id; done
python3 pack.py "$to"
