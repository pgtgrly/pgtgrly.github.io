/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The goods lift: an open crate on two ropes. Each app comes down in it as a small working model, and is hauled up again for
// the next. It hangs in the page's own place for it, in front of everything, and swings when the page moves.
// Here a metre is a tenth of the crate's height.
import { apps } from './apps.js';
import { toyFor } from './toys/toy.js';
import { Build } from './build.js';
import { rows } from './solid.js';
import { glyph } from './letters.js';
import { loose } from './loose.js';
import { PLANKS } from './skins.js';
import { clip, cos, ease, mix, oval, PI, random, sin, TAU } from './paintbox.js';

const AWAY = 8, // metres from the eye
  NEAR = 6.5, // and so much nearer it counts, so that no lamp or tree stands in front of it
  HIGH = 10, // the room inside
  RIM = 0.62, // how thick the crate is around it
  DEEP = 2.6,
  N = 8; // numbers for a body
const RED = 0xe2432b,
  CREAM = 0xfff2d4,
  BRASS = 0xe5a93a,
  WOOD = 0x9a5b34,
  ICE = 0xd9f2f5;
const SNOW = [0xffffff, 0xf2fbff, 0xf0a14b, 0xe2574c, 0x5fb0c4]; // new snow, and dust of three other colours
const MARKS = '0123456789+−x×÷-/';

function crate(b, w) {
  const h = HIGH,
    a = w / 2,
    c = h / 2;
  b.ink(0x8a4f2c, { skin: PLANKS, fine: 0.11, glow: 0.3 }).box(0, 0, -DEEP - 0.1, w + 0.4, h + 0.4, 0.2);
  // what the two lamps light up behind everything
  b.ink(0xc27a3f, { skin: PLANKS, fine: 0.11, glow: 0.55 });
  for (const s of [-1, 1]) {
    const x = s * (a - 0.7),
      cone = [[x - 0.5, c - 0.5], [x - 2.9, -c], [x + 2.9, -c], [x + 0.5, c - 0.5]]; // prettier-ignore
    b.cut([cone.map(([p, q]) => [Math.max(-a, Math.min(a, p)), q])], 0, 0, -DEEP, -DEEP + 0.03, 1, 0.01);
  }
  for (const s of [-1, 1]) {
    b.ink(WOOD, { skin: PLANKS, fine: 0.11 });
    b.box(s * (a + RIM / 2), 0, -DEEP / 2, RIM, h + RIM * 2, DEEP, { cut: 0.05 });
    b.ink(RED, { gloss: 0.8 }).box(s * (a + RIM / 2), 0, 0.12, RIM, h + RIM * 2 - 0.1, 0.36, { cut: 0.09 });
    b.ink(CREAM, { gloss: 0.6 }).box(s * (a + RIM / 2), 0, 0.31, RIM * 0.24, h - 0.6, 0.06);
    // the lamps, and the eyes for the ropes
    b.ink(BRASS, { gloss: 1 }).rod([s * (a - 0.7), c, -0.8], [s * (a - 0.7), c - 0.35, -0.8], 0.34, 10, 0.5);
    b.ink(0xffe2a0, { glow: 1 }).ball(s * (a - 0.7), c - 0.44, -0.8, 0.3, 10);
    b.ink(BRASS, { gloss: 1 }).ball(s * (a + RIM / 2), c + RIM + 0.1, 0, 0.32, 10);
    for (const t of [-1, 1]) {
      b.ink(CREAM, { gloss: 0.8 }).box(s * (a + 0.16), t * (c + 0.16), 0.4, 1.1, 1.1, 0.1, { cut: 0.04 });
      b.ink(BRASS, { gloss: 1 });
      b.ball(s * (a - 0.12), t * (c + RIM * 0.5), 0.46, 0.1, 6);
      b.ball(s * (a + RIM * 0.5), t * (c - 0.12), 0.46, 0.1, 6);
    }
    const p = [s * (a + RIM / 2), c + RIM + 0.2, 0];
    b.ink(0x2a3540, { gloss: 0.5 }).rod(p, [0, c + 4.4, 0], 0.09, 5);
  }
  for (const t of [-1, 1]) {
    b.ink(WOOD, { skin: PLANKS, fine: 0.11 });
    b.box(0, t * (c + RIM / 2), -DEEP / 2, w, RIM, DEEP, { cut: 0.05 });
    b.ink(RED, { gloss: 0.8 }).box(0, t * (c + RIM / 2), 0.12, w, RIM, 0.36, { cut: 0.09 });
    b.ink(CREAM, { gloss: 0.6 }).box(0, t * (c + RIM / 2), 0.31, w - 0.6, RIM * 0.24, 0.06);
  }
  // snow that has fallen on it
  b.ink(0xffffff);
  const r = random(5);
  for (let x = -a - 0.2; x < a + 0.2; x += 0.9) b.egg(x + 0.2, c + RIM, -0.9, 0.95, 0.3 + 0.16 * r(), 1.1, 8);
}
function ice(b, letter, i) {
  b.ink([0xfff1d2, 0xf3fbf8, 0xffe6bd][i % 3], { gloss: 0.6, glow: 0.42 }).box(0, 0, -0.5, 0.97, 0.97, 0.97, {
    cut: 0.09,
  });
  if (!letter) return;
  const g = glyph(letter),
    k = Math.min(0.74, 0.8 / g.wide);
  b.ink(i % 2 ? 0x0e5a78 : 0xd1331f, { gloss: 0.4, glow: 0.5 });
  b.cut(g.loops, (-g.wide * k) / 2, -k / 2, -0.03, 0.12, k, 0.02);
}
// a ring for the ball, as large as 1, with its spokes far behind
function ring(b) {
  b.ink(RED, { gloss: 0.8 }).lathe(
    [0, 0, -1.2],
    [0, 0, 1],
    [[1, 0], [1, 1.2], [1.03, 1.26], [1.1, 1.26], [1.13, 1.2], [1.13, 0]], // prettier-ignore
    52,
  );
  b.ink(0x174a5c).cut(
    [Array.from({ length: 40 }, (_, i) => [cos((i / 40) * TAU), sin((i / 40) * TAU)])],
    0,
    0,
    -1.4,
    -1.2,
    1,
    0.01,
  );
  b.ink(0x22627a);
  for (let i = 0; i < 10; i++) {
    const w = (i / 10) * TAU;
    b.rod([0, 0, -1.18], [cos(w), sin(w), -1.18], 0.035, 4);
  }
  b.ink(0x2f7a90).lathe([0, 0, -1.2], [0, 0, 1], [[0.2, 0], [0.2, 0.06], [0, 0.08]], 20); // prettier-ignore
  b.ink(BRASS, { gloss: 1 });
  for (let i = 0; i < 20; i++)
    b.ball(1.065 * cos((i / 20) * TAU), 1.065 * sin((i / 20) * TAU), 0.07, 0.022, 6);
}
function shoe(b, half) {
  const line = (r) =>
    Array.from({ length: 13 }, (_, i) => mix(-half, half, i / 12)).map((w) => [r * cos(w), r * sin(w)]);
  b.ink(0xffd27a, { gloss: 1, glow: 0.45 }).cut(
    [[...line(1.02), ...line(0.94).reverse()]],
    0,
    0,
    -0.1,
    0.16,
    1,
    0.02,
  );
}
const crystal = (b) =>
  b.ink(ICE, { gloss: 1, glow: 0.25 }).lathe([0, -0.5, 0], [0, 1, 0], [[0, 0], [0.3, 0.3], [0.34, 0.6], [0, 1]], 6); // prettier-ignore

// somebody on skis, from in front
function skier(coat) {
  return (c) => {
    c.lineCap = 'round';
    const line = (colour, w, ...p) => {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    };
    for (const s of [-1, 1]) {
      line('#133b4f', 2.4, [s * 15, -4], [s * 19, 24]);
      line('#e8b04a', 5, [s * 6, 27], [s * 9, 19]);
      line('#173f55', 7, [s * 5, 8], [s * 6, 20]);
      line(coat, 7, [s * 7, -4], [s * 14, 2]);
    }
    oval(c, 0, 1, 10, 11, coat);
    oval(c, 3, 2, 5, 9, 'rgb(255 255 255 / .25)');
    oval(c, 0, -14, 8.5, 8.5, '#ffd9b0');
    c.fillStyle = coat;
    c.beginPath();
    c.arc(0, -16, 9, PI, 0);
    c.fill();
    oval(c, 0, -26, 3.4, 3.4, '#fff4d8');
    c.fillStyle = '#12374a';
    c.beginPath();
    c.roundRect(-8, -17, 16, 6.5, 3);
    c.fill();
    c.fillStyle = '#7fd0dc';
    c.fillRect(-5, -15.6, 5, 2);
  };
}
function penguin(c) {
  oval(c, 0, 6, 19, 23, '#16384c');
  oval(c, 0, 10, 13, 17, '#fff6e2');
  oval(c, -9, 30, 7, 3.4, '#f0962e');
  oval(c, 9, 30, 7, 3.4, '#f0962e');
  oval(c, 0, -12, 14, 13, '#16384c');
  oval(c, -5, -9, 6.4, 7, '#fff6e2');
  oval(c, 5, -9, 6.4, 7, '#fff6e2');
  oval(c, -5, -11, 2.2, 2.8, '#10222e');
  oval(c, 5, -11, 2.2, 2.8, '#10222e');
  c.fillStyle = '#f0962e';
  c.beginPath();
  c.moveTo(-5, -5);
  c.lineTo(5, -5);
  c.lineTo(0, 2);
  c.fill();
  // the cap of the line
  c.fillStyle = '#d1331f';
  c.beginPath();
  c.roundRect(-13, -29, 26, 11, 4);
  c.fill();
  c.fillStyle = '#e5a93a';
  c.fillRect(-13, -21, 26, 3);
}
function glove(c) {
  c.fillStyle = '#ffd36a';
  c.beginPath();
  c.roundRect(-6, -24, 11, 34, 5.5);
  c.roundRect(-17, -2, 32, 25, 10);
  c.fill();
  c.fillStyle = '#d1331f';
  c.beginPath();
  c.roundRect(-14, 20, 27, 9, 3);
  c.fill();
}
const panel = (c) => {
  c.fillStyle = '#0f3448';
  c.fillRect(-49, -30, 5, 64);
  c.fillRect(44, -30, 5, 64);
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(-48, -30, 96, 44, 4);
  c.fill();
  c.fillStyle = 'rgb(0 0 0 / .16)';
  c.fillRect(-48, 6, 96, 5);
};

export function goods(gl, kit, sheet, now) {
  const sand = loose(gl, 1500),
    list = apps.list,
    full = now === 'full';
  let aspect = 1,
    wide = 1, // of the opening, in its heights
    box = null, // { x, y, w, h }: the opening in the window
    toy = null,
    up = 0, // 0 it hangs here, 1 it is gone up
    coming = null,
    swing = 0,
    turn = 0;
  const parts = {},
    cubes = new Map(),
    q = {};
  const make = (work) => {
    const b = new Build();
    work(b);
    return b.done(gl);
  };
  const play = (app, old) =>
    toyFor(app, { room: [wide, 1], level: full ? 'full' : 'light', seed: 11, start: 3, after: old });
  function load(app) {
    toy = app ? play(app, null) : null;
  }
  return {
    get toy() {
      return toy;
    },
    get box() {
      return box;
    },
    *build() {
      if (!list.length) return;
      const e = document.querySelector('[data-toy]').getBoundingClientRect();
      aspect = Math.max(
        0.5,
        inner({ w: e.width || 360, h: e.height || 380 }).w /
          inner({ w: e.width || 360, h: e.height || 380 }).h,
      );
      wide = aspect;
      parts.crate = make((b) => crate(b, HIGH * aspect));
      yield;
      parts.ring = make(ring);
      parts.shoe = make((b) => shoe(b, 0.36));
      parts.crystal = make(crystal);
      parts.ball = make((b) => b.ink(CREAM, { gloss: 1, glow: 0.3 }).ball(0, 0, 0, 0.5, 16));
      yield;
      for (const app of list) {
        const t = play(app, null);
        for (const [i, letter] of (t.letters ?? []).entries()) {
          const key = letter + (i % 6);
          if (!cubes.has(key))
            cubes.set(
              key,
              make((b) => ice(b, letter, i)),
            );
          yield;
        }
      }
      q.people = ['#d1331f', '#1f7f96', '#e59a2c'].map((c) => sheet.paint(48, 64, skier(c), { fine: 1 }));
      yield;
      q.guest = sheet.paint(48, 72, penguin, { fine: 1.5 });
      q.glove = sheet.paint(48, 64, glove, { fine: 1.2 });
      q.panel = sheet.paint(104, 72, panel, { fine: 1.2 });
      q.coin = sheet.paint(32, 32, (c) => {
        oval(c, 0, 0, 14, 14, '#b9741c');
        oval(c, 0, 0, 12, 12, '#ffcf5a');
        oval(c, -2, -2, 6, 6, '#fff0b8');
      });
      q.dot = sheet.paint(24, 24, (c) => oval(c, 0, 0, 11, 11, '#fff'));
      yield;
      q.marks = new Map(
        [...MARKS].map((m) => [
          m,
          sheet.paint(30, 44, (c) => {
            c.fillStyle = '#fff';
            c.font = '880 42px "Big Shoulders", Impact, sans-serif';
            c.textAlign = 'center';
            c.fillText(m, 0, 15);
          }),
        ]),
      );
      load(apps.app);
    },
    // a new app has been chosen
    change(app, calm) {
      if (calm) {
        load(app);
        toy?.settle();
        up = 0;
        coming = null;
      } else coming = app;
    },
    place(rect) {
      box = rect && inner(rect);
      if (!box) return;
      const was = wide;
      wide = box.w / box.h;
      if (Math.abs(was - wide) > 0.002) toy?.fit([wide, 1]);
    },
    rest() {
      up = swing = turn = 0;
      if (coming) load(coming);
      coming = null;
      toy?.settle(toy.name === 'crowd' ? 306 : undefined);
    },
    inside: (x, y) =>
      box && up < 0.3 && x > box.x && y > box.y && x < box.x + box.w && y < box.y + box.h ? true : false,
    tap(x, y) {
      toy?.tap((x - box.x) / box.w, (y - box.y) / box.h);
      swing += 0.12;
    },
    step(dt, progress, speed) {
      if (coming) {
        up += dt / 0.42;
        if (up >= 1) {
          up = 1;
          load(coming);
          coming = null;
          swing = 0.5;
        }
      } else up = Math.max(0, up - dt / 0.62);
      swing += (-26 * turn - 1.7 * swing + speed * 0.16) * dt;
      turn += swing * dt;
      if (!toy) return [];
      toy.go(progress, speed);
      toy.step(dt);
      return toy.events;
    },
    // `eye` as everywhere. Draws what has a body and keeps the rest for `flat`
    draw(solid, eye, W, H, { lamps, sun }) {
      if (!box || !parts.crate || box.y > H + 40 || (box.y + box.h < -60 && up < 0.01)) return;
      const dots = W / 2 / eye.across / AWAY,
        k = box.h / HIGH / dots,
        high = coming ? up * up : ease(up) * 1,
        lift = (high * (box.y + box.h * 1.2)) / dots,
        w = 0.55 * turn;
      const cx = (box.x + box.w / 2 - W / 2) / dots,
        cy = (H / 2 - box.y - box.h / 2) / dots + lift;
      // it turns around the end of its rope
      const arm = 14 * k,
        [c, s] = [cos(w), sin(w)];
      const X = eye.right.map((v, i) => v * c + eye.up[i] * s),
        Y = eye.up.map((v, i) => v * c - eye.right[i] * s),
        Z = eye.front.map((v) => -v);
      const o = [0, 1, 2].map(
        (i) =>
          eye.at[i] + eye.front[i] * AWAY + eye.right[i] * (cx + arm * s) + eye.up[i] * (cy + arm * (1 - c)),
      );
      const how = { near: NEAR, shade: 0, big: 5, lamp: Math.max(0.55, lamps) };
      const put = (piece, x, y, z, big, a = 0, more = null, sx = 1) => {
        const [ca, sa] = [cos(a), sin(a)],
          p = [0, 1, 2].map((i) => o[i] + (X[i] * x + Y[i] * y + Z[i] * z) * k),
          A = [0, 1, 2].map((i) => (X[i] * ca + Y[i] * sa) * sx),
          B = [0, 1, 2].map((i) => Y[i] * ca - X[i] * sa);
        solid.draw(piece, rows(p, A, B, Z, k * big), more ? { ...how, ...more } : how);
      };
      put(parts.crate, 0, 0, 0, 1, 0, null, wide / aspect);
      this.flat = null;
      if (!toy) return;
      const px = (x) => (x - 0.5) * HIGH * wide,
        py = (y) => (0.5 - y) * HIGH,
        d = toy.bodies,
        name = toy.name;
      const at = (x, y) => {
        // where that is seen in the window
        const [lx, ly] = [px(x), py(y)],
          p = [0, 1, 2].map((i) => o[i] + (X[i] * lx + Y[i] * ly) * k),
          r = eye.dot(p);
        return [r[0], r[1]];
      };
      const flat = [];
      const dot1 = box.h; // px for one height of the room
      if (name === 'fall')
        for (let i = 0; i < d.length; i += N) {
          const [x, y, a, size, kind, life] = d.slice(i, i + 6);
          if (kind < 8) {
            const cube = cubes.get(toy.letters[kind] + (kind % 6));
            if (cube) put(cube, px(x), py(y), -0.1, size * HIGH, -a, { lamp: 0.45 + 1.1 * life });
          } else if (kind === 8)
            flat.push([q.glove, ...at(x, y), { size: (size * dot1) / 44, alpha: clip(life) }]);
          else flat.push([q.guest, ...at(x, y), { size: (size * dot1) / 60, turn: a }]);
        }
      if (name === 'rim') {
        const { x, y, r } = toy.ring,
          R = r * HIGH;
        put(parts.ring, px(x), py(y), 0, R);
        put(parts.shoe, px(x), py(y), 0, R, -toy.paddle.angle, { lamp: 0.9 });
        for (let i = 0; i < d.length; i += N) {
          const [bx, by, a, size, kind, life] = d.slice(i, i + 6);
          if (kind === 0) put(parts.ball, px(bx), py(by), 0, size * HIGH, 0, { lamp: 1 });
          else if (kind === 1)
            flat.push([
              q.dot,
              ...at(bx, by),
              { size: (size * dot1 * (0.4 + 0.5 * life)) / 22, alpha: life * 0.45, tint: [1, 0.82, 0.48] },
            ]);
          else if (kind === 3)
            put(
              parts.crystal,
              px(bx),
              py(by),
              0.1,
              size * HIGH * 1.15,
              a + i,
              { lamp: life < 0.75 ? 1.6 : 0.5 },
              life < 0.75 ? 0.82 : 1,
            );
          else if (kind === 4)
            put(parts.crystal, px(bx), py(by), 0.2, size * HIGH * clip(life * 2), a * 3 + i, { lamp: 1.2 });
        }
      }
      if (name === 'crowd' || name === 'grains') {
        sand.start();
        const p3 = (x, y, z) => [0, 1, 2].map((i) => o[i] + (X[i] * x + Y[i] * y + Z[i] * z) * k),
          m = sun.slice(0, 3); // flat colours, as light as the light is
        const quad = (x0, y0, x1, y1, z = -0.2) =>
          sand.quad(p3(x0, y0, z), p3(x1, y0, z), p3(x1, y1, z), p3(x0, y1, z), m);
        const a = (HIGH * wide) / 2,
          c1 = HIGH / 2;
        if (name === 'grains') {
          const { field, cols, rows: many } = toy,
            u = (HIGH * wide) / cols,
            v = HIGH / many;
          sand.ink(0x3c2a2a);
          sand.quad(
            p3(-0.9, c1, -0.6),
            p3(0.9, c1, -0.6),
            p3(0.55, c1 - 0.7, -0.6),
            p3(-0.55, c1 - 0.7, -0.6),
            m,
          );
          for (let j = 0; j < many; j++)
            for (let i = 0; i < cols;) {
              const g = field[j * cols + i];
              let n = i + 1;
              if (!g || g === 255) {
                i = n;
                continue;
              }
              const top = !j || !field[(j - 1) * cols + i];
              while (n < cols && field[j * cols + n] === g && (!j || !field[(j - 1) * cols + n]) === top) n++;
              sand.ink(SNOW[1 + ((g - 1) % 4)], { glow: top ? 0.55 : 0.3 });
              quad(i * u - a, c1 - (j + 1) * v - 0.01, n * u - a, c1 - j * v + 0.01);
              i = n;
            }
          for (let i = 0; i < d.length; i += N) {
            const [x, y, , size, kind] = d.slice(i, i + 5),
              r = (size * HIGH) / 2;
            sand.ink(SNOW[1 + ((kind + 3) % 4)], { glow: 0.4 });
            quad(px(x) - r, py(y) - r, px(x) + r, py(y) + r, 0);
          }
        } else {
          // a run with its two edges, and the wood behind it
          const edge = (side, far) => {
            const [x, y] = toy.at(side, far);
            return [Math.max(-a, Math.min(a, px(x))), Math.max(-c1, py(y))];
          };
          const strip = (s0, s1, z, from = 0, to = 1) => {
            const [A, B, C, D] = [edge(s0, from), edge(s1, from), edge(s1, to), edge(s0, to)];
            sand.quad(p3(...A, z), p3(...B, z), p3(...C, z), p3(...D, z), m);
          };
          const top = py(toy.at(0, 1)[1]);
          sand.ink(0x2c7f98, { glow: 0.2 });
          quad(-a, top, a, c1, -1.2);
          sand.ink(0x8fc3d0, { glow: 0.2 });
          quad(-a, -c1, a, top, -1.1);
          sand.ink(0xf7fbf6, { glow: 0.25 });
          for (let i = 0; i < 8; i++) strip(-1.12, 1.12, -0.9, (i / 8) ** 2, ((i + 1) / 8) ** 2);
          sand.ink(0xbfdfe6, { glow: 0.2 });
          const run = (toy.age * 0.09) % 1;
          for (let i = 0; i < 7; i++) {
            const f = (((i / 7 - run) % 1) + 1) % 1;
            strip(-1.02, -0.4 - 0.3 * sin(i * 7), -0.8, f ** 2, f ** 2 + 0.012 + 0.02 * f);
            strip(0.45 + 0.3 * sin(i * 5), 1.02, -0.8, (f * 0.93 + 0.05) ** 2, (f * 0.93 + 0.05) ** 2 + 0.02);
          }
          for (let i = 0; i < d.length; i += N) {
            const [x, y, angle, size, kind, life] = d.slice(i, i + 6),
              who = toy.who[i / N];
            if (y > 1.05) continue;
            const p = at(x, y);
            if (kind === 0) {
              const h = size * dot1;
              flat.push([
                q.people[who % 3],
                p[0],
                p[1] - h * 0.42,
                { size: h / 52, turn: angle, alpha: clip((1.02 - y) * 9) },
              ]);
            } else if (kind === 1) {
              const h = (size * dot1) / 28;
              flat.push([
                q.coin,
                ...p,
                { size: h, wide: 0.25 + 0.75 * Math.abs(cos(angle)), alpha: clip(life) },
              ]);
            } else {
              const g = toy.gates.find((e) => e.who === who);
              if (!g) continue;
              const h = size * dot1,
                wp = g.wide * box.w;
              flat.push([
                q.panel,
                p[0],
                p[1] - h / 2,
                {
                  wide: wp / 104,
                  tall: h / 66,
                  tint: g.good ? [0.86, 0.22, 0.14] : [0.12, 0.42, 0.56],
                  alpha: 1,
                },
              ]);
              const s = Math.min((h * 0.52) / 30, (wp * 0.8) / (g.text.length * 20));
              [...g.text].forEach((m1, j) => {
                const mark = q.marks.get(m1);
                if (mark)
                  flat.push([
                    mark,
                    p[0] + (j - (g.text.length - 1) / 2) * 20 * s,
                    p[1] - h * 0.62,
                    { size: s, tint: [1, 0.96, 0.85] },
                  ]);
              });
            }
          }
        }
        sand.send();
        solid.draw(sand.piece, undefined, { ...how, near: NEAR });
      }
      this.flat = flat;
    },
    flat: null,
    // the painted ones lie over everything solid
    paint() {
      for (const [what, x, y, more] of this.flat ?? []) sheet.put(what, x, y, more);
      this.flat = null;
    },
  };
}
// the opening in the place that the page keeps for the crate: the ropes and the wood need some of it
function inner({ x = 0, y = 0, w, h }) {
  const top = h * 0.13,
    t = h * 0.055;
  return { x: x + t + 6, y: y + top, w: w - 2 * t - 12, h: h - top - t - 4 };
}
