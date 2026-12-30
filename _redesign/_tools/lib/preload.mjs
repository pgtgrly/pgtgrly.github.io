/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Work from the static edges the JS linker actually visited. Start a new tree at a conditional
// import: a browser which chose the plain page should never fetch the renderer, even speculatively.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { SourceTextModule } from 'node:vm';
import { gzipSync } from 'node:zlib';

function tree(root, edges, seen = new Set()) {
  if (!seen.has(root)) {
    seen.add(root);
    for (const child of edges.get(root) ?? []) tree(child, edges, seen);
  }
  return seen;
}

export function preload(site, folder, edges) {
  const worlds = join(site, folder, 'worlds');
  const address = (file) => '/' + relative(site, file);
  const parts = join(site, '_includes', folder);
  const scripts = (html) =>
    [...html.matchAll(/<script\b(?=[^>]*\btype="module")[^>]*\bsrc="(\/[^"]+)"/g)].map((m) =>
      join(site, m[1]),
    );
  const tag = (file) => '<link rel="modulepreload" href="' + address(file) + '">';
  const exits = scripts(readFileSync(join(parts, 'exits.html'), 'utf8'));
  const app = scripts(readFileSync(join(parts, 'apps-end.html'), 'utf8'));
  // The two optional scripts in the head are themselves early. Keep their hints inside
  // the same Liquid condition so a silent scene never asks for a music player.
  for (const part of ['site-head', 'telemetry']) {
    const path = join(parts, part + '.html');
    const html = readFileSync(path, 'utf8');
    writeFileSync(
      path,
      html.replace(
        /<script type="module" src="(\/[^"]+)"/g,
        (match, src) => [...tree(join(site, src), edges)].map(tag).join('\n') + '\n' + match,
      ),
    );
  }
  const dynamic = /\bimport\(\s*(['"])([^'"\n]+)\1\s*\)/g;
  for (const name of readdirSync(worlds)) {
    const page = join(worlds, name, 'index.html');
    if (!existsSync(page)) continue;
    const html = readFileSync(page, 'utf8');
    const early = new Set();
    const entries = scripts(html);
    if (html.includes('include remix/exits.html')) entries.push(...exits);
    if (html.includes('include remix/apps-end.html')) entries.push(...app);
    for (const file of entries) tree(file, edges, early);
    const tags = [...early].map(tag);
    // What the scripts of the scene weigh on the way, for the loader (name-first.html)
    const all = new Set(early);
    for (const file of entries)
      for (const [, , wanted] of readFileSync(file, 'utf8').matchAll(dynamic))
        tree(wanted.startsWith('/') ? join(site, wanted) : join(dirname(file), wanted), edges, all);
    const weight = [...all].reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0);
    writeFileSync(
      page,
      html.replace(/^---\n/, `---\nweight: ${weight}\n`).replace('</head>', tags.join('\n') + '\n</head>'),
    );

    for (const file of scripts(html)) {
      const source = readFileSync(file, 'utf8');
      // Keep the import in its original branch, and the promise and source line numbers intact.
      const script = source.replace(dynamic, (call, quote, specifier) => {
        const target = specifier.startsWith('/') ? join(site, specifier) : join(dirname(file), specifier);
        const files = [...tree(target, edges)].filter((f) => !early.has(f)).map(address);
        if (files.length < 2) return call;
        return (
          '(' +
          JSON.stringify(files) +
          '.forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),' +
          call +
          ')'
        );
      });
      if (script === source) continue;
      new SourceTextModule(script, { identifier: address(file) }); // check the emitted module, too
      writeFileSync(file, script);
    }
  }
}
