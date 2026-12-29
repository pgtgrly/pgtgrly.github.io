/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The opening links can change after the camera has stopped scrolling.
// Run with node _redesign/_tools/browser/menu-test.mjs. No build or network needed.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { browser } from './open.mjs';
import { menu } from './menu.mjs';

const origin = 'https://menu.invalid/';
const links = '<a href="/blog/">Blog</a><a href="/resume">Résumé</a><a href="/studio">Studio</a>';
const page = `<!doctype html><html lang="en"><meta charset="utf-8">
  <link href="/base.css" rel="stylesheet">
  <style>
    body{margin:0;min-height:200vh}
    .original{display:flex;gap:1rem}
    .original a{height:44px}
    .edge{transform:translate(-.5px,-.5px)}
    .clipped{transform:translateY(-3px)}
    .wrapped a:last-child{transform:translateY(50px)}
    .away{opacity:0;pointer-events:none}
    aside{display:none;position:fixed;width:100vw;inset:0 auto auto 0;height:62px}
    aside.on{display:block}
    aside button{width:100%;height:100%}
    footer{position:absolute;top:40%;display:grid;grid-template-columns:repeat(2, 1fr)}
  </style>
  <body>
    <template id="site-menu"><nav id="site-links" hidden>${links}</nav></template>
    <header><nav class="original">${links}</nav></header>
    <aside data-stop="talks"><button>More talks</button></aside>
    <footer><a href="/resume">Résumé</a><a href="/blog/">Blog</a>
      <a href="/">Home</a><a href="/studio">Studio</a></footer>
    <script type="module">
      import {keepMenu} from '/site-menu.js';
      keepMenu(document.getElementById('site-menu'));
    </script>
  </body></html>`;
const source = async (file) => readFile(new URL('../../_base/assets/site/' + file, import.meta.url), 'utf8');
const files = new Map([
  ['', ['text/html', page]],
  ['base.css', ['text/css', await source('base.css')]],
  ['site-menu.js', ['text/javascript', await source('site-menu.js')]],
]);

const b = await browser();
try {
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (r) => {
    const name = r.request().url().slice(origin.length);
    const file = files.get(name);
    return file ? r.fulfill({ contentType: file[0], body: file[1] }) : r.fulfill({ status: 204 });
  });
  const row = p.locator('#site-links');
  const check = async (show, why) => {
    await p.evaluate(async () => {
      for (let i = 0; i < 4; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    assert.equal(await row.isVisible(), show, why);
    assert.deepEqual(await p.evaluate(menu), [], why);
  };
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto(origin);
    await check(false, 'The opening links are enough.');
    // Anchoring a post at the foot of the screen can leave the opening
    // row on a fractional pixel at its top (All Sides).
    await p.evaluate(() => (document.querySelector('header').className = 'edge'));
    await check(false, 'A fraction of a pixel does not call for a second row.');
    await p.evaluate(() => (document.querySelector('header').className = 'clipped'));
    await check(true, 'Keep the menu when the opening links are clipped.');
    await p.evaluate(() => (document.querySelector('header').className = ''));
    await check(false, 'Back at the start of the page.');
    // No scroll or resize to tell us about the switch to another scene.
    await p.evaluate(() => document.querySelector('header').classList.add('away'));
    await check(true, 'Dispersed footer links cannot replace the row.');
    await p.evaluate(() => (document.querySelector('header').className = 'wrapped'));
    await check(true, 'Studio on the next line is not a single menu.');
    await p.evaluate(() => (document.querySelector('header').className = ''));
    await check(false, 'The original menu has returned.');
    await p.evaluate(() => (document.querySelector('header').inert = true));
    await check(true, 'The visible links are inert.');
    await p.evaluate(() => document.querySelector('aside').classList.add('on'));
    await check(true, 'The next stop put a button across the top.');
    // The same reader may turn the page with the keyboard, leaving focus
    // on a link. New text still needs a clear place, even before blur.
    const resume = row.getByRole('link', { name: 'Résumé' });
    await resume.focus();
    // Put a canvas text boundary under the row. No scroll event.
    await row.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const art = document.createElement('canvas');
      art.dataset.menuClear = 'title';
      art.style.cssText =
        'position:fixed;pointer-events:none;left:' +
        r.left +
        'px;top:' +
        r.top +
        'px;width:' +
        r.width +
        'px;height:' +
        r.height +
        'px';
      document.body.append(art);
    });
    await check(true, 'Make room for words painted by a scene while a link is focused.');
    assert.ok(await resume.evaluate((el) => el === document.activeElement));
    await p.evaluate(() => {
      document.querySelector('canvas').remove();
      // Several scenes scroll to their own stop on keyboard navigation.
      // Moving focus within the same link must not ask them to jump.
      const header = document.querySelector('header');
      header.addEventListener('focusin', () => (header.dataset.jumped = 'yes'));
      document.querySelector('aside').classList.remove('on');
      document.querySelector('header').inert = false;
    });
    await check(false, 'The original menu takes the focus back.');
    assert.equal(await p.evaluate(() => document.activeElement.closest('header')?.localName), 'header');
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Résumé');
    assert.equal(await p.evaluate(() => scrollY), 0);
    const jumped = () => p.evaluate(() => document.querySelector('header').dataset.jumped);
    assert.equal(await jumped(), undefined, 'A focus transfer must not start a camera move.');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Studio');
    assert.equal(await jumped(), 'yes', 'Normal keyboard navigation still reaches scene handlers.');
    await p.evaluate(() => {
      document.querySelector('header').inert = true;
    });
    await check(true, 'Only the supplemental menu can be used again.');
    await row.evaluate((el) => {
      el.hidden = true;
    });
    assert.ok((await p.evaluate(menu)).includes('site links are scattered'));
    console.log(
      width +
        ' × ' +
        height +
        ' opening, edges, scene change, wrap, return, inert links, painted title and focus passed',
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
