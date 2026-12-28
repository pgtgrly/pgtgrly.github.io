/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass hand lens crosses the specimen drawer. Inside it the same moving specimens are painted at a larger scale.
import { wash, bloom, brush, line, place, oval, random, ease, mix, sin, cos, TAU } from './paintbox.js';
import { dark, light, gold, piece } from './chitin.js';
import { insect, pin } from './beetle.js';
import { rivet, sparkle, sides } from './cabinet.js';

const group = [
  [0, -137, 'honey', 0.15],
  [247, -137, 'ruby', -0.27],
  [247, 137, 'jade', 0.36],
  [0, 137, 'lapis', -0.17],
  [-247, 137, 'pool', 0.084],
  [-247, -137, 'jade', -0.08, true],
];
const R = 122;
// Keep the wooden grip pointing back into the drawer at every resting place.
const tilt = [-0.47, 0.88, 2.34, 2.74, -2.27, -0.91];
function choose(n, x, y) {
  if (x !== null && Math.abs(x) < 371 && Math.abs(y) < 275) {
    for (let j = 0; j < group.length; j++) {
      const [u, v] = group[j];
      if (j !== n && Math.abs(x - u) < 124 && Math.abs(y - v) < 138) return j;
    }
  }
  return (n + 1) % group.length;
}
function drawer(c) {
  const frame = gold(c, -390, -254, 372, 294);
  const outer =
    'M-381 -304H381Q406 -304 406 -280V280Q406 304 381 304H-381Q-406 304 -406 280V-280Q-406 -304 -381 -304Z';
  c.save();
  c.translate(2, 14);
  brush(c, outer, '#0e0812');
  c.restore();
  brush(c, outer, frame, dark, 3.1);
  c.fillStyle = wash(c, -390, 0, 390, 198, '#241023', '#853c2d', '#5d1e23', '#391a21', '#673624', '#241121');
  c.fillRect(-396, -294, 792, 588);
  c.fillStyle = bloom(c, 54, 10, 489, '#ffedc3', '#f3ddb2', '#d3ae80', '#bd8452');
  c.fillRect(-369, -271, 738, 542);
  c.strokeStyle = frame;
  c.lineWidth = 3.4;
  c.strokeRect(-371, -273, 742, 546);
  c.strokeRect(-379, -281, 758, 562);
  const r = random(806);
  for (const tint of ['#fff6cb64', '#33201f49']) {
    c.fillStyle = tint;
    for (let i = 0; i < 1450; i++) c.fillRect(r() * 737 - 369, r() * 542 - 271, 1 + r() * 3, 0.78);
  }
  for (const [x, y] of group) {
    c.strokeStyle = '#7c452b93';
    c.lineWidth = 1.6;
    c.strokeRect(x - 121, y - 133, 242, 266);
    oval(c, x, y, 89, 110, null, 0, '#875f4277', 0.9);
    c.setLineDash([1.5, 8]);
    oval(c, x, y, 93, 115, null, 0, '#683c27', 1.5);
    c.setLineDash([]);
    const pin = gold(c, x - 117, y, x + 117, y);
    line(c, 'M' + x + ' ' + (y - 123) + 'v246', pin, 1.24);
    for (const d of sides) place(c, x + 106 * d, y - 117, 0, 0.65, () => rivet(c));
  }
  for (const x of sides) for (const y of sides) place(c, x * 388, y * 286, 0, 1.18, () => rivet(c));
}
function tool(c) {
  const rim = gold(c, -126, -130, 129, 129);
  oval(c, 0, 0, R, R, null, 0, dark, 24);
  oval(c, 0, 0, R, R, null, 0, rim, 20);
  oval(c, 0, 0, R, R, null, 0, '#4a2b24', 9);
  oval(c, 0, -0.78, R, R, null, 0, rim, 6.4);
  for (let j = 0; j < 96; j++) {
    const a = (j * TAU) / 96;
    oval(c, R * cos(a), R * sin(a), 1.4, 2.3, j % 3 === 0 ? light : '#451a1b9c', a);
  }
  oval(
    c,
    0,
    0,
    111,
    111,
    bloom(c, -17, -32, 153, '#99edfe08', '#fffff006', '#56d3ce20', '#fdffcb42', '#506dad80'),
  );
  const h = 'M-16 126Q-19 144 -11 149V163Q-24 227 -26 253Q0 276 26 253Q24 224 11 163V149Q19 144 16 126Z';
  brush(
    c,
    h,
    wash(c, -27, 153, 23, 153, '#87271f', '#f6c673', '#88472b', '#322134', '#160916', '#582336'),
    dark,
    2.5,
  );
  brush(c, 'M-1 169Q-6 215 -1 232Q5 217 -1 169Z', '#fbd882b5');
  for (const y of [135, 143, 156, 164, 243, 251]) {
    const w = y > 230 ? 26 : 16;
    line(c, 'M-' + w + ' ' + y + 'h' + 2 * w, gold(c, -w, 0, w, 0), 7);
  }
}
function crawl(c, t, j) {
  const [x, y, name, angle, stag] = group[j];
  place(c, x, y, angle + 0.019 * sin(t + j), stag ? 0.408 : 0.483, () => {
    if (stag) insect(c, name, t, { stag: true, small: true, bite: 0.7 });
    else pin(c, name);
  });
}
function enlarge(c, t, x, y) {
  for (let j = 0; j < group.length; j++) {
    const [a, b, name, angle, stag] = group[j];
    if (Math.abs(a - x) > 183 || Math.abs(b - y) > 184) continue;
    place(c, a, b, angle + 0.019 * sin(t + j), stag ? 0.408 : 0.483, () => {
      insect(c, name, t + j, { stag, bite: 0.68 + 0.28 * sin(3 * t), gait: 0.28 });
    });
  }
}
export function glass() {
  const rack = piece(-410, -312, 820, 634, drawer, 1.24);
  const lens = piece(-136, -136, 272, 411, tool, 1.55);
  let n = 0,
    start = -4,
    previous = [group[0][0], group[0][1], tilt[0], 0],
    turn = 0;
  function at({ t, calm }) {
    const k = calm ? 1 : ease((t - start) / 0.58);
    const [x, y] = group[n];
    const arc = sin(Math.PI * k);
    const vertical = Math.abs(y - previous[1]) > 85;
    const dx = vertical ? -0.22 * (previous[0] + x) : 0;
    const dy = vertical ? -19 : -0.06 * (previous[1] + y);
    return [
      mix(previous[0], x, k) + arc * dx,
      mix(previous[1], y, k) + arc * dy,
      previous[2] + k * turn,
      arc + previous[3] * (1 - arc) * (1 - k),
    ];
  }
  return {
    tap(s, x, y) {
      previous = at(s);
      n = choose(n, x, y);
      // The grip follows the shorter turn even on a diagonal move or a quick reversal.
      const delta = tilt[n] - previous[2];
      turn = Math.atan2(sin(delta), cos(delta));
      start = s.t;
    },
    draw(s) {
      const { c } = s;
      const t = s.calm ? 0.7 : s.t;
      const [u, v, angle, lift] = at(s);
      const x = u + 8.5 * sin(t * 0.95),
        y = v + 8.2 * cos(0.73 * t);
      rack(c);
      for (let j = 0; j < group.length; j++) crawl(c, t, j);
      c.save();
      c.translate(x, y);
      const focus = 1.97 + 0.22 * lift;
      const scale = 1 + 0.055 * lift;
      place(c, 8 + 7 * lift, 14 + 9 * lift, angle, scale, () => {
        oval(c, 0, 0, 137, 137, '#1a102967');
        brush(c, 'M-14 130L-29 253Q0 288 29 253L14 130Z', '#1a102967');
      });
      c.save();
      oval(c, 0, 0, R * scale, R * scale, '#ffe4bd');
      c.clip();
      c.scale(focus, focus);
      c.translate(-x, -y);
      rack(c);
      enlarge(c, t, x, y);
      c.restore();
      // The handle rotates. The reflection stays in the same light.
      place(c, 0, 0, angle + 0.02 * sin(0.94 * t), scale, () => lens(c));
      place(c, 0, 0, 0.08 * sin(1.53 * t) - 0.21 * lift, scale, () => {
        line(c, 'M-90 -37Q-53 -109 32 -93', '#fff8d98a', 10.5);
        line(c, 'M-96 -31Q-63 -118 33 -99', '#ffffe4', 2.55);
        line(c, 'M-80 65Q-31 120 40 88', '#d2ffe7b5', 2.4);
        oval(c, -61, -57, 4, 23, '#fff8ef85', 0.77);
      });
      sparkle(c, 54, -108, 18 + 15 * lift, 0.43 + 0.36 * cos(1.82 * t));
      c.restore();
    },
  };
}
