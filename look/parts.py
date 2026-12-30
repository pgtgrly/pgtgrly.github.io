# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
"""Reads job.json and shares the worlds out between the machines."""
import json, os
job = json.load(open(os.path.join(os.path.dirname(__file__), 'job.json')))
names, n = job['names'], min(job.get('machines', 6), max(1, len(job['names'])))
print('ref=' + job.get('ref', 'claude/world-loaders'))
print('names=' + ' '.join(names if not job.get('all') else []))
print('parts=' + json.dumps([' '.join(names[i::n]) for i in range(n)]))
print('slot=' + job.get('slot', ''))
