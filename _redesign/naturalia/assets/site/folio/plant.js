/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plant for a post, grown by rule from its title and its date: the same words always give the same plant, and number sixty has one too.
import { blend } from './dyes.js';
import { curve, Form } from './form.js';
import { FLOWERS, flower } from './flowers.js';
import { bud, leaf } from './plants.js';
import { clamp, dice, mix, smooth, TAU } from './sums.js';

const JOINTS = 9;
// the posts take turns: six in a row never share a species, and an old post keeps its plant when a new one is written
const HABITS = ['stalk', 'vine', 'crown', 'bulb', 'tuft', 'fern'];
const BLOOMS = [FLOWERS[1], FLOWERS[0], FLOWERS[4]];
const PETALS = [
  ['gamboge', 'madder', 'rose'],
  ['bone', 'indigo', 'plum'],
  ['gamboge', 'orange', 'madder'],
  ['bone', 'rose', 'madder'],
  ['sky', 'plum', 'indigo'],
  ['madder', 'gamboge', 'orange'],
];

// number: how many posts came before this one. fade: 0 for the newest, which is green, up to 1
export function plant({ seed, number = 0, fade = 0 }) {
  const f = new Form();
  const r = dice(seed);
  const some = (a, b) => a + (b - a) * r();
  const round = Math.floor(number / HABITS.length);
  const habit = HABITS[number % HABITS.length];
  const kind = { bulb: 'lily', vine: 'bell' }[habit] ?? BLOOMS[((number >> 1) + round) % BLOOMS.length];
  const petals = PETALS[(number + round * 2) % PETALS.length];
  const green = [
    ['leaf', 'verdigris', 'gamboge'],
    ['verdigris', 'leaf', 'sea'],
    ['leaf', 'gamboge', 'orange'],
  ][Math.floor(r() * 3)].map((c, i) => blend(c, ['gamboge', 'sepia', 'orange'][i], fade * 0.55));
  f.joint('root', [0, 0, 0]);
  const lean = some(-0.12, 0.12);
  const stem = curve([
    [0, -0.01, 0, 0.018],
    [0.02 + lean * 0.2, 0.2, 0.01, 0.0165],
    [-0.02 + lean * 0.5, 0.45, 0.015, 0.0145],
    [0.015 + lean * 0.8, 0.7, 0.01, 0.012],
    [lean * 1.2, 0.92, 0.02, 0.009],
  ]);
  f.chain('a', stem, JOINTS, 'root');
  const first = f.names.a0;
  const on = (t) => first + clamp(t) * (JOINTS - 1);
  const born = (t) => 0.12 + 0.55 * t; // when the stem has got that far
  const stalk = (path, joint, from, to, thick = 1) =>
    f.tube({
      path,
      joint,
      rings: 30,
      sides: 12,
      section: (a) => 1 + 0.05 * Math.cos(a * 5),
      dye: (u, v) => blend(green[0], 'madder', 0.25 + 0.2 * v),
      run: [1, 0.1, 0, 1],
      tone: 1.1 * thick,
      grows: (u, v) => mix(from, to, v),
    });
  const main = (to = 1) =>
    f.tube({
      path: stem,
      to,
      span: [first, JOINTS],
      rings: 150,
      sides: 18,
      section: (a, t) =>
        1 + 0.06 * Math.cos(a * 5) + 0.3 * Math.exp(-Math.pow((((t * 9) % 1) - 0.5) * 14, 2)) * 0.5,
      dye: (u, v) => blend(blend('madder', green[0], smooth(0, 0.35, v)), green[1], 0.3),
      run: [1, 0.1, 0, 1],
      tone: 1.1,
      grows: (u, v) => born(v * to),
    });
  // under the ground
  const roots = (many, long, thick) => {
    for (let i = 0; i < many; i++) {
      const a = -Math.PI / 2 + (i / Math.max(1, many - 1) - 0.5) * 2.1 + some(-0.15, 0.15);
      const l = long * some(0.6, 1.15);
      const p = [[0, 0.0, 0, thick]];
      let [x, y, b] = [0, 0, a];
      for (let k = 1; k < 7; k++) {
        b += some(-0.42, 0.42) + (-Math.PI / 2 - b) * 0.12;
        x += (Math.cos(b) * l) / 6;
        y += (Math.sin(b) * l) / 6;
        p.push([x, y, some(-0.02, 0.02), thick * Math.pow(1 - k / 7, 0.8) + 0.0012]);
      }
      const line = curve(p);
      f.tube({
        path: line,
        joint: f.names.root,
        rings: 46,
        sides: 9,
        dye: (u, v) => blend('sepia', 'cream', 0.25 + 0.5 * v),
        kind: 4,
        tone: 1.1,
        grows: (u, v) => v * 0.16,
      });
      for (let k = 0; k < 7; k++) {
        const t = some(0.2, 0.95);
        const q = line(t);
        const c = some(-2.9, -0.25);
        const h = l * some(0.08, 0.24);
        f.tube({
          path: [
            [q[0], q[1], q[2], 0.003],
            [q[0] + Math.cos(c) * h * 0.5, q[1] + Math.sin(c) * h * 0.5 - 0.004, q[2], 0.0024],
            [q[0] + Math.cos(c + 0.4) * h, q[1] + Math.sin(c + 0.4) * h, q[2], 0.0008],
          ],
          joint: f.names.root,
          rings: 9,
          sides: 5,
          dye: blend('sepia', 'cream', 0.5),
          grows: 0.1 + t * 0.08,
        });
      }
    }
  };
  const bloom = (p, face, size, joint, from, one = kind) =>
    flower(f, {
      kind: one,
      at: p,
      face,
      size,
      joint: Math.round(joint),
      colours: petals,
      grows: [from, Math.min(1, from + 0.2)],
    });
  const shape = ['lance', 'egg', 'spoon', 'heart'][Math.floor(r() * 4)];
  const teeth = r() < 0.6 ? 11 + Math.floor(r() * 9) : 0;
  const lobes = !teeth && r() < 0.6 ? 4 + Math.floor(r() * 3) : 0;
  const green1 = (t, way, long, wide, more = {}) => {
    const p = stem(t);
    leaf(f, {
      from: [p[0], p[1], p[2] + 0.012],
      way,
      long,
      wide,
      joint: Math.round(on(t)),
      shape,
      teeth,
      lobes,
      stalk: 0.12,
      colours: green,
      us: 20,
      vs: lobes || teeth ? 72 : 40,
      grows: [born(t), born(t) + 0.2],
      ...more,
    });
  };

  if (habit === 'stalk' || habit === 'crown') {
    main();
    roots(5, 0.24, 0.0125);
    const pairs = habit === 'crown';
    const many = pairs ? 6 : 11;
    for (let i = 0; i < many; i++) {
      const t = 0.1 + (i / many) * 0.72;
      const big = mix(0.36, 0.13, Math.pow(i / many, 0.8)) * some(0.9, 1.1);
      for (const s of pairs ? [-1, 1] : [i % 2 ? 1 : -1])
        green1(t, Math.PI / 2 - s * (0.95 - 0.3 * t), big, big * (lobes ? 0.34 : 0.22), {
          bend: -s * some(0.3, 0.8),
          tilt: some(0, 0.4),
        });
    }
    if (pairs) {
      // a crown of small ones, all from one place
      const top = stem(1);
      for (let i = 0; i < 13; i++) {
        const [a, k] = [i * 2.399, Math.sqrt(i / 13)];
        const p = [
          top[0] + Math.cos(a) * 0.2 * k,
          top[1] + 0.13 + 0.06 * (1 - k * k) + Math.sin(a) * 0.05 * k,
          0.1 * Math.sin(a) * k + 0.03,
        ];
        stalk(
          [
            [top[0], top[1], top[2], 0.006],
            [mix(top[0], p[0], 0.6), mix(top[1], p[1], 0.45), p[2] * 0.5, 0.005],
            [...p, 0.004],
          ],
          Math.round(on(1)),
          0.66,
          0.78,
        );
        bloom(p, [Math.cos(a) * 0.5 * k, 0.45, 1], 0.066, on(1), 0.78 + 0.01 * i, 'star');
      }
    } else {
      const top = stem(1);
      bloom([top[0], top[1] + 0.02, 0.05], [lean * 2, 0.35, 1], kind === 'bell' ? 0.13 : 0.19, on(1), 0.8);
      // and side shoots, one open and one not yet
      [
        [0.72, 1, 0.12],
        [0.6, -1, 0],
      ].forEach(([t, s, size]) => {
        const p = stem(t);
        const q = [p[0] + s * some(0.17, 0.22), p[1] + 0.17, 0.05];
        stalk(
          [
            [...p.slice(0, 3), 0.0085],
            [mix(p[0], q[0], 0.6), p[1] + 0.06, 0.03, 0.007],
            [...q, 0.006],
          ],
          Math.round(on(t)),
          born(t),
          born(t) + 0.2,
        );
        if (size) bloom([q[0], q[1] + 0.012, q[2]], [s * 0.7, 0.4, 1], size, on(t), 0.8);
        else
          bud(f, {
            at: q,
            way: Math.PI / 2 - s * 0.35,
            long: 0.11,
            joint: Math.round(on(t)),
            colours: ['leaf', petals[1]],
            grows: [0.8, 0.95],
          });
      });
    }
  }
  if (habit === 'tuft') {
    roots(7, 0.2, 0.01);
    const many = 13;
    for (let i = 0; i < many; i++) {
      const s = i % 2 ? 1 : -1;
      const k = (i + 0.5) / many;
      const long = mix(0.42, 0.26, k) * some(0.9, 1.1);
      leaf(f, {
        from: [s * 0.01, 0.0, 0.05 * k],
        way: Math.PI / 2 - s * mix(1.45, 0.25, k),
        long,
        wide: long * 0.19,
        bend: -s * some(0.2, 0.6),
        joint: first,
        shape: shape === 'heart' ? 'spoon' : shape,
        teeth: teeth || 13,
        stalk: 0.1,
        colours: green,
        us: 20,
        vs: 64,
        tilt: some(0.05, 0.4),
        grows: [0.1 + 0.2 * k, 0.36 + 0.2 * k],
      });
    }
    [
      [0, 0.9, 1],
      [-0.26, 0.66, 0.8],
      [0.24, 0.74, 0.86],
      [0.1, 0.45, 0],
    ].forEach(([x, y, big], i) => {
      const n = `s${i}_`;
      const line = curve([
        [0, 0.02, 0.02, 0.0095],
        [x * 0.25 + 0.01, y * 0.45, 0.04, 0.0085],
        [x * 0.75, y * 0.82, 0.05, 0.0075],
        [x, y, 0.06, 0.007],
      ]);
      f.chain(n, line, 5, first);
      f.tube({
        path: line,
        span: [f.names[`${n}0`], 5],
        rings: 70,
        sides: 12,
        dye: (u, v) => blend(green[0], 'madder', 0.2 + 0.4 * v),
        kind: 4,
        tone: 1.1,
        grows: (u, v) => mix(0.22, 0.78, v),
      });
      const end = f.names[`${n}4`];
      if (big) bloom([x, y + 0.01, 0.07], [x * 1.6, 0.42, 1], 0.165 * big, end, 0.76 + i * 0.03);
      else
        bud(f, {
          at: [x, y, 0.06],
          way: Math.PI / 2 - 0.2,
          long: 0.09,
          joint: end,
          colours: ['leaf', petals[1]],
          grows: [0.8, 0.95],
        });
    });
  }
  if (habit === 'bulb') {
    // the bulb, in its skins, and white threads under it
    roots(9, 0.13, 0.006);
    f.tube({
      path: [
        [0, -0.045, 0.02, 0.016],
        [0, -0.035, 0.02, 0.05],
        [0, 0.0, 0.02, 0.074],
        [0.003, 0.045, 0.02, 0.066],
        [0.005, 0.09, 0.02, 0.034],
        [0.005, 0.13, 0.02, 0.022],
      ],
      joint: first,
      rings: 60,
      sides: 40,
      section: (a, t) => 1 + 0.02 * Math.cos(a * 9 + t * 3) + 0.05 * smooth(0.5, 1, Math.sin(a * 2 + t * 4)),
      dye: (u, v) =>
        blend(blend('sepia', 'madder', 0.3 + 0.3 * Math.sin(u * 17)), 'cream', smooth(0.62, 0.9, v)),
      run: [1, 0.05, 0, 1],
      tone: 1.1,
      grows: (u, v) => v * 0.16,
    });
    main();
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1;
      const long = some(0.55, 0.8) * (1 - i * 0.05);
      leaf(f, {
        from: [s * 0.008, 0.1, 0.03 + i * 0.004],
        way: Math.PI / 2 - s * (0.14 + i * 0.09),
        long,
        wide: 0.032,
        bend: -s * some(0.5, 1.25),
        joint: first + 1,
        shape: 'blade',
        stalk: 0,
        colours: green,
        us: 14,
        vs: 70,
        tilt: 0.1,
        dip: some(0.1, 0.5),
        fold: 0.7,
        grows: [0.14 + 0.03 * i, 0.55 + 0.04 * i],
      });
    }
    [
      [1, 0, 1],
      [0.86, 1, 0.82],
      [0.78, -1, 0.86],
      [0.92, -1, 0],
    ].forEach(([t, s, big]) => {
      const p = stem(t);
      const q = [p[0] + s * 0.15, p[1] + (s ? 0.045 : 0.02), 0.06];
      if (s)
        stalk(
          [
            [...p.slice(0, 3), 0.0075],
            [mix(p[0], q[0], 0.5), p[1] + 0.05, 0.04, 0.0065],
            [...q, 0.006],
          ],
          Math.round(on(t)),
          born(t),
          0.78,
        );
      if (big) bloom(q, [s * 1.0, s ? 0.05 : 0.5, 0.85], 0.17 * big, on(t), 0.78);
      else
        bud(f, {
          at: q,
          way: Math.PI / 2 + 0.9,
          long: 0.13,
          joint: Math.round(on(t)),
          colours: ['leaf', petals[1]],
          grows: [0.78, 0.95],
        });
    });
  }
  if (habit === 'vine') {
    // it winds, and holds on with springs of its own
    roots(5, 0.2, 0.011);
    const wind = curve(
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        return [
          0.13 * Math.sin(t * 9.5) * (1 - 0.35 * t) + lean * t,
          t * 1.02,
          0.07 * Math.cos(t * 9.5),
          mix(0.0135, 0.005, t),
        ];
      }),
    );
    f.tube({
      path: wind,
      span: [first, JOINTS],
      rings: 230,
      sides: 14,
      dye: (u, v) => blend('madder', green[0], smooth(0, 0.5, v)),
      kind: 4,
      tone: 1.1,
      grows: (u, v) => born(v),
    });
    for (let i = 0; i < 11; i++) {
      const t = 0.09 + (i / 11) * 0.86;
      const p = wind(t);
      const s = p[0] - lean * t > 0 ? 1 : -1;
      const j = Math.round(on(t));
      const big = mix(0.23, 0.1, t);
      leaf(f, {
        from: [p[0], p[1], p[2] + 0.02],
        way: Math.PI / 2 - s * some(1.2, 1.9),
        long: big * 1.25,
        wide: big * 0.42,
        bend: -s * 0.5,
        joint: j,
        shape: 'heart',
        stalk: 0.2,
        colours: green,
        us: 24,
        vs: 50,
        tilt: 0.4,
        grows: [born(t), born(t) + 0.18],
      });
      if (i % 3 === 1) {
        // a spring
        const a0 = Math.PI / 2 + s * 0.6;
        const turns = 3.4;
        f.tube({
          path: Array.from({ length: 26 }, (_, k) => {
            const v = k / 25;
            const c = v * turns * TAU;
            const rr = 0.026 * (1 - v * 0.72) * smooth(0, 0.3, v);
            const far = 0.05 + 0.13 * Math.min(1, v * 2.2);
            return [
              p[0] - s * (far * 0.9) + Math.cos(c + a0) * rr,
              p[1] + 0.03 + far * 0.5 + Math.sin(c + a0) * rr,
              p[2] + 0.03,
              0.0034 * (1 - v * 0.5),
            ];
          }),
          joint: j,
          rings: 120,
          sides: 6,
          dye: blend(green[0], 'gamboge', 0.4),
          grows: (u, v) => mix(born(t), born(t) + 0.25, v),
        });
      }
      if (i % 2 === 0 && i > 1) {
        const q = [p[0] - s * 0.1, p[1] - 0.005, p[2] + 0.07];
        stalk(
          [
            [...p.slice(0, 3), 0.005],
            [p[0] - s * 0.06, p[1] + 0.045, p[2] + 0.05, 0.0045],
            [...q, 0.004],
          ],
          j,
          born(t),
          born(t) + 0.12,
        );
        bloom(q, [-s * 0.55, -0.7, 0.5], 0.105 * mix(1.15, 0.8, t), j, Math.min(0.8, born(t) + 0.14));
      }
    }
  }
  if (habit === 'fern') {
    roots(8, 0.17, 0.009);
    f.ball({
      at: [0, 0, 0],
      r: 0.04,
      squash: [1.3, 0.8, 1],
      joint: first,
      dye: blend('sepia', 'madder', 0.3),
      kind: 1,
      grows: 0.1,
    });
    const fronds = [
      [-0.4, 0.62, 1],
      [0.37, 0.7, 1],
      [0.02, 1.02, 1],
      [-0.2, 0.42, 0],
      [0.19, 0.46, 0],
    ];
    fronds.forEach(([x, y, open], n) => {
      const name = `f${n}_`;
      const pts = open
        ? [
            [0, 0.01, 0.02, 0.009],
            [x * 0.12, y * 0.4, 0.04, 0.0078],
            [x * 0.5, y * 0.82, 0.05, 0.006],
            [x * 1.0, y * 1.02 - Math.abs(x) * 0.16, 0.05, 0.002],
          ]
        : [
            [0, 0.01, 0.03, 0.01],
            [x * 0.5, y * 0.5, 0.05, 0.01],
            [x * 0.85, y * 0.86, 0.06, 0.0098],
            ...Array.from({ length: 15 }, (_, i) => {
              const k = i / 14;
              const rr = 0.052 * (1 - k * 0.86);
              const a = Math.PI * (x > 0 ? 1 : 0) + (x > 0 ? -1 : 1) * k * TAU * 1.75;
              return [
                x + Math.cos(a) * rr + (x > 0 ? 0.052 : -0.052),
                y * 0.94 + Math.sin(a) * rr,
                0.06,
                0.0098 - 0.005 * k,
              ];
            }),
          ];
      const line = curve(pts);
      f.chain(name, line, 7, first);
      const span = [f.names[`${name}0`], 7];
      const [a, b] = [0.12 + n * 0.05, 0.72 + n * 0.05];
      f.tube({
        path: line,
        span,
        rings: open ? 90 : 170,
        sides: 12,
        dye: (u, v) => blend('sepia', green[0], smooth(0, 0.4, v)),
        kind: open ? 0 : 1,
        tone: 1.1,
        grows: (u, v) => mix(a, b, v),
      });
      if (!open) return;
      const many = 17;
      for (let i = 0; i < many; i++) {
        const t = 0.2 + (i / many) * 0.79;
        const p = line(t);
        const q = line(t + 0.01);
        const along = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const big = 0.2 * Math.pow(Math.sin(Math.PI * Math.min(0.96, 0.2 + ((t - 0.2) / 0.8) * 0.76)), 0.75);
        for (const s of [-1, 1])
          leaf(f, {
            from: [p[0], p[1], p[2]],
            way: along + s * 1.2,
            long: big,
            wide: big * 0.17,
            bend: -s * 0.35,
            joint: Math.round(span[0] + t * 6),
            shape: 'lance',
            lobes: 9,
            stalk: 0.02,
            colours: green,
            us: 8,
            vs: 60,
            tilt: 0.12,
            grows: [mix(a, b, t), Math.min(1, mix(a, b, t) + 0.16)],
          });
      }
    });
  }
  return {
    form: f,
    habit,
    // it sways from the root up. act: somebody brushed past
    pose: (t, m, act) => {
      for (let j = 1; j < JOINTS; j++)
        m(
          `a${j}`,
          0,
          0.02 * Math.sin(t * 0.7),
          0.006 * Math.sin(t * 0.9 - j * 0.3) + act * 0.03 * Math.sin(act * 7 - j * 0.35),
        );
      for (const n of Object.keys(f.names)) {
        const k = /^[sf](\d)_(\d)$/.exec(n);
        if (k && +k[2])
          m(
            n,
            0,
            0,
            0.008 * Math.sin(t * 0.8 + k[1] * 1.9 - k[2] * 0.4) +
              act * 0.035 * Math.sin(act * 7 + k[1] * 2 - k[2] * 0.4),
          );
      }
    },
  };
}
