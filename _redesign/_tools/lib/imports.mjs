/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Does every import in the finished site lead somewhere, and does the file there have what is asked of it?
//
//     node --experimental-vm-modules --no-warnings imports.mjs <site> [folder]
//
// Every script is linked the way a browser links it, and none of them runs. A world whose import fails shows only its
// words, without a word of complaint, so assemble.py asks this last. One line for each fault, and a failing exit code.
import process from 'node:process';
import { preload } from './preload.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { SourceTextModule } from 'node:vm';

const [site, folder = 'remix'] = process.argv.slice(2);
const edges = new Map();
const faults = new Set();
let made = new Map();

const place = (wanted, from) => (wanted.startsWith('/') ? join(site, wanted) : join(dirname(from), wanted));
const short = (file) => relative(site, file);

function load(file) {
  if (!made.has(file)) {
    made.set(file, new SourceTextModule(readFileSync(file, 'utf8'), { identifier: short(file) }));
  }
  return made.get(file);
}
function follow(wanted, from) {
  const file = place(wanted, join(site, from.identifier));
  if (!existsSync(file)) throw new Error(`asks for ${wanted}, which isn't there (${from.identifier})`);
  const here = join(site, from.identifier);
  if (!edges.has(here)) edges.set(here, new Set());
  edges.get(here).add(file);
  return load(file);
}

for (const name of readdirSync(join(site, folder), { recursive: true })) {
  if (!/\.m?js$/.test(name)) continue;
  const file = join(site, folder, name);
  const text = readFileSync(file, 'utf8');
  if (text.startsWith('---\n')) continue; // Jekyll still has to fill this one in
  try {
    const it = load(file);
    if (it.status === 'unlinked') await it.link(follow);
  } catch (e) {
    faults.add(`${short(file)}: ${e.message}`);
    made = new Map(); // what a fault has touched can't be linked again
  }
  for (const [, , wanted] of text.matchAll(/import\(\s*(['"])([^'"\n]+)\1\s*\)/g)) {
    if (!existsSync(place(wanted, file)))
      faults.add(`${short(file)}: asks for ${wanted} later, which isn't there`);
  }
}
if (!faults.size && process.argv.includes('--preload')) preload(site, folder, edges);
for (const f of faults) console.log(f);
process.exitCode = faults.size ? 1 : 0;
