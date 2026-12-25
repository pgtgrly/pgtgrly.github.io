#!/bin/bash
# See the redesigns here, in a temporary folder. Nothing in the repo changes. The same as `worlds see`.
#   _redesign/_tools/preview.sh              all of them as one site: a different one each visit
#   _redesign/_tools/preview.sh ink          that one, with the others left out
#   PORT=5000 _redesign/_tools/preview.sh    on another port
exec "$(dirname "$0")/worlds" see "$@"
