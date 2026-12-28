/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light after sunset. The paper is warmest next to the wick.
// The reflected image is sampled from the same lantern, strip by strip.
import {
  line,
  brush,
  place,
  spray,
  bloom,
  oval,
  wash,
  random,
  cos,
  sin,
  TAU,
  min,
  max,
  ease,
} from './paintbox.js';
import { block } from './stock.js';
const wood = '#361727',
  gilt = '#fcbe58',
  midnight = '#08142a';
function lamp(c, i) {
  c.translate(139, 240);
  const rnd = random(i * 65);
  const seal = ['#df5537', '#ca3b2b', '#ee8315', '#9f3227', '#fb662b'][i];
  const edge = wash(c, -13, -174, 38, -28, '#6c2716', '#461421', '#220f1d');
  // A low board with rolled brass corners.
  brush(c, 'M-130 -33L-24 -61L130 -32V-18L34 13L-130 -13Z', edge, midnight, 2.6);
  brush(
    c,
    'M-130 -33L-24 -61L130 -32L34 -2Z',
    wash(c, 0, -66, 0, 0, '#48191b', '#fd7629', '#7d271e'),
    wood,
    3,
  );
  line(c, 'M-125 -23L34 5L126 -25', gilt, 1.8);
  // Left and right faces of a washi shade.
  const left = 'M-99 -183L26 -160V-20L-99 -43Z';
  const right = 'M26 -160L98 -182V-44L26 -20Z';
  brush(c, left, bloom(c, -28, -53, 142, '#ffffda', '#fff58d', '#fba32d', seal, '#7a1418'), wood, 6);
  brush(c, right, bloom(c, 36, -51, 136, '#ffe76a', '#ff921e', seal, '#9a201e', '#79132c'), wood, 6);
  for (const side of [-1, 1]) {
    c.save();
    c.clip(new Path2D(side < 0 ? left : right));
    for (let i = -185; i < 0; i += 8)
      line(c, 'M26 ' + i + 'l' + side * 129 + ' ' + (side < 0 ? -23 : -39), '#ac331745', 1);
    spray(c, rnd, 1800, -106, -180, 224, 152, '#793e1934', 1.18);
    spray(c, rnd, 950, -111, -180, 224, 154, '#fff3b649', 1.2);
    // Plum blossoms are punched into a wheel of dark paper.
    c.translate(side < 0 ? -36 : 61, -103);
    c.transform(side < 0 ? 1 : 0.58, side < 0 ? 0.17 : -0.18, 0, 1, 0, 0);
    const shade = '#70181dec';
    oval(c, 0, 0, 37, 37, null, 0, shade, 4.5);
    oval(c, 0, 0, 31, 31, null, 0, shade, 1.6);
    for (let j = 0; j < 5 + (i % 3); j++) {
      const a = (j * TAU) / (5 + (i % 3));
      place(c, 0, 0, a, 1, () => {
        brush(c, 'M0 -4 Q-22 -30 -3 -28L0 -23L4 -28Q20 -28 0 -4Z', shade);
        oval(c, 0, -9, 1.1, 7, '#ffcf55');
      });
    }
    oval(c, 0, 0, 4, 4, wood);
    c.restore();
  }
  line(c, 'M-98 -183V-42L26 -20L98 -44V-183M26 -161V-20', edge, 7.4);
  line(c, 'M-96 -181V-44L24 -22M28 -153V-28', '#ffd48a', 1.7);
  brush(
    c,
    'M-102 -183L-28 -207L102 -183L26 -157Z',
    wash(c, -24, -206, -26, -157, '#bf2816', '#ff7924', '#fff08e', '#fffcbc'),
    wood,
    6,
  );
  line(c, 'M-96 -181L26 -159L99 -181', gilt, 2.1);
  for (const [x, y] of [
    [-98, -183],
    [26, -157],
    [98, -183],
  ]) {
    oval(c, x, y, 4.3, 4.3, '#f8d478', 0, wood, 1.2);
    oval(c, x, y + 135, 4.3, 4.3, '#f8d478', 0, wood, 1.2);
  }
}
function floating(c, t, tile, k) {
  oval(c, 0, -24, 242, 203, bloom(c, 0, -45, 227, '#ffca50a8', '#fa561d53', '#fe9b2600'));
  c.save();
  c.beginPath();
  c.rect(-177, -5, 354, 225);
  c.clip();
  c.scale(1, -0.74);
  for (let j = 0; j < 235; j += 5) {
    const wobble = (2 + 0.064 * j) * (sin(j * 0.238 - t * 2) + cos(t * 0.77 + j * 0.454));
    c.save();
    c.globalAlpha *= (1 - j / 243) * (0.34 + 0.32 * (1 + sin(t * 1.8 + j * 0.58)));
    const d = tile.height / 264;
    c.drawImage(tile, 0, (235 - j) * d, tile.width, 5 * d, wobble - 139, -j - 5, 278, 5);
    c.restore();
  }
  c.restore();
  for (let i = 0; i < 5; i++) {
    const u = (0.24 * t + 0.2 * i) % 1;
    const d = 'rgba(255,185,92,' + 0.58 * (1 - u) + ')';
    oval(c, 0, -1, 95 + u * 124, 17 + u * 27, null, 0, d, 1.74);
  }
  place(c, 0, 0, 0.027 * sin(t * 0.68 + k), 1, () => c.drawImage(tile, -139, -240, 278, 264));
  const r = 92 + 5 * sin(t * 10 + k) + 3 * sin(t * 13.4);
  oval(c, -21, -59, r, r, bloom(c, -21, -62, r, '#fff8bc6f', '#ff932400'));
}
function pearl(c) {
  const rnd = random(31);
  c.translate(152, 152);
  oval(c, 0, 0, 151, 151, bloom(c, 0, 0, 151, '#fffec3cf', '#ffecad7f', '#ffe68724', '#faaf4000'));
  oval(c, 0, 0, 87, 87, wash(c, 0, -87, 0, 84, '#fdf9c9', '#fff9d5', '#efc573'), 0, '#fff4b0', 2);
  c.save();
  c.clip();
  for (let i = 0; i < 21; i++) {
    const x = rnd() * 170 - 85,
      y = rnd() * 170 - 85,
      r = rnd() * 30;
    oval(c, x, y, r, r, bloom(c, x, y, r, '#bc77281a', '#bf753223', '#95551d00'));
  }
  spray(c, rnd, 1006, -90, -90, 180, 180, '#de822927', 2);
  c.restore();
  oval(c, 0, 0, 108, 108, null, 0, '#e9cf7536', 1);
}
function willow(c, rnd) {
  c.translate(62, 0);
  line(c, 'M0 0 C-43 99 52 148 1 377', '#172432', 4);
  line(c, 'M1 0 C-42 99 53 148 2 377', '#b1bc68', 1);
  for (let i = 0; i < 26; i++) {
    const q = i / 26,
      x = -118 * q * (1 - q) * (1 - 2.26 * q);
    place(c, x, q * 364, (i % 2 ? -1 : 1) * (0.24 + rnd() * 0.52), 0.56 + rnd() * 0.52, () => {
      const leaf = 'M0 0Q-15 40 6 89Q13 19 0 0Z';
      brush(
        c,
        leaf,
        wash(
          c,
          -6,
          -2,
          11,
          74,
          ...(i % 3 ? ['#0d4346', '#23644c', '#529948'] : ['#203945', '#334e32', '#87aa48']),
        ),
        midnight,
        1.6,
      );
      line(c, 'M0 1Q-4 27 6 77', '#e4df808c', 1.3);
    });
  }
}
export function evening() {
  const tiles = Array.from({ length: 5 }, (_, i) => block(278, 264, (c) => lamp(c, i), 1.85));
  const moon = block(304, 304, pearl, 1.8);
  const rnd = random(401);
  const fringe = Array.from({ length: 4 }, () => block(164, 480, (c) => willow(c, rnd), 1.3));
  const lights = [
    [-283, 75, 0.49],
    [242, -47, 0.41],
    [196, 174, 0.72],
    [-69, 193, 1.22],
  ];
  const drops = [];
  const wisps = Array.from({ length: 70 }, () => [rnd(), rnd(), 0.3 + rnd() * 0.5]);
  function night(s) {
    const { c, W, H, t } = s;
    if (!s.at(4)) return;
    c.save();
    c.globalAlpha = s.at(4);
    c.fillStyle = wash(c, 0, 0, 0, H, '#070e28bf', '#11183cb2', '#08122d84', '#080721ad');
    c.fillRect(0, 0, W, H);
    const w = min(1.2, W / 1260);
    for (const [d, m] of [
      [-1, 0],
      [1, W],
    ]) {
      for (let i = 0; i < 7; i++) {
        const x = m - d * i * W * 0.041,
          y = -90 - 102 * sin(1.52 * i + 1.78);
        place(c, x, y, 0.19 * d + 0.061 * sin(t * 0.62 + 0.43 * i), w * (1.33 + 0.31 * cos(i)), () => {
          if (d < 0) c.scale(-1, 1);
          c.drawImage(fringe[i % 4], -62, 0, 164, 480);
        });
      }
    }
    for (const [x, y, k] of wisps) {
      const X = x * W + 24 * cos(t * 0.68 + 21 * x),
        Y = y * H + 22 * sin(t * 0.53 + 31 * y);
      const a = sin(t * (0.5 + k) + y * 50);
      if (a > 0) {
        const r = a * k * 31;
        oval(c, X, Y, r, r, bloom(c, X, Y, r, '#ffe877b2', '#f5b61012', '#ff882200'));
        oval(c, X, Y, a * 1.56, a * 1.56, '#fff5b7');
      }
    }
    c.restore();
  }
  function draw({ c, t }) {
    const x = 62,
      y = -188;
    // Thin ribbons of warm sky appear twice, at the moon and in its wake.
    for (let i = 0; i < 56; i++) {
      const k = i / 56,
        w = (1 - k) * 63 * (0.42 + sin(i * 8.28 + t) * 0.25);
      oval(
        c,
        x + cos(i * 4.7 + t) * (13 + 46 * k),
        y + 82 + k * 418,
        w,
        1.1 + 2 * cos(i * 4) ** 2,
        'rgba(255,227,137,' + (0.38 + 0.22 * cos(i + t)) * (1 - k) + ')',
      );
    }
    c.drawImage(moon, x - 152, y - 152, 304, 304);
    for (let i = 0; i < 8; i++) {
      const right = i % 2;
      oval(
        c,
        x + (right ? 1 : -1) * (66 + 42 * sin(i) + 11 * cos(t * 0.2)),
        y + 55 + i * 5,
        62 - 5 * i,
        0.77,
        '#fff2c198',
      );
    }
    lights.forEach(([X, Y, z], i) => {
      const a = t * 0.63 + i * 2.1;
      place(c, X + 14 * cos(a), Y + 6 * sin(a), 0, z, () => floating(c, t + i, tiles[i], i));
    });
  }
  function set(s, x, y) {
    drops.push({ x: x / s.W, y: y / s.H, time: s.t, i: drops.length % tiles.length });
    if (drops.length > 7) drops.shift();
  }
  function sail(s) {
    const { W, H, c, t } = s;
    if (!s.at(4)) return;
    c.save();
    for (const o of drops) {
      const age = t - o.time;
      if (age > 29) continue;
      const k = ease(age * 2.7),
        f = k * (1 - ease((age - 22) / 7));
      c.globalAlpha = f * s.at(4);
      const z = min(1, W / 790) * (0.44 + 0.17 * sin(o.x * 5)) * k;
      const y = max(z * 217, o.y * H - age * 3.2);
      place(c, o.x * W + 13 * sin(age * 0.77), y, 0, z, () => floating(c, t + 0.4 * o.i, tiles[o.i], o.i));
    }
    c.restore();
  }
  return { night, draw, set, sail };
}
