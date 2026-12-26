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
  await page.goto(`${url}/remix/${more}`, { waitUntil: 'load' });
  return settle(page);
};

await visitor(async (page) => {
  const first = await front(page);
  ask('/remix/ gives a world', first && first !== 'plain', first);
  ask('the address stays /remix/', new URL(page.url()).pathname === '/remix/', page.url());
  await page.goto(`${url}/remix/blog/`);
  ask('the blog wears the same world', (await settle(page)) === first);
});

// the front page is Pranav's own, and from it /remix/ gives a new world each time. The addresses of the first evening lead on
await visitor(async (page) => {
  const at = () => page.url().slice(url.length);
  await front(page, '?look=cola');
  await page.goto(`${url}/`);
  await page.waitForTimeout(2000);
  const life = await page.evaluate(
    async (png) => {
      const picture = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob());
      const { width, height } = picture;
      const flat = new OffscreenCanvas(width, height).getContext('2d');
      flat.drawImage(picture, 0, 0);
      const dots = flat.getImageData(width * 0.55, 0, width * 0.45, height * 0.9).data;
      let warm = 0; // the newest cells are orange, and nothing else on that side of the page is
      for (let i = 0; i < dots.length; i += 4) if (dots[i] > 120 && dots[i] > dots[i + 1] * 1.6) warm++;
      return warm;
    },
    (await page.screenshot({ type: 'png' })).toString('base64'),
  );
  ask('the front page draws the Game of Life', life > 2000, `${life} orange dots`);
  ask('and it can be paused', await page.getByRole('button', { name: 'Pause life' }).isVisible());
  await page.click('a[href="/remix/"]');
  ask('its link gives a new world', ((await settle(page)) ?? 'cola') !== 'cola' && at() === '/remix/', at());
  for (const [from, to] of [
    ['/looks/sunbeam/?u=2#work', '/remix/worlds/sunbeam/?u=2#work'],
    ['/looks/', '/remix/worlds/'],
    ['/worlds/', '/remix/worlds/'],
    ['/plain/', '/remix/plain/'],
    ['/about/', '/remix/about/'],
    ['/?look=sunbeam', '/remix/?look=sunbeam'],
    ['/remix/nothing/', '/remix/404.html'],
  ]) {
    await page.goto(url + from).catch(() => {}); // it moves on while it loads
    await page.waitForURL(url + to, { timeout: 15000 }).catch(() => {});
    ask(`${from} leads to ${to}`, at() === to, at());
  }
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
    ask(what, now === asked && new URL(page.url()).pathname === '/remix/', `${now} at ${page.url()}`);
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
  await page.evaluate(() => document.querySelector('a[href="/remix/blog/"]').click());
  await page.waitForURL(/\/remix\/blog\//);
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
  await page.goto(`${url}/remix/worlds/`);
  const links = await page.locator('a[href*="/remix/worlds/"], a[href*="look="]').count();
  ask('/remix/worlds/ shows them all', links >= worlds, `${links} links`);
  ask('/remix/worlds/ says how many were seen', /\d/.test(await page.locator('main').innerText()));
});

await visitor(
  async (page) => {
    await page.goto(`${url}/remix/`);
    await page.waitForTimeout(600);
    ask(
      'a search engine stays on /remix/ and reads the words',
      new URL(page.url()).pathname === '/remix/' && /OpenSearch/.test(await page.locator('body').innerText()),
    );
  },
  { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
);

await visitor(
  async (page) => {
    await page.goto(`${url}/remix/`);
    ask('without a script the words are there', /OpenSearch/.test(await page.locator('body').innerText()));
  },
  { javaScriptEnabled: false },
);
await b.close();
