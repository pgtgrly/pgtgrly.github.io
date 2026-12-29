/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light every carving once through its actual glass. This is an offline tool.
// It reads the same local source modules that the workshop uses, without a build.
import { browser } from '../../_tools/browser/open.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = new URL('../assets/site/', import.meta.url);
const root = new URL('../../', import.meta.url);
const name = (await readFile(new URL('_base/_data/things.yml', root), 'utf8'))
  .match(/^name:\s*(.+)$/m)[1]
  .trim();
const out = process.argv[2] || fileURLToPath(new URL('glass/lights.js', here));
const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const size = 64;
const lights = {};
let notches;

// Compact the light samples separately for each miniature. Dark blue and
// snow, for example, don't need to share their palette with a copper town.
function index(values) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  const samples = Array.from(counts, ([key, n]) => ({ key, n, c: [key >> 12, (key >> 6) & 63, key & 63] }));
  function cluster(list) {
    const n = list.reduce((sum, p) => sum + p.n, 0);
    const mean = [0, 1, 2].map((k) => list.reduce((sum, p) => sum + p.c[k] * p.n, 0) / n);
    const spread = mean.map((v, k) => list.reduce((sum, p) => sum + (p.c[k] - v) ** 2 * p.n, 0));
    const weight = Math.max(...spread);
    return { list, mean, weight, channel: spread.indexOf(weight) };
  }
  const groups = [cluster(samples)];
  while (groups.length < 64) {
    groups.sort((a, b) => b.weight - a.weight);
    const { weight, list, mean, channel: k } = groups[0];
    if (!weight) break;
    const left = [],
      right = [];
    for (const p of list) (p.c[k] < mean[k] ? left : right).push(p);
    groups[0] = cluster(left);
    groups.push(cluster(right));
  }
  // Two refinements before rounding the 6-bit light values.
  for (let step = 0; step < 2; step++) {
    const buckets = groups.map(() => []);
    for (const p of samples) {
      let best = Infinity,
        slot = 0;
      for (let k = 0; k < groups.length; k++) {
        const m = groups[k].mean,
          c = p.c;
        const d = (m[0] - c[0]) ** 2 + (m[1] - c[1]) ** 2 + (m[2] - c[2]) ** 2;
        if (d < best) {
          best = d;
          slot = k;
        }
      }
      buckets[slot].push(p);
    }
    groups.splice(0, groups.length, ...buckets.filter((b) => b.length).map(cluster));
  }
  const slots = new Map();
  for (const [i, g] of groups.entries()) for (const p of g.list) slots.set(p.key, charset[i]);
  const palette = groups.map((g) => g.mean.map((v) => charset[Math.round(v)]).join('')).join('');
  return palette.padEnd(192, 'A') + values.map((v) => slots.get(v)).join('');
}

const b = await browser();
try {
  const p = await b.newPage();
  await p.route('**/*', async (route) => {
    // The private origin exists only in this Playwright page. No HTTP
    // requests leave the process.
    const u = new URL(route.request().url());
    if (u.origin !== 'http://workshop.test') return route.abort();
    if (u.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><title>Glass</title><script id="site-words" type="application/json">' +
          JSON.stringify({ name }) +
          '</script>',
      });
    const file = u.pathname.slice(1);
    if (!/^[a-z0-9/_.-]+[.]js$/i.test(file) || file.includes('..')) return route.abort();
    const from = file.startsWith('kit/')
      ? new URL('_kit/assets/site/', root)
      : file === 'words.js'
        ? new URL('_base/assets/site/', root)
        : here;
    return route.fulfill({ contentType: 'text/javascript', path: fileURLToPath(new URL(file, from)) });
  });
  await p.goto('http://workshop.test/');
  const slugs = await p.evaluate(async (size) => {
    const [T, { Tiny }, { Mini }, { Ball }, { Shadow }, { all, seed, recipe }] = await Promise.all([
      import('/kit/three.min.js'),
      import('/tiny/parts.js'),
      import('/glass/mini.js'),
      import('/glass/ball.js'),
      import('/glass/shadow.js'),
      import('/tiny/all.js'),
    ]);
    const r = new T.WebGLRenderer();
    if (!r.getContext().getExtension('EXT_color_buffer_float'))
      throw Error('This renderer needs float colour buffers.');
    const side = 2 * size;
    const target = new T.WebGLRenderTarget(side, side, { type: T.FloatType });
    const shadow = new Shadow(256);
    const cam = new T.PerspectiveCamera(20, 1, 0.1, 200);
    const scene = new T.Scene();
    const radius = 0.77,
      c = new T.Vector3(0, 8, 1.3),
      eye = new T.Vector3(0, 4, 34);
    cam.position.copy(eye);
    cam.lookAt(c);
    cam.fov = (Math.asin(radius / eye.distanceTo(c)) * 360) / Math.PI;
    cam.updateProjectionMatrix();
    const rgba = new Float32Array(side * side * 4);
    const value = (i) => rgba[i];
    const light = (i) => {
      const v = 0.25 * (value(i) + value(i + 4) + value(i + side * 4) + value(i + side * 4 + 4));
      if (!Number.isFinite(v)) throw Error('Nonfinite sample');
      return Math.round(63 * Math.cbrt(Math.min(1, Math.max(0, v / 6))));
    };
    window.sample = (name) => {
      const id = seed(name);
      const tiny = new Tiny(id % 997);
      const plan = recipe(name);
      plan.draw(tiny);
      const mini = new Mini(tiny, plan.weather, id % 997);
      const ball = new Ball({ back: plan.back?.[0], strength: plan.back?.[1] ?? 0, tint: plan.tint });
      mini.tick(60);
      mini.stand(c, radius, eye);
      ball.stand(c, radius);
      shadow.cast(r, mini);
      scene.add(ball.far, mini.group);
      ball.far.position.copy(c);
      ball.far.scale.setScalar(radius);
      r.setRenderTarget(target);
      r.setClearColor(0);
      r.render(scene, cam);
      r.readRenderTargetPixels(target, 0, 0, side, side, rgba);
      scene.clear();
      for (const mesh of mini.group.children) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      ball.far.material.dispose();
      ball.near.material.dispose();
      const cells = [];
      for (let y = 0; y < side; y += 2)
        for (let x = 0; x < side; x += 2) {
          const k = (y * side + x) * 4;
          cells.push((light(k) << 12) | (light(k + 1) << 6) | light(k + 2));
        }
      if (!cells.some(Boolean)) throw Error('Empty globe for ' + name);
      return cells;
    };
    return [...Object.keys(all).sort(), '_winter'];
  }, size);

  notches = await p.evaluate(
    async ({ name, n }) => {
      const { lettering, spread } = await import('/room/name.js');
      const holes = (narrow) => spread(lettering(name, narrow).strokes, n).holes;
      return { name, wide: holes(false), narrow: holes(true) };
    },
    { name, n: slugs.length - 1 },
  );
  for (const slug of slugs) {
    const array = await p.evaluate((name) => window.sample(name), slug);
    lights[slug] = index(array);
  }
} finally {
  await b.close();
}

const notice = (await readFile(new URL('scene.js', here), 'utf8')).split('\n')[0];
const body = [
  notice,
  '// Precomputed light through the carved glass, generated by _src/prelight.mjs.',
  '// Each name has 64 RGB triples followed by one palette index per sample.',
  'export const size = ' + size + ';',
  "export const alphabet = '" + charset + "';",
  '// prettier-ignore',
  'export const light = {',
  ...Object.entries(lights).map(([slug, values]) => {
    const key = /^[a-z_][a-z0-9_]*$/i.test(slug) ? slug : "'" + slug + "'";
    return '  ' + key + ": '" + values + "',";
  }),
  '};',
  '',
].join('\n');
const copper = [
  notice,
  '// Indices along the copper pipe, generated by _src/prelight.mjs.',
  '// The first entry is the number of possible hanging points.',
  '// prettier-ignore',
  'export const notches = ' + JSON.stringify(notches) + ';',
  '',
].join('\n');
await writeFile(out, body);
await writeFile(process.argv[2] ? out + '.notches.js' : new URL('room/notches.js', here), copper);
console.log(Object.keys(lights).length + ' carvings, ' + gzipSync(body).length + ' bytes compressed');
