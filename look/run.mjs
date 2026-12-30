/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './serve.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const { chromium } = await import('playwright');
const job = JSON.parse(fs.readFileSync(here + '/job.json'));
const names = process.argv[2].split(' ');
const site = fs.existsSync('built') ? await serve(path.resolve('built')) : '';
const open = () => chromium.launch({ ignoreDefaultArgs: job.bars ? ['--hide-scrollbars'] : [], args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mode = await import('./' + job.mode + '.mjs');
const left = names.slice();
await Promise.all(Array.from({ length: job.atOnce ?? 1 }, async () => {
  let b = await open();
  for (let name; (name = left.shift()); ) {
    const from = Date.now();
    try { await Promise.race([mode.default({ b, site, name, job, out: 'out' }), new Promise((_, no) => setTimeout(() => no(new Error('too long')), (job.most ?? 150) * 1000))]); console.log(name, 'done', ((Date.now() - from) / 1000).toFixed(0) + ' s'); }
    catch (e) { console.log(name, 'BROKE', e.message.split('\n')[0]); fs.writeFileSync(`out/${name}.error.txt`, e.message); await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]).catch(() => {}); b = await open(); }
  }
  await b.close().catch(() => {});
}));
process.exit();
