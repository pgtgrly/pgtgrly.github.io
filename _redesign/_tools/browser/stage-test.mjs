/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shared parts that draw for weak phones, tried on their own: the queue (ahead.js), the sheets (sheets.js) and the lantern
// (lantern.js). It draws a few plain boxes, reads the dots back and compares. Run with
// node _redesign/_tools/browser/stage-test.mjs. Does not need a site build.
/* global stage, ready */
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { browser } from './open.mjs';

const base = new URL('../../_base/', import.meta.url);
const server = createServer(async ({ url }, reply) => {
  if (!url.endsWith('.js'))
    return reply.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>');
  const text = await readFile(new URL('.' + url, base)).catch(() => null);
  reply.writeHead(text ? 200 : 404, { 'content-type': 'text/javascript' }).end(text);
}).listen(0);
await new Promise((go) => server.on('listening', go));

const b = await browser();
let failed = 0;
async function test(name, work, look) {
  const page = await b.newPage({ viewport: { width: 200, height: 200 } });
  try {
    await page.goto(`http://localhost:${server.address().port}/`);
    await page.addScriptTag({ content: `(${tools})()` });
    look(await page.evaluate(work));
    console.log('  ✓', name);
  } catch (error) {
    failed++;
    console.log('  ✗', name, '\n   ', error.message);
  }
  await page.close();
}
// what every test below can use in the page
function tools() {
  window.stage = (name) => import(`/assets/site/stage/${name}.js`);
  window.ready = async (parts = {}) => {
    const [{ card }, { sheets }, { lantern }] = await Promise.all(
      ['card', 'sheets', 'lantern'].map(window.stage),
    );
    const canvas = Object.assign(document.createElement('canvas'), { width: 200, height: 200 }),
      gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, alpha: false }),
      kit = card(gl),
      lamp = parts.lamp ? lantern(kit) : null,
      s = sheets(kit, { light: lamp ?? undefined, side: 256, pages: 1 });
    lamp?.size(200, 200);
    await kit.ready();
    const at = (x, y) => {
      const q = new Uint8Array(4);
      gl.readPixels(x, 199 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q);
      return [...q.slice(0, 3)];
    };
    const wipe = () => {
      kit.onto(null);
      gl.viewport(0, 0, 200, 200);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    const box = (colour, w = 40, h = 40) =>
      s.paint(
        w,
        h,
        (c) => {
          c.fillStyle = colour;
          c.fillRect(-w / 2, -h / 2, w, h);
        },
        { fine: 1 },
      );
    const whole = (w, h, colour, how) => {
      const steps = s.canvas(
        w,
        h,
        (c) => {
          c.fillStyle = colour;
          c.fillRect(0, 0, w, h);
        },
        { scale: 1, ...how },
      );
      let pieces = 1,
        out;
      for (out = steps.next(); !out.done; out = steps.next()) pieces++;
      return Object.assign(out.value, { pieces });
    };
    return { gl, kit, lamp, s, at, wipe, box, whole };
  };
}
const RED = [255, 0, 0],
  BLUE = [0, 0, 255],
  BLACK = [0, 0, 0];
const near = (a, b, off = 3) =>
  assert.ok(
    a.every((v, i) => Math.abs(v - b[i]) <= off),
    `${a} is not ${b}`,
  );

try {
  console.log('The queue');
  await test(
    'makes the nearest first, and the one further down of two',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead(),
        order = [];
      next.go(1);
      const all = [3, 0, 2, 1].map((at) => next.add(() => order.push(at), { at }));
      await Promise.all(all);
      return order;
    },
    (order) => assert.deepEqual(order, [1, 2, 0, 3]),
  );
  await test(
    'rests between the steps of a long one, and gives back what it made',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead(),
        seen = [];
      const long = next.add(function* () {
        for (let i = 0; i < 3; i++) {
          seen.push(i);
          yield;
        }
        return 'done';
      });
      await next.hurry();
      return [seen, await long, next.left];
    },
    (out) => assert.deepEqual(out, [[0, 1, 2], 'done', 0]),
  );
  await test(
    'does at once what is asked for at once, and nothing else',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead(),
        made = [];
      next.add(() => made.push('a'), { at: 0 });
      next.add(() => made.push('b'), { at: 9 });
      next.now((job) => job.at === 9);
      return [made, next.left];
    },
    (out) => assert.deepEqual(out, [['b'], 1]),
  );
  await test(
    'makes what is needed here while the page is scrolled, and lets the rest wait',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead(),
        made = [];
      next.go(2);
      const move = setInterval(() => dispatchEvent(new Event('scroll')), 20);
      dispatchEvent(new Event('scroll'));
      next.add(() => made.push('far'), { at: 4 });
      next.add(
        function* () {
          yield;
          made.push('here');
        },
        { at: 2 },
      );
      await new Promise((go) => setTimeout(go, 500));
      const then = [...made];
      clearInterval(move);
      await new Promise((go) => setTimeout(go, 900));
      return [then, made];
    },
    (out) => assert.deepEqual(out, [['here'], ['here', 'far']]),
  );
  await test(
    'goes on after one that failed',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead();
      const bad = next
          .add(() => {
            throw new Error('no paint');
          })
          .catch((e) => e.message),
        good = next.add(() => 'good');
      return Promise.all([bad, good]);
    },
    (out) => assert.deepEqual(out, ['no paint', 'good']),
  );
  await test(
    'waits with what is far away while the page is being scrolled',
    async () => {
      const { ahead } = await stage('ahead'),
        next = ahead();
      let last = 0,
        moved = 0;
      const move = setInterval(() => {
        dispatchEvent(new Event('scroll'));
        last = performance.now();
        if (++moved > 8) clearInterval(move);
      }, 40);
      dispatchEvent(new Event('scroll'));
      const at = await next.add(() => performance.now(), { at: 3 });
      return [moved, at - last];
    },
    ([moved, after]) => {
      assert.equal(moved, 9);
      assert.ok(after >= 160, `${after} ms after the last move`);
    },
  );

  console.log('The sheets');
  await test(
    'stand where they are put, the later one in front',
    async () => {
      const { s, at, wipe, box } = await ready();
      const [red, blue] = [box('#f00'), box('#00f')];
      wipe();
      s.put(red, 60, 60);
      s.put(blue, 80, 60, { size: 0.5 });
      s.draw(200, 200);
      return [at(50, 60), at(80, 60), at(95, 60), at(60, 85)];
    },
    ([a, c, d, e]) => {
      near(a, RED);
      near(c, BLUE);
      near(d, BLACK);
      near(e, BLACK);
    },
  );
  await test(
    'are made larger, moved and turned with the whole view',
    async () => {
      const { s, at, wipe, box } = await ready();
      const red = box('#f00', 40, 10);
      wipe();
      s.look(100, 100, 2, Math.PI / 2);
      s.put(red, 20, 0);
      s.look();
      s.draw(200, 200);
      return [at(100, 140), at(100, 175), at(100, 110), at(120, 140)];
    },
    ([a, c, d, e]) => {
      near(a, RED);
      near(c, RED);
      near(d, RED);
      near(e, BLACK);
    },
  );
  await test(
    'show nothing outside a round hole, which can be wider than it is high',
    async () => {
      const { s, at, wipe, whole } = await ready();
      const red = whole(200, 200, '#f00');
      wipe();
      s.clip(100, 100, 30, 2);
      s.plate(red, 0, 0, 200, 200);
      s.clip();
      s.draw(200, 200);
      return [at(100, 100), at(150, 100), at(100, 150), at(170, 100)];
    },
    ([a, c, d, e]) => {
      near(a, RED);
      near(c, RED);
      near(d, BLACK);
      near(e, BLACK);
    },
  );
  await test(
    'leave out of a plate what something else covers, and nothing more',
    async () => {
      const { s, at, wipe, whole } = await ready();
      const red = whole(200, 200, '#f00');
      wipe();
      s.plate(red, 0, 0, 200, 200, { cut: [60, 60, 140, 140] });
      s.draw(200, 200);
      return [at(100, 100), at(50, 100), at(150, 100), at(100, 50), at(100, 150)];
    },
    ([middle, ...around]) => {
      near(middle, BLACK);
      around.forEach((q) => near(q, RED));
    },
  );
  await test(
    'paint a large picture in pieces that meet without a seam',
    async () => {
      const { s, at, wipe, whole } = await ready();
      const red = whole(400, 700, '#f00');
      wipe();
      s.plate(red, 0, 0, 200, 200);
      s.draw(200, 200);
      return [red.pieces, Array.from({ length: 200 }, (_, y) => at(100, y))];
    },
    ([pieces, rows]) => {
      assert.ok(pieces > 1, 'in one piece');
      rows.forEach((q) => near(q, RED));
    },
  );
  await test(
    'say so when there is no room for another',
    async () => {
      const { box } = await ready();
      try {
        for (let i = 0; i < 9; i++) box('#f00', 120, 120);
      } catch (e) {
        return e.message;
      }
    },
    (said) => assert.equal(said, 'no room for another sheet'),
  );
  await test(
    'change nothing when there is nothing to draw',
    async () => {
      const { s, at, wipe } = await ready();
      wipe();
      s.draw(200, 200);
      return at(100, 100);
    },
    (q) => near(q, BLACK),
  );

  console.log('The lantern');
  await test(
    'lights what is near it, and leaves a shadow behind what is in the way',
    async () => {
      const { lamp, s, at, wipe, box, whole } = await ready({ lamp: true });
      const wall = whole(200, 200, '#fff'),
        post = box('#0f0', 16, 60);
      const round = () => {
        s.plate(wall, 0, 0, 200, 200, { solid: 0 });
        s.put(post, 130, 100, { solid: 1 });
      };
      round();
      lamp.light(s, [[100, 100, 1, 6], null], {
        dim: [0.1, 0.1, 0.1],
        light: [1, 1, 1],
        far: 0.5,
        haze: 0,
        rich: 0,
        thick: 20,
      });
      wipe();
      s.draw(200, 200);
      return { free: at(50, 100), behind: at(152, 100), close: at(92, 100) };
    },
    ({ free, behind, close }) => {
      assert.ok(close[0] > free[0], `no brighter close by: ${close} and ${free}`);
      assert.ok(free[0] > behind[0] * 1.5, `no shadow: ${free} in front and ${behind} behind`);
    },
  );
} finally {
  await b.close();
  server.close();
}
console.log(failed ? `${failed} went wrong.` : 'All of them passed.');
process.exit(failed ? 1 : 0);
