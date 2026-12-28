/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { Sheet, curve } from '../hand/sheet.js';
import { row } from '../hand/letters.js';
import { puff } from '../people/hands.js';
import { shape as him } from '../people/botch.js';
import { shape as her } from '../people/fetch.js';
import { layers } from '../hand/layers.js';
import { skies, carving } from './skies.js';

const { PI, sin, cos } = Math;
const four = (w, box, seed) => {
  const [red, coal, pale, gold] = [0, 1, 2, 3].map((i) => new Sheet(w, box, seed + i));
  return { red, coal, pale, gold };
};
const packed = ({ red, coal, pale, gold }) => layers([red, coal, pale, gold]);
const put =
  (x, y, size, turn = 0) =>
  ([a, b]) => [x + (a * cos(turn) - b * sin(turn)) * size, y + (a * sin(turn) + b * cos(turn)) * size];
const round = (x, y, size) =>
  Array.from({ length: 14 }, (_, i) => [x + cos((i / 7) * PI) * size * 0.8, y + sin((i / 7) * PI) * size]);
// where the eyes are in the shapes that the bang leaves
const HIS_EYES = [
  [-0.09, 0.735, 0.046],
  [0.06, 0.735, 0.046],
];
const HER_EYES = [
  [0.5, 1.18, 0.05],
  [0.66, 1.18, 0.05],
];
const SLAB = curve(
  [
    [-0.45, -0.39],
    [-0.46, 0],
    [-0.45, 0.38],
    [-0.38, 0.45],
    [0, 0.465],
    [0.39, 0.45],
    [0.45, 0.38],
    [0.465, 0],
    [0.45, -0.39],
    [0.39, -0.45],
    [0, -0.46],
    [-0.39, -0.45],
  ],
  4,
  true,
);
const FACE = curve(
  [
    [-0.34, -0.3],
    [-0.35, 0.3],
    [-0.29, 0.35],
    [0.3, 0.345],
    [0.345, 0.29],
    [0.34, -0.3],
    [0.29, -0.345],
    [-0.29, -0.34],
  ],
  4,
  true,
);
// a letter on a slab: scraped white, edged with earth, the letter put on with a black finger
function slab(s, letter, [x, y, turn], t, yellow) {
  const at = put(x, y, t, turn);
  const edge = SLAB.map(at);
  for (const p of [s.red, s.coal, s.gold]) p.clear(edge, 0.012);
  (yellow ? s.gold : s.red).blow(edge, yellow ? 0.95 : 0.85, t * 0.16, 200);
  if (!yellow) {
    s.red.clear(FACE.map(at), 0, t * 0.04);
    s.pale.fill(FACE.map(at), 0.95, t * 0.03);
  }
  const l = row(letter).all[0];
  for (const pts of l?.s ?? [])
    s.coal.line(
      curve(
        pts.map(([a, b]) => at([(a - l.w / 2) * 0.5, (b - 0.5) * 0.5])),
        12,
      ),
      t * 0.15,
      () => 1.05,
    );
}
// where each letter is before the bang and after it. All of them stand on one ledge; the late ones are still falling
function places(words, box, tall) {
  const { before, after } = words;
  const n = after.length;
  if (!n) return [];
  const t = Math.min(tall ? 0.21 : 0.2, (box[2] - 0.12) / (n * 1.08));
  const y = box[1] + box[3] - (tall ? Math.min(0.36, box[3] * 0.315) : 0.42);
  const from = box[0] + box[2] / 2 - (n * t * 1.08) / 2 + t / 2;
  return [...after].map((letter, i) => {
    const late = i - before.length;
    const home = [from + i * t * 1.08, y, 0];
    const up =
      late < 0
        ? home
        : [
            home[0] + (late % 2 ? 0.02 : -0.01),
            y + t * (0.72 + 0.25 * ((late * 7) % 3)),
            late % 2 ? 0.3 : -0.26,
          ];
    return { letter, late: late >= 0, t, home, up };
  });
}

export function mural({ w, tall, box, pic, g, k, bomb, robot, words, motion, paths, after }) {
  const letters = places(words, box, tall);
  if (!letters.length) return paintSign();
  return after ? paintAfter() : paintGame();
  // the bomb: a round boss of rock, rubbed black, with a face scraped out of the soot. The crack in it is the fuse
  function paintBomb(s) {
    const [x, y, R] = bomb;
    const ring = Array.from({ length: 40 }, (_, i) => [
      x + cos((i / 40) * 2 * PI) * R,
      y + sin((i / 40) * 2 * PI) * R * 0.98,
    ]);
    s.coal.fill(ring, 1, 0.01);
    s.coal.blow(ring, 0.7, 0.04, 500);
    const on = put(x, y, R);
    for (const e of [-0.42, 0.06]) {
      const eye = curve(
        [
          [e - 0.13, 0.18],
          [e, 0.38],
          [e + 0.13, 0.18],
          [e, -0.02],
        ],
        6,
        true,
      ).map(on);
      s.coal.clear(eye, 0, 0.003);
      s.pale.fill(eye, 1, 0.004);
      s.coal.fill(
        curve(
          [
            [e - 0.02, 0.16],
            [e + 0.05, 0.26],
            [e + 0.11, 0.16],
            [e + 0.05, 0.06],
          ],
          5,
          true,
        ).map(on),
        1,
        0.003,
      );
    }
    const crack = [
      [0.5, 0.84],
      [0.46, 0.52],
      [0.64, 0.36],
      [0.5, 0.06],
      [0.62, -0.16],
    ];
    s.coal.clear(
      [
        ...crack,
        ...crack
          .slice()
          .reverse()
          .map(([a, b], i) => [a + 0.02 * i, b]),
      ].map(on),
      0.002,
      0.002,
    );
    const top = [0.86, 1.86];
    s.coal.line(curve([[0.5, 0.86], [0.6, 1.2], [0.84, 1.4], top].map(on), 12), 0.017, () => 0.95);
    for (let i = 0; i < 6; i++) {
      const [c, d] = [cos((i / 6) * 2 * PI + 0.2), sin((i / 6) * 2 * PI + 0.2)];
      (i % 2 ? s.red : s.gold).line(
        [
          [top[0] + c * 0.12, top[1] + d * 0.12],
          [top[0] + c * 0.6, top[1] + d * 0.6],
        ].map(on),
        0.036 * k,
        (q) => 1.2 - q * 0.4,
        1,
      );
    }
  }
  function paintGame() {
    const { t } = letters[0];
    const s = four(w, box, 110);
    const ly = letters[0].home[1] - t * 0.56;
    const ledge = curve(
      [
        [letters[0].home[0] - t * 0.7, ly],
        [pic.x, ly - 0.012],
        [letters.at(-1).home[0] + t * 0.7, ly + 0.006],
      ],
      24,
    );
    s.coal.line(ledge, 0.02, (q) => 0.75 + 0.35 * sin(q * 13));
    s.red.line(
      ledge.map(([a, b]) => [a, b - 0.016]),
      0.026,
      (q) => 0.6 + 0.3 * sin(q * 9 + 1),
      0.6,
    );
    for (const p of letters) slab(s, p.letter, p.up, t, p.late);
    paintBomb(s);
    return packed(s);
  }
  // after the bang: a mouthful of earth went over all of it, and the two left their shapes in it
  function paintAfter() {
    const s = four(w, box, 130);
    const { r } = s.red;
    const [x, y] = bomb;
    for (let i = 0; i < 120; i++) {
      const a = r() * 2 * PI;
      const d = r() ** 0.6 * 0.42 * k;
      puff(
        i % 5 ? s.red : s.gold,
        x + cos(a) * d * 1.45,
        y + 0.12 * k + sin(a) * d * 0.95,
        (0.1 + r() * 0.13) * k,
        0.2 + r() * 0.24,
      );
    }
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * 2 * PI + r() * 0.14;
      const [from, to] = [(0.3 + r() * 0.1) * k, (0.52 + r() * 0.24) * k];
      s.red.line(
        [
          [x + cos(a) * from * 1.3, y + 0.1 * k + sin(a) * from],
          [x + cos(a) * to * 1.3, y + 0.1 * k + sin(a) * to],
        ],
        0.026 * k,
        (q) => 1 - q * 0.85,
        0.85,
      );
    }
    // the two stood in the way of it: earth lies thick along their outlines, and their shapes stay bare, wide awake
    for (const [shape, spots, ...where] of [
      [him([-2.3, -2.7], [2.2, 2.6]), HIS_EYES, ...robot.at, robot.size, -0.07],
      [her(), HER_EYES, pic.x - 0.4 * k, g, 0.4 * k, 0.06],
    ]) {
      const on = put(...where);
      const lines = shape.map((o) => o.map(on));
      for (const o of lines)
        for (let i = 0; i < o.length; i += 2) {
          puff(s.red, ...o[i], (0.05 + r() * 0.05) * k, 0.4);
          if (i % 4 === 0) puff(s.coal, ...o[i], (0.022 + r() * 0.03) * k, 0.4);
        }
      for (const o of lines) for (const p of [s.red, s.gold, s.coal]) p.clear(o, 0.002, 0.002);
      for (const [a, b, size] of spots) s.coal.fill(round(a, b, size).map(on), 1, 0.002);
    }
    s.coal.blow(
      Array.from({ length: 26 }, (_, i) => [
        x + cos(i * 0.242) * 0.13 * k * (1 + 0.35 * sin(i * 2.6)),
        y + sin(i * 0.242) * 0.13 * k * (1 + 0.35 * cos(i * 3.1)),
      ]),
      0.55,
      0.05,
      260,
    );
    for (const p of letters) slab(s, p.letter, p.home, p.t, p.late);
    return packed(s);
  }
  function paintSign() {
    const s = four(w, box, 170);
    const size = Math.min(0.445 * pic.w, 0.55);
    const [x, y] = [pic.x - 0.03 * k, pic.y + pic.h - size * 0.59];
    skies(s, motion, x, y, size);
    carving(s, motion, bomb);
    const all = paths.map((l) => l.map(put(x, y, size)));
    const { r, x: c } = s.red;
    for (const l of all)
      for (let i = 0; i < 40; i++) {
        const p = l[Math.floor(r() * l.length)];
        puff(i % 3 ? s.red : s.gold, p[0], p[1], size * (0.08 + r() * 0.1), 0.12);
      }
    c.save();
    c.beginPath();
    for (const l of all) {
      l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...s.red.px(...p)));
      c.closePath();
    }
    if ('filter' in c) c.filter = `blur(${(0.004 * s.red.k).toFixed(1)}px)`;
    else {
      c.shadowColor = c.fillStyle;
      c.shadowBlur = 0.004 * s.red.k;
    }
    c.globalAlpha = 0.95;
    c.fill('evenodd');
    c.restore();
    for (const l of all) s.coal.line([...l, l[0]], 0.02, (q) => 0.62 + 0.4 * sin(q * 15));
    return { ...packed(s), x, y };
  }
}
