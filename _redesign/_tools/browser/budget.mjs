/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run with node _redesign/_tools/browser/budget.mjs. All requests stay in Playwright.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { browser } from './open.mjs';

const origin = 'https://workshop.invalid/';
const source = (file) => readFile(new URL('../../_base/' + file, import.meta.url), 'utf8');
const head = await source('_includes/site-head.html');
assert.ok(head.includes('{% include level.html %}'), 'The head no longer makes the first guess');
const pick = (await source('_includes/level.html'))
  .match(/<script>[\s\S]*?<\/script>/)?.[0]
  ?.replace(/\{\{[^}]*\}\}/, 'false');
assert.ok(pick, 'Missing early device check');
const scripts = new Map();
for (const file of ['surface', 'reader', 'journey', 'apps', 'words', 'changes']) {
  scripts.set('/' + file + '.js', await source('assets/site/' + file + '.js'));
}

const b = await browser();
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 3,
    reducedMotion: 'no-preference',
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const body = scripts.get(url.pathname);
    if (body) return route.fulfill({ body, contentType: 'text/javascript' });
    if (url.pathname !== '/') return route.fulfill({ status: 204 });
    const device = url.searchParams.get('device');
    return route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <script>
          const d = ${device};
          Object.defineProperties(navigator, {
            deviceMemory: { value: d.memory }, hardwareConcurrency: { value: d.cores },
            connection: { value: d.network }
          });
        </script>
        ${pick}
        <style>
          body { margin:0 }
          header, section { height:100vh }
          canvas { position:fixed;inset:0;pointer-events:none;width:100%;height:100% }
          button { margin:40px;width:54px;height:54px }
        </style>
        <header data-stop="name"><h1>Opening</h1></header>
        <canvas class="world" aria-hidden="true"></canvas>
        <section data-stop="studio" class="stop">
          <div class="label"><div class="apps-nav"><button data-step="1">Next</button></div></div>
        </section>
        <section data-stop="end"></section>`,
    });
  });
  const cases = [
    [{}, false],
    [{ cores: 4 }, false], // every iPhone: four cores, and no word about its memory
    [{ cores: 8, memory: 4 }, false], // 4 or 6 GB. Its frames will say
    [{ cores: 8, memory: 8 }, false],
    [{ cores: 4, memory: 8 }, false],
    [{ cores: 8, memory: 2 }, true], // a cheap Android phone with 3 GB
    [{ cores: 2, memory: 16 }, false], // not enough to go by. Its frames will say
    [{ cores: 8, network: { saveData: true } }, true],
    [{ cores: 2, memory: 2 }, false, '&quality=full'],
    [{ cores: 8 }, false, '&quality=lower'],
    [{ cores: 12 }, true, '&quality=low&more=1'],
  ];
  for (const [device, low, query = ''] of cases) {
    await p.goto(origin + '?device=' + encodeURIComponent(JSON.stringify(device)) + query);
    const bill = await p.evaluate(async () => {
      const { lowPower, sceneRatio, surface, sampleLimit } = await import('./surface.js');
      const root = document.documentElement;
      // Simulate an implementation which can only do multisampling at 4×.
      // 2× there must not silently allocate 4×.
      let options,
        queries = 0;
      const gl = {
        getExtension: () => ({}),
        getInternalformatParameter: () => {
          queries++;
          return [4];
        },
      };
      const canvas = {
        getContext(kind, init) {
          options = init;
          return kind === 'webgl2' && gl;
        },
      };
      if (!window.WebGL2RenderingContext) window.WebGL2RenderingContext = class {};
      const ready = await surface(canvas, { antialias: true, depth: true });
      const available = sampleLimit(gl);
      const huge = sceneRatio(3840, 2160, 3, 1, 3000000, 8192);
      const den = sceneRatio(390, 844, 2, 1, 2000000, 8192);
      const tiny = sceneRatio(390, 844, 1, 0.42, 2000000, 8192);
      return {
        attr: root.hasAttribute('data-low-power'),
        lowPower,
        ready,
        msaa: [available(2), available(4)],
        queries,
        options,
        den,
        tiny,
        huge: Math.round(3840 * 2160 * huge * huge),
      };
    });
    assert.equal(bill.attr, low, JSON.stringify(device) + query);
    assert.equal(bill.lowPower, low);
    assert.ok(bill.ready && bill.options.depth);
    assert.equal(bill.options.powerPreference, low ? 'low-power' : 'high-performance');
    assert.equal(bill.options.antialias, !low);
    assert.deepEqual(bill.msaa, [0, low ? 0 : 4]);
    assert.equal(bill.queries, low ? 0 : 2);
    assert.equal(bill.den, low ? 1.25 : 2);
    assert.equal(bill.tiny, 0.42);
    assert.equal(bill.huge, low ? 690000 : 3000000);
  }

  // A finger may already be on its way when a late scene moves the label.
  const position = await p.evaluate(async () => {
    const { fitLabels, holdApp } = await import('./reader.js');
    const button = document.querySelector('button');
    const panel = button.parentElement.parentElement;
    button.onclick = () => {
      button.textContent = 'Done';
    };
    fitLabels(true);
    button.scrollIntoView({ block: 'center' });
    const box = button.getBoundingClientRect();
    const target = holdApp();
    panel.style.marginTop = '184px';
    scrollTo({ top: target(), behavior: 'instant' });
    return {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      height: panel.style.getPropertyValue('--full'),
      expected: panel.offsetHeight + 'px',
    };
  });
  assert.equal(position.height, position.expected);
  await p.touchscreen.tap(position.x, position.y);
  assert.equal(await p.locator('button').textContent(), 'Done');

  const recovery = await p.evaluate(async () => {
    const { leaveScene } = await import('./reader.js');
    const button = document.querySelector('button');
    button.onclick = () => {
      button.textContent = 'Again';
    };
    const restore = leaveScene();
    document.querySelector('header').style.height = '45vh';
    button.parentElement.parentElement.style.marginTop = '';
    restore();
    const box = button.getBoundingClientRect();
    return box.top + box.height / 2;
  });
  assert.ok(Math.abs(position.y - recovery) < 2);
  await p.touchscreen.tap(position.x, position.y);
  assert.equal(await p.locator('button').textContent(), 'Again');

  const draw = await p.evaluate(async () => {
    const { journey } = await import('./journey.js');
    const canvas = document.querySelector('canvas');
    const root = document.documentElement;
    let frames = 0;
    const s = journey({
      gl: {},
      draw() {
        frames++;
      },
      settle: 0,
    });
    const initial = {
      frames,
      low: s.low,
      pixels: canvas.width * canvas.height,
      ready: root.classList.contains('lit'),
    };
    canvas.dispatchEvent(new Event('webglcontextlost'));
    s.act(() => {});
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { initial, frames, lost: !root.matches('.drawn, .lit') };
  });
  assert.ok(draw.initial.ready && draw.initial.low && draw.initial.frames > 0);
  assert.ok(draw.initial.pixels > 300000 && draw.initial.pixels < 563000);
  assert.ok(draw.lost && draw.frames === draw.initial.frames);
  assert.deepEqual(errors, []);
  console.log(
    'Passed ' + cases.length + ' device profiles, native taps after reflow and fallback, and graphics loss.',
  );
} finally {
  await b.close();
}
