/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Exercise all nine real touch origins in each direction. Run with
// node _redesign/_tools/browser/swipe-test.mjs. Does not need a site build.
import { strict as assert } from 'node:assert';
import { browser } from './open.mjs';
import { swipes } from './hands.mjs';

const b = await browser();
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.setContent(`<!doctype html>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      body {margin:0;height:300vh}
      #map {position:fixed;inset:44% 40%;touch-action:none}
    </style>
    <div id="map"></div>`);
  const session = await page.context().newCDPSession(page);
  for (const start of [0, 1688]) {
    await page.evaluate((top) => scrollTo(0, top), start);
    await page.evaluate(() => (document.querySelector('#map').hidden = false));
    assert.deepEqual(await swipes(page, session), ['(195,422)']);
    await page.evaluate(() => (document.querySelector('#map').hidden = true));
    assert.deepEqual(await swipes(page, session), []);
    assert.equal(await page.evaluate(() => scrollY), start);
  }
  console.log('Both directions passed. Only the map blocked a swipe.');
} finally {
  await b.close();
}
