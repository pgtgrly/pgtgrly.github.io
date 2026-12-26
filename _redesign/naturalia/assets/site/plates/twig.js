/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: one twig with a whole life on it. Eggs, a caterpillar, and for every talk a chrysalis that opens when it is reached.
import { Body } from '../folio/body.js';
import { numbers } from '../folio/gl.js';
import { dye, rgb } from '../folio/dyes.js';
import { Form, curve } from '../folio/form.js';
import { bud, leaf, shoot } from '../folio/plants.js';
import { butterfly, caterpillar, chrysalis, eggs, TINTS } from '../folio/insects.js';
import { seedOf, skyline } from '../folio/skyline.js';
import { clamp, dice, smooth } from '../folio/sums.js';

const UNIT = 100; // points of the page to one unit of the twig
const OPENING = 2.6; // seconds from the first crack to dry wings
const COCOON = [
  ['leaf', 'gamboge'],
  ['sepia', 'cream'],
  ['verdigris', 'bone'],
  ['rose', 'sepia'],
];

// the twig itself, along these points of the plate, with a shoot over every place where somebody hangs
function twig(line, hangs, seed) {
  const f = new Form();
  const r = dice(seed);
  const at = ([x, y, z = 0, w = 0.08]) => [x / UNIT, -y / UNIT, z, w];
  f.joint('root', [0, 0, 0]);
  const path = curve(line.map(at));
  const long = Math.hypot(line.at(-1)[0] - line[0][0], line.at(-1)[1] - line[0][1]) / UNIT;
  shoot(f, { path, seed, knots: Math.round(long * 1.1), rings: Math.round(long * 42), sides: 26 });
  const end = line.at(-1);
  const before = line.at(-2);
  bud(f, { at: at(end), way: Math.atan2(before[1] - end[1], end[0] - before[0]), long: 0.42 });
  // leaves by twos where a knot is, never over somebody
  const many = Math.round(long * 0.8);
  for (let i = 0; i < many; i++) {
    const t = (i + 0.5 + 0.3 * (r() - 0.5)) / many;
    const p = path(t);
    const q = path(Math.min(1, t + 0.01));
    const along = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const s = i % 2 ? 1 : -1;
    const big = 0.62 + 0.34 * r();
    if (s < 0 && hangs.some(([x, y]) => Math.hypot(x / UNIT - p[0], -y / UNIT - p[1]) < 0.9)) continue;
    leaf(f, {
      from: [p[0], p[1] + s * p[3] * 0.8, 0.05],
      way: along + s * (0.62 + 0.3 * r()),
      long: big,
      wide: big * 0.24,
      bend: -s * 0.5,
      shape: 'egg',
      stalk: 0.12,
      teeth: 17,
      us: 20,
      vs: 60,
      tilt: 0.25 * (r() - 0.3),
      colours: ['leaf', r() < 0.3 ? 'gamboge' : 'verdigris', 'orange'],
    });
  }
  // a short spur for each of them to hang from
  hangs.forEach(([x, y]) => {
    const near = Array.from({ length: 41 }, (_, i) => path(i / 40)).reduce((a, b) =>
      Math.hypot(a[0] - x / UNIT, a[1] + y / UNIT) < Math.hypot(b[0] - x / UNIT, b[1] + y / UNIT) ? a : b,
    );
    const to = at([x, y]);
    if (Math.hypot(near[0] - to[0], near[1] - to[1]) < 0.12) return;
    shoot(f, {
      path: [
        [near[0], near[1], 0, 0.045],
        [(near[0] + to[0]) / 2, (near[1] + to[1]) / 2 + 0.07, 0.03, 0.036],
        [to[0], to[1], 0, 0.03],
        [to[0] + 0.02 * Math.sign(to[0] - near[0]), to[1] + 0.03, 0, 0.004],
      ],
      seed: x,
      knots: 3,
      rings: 40,
      sides: 14,
    });
  });
  return { form: f };
}

export default function (press, words, el) {
  const { gl } = press;
  const talks = [...el.querySelectorAll('.talks li')];
  const across = (n) => (n <= 4 ? n : 3);
  el.style.setProperty('--across', across(talks.length));
  el.style.setProperty('--start', talks.length < 3 ? '32%' : talks.length === 4 ? '18%' : '23%');
  const seeds = talks.map((li) => seedOf(li.querySelector('span')?.textContent ?? li.textContent));
  let [laid, worm, wood] = [];
  const shells = [];
  const life = talks.map((li, i) => ({ li, tint: TINTS[(seeds[0] + i) % TINTS.length], open: 0 }));
  const hatch = (one, i) => {
    one.body = new Body(gl, butterfly({ kind: seeds[i] % 4, tint: (seeds[0] + i) % TINTS.length }));
    const town = skyline(one.li.querySelector('span')?.textContent ?? String(i));
    one.town = numbers(gl, 4, { ...town, round: false }).t;
  };

  return {
    needs: [
      ...life.map((one, i) => () => hatch(one, i)),
      ...COCOON.map((colours, i) => () => (shells[i] = new Body(gl, chrysalis({ colours })))),
      () => (laid = new Body(gl, eggs())),
      () => (worm = new Body(gl, caterpillar())),
    ],
    lay(w, h, phone, sheet) {
      const b0 = el.getBoundingClientRect();
      const perch = talks.map((li) => {
        const b = li.querySelector('.perch').getBoundingClientRect();
        return [b.left - b0.left, b.top - b0.top, b.width, b.height];
      });
      const rows = [...new Set(perch.map((p) => Math.round(p[1])))];
      const items = [];
      const put = (name, body, [x, y], s, more) =>
        items.push({
          name,
          body,
          put: [x, y, s, 0.35],
          box: [x - s * 0.6, y - s * 0.3, s * 1.2, s * 1.4],
          ...more,
        });
      const [hang, big] = phone ? [0.1, 0.84] : [0.13, 1.02];
      const hangs = perch.map(([x, y, pw, ph]) =>
        phone ? [x + pw * 0.24, y + ph * 0.1] : [x + pw * 0.17, y + ph * hang + 16],
      );
      // the wood: across the plate row by row, or down one side of it on a phone
      const start = phone ? perch[0][1] : perch[0][0];
      const lines = phone
        ? [
            [
              [30, -20, 0, 0.12],
              [20, start * 0.5, 0, 0.11],
              ...perch.flatMap(([, y, , ph], i) => [
                [14 + (i % 2) * 8, y + ph * 0.2, 0, 0.1 - i * 0.012],
                [22 - (i % 2) * 8, y + ph * 0.8, 0, 0.095 - i * 0.012],
              ]),
              [26, h - 34, 0, 0.05],
            ],
          ]
        : rows.map((y) => {
            const at = perch[0][3] * hang;
            return [
              [-30, y + at + 26, 0, 0.13],
              [w * 0.13, y + at - 8, 0, 0.12],
              [w * 0.34, y + at + 10, 0, 0.105],
              [w * 0.6, y + at - 8, 0, 0.09],
              [w * 0.84, y + at + 8, 0, 0.07],
              [w - 66, y + at - 12, 0, 0.045],
            ];
          });
      wood?.forEach((x) => x.free?.());
      wood = lines.map(
        (line, i) =>
          new Body(
            gl,
            twig(
              line,
              hangs.filter((_, k) => phone || Math.round(perch[k][1]) === rows[i]),
              seeds[i] ?? 7,
            ),
          ),
      );
      wood.forEach((body, i) => {
        const y = lines[i].map((p) => p[1]);
        const top = Math.min(...y) - 110;
        items.push({
          name: `twig${i}`,
          body,
          put: [0, 0, UNIT, 0.35],
          box: phone ? [-20, top, 150, h] : [0, top, w, Math.max(...y) - top + 130],
          still: true,
          way: phone ? [0.1, -1] : [1, -0.1],
          cutting: 2.4,
        });
      });
      // how it starts
      const e = phone
        ? [w * 0.2, 18, w * 0.42]
        : [w * 0.055, perch[0][1] + perch[0][3] * hang + 24, Math.min(perch[0][3] * 0.5, 210)];
      put('eggs', laid, e, e[2], {
        delay: 0.3,
        note: 7,
        box: [e[0] - e[2] * 0.1, e[1], e[2] * 0.75, e[2] * 1.05],
      });
      const second = rows[1] ?? null;
      const c = phone
        ? [w * 0.72, start * 0.62, w * 0.4]
        : second !== null
          ? [w * 0.13, second + perch[0][3] * hang - 6, start * 0.62]
          : [start * 0.68, perch[0][1] + perch[0][3] * hang - 2, Math.min(start * 0.62, 210)];
      if (phone) c[1] = start * 0.72;
      put('worm', worm, c, c[2], {
        delay: 0.7,
        note: 1,
        holds: true,
        pace: 1.4,
        box: [c[0] - c[2] * 0.56, c[1] - c[2] * 0.34, c[2] * 1.14, c[2] * 0.4],
        rot: [0, phone ? 0 : 0, phone ? 0.1 : -0.04],
      });
      life.forEach((one, i) => {
        const [x, y, pw, ph] = perch[i];
        const s = Math.min(ph * 0.24, pw * 0.36, 104);
        put(`shell${i}`, shells[seeds[i] % shells.length], hangs[i], s, {
          delay: 0.5 + i * 0.35,
          note: 3 + i,
          more: { open: one.open },
          one,
          box: [hangs[i][0] - s * 0.35, hangs[i][1] - 4, s * 0.7, s * 1.06],
          room: 0.5,
        });
        const k = Math.min((pw * big) / 1.36, ph * (phone ? 0.86 : 0.74));
        const at = phone ? [x + pw * 0.53, y + ph * 0.52] : [x + pw * 0.54, y + ph * 0.56];
        put(`fly${i}`, one.body, at, k, {
          delay: 0.6 + i * 0.35,
          note: 5 + i,
          holds: true,
          coat: one.town,
          mark: rgb(one.tint.town),
          gold: rgb(dye.gamboge).map((v) => Math.min(1, v * 1.04)),
          more: one,
          one,
          home: [...at],
          from: [hangs[i][0], hangs[i][1] + s * 0.6],
          rot: [-0.12, 0.1 * (i % 2 ? 1 : -1), 0.07 * (i % 2 ? 1 : -1)],
          box: [at[0] - k * 0.7, at[1] - k * 0.5, k * 1.4, k * 1.1],
          room: 0.16,
          way: [0, -1],
        });
      });
      this.rest(items);
      sheet.life = life;
      return items;
    },
    // how far each of them has come out by now
    rest(items) {
      for (const it of items) {
        if (!it.one) continue;
        const k = it.one.open;
        if (it.name[0] === 's') it.more = { open: smooth(0, 0.35, k) };
        else {
          const out = smooth(0.12, 0.6, k);
          it.more = { open: smooth(0.4, 1, k) };
          it.hidden = k <= 0.1;
          it.put = [
            it.from[0] + (it.home[0] - it.from[0]) * out,
            it.from[1] + (it.home[1] - it.from[1]) * out - Math.sin(out * Math.PI) * 14,
            it.put[2],
            it.put[3],
          ];
        }
      }
    },
    tick(dt, sheet) {
      let moved = null;
      for (const it of sheet.items) {
        if (it.name.slice(0, 3) !== 'fly' || it.one.open >= 1) continue;
        if (it.one.open === 0 && !(sheet.come(it.home[1]) && (sheet.finished || sheet.age > it.delay + 1.9)))
          continue;
        if (!it.one.open && !sheet.finished)
          sheet.play?.('wings', { step: 2 + ((it.name?.length ?? 0) % 5) });
        it.one.open = sheet.finished ? 1 : clamp(it.one.open + dt / OPENING);
        moved = [it.home[0] - it.put[2], it.from[1] - 60, it.put[2] * 2, it.put[2] * 1.9];
        sheet.spoil(moved);
      }
      if (moved) this.rest(sheet.items);
      return false;
    },
  };
}
