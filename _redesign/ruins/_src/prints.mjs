/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Makes what the light level shows out of pictures of the real city: see assets/site/prints.js.
//
//     node _redesign/ruins/_src/prints.mjs <folder with the upright pictures> <folder with the wide ones> [pup.png]
//
// Each folder holds, for every place on the walk (see PLACES): `<place>-dim.png` and `<place>-lit.png` (the star asleep
// and awake), `<place>.f32` (how far away the city is, in metres, at every knot of a net of nx by ny meshes, from the bottom
// left) and `<place>.json` (nx, ny, and the camera: p, its projection, and m, where it stands, both by columns).
// pup.png has Fetch in 28 cells of 480 x 440, 7 in a row: 8 of the trot from behind, 8 from the side, 4 sitting, 2 sitting
// with his back to us, 6 of the bow. Take them all again when the look of the city, the camera or a place has changed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const { createCanvas, loadImage } = await import(process.env.CANVAS ?? '@napi-rs/canvas');
const [up, wide, pup] = process.argv.slice(2);
const PLACES = [0, 0.5, 1, 2, 2.47, 3, 3.45, 4, 5, 5.45, 6],
  GOOD = 58;
const out = (name) => fileURLToPath(new URL(`../assets/site/prints/${name}`, import.meta.url));
mkdirSync(out(''), { recursive: true });
let sum = 0;
const put = (name, data) => {
  writeFileSync(out(name), data);
  sum += data.length;
  console.log(name.padEnd(18), `${(data.length / 1024).toFixed(0)} kB`);
};
const paint = async (file) => {
  const image = await loadImage(readFileSync(file)),
    c = createCanvas(image.width, image.height);
  c.getContext('2d').drawImage(image, 0, 0);
  return c;
};

for (const [way, from] of [
  ['up', up],
  ['wide', wide],
]) {
  const nets = [],
    head = [];
  // a tablet held upright has a first picture of its own, in between
  for (const u of way === 'up' ? ['mid', ...PLACES] : PLACES) {
    const { nx, ny, p, m } = JSON.parse(readFileSync(`${from}/${u}.json`, 'utf8')),
      all = new Float32Array(new Uint8Array(readFileSync(`${from}/${u}.f32`)).buffer);
    // A wire or a lamp that hangs in front of the city would be drawn out like toffee as soon as you move. What is thin gets the
    // distance of what is behind it: everything grows farther by two meshes, and then as much nearer again.
    const spread = (from, pick) => {
      const to = new Float32Array(from.length);
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++) {
          let v = from[j * (nx + 1) + i];
          for (let b = Math.max(0, j - 2); b <= Math.min(ny, j + 2); b++)
            for (let a = Math.max(0, i - 2); a <= Math.min(nx, i + 2); a++)
              v = pick(v, from[b * (nx + 1) + a]);
          to[j * (nx + 1) + i] = v;
        }
      return to;
    };
    const z = spread(spread(all, Math.max), Math.min);
    // far things need less care than near ones: the logarithm of the distance, in steps of 1/4000, and only its changes
    const net = new Int16Array(z.length);
    let last = 0;
    z.forEach((v, i) => {
      const now = Math.round(Math.log(v) * 4000);
      net[i] = now - last;
      last = now;
    });
    nets.push(Buffer.from(net.buffer));
    const states = ['dim', 'lit'].filter((s) => existsSync(`${from}/${u}-${s}.png`));
    head.push({
      u: u === 'mid' ? 0 : u,
      name: `${u}`,
      nx,
      ny,
      p: p.map((v) => +v.toFixed(5)),
      m: m.map((v) => +v.toFixed(4)),
      states,
    });
    for (const s of states) {
      if (s === 'dim' && (u === 'mid' || !u)) continue; // that is the first picture of the page: dusk.webp
      put(`${way}-${u}-${s}.webp`, (await paint(`${from}/${u}-${s}.png`)).toBuffer('image/webp', GOOD));
    }
  }
  const text = Buffer.from(JSON.stringify(head)),
    size = Buffer.alloc(4);
  size.writeUInt32LE(text.length);
  put(
    `${way}.bin`,
    gzipSync(Buffer.concat([size, text, Buffer.alloc(text.length % 2), ...nets]), { level: 9 }),
  );
}

if (pup) {
  const c = await paint(pup),
    x = c.getContext('2d'),
    SMALL = 0.58,
    SIDE = 1024,
    sheet = createCanvas(SIDE, SIDE),
    s = sheet.getContext('2d'),
    frames = [];
  const cells = Array.from({ length: 28 }, (_, i) => {
    const [cx, cy] = [(i % 7) * 480, Math.floor(i / 7) * 440],
      { data } = x.getImageData(cx, cy, 480, 440);
    let [l, t, r, b] = [480, 440, 0, 0];
    for (let q = 3; q < data.length; q += 4)
      if (data[q] > 8) {
        const [a, d] = [((q - 3) / 4) % 480, Math.floor((q - 3) / 4 / 480)];
        l = Math.min(l, a);
        r = Math.max(r, a + 1);
        t = Math.min(t, d);
        b = Math.max(b, d + 1);
      }
    return { i, x: cx + l, y: cy + t, w: r - l, h: b - t, l, t };
  });
  let [px, py, row] = [2, 2, 0];
  for (const f of [...cells].sort((a, b) => b.h - a.h)) {
    const [w, h] = [Math.ceil(f.w * SMALL), Math.ceil(f.h * SMALL)];
    if (px + w + 2 > SIDE) [px, py, row] = [2, py + row + 3, 0];
    s.drawImage(c, f.x, f.y, f.w, f.h, px, py, w, h);
    frames[f.i] = [px, py, w, h, f.l, f.t, f.w, f.h];
    px += w + 3;
    row = Math.max(row, h);
  }
  console.log('fetch.webp is filled down to', py + row, 'of', SIDE);
  put('fetch.webp', sheet.toBuffer('image/webp', 62));
  writeFileSync(
    fileURLToPath(new URL('../assets/site/fetch.js', import.meta.url)),
    `/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Made by _src/prints.mjs. Fetch's pictures in prints/fetch.webp: where each lies there, and where it belongs in its cell of 480 x 440.
export const FETCH = [
${frames.map((f) => `  [${f.join(', ')}],\n`).join('')}];
`,
  );
}
console.log('all together', `${(sum / 1024).toFixed(0)} kB`);
