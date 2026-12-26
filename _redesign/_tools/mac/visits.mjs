/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Does the front page give out worlds the way it should? One line for each question, ✓ or ✗.
//
//   node visits.mjs '{"url": "http://localhost:4000", "worlds": 112}'
import process from 'node:process';
import { browser, UP } from '../browser/open.mjs';

const { url, worlds } = JSON.parse(process.argv[2]);
const b = await browser();
const ask = (what, ok, more = '') =>
  console.log(`${ok ? '✓' : '✗'} ${what}${ok || !more ? '' : ': ' + more}`);

async function visitor(use, how = {}) {
  const context = await b.newContext({ viewport: { width: 1280, height: 800 }, ...how });
  const page = await context.newPage();
  await page.route(/googletagmanager|google-analytics/, (r) => r.abort());
  try {
    await use(page, context);
  } catch (e) {
    ask('this part ran to its end', false, e.message.split('\n')[0]);
  }
  await context.close();
}
const world = (page) => page.evaluate(() => document.documentElement.dataset.look);
const kept = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('looks')));
const settle = async (page) => {
  await page.waitForFunction(
    // the front page itself is hidden while it hands over to the world
    () =>
      document.readyState === 'complete' &&
      document.documentElement.dataset.look &&
      document.documentElement.style.visibility !== 'hidden' &&
      document.querySelector('h1'),
    null,
    { timeout: 30000 },
  );
  await page.waitForTimeout(400);
  return world(page);
};
const front = async (page, more = '') => {
  await page.goto(`${url}/${more}`, { waitUntil: 'load' });
  return settle(page);
};

await visitor(async (page) => {
  const first = await front(page);
  ask('the front page gives a world', first && first !== 'plain', first);
  ask('the address stays that of the front page', new URL(page.url()).pathname === '/', page.url());
  await page.goto(`${url}/blog/`);
  ask('the blog wears the same world', (await settle(page)) === first);
});

// a world starts over when a phone is turned, and when the 3D was taken away and given back. It is still that world then
await visitor(async (page) => {
  const over = async (asked, what, act) => {
    await front(page, '?look=' + asked);
    await page.waitForFunction((up) => new RegExp(up).test(document.documentElement.className), UP.source, {
      timeout: 60000,
    });
    const done = await Promise.all([page.waitForNavigation({ timeout: 40000 }), act()]).catch((e) => e);
    const now = done instanceof Error ? done.message.split('\n')[0] : await settle(page);
    ask(what, now === asked && new URL(page.url()).pathname === '/', `${now} at ${page.url()}`);
  };
  await over('popup', 'a turned phone keeps its world', () =>
    page.setViewportSize({ width: 500, height: 900 }),
  );
  await over('slime', 'a world whose 3D was taken away comes back', () =>
    page.evaluate(() => {
      const card = document
        .querySelector('canvas.dish')
        .getContext('webgl2')
        .getExtension('WEBGL_lose_context');
      card.loseContext();
      setTimeout(() => card.restoreContext(), 700);
    }),
  );
});

await visitor(async (page) => {
  const seen = new Set();
  for (let i = 0; i < 12; i++) seen.add(i ? (await page.reload(), await settle(page)) : await front(page));
  ask('twelve reloads give twelve worlds', seen.size === 12, `${seen.size}`);
  ask('and it remembers them', (await kept(page)).seen.length === 12);
  const now = await world(page);
  await page.evaluate(() => document.querySelector('a[href="/blog/"]').click());
  await page.waitForURL(/\/blog\//);
  ask('a link to the blog keeps the world', (await settle(page)) === now);
  await page.goBack();
  ask('and so does the back button', (await settle(page)) === now);
});

await visitor(async (page) => {
  await front(page, '?look=cola');
  ask('?look= gives the world that was asked for', (await world(page)) === 'cola');
  await front(page, '?look=another');
  ask('?look=another gives another one', !['cola', 'plain'].includes(await world(page)));
  await front(page, '?look=plain');
  ask('the plain page can be had', (await world(page)) === 'plain');
  await front(page);
  ask('and whoever chose it keeps it', (await world(page)) === 'plain');
});

await visitor(async (page) => {
  await page.goto(`${url}/worlds/`);
  const links = await page.locator('a[href*="/looks/"], a[href*="look="]').count();
  ask('/worlds/ shows them all', links >= worlds, `${links} links`);
  ask('/worlds/ says how many were seen', /\d/.test(await page.locator('main').innerText()));
});

await visitor(
  async (page) => {
    await page.goto(`${url}/`);
    await page.waitForTimeout(600);
    ask(
      'a search engine stays on the front page and reads the words',
      new URL(page.url()).pathname === '/' && /OpenSearch/.test(await page.locator('body').innerText()),
    );
  },
  { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
);

await visitor(
  async (page) => {
    await page.goto(`${url}/`);
    ask('without a script the words are there', /OpenSearch/.test(await page.locator('body').innerText()));
  },
  { javaScriptEnabled: false },
);
await b.close();
