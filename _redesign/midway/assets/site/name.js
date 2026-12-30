/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the name: boxes of painted wood with a face of enamel, and lamps along every stroke, on both sides. The
// outline comes from the world's own typeface, so any name can hang here.
import { solids } from './solids.js';
import { carve } from './carve.js';
import { OF } from './stuff.js';
import { font } from './faces.js';
import { NAME } from './lamps.js';
import { hypot, max, min } from './paintbox.js';

const DOTS = 72, // the height of a letter while it is measured
  DEEP = 0.17, // of its height, half of its thickness
  TALL = 1.2; // the letters of a fair are taller than those of a book

// the G of the typeface has no bar, and from afar it is a C. This one has. In letter heights from the middle, y down
const OWN = { G: { wide: 0.95, path: 'M-.075 -.06Q-.075 .05 -.06 .12Q-.045 .195 -.005 .24Q.035 .285 .11 .285Q.16 .285 .195 .27L.19 .125L.05 .125L.05 -.045L.475 -.06L.475 .43Q.38 .47 .28 .487Q.18 .5 .06 .5Q-.12 .5 -.237 .434Q-.355 .369 -.415 .257Q-.475 .145 -.475 .006Q-.475 -.249 -.33 -.375Q-.185 -.5 .088 -.5Q.26 -.5 .368 -.463Q.475 -.426 .475 -.33Q.475 -.255 .415 -.215Q.355 -.178 .26 -.178Q.225 -.178 .17 -.182Q.172 -.205 .172 -.235Q.172 -.3 .15 -.345Q.128 -.39 .065 -.39Q-.075 -.39 -.075 -.06Z' } }; // prettier-ignore

// how far each spot is from the edge of the letter, in letter heights. Inside it is above 0
function measure(letter, c) {
  const { width: W, height: H } = c.canvas;
  c.clearRect(0, 0, W, H);
  c.font = font(100, 900);
  const m = c.measureText(letter),
    high = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 70,
    k = DOTS / high,
    left = m.actualBoundingBoxLeft,
    own = OWN[letter],
    wide = own ? own.wide * DOTS : (left + m.actualBoundingBoxRight) * k;
  c.save();
  if (own) {
    c.translate(W / 2, H / 2);
    c.scale(DOTS, DOTS);
    c.fill(new Path2D(own.path));
  } else {
    c.translate(W / 2 - wide / 2 + left * k, H / 2 + DOTS / 2 - m.actualBoundingBoxDescent * k);
    c.scale(k, k);
    c.fillText(letter, 0, 0);
  }
  c.restore();
  const ink = c.getImageData(0, 0, W, H).data,
    d = new Float32Array(W * H),
    edge = [];
  const on = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : ink[(y * W + x) * 4 + 3] / 255);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = on(x, y);
      if (a > 0.5 !== on(x + 1, y) > 0.5) edge.push([x + (a - 0.5) / (a - on(x + 1, y)), y]);
      if (a > 0.5 !== on(x, y + 1) > 0.5) edge.push([x, y + (a - 0.5) / (a - on(x, y + 1))]);
    }
  // each dot asks its neighbours which piece of the edge is nearest to them, down the picture and up again, twice
  const nearest = new Int16Array(W * H).fill(-1);
  edge.forEach(([p, q], i) => (nearest[(q | 0) * W + (p | 0)] = i));
  const ask = (x, y, dx, dy) => {
    if (x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= H) return;
    const i = nearest[(y + dy) * W + x + dx],
      k = y * W + x;
    if (i < 0 || i === nearest[k]) return;
    if (nearest[k] < 0 || far(i, x, y) < far(nearest[k], x, y)) nearest[k] = i;
  };
  const far = (i, x, y) => (edge[i][0] - x) ** 2 + (edge[i][1] - y) ** 2;
  for (let n = 0; n < 4; n++) {
    const e = n % 2 ? -1 : 1;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = n % 2 ? W - 1 - i : i,
          y = n % 2 ? H - 1 - j : j;
        for (const [dx, dy] of [[-e, 0], [0, -e], [-e, -e], [e, -e], [e, 0]]) ask(x, y, dx, dy); // prettier-ignore
      }
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      d[k] = (Math.sqrt(far(nearest[k], x, y)) * (on(x, y) > 0.5 ? 1 : -1)) / DOTS;
    }
  // the same as a smooth function, in letter heights from the middle, y up
  const at = (x, y) => {
    const u = min(W - 1.001, max(0, x * DOTS + W / 2)),
      v = min(H - 1.001, max(0, H / 2 - y * DOTS)),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      k2 = j * W + i;
    return (d[k2] * (1 - a) + d[k2 + 1] * a) * (1 - b) + (d[k2 + W] * (1 - a) + d[k2 + W + 1] * a) * b;
  };
  return { at, wide: wide / DOTS };
}
// lamps along the middle of the strokes, a hand apart
function lampsOf({ at, wide }, apart) {
  const all = [],
    e = 0.02;
  for (let y = 0.48; y > -0.48; y -= 0.02)
    for (let x = -wide / 2; x < wide / 2; x += 0.02) {
      const d = at(x, y);
      if (d < 0.05) continue;
      const steep = hypot(at(x + e, y) - at(x - e, y), at(x, y + e) - at(x, y - e)) / (2 * e);
      if (steep < 0.78) all.push([x, y, d]);
    }
  all.sort((a, b) => b[2] - a[2]);
  const kept = [];
  // the first one stands where the stroke is widest, each next one as near to the others as is allowed
  while (kept.length < 40) {
    let best = null,
      least = 1e9;
    for (const p of all) {
      let near = 1e9;
      for (const q of kept) near = min(near, hypot(p[0] - q[0], p[1] - q[1]));
      if (kept.length && near < apart) continue;
      const score = kept.length ? near - p[2] * 0.6 : -p[2];
      if (score < least) [best, least] = [p, score];
    }
    if (!best) break;
    kept.push(best);
  }
  return kept.sort((a, b) => a[0] - b[0]);
}

// `spots`: for each letter its joint, how large it is, and how far under its hook its middle hangs
export function* letters(rows, spots, { fine, bulb }) {
  const s = solids(),
    canvas = document.createElement('canvas');
  Object.assign(canvas, { width: 128, height: 88 });
  const c = canvas.getContext('2d', { willReadFrequently: true }),
    known = new Map(),
    text = rows.join('');
  for (const [i, spot] of spots.entries()) {
    const letter = text[i];
    if (!known.has(letter)) {
      const m = measure(letter, c);
      yield;
      const box = (x, y, z) => {
        const a = -m.at(x, y),
          b = Math.abs(z) - DEEP / 2 + 0.012,
          p = a + 0.012;
        // the face lies a little lower than the rim round it
        const solid = hypot(max(p, 0), max(b, 0)) + min(max(p, b), 0) - 0.012,
          dish = max(0.036 + a, DEEP / 2 - 0.028 - Math.abs(z));
        return max(solid, -dish);
      };
      const h = 0.54,
        w = m.wide / 2 + 0.05;
      known.set(letter, { m, skin: carve(box, [-w, -h, -0.12], [w, h, 0.12], fine ? 0.029 : 0.047), lamps: lampsOf(m, fine ? 0.105 : 0.15) }); // prettier-ignore
      yield;
    }
    const { m, skin, lamps } = known.get(letter),
      k = spot.size;
    s.on(spot.joint, () =>
      s.at([0, -spot.long, 0], 0, [k, k * TALL, k], () =>
        // how far from the edge, and how near to a face: the shader paints rim, side and enamel from that
        s.mesh(skin, OF.face, ([x, y, z]) => ({ of: OF.face, u: m.at(x, y), v: (Math.abs(z) * 2) / DEEP })),
      ),
    );
    lamps.forEach(([x, y], j) => {
      for (const side of [1, -1])
        bulb([x * k, y * k * TALL - spot.long, side * (DEEP / 2 + 0.004) * k], { joint: spot.joint, as: NAME, turn: (i + j / lamps.length) / (text.length + 0.4), size: (fine ? 0.034 : 0.05) * k }); // prettier-ignore
    });
  }
  return { s, wide: spots.map((spot, i) => known.get(text[i]).m.wide * spot.size) };
}
