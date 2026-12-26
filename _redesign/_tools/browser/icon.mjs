/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws icon.svg as the picture for phones, and all icons on one sheet as they look in a browser's tabs.
//
//   node icon.mjs '{"side": 180, "sheet": "/…/icons.png", "icons": [{"name": "cola", "svg": "/…/icon.svg", "to": "/…/icon.png", "colour": "#300"}]}'
//
// An icon without "to" is only put on the sheet.
import process from 'node:process';
import { readFileSync } from 'node:fs';
import { browser } from './open.mjs';

const { icons, side, sheet } = JSON.parse(process.argv[2]);
const say = (o) => console.log(JSON.stringify(o));
const b = await browser();
const address = (i) => 'data:image/svg+xml;base64,' + readFileSync(i.svg).toString('base64');

const one = await b.newPage({ viewport: { width: side, height: side } });
for (const icon of icons.filter((i) => i.to)) {
  await one.setContent(
    `<body style="margin:0;background:${icon.colour}"><img src="${address(icon)}" width="${side}" height="${side}" style="display:block">`,
  );
  const ok = await one.evaluate(() =>
    document.images[0].decode().then(
      () => true,
      () => false,
    ),
  );
  if (ok) await one.screenshot({ path: icon.to });
  say({ name: icon.name, ok });
}

// each icon three times on a light tab and three times on a dark one, with its name under it
const COLUMNS = Math.min(6, icons.length);
const tab = (icon, kind) =>
  `<p class="${kind}">` +
  [64, 32, 16].map((w) => `<img src="${address(icon)}" width="${w}" height="${w}">`).join('') +
  '</p>';
const cells = icons.map((i) => `<li>${tab(i, 'light')}${tab(i, 'dark')}<b>${i.name}</b></li>`);
const all = await b.newPage({
  viewport: { width: COLUMNS * 330 + 20, height: 100 },
  deviceScaleFactor: 2,
});
await all.setContent(`<style>
  body { margin: 0; padding: 10px; background: #dee1e6; font: 14px system-ui, sans-serif; }
  ul { display: grid; grid-template-columns: repeat(${COLUMNS}, 330px); margin: 0; padding: 0; list-style: none; }
  li { padding: 6px; }
  p { display: inline-flex; align-items: center; gap: 10px; box-sizing: border-box; width: 159px; margin: 0; padding: 10px; }
  .light { background: #fff; }
  .dark { background: #35363a; }
  b { display: block; font-weight: 500; }
</style><ul>${cells.join('')}</ul>`);
await all.evaluate(() => Promise.allSettled([...document.images].map((i) => i.decode())));
await all.screenshot({ path: sheet, fullPage: true });
say({ sheet });
await b.close();
