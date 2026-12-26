/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two: a robot of straight folded strips who rolls, and a dog of soft loose ones who runs off with the end.
import { Puppet } from './puppet.js';
import { ring, soft } from './sheet.js';
import { clamp, TAU } from '../kit/shape.js';

const { cos, sin, PI } = Math;
const BOX = ['#e8642a', '#f4a259', '#fbe3c0'];
const [STEEL, DARK, CREAM, RED, TEAL, FUR, LIGHT] = [
  '#33526e',
  '#1d1a2a',
  '#fff4de',
  '#d8324a',
  '#17a9a4',
  '#d59a5a',
  '#f1cf9a',
];

/* a square with soft corners, w wide and h high around x, y */
export function square(x, y, w, h, r) {
  const [a, b] = [w / 2 - r, h / 2 - r];
  return [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]].flatMap(([p, q, k]) => ring(x + p, y + q, r, (k * PI) / 2, ((k + 1) * PI) / 2, 5)); // prettier-ignore
}
export function botch(sheet, x, y, s) {
  const { u, h } = sheet;
  const who = new Puppet(sheet);
  const box = (cx, cy, w, t, inks, o = {}) =>
    inks.forEach((a, k) => {
      const d = k * 5.2 * u * 2;
      if (w - d > 8 * u && t - d > 8 * u)
        sheet.strip(
          square(cx, cy, w - d, t - d, Math.min(5 * u, (t - d) / 3)),
          { a, gap: 4.6 * u, h: h * (1.35 - 0.12 * k), ...o },
          true,
        );
    });
  const leg = s * 0.2;
  for (const [name, d] of [
    ['left', -0.13],
    ['right', 0.13],
  ])
    who.part(name, [x + d * s, y + leg], null, () => {
      box(x + d * s, y + leg * 0.62, s * 0.1, leg * 0.8, [STEEL, LIGHT]);
      sheet.drop(x + d * s + s * 0.03, y + leg * 0.12, s * 0.085, 0, 0.62, { a: DARK, h: h * 1.1 });
    });
  who.part('body', [x, y + leg], null, () => {
    box(x, y + leg + s * 0.21, s * 0.47, s * 0.38, [BOX[0], BOX[0], BOX[1], BOX[2]]);
    sheet.round(x, y + leg + s * 0.21, s * 0.062, { tight: true, a: TEAL, b: CREAM, split: 0.5, h: h * 1.4 });
    // the neck is folded like a fan, and gives
    const n = 7;
    sheet.strip(
      Array.from({ length: n }, (_, i) => [
        x + (i % 2 ? 1 : -1) * s * 0.07,
        y + leg + s * 0.4 + (s * 0.085 * i) / (n - 1),
      ]),
      { a: STEEL, h: h * 1.05 },
    );
  });
  const head = y + leg + s * 0.62;
  who.part('head', [x, y + leg + s * 0.48], 'body', () => {
    box(x, head, s * 0.44, s * 0.27, [BOX[0], BOX[1], CREAM]);
    for (const d of [-1, 1])
      sheet.round(x + d * s * 0.09, head + s * 0.01, s * 0.058, {
        tight: true,
        a: CREAM,
        b: DARK,
        split: 0.62,
        h: h * 1.55,
      });
    sheet.strip(
      [
        [x, head + s * 0.135],
        [x + s * 0.02, head + s * 0.2],
        [x - s * 0.015, head + s * 0.26],
      ],
      { a: STEEL },
    );
    sheet.round(x - s * 0.015, head + s * 0.295, s * 0.036, { tight: true, a: RED, h: h * 1.3 });
  });
  for (const [name, d] of [
    ['arm', 1],
    ['other', -1],
  ])
    who.part(name, [x + d * s * 0.24, y + leg + s * 0.33], 'body', () => {
      const [a, b] = [x + d * s * 0.24, y + leg + s * 0.33];
      sheet.strip(
        [
          [a, b],
          [a + d * s * 0.13, b - s * 0.11],
          [a + d * s * 0.28, b - s * 0.06],
        ],
        { a: STEEL, h: h * 1.25 },
      );
      sheet.round(a, b, s * 0.034, { tight: true, a: STEEL, h: h * 1.4 });
      // an open hand
      sheet.strip(
        ring(
          a + d * s * 0.34,
          b - s * 0.05,
          s * 0.05,
          d > 0 ? 0.7 : PI + 0.6,
          (d > 0 ? 0.7 : PI + 0.6) + 5,
          16,
        ),
        { a: BOX[0], h: h * 1.3 },
      );
    });
  who.hand = [x + s * 0.58, y + leg + s * 0.28];
  who.spot = { x, y: y + s * 0.42, r: s * 0.42 };
  return who;
}
/* the dog looks to the right */
export function fetch(sheet, x, y, s) {
  const { h, u } = sheet;
  const who = new Puppet(sheet);
  const top = y + s * 0.3;
  const legs = [
    ['far2', -0.17, LIGHT],
    ['far1', 0.2, LIGHT],
    ['near2', -0.24, FUR],
    ['near1', 0.13, FUR],
  ];
  for (const [name, d, a] of legs)
    who.part(name, [x + d * s, top], null, () => {
      // a thigh and a foot
      const turns = clamp((s * 0.09) / (3.2 * u), 2.4, 4);
      const lies = a === LIGHT ? { a, turns, h: h * 0.6 } : { a, turns, h: h * 0.6, z: h * 0.62 }; // the near ones pass over the far ones
      sheet.round(x + d * s, y + s * 0.205, s * 0.088, lies);
      sheet.drop(x + d * s + s * 0.012, y + s * 0.062, s * 0.075, PI / 2, 0.78, lies);
    });
  who.part('body', [x, top + s * 0.06], null, () => {
    sheet.round(x - s * 0.03, top + s * 0.1, s * 0.27, {
      width: 0.7,
      a: FUR,
      b: LIGHT,
      split: 0.35,
      pin: 0.1,
      turn: 0.06,
      turns: clamp((s * 0.27) / (4.6 * u), 4, 9),
      h: h * 1.25,
      sharp: 0.05,
    });
  });
  who.part('tail', [x - s * 0.28, top + s * 0.16], 'body', () => {
    const [a, b] = [x - s * 0.28, top + s * 0.16];
    const curl = Array.from({ length: 22 }, (_, i, t = i / 21) => [
      a - s * 0.13 + cos(-0.6 + t * 7.4) * s * 0.075 * (1 - t * 0.75),
      b + s * 0.16 + sin(-0.6 + t * 7.4) * s * 0.075 * (1 - t * 0.75),
    ]);
    sheet.strip(soft([[a, b], [a - s * 0.03, b + s * 0.07], ...curl], false, 4), { a: FUR, h: h * 1.15 });
  });
  who.part('head', [x + s * 0.2, top + s * 0.2], 'body', () => {
    const [a, b] = [x + s * 0.33, top + s * 0.3];
    sheet.drop(a + s * 0.17, b - s * 0.045, s * 0.095, PI, 0.8, {
      a: LIGHT,
      sharp: 0.3,
      h: h * 1.2,
      turns: 3.4,
    });
    sheet.round(a + s * 0.255, b - s * 0.02, s * 0.032, { tight: true, a: DARK, h: h * 1.45 });
    sheet.round(a, b, s * 0.15, {
      a: FUR,
      b: LIGHT,
      split: 0.4,
      h: h * 1.35,
      turns: clamp((s * 0.15) / (3.6 * u), 3, 8),
    });
    // the visor goes round the front of his head, with a light behind it
    const [vx, vy] = [a + s * 0.075, b + s * 0.035];
    sheet.strip(
      square(vx, vy, s * 0.25, s * 0.125, s * 0.05),
      { a: DARK, h: h * 1.95, gap: 3 * u, open: -1 },
      true,
    );
    sheet.strip(
      square(vx, vy, s * 0.25 - 5 * u, s * 0.125 - 5 * u, s * 0.04),
      { a: '#7ff0ea', h: h * 1.8, gap: 3 * u },
      true,
    );
    for (const d of [-0.05, 0.045])
      sheet.round(vx + d * s, vy, s * 0.03, { tight: true, a: '#c8fffa', b: TEAL, split: 0.6, h: h * 1.85 });
    // and the aerial
    const [px, py] = [a - s * 0.02, b + s * 0.145];
    sheet.strip(
      soft(
        [
          [px, py],
          [px - s * 0.035, py + s * 0.1],
          [px + s * 0.005, py + s * 0.2],
        ],
        false,
        5,
      ),
      { a: STEEL, h: h * 1.2 },
    );
    sheet.round(px + s * 0.008, py + s * 0.232, s * 0.036, { tight: true, a: RED, h: h * 1.4 });
  });
  who.part('ear', [x + s * 0.27, top + s * 0.42], 'head', () => {
    sheet.drop(x + s * 0.2, top + s * 0.33, s * 0.125, PI * 0.36, 0.72, {
      a: TEAL,
      b: '#7fe0d0',
      split: 0.4,
      h: h * 1.7,
      turns: 4,
    });
  });
  who.part('ear2', [x + s * 0.38, top + s * 0.44], 'head', () => {
    sheet.drop(x + s * 0.44, top + s * 0.49, s * 0.085, -PI * 0.7, 0.66, { a: TEAL, h: h * 1.1, turns: 3.4 });
  });
  who.mouth = [x + s * 0.53, top + s * 0.22];
  who.spot = { x: x + s * 0.03, y: y + s * 0.38, r: s * 0.42 };
  return who;
}
/* how the dog's legs go when it runs. k: how far along its step it is, in turns; far: how wide it steps */
export function gait(who, k, far) {
  for (const [name, p] of [
    ['near1', 0],
    ['far1', 0.12],
    ['near2', 0.52],
    ['far2', 0.62],
  ])
    who.by[name].turn = sin((k + p) * TAU) * far;
  who.by.body.y = Math.abs(sin(k * TAU)) * far * 9;
  who.by.body.turn = sin(k * TAU + 0.6) * far * 0.07;
}
