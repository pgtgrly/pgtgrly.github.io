# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
import sys, os
sys.path.insert(0, 'site/_redesign/_tools')
from lib import build, repo
open('built.txt', 'w').write(build.site(repo.pick(sys.argv[1:])))
