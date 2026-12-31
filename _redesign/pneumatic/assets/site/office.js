/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sorting office: a cabinet with a pigeon hole for each app, and under them a window in which the app that is being
// read about works as a small machine. toys/ has the rules, here are the tin, the wax and the sand.
import { apps } from './apps.js';
import { after, before } from './words.js';
import { toyFor } from './toys/toy.js';
import { stand } from './clay.js';
import { BRASS, COPPER, STEEL } from './fittings.js';
import { cut } from './prints.js';
import { curve } from './front.js';
import { LIVE } from './engine.js';
import { level } from './stage/levels.js';
import { clip, ease, max, min, mix, sin, PI, TAU } from './paintbox.js';

const RUNNERS = 96,
  CREAM = '#fff3d6',
  TEAL = '#0f5a66',
  SAND = ['#e8503a', '#f4b93c', '#1f8f8a', '#fff0cf'];
const rgba = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function office(k) {
  const { c, e, W, H, bone, set, crew, lively } = k,
    f = k.frames[2],
    box = f.picture;
  c.in(2).on(0);
  const right = k.wide ? box.x + box.w : W - 72 * e,
    left = box.x + (k.wide ? 20 : 13) * e,
    top = box.y + (k.wide ? 60 : 16) * e,
    low = box.y + box.h - 6 * e;
  const wide = right - left,
    holes = min(66 * e, wide / max(4, k.apps.length)),
    X = (left + right) / 2;
  // the window for the machine
  const m = {
    x: left + 11 * e,
    y: top + holes + 10 * e,
    w: wide - 22 * e,
    h: low - top - holes - 24 * e,
    z: 34 * e,
  };

  /* ---- the cabinet ---- */
  const wood = [TEAL, { rough: 0.35, gloss: 0.9 }];
  const plank = (x, y, z, w, h, d) => c.at([x, y, z], () => c.box(w, h, d, 2.5 * e));
  c.paint('#0a3a44', { rough: 0.5, gloss: 0.5 }).at([X, -(top + low) / 2, 3 * e], () =>
    c.box(wide, low - top, 5 * e),
  );
  c.paint(...wood);
  for (const x of [left, right]) plank(x, -(top + low) / 2, 32 * e, 9 * e, low - top + 8 * e, 64 * e);
  plank(X, -top, 32 * e, wide + 9 * e, 9 * e, 64 * e);
  plank(X, -(top + holes), 31 * e, wide, 7 * e, 62 * e);
  plank(X, -low, 44 * e, wide + 22 * e, 12 * e, 88 * e);
  c.paint(CREAM, { rough: 0.35, gloss: 0.8 });
  plank(X, -top + 9 * e, 34 * e, wide + 26 * e, 10 * e, 74 * e);
  c.paint(...BRASS);
  for (const x of [left, right]) c.at([x, -top + 21 * e, 40 * e], () => c.ball(7 * e, 7 * e, 7 * e, 14));

  // a hole for each app, with its picture on the flap. The flap of the one being shown is up
  const n = k.apps.length,
    flaps = k.apps.map((_, i) => {
      const step = wide / n,
        x = left + step * (i + 0.5),
        y = -(top + 5 * e);
      c.on(0);
      if (i)
        c.paint(...wood).at([left + step * i, -(top + holes / 2), 30 * e], () =>
          c.box(5 * e, holes, 58 * e, 1.5 * e),
        );
      c.paint(SAND[i % 4], { rough: 0.6 }).at([x, -(top + holes / 2 + 6 * e), 14 * e], { turn: [-0.25, 0.2 - 0.1 * i, 0.06] }, () => c.box(step * 0.5, holes * 0.6, 2 * e)); // prettier-ignore
      c.paint(CREAM, { rough: 0.6 }).at([x + 5 * e, -(top + holes / 2 + 10 * e), 22 * e], { turn: [-0.2, -0.1, -0.09] }, () => c.box(step * 0.5, holes * 0.55, 2 * e)); // prettier-ignore
      const b = bone();
      c.on(b);
      const h = holes - 10 * e;
      c.paint(...BRASS).at([0, -h / 2, 0], () => c.box(step - 9 * e, h, 4 * e, 2 * e));
      c.paint(CREAM, { rough: 0.4, gloss: 0.8 }).at([0, -h / 2, 1.2 * e], () =>
        c.box(step - 17 * e, h - 8 * e, 4 * e, 2 * e),
      );
      const s = min(step, h) - 16 * e;
      c.at([0, -h / 2, 3.6 * e], () => c.sheet(s, s, cut('app', i)));
      return { b, x, y, open: 0, v: 0 };
    });
  c.on(0);

  // the machine is fed by a pipe of its own
  const feed = [m.x + m.w / 2, -(m.y + 2 * e), m.z];

  /* ---- what the four machines are made of. They share their bones, for one works at a time ---- */
  const first = bone();
  const spare = Array.from({ length: RUNNERS + 24 }, () => bone());
  const own = [first, ...spare],
    at = (x, y) => [m.x + x * m.h, -(m.y + y * m.h)];
  const kinds = {};
  const sizeOf = m.h;
  function machine(name, make) {
    const lump = k.lump();
    lump.in(2);
    kinds[name] = { ...make(lump), lump };
  }
  // the numbers on a gate are painted on the small sheet when it gets new ones
  const said = new Array(8).fill('');
  function words(i, { text, good }) {
    if (said[i] === text) return;
    said[i] = text;
    const page = document.createElement('canvas');
    [page.width, page.height] = [64, 32];
    const q = page.getContext('2d', { willReadFrequently: true });
    q.fillStyle = good ? '#1f8f8a' : '#d8402a';
    q.fillRect(0, 0, 64, 32);
    q.fillStyle = '#fff8e6';
    q.font = "700 30px 'Josefin Sans'";
    q.textAlign = 'center';
    q.fillText(text, 32, 27);
    lively(128 + (i % 2) * 64, (i >> 1) * 32, 64, 32, q.getImageData(0, 0, 64, 32).data);
  }

  machine('fall', (q) => {
    const letters = [...(after || before)].slice(0, 8);
    letters.forEach((l, i) => {
      q.on(own[i]).paint(i % 2 ? '#ffd9a0' : CREAM, { rough: 0.32, gloss: 1 });
      q.box(0.94, 0.94, 0.5, 0.16);
      q.paint(...BRASS);
      for (const s of [-1, 1]) q.at([0, s * 0.47, 0], () => q.box(0.62, 0.1, 0.4, 0.04));
      q.paint('#fff6e0', { rough: 0.4, gloss: 0.8 }).at([0, 0, 0.256], () =>
        q.sheet(0.82, 0.82, cut('tile', k.tiles.indexOf(l))),
      );
    });
    // a finger of light on the word that can be had now
    q.on(own[8]).paint('#fff3c0', { rough: 0.5, glow: 0.7 });
    q.at([0, 0, 0.3], () => q.ring(0.62, 0.035, 26, 6));
    // Fizz
    q.on(own[9]);
    q.paint('#1c2c3c', { rough: 0.4, gloss: 0.8 }).ball(0.4, 0.5, 0.36, 18);
    q.paint('#fff8e8', { rough: 0.5, gloss: 0.6 }).at([0, -0.06, 0.09], () => q.ball(0.3, 0.38, 0.31, 16));
    for (const s of [-1, 1]) {
      q.paint('#fff8e8', { rough: 0.4 }).at([s * 0.13, 0.22, 0.27], () => q.ball(0.12, 0.13, 0.07, 12));
      q.paint('#0a1218', { rough: 0.2, gloss: 1 }).at([s * 0.12, 0.22, 0.34], () =>
        q.ball(0.05, 0.06, 0.03, 10),
      );
      q.paint('#1c2c3c', { rough: 0.4, gloss: 0.8 }).at([s * 0.4, 0, 0], { turn: [0, 0, s * 0.5] }, () =>
        q.ball(0.08, 0.26, 0.16, 10),
      );
    }
    q.paint('#ff9d2e', { rough: 0.4, gloss: 1 }).at([0, 0.12, 0.36], () => q.ball(0.11, 0.055, 0.12, 10));
    // the rack that they stand in
    q.on(0).paint(...BRASS);
    q.at([m.x + m.w / 2, -(m.y + m.h) - 1 * e, m.z], () => q.box(m.w - 8 * e, 4 * e, 46 * e, 1.5 * e));
    return { draw(toy) { hang(toy, (kind) => kind, (s) => s); } }; // prettier-ignore
  });

  machine('crowd', (q) => {
    const colours = ['#e8503a', '#f4b93c', '#fff3d6', '#0f5a66'];
    for (let i = 0; i < RUNNERS; i++) {
      // a small postman: coat, face, cap
      q.on(own[i]).paint(colours[i % 7 === 3 ? 1 : i % 5 === 2 ? 3 : 0], { rough: 0.5, gloss: 0.5 });
      q.lathe([[0, -0.5], [0.24, -0.5], [0.2, 0], [0.09, 0.2]], 8); // prettier-ignore
      q.paint('#ffd9b8', { rough: 0.6 }).at([0, 0.27, 0], () => q.ball(0.15, 0.15, 0.15, 8));
      q.paint('#14323c', { rough: 0.5 }).at([0, 0.38, 0], () => q.rod(0.16, 0.1, 8));
    }
    for (let i = 0; i < 9; i++) q.on(own[RUNNERS + i]).paint(...BRASS).at([0, 0, 0], { turn: [PI / 2, 0, 0] }, () => q.rod(0.5, 0.16, 14)); // prettier-ignore
    for (let i = 0; i < 8; i++) {
      q.on(own[RUNNERS + 9 + i]).paint('#ffffff', { rough: 0.5, glow: 1 });
      const [x, y] = [128 + (i % 2) * 64, (i >> 1) * 32];
      q.sheet(1, 0.5, [(x + 0.7) / LIVE[0], (y + 0.7) / LIVE[1], (x + 63.3) / LIVE[0], (y + 31.3) / LIVE[1]]);
      q.paint(...BRASS);
      for (const s of [-1, 1]) q.at([s * 0.5, -0.1, 0], () => q.box(0.045, 0.85, 0.05));
    }
    let road = false;
    return {
      ready(toy) {
        if (road) return;
        road = true;
        // the road, laid along the places that the toy names
        q.on(0).paint('#f7deb0', { rough: 0.7 });
        for (const [a, b, colour, z] of [
          [-1.18, 1.18, '#f7deb0', 5],
          [-1.18, -1.08, '#e2553a', 6],
          [1.08, 1.18, '#e2553a', 6],
        ]) {
          // prettier-ignore
          q.paint(colour, { rough: 0.7 });
          const spots = [],
            sides = [],
            faces = [];
          for (let i = 0; i <= 14; i++)
            for (const s of [a, b]) {
              const [x, y] = toy.at(s, (i / 14) ** 1.6);
              spots.push([m.x + clip(x) * m.w, -(m.y + min(1.0, y) * m.h), z * e + 8 * e * (1 - i / 14)]);
              sides.push([0, 0.6, 0.8]);
            }
          for (let i = 0; i < 14; i++)
            faces.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
          q.mesh(spots, sides, faces);
        }
      },
      draw(toy) {
        let [r, coin] = [0, 0];
        const b = toy.bodies;
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, kind] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4]];
          const p = [...at(x, y), m.z * (0.5 + (i / b.length) * 0.9)],
            s = size * sizeOf;
          // at the end of the road they drop into the box. The page below it is for words
          if (kind === 0 && r < RUNNERS)
            set(own[r++], stand(p, { turn: [0, 0, -a], big: s * 1.15 * clip((1.02 - y) / 0.05) }));
          else if (kind === 1 && coin < 9) set(own[RUNNERS + coin++], stand(p, { turn: [0, a, 0], big: s }));
        }
        for (; r < RUNNERS; r++) set(own[r], null);
        for (; coin < 9; coin++) set(own[RUNNERS + coin], null);
        for (let i = 0; i < 8; i++) {
          const g = toy.gates[i];
          const [x, y, scale] = g ? toy.at(g.side * 0.5, g.far) : [0, 0, 0];
          if (scale < 0.05) {
            set(own[RUNNERS + 9 + i], null);
            continue;
          }
          words(i, g);
          const high = 0.17 * scale * m.h,
            p = [m.x + x * m.w, -(m.y + y * m.h) + high / 2, m.z * (0.5 + 0.9 * (1 - g.far))];
          const lit = g.lit ?? 0;
          set(own[RUNNERS + 9 + i], stand(p, { big: [g.wide * m.w, high * 1.6, high] }), [
            lit * 0.3,
            lit * 0.3,
            lit * 0.2,
            0,
          ]);
        }
      },
    };
  });

  machine('rim', (q) => {
    q.on(own[0])
      .paint(...STEEL)
      .ball(0.5, 0.5, 0.5, 20);
    for (let i = 1; i < 15; i++)
      q.on(own[i]).paint('#ffe9b0', { rough: 0.6, glow: 0.5 }).ball(0.5, 0.5, 0.2, 8);
    for (let i = 15; i < 40; i++) {
      // a seal of red wax with a letter's worth of pattern
      q.on(own[i]).paint(i % 3 ? '#d8402a' : '#f4b93c', { rough: 0.35, gloss: 1 });
      q.at([0, 0, 0], { turn: [PI / 2, 0, 0] }, () => {
        q.lathe([[0.5, -0.12], [0.53, 0], [0.45, 0.13], [0.36, 0.13], [0.33, 0.06], [0, 0.06]], 14); // prettier-ignore
      });
      q.at([0, 0, 0.1], () => q.ball(0.16, 0.16, 0.07, 10));
    }
    for (let i = 40; i < 70; i++) q.on(own[i]).paint(i % 3 ? '#d8402a' : '#f4b93c', { rough: 0.35, gloss: 1 }).box(0.7, 0.6, 0.25, 0.1); // prettier-ignore
    let made = false;
    return {
      ready(toy) {
        if (made) return;
        made = true;
        const { x, y, r } = toy.ring,
          [cx, cy] = at(x, y),
          R = r * sizeOf;
        q.on(0)
          .paint('#0b2c36', { rough: 0.35, gloss: 1 })
          .at([cx, cy, 7 * e], { turn: [PI / 2, 0, 0] }, () => q.rod(R + 3 * e, 3 * e, 44));
        q.paint(...BRASS).at([cx, cy, m.z * 0.55], { turn: [PI / 2, 0, 0] }, () =>
          q.lathe([[R + 2 * e, -m.z * 0.5], [R + 2 * e, m.z * 0.4], [R + 5 * e, m.z * 0.62], [R + 12 * e, m.z * 0.62], [R + 15 * e, m.z * 0.4], [R + 15 * e, -m.z * 0.5]], 48)); // prettier-ignore
        q.paint(...COPPER);
        for (let i = 0; i < 12; i++) q.at([cx + (R + 8.5 * e) * Math.cos((i / 12) * TAU), cy + (R + 8.5 * e) * sin((i / 12) * TAU), m.z * 1.18], () => q.ball(2.6 * e, 2.6 * e, 2 * e, 8)); // prettier-ignore
        // the flap that catches the ball
        const { half } = toy.paddle;
        q.on(own[70]).paint('#fff0cf', { rough: 0.3, gloss: 1, glow: 0.1 });
        q.tube(Array.from({ length: 13 }, (_, i) => { const a = -half + (2 * half * i) / 12; return [Math.cos(a) * (R - 3 * e), sin(a) * (R - 3 * e), 0]; }), 5 * e, 10); // prettier-ignore
      },
      draw(toy) {
        const { x, y } = toy.ring,
          [cx, cy] = at(x, y);
        let [trail, seal, bit] = [1, 15, 40];
        const b = toy.bodies;
        set(own[0], null);
        for (let i = 0; i < b.length; i += 8) {
          const [px, py, a, size, kind, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]];
          const p = at(px, py),
            s = size * sizeOf;
          if (kind === 0) set(own[0], stand([...p, m.z], { turn: [0, 0, -a], big: s }));
          else if (kind === 1 && trail < 15) set(own[trail++], stand([...p, m.z * 0.8], { big: s * life }));
          else if (kind === 3 && seal < 40) set(own[seal++], stand([...p, m.z], { turn: [0, 0, -a], big: s * (life < 0.8 ? 0.86 : 1) }));
          else if (kind === 4 && bit < 70) set(own[bit++], stand([...p, m.z + (1 - life) * 60 * e], { turn: [a * 2, a, -a], big: s * min(1, life * 2) })); // prettier-ignore
        }
        for (; trail < 15; trail++) set(own[trail], null);
        for (; seal < 40; seal++) set(own[seal], null);
        for (; bit < 70; bit++) set(own[bit], null);
        set(own[70], stand([cx, cy, m.z], { turn: [0, 0, -toy.paddle.angle] }));
      },
    };
  });

  machine('grains', (q) => {
    // what lies there is one sheet. What falls is real
    const pan = own[0];
    for (let i = 1; i < 80; i++)
      q.on(own[i])
        .paint(SAND[(i - 1) % 3], { rough: 0.8 })
        .ball(0.6, 0.6, 0.6, 6);
    let made = false,
      pixels;
    const tints = SAND.map(rgba);
    return {
      ready(toy) {
        if (made) return;
        made = true;
        const { cols, rows } = toy;
        pixels = new Uint8Array(cols * rows * 4);
        q.on(pan).paint('#ffffff', { rough: 0.9, glow: 1 });
        q.at([0, 0, m.z], () =>
          q.sheet(m.w, m.h, [0.5 / LIVE[0], 0.5 / LIVE[1], (cols - 0.5) / LIVE[0], (rows - 0.5) / LIVE[1]]),
        );
        // the pan that holds it, and the shaker that it comes from
        q.paint(...COPPER);
        q.at([0, -m.h / 2 - 1 * e, m.z * 0.7], () => q.box(m.w + 2 * e, 5 * e, m.z * 1.3, 2 * e));
        q.on(0)
          .paint(...BRASS)
          .at([m.x + m.w / 2, -(m.y + 9 * e), m.z], () => {
            q.lathe([[4 * e, -10 * e], [14 * e, 2 * e], [15 * e, 12 * e]], 20); // prettier-ignore
          });
      },
      draw(toy) {
        const { field, cols, rows } = toy;
        for (let i = 0; i < cols * rows; i++) {
          const v = field[i],
            t = tints[(v - 1) % 3];
          if (!v || v === 255) pixels.fill(0, i * 4, i * 4 + 4);
          else {
            // every grain is a little different, and the upper ones catch the light
            const s = 0.82 + 0.18 * (((i * 7919) % 97) / 97) + (i >= cols && !field[i - cols] ? 0.12 : 0);
            pixels[i * 4] = min(255, t[0] * s);
            pixels[i * 4 + 1] = min(255, t[1] * s);
            pixels[i * 4 + 2] = min(255, t[2] * s);
            pixels[i * 4 + 3] = 255;
          }
        }
        lively(0, 0, cols, rows, pixels);
        set(pan, stand([m.x + m.w / 2, -(m.y + m.h / 2), 0], { turn: [0, 0, -toy.lean * 0.4] }));
        const next = [0, 0, 0],
          b = toy.bodies;
        for (let i = 1; i < 80; i++) set(own[i], null);
        for (let i = 0; i < b.length; i += 8) {
          const kind = (b[i + 4] - 1) % 3,
            j = 1 + kind + 3 * next[kind]++;
          if (j < 80)
            set(own[j], stand([...at(b[i], b[i + 1]), m.z], { big: max(2 * e, b[i + 3] * sizeOf * 1.3) }));
        }
      },
    };
  });
  // letters, the hand and the guest have a bone each, by their kind
  function hang(toy, boneOf) {
    const seen = new Set(),
      b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const [x, y, a, size, kind, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]];
      const j = boneOf(kind),
        s = size * sizeOf;
      seen.add(j);
      const shake = toy.tremble * sin(i * 3 + k.time * 60) * 2 * e;
      set(own[j], stand([at(x, y)[0] + shake, at(x, y)[1], m.z + (kind === 9 ? 6 * e : 0)], { turn: [0, 0, -a], big: kind === 8 ? s * life : s }), kind < 8 ? [life * 0.5, life * 0.35, 0, life * 0.35] : undefined); // prettier-ignore
    }
    for (let j = 0; j < 10; j++) if (!seen.has(j)) set(own[j], null);
  }

  /* ---- cards that fly out over the page ---- */
  const cards = Array.from({ length: 22 }, (_, i) => {
    const b = bone();
    c.on(b)
      .paint(i % 4 === 1 ? '#ffd9a0' : CREAM, { rough: 0.55 })
      .box(1, 0.66, 0.03);
    c.paint('#ffffff', { rough: 0.6 }).at([0.32, 0.12, 0.02], () => c.sheet(0.24, 0.28, cut('stamp', i % 5)));
    c.at([0, -0.27, 0.02], () => c.sheet(0.94, 0.1, cut('thin')));
    return { b, t: 9, p: [0, 0, 0], v: [0, 0, 0], a: [0, 0, 0], w: [0, 0, 0], s: 1 };
  });
  c.on(0);
  let nextCard = 0;
  function cough([x, y, z], count, power = 1) {
    for (let i = 0; i < count; i++) {
      const q = cards[nextCard++ % cards.length],
        r = () => Math.random() - 0.5;
      Object.assign(q, { t: 0, p: [x, y, z], s: (38 + 26 * Math.random()) * e });
      q.v = [
        r() * 520 * e * power,
        (260 + 420 * Math.random()) * e * power,
        (160 + 260 * Math.random()) * e * power,
      ];
      q.w = [r() * 9, r() * 9, r() * 9];
      q.a = [r(), r(), r()];
    }
  }

  c.paint(...BRASS).tube(curve([[k.at, feed[1] + 96 * e, 42 * e], [k.at - 20 * e, feed[1] + 80 * e, 60 * e], [right + 2 * e, feed[1] + 30 * e, 58 * e], [right - 4 * e, feed[1] + 6 * e, 52 * e]], 8), 7 * e, 12); // prettier-ignore

  let toy = null,
    shake = 0,
    cheer = 0;
  function use(d = 0) {
    const app = apps.app ?? k.apps[0];
    toy = toyFor(app, {
      room: [m.w, m.h],
      level: level.now === 'full' ? 'full' : 'light',
      seed: 7,
      after: d ? toy : undefined,
    });
    kinds[toy.name].ready?.(toy);
    for (const b of own) set(b, null);
  }
  use();

  return {
    top: k.floors[2].top,
    low: k.floors[2].low,
    // the lump of the machine that works now
    get extra() {
      return kinds[toy.name].lump;
    },
    change: use,
    cough,
    // true when the tap was for the machine
    tap(eye, x, y) {
      const p = eye.meets(x, y, m.z);
      const [u, v] = [(p[0] - m.x) / m.h, (-p[1] - m.y) / m.h];
      if (u < 0 || v < 0 || v > 1 || u > m.w / m.h) return false;
      toy.tap(u, v);
      cheer = 1;
      return true;
    },
    press() {
      toy.tap(m.w / m.h / 2, 0.6);
      cheer = 1;
    },
    step(dt, s) {
      const here = s.y > f.top - H * 0.75 && s.y < f.end + H * 0.95;
      const now = k.apps.findIndex((a) => a.slug === apps.app?.slug);
      let moves = false;
      flaps.forEach((q, i) => {
        q.v += ((i === max(0, now) ? 1 : 0) - q.open) * 130 * dt - q.v * 9 * dt;
        q.open += q.v * dt;
        moves ||= Math.abs(q.v) > 0.02;
        set(q.b, stand([q.x, q.y, 58 * e], { turn: [-q.open * 1.15, 0, 0] }), [0.12 * q.open, 0.1 * q.open, 0, 0.12 * q.open]); // prettier-ignore
      });
      for (const q of cards) {
        q.t += dt;
        if (q.t > 2.6) {
          set(q.b, null);
          continue;
        }
        moves = true;
        q.v[1] -= 900 * e * dt;
        for (let i = 0; i < 3; i++) {
          q.v[i] *= Math.exp(-dt * 0.7);
          q.p[i] += q.v[i] * dt;
          q.a[i] += q.w[i] * dt;
        }
        set(q.b, stand(q.p, { turn: q.a, big: q.s * min(1, q.t * 8) }));
      }
      if (!here) return moves;
      const part = clip((s.y - f.top + H * 0.5) / (f.end - f.top + H * 0.9));
      if (k.awake > 0 || s.held) {
        toy.go(part, s.speed);
        toy.step(dt);
        moves = true;
        for (const q of toy.events) {
          k.tell('machine', q.power ?? 1, { kind: toy.name, event: q.what });
          if (q.what === 'pop' && toy.name === 'fall') {
            const big = q.power > 2;
            cough([m.x + m.w / 2, -(m.y + m.h * 0.8), m.z + 20 * e], big ? 20 : 5, big ? 1.25 : 0.7);
            shake = big ? 1 : 0.4;
            cheer = 1;
          }
          if (q.what === 'shatter' || q.what === 'gate' || q.what === 'fling') cheer = max(cheer, 0.6);
        }
      }
      kinds[toy.name].draw(toy);
      shake = max(0, shake - dt * 2);
      cheer = max(0, cheer - dt * 0.8);
      const joy = ease(cheer);
      crew.botch({
        at: [right - 26 * e, -low + 7 * e + Math.abs(sin(k.time * 9)) * joy * 16 * e, 96 * e],
        turn: -0.5 + 0.2 * joy,
        big: 0.82,
        arms: [mix(0.7, 2.7, joy), mix(0.5 + 0.35 * sin(k.time * 5), 2.7, joy)],
        bend: [mix(1.1, 0.2, joy), mix(1.0, 0.2, joy)],
        look: [-0.6, 0.35],
        crouch: 0.12 + 0.1 * sin(k.time * 5),
        blink: k.time % 4.1 < 0.13 ? 1 : 0,
        wag: joy * sin(k.time * 18) * 0.6,
      });
      return moves;
    },
  };
}
