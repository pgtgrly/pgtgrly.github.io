/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A ring of powder, with a lit fuse when the featured word is in play. Keep the same stencil and brush as Fetch jumps through it.
import { apps } from '../apps.js';
import { speller } from '../words.js';
import { draw as fillMark, loops, dots as dotsIn } from '../marks.js';
import { Figure } from '../duo/figure.js';
import { Sketch } from '../duo/sketch.js';
import { stencil, shake } from '../line/pour.js';
import { TAU } from '../line/knot.js';
import { POWDER, raw } from '../page.js';
import { flour } from '../stage.js';
import * as T from '../kit/three.min.js';

const SHEEN = ['#dfe9f5', '#8fa3bd', '#5a6b86', '#48566f'].map(raw);
const recipe = { pop: 0, attract: 1, pour: 2, orbit: 3 };
const POWDERS = [
  ['yellow', 'orange', 'red'],
  ['sky', '#5aa4ff', 'blue'],
  ['yellow', 'green', '#0c8f8f'],
  ['pink', 'violet', 'blue'],
  ['white', 'yellow', 'orange'],
];
export const bomb = { x: 0, z: 0, r: 1, unit: 0.01 };
const plate = { side: 512 };
const colour = (app) => POWDERS[recipe[app?.motion] ?? Math.max(0, apps.list.indexOf(app)) % POWDERS.length];
const IN = 0.76; // how much of it is bare stone, for the picture

// the round line, with a cap that looks up to the left
export function ring(p, box) {
  Object.assign(bomb, { x: box.x, z: box.z, r: box.w / 2 });
  const tones = colour(apps.app).map((k) => raw(POWDER[k] || k)),
    n = 26,
    f = new Figure(),
    a = 0.885,
    r = ((TAU * a) / n) * 0.42;
  f.ring('r', n, 0, 0, a, a, 2, r, (k) =>
    !speller || apps.app !== speller
      ? tones[Math.floor(k * n + 0.5) % tones.length]
      : SHEEN[Math.min(3, Math.floor(Math.abs(((k + 0.12 + 0.5) % 1) - 0.5) * 9))],
  );
  const up = (d, side = 0) => {
    const t = Math.PI * 0.75;
    return [Math.cos(t) * d - Math.sin(t) * side, Math.sin(t) * d + Math.cos(t) * side];
  };
  if (speller && apps.app === speller) {
    f.dot('c0', ...up(1.05, -0.12), r * 0.8, raw(POWDER.orange)).dot(
      'c1',
      ...up(1.05, 0.12),
      r * 0.8,
      raw(POWDER.orange),
    );
    const k = Math.round(n * 0.875);
    f.bond('r' + k, 'c0', 'c1', 'r' + (k - 1));
  }
  f.tie();
  const s = new Sketch(),
    to = (x, y) => [bomb.x + x * bomb.r, bomb.z - y * bomb.r];
  f.draw(s, to, bomb.r * 0.016);
  s.pour(null);
  bomb.cap = to(...up(1.17));
}
// an app's picture, ready to be poured: powder, small white dots in it, and a line of flour round it
export function pictureOf(app) {
  const { x, z, r } = bomb,
    size = r * 1.42,
    side = r * IN * 2,
    colours = colour(app);
  return stencil(
    { x, z, w: side, h: side },
    (c) => {
      // The stencil camera is already in metres.
      const G = c.createLinearGradient(x - 0.38 * size, z - 0.42 * size, x + 0.27 * size, z + 0.44 * size);
      colours.forEach((k, i) => G.addColorStop(i / (colours.length - 1), POWDER[k] || k));
      c.fillStyle = G;
      fillMark(c, app, x, z, size);
      c.fillStyle = '#fffaf0';
      for (const [u, v] of dotsIn(app, 46)) {
        c.beginPath();
        c.arc(x + u * size, z - v * size, r * 0.017, 0, TAU);
        c.fill();
      }
      c.strokeStyle = '#fffaf0';
      c.lineWidth = r * 0.036;
      c.lineJoin = 'round';
      for (const loop of loops(app)) {
        c.beginPath();
        loop.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](x + u * size, z - v * size));
        c.closePath();
        c.stroke();
      }
    },
    1,
    plate,
  );
}
// all of it at once, shaken through a stencil
export function pourPicture(p, app, o) {
  if (app) p.start(shake(pictureOf(app), { kind: 'picture', time: 1.4, loose: 0.3, ...o }));
}
// the part of the bare middle between two heights, as a flat shape
const bands = 14,
  strip = new T.BufferGeometry(),
  vertices = new T.BufferAttribute(new Float32Array(bands * 12), 2);
strip.setAttribute('position', vertices.setUsage(T.DynamicDrawUsage));
strip.boundingSphere = new T.Sphere();
function slice(a, b) {
  const R = bomb.r * IN,
    n = bands;
  let j = 0;
  const at = (x, z) => vertices.setXY(j++, bomb.x + x, bomb.z + z);
  a = Math.max(a, -R);
  b = Math.min(b, R);
  if (b - a < 1e-5) return null;
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n,
      v = a + ((b - a) * (i + 1)) / n,
      s = Math.sqrt(Math.max(0, R * R - u * u)),
      t = Math.sqrt(Math.max(0, R * R - v * v));
    at(-s, u);
    at(s, u);
    at(t, v);
    at(-s, u);
    at(t, v);
    at(-t, v);
  }
  vertices.needsUpdate = true;
  return strip;
}
const all = () => [bomb.x - bomb.r, bomb.z - bomb.r, bomb.x + bomb.r, bomb.z + bomb.r];
// a, b: how far below the middle, in metres. Take up what is there, or pour that part of a picture
export function sweep(a, b) {
  const g = slice(a, b);
  if (!g) return;
  flour.clearShape(g, all());
}
export function pourSlice(a, b, pic, seed) {
  const g = slice(a, b);
  if (!g) return;
  for (let n = 0; n < 3; n++) flour.pourShape(g, all(), pic, seed + n);
}
