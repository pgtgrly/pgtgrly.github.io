/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wash bag. Everything lies along y, its middle at 0, `l` long.
import { curve, mix, rounded, TAU } from '../forge.js';

const { sin, cos, PI, abs } = Math;

// an electric toothbrush: battery, motor, charging coil, and the little crank that makes the head go round
export function toothbrush(f, l, w = 0.5) {
  const s = w / 0.5;
  f.put({ s }, () => {
    const h = l / s / 2,
      neck = h - h * 2 * 0.42;
    f.lathe(
      'plastic',
      [
        [0.2, -h],
        [0.25, -h + 0.06],
        [0.25, neck - 0.5],
        [0.2, neck - 0.12],
        [0.15, neck],
        [0.09, neck],
        [0.16, neck - 0.14],
        [0.215, neck - 0.52],
        [0.215, -h + 0.09],
        [0.16, -h + 0.04],
      ],
      26,
      { loop: true },
    );
    f.spring('copper', 0.12, 0.014, -h + 0.08, -h + 0.34, 9, 14); // charges through the foot
    f.rod('ferrite', 0.055, -h + 0.06, -h + 0.36);
    f.pipe('steel', 0.135, 0.127, -h + 0.45, neck - 1.0, 22); // battery
    f.rod('cell', 0.126, -h + 0.46, neck - 1.02);
    f.rod('steel', 0.035, neck - 1.0, neck - 0.96);
    f.box('board', 0, (-h + neck) / 2 - 0.1, 0.17, 0.2, (neck + h) * 0.62, 0.02);
    for (let i = 0; i < 7; i++)
      f.box(
        'cell',
        (i % 2 ? 1 : -1) * 0.045,
        -h + 0.62 + i * (neck + h) * 0.08,
        0.195,
        0.06,
        0.05 + (i % 3) * 0.03,
        0.03,
      );
    f.pipe('steel', 0.15, 0.13, neck - 0.9, neck - 0.5, 20); // motor
    for (const k of [-1, 1]) f.box('magnet', k * 0.105, neck - 0.7, 0, 0.035, 0.34, 0.16);
    f.spring('copper', 0.06, 0.013, neck - 0.84, neck - 0.56, 7);
    f.rod('steel', 0.02, neck - 0.95, neck + 0.34, 8);
    f.rod('brass', 0.055, neck - 0.42, neck - 0.36, 12);
    f.box('steel', 0.035, neck - 0.28, 0, 0.12, 0.03, 0.04);
    f.lump('rubber', 0, neck - 0.78, 0.25, 0.16, 0.24, 0.05, 0.6); // the button
    f.lathe(
      'plastic',
      [
        [0.15, neck + 0.03],
        [0.13, neck + 0.3],
        [0.105, h - 0.5],
        [0.09, h - 0.2],
        [0.03, h - 0.2],
        [0.035, h - 0.5],
        [0.06, neck + 0.3],
        [0.1, neck + 0.03],
      ],
      18,
      { loop: true },
    );
    f.rod('steel', 0.012, neck + 0.34, h - 0.2, 6);
    f.lump('plastic', 0, h - 0.17, 0, 0.3, 0.36, 0.1, 0.8);
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 4 + r * 4; i++) {
        const a = (i / (4 + r * 4)) * TAU,
          q = 0.028 + r * 0.032;
        f.put({ x: q * cos(a), y: h - 0.17 + q * sin(a) * 1.15, z: 0.04, rx: PI / 2 }, () =>
          f.rod('bristle', 0.011, 0, 0.24, 5),
        );
      }
  });
}

// a tube of toothpaste, half used and rolled up from the end
export function toothpaste(f, l, w = 0.8) {
  const h = l / 2,
    r = w / 2,
    top = h - 0.42;
  const ring = (y, a, b, n = 28) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * TAU;
      return [a * cos(t), y, b * sin(t)];
    });
  const skin = (k) => {
    const out = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        y = mix(-h + 0.42, top - 0.16, t);
      out.push(
        ring(
          y,
          mix(r, r * 0.86, t * t) - k,
          mix(0.05, r * 0.72, Math.min(1, t * 1.5) ** 0.7) + 0.012 * sin(t * 19) - k,
        ),
      );
    }
    out.push(ring(top, 0.2 - k, 0.2 - k));
    return out;
  };
  f.loft('tin', skin(0)).loft('tin', skin(0.012), { hollow: true });
  const full = skin(0.02).map((q, i) =>
    q.map(([x, y, z]) => [x * (0.93 + 0.05 * sin(i * 2.1 + x * 4)), y, z * 0.93]),
  );
  f.loft('paste', full);
  f.pipe('plastic', 0.13, 0.07, top - 0.04, top + 0.2, 18);
  f.rod('paste', 0.07, top - 0.1, top + 0.16);
  for (let i = 0; i < 3; i++)
    f.put({ y: top + 0.04 + i * 0.05 }, () =>
      f.lathe(
        'plastic',
        [
          [0.14, -0.012],
          [0.155, 0],
          [0.14, 0.012],
        ],
        18,
      ),
    );
  f.lathe(
    'plastic',
    [
      [0.18, top + 0.03],
      [0.2, top + 0.05],
      [0.17, h],
      [0.13, h],
      [0.155, top + 0.03],
    ],
    20,
    { loop: true, ripple: (a) => 1 + 0.03 * Math.sign(sin(a * 14)) },
  );
  f.rod('plastic', 0.15, h - 0.05, h);
  const roll = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 39) * TAU * 2.6,
      q = 0.04 + 0.028 * (a / TAU) * 1.6;
    return [0, -h + 0.2 + q * sin(a), q * cos(a) + 0.02];
  });
  f.sweep(
    'tin',
    roll,
    [
      [-r, -0.012],
      [r, -0.012],
      [r, 0.012],
      [-r, 0.012],
    ],
    { up: null },
  );
}

// a hairbrush: wooden handle, a rubber cushion full of air, and steel pins with round tips
export function hairbrush(f, l, w = 0.8) {
  const h = l / 2,
    pad = l * 0.27,
    cy = h - pad;
  const side = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      y = mix(-h, h, t),
      d = (y - cy) / pad;
    const head = abs(d) < 1 ? (w / 2) * (1 - abs(d) ** 2.6) ** 0.42 : 0,
      grip =
        y < cy
          ? 0.1 + 0.055 * sin(((y + h) / (cy + h)) * PI) ** 2 + 0.03 * cos(((y + h) / (cy + h)) * PI * 3)
          : 0;
    side.push([Math.max(head, i === 0 ? 0.06 : grip), y]);
  }
  f.plate(
    'wood',
    [
      ...side,
      ...side
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ],
    -0.09,
    0.07,
  );
  f.put({ y: -h + 0.16 }, () => f.put({ rx: PI / 2 }, () => f.pipe('brass', 0.055, 0.035, -0.09, 0.11, 14)));
  f.lump('rubber', 0, cy, 0.09, w * 0.78, pad * 1.62, 0.2, 0.75);
  f.lump('rubber', 0, cy, 0.09, w * 0.72, pad * 1.55, 0.15, 0.75, { hollow: true });
  for (let i = -5; i <= 5; i++)
    for (let j = -3; j <= 3; j++) {
      const y = i * pad * 0.145,
        x = (j + (i % 2 ? 0.5 : 0)) * w * 0.105;
      if ((x / (w * 0.36)) ** 2 + (y / (pad * 0.74)) ** 2 > 1) continue;
      f.wire(
        'steel',
        [
          [x, cy + y, 0.1],
          [x * 1.16, cy + y * 1.05, 0.44],
        ],
        0.014,
        5,
      );
      f.ball('steel', x * 1.16, cy + y * 1.05, 0.45, 0.03, 8);
    }
}

// a comb, coarse at one end and fine at the other
export function comb(f, l, w = 0.55) {
  const h = l / 2,
    x0 = -w / 2,
    spine = 0.17,
    out = [
      [x0, -h + 0.08],
      [x0, h - 0.08],
      [x0 + 0.08, h],
      [w / 2 - 0.05, h - 0.04],
      [w / 2, h - 0.1],
    ];
  let y = h - 0.14;
  while (y > -h + 0.2) {
    const fine = y > 0.1,
      gap = fine ? 0.036 : 0.07,
      tooth = fine ? 0.036 : 0.07;
    out.push(
      [w / 2 - 0.05, y],
      [x0 + spine, y - 0.005],
      [x0 + spine, y - gap],
      [w / 2 - 0.05, y - gap - 0.004],
      [w / 2, y - gap - tooth * 0.35],
      [w / 2, y - gap - tooth * 0.65],
    );
    y -= gap + tooth;
  }
  out.push([w / 2, -h + 0.1], [w / 2 - 0.05, -h + 0.04], [x0 + 0.08, -h]);
  f.plate('horn', out, -0.07, 0.07);
  f.wire(
    'brass',
    [
      [x0 + 0.075, -h + 0.25, 0],
      [x0 + 0.075, h - 0.25, 0],
    ],
    0.022,
    6,
  );
}

// a hairdryer: heating coils round a cross of mica, a fan, a motor, a switch, and a cable in a bundle
export function hairdryer(f, s = 1) {
  f.put({ s }, () => {
    f.put({ rz: PI / 2 }, () => {
      const side = curve(
        [
          [0.44, -1.08],
          [0.53, -0.98],
          [0.57, -0.66],
          [0.52, -0.1],
          [0.44, 0.6],
          [0.4, 1.32],
        ],
        7,
      );
      f.lathe(
        'plastic',
        [...side.map(([r, y]) => [r, y]), ...side.reverse().map(([r, y]) => [r - 0.045, y])],
        40,
        { loop: true },
      );
      f.pipe('steel', 0.36, 0.35, 0.1, 1.28, 30);
      for (const a of [0, PI / 2]) f.put({ ry: a }, () => f.box('stone', 0, 0.68, 0, 0.62, 1.05, 0.014));
      for (let k = 0; k < 5; k++)
        f.wire(
          'steel',
          Array.from({ length: 150 }, (_, i) => {
            const t = i / 149,
              a = t * TAU * 1,
              c = t * TAU * 26,
              q = 0.28 + 0.035 * cos(c);
            return [q * cos(a), 0.28 + k * 0.2 + 0.035 * sin(c) + t * 0.02, q * sin(a)];
          }),
          0.009,
          4,
        );
      f.pipe('steel', 0.18, 0.17, -0.45, 0.02, 20);
      f.spring('copper', 0.1, 0.02, -0.38, -0.05, 8);
      f.rod('steel', 0.025, -0.75, 0.05, 8);
      f.lathe(
        'horn',
        [
          [0.1, -0.86],
          [0.13, -0.8],
          [0.13, -0.56],
        ],
        18,
      );
      for (let i = 0; i < 7; i++)
        f.put({ ry: (i / 7) * TAU, y: -0.68 }, () =>
          f.put({ x: 0.28, rx: 0.6 }, () => f.box('horn', 0, 0, 0, 0.36, 0.24, 0.03, 0.06)),
        );
      for (let i = -4; i <= 4; i++)
        f.wire(
          'plastic',
          [
            [i * 0.1, -0.99, -Math.sqrt(0.23 - i * i * 0.01) || 0],
            [i * 0.1, -0.99, Math.sqrt(0.23 - i * i * 0.01) || 0],
          ],
          0.014,
          5,
        );
      for (let r = 1; r < 4; r++) f.hoop('steel', 0, 1.27, 0, r * 0.1, 0.01, { flat: false });
    });
    f.put({ x: -0.18, y: -1.05, rz: 0.12 }, () => {
      f.loft(
        'plastic',
        [-0.95, -0.9, 0.2, 0.62].map((y, i) =>
          rounded([0.3, 0.38, 0.42, 0.46][i], 0.34, 0.15).map(([x, z]) => [x, y, z]),
        ),
      );
      f.loft(
        'plastic',
        [-0.9, 0.2, 0.6].map((y, i) => rounded([0.32, 0.36, 0.4][i], 0.28, 0.12).map(([x, z]) => [x, y, z])),
        { hollow: true },
      );
      f.box('board', 0.02, 0.1, 0, 0.16, 0.5, 0.03);
      f.box('copper', 0.1, 0.2, 0, 0.05, 0.12, 0.14);
      f.box('plastic', 0.2, 0.15, 0, 0.1, 0.3, 0.16, 0.03);
      for (const k of [-1, 1])
        f.wire(
          'copper',
          curve(
            [
              [k * 0.05, -0.95, 0],
              [k * 0.06, -0.3, 0],
              [k * 0.02, 0.4, 0.02],
              [k * 0.1, 0.8, 0],
            ],
            6,
          ),
          0.018,
          5,
        );
      f.lathe(
        'rubber',
        [
          [0.1, -1.3],
          [0.12, -0.94],
        ],
        12,
        { ripple: (_, y) => 1 + 0.16 * sin(y * 60) },
      );
    });
  });
}

export function soap(f, w = 1.1) {
  f.lump('wax', 0, 0, 0, w, w * 0.62, w * 0.3, 0.5);
  f.lump('wax', 0, 0, w * 0.15, w * 0.62, w * 0.3, w * 0.06, 0.6, { hollow: true });
}
