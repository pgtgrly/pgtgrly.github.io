/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second sheet: what the studio makes, played with what a printer has lying about. The rules are in toys/, this is only how it looks.
//
//   fall     letters drop into a hand tray, the wrong way round. A mallet taps the short word, the small press comes down on the long one
//   crowd    letters on legs run through gates of brass. A magnet has the iron wedges
//   rim      a drop of ink on the round plate where ink is rubbed out
//   grains   a drawer full of letters, poured
//
// All of it stands on the paper and throws its shadow there. What is hit leaves its print.
import { random } from '../paintbox.js';
import { apps } from '../apps.js';
import { level } from '../stage/levels.js';
import { toyFor } from '../toys/toy.js';
import { blink, clamp, jump, mix, smooth } from './ease.js';
import { botch, fetch } from './cast.js';
import { roller } from './iron.js';
import { lead } from './loose.js';
import { sign } from './solids.js';
import { INKS, PAINT } from './colours.js';

const BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0, r: 3 },
  STEEL = { tint: PAINT.steel, metal: 1, gloss: 0.75, wear: 0, r: 3 },
  IRON = { tint: PAINT.iron, metal: 0.12, gloss: 0.4, wear: 0.7, r: 6 },
  WOOD = { tint: [0.46, 0.24, 0.11], gloss: 0.34, wear: 0, r: 5 },
  RED = { tint: PAINT.wheel, metal: 0.05, gloss: 0.62, wear: 0.5, r: 6 };
const BLUE = INKS[1][0];

export function tray({ s, noise, wave, stamp, press }) {
  let toy = null,
    was = null,
    room = null,
    life = 0, // seconds since the sheet was printed
    asked = -9, // when somebody has tapped
    blow = { at: -9, x: 0, y: 0, power: 0 };
  const seeds = random(12),
    skins = Array.from({ length: 300 }, () => lead(seeds)),
    signs = Array.from({ length: 300 }, () => sign('ETAOINSHRDLUCMFWYPVBGKQJXZ'[Math.floor(seeds() * 26)]));
  function fit({ play }) {
    const { e } = s,
      foot = 20 * e;
    // the room of the toy, with the two at its sides
    const side = Math.min(play.w * 0.17, 120 * e);
    room = {
      x: play.x + side * 0.6,
      y: play.y + 4 * e,
      w: play.w - side * 1.2,
      h: play.h - foot - 4 * e,
      floor: play.y + play.h - foot,
    };
    toy?.fit([room.w, room.h]);
  }
  const make = () =>
    toyFor(apps.app, {
      room: [room.w, room.h],
      level: level.now === 'full' ? 'full' : 'light',
      seed: 7,
      after: was,
    });
  const turned = () => toy.name === 'fall'; // a word in lead reads from right to left
  // the crowd gathers above the rule, and not on the words below it
  const at = (x, y) => [
    room.x + (turned() ? 1 - x : x) * room.w,
    room.y + y * room.h * (toy.name === 'crowd' ? 0.9 : 1),
  ];

  const own = {
    fit,
    begin(t, page) {
      fit(page.forme);
      life = t;
      toy ??= make();
      if (t > 3) toy.settle();
    },
    change() {
      if (!room) return;
      was = toy;
      toy = make();
      if (s.still) toy.settle();
      // the new picture is printed as well
      else life = 0;
    },
    // the red is printed last: he runs across the sheet with a roller, and it is there as far as he has got
    over: () => (life > 3 ? 1e5 : place() + 12 * s.e),
    tick(dt) {
      life += dt;
      if (!toy) return;
      toy.go(clamp((s.y - s.stops[1].from + s.H * 0.5) / (s.stops[1].high + s.H * 0.4)), s.speed);
      toy.step(dt);
      for (const { what, x, y, power } of toy.events) {
        const [X, Y] = at(x, y);
        if (what === 'land') noise('sort');
        if (what === 'pop') {
          const word =
            toy.name === 'fall' ? (power > 1 ? toy.letters : toy.letters.slice(0, toy.short)).join('') : '';
          blow = { at: s.time, x: X, y: Y, power };
          wave(null, X, Y, power > 1 ? 1 : 0.5);
          noise(power > 1 ? 'tighten' : 'sort');
          if (word) stamp(word, room, power > 1);
          // whoever waited for the long word gets the whole press
          if (power > 1 && s.time - asked < 9 && !s.still) press();
        }
        if (what === 'gate' || what === 'shatter' || what === 'fling') {
          wave(null, X, Y, 0.34);
          noise('sort');
        }
      }
    },
    tap(x, y) {
      if (!toy) return;
      asked = s.time;
      toy.tap(
        clamp(turned() ? 1 - (x - room.x) / room.w : (x - room.x) / room.w),
        clamp((y - room.y) / room.h),
      );
    },
    put(b, down) {
      if (!toy) return;
      const { e, time } = s;
      b.save();
      b.move(0, down, 0);
      stage[toy.name]?.(b, e);
      if (toy.left.length) sweep(b);
      hands(b, e, time);
      b.restore();
    },
  };

  const RUN = [0.72, 1.05]; // when he starts, and how long it takes him
  const size_ = () => clamp(room.h * 0.32, 78 * s.e, 140 * s.e);
  const home = () => Math.min(s.W - size_() * 0.4, room.x + room.w + size_() * 0.16);
  // how far the roller has come
  function place() {
    if (!room) return -1e4;
    const q = clamp((life - RUN[0]) / RUN[1]);
    return mix(-size_() * 1.2, home(), 1 - (1 - q) ** 1.5) + size_() * mix(0.62, 2.2, clamp(q * 6 - 5));
  }
  // the two of them stand at the sides, hold something, and jump when it bangs
  function hands(b, e, time) {
    const size = size_(),
      since = time - blow.at,
      up = jump(since - 0.03, size * 0.22 * (blow.power > 1 ? 1.6 : 1)),
      shock = since < 0.9 && since > 0;
    const right = home(),
      left = Math.max(size * 0.34, room.x - size * 0.2);
    const pull = smooth(since * 7) * (1 - smooth((since - 0.5) * 2));
    const q = clamp((life - RUN[0]) / RUN[1]),
      runs = q < 1;
    if (life > RUN[0] && life < RUN[0] + RUN[1] + 0.1) {
      const at = place(),
        long = room.h * 0.92;
      b.save();
      b.move(at, room.floor - long / 2, -84 * e);
      b.turn('z', Math.PI / 2);
      roller(b, 0, 0, 0, long, 21 * e, at / (21 * e), INKS[1][2], 1);
      b.restore();
    }
    botch(b, {
      x: runs ? mix(-size * 1.2, right, 1 - (1 - q) ** 1.5) : right,
      step: runs ? (life * 2.6) % 1 : null,
      lean: runs ? 0.14 : 0,
      y: room.floor - up,
      z: -66 * e,
      size,
      face: runs ? 1.15 : -0.62,
      look: [shock ? -0.5 : -0.35 + 0.2 * Math.sin(time * 0.7), shock ? 0.2 : 0.02],
      blink: blink(time),
      squash: since > 0 && since < 0.07 ? 1 : 0,
      arms: runs
        ? [
            [14, -2, -26],
            [2, -2, -26],
          ]
        : toy.name === 'fall'
          ? [
              [-20, mix(-26, 16, pull), -14],
              [10, 18, -12],
            ]
          : shock
            ? [
                [-22, -24, -6],
                [22, -26, -6],
              ]
            : [
                [-8, 20, -14],
                [10, 20, -10],
              ],
      hold: toy.name === 'fall' && !runs ? (d) => mallet(d, pull) : undefined,
    });
    fetch(b, {
      x: left,
      y: room.floor,
      up: jump(since - 0.08, size * 0.26),
      z: -60 * e,
      size: size * 0.8,
      face: 0.7,
      sit: shock ? 0 : 1,
      look: [0.3 + 0.2 * Math.sin(time * 0.8), shock ? 0.4 : 0.1],
      wag: Math.sin(time * 10) * 0.6,
      blink: blink(time, 2),
    });
  }

  const stage = {
    fall(b, e) {
      const size = toy.place(0)[2] * room.h,
        long = toy.letters.length * size * 1.06 + 10 * e,
        x = room.x + room.w / 2,
        y = room.floor,
        shake = toy.tremble ** 2 * 2.4 * e;
      const j = (k) => Math.sin(s.time * 71 + k) * shake;
      // the hand tray: a floor, a back, one end that is fixed and one that slides
      b.block(x + j(0), y + 7 * e, -24 * e, long + 34 * e, 13 * e, 54 * e, STEEL);
      b.block(x, y - size * 0.4, -3 * e, long + 34 * e, size * 0.96, 6 * e, { ...STEEL, gloss: 0.5 });
      b.block(x - long / 2 - 8 * e, y - size * 0.5, -26 * e, 13 * e, size * 1.12, 50 * e, STEEL);
      b.block(x + long / 2 + 9 * e + j(2), y - size * 0.5, -26 * e, 15 * e, size * 1.12, 50 * e, BRASS);
      b.rod(
        x + long / 2 + 9 * e,
        y - size * 0.55,
        -40 * e,
        x + long / 2 + 9 * e,
        y - size * 0.55,
        -62 * e,
        9 * e,
        { ...STEEL, butt: true },
      );
      const { bodies } = toy;
      for (let i = 0; i < bodies.length; i += 8) {
        const [bx, by, a, large, kind, life] = bodies.subarray(i, i + 8);
        if (kind > 7) continue;
        const [X, Y] = at(bx, by),
          h = large * room.h;
        b.save();
        b.move(X, Y, -30 * e);
        b.turn('z', -a);
        b.turn('x', a * 0.5);
        b.turn('y', a * 0.8);
        b.block(0, 0, 0, h * 0.98, h * 0.98, 40 * e, {
          ...skins[kind],
          letter: sign(toy.letters[kind]),
          ink: BLUE,
          wet: 1,
          r: h * 0.05,
          tint: skins[kind].tint.map((q) => q * (1 + life * 0.3)),
        });
        b.restore();
      }
    },
    crowd(b, e) {
      // the road: two rules of brass that run away from you, on a board
      for (const side of [-1, 1]) {
        const [x0, y0] = toy.at(side * 1.12, 0),
          [x1, y1, k] = toy.at(side * 1.12, 1),
          [a, c] = [at(x0, y0), at(x1, y1)];
        b.rod(a[0], a[1], -30 * e, c[0], c[1], -30 * e * k, 3.4 * e, BRASS);
      }
      for (let i = 1; i < 9; i++) {
        const [x0, y0, k] = toy.at(-1.1, (i / 9) ** 2),
          [x1] = toy.at(1.1, (i / 9) ** 2),
          [X, Y] = at((x0 + x1) / 2, y0);
        b.block(X, Y + 3 * k * e, -8 * e, (x1 - x0) * room.w, 7 * k * e, 10 * e, {
          ...WOOD,
          r: 2,
          simple: true,
        });
      }
      const { bodies, who } = toy;
      for (let i = 0, n = 0; i < bodies.length; i += 8, n++) {
        const [bx, by, a, large, kind] = bodies.subarray(i, i + 8),
          [X, Y] = at(bx, by),
          h = large * room.h * 0.94,
          z = -20 * e - h * 0.4;
        if (Y > room.floor + 8 * e) continue;
        if (kind === 0) {
          const id = who[n],
            stride = Math.sin(s.time * 15 + id * 1.9),
            flies = Math.abs(a) > 0.5;
          b.save();
          b.move(X, Y - h * 0.5, z);
          b.turn('z', a);
          const skin = skins[id % 300];
          b.block(0, -h * 0.12, 0, h * 0.62, h * 0.72, h * 0.5, {
            ...skin,
            r: h * 0.06,
            letter: signs[id % 300],
            ink: BLUE,
            wet: 0.6,
          });
          for (const side of [-1, 1])
            b.block(
              side * h * 0.16,
              h * 0.38 - (flies ? 0 : Math.max(0, stride * side) * h * 0.14),
              flies ? 0 : stride * side * h * 0.1,
              h * 0.14,
              h * 0.32,
              h * 0.16,
              { ...STEEL, r: h * 0.05, simple: true },
            );
          b.restore();
        } else if (kind === 1) {
          // an iron wedge
          b.save();
          b.move(X, Y, z);
          b.turn('y', a);
          b.block(0, 0, 0, h * 1.5, h * 0.8, h * 0.7, { ...IRON, r: h * 0.1, simple: true });
          b.restore();
        }
      }
      for (const g of toy.gates) {
        const [x, y, k] = toy.at(g.side * 0.5, g.far),
          [X, Y] = at(x, y),
          w = g.wide * room.w,
          h = 0.17 * room.h * k,
          z = -34 * e * Math.max(0.35, k),
          paint = g.good ? BRASS : IRON;
        for (const side of [-1, 1])
          b.block(X + (side * w) / 2, Y - h * 0.5, z, h * 0.09, h, h * 0.12, { ...paint, r: h * 0.03 });
        const text = [...g.text.replace('−', '-').toUpperCase()],
          t = Math.min(h * 0.62, (w * 0.92) / text.length);
        b.block(X, Y - h, z, w * 1.06, h * 0.1, h * 0.14, { ...paint, r: h * 0.03 });
        text.forEach((c, i) =>
          b.block(X + (i - (text.length - 1) / 2) * t, Y - h * 0.62, z, t * 0.96, t, h * 0.12, {
            ...skins[i],
            letter: sign(c),
            plainly: true,
            tint: g.good ? [1, 0.82, 0.46] : [0.5, 0.55, 0.58],
            ink: [0.07, 0.06, 0.06],
            wet: 0.4,
            r: t * 0.05,
            glow: g.lit * 0.5,
          }),
        );
      }
      const { force } = toy,
        pulls = force?.what === 'magnet' ? Math.max(0.2, force.power) : 0;
      if (pulls) {
        const [X, Y] = at(force.x, force.y);
        magnet(b, X, Y - 20 * e, e * 1.25, pulls);
      }
    },
    rim(b, e) {
      const { ring, paddle } = toy,
        [X, Y] = at(ring.x, ring.y),
        r = ring.r * room.h;
      // the plate, a thin skin of ink on it, and the ring that the bent piece runs along
      b.rod(X, Y, 0, X, Y, -9 * e, r * 1.1, { ...IRON, butt: true, wear: 0.3 });
      b.rod(X, Y, -8 * e, X, Y, -13 * e, r * 1.0, { ...STEEL, gloss: 0.55, butt: true });
      b.rod(X, Y, -10 * e, X, Y, -14.4 * e, r * 0.93, {
        tint: BLUE.map((q) => q * 0.55),
        gloss: 0.96,
        wear: 0,
        butt: true,
        free: true,
      });
      const bits = 7;
      for (let i = 0; i < bits; i++) {
        const a = paddle.angle + ((i - (bits - 1) / 2) / (bits - 1)) * 2 * paddle.half;
        b.save();
        b.move(X + Math.cos(a) * r * 1.02, Y + Math.sin(a) * r * 1.02, -24 * e);
        b.turn('z', a);
        b.block(0, 0, 0, 13 * e, (2.3 * paddle.half * r) / (bits - 1), 28 * e, { ...BRASS, r: 5 * e });
        b.restore();
      }
      const { bodies } = toy;
      for (let i = 0; i < bodies.length; i += 8) {
        const [bx, by, a, large, kind, life] = bodies.subarray(i, i + 8),
          [x, y] = at(bx, by),
          h = large * room.h;
        if (kind === 0)
          b.block(x, y, -26 * e, h * 1.5, h * 1.5, h * 1.5, { tint: INKS[1][2], gloss: 1, wear: 0, r: h });
        else if (kind === 1)
          b.block(x, y, -17 * e, h * life * 1.2, h * life * 1.2, 5 * e, {
            tint: INKS[1][2],
            gloss: 1,
            wear: 0,
            r: 2.4 * e,
            free: true,
          });
        else if (kind > 2) {
          // a flake of dry ink, all corners
          b.save();
          b.move(x, y, (kind === 4 ? -30 : -24) * e);
          b.turn('z', a + i);
          b.turn('x', 0.6 + (kind === 4 ? a * 2 : 0));
          b.turn('y', 0.5);
          const whole = kind === 3 && life > 0.7;
          b.block(0, 0, 0, h * 1.2, h * 1.2, h * 0.9, {
            tint: whole ? [0.1, 0.62, 0.66] : [0.4, 0.78, 0.74],
            gloss: 0.9,
            wear: 0,
            r: h * 0.16,
            simple: true,
          });
          if (kind === 3)
            b.block(h * 0.3, h * 0.2, h * 0.3, h * 0.8, h * 0.8, h * 0.8, {
              tint: [0.05, 0.4, 0.5],
              gloss: 0.9,
              wear: 0,
              r: h * 0.12,
              simple: true,
            });
          b.restore();
        }
      }
    },
    grains(b, e) {
      const x = room.x + room.w / 2,
        y = room.floor,
        lean = toy.lean;
      b.save();
      b.move(x, y, 0);
      b.turn('z', lean);
      // the drawer, without its front
      b.block(0, 6 * e, -26 * e, room.w * 1.04, 14 * e, 58 * e, WOOD);
      for (const side of [-1, 1])
        b.block((side * room.w * 1.02) / 2, -room.h * 0.24, -26 * e, 13 * e, room.h * 0.5, 58 * e, WOOD);
      const { cols, rows, field } = toy,
        step = level.now === 'full' ? 2 : 3,
        c = room.w / cols,
        tints = [PAINT.lead, [0.75, 0.6, 0.34], [0.32, 0.4, 0.62], [0.62, 0.34, 0.26]];
      for (let row = rows - step; row >= 0; row -= step)
        for (let col = 0; col < cols; col += step) {
          const cell = field[Math.min(rows - 1, row + 1) * cols + Math.min(cols - 1, col + 1)];
          if (!cell || cell > 200) continue;
          const id = (row * 31 + col * 17) % 300;
          piece(
            b,
            (col + step / 2 - cols / 2) * c + ((id % 7) - 3) * 0.4 * e,
            (row + step / 2 - rows) * (room.h / rows),
            id,
            c * step * 1.22,
            tints[(cell - 1) % 4],
            e,
            id * 2.1,
          );
        }
      const { bodies } = toy;
      const every = Math.ceil(bodies.length / 8 / 60);
      for (let i = 0, n = 0; i < bodies.length; i += 8 * every, n++) {
        const [bx, by, , , kind] = bodies.subarray(i, i + 8);
        piece(
          b,
          (bx - 0.5) * room.w,
          (by - 1) * room.h,
          (n * 37) % 300,
          c * step * 1.1,
          tints[(kind - 1) % 4],
          e,
          by * 22 + n,
        );
      }
      b.restore();
    },
  };
  function piece(b, x, y, id, size, tint, e, a) {
    b.save();
    b.move(x, y, -(18 + (id % 5) * 7) * e);
    b.turn('z', a);
    b.turn('y', Math.sin(a * 3.1) * 0.7);
    b.turn('x', Math.cos(a * 2.3) * 0.7);
    b.block(0, 0, 0, size * 0.8, size * 1.1, size * 1.2, {
      ...skins[id],
      tint,
      letter: signs[id],
      r: size * 0.07,
    });
    b.restore();
  }
  // what the toy before this one has left goes down through the floor
  function sweep(b) {
    const { left } = toy;
    for (let i = 0; i < left.length; i += 8) {
      const size = Math.min(left[i + 3], 0.2) * room.h;
      if (size < 1) continue;
      piece(
        b,
        room.x + left[i] * room.w,
        room.y + left[i + 1] * room.h,
        (i / 8) % 300,
        size,
        PAINT.lead,
        s.e,
        left[i + 2],
      );
    }
  }
  return own;
}

function mallet(b, pull) {
  b.save();
  b.move(-46, mix(-86, -42, pull), -14);
  b.turn('z', mix(0.5, -0.55, pull));
  b.rod(0, 0, 0, 0, -34, 0, 3, { ...WOOD, r: 3 });
  b.block(0, -40, 0, 37, 21, 21, { ...WOOD, tint: [0.62, 0.38, 0.18], r: 5 });
  b.restore();
}
function magnet(b, x, y, k, pulls) {
  b.save();
  b.move(x, y, -70 * k);
  b.turn('z', Math.sin(pulls * 9) * 0.05);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    b.save();
    b.move(Math.cos(a) * 34 * k, -30 * k + Math.sin(a) * 34 * k, 0);
    b.turn('z', a);
    b.block(0, 0, 0, 24 * k, 17 * k, 26 * k, { ...RED, r: 5 * k });
    b.restore();
  }
  for (const side of [-1, 1]) {
    b.block(side * 34 * k, -16 * k, 0, 24 * k, 30 * k, 26 * k, { ...RED, r: 5 * k });
    b.block(side * 34 * k, 6 * k, 0, 24.6 * k, 16 * k, 26.6 * k, { ...STEEL, r: 3 * k });
  }
  b.restore();
}
