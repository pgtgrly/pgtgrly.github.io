/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the scripts of the app pages in place: one file for each page, with the toys it plays in it, so that a page
// can also be carried to another site as it is. No framework and nothing to install:
//
//   node _redesign/_tools/alive.mjs            write <page>/alive.js for every page in _redesign/_pages/
//   node _redesign/_tools/alive.mjs <folder>   the same, in a copy of the site (assemble.py does that)
//
// Each module becomes a function that gives back what it exports. The modules here use only plain `export const`,
// `function` and `class`, and `import { a, b as c } from './file.js'`. Anything else stops with a message.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const top = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pages = join(top, '_redesign', '_pages');
const out = resolve(process.argv[2] ?? top);
const NOTICE = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n')[0];
const IMPORT = /^import \{([^}]*)\} from '(\.[^']+)';\n/gm;
const EXPORT = /^export (const|function|class) (\w+)/gm;

function bundle(entry) {
  const done = new Map(); // file -> its name in the bundle
  const parts = [];
  const add = (file) => {
    if (done.has(file)) return done.get(file);
    let code = readFileSync(file, 'utf8').replace(/^\/\*.*?\*\/\n/, '');
    const name = `m${done.size}`;
    done.set(file, name);
    code = code.replace(IMPORT, (_, names, from) => {
      const other = add(resolve(dirname(file), from));
      return `const {${names.replace(/(\w+) as (\w+)/g, '$1: $2').replace(/\s+/g, ' ')}} = ${other};\n`;
    });
    const gives = [];
    code = code.replace(EXPORT, (_, kind, what) => {
      gives.push(what);
      return `${kind} ${what}`;
    });
    const left = code.match(/^(import|export)\b.*/m);
    if (left) throw Error(`${relative(top, file)}: ${left[0]}`);
    // Remarks and the space in front of lines go. No text here runs over several lines, so nothing else is touched.
    code = code
      .replace(/^\s*\/\/.*\n/gm, '')
      .replace(/^[ \t]+/gm, '')
      .replace(/\n{2,}/g, '\n');
    parts.push(`const ${name} = (() => {\n${code}return { ${gives.join(', ')} };\n})();\n`);
    return name;
  };
  add(entry);
  // If a browser can't run it, the page goes back to how it is without a script.
  return `${NOTICE}\n(() => {\n'use strict';\ntry {\n${parts.join('')}} catch (wrong) {\ndocument.documentElement.classList.remove('alive');\nthrow wrong;\n}\n})();\n`;
}

for (const file of readdirSync(pages)) {
  const page = file.replace(/\.js$/, '');
  if (!file.endsWith('.js') || !existsSync(join(top, page, 'index.html'))) continue; // a part, not a page
  const code = bundle(join(pages, file));
  writeFileSync(join(out, page, 'alive.js'), code);
  console.log(`${page}/alive.js`, `${(code.length / 1024).toFixed(1)} KB`);
}
