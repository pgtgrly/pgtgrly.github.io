/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run after worlds check, or pass a Jekyll build directory and optional world names.
// Try the actual front pages, blog and article with each world's styles.
// This checks the mobile cascade, not the pixels of a particular GPU.
import { strict as assert } from 'node:assert';
import { readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { browser } from './open.mjs';

const [site = join(tmpdir(), 'pgtgrly-worlds', 'now', 'site'), ...only] = process.argv.slice(2);
const root = join(site, 'remix');
const read = (file) => readFile(join(root, file), 'utf8');
const names = only.length
  ? only
  : (await readdir(join(root, 'worlds'), { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
assert(names.length, 'Build at least one world first.');
const article = (await readdir(join(root, 'blog'), { recursive: true }))
  .sort()
  .find((f) => f.endsWith('/index.html'));
assert(article, 'Use the built site, including the blog.');
const base = await read('parts/base.css');
const blog = await read('blog/index.html');
const post = await read(join('blog', article));
const b = await browser();
try {
  const page = await b.newPage({
    viewport: { width: 393, height: 702 },
    deviceScaleFactor: 2.75,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await page.route('**/*', (route) => route.abort());
  // Mount just the markup and styles. No scene setup, analytics or motion.
  await page.evaluate(
    ({ base, blog, post }) => {
      const sheet = document.createElement('style');
      sheet.textContent = base;
      document.head.append(sheet);
      const style = document.createElement('style');
      document.head.append(style);
      const body = (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('script,iframe,link,style,noscript').forEach((el) => el.remove());
        return document.adoptNode(doc.body);
      };
      const index = body(blog);
      const story = body(post);
      const test = (el, mode, errors) => {
        document.documentElement.className = mode;
        if (document.body !== el) document.body.replaceWith(el);
        const nodes = el.querySelectorAll(
          'p:not(.exits,.nav,.menu,.top),li,h2,h3,dd,dt,figcaption,blockquote,.prose,.apps,.inner h1,main a,footer a',
        );
        const seen = new Set();
        for (const node of nodes) {
          const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          for (let text; (text = texts.nextNode());) {
            const e = text.parentElement;
            if (!text.data.trim() || seen.has(e) || e.closest('svg,template,script,style,.vh')) continue;
            seen.add(e);
            if (getComputedStyle(e).textShadow !== 'none')
              errors.add(el.className + ' ' + e.localName + ' ' + text.data.trim().slice(0, 34));
          }
        }
        return seen.size;
      };
      window.verify = ({ html, css }) => {
        style.textContent = css;
        const front = body(html);
        const errors = new Set();
        // Include rules for the illustrated surfaces as well as the plain page.
        const count = [
          test(front, '', errors),
          test(front, 'js lit drawn ready on', errors),
          test(index, 'js', errors),
          test(story, 'js', errors),
        ];
        return { count, errors: [...errors] };
      };
    },
    { base, blog, post },
  );
  let total = 0;
  const failed = [];
  for (const name of names) {
    const html = await read(join('worlds', name, 'index.html'));
    const css = await read(join('worlds', name, 'site.css'));
    const { count, errors } = await page.evaluate((p) => window.verify(p), { html, css });
    assert(
      count.every((n) => n > 0),
      name + ' is missing a reading area',
    );
    total += count.reduce((a, b) => a + b);
    for (const error of errors) failed.push(name + ' ' + error);
  }
  assert.deepEqual(failed, []);
  console.log(
    'Checked ' +
      total +
      ' mobile text elements across ' +
      names.length +
      ' worlds, blog indexes and articles.',
  );
} finally {
  await b.close();
}
