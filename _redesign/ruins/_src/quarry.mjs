/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cuts every stone of the city once, with the world's own code (assets/site/masonry.js), and packs them into
// assets/site/baked/gate.bin and street.bin. stones.js unpacks them in the visitor's browser.
//
//     npm install --no-save @napi-rs/canvas      a canvas for Node: the big letters are traced from one
//     node _redesign/ruins/_src/quarry.mjs       from the root of the repo
//
// Run it again when the name in content/site.yml, the tiles of the word game, or anything that cuts stones has changed.
// Until then the page notices a changed name by itself and carves the front of the gate on the spot.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const REPO = here('../../../');
// a world is laid over the shared files when the site is put together, so an import can mean a file in any of the three
registerHooks({
  resolve(wanted, from, next) {
    if (/^\.\.?\//.test(wanted) && from.parentURL?.startsWith('file:')) {
      const path = fileURLToPath(new URL(wanted, from.parentURL)).replace(/^.*?\/assets\/site\//, '');
      for (const layer of ['ruins', '_kit', '_base']) {
        const file = `${REPO}_redesign/${layer}/assets/site/${path}`;
        if (existsSync(file)) return next(pathToFileURL(file).href, from);
      }
    }
    return next(wanted, from);
  },
});

/* the little of a browser that the code asks for */
const { createCanvas } = await import(process.env.CANVAS ?? '@napi-rs/canvas');
const read = (path) => readFileSync(REPO + path, 'utf8');
const name = /^name:\s*(.+?)\s*$/m.exec(read('content/site.yml'))[1];
const apps = readdirSync(`${REPO}content/_apps`)
  .map((file) => /^spell:\s*\n((?:\s+-\s*.+\n)+)/m.exec(read(`content/_apps/${file}`))?.[1])
  .filter(Boolean)
  .map((list) => ({ spell: ['', [...new Set(list.replace(/[^A-Z]/g, ''))].join('')] })); // every letter of every pair of words
globalThis.document = {
  createElement: () => createCanvas(8, 8),
  getElementById: () => ({ textContent: JSON.stringify({ name, studio: { apps } }) }),
};
globalThis.innerWidth = 390;
globalThis.innerHeight = 844;

const { carve } = await import('../assets/site/masonry.js');
const { FINE, read: unpack } = await import('../assets/site/stones.js');
const { land } = await import('../assets/site/place.js');
const { ground } = await import('../assets/site/kit/nature.js');

const REAL = new Set(['roof', 'zellU', 'carveU']); // these stones follow their picture; all others only say which corner is a window
function pack({ m, g, close, plain }) {
  if (!g.attributes.normal) g.computeVertexNormals();
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    U = g.attributes.uv?.array,
    I = g.index?.array,
    count = I?.length ?? P.length / 3,
    real = REAL.has(m) && U,
    known = new Map(),
    corners = [],
    index = [];
  let tagged = false;
  for (let i = 0; i < count; i++) {
    const v = I ? I[i] : i,
      p = [0, 1, 2].map((k) => Math.round(P[v * 3 + k] * FINE));
    if (p.some((q) => Math.abs(q) > 32767)) throw new Error(`${m} reaches further than the numbers do`);
    let [x, y, z] = [0, 1, 2].map((k) => N[v * 3 + k]);
    const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
    x /= l;
    y /= l;
    if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
    const n = [Math.round(x * 63) + 63, Math.round(y * 63) + 63],
      tag = U && U[v * 2] > 900 ? 1 + (Math.abs(Math.round(U[v * 2 + 1] * 9973)) % 255) : 0,
      uv = real && !tag ? [Math.round(U[v * 2] * 512), Math.round(U[v * 2 + 1] * 512)] : [0, 0];
    if (tag) tagged = true;
    if (uv.some((q) => Math.abs(q) > 32767)) throw new Error(`${m} repeats its picture too often`);
    const key = [p, n, tag, uv].join();
    if (!known.has(key)) {
      known.set(key, corners.length);
      corners.push({ p, n, tag, uv });
    }
    index.push(known.get(key));
  }
  if (tagged && real) throw new Error(`${m} has windows and a picture`);
  const out = [],
    planes = (list) => {
      let was = 0;
      const step = list.map((v) => {
        const d = v - was;
        was = v;
        return ((d << 1) ^ (d >> 31)) & 0xffff;
      });
      out.push(...step.map((d) => d & 255), ...step.map((d) => d >> 8));
    };
  for (const k of [0, 1, 2]) planes(corners.map((c) => c.p[k]));
  for (const k of [0, 1]) for (const c of corners) out.push(c.n[k]);
  if (tagged) for (const c of corners) out.push(c.tag);
  if (real) for (const k of [0, 1]) planes(corners.map((c) => c.uv[k]));
  let top = 0;
  const back = index.map((v) => {
    const d = top - v;
    if (!d) top++;
    return d;
  });
  for (const by of [0, 8, 16]) for (const d of back) out.push((d >> by) & 255);
  const edge = (f) => [0, 1, 2].map((k) => corners.reduce((a, c) => f(a, c.p[k]), corners[0].p[k]));
  return {
    bytes: Buffer.from(out),
    note: {
      m,
      n: corners.length,
      count,
      close,
      plain,
      extra: tagged ? 'tag' : real ? 'uv' : '',
      low: edge(Math.min),
      high: edge(Math.max),
      size: out.length,
    },
  };
}
mkdirSync(here('../assets/site/baked/'), { recursive: true });
for (const load of ['gate', 'street']) {
  const work = carve(load);
  let step;
  while (!(step = work.next()).done);
  const { lots, extra } = step.value,
    list = { lots: {}, extra },
    bytes = [];
  let corners = 0,
    triangles = 0;
  for (const [lot, stones] of Object.entries(lots))
    list.lots[lot] = stones.map((stone) => {
      const { note, bytes: b } = pack(stone);
      bytes.push(b);
      corners += note.n;
      triangles += note.count / 3;
      return note;
    });
  if (load === 'gate') {
    // how high the ground is, in the order in which ground() asks
    const size = { size: 900, n: 144, pack: 2.6, mid: [0, 120] },
      high = [];
    ground((x, z) => (high.push(land(x, z)), 0), size);
    list.extra.ground = { ...size, high: high.filter((_, i) => i % 5 === 0).map((y) => Math.round(y * 200)) };
  }
  list.extra.edges = list.extra.edges?.map(([c, o, e]) => [
    c,
    o,
    JSON.parse(JSON.stringify(e, (_, v) => (typeof v === 'number' ? +v.toFixed(3) : v))),
  ]);
  const head = Buffer.from(JSON.stringify(list)),
    long = Buffer.alloc(4);
  long.writeUInt32LE(head.length);
  const whole = Buffer.concat([long, head, ...bytes]),
    small = gzipSync(whole, { level: 9 });
  writeFileSync(here(`../assets/site/baked/${load}.bin`), small);
  // read it back, the way the page will
  const again = unpack(whole.buffer.slice(whole.byteOffset, whole.byteOffset + whole.length));
  const from = performance.now();
  for (const lot of again.lots) again.lot(lot);
  if (process.argv.includes('--sizes')) {
    let at = 4 + head.length;
    for (const [lot, stones] of Object.entries(list.lots)) {
      const long = stones.reduce((a, o) => a + o.size, 0);
      console.log(
        lot.padEnd(12),
        (gzipSync(whole.subarray(at, (at += long)), { level: 9 }).length / 1024).toFixed(1),
        stones.map((o) => `${o.m} ${o.n}`).join(', '),
      );
    }
  }
  console.log(
    `${load}.bin ${(small.length / 1024).toFixed(0)} kB (the list ${(gzipSync(head).length / 1024).toFixed(0)}), ${Object.keys(lots).length} lots, ${triangles} triangles, ${corners} corners, unpacked in ${(performance.now() - from).toFixed(0)} ms`,
  );
}
