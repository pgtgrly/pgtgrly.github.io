/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: its two on the wall, and whatever the app that is being shown brings with it. A game with letters has them on slabs
// over a black boss of rock with a crack for a fuse. Every other app is blown on as its own sign, and water takes the last one off.
import { Sheet, curve } from '../hand/sheet.js';
import { row } from '../hand/letters.js';
import { puff } from '../people/hands.js';
import { shape as him } from '../people/botch.js';
import { shape as her } from '../people/fetch.js';
import { pack, picture } from '../stone/paint.js';
import { beast } from '../beasts/herd.js';
import { loops } from '../marks.js';
import { apps } from '../apps.js';
import { spelling } from '../words.js';
import { calm, clamp } from '../page.js';
import { say } from '../heard.js';

const { PI, sin, cos } = Math;
const four = (w, box, seed) => {
  const [red, coal, pale, gold] = [0, 1, 2, 3].map((i) => new Sheet(w, box, seed + i));
  return { red, coal, pale, gold };
};
const packed = ({ red, coal, pale, gold }) => pack([red, coal, pale, gold]);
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
function places(app, box, tall) {
  const { before, after } = spelling(app);
  const n = after.length;
  if (!n) return [];
  const t = Math.min(tall ? 0.21 : 0.2, (box[2] - 0.12) / (n * 1.08));
  const y = box[1] + box[3] - (tall ? 0.36 : 0.42);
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
export function studio({ u, at, tall, fine, bulge }) {
  const { pic } = at;
  const box = [pic.x - pic.w / 2, pic.y, pic.w, pic.h];
  const w = Math.round((tall ? 900 : 1100) * fine);
  const g = pic.y + (tall ? 0.1 : 0.14); // where they stand
  const k = Math.min(1, pic.w / 1.45);
  const bomb = [pic.x + 0.07 * k, g + 0.17 * k, 0.155 * k];
  const robot = { at: [pic.x + 0.5 * k, g], size: 0.6 * k };
  const m = Object.fromEntries(
    ['ground', 'game', 'after', 'sign'].map((n, i) => {
      const p = picture(u, null, box, 1 + i);
      p.visible = false;
      p.own.from.value.set(bomb[0], bomb[1], n === 'after' || n === 'sign' ? 0 : 9);
      return [n, p];
    }),
  );
  const fetch = beast(u, 'dog', {
    at: [pic.x - 0.4 * k, g],
    size: 0.4 * k,
    order: 7,
    fine,
    earth: 1,
    late: 0.25,
    ghost: 0.1,
  });
  const botch = beast(u, 'robot', { ...robot, order: 6, fine, earth: 0.62, ghost: 0.05 });
  bulge([[bomb[0], bomb[1], bomb[2] * 1.5, bomb[2] * 1.5, 1.7, 0.4]]);
  let letters = [];

  function paintGround() {
    const s = four(w, box, 90);
    s.coal.line(
      curve(
        [
          [box[0] + 0.05, g - 0.015],
          [pic.x - 0.3, g - 0.035],
          [pic.x + 0.1, g - 0.01],
          [pic.x + pic.w / 2 - 0.04, g - 0.03],
        ],
        20,
      ),
      0.012,
      (q) => 0.5 + 0.4 * sin(q * 17),
      0.7,
    );
    m.ground.own.map.value = packed(s);
    m.ground.visible = true;
  }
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
  function paintGame(app) {
    letters = places(app, box, tall);
    if (!letters.length) return false;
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
    m.game.own.map.value = packed(s);
    m.game.visible = true;
    return true;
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
    m.after.own.map.value = packed(s);
    m.after.visible = true;
  }
  function paintSign(app) {
    const s = four(w, box, 170);
    const size = Math.min(0.5 * pic.w, 0.6);
    const [x, y] = [pic.x - 0.03 * k, pic.y + pic.h - size * 0.56];
    const all = loops(app, 2).map((l) => l.map(put(x, y, size)));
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
    m.sign.own.map.value = packed(s);
    m.sign.visible = true;
    m.sign.own.from.value.set(x, y, 0);
    m.sign.own.wash.value = 0;
  }

  /* ---- what happens ---- */
  // each layer has somewhere to be: on: how far it is blown on. wet: how far it has been washed off
  const want = { game: { on: 9, wet: 0 }, after: { on: 0, wet: 0 }, sign: { on: 0, wet: 0 } };
  let shown = apps.app;
  let bang = null;
  const wait = (s) => new Promise((done) => queue.push({ s, done }));
  const queue = [];
  const step = (dt) => {
    for (const [n, w_] of Object.entries(want)) {
      const { from, wash } = m[n].own;
      from.value.z =
        w_.on > from.value.z
          ? Math.min(w_.on, Math.max(from.value.z, 0.02) + dt * (n === 'after' ? 4.2 : 1))
          : w_.on;
      wash.value += clamp(w_.wet - wash.value, -9, dt * 1.35);
      m[n].visible = Boolean(m[n].own.map.value) && from.value.z > 0 && wash.value < 0.99;
    }
    for (const q of [...queue])
      if ((q.s -= dt) <= 0) {
        queue.splice(queue.indexOf(q), 1);
        q.done();
      }
    // the two fade where they stand, and are painted again
    const away = bang ? clamp(bang.gone) : 0;
    if (bang) bang.gone = clamp(bang.gone + (bang.back ? -dt * 1.6 : dt * 7));
    botch.much = fetch.much = 1 - away;
  };
  async function blast() {
    if (bang || !letters.length || shown !== apps.app || !m.game.visible) return false;
    bang = { gone: 0 };
    paintAfter();
    m.after.own.wash.value = 0;
    say('bang', { x: bomb[0] });
    want.after = { on: 9, wet: 0 };
    want.game = { on: 0, wet: 0 };
    if (calm) m.after.own.from.value.z = 9;
    await wait(4.6);
    if (shown === apps.app) say('water', { x: bomb[0] });
    want.after.wet = 1;
    await wait(0.8);
    if (bang) bang.back = true;
    if (apps.app === shown) want.game.on = 9;
    say('blow', { x: bomb[0] });
    await wait(0.9);
    want.after.on = 0;
    bang = null;
    return true;
  }
  const change = async ({ app }) => {
    say('water', { x: pic.x });
    for (const n of ['game', 'sign', 'after']) if (m[n].visible) want[n].wet = 1;
    fetch.stir(1.4);
    botch.stir(1);
    if (!calm) await wait(0.75);
    if (app !== apps.app) return;
    shown = app;
    for (const n of ['game', 'sign', 'after']) {
      want[n] = { on: 0, wet: 0 };
      m[n].own.wash.value = m[n].own.from.value.z = 0;
    }
    const n = spelling(app).after ? 'game' : 'sign';
    if (n === 'game') paintGame(app);
    else paintSign(app);
    if (calm) m[n].own.from.value.z = 9;
    want[n].on = 9;
    say('blow', { x: pic.x });
  };
  const onRobot = (x, y) => botch.hit(x, y) && Math.abs(x - robot.at[0]) < robot.size * 0.3;
  const onBomb = (x, y) =>
    letters.length > 0 && m.game.visible && Math.hypot(x - bomb[0], y - bomb[1]) < bomb[2] * 1.9;
  return {
    meshes: [...Object.values(m), botch, fetch],
    beasts: [botch, fetch],
    bulges: [...fetch.bulges, ...botch.bulges],
    step,
    change,
    blast,
    over: (x, y) => onRobot(x, y) || onBomb(x, y) || fetch.hit(x, y),
    tap(x, y) {
      if (onRobot(x, y)) {
        botch.stir(1);
        say('hello', { x });
        return true;
      }
      if (onBomb(x, y)) {
        blast();
        return true;
      }
      if (!fetch.hit(x, y) || fetch.much < 0.9) return false;
      fetch.flee(pic.w * 1.2);
      say('bark', { x });
      return true;
    },
    paint: [
      paintGround,
      () => botch.paint(),
      () => fetch.paint(),
      () => apps.app && (paintGame(apps.app) || (paintSign(apps.app), (want.sign.on = 9))),
    ],
  };
}
