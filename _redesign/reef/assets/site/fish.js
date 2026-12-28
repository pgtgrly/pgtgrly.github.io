/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A swimming fish turns from the head first. A travelling bend shortens
// the visible spine, with the largest lateral excursion at the tail.
import { place, oval, wash, bloom, brush, line, cos, sin, clip, mix } from './paintbox.js';

const ink = '#102344',
  sheen = '#c6fffe',
  cream = '#fffadc',
  marigold = '#ffce32';
const fish = {
  clown: { back: '#be263a', side: '#ff8416', belly: '#ffcd37', edge: '#872442', rim: '#f29017', h: 1 },
  angel: { back: '#1364a6', side: '#fcbb18', belly: '#ffe659', edge: ink, rim: '#ffdc27', h: 1.55 },
  tang: { back: '#043283', side: '#127adf', belly: '#91e3fe', edge: ink, rim: '#2b70d8', h: 1.23 },
  sun: { back: '#e07814', side: '#fff44b', belly: '#ffe430', edge: '#a66029', rim: '#ffd435', h: 1.34 },
};
function spine(time, stride) {
  const sweep = (x) => {
    const k = clip((x + 126) / 265);
    return k * k * stride * sin(time * 6.8 - 5.61 * k);
  };
  return (x, z) => {
    const k = clip((x + 126) / 265),
      turn = sweep(x);
    return [x - 39 * turn * turn - 6 * k * k * stride, z + turn * 33 + stride * 4.4 * sin(time * 6.8 + k)];
  };
}
// Each group of coordinates starts on the axis and ends at the nearest fin ray.
function dorsal(c, p, e, sign, gap) {
  const top = sign < 0,
    first = top ? -106 : -41;
  const last = 74,
    n = top ? 13 : 9;
  const path = new Path2D(),
    ribs = new Path2D();
  for (let i = 0; i <= n; i++) {
    const a = i / n,
      x = mix(first, last, a);
    const k = sin(a * 3.14);
    const y = sign * ((top ? 40 : 29) + (top ? 31 : 23) * k + gap * k - 20 * a) * e.h;
    const [u, v] = p(x + 18 * k, y);
    path.lineTo(u, v);
    if (i === n) continue;
    path.lineTo(...p(x + 18 * k + ((last - first) / n) * 0.6, y - sign * 4));
    ribs.moveTo(u, v);
    ribs.lineTo(...p(x - 14, sign * (10 + k * 13) * e.h));
  }
  path.lineTo(...p(last, sign * 6));
  path.lineTo(...p(first, sign * 9));
  path.closePath();
  const tone = wash(c, -75, sign * 33, 28, sign * 72 * e.h, e.back, e.rim, e.side);
  brush(c, path, tone, e.edge, 5.5);
  line(c, ribs, cream + '71', 1.7);
}
function tail(c, p, t, e) {
  const high = 47 + 4 * sin(6.1 * t),
    low = 49 + 5 * cos(6.5 * t);
  const x = 133 + 7 * sin(6 * t - 3.8);
  const path = new Path2D();
  path.moveTo(...p(62, -8));
  path.bezierCurveTo(...p(108, -18), ...p(114, -high), ...p(x, -high));
  if (e === fish.clown) path.bezierCurveTo(...p(156, -37), ...p(154, 42), ...p(x, low));
  else path.bezierCurveTo(...p(x - 31, -9), ...p(x - 31, 9), ...p(x, low));
  path.bezierCurveTo(...p(114, low), ...p(109, 25), ...p(62, 8));
  path.closePath();
  const light = e === fish.tang ? marigold : e.side;
  brush(c, path, wash(c, 82, -24, 144, 28, e.back, light, e.rim), e.edge, 7);
  const ribs = new Path2D();
  for (let j = 0; j <= 12; j++) {
    const u = j / 12,
      width = sin(Math.PI * u);
    ribs.moveTo(...p(76, mix(-9, 9, u)));
    ribs.lineTo(...p(x + (e === fish.clown ? 8 : -22) * width - 3, mix(-high + 3, low - 3, u)));
  }
  line(c, ribs, cream + 'ad', 1.91);
  if (e === fish.clown) line(c, path, ink, 5);
}
function outline(p) {
  const b = new Path2D();
  b.moveTo(...p(-141, -1));
  b.bezierCurveTo(...p(-135, -10), ...p(-126, -13), ...p(-120, -23));
  b.bezierCurveTo(...p(-81, -80), ...p(10, -56), ...p(44, -31));
  b.bezierCurveTo(...p(64, -15), ...p(70, -11), ...p(86, -12));
  b.lineTo(...p(86, 12));
  b.bezierCurveTo(...p(51, 13), ...p(30, 54), ...p(-40, 53));
  b.bezierCurveTo(...p(-83, 53), ...p(-118, 29), ...p(-132, 14));
  b.quadraticCurveTo(...p(-137, 7), ...p(-140, 9));
  b.lineTo(...p(-134, 5));
  b.closePath();
  return b;
}
function bands(c, p, e) {
  if (e === fish.clown) {
    for (const x of [-62, 2, 65]) {
      const w = x === 2 ? 37 : 19;
      const path = new Path2D();
      path.moveTo(...p(x - 12, -75));
      path.bezierCurveTo(...p(x + 18, -29), ...p(x - 21, -21), ...p(x - 12, 5));
      path.bezierCurveTo(...p(x - 4, 24), ...p(x + 13, 27), ...p(x, 69));
      path.lineTo(...p(x + w, 69));
      path.bezierCurveTo(...p(x + w - 6, 34), ...p(x + w - 19, 18), ...p(x + w - 8, -4));
      path.bezierCurveTo(...p(x + w + 9, -37), ...p(x + w - 10, -39), ...p(x + w, -70));
      path.closePath();
      brush(c, path, wash(c, 0, -59, 0, 52, '#81d5ed', '#fffef3', '#fffad5', '#cccee3'), ink, 8.6);
    }
  } else if (e === fish.tang) {
    brush(c, 'M-122 -26C-74 -79 8 -64 86 -9L101 -19L90 18L73 8C23 -14 1 39 -58 10Q-97 -11 -122 -26', ink);
    oval(c, -30, -16, 38, 16, '#197ae5', 0.12);
    oval(c, 68, 2, 20, 5, '#fff3a3', -0.12);
  } else if (e === fish.angel) {
    for (const x of [-113, -32, 27]) {
      const band = new Path2D();
      band.moveTo(x + 38, -76);
      band.bezierCurveTo(x - 21, -5, x + 4, 0, x + 53, 78);
      line(c, band, cream, 52);
      line(c, band, ink, 39);
    }
  } else {
    for (let j = 0; j < 7; j++) {
      const v = j * 8.9 - 27;
      line(c, `M-88 ${v} Q-23 ${v - 14} 75 ${v * 0.32}`, '#ff901a8c', 2.4);
    }
    oval(c, 29, -29, 12, 13, ink, 0, cream, 3);
  }
}
function flank(c, p, e, t) {
  const body = outline(p);
  const light = wash(c, -32, -61, 7, 54, e.back, e.side, e.side, e.belly, e.rim);
  brush(c, body, light, e.edge, 3.2);
  c.save();
  c.clip(body);
  bands(c, p, e);
  // Fine scale rows and blue reflections from above.
  const scales = new Path2D();
  for (let j = -3; j <= 3; j++)
    for (let k = 0; k < 10; k++) {
      const x = -54 + k * 11.4 + (j % 2) * 5.7,
        y = j * 9;
      scales.moveTo(x, y - 4);
      scales.quadraticCurveTo(x + 6, y, x, y + 4);
    }
  line(c, scales, '#fff8b846', 1.32);
  c.fillStyle = wash(c, -16, -66, 0, 62, '#a5feffce', '#a4f6ff40', '#ffffea00', '#ff785706', '#221a5066');
  c.fillRect(-145, -77, 256, 154);
  const x = 55 * sin(t * 0.76);
  oval(c, x - 20, -33, 43, 7, '#fdffca58', 0.06);
  line(c, 'M-122 -22 C-77 -70 -12 -59 35 -30', '#c3fffb7d', 4.86);
  c.restore();
}
function eye(c, t, e) {
  const x = -104,
    y = -13 * e.h;
  oval(c, x, y, 13, 13.6, ink, 0, cream, 1.8);
  oval(c, x - 0.5, y, 10.7, 11.1, bloom(c, x - 4, y - 6, 17, '#ffed62', '#c4511b', '#ffd22e'));
  oval(c, x - 1.7 + sin(t * 0.83), y + 0.2, 7.95, 8.94, '#031023');
  oval(c, x - 5.4, y - 4.6, 3.42, 3.03, '#ffffee');
  oval(c, x + 2.6, y + 4.99, 1.33, 1.41, sheen);
}
function paddle(c, x, y, t, e) {
  place(c, x, y, 0.21 + 0.22 * sin(t * 6.8), 1, () => {
    c.scale(0.86 + 0.17 * cos(t * 6.8 - 0.53), 1);
    const path = 'M0 -3Q24 -5 56 -12C74 -17 75 22 60 22C37 21 13 17 0 5Q-5 2 0 -3Z';
    const edge = e === fish.clown ? ink : e.edge;
    brush(c, path, wash(c, 0, 0, 68, 8, e.back + 'dc', e.side + 'db', e.rim + 'f1'), edge, 3.67);
    for (let i = -2; i < 4; i++) line(c, `M5 2Q32 ${3 + i * 2.69} 62 ${i * 5.06 + 2}`, cream + 'aa', 1.32);
  });
}
export function swim(c, t, kind = 'clown', stride = 0.93) {
  const entry = fish[kind] || fish.clown;
  const p = spine(t, stride);
  const wave = sin(t * 7.1);
  tail(c, p, t, entry);
  dorsal(c, p, entry, -1, 9 + wave * 2.6);
  dorsal(c, p, entry, 1, 0.5 + wave * 1.41);
  if (entry === fish.angel) {
    const top = new Path2D();
    top.moveTo(-87, -73);
    top.bezierCurveTo(-56, -164, 36, -141, 104, -132 + 10 * wave);
    line(c, top, '#fff9c4', 4.54);
  }
  c.save();
  c.scale(1, entry.h);
  flank(c, p, entry, t);
  line(c, 'M-137 5Q-126 10 -114 3', ink, 2.5);
  line(c, 'M-85 -3Q-71 17 -91 29', '#4119308f', 3.1);
  line(c, 'M-87 3Q-77 17 -91 26', '#fff7d2bb', 1.1);
  for (let i = 0; i < 4; i++) oval(c, -110 + i * 6, 6 + 4 * sin(i * 0.76), 1.36, 1.07, cream);
  c.restore();
  eye(c, t, entry);
  paddle(c, -67, 7, t, entry);
}
